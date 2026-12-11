import { describe, it, expect, vi } from 'vitest'
import {
  FACE_BURST_TYPE,
  FACE_SOURCE,
  parseFaceBurst,
  importPendingFaceBursts,
  moodFaceBursts,
  faceHistorySummary,
  getLastFaceImport,
  faceDailyCounts,
  VALID_BURSTS_TARGET,
} from './faceBursts'
import { predictAffect } from './mood/affectModel'

const AT = Date.UTC(2026, 9, 19, 7, 12, 3, 250)

/** Ce que FaceRecord.json (Java) écrit pour une rafale. */
const record = (extra = {}) => ({
  v: 1,
  at: AT,
  trigger: 'unlock',
  frames: 3,
  valid: 2,
  values: { smile: 0.4213, duchenne: 0.12, browDown: 0.05, eyeOpen: 0.81, yaw: -4.2 },
  rejected: { too_dark: 1 },
  ms: { camera: 1310, inference: 118 },
  ...extra,
})
const item = (name, rec) => ({ name, json: typeof rec === 'string' ? rec : JSON.stringify(rec) })

const memoryStorage = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }
}

describe('parseFaceBurst', () => {
  it('fait une entrée face_burst : heure de la rafale, déclencheur, indices, rejets, temps', () => {
    expect(parseFaceBurst(JSON.stringify(record()))).toEqual({
      type: FACE_BURST_TYPE,
      source: FACE_SOURCE,
      at: new Date(AT).toISOString(),
      payload: {
        v: 1,
        trigger: 'unlock',
        frames: 3,
        valid: 2,
        values: { smile: 0.4213, duchenne: 0.12, browDown: 0.05, eyeOpen: 0.81, yaw: -4.2 },
        rejected: { too_dark: 1 },
        ms: { camera: 1310, inference: 118 },
      },
    })
  })

  it('garde une rafale sans visage (rejets seuls, pour le diagnostic), sans indices', () => {
    const e = parseFaceBurst(JSON.stringify(record({ valid: 0, values: undefined, rejected: { no_face: 3 } })))
    expect(e.payload.valid).toBe(0)
    expect(e.payload.values).toBeUndefined()
    expect(e.payload.rejected).toEqual({ no_face: 3 })
  })

  it('écarte les valeurs non numériques et les champs inconnus', () => {
    const e = parseFaceBurst(JSON.stringify(record({ values: { smile: 0.3, bad: 'x', nul: null }, image: 'AAAA' })))
    expect(e.payload.values).toEqual({ smile: 0.3 })
    expect(e.payload).not.toHaveProperty('image')
  })

  it('refuse ce qui n’est pas une rafale lisible', () => {
    expect(parseFaceBurst('{pas du json')).toBeNull()
    expect(parseFaceBurst(JSON.stringify(record({ v: 2 })))).toBeNull()
    expect(parseFaceBurst(JSON.stringify(record({ at: 'hier' })))).toBeNull()
    expect(parseFaceBurst(JSON.stringify(record({ trigger: '' })))).toBeNull()
    expect(parseFaceBurst(JSON.stringify(record({ valid: -1 })))).toBeNull()
    expect(parseFaceBurst(JSON.stringify(record({ valid: 4 })))).toBeNull()
    expect(parseFaceBurst('null')).toBeNull()
  })
})

describe('importPendingFaceBursts', () => {
  const plugin = (items) => ({
    list: vi.fn(async () => ({ bursts: items })),
    remove: vi.fn(async ({ names }) => ({ removed: names.length })),
  })

  it('écrit les rafales en une fois, puis retire de la boîte les importées et les illisibles', async () => {
    const p = plugin([
      item('capture-1-000.json', record()),
      item('capture-2-000.json', '{abîmé'),
      item('capture-3-000.json', record({ at: AT + 120_000, trigger: 'manual' })),
    ])
    const write = vi.fn(async (entries) => ({ inserted: entries.length, skipped: 0 }))
    const storage = memoryStorage()
    const r = await importPendingFaceBursts({ plugin: p, write, storage, now: new Date(AT + 600_000) })
    expect(write).toHaveBeenCalledTimes(1)
    expect(write.mock.calls[0][0].map((e) => e.payload.trigger)).toEqual(['unlock', 'manual'])
    expect(p.remove).toHaveBeenCalledWith({ names: ['capture-1-000.json', 'capture-2-000.json', 'capture-3-000.json'] })
    expect(r).toEqual({ imported: 2, inserted: 2, dropped: 1, kept: 0 })
    expect(getLastFaceImport(storage)).toMatchObject({ imported: 2, dropped: 1, at: new Date(AT + 600_000).toISOString() })
  })

  it('écriture impossible : tout reste dans la boîte pour la prochaine ouverture (sauf les illisibles)', async () => {
    const p = plugin([item('capture-1-000.json', record()), item('capture-2-000.json', 'x')])
    const write = vi.fn(async () => {
      throw new Error('quota')
    })
    const r = await importPendingFaceBursts({ plugin: p, write, storage: memoryStorage() })
    expect(p.remove).toHaveBeenCalledWith({ names: ['capture-2-000.json'] })
    expect(r).toEqual({ imported: 0, inserted: 0, dropped: 1, kept: 1 })
  })

  it('déjà importée (doublon) : comptée importée et retirée', async () => {
    const p = plugin([item('capture-1-000.json', record())])
    const write = vi.fn(async () => ({ inserted: 0, skipped: 1 }))
    const r = await importPendingFaceBursts({ plugin: p, write, storage: memoryStorage() })
    expect(r).toMatchObject({ imported: 1, inserted: 0 })
    expect(p.remove).toHaveBeenCalled()
  })

  it('hors de l’app, boîte vide ou ancienne version : ne fait rien, ne lève jamais', async () => {
    const write = vi.fn()
    expect(await importPendingFaceBursts({ plugin: null, write })).toEqual({ imported: 0, inserted: 0, dropped: 0, kept: 0 })
    expect(await importPendingFaceBursts({ plugin: plugin([]), write })).toEqual({ imported: 0, inserted: 0, dropped: 0, kept: 0 })
    const broken = { list: vi.fn(async () => { throw new Error('not implemented') }) }
    expect(await importPendingFaceBursts({ plugin: broken, write })).toEqual({ imported: 0, inserted: 0, dropped: 0, kept: 0 })
    expect(write).not.toHaveBeenCalled()
  })

  it('le retrait qui échoue ne fait pas échouer l’import (sans doublon à la prochaine ouverture)', async () => {
    const p = { list: async () => ({ bursts: [item('capture-1-000.json', record())] }), remove: async () => { throw new Error('io') } }
    const r = await importPendingFaceBursts({ plugin: p, write: async (e) => ({ inserted: e.length }), storage: memoryStorage() })
    expect(r.imported).toBe(1)
  })
})

describe('moodFaceBursts (entrées Y de l’humeur, I114)', () => {
  const entry = (trigger, valid = 2, values = { smile: 0.3 }) => ({ type: FACE_BURST_TYPE, at: new Date(AT).toISOString(), payload: { trigger, valid, values } })

  it('ne garde que les rafales du déverrouillage avec au moins une image valide', () => {
    const kept = moodFaceBursts([
      entry('unlock'),
      entry('manual'),
      entry('inUse'),
      entry('unlock', 0, undefined),
      { type: 'wellbeing', at: new Date(AT).toISOString(), payload: { score: 4 } },
    ])
    expect(kept).toHaveLength(1)
    expect(kept[0].payload.trigger).toBe('unlock')
  })

  it('variante play : les lectures à l’ouverture de HealthTrack comptent, jamais celles d’une autre app', () => {
    const kept = moodFaceBursts([entry('app_open'), entry('other_app'), entry('app_open', 0, undefined)])
    expect(kept.map((e) => e.payload.trigger)).toEqual(['app_open'])
  })

  it('HUMEUR-MAISON : valence / éveil du modèle maison, jamais ceux de HSEmotion stockés', () => {
    const stored = entry('unlock', 2, { smile: 0.6, duchenne: 0.4, valence: -0.9, arousal: 0.9, affectFrames: 2, affectGap: 0.2 })
    const [b] = moodFaceBursts([stored])
    const home = predictAffect({ smile: 0.6, duchenne: 0.4 })
    expect(b.payload.values.valence).toBeCloseTo(home.valence, 9)
    expect(b.payload.values.arousal).toBeCloseTo(home.arousal, 9)
    expect(b.payload.values.valence).toBeGreaterThan(0)
    expect(b.payload.values).not.toHaveProperty('affectGap')
    expect(b.payload.values).not.toHaveProperty('affectFrames')
    expect(stored.payload.values.valence).toBe(-0.9)
  })
})

describe('faceHistorySummary', () => {
  it('compte les lectures gardées, celles qui comptent pour l’humeur et la première date', () => {
    const at = (h) => new Date(AT + h * 3600_000).toISOString()
    const s = faceHistorySummary([
      { type: FACE_BURST_TYPE, at: at(2), payload: { trigger: 'unlock', valid: 3, values: { smile: 0.1 } } },
      { type: FACE_BURST_TYPE, at: at(0), payload: { trigger: 'unlock', valid: 0 } },
      { type: FACE_BURST_TYPE, at: at(1), payload: { trigger: 'manual', valid: 3, values: { smile: 0.1 } } },
    ])
    expect(s).toEqual({ stored: 3, forMood: 1, firstAt: at(0) })
    expect(faceHistorySummary([])).toEqual({ stored: 0, forMood: 0, firstAt: null })
  })
})

describe('faceDailyCounts (I118 : assez de lectures par jour ?)', () => {
  const burst = (day, h, valid, trigger = 'unlock') => ({
    type: FACE_BURST_TYPE,
    at: new Date(`${day}T${String(h).padStart(2, '0')}:00:00`).toISOString(),
    payload: { trigger, frames: 3, valid, ...(valid ? { values: { smile: 0.2 } } : {}) },
  })
  const usage = (day, unlocks) => ({ type: 'phone_usage', at: new Date(`${day}T12:00:00`).toISOString(), payload: { date: day, unlocks } })
  const day = (d, n, valid) => Array.from({ length: n }, (_, i) => burst(d, 8 + (i % 14), i < valid ? 2 : 0))

  it('médianes des 7 derniers jours terminés où la lecture a tourné, déverrouillages lus du temps d’écran', () => {
    const entries = [
      ...day('2026-10-15', 20, 14), usage('2026-10-15', 40),
      ...day('2026-10-16', 10, 6), usage('2026-10-16', 30),
      ...day('2026-10-17', 18, 12), usage('2026-10-17', 36),
      ...day('2026-10-19', 5, 5), // aujourd'hui : pas terminé, ignoré
      usage('2026-10-18', 50), // jour sans lecture du visage (service arrêté) : ignoré
    ]
    expect(faceDailyCounts(entries, { today: '2026-10-19' })).toEqual({
      days: 3,
      unlocksPerDay: 36,
      burstsPerDay: 18,
      validBurstsPerDay: 12,
      target: VALID_BURSTS_TARGET,
      enough: true,
    })
  })

  it('les tests (« manual ») ne comptent pas, un jour hors des 7 derniers non plus', () => {
    const entries = [...day('2026-10-17', 10, 4), burst('2026-10-17', 9, 2, 'manual'), ...day('2026-10-01', 30, 30)]
    const c = faceDailyCounts(entries, { today: '2026-10-19' })
    expect(c).toMatchObject({ days: 1, burstsPerDay: 10, validBurstsPerDay: 4, unlocksPerDay: null, enough: false })
  })

  it('rien à dire sans jour terminé', () => {
    expect(faceDailyCounts([burst('2026-10-19', 9, 2)], { today: '2026-10-19' })).toBeNull()
    expect(faceDailyCounts([], { today: '2026-10-19' })).toBeNull()
  })
})

describe('valence / éveil du modèle embarqué (étape 2)', () => {
  it('garde valence, éveil et nombre d’images lues par le modèle, comme les autres indices', () => {
    const json = JSON.stringify({ v: 1, at: Date.UTC(2026, 9, 20, 7, 0), trigger: 'unlock', frames: 3, valid: 2,
      values: { smile: 0.2, valence: 0.31, arousal: -0.12, affectFrames: 2 }, rejected: { no_face: 1 }, ms: { camera: 900, inference: 400 } })
    const e = parseFaceBurst(json)
    expect(e.payload.values).toEqual({ smile: 0.2, valence: 0.31, arousal: -0.12, affectFrames: 2 })
  })
})

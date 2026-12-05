import { describe, it, expect, beforeEach, vi } from 'vitest'
import { runFirstImport, summarizeImport } from './firstImport'
import { getConnectorSettings } from '../settings/connectorSettings'

const NOW = new Date('2026-10-23T10:00:00')
const hc = (type, at, payload) => ({ type, source: 'health_connect', at, payload })

/** Nuit du jour J (réveil le matin de J), 7 h de sommeil, depuis Garmin. */
const night = (day, hours = 7) => {
  const end = new Date(`2026-10-${day}T07:00:00`)
  const start = new Date(end.getTime() - hours * 3600000)
  return hc('sleep', start.toISOString(), { endDate: end.toISOString(), sleepState: 'light', sourceName: 'com.garmin.android.apps.connectmobile' })
}

describe('summarizeImport — le « aha » des 30 derniers jours', () => {
  it('rien d’importé → aucune tuile (jamais de zéro trompeur)', () => {
    expect(summarizeImport([], NOW)).toEqual([])
  })

  it('sommeil : moyenne des nuits principales, nombre de nuits et source lisible', () => {
    const facts = summarizeImport([night(20, 7), night(21, 7.5), night(22, 6.5)], NOW)
    expect(facts).toHaveLength(1)
    expect(facts[0]).toMatchObject({ key: 'sleep', value: '7 h', label: 'de sommeil en moyenne, sur 3 nuits' })
    expect(facts[0].source).toMatch(/via Health Connect$/)
    expect(facts[0].source).toMatch(/Garmin/)
  })

  it('une nuit écrite par deux apps dans Health Connect compte une fois (7 h, pas 14 h)', () => {
    const end = new Date('2026-10-22T07:00:00')
    const start = new Date(end.getTime() - 7 * 3600000)
    const samsung = hc('sleep', start.toISOString(), { endDate: end.toISOString(), sleepState: 'light', durationMinutes: 420, sourceName: 'com.sec.android.app.shealth' })
    const facts = summarizeImport([night(22), samsung], NOW)
    expect(facts[0]).toMatchObject({ key: 'sleep', value: '7 h', label: 'de sommeil en moyenne, sur 1 nuit' })
  })

  it('des enregistrements qui se chevauchent dans une même app ne comptent pas deux fois', () => {
    const end = new Date('2026-10-22T07:00:00')
    const start = new Date(end.getTime() - 7 * 3600000)
    const mid = new Date(end.getTime() - 3 * 3600000)
    const src = { sourceName: 'com.garmin.android.apps.connectmobile' }
    const facts = summarizeImport([
      hc('sleep', start.toISOString(), { ...src, endDate: end.toISOString() }),            // session entière, sans phase
      hc('sleep', mid.toISOString(), { ...src, endDate: end.toISOString(), sleepState: 'deep' }), // phase dans la session
    ], NOW)
    expect(facts[0]).toMatchObject({ key: 'sleep', value: '7 h' })
  })

  it('pas : moyenne par jour, seulement sur les jours où il y en a', () => {
    const facts = summarizeImport([
      hc('steps', '2026-10-21T09:00:00', { value: 4000 }),
      hc('steps', '2026-10-21T18:00:00', { value: 2000 }),
      hc('steps', '2026-10-22T09:00:00', { value: 8000 }),
    ], NOW)
    expect(facts).toEqual([{ key: 'steps', value: (7000).toLocaleString('fr-FR'), label: 'pas par jour en moyenne, sur 2 jours', source: 'Health Connect' }])
  })

  it('pas : dès 7 jours sur les 14 derniers, le même « d’habitude » que l’Accueil (POLISH-SIM-226)', () => {
    // 14 jours avant aujourd'hui (9 → 22/10) : médiane 6 000 ; des jours plus anciens et aujourd'hui tirent la moyenne vers le haut
    const days = []
    for (let d = 9; d <= 22; d++) days.push(hc('steps', `2026-10-${String(d).padStart(2, '0')}T12:00:00`, { value: d % 2 ? 5000 : 7000 }))
    for (let d = 1; d <= 8; d++) days.push(hc('steps', `2026-10-0${d}T12:00:00`, { value: 15000 }))
    days.push(hc('steps', '2026-10-23T09:00:00', { value: 20000 }))
    const facts = summarizeImport(days, NOW)
    expect(facts).toEqual([{ key: 'steps', value: (6000).toLocaleString('fr-FR'), label: 'pas par jour d’habitude, ces 14 derniers jours', source: 'Health Connect' }])
  })

  it('le « d’habitude » des pas est celui de la carte Pas de l’Accueil', async () => {
    const { measureNorms } = await import('./dayDeviations')
    const { buildDailyJournal } = await import('./dailyJournal')
    const entries = []
    for (let d = 1; d <= 23; d++) entries.push(hc('steps', `2026-10-${String(d).padStart(2, '0')}T12:00:00`, { value: 3000 + ((d * 1777) % 6000) }))
    const usual = measureNorms(buildDailyJournal(entries), NOW).norms.steps.usualValue
    expect(summarizeImport(entries, NOW)[0].value).toBe(usual)
  })

  it('VFC de nuit seulement ; au plus 4 chiffres ; ignore ce qui a plus de 30 jours ou une autre source', () => {
    const facts = summarizeImport([
      night(22),
      hc('steps', '2026-10-22T09:00:00', { value: 5000 }),
      hc('heart_rate', '2026-10-22T03:00:00', { subtype: 'heartRateVariability', value: 40 }),
      hc('heart_rate', '2026-10-22T15:00:00', { subtype: 'heartRateVariability', value: 90, during: 'day' }),
      hc('heart_rate', '2026-10-22T05:00:00', { subtype: 'restingHeartRate', bpm: 58 }),
      hc('activity', '2026-10-21T18:00:00', { workoutType: 'running' }),
      hc('steps', '2026-09-01T09:00:00', { value: 99999 }),
      { type: 'steps', source: 'huawei_watch', at: '2026-10-22T10:00:00', payload: { value: 99999 } },
    ], NOW)
    expect(facts.map((f) => f.key)).toEqual(['sleep', 'steps', 'hrv', 'resting'])
    expect(facts[1].value).toBe((5000).toLocaleString('fr-FR'))
    expect(facts[2]).toMatchObject({ value: '40 ms', label: 'de variabilité cardiaque en moyenne, sur 1 mesure' })
  })

  it('séances de sport quand il reste de la place', () => {
    const facts = summarizeImport([hc('activity', '2026-10-21T18:00:00', { workoutType: 'running' })], NOW)
    expect(facts).toEqual([{ key: 'workouts', value: '1', label: 'séance de sport', source: 'Health Connect' }])
  })

  it('une séance écrite par deux apps dans Health Connect compte une fois', () => {
    const run = (sourceName) => hc('activity', '2026-10-21T18:00:00', { workoutType: 'running', durationSeconds: 2700, sourceName })
    const facts = summarizeImport([run('com.sec.android.app.shealth'), run('nl.appyhapps.healthsync')], NOW)
    expect(facts[0]).toMatchObject({ key: 'workouts', value: '1', label: 'séance de sport' })
  })
})

describe('runFirstImport', () => {
  beforeEach(() => localStorage.clear())

  const fakeConnector = (result) => ({
    id: 'health_connect',
    readWindowDays: 29,
    sync: vi.fn(async ({ onProgress }) => {
      onProgress?.({ done: 0, total: 1, label: 'pas' })
      return result
    }),
  })

  it('active le connecteur, lit les 30 jours avant l’autorisation et note la synchro réussie', async () => {
    const c = fakeConnector({ synced: 12, skipped: 0, errors: [] })
    const progress = vi.fn()
    const result = await runFirstImport({ connector: c, onProgress: progress, now: NOW, writer: async () => {} })
    expect(result.synced).toBe(12)
    const { since, until } = c.sync.mock.calls[0][0]
    expect(until).toBe(NOW)
    expect((NOW - since) / 86400000).toBeCloseTo(29)
    expect(progress).toHaveBeenCalledWith({ done: 0, total: 1, label: 'pas' })
    const s = getConnectorSettings('health_connect')
    expect(s.enabled).toBe(true)
    expect(s.firstGrantAt).toBe(NOW.toISOString())
    expect(s.lastSyncAt).toBe(NOW.toISOString())
  })

  it('Android, sans fenêtre de lecture : 30 jours importés (les 6 mois sont pour l’iPhone seulement)', async () => {
    const c = { ...fakeConnector({ synced: 1, skipped: 0, errors: [] }), readWindowDays: undefined }
    await runFirstImport({ connector: c, now: NOW, writer: async () => {} })
    const { since } = c.sync.mock.calls[0][0]
    expect((NOW - since) / 86400000).toBeCloseTo(30)
  })

  it('tout a échoué → lastSyncAt n’avance pas (on réessaiera depuis le même point)', async () => {
    const c = fakeConnector({ synced: 0, skipped: 0, errors: ['steps: refus'] })
    await runFirstImport({ connector: c, now: NOW, writer: async () => {} })
    const s = getConnectorSettings('health_connect')
    expect(s.lastSyncAt).toBeFalsy()
    expect(s.lastAttemptAt).toBe(NOW.toISOString())
  })
})

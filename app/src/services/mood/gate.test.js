import { describe, it, expect } from 'vitest'
import { describeGate, detrendFace, FACE_QUALITY_KEYS, evaluateGate, faceDrift, faceIndexLoo, gateDays, jackknifeCorrelation, GATE_MIN_DAYS } from './gate'
import { predictAffect } from './affectModel'

function rng(seed) {
  let a = seed >>> 0
  const u = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return { u, normal: () => Math.sqrt(-2 * Math.log(u() || 1e-12)) * Math.cos(2 * Math.PI * u()) }
}

const FACE_KEYS = ['smile', 'brow', 'eyes', 'mouth', 'valence', 'arousal']

/**
 * ~80 % des jours notés (1–5) ; `rho(i)` = lien humeur ↔ indice `valence`, les 5 autres indices sont du bruit.
 * `phiMood` / `phiFace` : dérives lentes (AR(1) d'un jour à l'autre) de l'humeur et de chaque indice du visage
 * (lumière de saison, lunettes, coque…), indépendantes entre elles (IDEES.md I121).
 */
function simulateDays({ seed, nDays = 120, rho = () => 0, phiMood = 0, phiFace = 0 }) {
  const { u, normal } = rng(seed)
  const t0 = Date.parse('2026-01-01T00:00:00Z')
  const ar = (prev, phi) => (prev == null ? normal() : phi * prev + Math.sqrt(1 - phi * phi) * normal())
  const days = []
  let mood = null
  const drift = {}
  for (let i = 0; i < nDays; i++) {
    mood = ar(mood, phiMood)
    for (const k of FACE_KEYS) drift[k] = ar(drift[k], phiFace)
    if (u() > 0.8) continue
    const note = Math.min(5, Math.max(1, Math.round(3 + 0.9 * mood + 0.5 * normal())))
    const face = { ...drift }
    const r = rho(i)
    face.valence = r * mood + Math.sqrt(1 - r * r) * drift.valence
    days.push({ date: new Date(t0 + i * 86400000).toISOString().slice(0, 10), note, face })
  }
  return days
}

const share = (n, pred) => {
  let k = 0
  for (let s = 1; s <= n; s++) if (pred(s)) k++
  return k / n
}

describe('gateDays', () => {
  const at = (d, h) => new Date(2026, 0, d, h).toISOString()
  const burst = (d, h, values, trigger = 'unlock', valid = 2) =>
    ({ type: 'face_burst', at: at(d, h), payload: { v: 1, trigger, frames: 3, valid, values } })
  const note = (d, h, score) => ({ type: 'wellbeing', at: at(d, h), payload: { score } })

  it('apparie la note moyenne du jour et les médianes des rafales du déverrouillage', () => {
    const days = gateDays([
      note(5, 12, 2), note(5, 21, 4),
      burst(5, 9, { smile: 0.1 }), burst(5, 13, { smile: 0.5 }), burst(5, 18, { smile: 0.3, brow: 1 }),
      burst(5, 19, { smile: 9 }, 'manual'), // test : jamais pour l'humeur
      burst(5, 20, { smile: 9 }, 'unlock', 0), // aucun visage lu
      burst(6, 9, { smile: 0.2 }), // jour sans note
      note(7, 21, 3), // jour sans lecture
      { type: 'steps', at: at(5, 10), payload: { count: 9000 } },
    ])
    // Valence / éveil du modèle maison (HUMEUR-MAISON), lus sur les indices du visage.
    expect(days).toEqual([{ date: '2026-01-05', note: 3, face: { smile: 0.3, brow: 1, valence: expect.any(Number), arousal: expect.any(Number) } }])
  })

  it('laisse de côté les mesures de qualité de la lecture (lumière, cadrage, accord du duo) : pas des expressions', () => {
    // La lumière du visage suit l'endroit et l'heure (dehors, bureau, soir) : du contexte, pas de l'émotion (I127b).
    const days = gateDays([
      note(5, 21, 4),
      burst(5, 9, { smile: 0.3, valence: 0.2, light: 0.5, yaw: 8, affectGap: 0.1, affectFrames: 3, affectModels: 2 }),
    ])
    // La valence de HSEmotion (0,2) est remplacée par celle du modèle maison (HUMEUR-MAISON).
    const home = predictAffect({ smile: 0.3 })
    expect(days[0].face).toEqual({ smile: 0.3, valence: home.valence, arousal: home.arousal })
    for (const k of FACE_QUALITY_KEYS) expect(days[0].face).not.toHaveProperty(k)
  })
})

describe('jackknifeCorrelation', () => {
  it('rend r de Pearson et un z positif quand x suit y', () => {
    const x = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    const y = [1.2, 1.9, 3.4, 3.8, 5.1, 6.3, 6.8, 8.1, 9.2, 9.7]
    const { r, z } = jackknifeCorrelation(x, y)
    expect(r).toBeGreaterThan(0.99)
    expect(z).toBeGreaterThan(10)
    expect(jackknifeCorrelation([1, 2], [1, 2])).toEqual({ r: 0, z: 0 })
  })
})

describe('faceIndexLoo', () => {
  it('écarte un indice lu trop rarement ou constant', () => {
    const days = simulateDays({ seed: 3, nDays: 40, rho: () => 0.8 }).map((d, i) => ({
      ...d,
      face: { ...d.face, flat: 1, rare: i < 5 ? 1 : undefined },
    }))
    const fit = faceIndexLoo(days)
    expect(fit.keys).not.toContain('flat')
    expect(fit.keys).not.toContain('rare')
    expect(fit.keys).toContain('valence')
    expect(fit.index).toHaveLength(days.length)
  })
})

describe('dérives lentes du visage (I121)', () => {
  const day = (i, smile) => ({ date: `2026-01-${String(i).padStart(2, '0')}`, note: 3, face: { smile } })
  it('compare chaque indice à sa moyenne des 14 jours précédents, sans jamais regarder l’avenir', () => {
    const days = [day(1, 1), day(2, 2), day(3, 3), day(4, 10), day(5, 100)]
    const out = detrendFace(days)
    // Les 3 premiers jours n'ont pas assez de passé ; le 4 : 10 − moyenne(1, 2, 3) ; le 100 du 5 n'y entre pas.
    expect(out.map((d) => d.date)).toEqual(['2026-01-04', '2026-01-05'])
    expect(out[0].face.smile).toBe(8)
    expect(out[1].face.smile).toBe(100 - 4)
  })

  it('mesure la dérive : forte pour une série lisse, nulle pour du bruit', () => {
    const smooth = Array.from({ length: 30 }, (_, i) => day(i + 1, Math.sin(i / 8)))
    expect(faceDrift(smooth)).toBeGreaterThan(0.5)
    const { normal } = rng(4)
    const noisy = Array.from({ length: 30 }, (_, i) => day(i + 1, normal()))
    expect(faceDrift(noisy)).toBeLessThan(0.5)
    expect(faceIndexLoo(smooth.map((d, i) => ({ ...d, note: i % 5 })))?.detrended).toBe(true)
  })
})

// Simulations de 100 à 400 jeux : 1 à 5 s ici, jusqu'à 2,5 fois plus sur un runner de CI chargé (17/11).
const SIMULATION_TIMEOUT = 30000

describe('evaluateGate', () => {
  it(`reste candidate tant qu'il y a moins de ${GATE_MIN_DAYS} jours comparables, et les compte`, () => {
    const days = simulateDays({ seed: 1, nDays: 30, rho: () => 0.95 })
    const g = evaluateGate(days)
    expect(g.state).toBe('candidate')
    expect(g.nDays).toBe(days.length)
    expect(g.needed).toBe(GATE_MIN_DAYS)
    expect(evaluateGate([]).state).toBe('candidate')
  })

  it('sans aucun lien, ne s’ouvre presque jamais en 120 jours (≤ 3 % sur 200 jeux)', () => {
    const opened = share(200, (s) => evaluateGate(simulateDays({ seed: s * 7 + 1 })).periods.length > 0)
    expect(opened).toBeLessThanOrEqual(0.03)
  }, SIMULATION_TIMEOUT)

  it('humeur et visage qui dérivent lentement sans lien : faux départs < 3 % en 120 jours (I121)', () => {
    for (const [phiMood, phiFace] of [[0.6, 0.6], [0.8, 0.95]]) {
      const opened = share(200, (s) => evaluateGate(simulateDays({ seed: s * 7 + 1, phiMood, phiFace })).periods.length > 0)
      expect(opened).toBeLessThan(0.03)
    }
  }, SIMULATION_TIMEOUT)

  it('note l’autocorrélation retenue (a) pour le diagnostic', () => {
    const g = evaluateGate(simulateDays({ seed: 5, phiMood: 0.8, phiFace: 0.95 }))
    expect(g.a).toBeGreaterThan(0.3)
    expect(g.a).toBeLessThan(1)
    expect(evaluateGate(simulateDays({ seed: 5 })).a).toBeLessThan(0.2)
  })

  it('un lien net s’ouvre en 90 jours dans ≥ 80 % des jeux, quel que soit son sens', () => {
    for (const rho of [0.7, -0.7]) {
      const opened = share(200, (s) => {
        const g = evaluateGate(simulateDays({ seed: s * 7 + 1, rho: () => rho }), { today: '2026-03-31' })
        return g.periods[0]?.from <= '2026-03-31'
      })
      expect(opened).toBeGreaterThanOrEqual(0.8)
    }
  }, SIMULATION_TIMEOUT)

  it('un lien net qui dure se referme rarement (≤ 15 %)', () => {
    const closed = share(200, (s) => evaluateGate(simulateDays({ seed: s * 7 + 1, rho: () => 0.7 })).closedAt != null)
    expect(closed).toBeLessThanOrEqual(0.15)
  }, SIMULATION_TIMEOUT)

  it('se referme quand le lien disparaît, puis ne compte que les jours suivants', () => {
    let closed = 0
    for (let s = 1; s <= 100; s++) {
      const g = evaluateGate(simulateDays({ seed: s * 13 + 5, nDays: 200, rho: (i) => (i < 90 ? 0.8 : 0) }))
      const c = g.periods.find((p) => p.to && p.to > '2026-03-31')
      if (c) closed++
      if (g.state === 'candidate' && g.closedAt) expect(g.nDays).toBeLessThan(200 - 90)
    }
    expect(closed).toBeGreaterThanOrEqual(90)
  }, SIMULATION_TIMEOUT)

  it('l’historique des regards est hebdomadaire et l’ouverture datée', () => {
    const g = evaluateGate(simulateDays({ seed: 8, rho: () => 0.8 }), { today: '2026-04-30' })
    expect(g.looks.length).toBe(17)
    expect(g.looks[0].date).toBe('2026-01-07')
    expect(g.state).toBe('active')
    expect(g.openedAt).toBe(g.periods[0].from)
    expect(g.z).toBeGreaterThan(0)
  })
})

describe('describeGate', () => {
  const base = { needed: 30, openedAt: null, closedAt: null }
  it('compte les jours de la vérification facultative, sans jamais bloquer l’affichage', () => {
    expect(describeGate({ ...base, state: 'candidate', nDays: 1 })).toMatch(/^Vérification facultative : 1 jour sur 30 avec une note/)
    expect(describeGate({ ...base, state: 'candidate', nDays: 45 })).toMatch(/ne suit pas encore nettement vos notes/)
    expect(describeGate({ ...base, state: 'candidate', nDays: 3, closedAt: '2026-12-01' })).toMatch(/^Le lien visage ↔ notes s’est perdu le 1er décembre : on recompte/)
    expect(describeGate({ ...base, state: 'active', nDays: 50, openedAt: '2026-11-20' })).toMatch(/suit vos notes depuis le 20 novembre/)
    expect(describeGate(null)).toMatch(/facultatives/)
    for (const g of [null, { ...base, state: 'candidate', nDays: 1 }, { ...base, state: 'candidate', nDays: 45 }]) {
      expect(describeGate(g)).not.toMatch(/[Rr]ien n’est affiché/)
    }
  })
})

describe('evaluateGate — mémoïsation (perf, BACKLOG « evaluateGate recalculé 3 fois »)', () => {
  const build = (n, seed = 3) => {
    let s = seed
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    return Array.from({ length: n }, (_, i) => ({
      date: new Date(Date.UTC(2026, 0, 1) + i * 86400000).toISOString().slice(0, 10),
      note: 1 + Math.round(r() * 4),
      face: { smile: r(), brow: r() },
    }))
  }

  it('même contenu (nouveaux tableaux) : même résultat, sans le recalculer', () => {
    const days = build(200)
    const t0 = performance.now()
    const first = evaluateGate(days, { today: '2026-08-01' })
    const computed = performance.now() - t0
    const t = performance.now()
    const second = evaluateGate(build(200), { today: '2026-08-01' })
    expect(performance.now() - t).toBeLessThan(Math.max(2, computed / 4))
    expect(second).toEqual(first)
  })

  it('le résultat rendu est une copie : le modifier ne touche pas les appels suivants', () => {
    const a = evaluateGate(build(40, 5))
    a.looks.push({ date: 'x' })
    a.state = 'zzz'
    const b = evaluateGate(build(40, 5))
    expect(b.state).not.toBe('zzz')
    expect(b.looks.some((l) => l.date === 'x')).toBe(false)
  })

  it('un jour, une note ou une date du jour différents donnent un nouveau calcul', () => {
    const days = build(60, 9)
    const base = evaluateGate(days)
    expect(base.r).not.toBeNull()
    const changed = days.map((d, i) => (i === 10 ? { ...d, note: d.note === 5 ? 1 : 5 } : d))
    expect(evaluateGate(changed).r).not.toBe(base.r)
    expect(evaluateGate(days, { today: '2026-12-31' }).looks.length).toBeGreaterThan(base.looks.length)
  })
})

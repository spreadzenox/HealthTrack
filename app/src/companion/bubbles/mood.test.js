import { describe, it, expect } from 'vitest'
import { moodLevel, dayMood, MOOD_WORDS, moodFill, hardDay, painDay, MOOD_HARD_WORD } from './mood'

const mem = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }
}
const D = (h, day = 16) => new Date(2026, 10, day, h)

describe('humeur du jour', () => {
  it('plancher Tranquille, le premier geste fait monter, tout noté = Rayonnant', () => {
    expect(MOOD_WORDS[moodLevel(0, 5)]).toBe('Tranquille')
    expect(moodLevel(1, 6)).toBe(1)
    expect(MOOD_WORDS[moodLevel(5, 5)]).toBe('Rayonnant')
    expect(moodLevel(3, 0)).toBe(0)
  })

  it('ne redescend jamais dans la journée, repart de Tranquille le lendemain', () => {
    const storage = mem()
    expect(dayMood(3, 5, { now: D(10), storage }).level).toBe(3)
    // une saisie annulée, ou une habitude de plus : la jauge garde son cran
    expect(dayMood(2, 5, { now: D(11), storage }).level).toBe(3)
    expect(dayMood(3, 8, { now: D(12), storage }).word).toBe('Ravi')
    expect(dayMood(0, 5, { now: D(9, 17), storage }).word).toBe('Tranquille')
  })

  it('dit quand elle vient de monter', () => {
    const storage = mem()
    expect(dayMood(0, 4, { now: D(8), storage }).rose).toBe(false)
    expect(dayMood(1, 4, { now: D(9), storage }).rose).toBe(true)
    expect(dayMood(1, 4, { now: D(9), storage }).rose).toBe(false)
  })

  it('la jauge garde un peu de couleur au plancher', () => {
    expect(moodFill(0)).toBeGreaterThan(0)
    expect(moodFill(4)).toBe(1)
  })
})

describe('jour difficile (brief § 8 : Pilou réconfortant, jamais « de bonne humeur » après une note basse)', () => {
  const note = (score, h, day = 16) => ({ type: 'wellbeing', source: 'app_wellbeing', at: D(h, day).toISOString(), payload: { score } })

  it('la dernière note du jour « Bof » ou « Difficile » fait un jour difficile', () => {
    expect(hardDay([note(1.25, 9)], D(10))).toBe(true) // « Bof » (2 sur 5)
    expect(hardDay([note(0, 9)], D(10))).toBe(true) // « Difficile »
    expect(hardDay([note(2.5, 9)], D(10))).toBe(false) // « Correct »
    expect(hardDay([note(0, 8), note(5, 9)], D(10))).toBe(false) // la plus récente compte
    expect(hardDay([note(0, 9, 15)], D(10))).toBe(false) // hier ne compte pas
    expect(hardDay([], D(10))).toBe(false)
  })

  it('une lecture du visage ne fait pas un jour difficile', () => {
    expect(hardDay([{ type: 'wellbeing', source: 'face_auto', at: D(9).toISOString(), payload: { score: 0 } }], D(10))).toBe(false)
  })

  it('jour difficile : la note basse ne fait pas monter la jauge, le mot dit « Près de vous » (POLISH-SIM-181)', () => {
    const storage = mem()
    // la note « Bof » est le seul geste du jour : même cran qu'avant elle, sans « vient de monter »
    const m = dayMood(1, 5, { now: D(10), storage, hard: true })
    expect(m.level).toBe(0)
    expect(m.rose).toBe(false)
    expect(m.word).toBe(MOOD_HARD_WORD)
    expect(m.word).toBe('Près de vous')
    expect(m.calm).toBe(true)
    // les autres gestes du jour la font monter comme avant, le mot reste « Près de vous »
    const n = dayMood(3, 5, { now: D(11), storage, hard: true })
    expect(n.level).toBe(moodLevel(2, 5))
    expect(n.rose).toBe(true)
    expect(n.word).toBe(MOOD_HARD_WORD)
    // sans geste, le plancher reste « Tranquille »
    expect(dayMood(0, 5, { now: D(9, 17), storage: mem(), hard: true }).word).toBe('Tranquille')
    // une meilleure note plus tard : la jauge compte la note et retrouve son mot
    expect(dayMood(3, 5, { now: D(12), storage }).word).toBe(MOOD_WORDS[moodLevel(3, 5)])
  })

  it('jour difficile après d\'autres gestes : la jauge garde son cran, ne redescend pas', () => {
    const storage = mem()
    expect(dayMood(2, 5, { now: D(9), storage }).level).toBe(moodLevel(2, 5))
    const m = dayMood(3, 5, { now: D(10), storage, hard: true })
    expect(m.level).toBe(moodLevel(2, 5))
    expect(m.rose).toBe(false)
    expect(m.word).toBe(MOOD_HARD_WORD)
  })
})

describe('note de ventre « Douleur » (POLISH-SIM-197 : jamais « Ravi » juste après une douleur, brief § 8)', () => {
  const gut = (level, h, { day = 16, scope } = {}) => ({
    type: 'gut', source: 'app_gut', at: D(h, day).toISOString(), payload: scope ? { level, scope } : { level },
  })

  it('la dernière note de ventre du jour « Douleur » fait un jour difficile ; dit si elle compte comme geste', () => {
    expect(painDay([gut('pain', 9)], D(10))).toEqual({ counted: false }) // note d'un moment
    expect(painDay([gut('pain', 20, { scope: 'day' })], D(21))).toEqual({ counted: true }) // bilan du soir
    expect(painDay([gut('pain', 8), gut('calm', 9)], D(10))).toBeNull() // la plus récente compte
    expect(painDay([gut('discomfort', 9)], D(10))).toBeNull()
    expect(painDay([gut('pain', 9, { day: 15 })], D(10))).toBeNull() // hier ne compte pas
    expect(painDay([], D(10))).toBeNull()
  })

  it('après une douleur notée, le mot dit « Près de vous », même sans autre geste', () => {
    const m = dayMood(0, 5, { now: D(10), storage: mem(), pain: { counted: false } })
    expect(m.word).toBe(MOOD_HARD_WORD)
    expect(m.calm).toBe(true)
  })

  it('la douleur ne fait pas monter la jauge ; les autres gestes oui, le mot reste « Près de vous »', () => {
    const storage = mem()
    const m = dayMood(1, 5, { now: D(20), storage, pain: { counted: true } })
    expect(m.level).toBe(0)
    expect(m.rose).toBe(false)
    const n = dayMood(4, 5, { now: D(21), storage, pain: { counted: false } })
    expect(n.level).toBe(moodLevel(4, 5))
    expect(n.word).toBe(MOOD_HARD_WORD)
    expect(n.word).not.toBe('Ravi')
  })
})

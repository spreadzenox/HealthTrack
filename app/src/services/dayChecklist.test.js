import { describe, it, expect } from 'vitest'
import { habitEntry } from './habits'
import { getNutritionTable } from '../data/nutritionTable'
import { dayChecklist, mealSlotOf, mealSlotOfEntry, slotMealAt, MEAL_SLOTS } from './dayChecklist'

const at = (h, m = 0, dayOffset = 0) => new Date(2026, 10, 15 + dayOffset, h, m).toISOString()
const meal = (h, dish = 'Repas') => ({ id: `m${h}`, type: 'food', at: at(h), payload: { dish } })
// kcal pour 100 g d'Abondance dans la table locale (Ciqual)
const ABONDANCE = getNutritionTable().Abondance.energy_kcal
const kmeal = (h, grams) => ({ id: `k${h}`, type: 'food', at: at(h), payload: { items: [{ ingredient: 'Abondance', quantity_g: grams }] } })
const NOON = new Date(2026, 10, 15, 12, 0)
const EVENING = new Date(2026, 10, 15, 20, 0)

describe('mealSlotOf', () => {
  it('range un repas dans Matin, Midi ou Soir selon son heure', () => {
    expect(MEAL_SLOTS.map((s) => s.label)).toEqual(['Matin', 'Midi', 'Soir'])
    expect(mealSlotOf(at(7, 30))).toBe('morning')
    expect(mealSlotOf(at(10, 59))).toBe('morning')
    expect(mealSlotOf(at(11))).toBe('noon')
    expect(mealSlotOf(at(15, 59))).toBe('noon')
    expect(mealSlotOf(at(16))).toBe('evening')
    expect(mealSlotOf(at(23, 30))).toBe('evening')
  })
})

describe('cercle touché (POLISH-SIM-122)', () => {
  const MORNING = new Date(2026, 10, 15, 8, 34)
  const AFTERNOON = new Date(2026, 10, 15, 15, 0)
  const LATE = new Date(2026, 10, 15, 21, 0)

  it('le créneau du repas suit le cercle touché, puis son heure', () => {
    expect(mealSlotOfEntry({ at: at(8, 34), payload: { slot: 'noon' } })).toBe('noon')
    expect(mealSlotOfEntry({ at: at(8, 34), payload: {} })).toBe('morning')
    expect(mealSlotOfEntry({ at: at(8, 34), payload: { slot: 'brunch' } })).toBe('morning')
    expect(mealSlotOfEntry({ at: at(8, 34) })).toBe('morning')
  })

  it('heure proposée : maintenant dans le créneau, son milieu s’il est passé, jamais dans le futur', () => {
    expect(slotMealAt('morning', MORNING)).toBe(MORNING.toISOString())
    expect(slotMealAt('morning', AFTERNOON)).toBe(at(8))
    expect(slotMealAt('noon', LATE)).toBe(at(12, 30))
    expect(slotMealAt('evening', LATE)).toBe(LATE.toISOString())
    // Midi touché à 08:34 : le repas ne peut pas être dans le futur, il garde l'heure actuelle
    expect(slotMealAt('noon', MORNING)).toBe(MORNING.toISOString())
    expect(slotMealAt('inconnu', MORNING)).toBe(MORNING.toISOString())
  })

})

describe('dayChecklist', () => {
  it('journée vide sans objectif digestion : repas et bien-être, jamais le ventre', () => {
    const c = dayChecklist([], { now: NOON, askGut: false })
    expect(c.tasks.map((t) => t.id)).toEqual(['calories', 'wellbeing'])
    // les calories du jour comptent pour une chose (R29-REPAS-CALORIES)
    expect(c.remaining).toBe(2)
    expect(c.allDone).toBe(false)
  })

  it('avec l’objectif digestion : le ventre attend le soir, puis se note', () => {
    const before = dayChecklist([], { now: NOON, askGut: true })
    expect(before.tasks.map((t) => t.id)).toEqual(['calories', 'wellbeing', 'gut'])
    expect(before.tasks[2]).toMatchObject({ done: false, available: false })
    expect(before.remaining).toBe(3)
    const after = dayChecklist([], { now: EVENING, askGut: true })
    expect(after.tasks[2]).toMatchObject({ done: false, available: true })
  })

  it('la ligne « Calories du jour » additionne les repas ; sans repère, faite au premier repas (R29-REPAS-CALORIES)', () => {
    const none = dayChecklist([], { now: NOON, calories: { enabled: true, targetKcal: null } })
    expect(none.tasks[0]).toMatchObject({ id: 'calories', done: false, kcal: 0, target: null, counting: true })
    const one = dayChecklist([kmeal(8, 200)], { now: NOON, calories: { enabled: true, targetKcal: null } })
    expect(one.tasks[0].done).toBe(true)
    expect(one.tasks[0].kcal).toBe(Math.round(ABONDANCE * 2))
  })

  it('avec un repère : faite à 90 %, rien de signalé au-delà', () => {
    const goal = { enabled: true, targetKcal: 2000 }
    const per100 = ABONDANCE
    const grams = (k) => Math.round((k / per100) * 100)
    const short = dayChecklist([kmeal(8, grams(900)), kmeal(13, grams(850))], { now: EVENING, calories: goal })
    expect(short.tasks[0].done).toBe(false)
    expect(short.remaining).toBe(2)
    const enough = dayChecklist([kmeal(8, grams(900)), kmeal(13, grams(900))], { now: EVENING, calories: goal })
    expect(enough.tasks[0].kcal).toBeGreaterThanOrEqual(1800)
    expect(enough.tasks[0].done).toBe(true)
    expect(enough.remaining).toBe(1)
  })

  it('un repas aux grammes inconnus est signalé, sans kcal inventées', () => {
    const c = dayChecklist([meal(8), kmeal(13, 100)], { now: EVENING, calories: { enabled: true, targetKcal: 2000 } })
    const rows = c.tasks[0].meals
    expect(rows.map((r) => r.kcal)).toEqual([0, Math.round(ABONDANCE)])
    expect(rows.map((r) => r.uncounted)).toEqual([false, false])
    const vague = { id: 'v', type: 'food', at: at(19), payload: { items: [{ ingredient: 'Abondance', quantity: '1 part' }] } }
    expect(dayChecklist([vague], { now: EVENING, calories: { enabled: true, targetKcal: 2000 } }).tasks[0].meals[0].uncounted).toBe(true)
  })

  it('« Compter mes calories » décoché : la ligne reste, hors du compte', () => {
    const c = dayChecklist([], { now: NOON, calories: { enabled: false, targetKcal: 2000 } })
    expect(c.tasks[0]).toMatchObject({ id: 'calories', optional: true, counting: false, done: false, target: null })
    expect(c.remaining).toBe(1)
    const noted = dayChecklist([{ id: 4, type: 'wellbeing', at: at(9), payload: { score: 4 } }], { now: NOON, calories: { enabled: false } })
    expect(noted.allDone).toBe(true)
  })

  it('seule une note de bien-être d’aujourd’hui compte ; une lecture du visage ne coche rien', () => {
    const yesterday = { id: 1, type: 'wellbeing', at: at(10, 0, -1), payload: { score: 4 } }
    const face = { id: 2, type: 'face_burst', at: at(9), payload: {} }
    expect(dayChecklist([yesterday, face], { now: NOON, askGut: false }).tasks[1].done).toBe(false)
    const note = { id: 3, type: 'wellbeing', at: at(9), payload: { score: 4 } }
    const c = dayChecklist([yesterday, face, note], { now: NOON, askGut: false })
    expect(c.tasks[1].done).toBe(true)
    expect(c.tasks[1].entry).toBe(note)
  })

  it('le ventre est fait avec le bilan du jour, pas avec une note d’un moment', () => {
    const moment = { id: 1, type: 'gut', at: at(19), payload: { level: 'calm' } }
    expect(dayChecklist([moment], { now: EVENING, askGut: true }).tasks[2].done).toBe(false)
    const bilan = { id: 2, type: 'gut', at: at(19, 30), payload: { level: 'discomfort', scope: 'day' } }
    const c = dayChecklist([moment, bilan], { now: EVENING, askGut: true })
    expect(c.tasks[2].done).toBe(true)
    expect(c.tasks[2].entry).toBe(bilan)
  })

  it('une note digestive du matin va dans « Déjà noté » et sur la ligne du soir, qui reste à faire (POLISH-SIM-123)', () => {
    const MORNING = new Date(2026, 10, 15, 8, 40)
    const gene = { id: 'g1', type: 'gut', at: at(8, 35), payload: { level: 'discomfort' } }
    const vieille = { id: 'g0', type: 'gut', at: at(8, 35, -1), payload: { level: 'pain' } }
    const c = dayChecklist([vieille, gene], { now: MORNING, askGut: true })
    const gut = c.tasks.find((t) => t.id === 'gut')
    expect(gut.done).toBe(false)
    expect(gut.available).toBe(false)
    expect(gut.moment).toBe(gene)
    expect(c.noted).toEqual([{ kind: 'gutMoment', entry: gene }])
    // Sans l'objectif digestion, la note se voit quand même dans « Déjà noté »
    expect(dayChecklist([gene], { now: MORNING, askGut: false }).noted.map((n) => n.kind)).toEqual(['gutMoment'])
    // Une note sans niveau connu ne compte pas
    expect(dayChecklist([{ ...gene, payload: { level: 'x' } }], { now: MORNING, askGut: true }).noted).toEqual([])
  })

  it('la ligne du soir cite la note du moment la plus récente, et le bilan reste seul « gut »', () => {
    const a = { id: 'a', type: 'gut', at: at(8), payload: { level: 'calm' } }
    const b = { id: 'b', type: 'gut', at: at(15), payload: { level: 'pain' } }
    const bilan = { id: 'd', type: 'gut', at: at(20), payload: { level: 'calm', scope: 'day' } }
    expect(dayChecklist([b, a], { now: NOON, askGut: true }).tasks.find((t) => t.id === 'gut').moment).toBe(b)
    const c = dayChecklist([a, bilan], { now: EVENING, askGut: true })
    expect(c.noted.map((n) => n.kind)).toEqual(['gutMoment', 'gut'])
  })

  it('tout est noté : plus rien à faire, et la liste de ce qui est déjà noté', () => {
    const entries = [
      meal(8, 'Tartines'), meal(13, 'Salade'), meal(19, 'Soupe'),
      { id: 4, type: 'wellbeing', at: at(9), payload: { score: 4 } },
      { id: 5, type: 'gut', at: at(19, 30), payload: { level: 'calm', scope: 'day' } },
    ]
    const c = dayChecklist(entries, { now: EVENING, askGut: true, calories: { enabled: true, targetKcal: null } })
    expect(c.allDone).toBe(true)
    expect(c.remaining).toBe(0)
    expect(c.noted.map((n) => n.kind)).toEqual(['meal', 'wellbeing', 'meal', 'meal', 'gut'])
  })

  it('« déjà noté » compte aussi les repas d’une ligne encore ouverte', () => {
    const c = dayChecklist([meal(8)], { now: NOON, askGut: false, calories: { enabled: true, targetKcal: 2000 } })
    expect(c.noted).toHaveLength(1)
    expect(c.remaining).toBe(2)
  })

  it('le repère vient du réglage local quand rien n’est passé', () => {
    localStorage.setItem('healthtrack_calorie_goal', JSON.stringify({ enabled: true, targetKcal: 1800 }))
    expect(dayChecklist([], { now: NOON }).tasks[0].target).toBe(1800)
    localStorage.removeItem('healthtrack_calorie_goal')
    expect(dayChecklist([], { now: NOON }).tasks[0].target).toBeNull()
  })
})

describe('habitudes dans la checklist (refonte étape 4)', () => {
  const now = new Date(2026, 10, 15, 14, 0)
  const habits = [{ id: 'meditation', label: 'Méditation' }, { id: 'reading', label: 'Lecture' }]

  it('ajoute une ligne par habitude suivie, entre le bien-être et la digestion', () => {
    const list = dayChecklist([], { now, askGut: true, habits })
    expect(list.tasks.map((t) => t.id)).toEqual(['calories', 'wellbeing', 'habit:meditation', 'habit:reading', 'gut'])
    expect(list.remaining).toBe(5)
  })

  it('tient « non » pour une réponse : la ligne est faite, et rangée dans « Déjà noté »', () => {
    const entries = [{ id: 7, ...habitEntry(habits[1], '2026-11-15', false) }, { id: 8, ...habitEntry(habits[0], '2026-11-14', true) }]
    const list = dayChecklist(entries, { now, habits })
    expect(list.tasks.find((t) => t.id === 'habit:reading')).toMatchObject({ done: true, entry: { id: 7 } })
    expect(list.tasks.find((t) => t.id === 'habit:meditation').done).toBe(false)
    expect(list.noted).toEqual([{ kind: 'habit', entry: entries[0], habit: habits[1] }])
  })

  it('ne demande rien pour une habitude qui n’est plus suivie', () => {
    const entries = [{ id: 7, ...habitEntry(habits[1], '2026-11-15', true) }]
    const list = dayChecklist(entries, { now, habits: [] })
    expect(list.tasks.map((t) => t.id)).toEqual(['calories', 'wellbeing'])
    expect(list.noted).toEqual([])
  })
})

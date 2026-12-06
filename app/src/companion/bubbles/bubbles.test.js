import { describe, it, expect } from 'vitest'
import { homeBubbles, habitQuestion, poppedMessage, bubblesLeftText, orbitLayout, GIFT_SPOT } from './bubbles'
import { habitEntry } from '../../services/habits'

const at = (h, m = 0) => new Date(2026, 10, 16, h, m).toISOString()
const NOW = new Date(2026, 10, 16, 14, 0)
const MED = { id: 'meditation', label: 'Méditation' }
const READ = { id: 'reading', label: 'Lecture' }

describe('homeBubbles', () => {
  it('une bulle par chose à noter aujourd’hui, sans le ventre hors objectif digestion', () => {
    const r = homeBubbles([], { now: NOW, habits: [MED] })
    expect(r.bubbles.map((b) => b.id)).toEqual(['calories', 'wellbeing', 'habit:meditation'])
    expect(r.bubbles.find((b) => b.id === 'gut')).toBeUndefined()
    expect(r.total).toBe(3)
    expect(r.done).toBe(0)
  })

  it('compte ce qui reste comme Ma journée : les calories comptent pour une (R29-REPAS-CALORIES)', () => {
    localStorage.setItem('healthtrack_calorie_goal', JSON.stringify({ enabled: true, targetKcal: 2000 }))
    const r = homeBubbles([{ type: 'food', at: at(8) }], { now: NOW, habits: [MED] })
    expect(r.bubbles).toHaveLength(3)
    expect(r.remaining).toBe(3)
    localStorage.clear()
  })

  it('la bulle dit le total du jour et se remplit vers le repère ; sans repère, elle part au premier repas', () => {
    localStorage.setItem('healthtrack_calorie_goal', JSON.stringify({ enabled: true, targetKcal: 2000 }))
    const food = { type: 'food', at: at(8), payload: { items: [{ ingredient: 'Abondance', quantity_g: 100 }] } }
    const one = homeBubbles([food], { now: NOW })
    const meals = one.bubbles.find((b) => b.id === 'calories')
    expect(meals.label).toMatch(/^\d+\u00a0kcal$/)
    expect(meals.total).toBe(2000)
    expect(meals.fill).toBeGreaterThan(0)
    expect(homeBubbles([], { now: NOW }).bubbles[0].label).toBe('Repas')
    localStorage.clear()
    expect(homeBubbles([food], { now: NOW }).bubbles.find((b) => b.id === 'calories')).toBeUndefined()
  })

  it('« Compter mes calories » décoché : la bulle Repas reste jusqu’au premier repas, hors du compte', () => {
    localStorage.setItem('healthtrack_calorie_goal', JSON.stringify({ enabled: false }))
    const empty = homeBubbles([], { now: NOW })
    expect(empty.bubbles.map((b) => b.id)).toEqual(['calories', 'wellbeing'])
    expect(empty.total).toBe(1)
    expect(homeBubbles([{ type: 'food', at: at(8) }], { now: NOW }).bubbles.map((b) => b.id)).toEqual(['wellbeing'])
    localStorage.clear()
  })

  it('« Non » fait partir la bulle comme « Oui »', () => {
    const yes = homeBubbles([habitEntry(MED, '2026-11-16', true)], { now: NOW, habits: [MED, READ] })
    const no = homeBubbles([habitEntry(MED, '2026-11-16', false)], { now: NOW, habits: [MED, READ] })
    expect(yes.bubbles.map((b) => b.id)).toEqual(no.bubbles.map((b) => b.id))
    expect(no.bubbles.some((b) => b.id === 'habit:meditation')).toBe(false)
    expect(no.done).toBe(1)
  })

  it('la digestion attend le soir, avec un texte pour le lecteur d’écran', () => {
    const r = homeBubbles([], { now: NOW, askGut: true })
    const gut = r.bubbles.find((b) => b.id === 'gut')
    expect(gut.waiting).toBe(true)
    expect(gut.ariaLabel).toMatch(/à partir de \d+ h/)
    // POLISH-SIM-232 : une note du matin ne remplace pas le bilan du soir ; la bulle le dit en clair
    expect(gut.label).toBe('Ce soir')
    const evening = homeBubbles([], { now: new Date(2026, 10, 16, 20), askGut: true })
    expect(evening.bubbles.find((b) => b.id === 'gut').waiting).toBe(false)
    expect(evening.bubbles.find((b) => b.id === 'gut').label).toBe('Digestion')
  })

  it('chaque bulle a un mot et un texte d’accessibilité', () => {
    const r = homeBubbles([], { now: NOW, askGut: true, habits: [MED, READ, { id: 'custom:velo', label: 'Vélo' }] })
    for (const b of r.bubbles) {
      expect(b.label).toBeTruthy()
      expect(b.ariaLabel).toContain(b.kind === 'meal' ? 'Repas' : b.label)
    }
  })
})

describe('textes', () => {
  it('questions des habitudes', () => {
    expect(habitQuestion(MED)).toBe('Avez-vous médité aujourd’hui ?')
    expect(habitQuestion({ id: 'custom:velo', label: 'Vélo' })).toBe('Vélo, aujourd’hui ?')
  })
  it('message bref et reste à faire', () => {
    expect(poppedMessage({ kind: 'habit', label: 'Lecture' }, false)).toBe('Lecture : non, c’est noté.')
    // POLISH-SIM-174 : mêmes mots que Ma journée (« Encore N choses aujourd’hui »)
    expect(bubblesLeftText(3)).toBe('Encore 3 choses aujourd’hui')
    expect(bubblesLeftText(1)).toBe('Encore 1 chose aujourd’hui')
    expect(bubblesLeftText(0)).toBe('Plus rien à faire aujourd’hui')
  })
  it('un jour « avec » d’un essai, rien à noter mais pas « rien à faire » (POLISH-SIM-231)', () => {
    expect(bubblesLeftText(0, { trialToday: true })).toBe('Plus rien à noter aujourd’hui')
    expect(bubblesLeftText(2, { trialToday: true })).toBe('Encore 2 choses aujourd’hui')
    expect(bubblesLeftText(0, { trialToday: false })).toBe('Plus rien à faire aujourd’hui')
  })
})

describe('orbitLayout', () => {
  it('reste dans le cadre et ne superpose pas deux bulles', () => {
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
      for (const phase of [0, 0.7, 2, 4.4]) {
        const pts = orbitLayout(n, phase)
        expect(pts).toHaveLength(n)
        for (const p of pts) {
          expect(p.x).toBeGreaterThan(0.08)
          expect(p.x).toBeLessThan(0.92)
          expect(p.y).toBeGreaterThan(0.03)
          expect(p.y).toBeLessThan(0.8)
          expect(p.scale).toBeGreaterThanOrEqual(0.8 * (n > 6 ? 0.85 : 1) - 1e-9)
        }
        // bulle = 21 % de la largeur × son échelle ; cadre 10/9 : jamais deux bulles qui se touchent
        for (let i = 0; i < n; i++) {
          for (let j = i + 1; j < n; j++) {
            const d = Math.hypot(pts[i].x - pts[j].x, (pts[i].y - pts[j].y) * 0.9)
            expect(d).toBeGreaterThan(0.105 * (pts[i].scale + pts[j].scale) * 1.1)
          }
        }
      }
    }
  })

  it('derrière, la bulle est plus petite et au-dessus', () => {
    const [front] = orbitLayout(1, Math.PI / 2)
    const [back] = orbitLayout(1, -Math.PI / 2)
    expect(back.back).toBe(true)
    expect(front.back).toBe(false)
    expect(back.scale).toBeLessThan(front.scale)
    expect(back.y).toBeLessThan(front.y)
  })
})

describe('GIFT_SPOT', () => {
  it('la bulle cadeau ne se pose jamais sur une bulle de l’orbite, quelle que soit la rotation (POLISH-SIM-148)', () => {
    // bulle cadeau : 54 px sur un cadre de 412 px, soit un rayon de 0,066 ; même mesure que le test de l'orbite
    for (let n = 1; n <= 9; n++) {
      for (let phase = 0; phase < 2 * Math.PI; phase += 0.05) {
        for (const p of orbitLayout(n, phase)) {
          const d = Math.hypot(p.x - GIFT_SPOT.x, (p.y - GIFT_SPOT.y) * 0.9)
          expect(d).toBeGreaterThan(0.105 * p.scale + 0.066)
        }
      }
    }
  })

  it('reste dans le cadre, au-dessus de l’étiquette de l’îlot', () => {
    expect(GIFT_SPOT.x - 0.066).toBeGreaterThan(0)
    expect(GIFT_SPOT.y + 0.085).toBeLessThan(0.87)
  })
})

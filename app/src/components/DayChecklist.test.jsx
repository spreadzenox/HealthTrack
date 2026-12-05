import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import DayChecklist from './DayChecklist'
import { markMealNoted } from '../settings/calorieGoal'

const at = (h, m = 0) => new Date(2026, 10, 15, h, m).toISOString()
const meal = (h, dish) => ({ id: `m${h}`, type: 'food', at: at(h), payload: { dish } })
const NOON = new Date(2026, 10, 15, 12, 0)
const EVENING = new Date(2026, 10, 15, 20, 0)
const note = { id: 'w', type: 'wellbeing', at: at(9), payload: { score: 4 } }
const bilan = { id: 'g', type: 'gut', at: at(19, 30), payload: { level: 'calm', scope: 'day' } }

function show(props) {
  const p = { entries: [], askGut: false, now: NOON, onWellbeing: vi.fn(), onGut: vi.fn(), ...props }
  const utils = render(<MemoryRouter><DayChecklist {...p} /></MemoryRouter>)
  return { ...utils, props: p, again: (next) => utils.rerender(<MemoryRouter><DayChecklist {...p} {...next} /></MemoryRouter>) }
}

describe('DayChecklist (refonte étape 3)', () => {
  it('journée vide : « Encore 2 choses aujourd’hui », la carte « Calories du jour » et « Noter » le bien-être', () => {
    const { props } = show()
    expect(screen.getByText('Encore 2 choses aujourd’hui')).toBeInTheDocument()
    const card = screen.getByRole('group', { name: 'Calories du jour' })
    // Relevé des personas du 30/11 : « Calories du jour 0 kcal » chez qui ne note aucun repas ; sans repas ni repère, pas de total
    expect(within(card).queryByTestId('day-kcal-total')).not.toBeInTheDocument()
    expect(within(card).queryByText(/kcal/)).not.toBeInTheDocument()
    expect(within(card).getByRole('button', { name: 'Photographier un repas' })).toBeInTheDocument()
    expect(within(card).getByRole('link', { name: 'Décrire' })).toHaveAttribute('href', '/repas/nouveau')
    expect(within(card).getByRole('link', { name: 'Choisir mon repère' })).toHaveAttribute('href', '/settings#calories')
    fireEvent.click(within(screen.getByRole('group', { name: 'Bien-être' })).getByRole('button', { name: 'Noter' }))
    expect(props.onWellbeing).toHaveBeenCalled()
    expect(screen.queryByText(/digestion/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Déjà noté/)).not.toBeInTheDocument()
  })

  it('POLISH-SIM-185 : une autre feuille ouverte, celle du repère attend qu’elle se ferme', () => {
    localStorage.clear()
    markMealNoted()
    const { again } = show({ entries: [meal(8, 'Tartines')], now: EVENING, sheetOpen: true })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    again({ sheetOpen: false })
    expect(screen.getByRole('dialog', { name: 'Votre repère de calories' })).toBeInTheDocument()
    localStorage.clear()
    markMealNoted(null)
  })

  it('une seule chose restante s’écrit au singulier', () => {
    show({ entries: [meal(8, 'Tartines')], now: EVENING })
    expect(screen.getByText('Encore 1 chose aujourd’hui')).toBeInTheDocument()
  })

  it('premier repas sans repère : la feuille « Votre repère de calories » s’ouvre une fois', async () => {
    localStorage.clear()
    markMealNoted()
    const { unmount } = show({ entries: [meal(8, 'Tartines')], now: EVENING })
    expect(screen.getByRole('dialog', { name: 'Votre repère de calories' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Ne pas compter les calories' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('group', { name: 'Repas' })).toBeInTheDocument()
    unmount()
    localStorage.removeItem('healthtrack_calorie_goal')
    show({ entries: [meal(8, 'Tartines')], now: EVENING })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    localStorage.clear()
    markMealNoted(null)
  })

  it('POLISH-SIM-215 : en touchant l’onglet avec un repas noté plus tôt, la feuille ne s’ouvre pas toute seule', () => {
    localStorage.clear()
    markMealNoted(null)
    show({ entries: [meal(8, 'Tartines')], now: EVENING })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    localStorage.clear()
  })

  describe('avec un repère (R29-REPAS-CALORIES)', () => {
    beforeEach(() => localStorage.setItem('healthtrack_calorie_goal', JSON.stringify({ enabled: true, targetKcal: 2000 })))
    afterEach(() => localStorage.clear())
    const kmeal = (h, dish, grams) => ({ id: `k${h}`, type: 'food', at: at(h), payload: { dish, items: [{ ingredient: 'Abondance', quantity_g: grams }] } })

    it('le total, la barre et les repas avec leurs kcal ; « grammes à préciser » sans grammes', () => {
      const vague = { id: 'v', type: 'food', at: at(13), payload: { dish: 'Salade', items: [{ ingredient: 'Abondance', quantity: '1 part' }] } }
      show({ entries: [kmeal(8, 'Tartines', 100), vague] })
      const card = screen.getByRole('group', { name: 'Calories du jour' })
      expect(within(card).getByTestId('day-kcal-total')).toHaveTextContent(/sur 2.000.kcal/)
      expect(within(card).getByRole('progressbar', { name: 'Calories du jour' })).toHaveAttribute('aria-valuemax', '2000')
      expect(within(card).getByRole('link', { name: /Tartines.*kcal/ })).toHaveAttribute('href', '/food')
      expect(within(card).getByRole('link', { name: /Salade.*grammes à préciser/ })).toBeInTheDocument()
      expect(within(card).queryByRole('link', { name: 'Choisir mon repère' })).not.toBeInTheDocument()
      expect(screen.getByText('Encore 2 choses aujourd’hui')).toBeInTheDocument()
    })

    it('sans repas, le total « 0 kcal sur 2 000 kcal » reste : le repère est choisi', () => {
      show({ entries: [] })
      const card = screen.getByRole('group', { name: 'Calories du jour' })
      expect(within(card).getByTestId('day-kcal-total')).toHaveTextContent(/^0.kcal sur 2.000.kcal$/)
    })

    it('à 90 % du repère, la carte part comme une ligne faite', async () => {
      const { again } = show({ entries: [] })
      again({ entries: [kmeal(8, 'Tartines', 1000), kmeal(13, 'Salade', 1000)] })
      expect(screen.getByRole('status')).toHaveTextContent('Calories du jour : noté. Encore 1 chose aujourd’hui.')
      await waitFor(() => expect(screen.queryByRole('group', { name: 'Calories du jour' })).not.toBeInTheDocument(), { timeout: 2000 })
    })
  })

  it('« Compter mes calories » décoché : les repas sans chiffre, hors du compte', () => {
    localStorage.setItem('healthtrack_calorie_goal', JSON.stringify({ enabled: false, targetKcal: 2000 }))
    show({ entries: [meal(8, 'Tartines')] })
    const card = screen.getByRole('group', { name: 'Repas' })
    expect(within(card).queryByText(/kcal/)).not.toBeInTheDocument()
    expect(within(card).getByRole('link', { name: /Tartines/ })).toBeInTheDocument()
    expect(screen.getByText('Encore 1 chose aujourd’hui')).toBeInTheDocument()
    localStorage.clear()
  })

  it('les liens vers les repas disent qu’on vient de Ma journée (POLISH-SIM-162)', () => {
    function FoodProbe() {
      const { state } = useLocation()
      return <p>repas depuis {state?.tab}</p>
    }
    localStorage.setItem('healthtrack_calorie_goal', JSON.stringify({ enabled: true, targetKcal: 2000 }))
    render(
      <MemoryRouter initialEntries={['/ma-journee']}>
        <Routes>
          <Route path="/ma-journee" element={<DayChecklist entries={[meal(8, 'Tartines')]} askGut={false} now={NOON} onWellbeing={vi.fn()} onGut={vi.fn()} />} />
          <Route path="/food" element={<FoodProbe />} />
        </Routes>
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('link', { name: /Tartines/ }))
    expect(screen.getByText('repas depuis /ma-journee')).toBeInTheDocument()
    localStorage.clear()
  })

  it('avec l’objectif digestion, le ventre attend 18 h puis ouvre le bilan du jour', () => {
    const before = show({ askGut: true })
    const line = screen.getByRole('group', { name: 'Votre digestion ce soir' })
    expect(within(line).getByText('À partir de 18 h')).toBeInTheDocument()
    expect(within(line).queryByRole('button', { name: 'Noter' })).not.toBeInTheDocument()
    before.unmount()
    const { props } = show({ askGut: true, now: EVENING })
    fireEvent.click(within(screen.getByRole('group', { name: 'Votre digestion ce soir' })).getByRole('button', { name: 'Noter' }))
    expect(props.onGut).toHaveBeenCalled()
  })

  it('avant 18 h, la ligne du soir garde « Noter un moment » vers la même feuille (POLISH-DIGESTION-AVANT-SOIR)', () => {
    const before = show({ askGut: true })
    const line = screen.getByRole('group', { name: 'Votre digestion ce soir' })
    fireEvent.click(within(line).getByRole('button', { name: 'Noter un moment' }))
    expect(before.props.onGut).toHaveBeenCalledTimes(1)
    before.unmount()
    show({ askGut: true, now: EVENING })
    expect(screen.queryByRole('button', { name: 'Noter un moment' })).not.toBeInTheDocument()
  })

  it('une gêne notée le matin : la ligne du soir la cite comme un moment et « Déjà noté » la montre (POLISH-SIM-123, 139)', () => {
    const gene = { id: 'g1', type: 'gut', at: at(8, 35), payload: { level: 'discomfort' } }
    const { props } = show({ askGut: true, entries: [gene], now: new Date(2026, 10, 15, 8, 40) })
    const line = screen.getByRole('group', { name: 'Votre digestion ce soir' })
    expect(within(line).getByText('Dans la journée : gêne à 08:35')).toBeInTheDocument()
    expect(within(line).queryByText(/Noté à/)).not.toBeInTheDocument()
    expect(within(line).getByText('À partir de 18 h')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Déjà noté (1)' }))
    fireEvent.click(screen.getByRole('button', { name: /08:35.*Digestion · Gêne/ }))
    expect(props.onGut).toHaveBeenCalled()
  })

  it('« Encore 3 choses » touchée dit lesquelles, calories du repère et heure du bilan comprises (POLISH-SIM-216)', () => {
    localStorage.setItem('healthtrack_calorie_goal', JSON.stringify({ enabled: true, targetKcal: 2250 }))
    const gene = { id: 'g1', type: 'gut', at: at(8, 32), payload: { level: 'discomfort' } }
    const salade = { id: 'm1', type: 'food', at: at(8), payload: { dish: 'Tartine', items: [{ ingredient: 'Abondance', quantity_g: 100 }] } }
    show({ askGut: true, entries: [gene, salade], now: new Date(2026, 10, 15, 9, 0) })
    fireEvent.click(screen.getByRole('button', { name: /Encore 3 choses aujourd’hui/ }))
    const todo = screen.getByRole('list', { name: 'Ce qui reste' })
    const items = [...todo.querySelectorAll('li')].map((li) => li.textContent)
    expect(items[0]).toMatch(/^Calories du jour : \d+\u00a0kcal sur 2\s250\u00a0kcal$/)
    expect(items.slice(1)).toEqual([
      'Bien-être',
      'Votre digestion ce soir, à partir de 18 h',
    ])
    localStorage.clear()
  })

  it('une ligne faite part de la liste et passe dans « Déjà noté », que l’on ouvre pour modifier', async () => {
    const { again, props } = show({ entries: [] })
    again({ entries: [note] })
    expect(screen.getByRole('status')).toHaveTextContent('Bien-être : noté. Encore 1 chose aujourd’hui.')
    await waitFor(() => expect(screen.queryByRole('group', { name: 'Bien-être' })).not.toBeInTheDocument(), { timeout: 2000 })
    const toggle = screen.getByRole('button', { name: 'Déjà noté (1)' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(toggle)
    fireEvent.click(screen.getByRole('button', { name: /Bien-être.*4 sur 5/ }))
    expect(props.onWellbeing).toHaveBeenCalled()
  })

  it('tout est noté : « Plus rien à faire », sans liste de tâches', () => {
    show({ entries: [meal(8, 'Tartines'), meal(13, 'Salade'), meal(19, 'Soupe'), note, bilan], askGut: true, now: EVENING })
    expect(screen.getByRole('heading', { name: 'Plus rien à faire, bravo !' })).toBeInTheDocument()
    expect(screen.getByText('Tout est noté pour aujourd’hui. Pilou garde vos bulles jusqu’à demain.')).toBeInTheDocument()
    expect(screen.queryByText(/Encore/)).not.toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Calories du jour' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Déjà noté (5)' }))
    expect(screen.getByRole('link', { name: /Salade/ })).toHaveAttribute('href', '/food')
    expect(screen.getByRole('button', { name: /Digestion du jour.*Calme/ })).toBeInTheDocument()
  })

})

describe('DayChecklist : habitudes (refonte étape 4)', () => {
  const habits = [{ id: 'meditation', label: 'Méditation' }, { id: 'reading', label: 'Lecture' }]
  const answer = (habit, done) => ({ id: `h-${habit.id}`, type: 'habit', at: at(12, 1), payload: { habit: habit.id, label: habit.label, done } })

  it('une ligne miel par habitude, avec « Oui » et « Non » de même poids', () => {
    const onHabit = vi.fn()
    show({ habits, onHabit })
    expect(screen.getByText('Encore 4 choses aujourd’hui')).toBeInTheDocument()
    const line = screen.getByRole('group', { name: 'Méditation' })
    expect(line).toHaveAttribute('data-tone', 'honey')
    const [oui, non] = within(line).getAllByRole('button')
    expect(oui).toHaveTextContent('Oui')
    expect(non).toHaveTextContent('Non')
    expect(oui.className).toBe(non.className)
    fireEvent.click(oui)
    expect(onHabit).toHaveBeenCalledWith(habits[0], true)
    fireEvent.click(within(screen.getByRole('group', { name: 'Lecture' })).getByRole('button', { name: 'Non' }))
    expect(onHabit).toHaveBeenCalledWith(habits[1], false)
  })

  it('une habitude répondue reste à sa place tant qu’il en reste à répondre, la liste ne remonte pas (POLISH-SIM-152)', async () => {
    const { again } = show({ habits, onHabit: vi.fn() })
    again({ entries: [answer(habits[0], false)] })
    const first = screen.getByRole('group', { name: 'Méditation' })
    expect(within(first).getByText('Noté')).toBeInTheDocument()
    expect(first.className).not.toContain('is-leaving')
    expect(within(first).queryByRole('button', { name: 'Non' })).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Méditation : noté. Encore 3 choses aujourd’hui.')
    await new Promise((r) => setTimeout(r, 1000))
    expect(screen.getByRole('group', { name: 'Méditation' })).toBeInTheDocument()
    const groups = screen.getAllByRole('group').map((g) => g.getAttribute('aria-label'))
    expect(groups.indexOf('Méditation')).toBeLessThan(groups.indexOf('Lecture'))
  })

  it('« non » fait partir la ligne comme « oui », avec le même mot ; la dernière réponse range toutes les habitudes', async () => {
    const { again } = show({ habits, onHabit: vi.fn() })
    again({ entries: [answer(habits[0], true)] })
    again({ entries: [answer(habits[0], true), answer(habits[1], false)] })
    const line = screen.getByRole('group', { name: 'Lecture' })
    expect(line.className).toContain('is-leaving')
    expect(screen.getByRole('group', { name: 'Méditation' }).className).toContain('is-leaving')
    expect(within(line).getByText('Noté')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Lecture : noté. Encore 2 choses aujourd’hui.')
    await waitFor(() => expect(screen.queryByRole('group', { name: 'Lecture' })).not.toBeInTheDocument(), { timeout: 2000 })
    expect(screen.queryByRole('group', { name: 'Méditation' })).not.toBeInTheDocument()
  })

  it('« Déjà noté » dit la réponse et permet de la changer', () => {
    const onHabitUndo = vi.fn()
    const done = answer(habits[0], true)
    show({ habits, entries: [done, answer(habits[1], false)], onHabit: vi.fn(), onHabitUndo })
    fireEvent.click(screen.getByRole('button', { name: /Déjà noté \(2\)/ }))
    expect(screen.getByText('Lecture · non')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Méditation · oui, changer la réponse' }))
    expect(onHabitUndo).toHaveBeenCalledWith(done)
  })

  it('sans habitude suivie, aucune ligne de plus', () => {
    show()
    expect(screen.queryByRole('button', { name: 'Oui' })).not.toBeInTheDocument()
  })
})

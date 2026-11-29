import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import DayChecklist from './DayChecklist'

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
  it('journée vide : « Encore 4 choses aujourd’hui » (trois repas et le bien-être), les trois cercles des repas et « Noter » le bien-être', () => {
    const { props } = show()
    expect(screen.getByText('Encore 4 choses aujourd’hui')).toBeInTheDocument()
    const meals = screen.getByRole('group', { name: 'Repas' })
    for (const label of ['Matin', 'Midi', 'Soir']) {
      expect(within(meals).getByRole('button', { name: `${label} : photographier le repas` })).toBeInTheDocument()
    }
    fireEvent.click(within(screen.getByRole('group', { name: 'Bien-être' })).getByRole('button', { name: 'Noter' }))
    expect(props.onWellbeing).toHaveBeenCalled()
    expect(screen.queryByText(/digestion/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Déjà noté/)).not.toBeInTheDocument()
  })

  it('une seule chose restante s’écrit au singulier', () => {
    show({ entries: [meal(8, 'Tartines'), meal(13, 'Salade'), meal(19, 'Soupe')], now: EVENING })
    expect(screen.getByText('Encore 1 chose aujourd’hui')).toBeInTheDocument()
  })

  it('un repas noté, c’est une chose de moins (POLISH-SIM-168)', () => {
    const { again } = show({ entries: [] })
    expect(screen.getByText('Encore 4 choses aujourd’hui')).toBeInTheDocument()
    again({ entries: [meal(8, 'Tartines')] })
    expect(screen.getByText('Encore 3 choses aujourd’hui')).toBeInTheDocument()
    expect(within(screen.getByRole('group', { name: 'Repas' })).getByText('1 sur 3')).toBeInTheDocument()
  })

  it('un repas noté remplit son cercle, qui mène aux repas ; les autres ouvrent l’appareil photo', () => {
    show({ entries: [meal(8, 'Tartines')] })
    const meals = screen.getByRole('group', { name: 'Repas' })
    expect(within(meals).getByRole('link', { name: 'Matin : noté' })).toHaveAttribute('href', '/food')
    expect(within(meals).getByRole('button', { name: 'Midi : photographier le repas' })).toBeInTheDocument()
    expect(within(meals).getByText('1 sur 3')).toBeInTheDocument()
  })

  it('« Vos repas » sous les cercles mène à tous les repas, même avant le premier du jour (POLISH-SIM-137)', () => {
    show()
    const meals = screen.getByRole('group', { name: 'Repas' })
    expect(within(meals).getByRole('link', { name: 'Vos repas' })).toHaveAttribute('href', '/food')
  })

  it('les liens vers les repas disent qu’on vient de Ma journée (POLISH-SIM-162)', () => {
    function FoodProbe() {
      const { state } = useLocation()
      return <p>repas depuis {state?.tab}</p>
    }
    render(
      <MemoryRouter initialEntries={['/ma-journee']}>
        <Routes>
          <Route path="/ma-journee" element={<DayChecklist entries={[meal(8, 'Tartines')]} askGut={false} now={NOON} onWellbeing={vi.fn()} onGut={vi.fn()} />} />
          <Route path="/food" element={<FoodProbe />} />
        </Routes>
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('link', { name: 'Matin : noté' }))
    expect(screen.getByText('repas depuis /ma-journee')).toBeInTheDocument()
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

  it('une ligne faite part de la liste et passe dans « Déjà noté », que l’on ouvre pour modifier', async () => {
    const { again, props } = show({ entries: [] })
    again({ entries: [note] })
    expect(screen.getByRole('status')).toHaveTextContent('Bien-être : noté. Encore 3 choses aujourd’hui.')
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
    expect(screen.queryByRole('group', { name: 'Repas' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Déjà noté (5)' }))
    expect(screen.getByRole('link', { name: /Salade/ })).toHaveAttribute('href', '/food')
    expect(screen.getByRole('button', { name: /Digestion du jour.*Calme/ })).toBeInTheDocument()
  })

  it('aucune calorie dans Ma journée', () => {
    show({ entries: [{ ...meal(8, 'Tartines'), payload: { dish: 'Tartines', items: [{ name: 'Pain', kcal: 200 }] } }] })
    fireEvent.click(screen.getByRole('button', { name: 'Déjà noté (1)' }))
    expect(screen.queryByText(/kcal/)).not.toBeInTheDocument()
  })
})

describe('DayChecklist : habitudes (refonte étape 4)', () => {
  const habits = [{ id: 'meditation', label: 'Méditation' }, { id: 'reading', label: 'Lecture' }]
  const answer = (habit, done) => ({ id: `h-${habit.id}`, type: 'habit', at: at(12, 1), payload: { habit: habit.id, label: habit.label, done } })

  it('une ligne miel par habitude, avec « Oui » et « Non » de même poids', () => {
    const onHabit = vi.fn()
    show({ habits, onHabit })
    expect(screen.getByText('Encore 6 choses aujourd’hui')).toBeInTheDocument()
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
    expect(screen.getByRole('status')).toHaveTextContent('Méditation : noté. Encore 5 choses aujourd’hui.')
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
    expect(screen.getByRole('status')).toHaveTextContent('Lecture : noté. Encore 4 choses aujourd’hui.')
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

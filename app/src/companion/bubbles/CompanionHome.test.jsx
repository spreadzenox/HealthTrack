import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import CompanionHome from './CompanionHome'
import { bus } from '../bus'
import { habitEntry } from '../../services/habits'
import { enterExampleMode, exitExampleMode } from '../../storage/exampleMode'

const NOW = new Date(2026, 10, 16, 14, 0)
const MED = { id: 'meditation', label: 'Méditation' }
const READ = { id: 'reading', label: 'Lecture' }

function renderHome(props = {}) {
  const onHabit = vi.fn()
  const onWellbeing = vi.fn()
  const ui = (p) => (
    <MemoryRouter>
      <CompanionHome scene={false} entries={[]} habits={[MED, READ]} now={NOW} onHabit={onHabit} onWellbeing={onWellbeing} {...p} />
    </MemoryRouter>
  )
  const utils = render(ui(props))
  return { ...utils, onHabit, onWellbeing, rerenderWith: (p) => utils.rerender(ui({ ...props, ...p })) }
}

beforeEach(() => { localStorage.clear(); bus.clear() })
afterEach(() => vi.useRealTimers())

describe('CompanionHome — les bulles', () => {
  it('une bulle-bouton par chose à noter, lisible au lecteur d’écran', () => {
    renderHome()
    const list = screen.getByRole('list', { name: 'À noter aujourd’hui' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(4)
    expect(screen.getByRole('button', { name: 'Bien-être, à faire, touchez pour noter' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Méditation, à faire, touchez pour noter' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Repas, touchez pour photographier un repas' })).toBeInTheDocument()
    expect(screen.getByText('Pilou est tranquille · Encore 4 choses aujourd’hui')).toBeInTheDocument()
  })

  it('une habitude s’ouvre en question ; « Non » est noté comme « Oui »', () => {
    const { onHabit } = renderHome()
    fireEvent.click(screen.getByRole('button', { name: /^Lecture, à faire/ }))
    const dialog = screen.getByRole('dialog', { name: 'Avez-vous lu aujourd’hui ?' })
    expect(within(dialog).getByText('Oui ou non, les deux comptent.')).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Non' }))
    expect(onHabit).toHaveBeenCalledWith(READ, false)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('la bulle du bien-être ouvre la note, et Pilou regarde la bulle pressée', () => {
    const { onWellbeing } = renderHome()
    fireEvent.click(screen.getByRole('button', { name: /^Bien-être/ }))
    expect(onWellbeing).toHaveBeenCalled()
    expect(bus.last('bubble:pressed')).toMatchObject({ id: 'wellbeing', kind: 'wellbeing', theme: 'menthe' })
  })

  it('une bulle faite éclate, le dit, et le bus le sait (« non » compris)', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const events = []
    const off = bus.on('*', (payload, type) => events.push({ type, payload }))
    const { onHabit, rerenderWith } = renderHome()
    fireEvent.click(screen.getByRole('button', { name: /^Lecture, à faire/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Non' }))
    expect(onHabit).toHaveBeenCalled()
    rerenderWith({ entries: [habitEntry(READ, '2026-11-16', false)] })
    expect(screen.queryByRole('button', { name: /^Lecture, à faire/ })).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('Lecture : non, c’est noté.')
    const popped = events.find((e) => e.type === 'bubble:popped')
    expect(popped.payload).toMatchObject({ id: 'habit:reading', kind: 'habit', theme: 'miel', answer: 'no' })
    act(() => { vi.advanceTimersByTime(1000) })
    expect(events.some((e) => e.type === 'flower:grow' && e.payload.theme === 'miel' && e.payload.angleDeg === -74)).toBe(true)
    expect(events.some((e) => e.type === 'mood:changed' && e.payload.word === 'De bonne humeur' && e.payload.value === 0.25)).toBe(true)
    expect(screen.getByRole('meter', { name: 'Humeur de Pilou' })).toHaveAttribute('aria-valuetext', 'De bonne humeur')
    off()
  })

  it('après une note « Difficile », la jauge ne monte pas (POLISH-SIM-181), dit « Près de vous » et Pilou reste au calme (brief § 8)', () => {
    const low = { type: 'wellbeing', source: 'app_wellbeing', at: new Date(2026, 10, 16, 13, 0).toISOString(), payload: { score: 0 } }
    const events = []
    const off = bus.on('*', (payload, type) => events.push({ type, payload }))
    renderHome({ entries: [low] })
    const meter = screen.getByRole('meter', { name: 'Humeur de Pilou' })
    expect(meter).toHaveAttribute('aria-valuenow', '0')
    expect(meter).toHaveAttribute('aria-valuetext', 'Près de vous')
    expect(screen.queryByText(/de bonne humeur/)).toBeNull()
    expect(screen.getByText('Pilou est près de vous · Encore 3 choses aujourd’hui')).toBeInTheDocument()
    expect(events.find((e) => e.type === 'mood:changed').payload).toMatchObject({ word: 'Près de vous', value: 0 })
    off()
  })

  it('après une note de ventre « Douleur », Pilou est près de vous, jamais ravi (POLISH-SIM-197)', () => {
    const pain = { type: 'gut', source: 'app_gut', at: new Date(2026, 10, 16, 13, 0).toISOString(), payload: { level: 'pain' } }
    renderHome({ entries: [pain, habitEntry(READ, '2026-11-16', true)] })
    expect(screen.getByRole('meter', { name: 'Humeur de Pilou' })).toHaveAttribute('aria-valuetext', 'Près de vous')
    expect(screen.queryByText(/ravi|de bonne humeur/)).toBeNull()
  })

  it('la jauge dit que c’est l’humeur du compagnon, pas celle de la personne (POLISH-SIM-109)', () => {
    renderHome({ name: 'Moka' })
    expect(screen.getByRole('meter', { name: 'Humeur de Moka' })).toBeInTheDocument()
    expect(screen.queryByText('Humeur du jour')).toBeNull()
  })

  it('l’humeur ne redescend pas quand une saisie est annulée', () => {
    const { rerenderWith } = renderHome({ entries: [habitEntry(READ, '2026-11-16', true)] })
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', 'De bonne humeur')
    rerenderWith({ entries: [] })
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', 'De bonne humeur')
  })

  it('l’exemple de la visite guidée ne monte pas la vraie jauge du jour (POLISH-SIM-142)', () => {
    enterExampleMode([])
    const { unmount } = renderHome({ entries: [habitEntry(READ, '2026-11-16', true), habitEntry(MED, '2026-11-16', true)] })
    expect(screen.getByRole('meter')).not.toHaveAttribute('aria-valuetext', 'Tranquille')
    unmount()
    exitExampleMode()
    renderHome()
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', 'Tranquille')
  })

  it('la digestion attend le soir et le dit ; un moment se note tout de suite (POLISH-SIM-139)', () => {
    renderHome({ askGut: true })
    fireEvent.click(screen.getByRole('button', { name: /^Ce soir : digestion, à partir de/ }))
    const sheet = screen.getByRole('dialog')
    expect(sheet).toHaveTextContent('Le bilan de la journée se note le soir, à partir de 18 h.')
    expect(sheet).toHaveTextContent('Une gêne ou une douleur se note à tout moment.')
    expect(within(sheet).getByRole('link', { name: 'Noter un moment' })).toHaveAttribute('href', '/ma-journee')
  })
})

describe('CompanionHome — la première semaine', () => {
  it('jour 1 : la barre, le cadeau à ouvrir, puis son texte', () => {
    const events = []
    const off = bus.on('*', (payload, type) => events.push({ type, payload }))
    renderHome({ wellbeing: { noted: 0, todayNoted: false } })
    expect(screen.getByRole('heading', { name: 'Jour 1 sur 7 avant vos premiers résultats' })).toBeInTheDocument()
    expect(screen.getByText('Cadeau du jour : touchez la bulle dorée')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Cadeau du jour pour Pilou/ }))
    expect(events.find((e) => e.type === 'gift:opened').payload).toEqual({ day: 1, item: 'arbuste' })
    expect(screen.queryByRole('button', { name: /Cadeau du jour pour Pilou/ })).toBeNull()
    expect(screen.getAllByText('Un arbuste pour l’îlot ! Prochain cadeau demain.').length).toBeGreaterThan(0)
    off()
  })

  it('le 7e jour : la carte des analyses et le délai du confort digestif', () => {
    localStorage.setItem('halcya.companion.firstWeek', JSON.stringify({ opened: [1, 2, 3, 4, 5, 6] }))
    renderHome({ wellbeing: { noted: 7, todayNoted: true }, askGut: true, gut: { daysLeft: 7 } })
    expect(screen.getByRole('heading', { name: 'Vos premiers résultats de bien-être sont prêts' })).toBeInTheDocument()
    expect(screen.getByText('Confort digestif : premier score dans 7 jours notés.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Découvrir' })).toHaveAttribute('href', '/recommendations')
    expect(bus.last('milestone')).toEqual({ kind: 'day7' })
    expect(bus.last('gift:opened')).toEqual({ day: 7, item: 'arc-en-ciel' })
  })

  it('PROP-SIM-22 : pendant la première semaine, la barre « Jour N sur 7 » reste le seul compte à rebours', () => {
    renderHome({ wellbeing: { noted: 2, todayNoted: false }, askGut: true, gut: { daysLeft: 12 } })
    expect(screen.getByRole('heading', { name: 'Jour 3 sur 7 avant vos premiers résultats' })).toBeInTheDocument()
    expect(screen.queryByText(/Confort digestif : premier score/)).toBeNull()
    expect(screen.queryByTestId('cmp-gut-next')).toBeNull()
  })

  it('PROP-SIM-22 : après la première semaine, l’étiquette du confort digestif paraît, seule', () => {
    localStorage.setItem('halcya.companion.firstWeek', JSON.stringify({ opened: [1, 2, 3, 4, 5, 6, 7], readyOn: '2020-01-01', seen: true }))
    renderHome({ wellbeing: { noted: 9, todayNoted: true }, askGut: true, gut: { daysLeft: 5 } })
    expect(screen.queryByRole('heading', { name: /sur 7 avant vos premiers résultats/ })).toBeNull()
    expect(screen.getByTestId('cmp-gut-next')).toHaveTextContent('Confort digestif : premier score dans 5 jours notés.')
  })

  it('à l’ouverture : l’humeur, les fleurs et les cadeaux déjà reçus sont dits à la scène', () => {
    renderHome({ wellbeing: { noted: 3, todayNoted: true }, entries: [{ id: 'a', type: 'food', at: new Date(2026, 10, 16, 8).toISOString() }] })
    expect(bus.last('mood:changed')).toMatchObject({ done: 1, planned: 4 })
    expect(bus.last('flowers:set').flowers).toEqual([{ id: 'a', theme: 'peche', angleDeg: -74, radius: 0.95, scale: 1 }])
    expect(bus.last('gift:placed')).toEqual({ day: 2, item: 'lanterne', items: ['arbuste', 'lanterne'] })
  })

  it('sans les états du jour, aucune barre', () => {
    renderHome({ wellbeing: null })
    expect(screen.queryByText(/avant vos premiers résultats/)).toBeNull()
  })
})

describe('CompanionHome — la nuit et le jour 14', () => {
  it('la nuit, les bulles restantes sont des lucioles toujours touchables, et rien ne presse', () => {
    renderHome({ now: new Date(2026, 10, 16, 23, 10) })
    const b = screen.getByRole('button', { name: /^Méditation, à faire/ })
    expect(b.className).toContain('is-firefly')
    expect(screen.getByText('Pilou dort. Le reste peut attendre demain.')).toBeInTheDocument()
  })

  it('la nuit, tant qu’un cadeau attend, la phrase ne dit pas d’attendre demain (POLISH-REVUE-12)', () => {
    renderHome({ now: new Date(2026, 10, 16, 1, 30), wellbeing: { noted: 0, todayNoted: false } })
    expect(screen.getByText('Cadeau du jour : touchez la bulle dorée')).toBeInTheDocument()
    expect(screen.queryByText(/attendre demain/)).toBeNull()
    expect(screen.getAllByText('Pilou dort.').length).toBeGreaterThan(0)
  })

  it('le jour 14 : une grande fleur pêche et son étiquette, une seule fois', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const { rerenderWith } = renderHome({ askGut: true, gut: { daysLeft: 1 } })
    rerenderWith({ gut: { daysLeft: 0 } })
    act(() => { vi.advanceTimersByTime(700) })
    expect(bus.last('milestone')).toEqual({ kind: 'day14' })
    expect(bus.last('flower:grow')).toMatchObject({ theme: 'peche', scale: 2.1 })
    expect(screen.getByRole('status')).toHaveTextContent('Confort digestif : premier score prêt')
  })

  it('tout noté un jour « avec » d’un essai : « Plus rien à noter » (POLISH-SIM-231)', () => {
    const at = NOW.toISOString()
    const entries = [
      { id: 'm', type: 'food', at, payload: { items: [] } },
      { id: 'w', type: 'wellbeing', at, payload: { score: 4 } },
    ]
    renderHome({ habits: [], entries, trialToday: true })
    expect(screen.getByText(/· Plus rien à noter aujourd’hui$/)).toBeInTheDocument()
    expect(screen.queryByText(/Plus rien à faire/)).not.toBeInTheDocument()
  })

  it('le nom choisi est celui qu’on lit partout', () => {
    renderHome({ name: 'Nuage' })
    expect(screen.getByText('Nuage est tranquille · Encore 4 choses aujourd’hui')).toBeInTheDocument()
  })
})

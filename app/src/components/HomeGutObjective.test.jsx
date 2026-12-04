import { describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import HomeGutObjective from './HomeGutObjective'
import { fromDisplay } from '../services/mood/wellbeingScale'

const NOW = new Date(2026, 10, 15, 12)
const DAY = 86_400_000
const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const band = (v) => ({ mean: fromDisplay(v), low: fromDisplay(v - 0.3), high: fromDisplay(v + 0.3), sd: 0.1 })
const states = (digestion) => ({
  showDigestiveCurve: true,
  days: digestion.map((v, i) => ({
    date: key(new Date(NOW.getTime() - (digestion.length - 1 - i) * DAY)),
    future: false,
    observed: { wellbeing: false, digestion: v != null },
    wellbeing: band(3),
    digestion: band(v ?? 3),
    digestionOwn: band(v ?? 3),
  })),
})
const show = (s) => render(<MemoryRouter><HomeGutObjective read={() => Promise.resolve(s)} now={NOW} /></MemoryRouter>)

describe('Accueil : la carte Confort digestif sous l’île (brief § 4, constat du 25/11)', () => {
  it('après 14 jours notés : le score des 7 derniers jours et la tendance, comme dans Objectifs', async () => {
    show(states([3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4]))
    const card = await screen.findByTestId('objective-digestion')
    expect(card).toHaveTextContent('Confort digestif')
    expect(card).toHaveTextContent('/ 5')
    expect(card).toHaveTextContent('Moyenne de vos 7 derniers jours')
    expect(card).toHaveAttribute('href', '/recommendations/ventre')
  })

  it('avant 14 jours : ce qu’il reste avant le premier score', async () => {
    show(states([3, null, 4, 4]))
    const card = await screen.findByTestId('objective-digestion')
    expect(card).toHaveTextContent('Premier score dans 11 jours notés')
    expect(card).not.toHaveTextContent('/ 5')
  })

  it('sans aucune donnée : la carte attend ses 14 jours, comme dans Objectifs', async () => {
    show(null)
    expect(await screen.findByTestId('objective-digestion')).toHaveTextContent('Premier score dans 14 jours notés')
  })

  it('rien de calculé encore : aucune carte, l’Accueil ne lance pas l’analyse (budget de lectures)', async () => {
    const { container } = render(<MemoryRouter><HomeGutObjective read={() => undefined} now={NOW} /></MemoryRouter>)
    await new Promise((r) => setTimeout(r, 0))
    expect(container.querySelector('[data-testid="objective-digestion"]')).toBeNull()
  })

  it('par défaut, lit le dernier résultat gardé sans rien calculer', async () => {
    const runner = await import('../services/analysisRunner')
    const spy = vi.spyOn(runner, 'getAnalysis')
    render(<MemoryRouter><HomeGutObjective now={NOW} /></MemoryRouter>)
    await new Promise((r) => setTimeout(r, 0))
    expect(spy).not.toHaveBeenCalled()
    spy.mockRestore()
  })
  it('après une note (health-entries-updated) : recalcule et se met à jour, sans attendre Objectifs (POLISH-SIM-203)', async () => {
    const refresh = vi.fn(() => Promise.resolve(states([3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4])))
    render(
      <MemoryRouter>
        <HomeGutObjective read={() => Promise.resolve(states([3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, null]))} refresh={refresh} now={NOW} />
      </MemoryRouter>,
    )
    expect(await screen.findByTestId('objective-digestion')).toHaveTextContent('Premier score dans 1 jour noté')
    expect(refresh).not.toHaveBeenCalled()
    await act(async () => {
      window.dispatchEvent(new CustomEvent('health-entries-updated'))
    })
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(await screen.findByTestId('objective-digestion')).toHaveTextContent('/ 5')
  })
})

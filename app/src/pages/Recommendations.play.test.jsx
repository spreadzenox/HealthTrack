import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

vi.mock('../config/distribution', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, DISTRIBUTION: 'play', FEATURES: actual.featuresFor('play') }
})

import Recommendations from './Recommendations'

const f = (key, label, effect, theme) => ({
  key, label, theme, actionable: true, outcome: 'wellbeing', horizon: 'short', effect, low: effect - 0.15, high: effect + 0.15, net: true,
  usualChange: { amount: 50, unit: 'min', text: '50 min de sommeil de plus' }, perUnit: 0.01, center: 400, days: 30,
})
const results = {
  outcomes: {
    wellbeing: {
      status: 'partial', beatsPersistence: true, daysToFirst: 0,
      horizons: { short: { id: 'short', label: 'Court terme', window: 'le jour même et la veille', status: 'ready', daysHave: 30, daysNeeded: 14, factors: [f('sleepMinutes', 'Sommeil', 0.6, 'sleep')] } },
    },
  },
}

describe('Détail d’un objectif, variante play sans abonnement (REFONTE-6b)', () => {
  beforeEach(() => {
    localStorage.clear()
    globalThis.fetch = vi.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ok: true, premium: false, source: null }) }))
  })

  it('les familles ne disent rien de plus que les pistes floutées', async () => {
    render(<MemoryRouter><Recommendations read={async () => results} /></MemoryRouter>)
    expect(await screen.findByRole('link', { name: 'Débloquer' })).toHaveAttribute('href', '/premium')
    expect(screen.queryByRole('region', { name: 'Par famille' })).toBeNull()
    expect(document.body.textContent).not.toMatch(/Lien fort/)
  })

  it('POLISH-PISTE-VERROU : la piste floutée dit ce qu’elle cache, sans le nommer', async () => {
    render(<MemoryRouter><Recommendations read={async () => results} /></MemoryRouter>)
    expect(await screen.findByText((_, el) => el?.tagName === 'P' && el.textContent === '1 piste repérée pour votre bien-être.')).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/Sommeil/)
  })

  it('POLISH-PISTE-VERROU : deux pistes, au pluriel', async () => {
    const two = structuredClone(results)
    two.outcomes.wellbeing.horizons.short.factors.push(f('steps', 'Pas', 0.5, 'activity'))
    render(<MemoryRouter><Recommendations read={async () => two} /></MemoryRouter>)
    expect(await screen.findByText((_, el) => el?.tagName === 'P' && el.textContent === '2 pistes repérées pour votre bien-être.')).toBeInTheDocument()
  })

  it('REFONTE-6c : le détail d’une famille ne s’ouvre pas tant que les pistes sont floutées', async () => {
    render(
      <MemoryRouter initialEntries={['/recommendations/bien-etre/famille/sleep']}>
        <Routes>
          <Route path="/recommendations/bien-etre" element={<Recommendations read={async () => results} />} />
          <Route path="/recommendations/bien-etre/famille/:family" element={<Recommendations read={async () => results} />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(await screen.findByRole('link', { name: 'Débloquer' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Votre bien-être' })).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/point sur 5/)
  })
})

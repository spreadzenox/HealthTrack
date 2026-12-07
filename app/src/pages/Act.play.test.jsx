import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../config/distribution', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, DISTRIBUTION: 'play', FEATURES: actual.featuresFor('play') }
})

import Act from './Act'

const f = (key, label, effect, theme) => ({
  key, label, theme, actionable: true, outcome: 'wellbeing', horizon: 'short', effect, low: effect - 0.15, high: effect + 0.15, net: true,
  usualChange: { amount: 40, unit: 'min', text: '40 min de sommeil de plus' }, perUnit: 0.01, center: 400, days: 30,
})
const results = {
  outcomes: {
    wellbeing: {
      status: 'partial', beatsPersistence: true, daysToFirst: 0,
      horizons: { short: { id: 'short', label: 'Court terme', window: 'le jour même et la veille', status: 'ready', daysHave: 30, daysNeeded: 14, factors: [f('sleepMinutes', 'Sommeil', 0.5, 'sleep')] } },
    },
  },
}
const read = async () => ({ challenges: [], gut: [], pistes: { gut: ['Fructanes → digestion'], levers: ['Sommeil'] }, trialsData: null, results })

// POLISH-REVUE-15 : Agir ne dévoile pas les pistes que « Votre bien-être » floute en version Play sans abonnement
describe('Agir, variante play sans abonnement', () => {
  beforeEach(() => {
    localStorage.clear()
    globalThis.fetch = vi.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ok: true, premium: false, source: null }) }))
  })

  it('les pistes proposées restent floutées, avec « Débloquer » au lieu de « Commencer »', async () => {
    render(<MemoryRouter><Act read={read} /></MemoryRouter>)
    const section = await screen.findByRole('region', { name: 'Proposés par vos analyses' })
    expect(section.querySelectorAll('.pistes-first-blur')).toHaveLength(2)
    expect(screen.getAllByRole('link', { name: 'Débloquer' })[0]).toHaveAttribute('href', '/premium')
    expect(screen.queryByRole('button', { name: 'Commencer' })).toBeNull()
    expect(document.body.textContent).not.toMatch(/sommeil|Dormir|fructanes/i)
  })
})

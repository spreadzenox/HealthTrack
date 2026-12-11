import { expect, it } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import TrendsViewer from './TrendsViewer'

const now = new Date('2026-11-07T12:00')
const days = [4, 5, 6].map((d) => ({ dateKey: `2026-11-0${d}`, summary: { deepMinutes: 80, meanHeartRate: 60 + d, nightOxygen: 96 } }))

it('propose les mesures reçues, explique les absences et affiche la provenance de l’oxygène', () => {
  render(<MemoryRouter><TrendsViewer initialKeys={['nightOxygen']} period="week" days={days} now={now} /></MemoryRouter>)
  expect(screen.getByRole('img', { name: 'Courbe de Oxygène la nuit' })).toBeInTheDocument()
  expect(screen.getByText(/moyenne de la nuit, estimation de la montre/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Ajouter une mesure' }))
  expect(screen.getByRole('button', { name: /Calories d’activité.*aucune donnée reçue/ })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Sommeil profond' })).toBeEnabled()
  fireEvent.click(screen.getByRole('button', { name: 'Cœur · moyenne du jour' }))
  expect(screen.getByRole('img', { name: 'Courbe de Oxygène la nuit, Cœur' })).toBeInTheDocument()
})

it('explique l’absence de chacune des trois mesures sans montre', () => {
  const phone = days.map((d) => ({ ...d, summary: { steps: 4000 } }))
  render(<MemoryRouter><TrendsViewer initialKeys={['steps']} period="week" days={phone} now={now} /></MemoryRouter>)
  fireEvent.click(screen.getByRole('button', { name: 'Ajouter une mesure' }))
  for (const label of ['Sommeil profond', 'Cœur', 'Oxygène la nuit']) {
    expect(screen.getByRole('button', { name: `${label} · aucune donnée reçue` })).toBeDisabled()
  }
})

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

vi.mock('../storage/localHealthStorage', () => ({
  listEntries: vi.fn(async () => []),
  upsertEntries: vi.fn(async () => {}),
  countAllEntries: vi.fn(async () => 0),
  createEntry: vi.fn(async () => 1),
  updateEntry: vi.fn(async () => {}),
}))
vi.mock('../connectors/connectorRegistry', () => ({ getConnector: () => undefined, CONNECTORS: [] }))

import Onboarding from './Onboarding'
import { FLOW_VERSION, loadOnboarding, saveOnboarding } from '../settings/onboarding'
import { isEveningNoteEnabled } from '../services/eveningNote'

function renderAt() {
  return render(
    <MemoryRouter initialEntries={['/bienvenue']}>
      <Routes>
        <Route path="/bienvenue" element={<Onboarding />} />
        <Route path="/" element={<p>Page Aujourd’hui</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

function fakePlugin({ enabled = false, notifications = true, asked = true } = {}) {
  let s = { enabled, minuteOfDay: 21 * 60, notifications: enabled && notifications }
  return {
    status: vi.fn(async () => s),
    configure: vi.fn(async (o) => (s = { ...s, ...o, notifications })),
    requestNotifications: vi.fn(async () => ({ asked, notifications })),
  }
}

const at = (extra = {}) => saveOnboarding({ flow: FLOW_VERSION, lastScreen: 'notes', goals: ['wellbeing'], ...extra })
const offer = () => screen.queryByRole('region', { name: 'Rappel du soir' })

describe('R29-NOTIF-PLUS (1) : la note du soir proposée à la fin de l’accueil', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => {
    delete window.__healthtrackFakeEveningNote
  })

  it('sans rappel possible sur ce téléphone (navigateur) : rien n’est proposé', () => {
    at()
    renderAt()
    expect(offer()).toBeNull()
  })

  it('proposée, jamais précochée : « Activer » et « Plus tard » ; « C’est parti ! » reste libre', async () => {
    window.__healthtrackFakeEveningNote = fakePlugin()
    at()
    renderAt()
    await waitFor(() => expect(offer()).not.toBeNull())
    expect(screen.getByRole('heading', { name: 'Un rappel le soir ?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Activer' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Plus tard' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'C’est parti !' })).toBeEnabled()
    expect(window.__healthtrackFakeEveningNote.configure).not.toHaveBeenCalled()
    expect(isEveningNoteEnabled()).toBe(false)
  })

  it('« Activer » : demande les notifications, allume la note du soir, le dit', async () => {
    const plugin = fakePlugin()
    window.__healthtrackFakeEveningNote = plugin
    at()
    renderAt()
    fireEvent.click(await screen.findByRole('button', { name: 'Activer' }))
    await screen.findByText('Rappel du soir activé.')
    expect(plugin.requestNotifications).toHaveBeenCalledTimes(1)
    expect(plugin.configure).toHaveBeenCalledWith(expect.objectContaining({ enabled: true }))
    expect(isEveningNoteEnabled()).toBe(true)
    expect(loadOnboarding().evening).toBe('on')
    expect(screen.queryByRole('button', { name: 'Activer' })).toBeNull()
  })

  it('« Plus tard » : rien n’est allumé, le choix est retenu et dit où le retrouver', async () => {
    const plugin = fakePlugin()
    window.__healthtrackFakeEveningNote = plugin
    at()
    renderAt()
    fireEvent.click(await screen.findByRole('button', { name: 'Plus tard' }))
    expect(loadOnboarding().evening).toBe('later')
    expect(plugin.configure).not.toHaveBeenCalled()
    expect(screen.getByText(/Réglages › Rappels/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Activer' })).toBeNull()
  })

  it('notifications refusées : rien n’est promis, le chemin des réglages du système est donné', async () => {
    window.__healthtrackFakeEveningNote = fakePlugin({ notifications: false, asked: false })
    at()
    renderAt()
    fireEvent.click(await screen.findByRole('button', { name: 'Activer' }))
    await screen.findByText(/Notifications refusées/)
    expect(screen.queryByText('Rappel du soir activé.')).toBeNull()
  })

  it('déjà allumée (retour en arrière, réglages restaurés) : rien n’est proposé', async () => {
    window.__healthtrackFakeEveningNote = fakePlugin({ enabled: true })
    localStorage.setItem('healthtrack_evening_note', JSON.stringify({ enabled: true }))
    at()
    renderAt()
    await new Promise((r) => setTimeout(r, 0))
    expect(offer()).toBeNull()
  })
})

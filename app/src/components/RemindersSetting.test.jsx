import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import RemindersSetting from './RemindersSetting'

afterEach(() => {
  delete window.__healthtrackFakeEveningNote
  localStorage.clear()
})

const box = (label) => screen.getByLabelText(label).querySelector('input')

const fakePlugin = (state) => {
  const plugin = {
    status: vi.fn(async () => ({ ...state })),
    configure: vi.fn(async (o) => Object.assign(state, o) && { ...state }),
    requestNotifications: vi.fn(async () => ({ asked: false, notifications: true })),
  }
  window.__healthtrackFakeEveningNote = plugin
  return plugin
}

describe('RemindersSetting — rappel de 13 h 30 (R29-NOTIF-PLUS 2)', () => {
  it('montré sous la note du soir allumée, et se coupe seul', async () => {
    const plugin = fakePlugin({ enabled: true, minuteOfDay: 21 * 60, midday: true })
    render(<RemindersSetting />)
    await screen.findByLabelText('Rappel à 13 h 30')
    const toggle = box('Rappel à 13 h 30')
    await waitFor(() => expect(toggle.checked).toBe(true))
    expect(screen.getByText(/ni repas ni bien-être/)).toBeTruthy()
    fireEvent.click(toggle)
    await waitFor(() => expect(plugin.configure).toHaveBeenCalledWith({ midday: false }))
    await waitFor(() => expect(box('Rappel à 13 h 30').checked).toBe(false))
    expect(box('Note de bien-être, le soir').checked).toBe(true)
  })

  it('absent quand la note du soir est éteinte', async () => {
    fakePlugin({ enabled: false, minuteOfDay: 21 * 60, midday: true })
    render(<RemindersSetting />)
    await screen.findByLabelText('Note de bien-être, le soir')
    await waitFor(() => expect(screen.queryByLabelText('Rappel à 13 h 30')).toBeNull())
  })
})

describe('RemindersSetting — rappels d’absence (R29-NOTIF-PLUS 3)', () => {
  it('montrés quand la note du soir est éteinte, allumés par défaut, et se coupent seuls', async () => {
    const plugin = fakePlugin({ enabled: false, minuteOfDay: 21 * 60, midday: true })
    render(<RemindersSetting />)
    await screen.findByLabelText('Après quelques jours sans venir')
    const toggle = box('Après quelques jours sans venir')
    expect(toggle.checked).toBe(true)
    expect(screen.getByText(/3, 7 et 14 jours/)).toBeTruthy()
    fireEvent.click(toggle)
    await waitFor(() => expect(plugin.configure).toHaveBeenCalledWith({ absence: false }))
    await waitFor(() => expect(box('Après quelques jours sans venir').checked).toBe(false))
    expect(plugin.requestNotifications).not.toHaveBeenCalled()
  })

  it('cachés quand la note du soir est allumée (elle rappelle déjà chaque soir)', async () => {
    fakePlugin({ enabled: true, minuteOfDay: 21 * 60, midday: true, absence: true })
    render(<RemindersSetting />)
    await screen.findByLabelText('Rappel à 13 h 30')
    expect(screen.queryByLabelText('Après quelques jours sans venir')).toBeNull()
  })
})

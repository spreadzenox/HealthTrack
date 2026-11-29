import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ensureReminderNotifications, resetReminderNotificationsAsk } from './reminderNotifications'

const plugin = (status, ask = { asked: true, notifications: true }) => ({
  status: vi.fn(async () => status),
  requestNotifications: vi.fn(async () => ask),
})

describe('ensureReminderNotifications (R29-NOTIF-IOS)', () => {
  beforeEach(() => resetReminderNotificationsAsk())

  it('sur iPhone, un rappel allumé sans autorisation repose la question à iOS', async () => {
    const evening = plugin({ enabled: true, notifications: false })
    const res = await ensureReminderNotifications({ platform: 'ios', plugins: [evening] })
    expect(evening.requestNotifications).toHaveBeenCalledTimes(1)
    expect(res).toEqual({ asked: true, notifications: true })
  })

  it('le rappel de portion allumé suffit, même si les rappels du soir sont éteints', async () => {
    const evening = plugin({ enabled: false, notifications: false })
    await ensureReminderNotifications({ platform: 'ios', plugins: [evening], portionEnabled: true })
    expect(evening.requestNotifications).toHaveBeenCalledTimes(1)
  })

  it('ne demande rien si aucun rappel n’est allumé', async () => {
    const evening = plugin({ enabled: false, notifications: false })
    const gut = plugin({ enabled: false, notifications: false })
    expect(await ensureReminderNotifications({ platform: 'ios', plugins: [evening, gut] })).toBeNull()
    expect(evening.requestNotifications).not.toHaveBeenCalled()
    expect(gut.requestNotifications).not.toHaveBeenCalled()
  })

  it('ne demande rien si les notifications sont déjà autorisées', async () => {
    const evening = plugin({ enabled: true, notifications: true })
    expect(await ensureReminderNotifications({ platform: 'ios', plugins: [evening] })).toBeNull()
    expect(evening.requestNotifications).not.toHaveBeenCalled()
  })

  it('une seule fois par lancement : un retour dans l’app ne redemande pas', async () => {
    const evening = plugin({ enabled: true, notifications: false }, { asked: false, notifications: false })
    await ensureReminderNotifications({ platform: 'ios', plugins: [evening] })
    await ensureReminderNotifications({ platform: 'ios', plugins: [evening] })
    expect(evening.requestNotifications).toHaveBeenCalledTimes(1)
  })

  it('jamais sur Android : la question y revient à chaque demande, seul un geste la pose', async () => {
    const evening = plugin({ enabled: true, notifications: false })
    expect(await ensureReminderNotifications({ platform: 'android', plugins: [evening] })).toBeNull()
    expect(evening.requestNotifications).not.toHaveBeenCalled()
  })

  it('le bilan digestif allumé compte aussi, et un plugin absent ou en erreur ne fait rien lever', async () => {
    const broken = { status: vi.fn(async () => { throw new Error('x') }) }
    const gut = plugin({ enabled: true, notifications: false })
    const res = await ensureReminderNotifications({ platform: 'ios', plugins: [null, broken, gut] })
    expect(gut.requestNotifications).toHaveBeenCalledTimes(1)
    expect(res.asked).toBe(true)
  })

  it('une demande qui échoue rend null sans lever', async () => {
    const evening = { status: async () => ({ enabled: true, notifications: false }), requestNotifications: async () => { throw new Error('x') } }
    expect(await ensureReminderNotifications({ platform: 'ios', plugins: [evening] })).toBeNull()
  })
})

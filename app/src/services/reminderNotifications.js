/**
 * Autorisation des notifications des rappels, sur iPhone (R29-NOTIF-IOS, retour du propriétaire du 29/11 : « demande
 * d'autorisation pas systématique »). La question n'était posée qu'au geste qui allume un rappel. Un rappel déjà
 * allumé sans qu'iOS l'ait jamais posée (réglages revenus d'une copie de secours, rappel allumé dans une build plus
 * ancienne, question écartée pendant un appel) restait muet sans rien dire.
 *
 * À l'ouverture, si un rappel est allumé et que les notifications ne sont pas autorisées, on demande à iOS, une fois
 * par lancement : iOS ne montre sa question que tant qu'elle n'a jamais reçu de réponse (`NotificationAuthorization`
 * de `EveningPlugins.swift`) ; un refus n'est donc jamais redemandé. Jamais sur Android, qui reposerait la question à
 * chaque ouverture : seul le geste qui allume un rappel l'y pose.
 */
import { eveningNotePlugin } from './eveningNote'
import { gutEveningPlugin } from './gutEvening'
import { portionReminderPrefs } from './fodmapReminder'

let asked = false

/** Pour les tests : oublie la demande de ce lancement. */
export function resetReminderNotificationsAsk() {
  asked = false
}

const currentPlatform = () => (typeof window !== 'undefined' ? window.Capacitor?.getPlatform?.() : undefined)

/**
 * Rend la réponse de iOS ({ asked, notifications }) si la question a été transmise, sinon null. Ne lève jamais.
 */
export async function ensureReminderNotifications({
  platform = currentPlatform(),
  plugins = [eveningNotePlugin(), gutEveningPlugin()],
  portionEnabled = portionReminderPrefs().enabled,
} = {}) {
  if (platform !== 'ios' || asked) return null
  const available = plugins.filter((p) => p?.status)
  if (!available.length) return null
  const statuses = await Promise.all(available.map((p) => Promise.resolve().then(() => p.status()).catch(() => null)))
  const known = statuses.filter(Boolean)
  if (!known.length || known.some((s) => s.notifications)) return null
  if (!portionEnabled && !known.some((s) => s.enabled)) return null
  const asker = available.find((p) => p.requestNotifications)
  if (!asker) return null
  asked = true
  try {
    return (await asker.requestNotifications()) ?? null
  } catch {
    return null
  }
}

/**
 * Créneau du soir des envois aux testeurs (« Play — Alpha », « iOS — TestFlight »).
 *
 * Le cron de GitHub part en retard (1 à 19 h entre le 02 et le 07/12) et en saute parfois (TestFlight du 03/12 au
 * soir, puis tous les crons du 07/12 au soir). Chaque workflow a donc deux heures de rattrapage en plus de son heure
 * du soir. Toutes passent par cette garde : la première exécution d'un créneau décide, les suivantes ne font rien.
 * Un créneau commence au dernier passage de l'heure du soir (UTC) : un cron du soir arrivé le lendemain après-midi
 * appartient encore au créneau de la veille, et ne renvoie pas une version qui annulerait l'examen en cours.
 *
 * Compte comme « servi » : une autre exécution planifiée ou manuelle du même workflow, terminée (réussie ou en échec)
 * depuis le début du créneau. Un échec n'est pas relancé (une build Mac ratée coûte une heure ; l'erreur est dans le
 * résumé de l'exécution, la routine la lit). Annulée ou sautée : pas servie.
 */

const pad = (n) => String(n).padStart(2, '0')
const SERVING_EVENTS = new Set(['schedule', 'workflow_dispatch'])
const SERVING_CONCLUSIONS = new Set(['success', 'failure'])

/** Début du créneau : dernier instant ≤ `now` (ms) à l'heure `hhmm` (« 22:45 », UTC). */
export function slotStart(now, hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  const d = new Date(now)
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m))
  if (start.getTime() > now) start.setUTCDate(start.getUTCDate() - 1)
  return start
}

/**
 * `runs` : exécutions du workflow ({ id, event, status, conclusion, created_at }). Renvoie { served, reason, start }.
 */
export function slotServed({ runs, now, slot, currentRunId }) {
  const start = slotStart(now, slot)
  const label = `créneau du ${pad(start.getUTCDate())}/${pad(start.getUTCMonth() + 1)} ${slot} UTC`
  const prior = runs.find((r) => String(r.id) !== String(currentRunId)
    && SERVING_EVENTS.has(r.event)
    && r.status === 'completed'
    && SERVING_CONCLUSIONS.has(r.conclusion)
    && Date.parse(r.created_at) >= start.getTime())
  if (prior) return { served: true, start, reason: `${label} déjà servi par l’exécution #${prior.id} (${prior.event}, ${prior.conclusion}, ${prior.created_at})` }
  return { served: false, start, reason: `${label} pas encore servi : cette exécution décide` }
}

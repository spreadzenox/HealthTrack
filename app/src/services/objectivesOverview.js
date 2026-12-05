/**
 * Onglet Objectifs, vue d'ensemble (refonte « Compagnon », étape 6a ; brief § 4, SPEC comprendre § 6.1 et § 6.2).
 * Fonction pure. Une carte par objectif : le score sur 5 des 7 derniers jours, sa tendance en mots et 7 barres.
 * Les valeurs sont celles de Tendances (modèle à espace d'états, TS-1 : un même objet, une seule mesure). Avant
 * 7 jours notés (bien-être) ou 14 (confort digestif), la carte dit combien il en reste, sans score ; avec moins de
 * 3 jours notés dans la semaine, elle n'a pas de score non plus (« Pas assez de notes cette semaine »).
 * REFONTE-6a-2 (méta-leçon 4, l'incertitude se montre) : la fourchette du score est la moyenne des bornes basses et
 * celle des bornes hautes des jours de la semaine (bande à 80 % de TS-1). Les jours voisins d'un modèle lissé se
 * trompent ensemble : on ne resserre pas la fourchette comme pour des jours indépendants (choix prudent).
 */
import { FIRST_SCORE_DAY } from '../config/firstResults'
import { buildTrendSeries, TREND_MIN_POINTS } from './trendsData'

/** Écart, en points sur 5, en dessous duquel la semaine est dite stable. */
export const TREND_STEP = 0.3

/** Écart, en points sur 5, entre une note des 3 derniers jours et le score, au-delà duquel on ne dit pas « stable ». */
export const MARKED_NOTE = 1

// POLISH-SIM-221 : la phrase compare les 3 derniers jours aux 4 d'avant ; elle le dit, pour ne pas être lue comme
// un jugement du jour
export const TREND_WORDS = {
  up: 'En hausse ces 3 derniers jours',
  down: 'Un peu en baisse ces 3 derniers jours',
  flat: 'Plutôt stable cette semaine',
}

const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null)

/**
 * @param {'wellbeing'|'digestion'} key
 * @param {object|null} states sortie de la tâche `dayStates`
 * @returns {{ key, state: 'waiting'|'quiet'|'score', noted: number, need: number, daysLeft: number, weekNoted: number,
 *   score: number|null, usual: number|null, low: number|null, high: number|null, trend: 'up'|'down'|'flat'|null, bars: Array<{ date: string, value: number|null, observed: boolean }> }}
 */
export function objectiveCard(key, states, now = new Date()) {
  const need = FIRST_SCORE_DAY[key]
  const noted = notedDays(states, key)
  const { dates, today, series } = buildTrendSeries({ states, period: 'week', now })
  const byDate = new Map(series[key].filter((p) => !p.future).map((p) => [p.date, p]))
  const bars = dates.filter((d) => d <= today).map((date) => {
    const p = byDate.get(date)
    return { date, value: p ? p.value : null, low: p?.low ?? null, high: p?.high ?? null, observed: Boolean(p?.observed),
      ...(p && Number.isFinite(p.note) ? { note: p.note } : {}) }
  })
  const weekNoted = bars.filter((b) => b.observed).length
  const base = { key, noted, need, daysLeft: Math.max(0, need - noted), weekNoted, bars, score: null, trend: null,
    low: null, high: null, usual: null }
  if (noted < need) return { ...base, state: 'waiting' }
  const values = bars.filter((b) => b.value != null)
  // POLISH-SEMAINE-NOTEE : le modèle estime aussi les jours sans note ; un score de la semaine demande au moins
  // 3 jours notés dans la semaine (leçon 17), sinon il ne dirait que l'estimation du modèle.
  if (values.length < TREND_MIN_POINTS || weekNoted < TREND_MIN_POINTS) return { ...base, state: 'quiet' }
  const before = mean(bars.slice(0, 4).filter((b) => b.value != null).map((b) => b.value))
  const recent = mean(bars.slice(4).filter((b) => b.value != null).map((b) => b.value))
  const gap = before != null && recent != null ? recent - before : null
  let trend = gap == null ? null : gap >= TREND_STEP ? 'up' : gap <= -TREND_STEP ? 'down' : 'flat'
  const score = mean(values.map((b) => b.value))
  // POLISH-SIM-221 : la courbe lissée peut rester plate le lendemain d'une douleur notée ; « stable » se tait alors
  if (trend === 'flat' && bars.slice(4).some((b) => Number.isFinite(b.note) && Math.abs(b.note - score) >= MARKED_NOTE)) trend = null
  // Moyenne habituelle (30 derniers jours) : Pilou ne dit pas « bonne semaine » en dessous
  const month = buildTrendSeries({ states, period: 'month', now }).series[key].filter((p) => !p.future)
  const usual = mean(month.map((p) => p.value))
  // Un jour sans bornes : pas de fourchette plutôt qu'une fourchette inventée
  const banded = values.every((b) => Number.isFinite(b.low) && Number.isFinite(b.high))
  const low = banded ? Math.min(score, mean(values.map((b) => b.low))) : null
  const high = banded ? Math.max(score, mean(values.map((b) => b.high))) : null
  return { ...base, state: 'score', score, trend, low, high, usual }
}

/** Jours passés où l'objectif a une note de la personne (toute la période calculée). */
export function notedDays(states, key) {
  return (states?.days || []).filter((d) => !d.future && d.observed?.[key]).length
}

/** Les cartes de l'onglet : le bien-être pour tout le monde, le confort digestif avec l'objectif. */
export function objectivesOverview(states, { gut = false, now = new Date() } = {}) {
  return ['wellbeing', ...(gut ? ['digestion'] : [])].map((key) => objectiveCard(key, states, now))
}

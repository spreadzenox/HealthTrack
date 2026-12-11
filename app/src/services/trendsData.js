/**
 * Journal › Tendances (ORG-3, ORG-3c, revue design du 07/11) : un visualiseur. Fonction pure, sans React.
 * Une ou plusieurs mesures superposables, un axe par unité (deux au plus) ; une mesure n'est proposée qu'à partir de
 * 3 points sur la période (leçon 17 ; une mesure espacée comme le poids : 3 points sur le Mois, POLISH-SIM-118). Bien-être et confort digestif viennent du modèle à espace d'états (TS-1) :
 * chaque jour une valeur et sa fourchette, un point plein seulement les jours notés ; l'attendu d'après vos habitudes
 * ne prolonge que le futur (pointillés, fourchette qui s'élargit : Semaine 3 jours, Mois 7). Aucun attendu sur le
 * passé. Les autres mesures viennent des résumés du jour (montre, téléphone).
 */
import { toDisplay } from './mood/wellbeingScale'
import { GUT_SCORE } from './trendsDay'
import { FACE_MOOD_MIN_READINGS } from './mood/faceMoodDays'
import { formatDuration } from '../utils/format'
import { appLocale } from '../i18n/locale.js'

const DAY_MS = 86_400_000

export const TREND_PERIODS = {
  week: { past: 7, future: 3 },
  month: { past: 30, future: 7 },
}

const n1 = (v) => v.toLocaleString(appLocale(), { maximumFractionDigits: 1, minimumFractionDigits: 1 })
const n0 = (v) => Math.round(v).toLocaleString(appLocale())

/**
 * Mesures du visualiseur, dans l'ordre du menu « + ». `tone` = couleur du thème (src/theme/themes.js).
 * `cumulative` : la valeur monte dans la journée ; aujourd'hui n'est pas tracé (POLISH-SIM-127).
 * `gloss` : dit une fois sous les mesures affichées, le nom en toutes lettres d'une abréviation (POLISH-SIM-6) ou la
 * note de chaque niveau de la digestion notée en mots (POLISH-SIM-54, mêmes notes que GUT_COMFORT).
 */
export const TREND_MEASURES = [
  { key: 'wellbeing', label: 'Bien-être', unit: '/5', tone: 'mint', state: true, fmt: (v) => `${n1(v)} /5` },
  { key: 'digestion', label: 'Confort digestif', unit: '/5', tone: 'peach', state: true, fmt: (v) => `${n1(v)} /5`,
    gloss: 'Calme 5, Gêne 3, Douleur 1' },
  { key: 'sleep', label: 'Sommeil', unit: 'h', tone: 'night', field: 'sleepMinutes', scale: 1 / 60, fmt: (v) => formatDuration(v * 60) },
  { key: 'deepSleep', label: 'Sommeil profond', unit: 'h', tone: 'night', field: 'deepMinutes', scale: 1 / 60,
    device: true, fmt: (v) => formatDuration(v * 60) },
  { key: 'heartRate', label: 'Cœur', unit: 'bpm', tone: 'rose', field: 'meanHeartRate', device: true,
    gloss: 'moyenne du jour en battements par minute', fmt: (v) => `${n0(v)} bpm` },
  { key: 'nightOxygen', label: 'Oxygène la nuit', unit: '%', tone: 'rose', field: 'nightOxygen', device: true,
    gloss: 'moyenne de la nuit, estimation de la montre', fmt: (v) => `${n1(v)} %` },
  { key: 'burnedKcal', label: 'Calories d’activité', unit: 'kcal', tone: 'lilac', field: 'burnedKcal',
    cumulative: true, device: true, fmt: (v) => `${n0(v)} kcal` },
  { key: 'steps', label: 'Pas', unit: 'pas', tone: 'lilac', field: 'steps', cumulative: true, fmt: (v) => n0(v) },
  // POLISH-SIM-47 : la pesée (à la main ou balance), dernière du jour ; thème corps
  { key: 'weight', label: 'Poids', unit: 'kg', tone: 'rose', field: 'weightKg', fmt: (v) => `${n1(v)} kg` },
  { key: 'hrv', label: 'Variabilité cardiaque', unit: 'ms', tone: 'rose', field: 'hrv', fmt: (v) => `${n0(v)} ms`,
    gloss: 'mesurée pendant la nuit, en millisecondes' },
  // Version iOS (HealthTrack-iOS) : la VFC de l'app Santé, en SDNN, sa propre courbe, jamais mêlée à la RMSSD (correctif 56)
  // POLISH-SIM-72-iOS-c : « , app Santé » la distingue de la RMSSD importée d'Android, sans sigle
  { key: 'hrvSdnn', label: 'Variabilité cardiaque, app Santé', unit: 'ms', tone: 'rose', field: 'hrvSdnn', fmt: (v) => `${n0(v)} ms`,
    gloss: 'telle que la mesure l’app Santé, en millisecondes' },
  { key: 'restingHr', label: 'Cœur au repos', unit: 'bpm', tone: 'rose', field: 'restingHr', fmt: (v) => `${n0(v)} bpm`,
    gloss: 'fréquence cardiaque au repos, en battements par minute' },
  { key: 'screen', label: 'Écran', unit: 'h', tone: 'stone', field: 'screenMinutes', cumulative: true, scale: 1 / 60, fmt: (v) => formatDuration(v * 60) },
]
export const trendMeasure = (key) => TREND_MEASURES.find((m) => m.key === key) ?? null

/** Un graphique à partir de 3 points (leçon 17). */
export const TREND_MIN_POINTS = 3

/**
 * POLISH-SIM-118 : mesures espacées (une pesée tous les 3 jours). Elles comptent leurs 3 points sur le Mois, et la
 * Semaine trace ceux qu'elle a ; sans aucun point dans la semaine, la puce grisée ramène au Mois (POLISH-SIM-81b).
 */
const SPARSE_MEASURES = new Set(['weight'])

const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

function keyOf(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Les dates de la période : `past` jours jusqu'à aujourd'hui compris, puis `future` jours. */
export function periodDates(period, now = new Date()) {
  const { past, future } = TREND_PERIODS[period]
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  const out = []
  for (let i = -(past - 1); i <= future; i += 1) out.push(keyOf(new Date(base.getTime() + i * DAY_MS)))
  return { dates: out, today: keyOf(base) }
}

/**
 * POLISH-NOTE-LOSANGE (personas « Ventre et données » des 22 et 24/11) : la note du jour telle que donnée (bien-être
 * de 1 à 5, ventre calme 5, gêne 3, douleur 1), tracée en losange ; la ligne et sa fourchette restent l'estimation.
 * Affichage seulement : le modèle ne change pas.
 * POLISH-NOTE-TOUJOURS (persona « Ventre et données » J14, 29/11 : 3 losanges pour 13 jours notés) : le losange se
 * trace sur chaque jour noté, même quand l'estimation tombe dessus ; sinon une « Gêne » lissée vers 3,1 ne se
 * distinguait plus d'un jour sans note (la légende dit du point « l'estimation du jour »).
 */
function notedValue(key, noted) {
  if (key === 'wellbeing') return isNum(noted?.wellbeing) ? toDisplay(noted.wellbeing) : null
  if (key === 'digestion') return GUT_SCORE[noted?.digestion] ?? null
  return null
}

const stateValue = (b) => (b && isNum(b.mean) ? { value: toDisplay(b.mean), low: toDisplay(b.low), high: toDisplay(b.high) } : null)

/**
 * @param {{ states: object | null, days: { dateKey: string, summary: object }[], period: 'week'|'month', now?: Date }} input
 *   `states` : sortie d'estimateStates (TS-1) ; `days` : buildDailyJournal.
 * @returns {{ dates: string[], today: string, series: Record<string, Array<{ date, value, low?, high?, observed, future }>>,
 *   available: string[], observedAny: Record<string, boolean> }}
 */
export function buildTrendSeries({ states = null, days = [], period = 'week', now = new Date() }) {
  const { dates, today } = periodDates(period, now)
  const inRange = new Set(dates)
  const byDate = new Map((days || []).map((d) => [d.dateKey, d.summary || {}]))
  const stateByDate = new Map((states?.days || []).map((d) => [d.date, d]))
  const series = {}
  for (const m of TREND_MEASURES) {
    const pts = []
    for (const date of dates) {
      if (m.state) {
        const d = stateByDate.get(date)
        if (!d) continue
        // Confort digestif : la courbe estimée seulement si elle prédit mieux que la moyenne (TS-1) ; sinon les
        // jours notés seuls, d'après l'information digestive (règle 5)
        if (m.key === 'digestion' && !states.showDigestiveCurve && !d.observed.digestion) continue
        const band = m.key === 'digestion' && !states.showDigestiveCurve ? d.digestionOwn : d[m.key]
        const v = stateValue(band)
        if (!v) continue
        const note = d.future ? null : notedValue(m.key, d.noted)
        pts.push({ date, ...v, observed: Boolean(d.observed?.[m.key]), future: Boolean(d.future),
          ...(isNum(note) ? { note } : {}) })
      } else if (date < today || (date === today && !m.cumulative)) {
        // POLISH-SIM-127 : un cumul (pas, écran) n'a pas sa valeur du jour tant que la journée n'est pas finie
        const raw = byDate.get(date)?.[m.field]
        if (isNum(raw)) pts.push({ date, value: raw * (m.scale ?? 1), observed: true, future: false })
      }
    }
    series[m.key] = pts.filter((p) => inRange.has(p.date))
  }
  const monthPast = new Set(periodDates('month', now).dates.filter((d) => d <= today))
  const enough = (m) => {
    const past = series[m.key].filter((p) => !p.future).length
    if (past >= TREND_MIN_POINTS) return true
    if (!SPARSE_MEASURES.has(m.key) || past === 0) return false
    let n = 0
    for (const [date, summary] of byDate) if (monthPast.has(date) && isNum(summary?.[m.field])) n += 1
    return n >= TREND_MIN_POINTS
  }
  const available = TREND_MEASURES.filter(enough).map((m) => m.key)
  // POLISH-SIM-147 : sans aucune observation (ni note ni lecture), le chiffre d'un état ne vient que du départ du
  // modèle ; le détail du jour ne le donne pas
  const observedAny = Object.fromEntries(TREND_MEASURES.filter((m) => m.state)
    .map((m) => [m.key, (states?.days || []).some((d) => d.observed?.[m.key])]))
  return { dates, today, series, available, observedAny }
}

/**
 * POLISH-SIM-206 (persona « Stressé et pressé », 03/12) : le Mois commence au premier jour où une courbe affichée a
 * une donnée, au lieu de trois semaines vides à gauche. L'axe garde au moins une semaine jusqu'à aujourd'hui.
 */
export function monthStart(dates, today, series, keys, minPast = 7) {
  let first = null
  for (const k of keys) {
    for (const p of series[k] || []) if (!p.future && (first === null || p.date < first)) first = p.date
  }
  if (!first) return dates
  const todayIdx = dates.indexOf(today)
  const latest = todayIdx >= 0 ? Math.max(0, todayIdx - (minPast - 1)) : dates.length
  const idx = Math.min(Math.max(0, dates.indexOf(first)), latest)
  return idx > 0 ? dates.slice(idx) : dates
}

/** Unités des mesures choisies : un axe par unité, deux au plus (gauche, droite). */
export function unitsOf(keys) {
  return [...new Set(keys.map((k) => trendMeasure(k)?.unit).filter(Boolean))]
}

/** Une mesure peut s'ajouter si son unité a déjà un axe, ou s'il reste un axe libre. */
export function canAdd(keys, key) {
  const units = unitsOf(keys)
  return !keys.includes(key) && (units.length < 2 || units.includes(trendMeasure(key)?.unit))
}

/** Mesure de Tendances → courbe des changements durables (TS-2, services/method/changes.js). */
export const CHANGE_KEYS = { wellbeing: 'wellbeing', digestion: 'digestion', sleep: 'sleepMinutes', hrv: 'hrv_ms', restingHr: 'restingHR', steps: 'steps', screen: 'screen_minutes' }
const CHANGE_LABELS = { wellbeing: 'Bien-être', digestion: 'Confort digestif', sleepMinutes: 'Sommeil', hrv_ms: 'Variabilité cardiaque', restingHR: 'Cœur au repos', steps: 'Pas', screen_minutes: 'Temps d’écran' }

/**
 * Repères « changement » des mesures affichées dans la période (vue Mois) : niveau avant et après, dans l'unité de
 * la courbe, et « Au même moment » (autres changements à ± 5 jours). Jamais de cause.
 * @param {Record<string, Array>} all  sortie de changesFromEntries
 */
export function changeMarks(all, keys, dates) {
  if (!all) return []
  const inRange = new Set(dates)
  const out = []
  for (const k of keys) {
    const m = trendMeasure(k)
    const ck = CHANGE_KEYS[k]
    for (const c of all[ck] || []) {
      if (!inRange.has(c.date)) continue
      const conv = (v) => (m.state ? toDisplay(v) : v * (m.scale ?? 1))
      const near = []
      for (const [other, list] of Object.entries(all)) {
        if (other === ck) continue
        for (const o of list) {
          const gap = Math.abs(Date.parse(`${o.date}T12:00:00`) - Date.parse(`${c.date}T12:00:00`)) / 86_400_000
          if (gap <= 5) near.push(CHANGE_LABELS[other] ?? other)
        }
      }
      out.push({ key: k, date: c.date, label: m.label, tone: m.tone, before: m.fmt(conv(c.before)), after: m.fmt(conv(c.after)), sameTime: [...new Set(near)] })
    }
  }
  return out
}

/**
 * Vue à l'ouverture de Tendances (correction T1 du propriétaire, 07/11) : une courbe dès qu'une mesure le peut.
 * Le bien-être d'abord, en Semaine s'il a au moins 3 jours, sinon en Jour s'il a des lectures ou des notes ; sans
 * bien-être, la première mesure qui a une courbe. Une demande explicite (`?mesure`, `?vue=jour`) prime.
 * POLISH-SIM-200 : avec l'objectif digestion (`gut`), le confort digestif s'ouvre avec le bien-être quand il a sa
 * courbe, et passe avant les autres mesures quand le bien-être n'en a pas.
 * @param {{ asked?: string|null, askedDay?: boolean, available: string[], hasWellbeing: boolean, gut?: boolean }} input
 * @returns {{ period: 'day'|'week', keys: string[] }}
 */
export function defaultTrendsView({ asked = null, askedDay = false, available = [], hasWellbeing = false, gut = false }) {
  if (askedDay) return { period: 'day', keys: [trendMeasure(asked)?.key ?? 'wellbeing'] }
  if (trendMeasure(asked)) return { period: 'week', keys: [asked] }
  const withGut = gut && available.includes('digestion')
  if (available.includes('wellbeing')) return { period: 'week', keys: withGut ? ['wellbeing', 'digestion'] : ['wellbeing'] }
  if (hasWellbeing) return { period: 'day', keys: ['wellbeing'] }
  return { period: 'week', keys: withGut ? ['digestion'] : available.slice(0, 1) }
}

/**
 * POLISH-SIM-188 : chiffre d'un jour passé dans la fiche du jour. Un jour noté montre la note telle qu'elle a été
 * donnée (« 2 », pas l'estimation lissée « 2,2 ») ; la courbe garde l'estimation lissée.
 * POLISH-SIM-222 : y compris avec assez de lectures du visage. Une seule règle pour le bien-être et la digestion : la
 * note quand il y en a une, l'estimation sinon (l'estimation se dit à côté, detailSource).
 */
export function detailValue(key, { value, note = null, readings = 0, gutScore = null, faceNote = null }) {
  if (key === 'digestion') return gutScore != null ? gutScore : value
  if (key === 'wellbeing' && note != null) return note
  // POLISH-REVUE-2 : 1 ou 2 lectures sans note, le chiffre des lectures du jour (celui de l'Accueil)
  if (key === 'wellbeing' && faceNote != null && readings > 0 && readings < FACE_MOOD_MIN_READINGS) return faceNote
  return value
}

/**
 * POLISH-SIM-207 : le chiffre d'un jour noté est la note (POLISH-SIM-188), mais le point plein de la courbe reste
 * l'estimation lissée. Quand les deux s'écartent, le point se dit à côté, avec les mots de la légende.
 */
function curvePoint(value, shown) {
  if (!Number.isFinite(value) || shown == null || Math.round(value * 10) === Math.round(shown * 10)) return ''
  return ` · estimation du jour ${(Math.round(value * 10) / 10).toFixed(1).replace('.', ',')}`
}

/**
 * POLISH-SIM-242 (persona « Ventre, sans technique » J14, 07/12) : « noté « douleur » · estimation du jour 2,4 » se
 * lisait « l'app ne me croit pas ». Sans visage qui compte, le point plein est la courbe lissée avec les jours voisins
 * (stateSpace) : la ligne le dit, comme elle dit « avec le visage » quand le visage y entre.
 */
const NEIGHBOURS = ' avec les jours voisins'
const curvePointNear = (value, shown) => {
  const est = curvePoint(value, shown)
  return est && est + NEIGHBOURS
}

/**
 * POLISH-SIM-4 : ce que dit la ligne d'un jour passé à côté de son chiffre, pour qu'un bien-être de 3,2 à côté d'une
 * note de 3,4 se comprenne (l'estimation du jour mêle la note au visage, ou aux jours voisins quand il n'a pas de
 * lecture). Le sens de l'échelle digestive est dit sous la courbe (POLISH-SIM-54).
 * POLISH-SIM-222 : le chiffre d'un jour noté est toujours la note (detailValue) ; la ligne dit « votre note » et,
 * quand il s'en écarte, le point plein de la courbe (« estimation du jour 3,2 avec le visage »).
 * @param {'wellbeing'|'digestion'} key
 * @param {{ value: number, note?: number|null, readings?: number, gut?: string|null,
 *   gutScore?: number|null, gutNotes?: number, gutDay?: string|null, observed?: boolean, faceNote?: number|null }} d
 */
export function detailSource(key, { value, note = null, readings = 0, gut = null, gutScore = null, gutNotes = 0, gutDay = null, observed = false, faceNote = null }) {
  // POLISH-SIM-54 : l'échelle est dite une fois sous la courbe (gloss), plus à chaque jour
  if (key === 'digestion') {
    // POLISH-SIM-71 : « 2,0 /5, noté « douleur » » contredisait l'échelle (douleur = 1)
    // POLISH-SIM-188 : le chiffre d'un jour noté est la note (detailValue) ; la source le dit simplement
    // POLISH-SIM-196 : le jour garde la note la plus marquée et dit qu'il y en a eu plusieurs
    // POLISH-SIM-214 : un bilan du jour moins marqué que la note qui fait le chiffre se nomme à part
    if (gut && gutDay) return `noté « ${gut} », la plus forte · bilan du jour « ${gutDay} »` + curvePointNear(value, gutScore)
    if (gut) return (gutNotes > 1 ? `noté « ${gut} » · ${gutNotes} notes` : `noté « ${gut} »`) + curvePointNear(value, gutScore)
    return observed ? 'noté' : 'estimé'
  }
  // POLISH-VISAGE-1 : sous FACE_MOOD_MIN_READINGS lectures, le visage n'entre pas dans le chiffre du jour (le modèle
  // n'observe pas ce jour-là) : le chiffre vient des jours voisins, jamais « d'après le visage ».
  const faceCounts = readings >= FACE_MOOD_MIN_READINGS
  if (note != null) {
    // POLISH-SIM-188, POLISH-SIM-222 : le chiffre du jour est la note (detailValue) ; l'estimation, quand elle s'en
    // écarte, se dit à côté, avec le visage s'il y entre
    const est = curvePoint(value, note)
    return 'votre note' + (est && (faceCounts ? `${est} avec le visage` : est + NEIGHBOURS))
  }
  if (faceCounts) return 'd’après le visage'
  // POLISH-REVUE-2 : le chiffre est celui des lectures du jour (detailValue) ; la courbe, elle, attend 3 lectures
  if (readings > 0 && faceNote != null) {
    return `d’après ${readings} ${readings > 1 ? 'lectures' : 'lecture'} du visage (la courbe en attend ${FACE_MOOD_MIN_READINGS})`
  }
  if (readings > 0) return `estimé avec les jours voisins (il faut ${FACE_MOOD_MIN_READINGS} lectures)`
  return observed ? 'noté' : 'estimé'
}

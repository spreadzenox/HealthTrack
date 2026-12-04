/**
 * Détail d'un jour de Journal › Tendances (ORG-3c, revue design du 07/11). Fonction pure, sans React.
 * - lectures du visage du jour et note éventuelle ;
 * - « Expressions du visage » : les 8 expressions du jour, l'habitude des 28 jours et la phrase « Plus de tristesse,
 *   moins de joie que d'habitude » dès 5 points d'écart ;
 * - « Humeur et éveil » : un point par lecture (valence, éveil), la moyenne du jour, l'habitude (moyenne et dispersion
 *   des 28 jours) et la phrase « Éveil plutôt calme, moins que d'habitude ».
 * Ce sont des estimations de l'expression du visage, jamais un diagnostic.
 */
import { localDateKey } from './analysisEngine'
import { moodFaceBursts } from './faceBursts'
import { expressionMix, habitualMix, habitShifts, pointDetail, wellbeingHistory } from './mood/wellbeingHistory'
import { formatNote, toDisplay } from './mood/wellbeingScale'
import { faceMoodEstimate } from './mood/faceMood'
import { FACE_MOOD_MIN_READINGS } from './mood/faceMoodDays'
import { gutLevelLabel, isGutDayNote } from './today'
import { formatDuration } from '../utils/format'
import { appLocale } from '../i18n/locale.js'

const DAY_MS = 86_400_000
/** Mêmes notes que GUT_COMFORT (analysisResults), redites ici pour ne pas charger le moteur d'Analyses. */
export const GUT_SCORE = { calm: 5, discomfort: 3, pain: 1 }
const HABIT_DAYS = 28
/** Écart de valence ou d'éveil moyen (sur −1…1) à partir duquel on dit « plus » ou « moins que d'habitude ». */
export const VA_SHIFT = 0.1

const isNum = (v) => typeof v === 'number' && Number.isFinite(v)
const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null)
const sd = (xs, m) => (xs.length > 1 ? Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1)) : 0)

/** « Plus de tristesse, moins de joie que d'habitude » (habitShifts), ou null. */
export function shiftsSentence(shifts) {
  if (!shifts?.length) return null
  const word = (s) => `${s.delta > 0 ? 'plus' : 'moins'} de ${s.label.toLowerCase()}`
  const text = shifts.map(word).join(', ')
  return `${text.charAt(0).toUpperCase()}${text.slice(1)} que d’habitude`
}

/** « Éveil plutôt calme, moins que d'habitude » : l'axe qui s'écarte le plus de l'habitude, sinon l'éveil. */
export function vaSentence(day, habit) {
  if (!day || !isNum(day.v) || !isNum(day.a)) return null
  const dv = habit ? day.v - habit.v : 0
  const da = habit ? day.a - habit.a : 0
  const axis = Math.abs(dv) > Math.abs(da) ? 'v' : 'a'
  const value = day[axis]
  const delta = axis === 'v' ? dv : da
  const name = axis === 'v' ? 'Expression' : 'Éveil'
  const where = axis === 'v'
    ? (value >= 0 ? 'plutôt agréable' : 'plutôt désagréable')
    : (value >= 0 ? 'plutôt animé' : 'plutôt calme')
  if (!habit) return `${name} ${where}`
  // « moins » / « plus » se dit du sens de l'axe : moins animé pour l'éveil, moins agréable pour l'humeur
  const cmp = Math.abs(delta) < VA_SHIFT ? 'comme d’habitude' : `${delta > 0 ? 'plus' : 'moins'} que d’habitude`
  return `${name} ${where}, ${cmp}`
}

/**
 * @param {object[]} entries  rafales du visage (`face_burst`) et notes de bien-être
 * @param {string} dateKey    AAAA-MM-JJ
 * @returns {{ readings: number, faceNote: number | null, note: number | null, mix: object | null, shifts: string | null,
 *   points: { v: number, a: number }[], day: { v, a } | null, habit: { v, a, sv, sa } | null, vaText: string | null }}
 */
export function dayFaceDetail(entries, dateKey) {
  const bursts = moodFaceBursts(entries || [])
  const ofDay = bursts.filter((b) => localDateKey(b.at) === dateKey)
  const notes = (entries || []).filter((e) => e?.type === 'wellbeing' && isNum(e.payload?.score) && localDateKey(e.at) === dateKey)
  const lastNote = notes.sort((a, b) => (a.at < b.at ? -1 : 1)).pop()
  // Note digestive du jour, la plus marquée (« noté « gêne » ») : douleur, sinon gêne, sinon calme
  const gutOfDay = (entries || []).filter((e) => e?.type === 'gut' && localDateKey(e.at) === dateKey)
  const gutLevels = gutOfDay.map((e) => e.payload?.level)
  const gutLevel = ['pain', 'discomfort', 'calm'].find((l) => gutLevels.includes(l)) ?? null
  // POLISH-SIM-214 : le bilan du jour (le dernier), quand une note plus marquée fait le chiffre du jour
  const dayNote = gutOfDay.filter((e) => isGutDayNote(e) && e.payload?.level in GUT_SCORE).sort((a, b) => (a.at < b.at ? -1 : 1)).pop()
  const gutDay = dayNote && dayNote.payload.level !== gutLevel ? gutLevelLabel(dayNote.payload.level).toLowerCase() : null
  const end = new Date(`${dateKey}T23:59:59`)
  const habitMix = habitualMix(bursts, end)
  const mix = expressionMix(ofDay)
  const withHabit = mix && habitMix
    ? { ...mix, habitDays: habitMix.days, items: mix.items.map((it) => ({ ...it, habit: habitMix.p[it.key], delta: Math.round((it.p - habitMix.p[it.key]) * 100) / 100 })) }
    : mix
  const va = (b) => ({ v: b.payload.values?.valence, a: b.payload.values?.arousal })
  const points = ofDay.map(va).filter((p) => isNum(p.v) && isNum(p.a))
  const detail = pointDetail(ofDay)
  const day = isNum(detail.valence) && isNum(detail.arousal) ? { v: detail.valence, a: detail.arousal } : null
  const from = end.getTime() - HABIT_DAYS * DAY_MS
  const past = bursts.filter((b) => { const t = Date.parse(b.at); return t <= end.getTime() && t > from }).map(va).filter((p) => isNum(p.v) && isNum(p.a))
  const days = new Set(bursts.filter((b) => { const t = Date.parse(b.at); return t <= end.getTime() && t > from }).map((b) => localDateKey(b.at))).size
  let habit = null
  if (days >= 3 && past.length >= 3) {
    const mv = mean(past.map((p) => p.v))
    const ma = mean(past.map((p) => p.a))
    habit = { v: mv, a: ma, sv: sd(past.map((p) => p.v), mv), sa: sd(past.map((p) => p.a), ma) }
  }
  // POLISH-REVUE-2 : sous FACE_MOOD_MIN_READINGS lectures, le modèle n'observe pas le jour ; la fiche montre alors le
  // chiffre des lectures du jour, celui de « Bien-être aujourd'hui » de l'Accueil (lu ce jour-là, sans les jours d'après)
  let faceNote = null
  if (ofDay.length > 0 && ofDay.length < FACE_MOOD_MIN_READINGS) {
    const upTo = (entries || []).filter((e) => typeof e?.at === 'string' && Date.parse(e.at) <= end.getTime())
    const est = faceMoodEstimate(upTo, { now: end })
    faceNote = est?.day && isNum(est.day.note) ? toDisplay(est.day.note) : null
  }
  return {
    readings: ofDay.length,
    faceNote,
    gut: gutLevel ? gutLevelLabel(gutLevel).toLowerCase() : null,
    // POLISH-SIM-71 : la note de ce niveau (douleur = 1), pour dire quand le chiffre du jour s'en écarte
    gutScore: gutLevel ? GUT_SCORE[gutLevel] : null,
    // POLISH-SIM-196 : le nombre de notes digestives du jour, pour dire qu'il y en a eu plusieurs
    gutNotes: gutLevels.filter((l) => l in GUT_SCORE).length,
    gutDay,
    note: lastNote ? toDisplay(lastNote.payload.score) : null,
    // POLISH-SIM-90, UPG-6 : la note écrite comme dans « Vos saisies » (« 3 » pour un choix de 1 à 5, « 2,6 » pour
    // une note de l'ancienne échelle), pour que la fiche du jour ne la contredise pas
    noteText: lastNote ? formatNote(lastNote.payload.score) : null,
    mix: withHabit,
    shifts: shiftsSentence(habitShifts(withHabit)),
    points,
    day,
    habit,
    vaText: vaSentence(day, habit),
  }
}

const hourOf = (iso) => {
  const d = new Date(iso)
  return d.getHours() + d.getMinutes() / 60
}

/**
 * Vue Jour de Tendances (correction T2 du propriétaire, maquette « Agir et Tendances ») : les lectures du visage du
 * jour à leur heure (au-delà de 24 lectures, une par heure, comme l'ancien historique) et la dernière note du jour,
 * sur l'échelle affichée de 1 à 5. Aujourd'hui : seulement ce qui est déjà fait, et l'heure de « maintenant ».
 * @returns {{ readings: { at: string, hour: number, value: number }[], note: { hour: number, value: number } | null,
 *   nowHour: number | null }}
 */
export function dayReadingsView(entries, dateKey, now = new Date()) {
  const isToday = localDateKey(now.toISOString()) === dateKey
  const end = isToday ? now : new Date(`${dateKey}T23:59:59.999`)
  const h = wellbeingHistory(entries || [], { period: 'day', now: end })
  const readings = h.points
    .filter((p) => localDateKey(p.at) === dateKey && isNum(p.note))
    .map((p) => ({ at: p.at, hour: hourOf(p.at), value: toDisplay(p.note) }))
  const last = h.notes.filter((n) => localDateKey(n.at) === dateKey).pop()
  return {
    readings,
    note: last ? { hour: hourOf(last.at), value: toDisplay(last.score) } : null,
    nowHour: isToday ? hourOf(now.toISOString()) : null,
  }
}

/**
 * Jour ouvert par défaut en vue Jour (T3) : aujourd'hui s'il a déjà une lecture du visage ou une note, sinon le
 * dernier jour passé qui en a une (la nuit, avant la première lecture, on voit la veille plutôt qu'un jour vide).
 * @returns {string | null} AAAA-MM-JJ, ou null s'il n'y a ni lecture ni note
 */
export function latestReadingDay(entries, now = new Date()) {
  const t = now.getTime()
  let best = null
  const notes = (entries || []).filter((e) => e?.type === 'wellbeing' && isNum(e.payload?.score))
  for (const e of [...moodFaceBursts(entries || []), ...notes]) {
    const at = Date.parse(e.at)
    if (!Number.isFinite(at) || at > t) continue
    if (best === null || at > best) best = at
  }
  return best === null ? null : localDateKey(new Date(best).toISOString())
}

// ─── « Ce qui a pu peser ce jour-là » (correction T4) ─────────────────────────

const fmtInt = (v) => Math.round(v).toLocaleString(appLocale())
const HABIT = 'que d’habitude'
const WHEN = { short: '', medium: ' ces derniers jours', long: ' ces dernières semaines' }
const FODMAP_WORD = {
  fructans: 'fructanes', gos: 'GOS', fructose: 'fructose en excès', lactose: 'lactose', sorbitol: 'sorbitol', mannitol: 'mannitol',
}
const verres = (g) => {
  if (g <= 0) return 'aucun verre'
  if (g < 5) return 'moins d’un verre'
  const n = Math.round(g / 10) || 1
  return `${n} verre${n > 1 ? 's' : ''}`
}
// Par facteur : (plus ?) → début de phrase, et la valeur dite entre parenthèses.
const quantity = (more, less) => (up) => `${up ? 'Plus' : 'Moins'} ${up ? more : less}`
const PHRASES = {
  sleepMinutes: { say: (up) => `Nuits plus ${up ? 'longues' : 'courtes'}`, value: formatDuration },
  steps: { say: quantity('de pas', 'de pas'), value: fmtInt },
  activityCalories: { say: quantity('d’activité', 'd’activité'), value: (v) => `${fmtInt(v)} kcal` },
  screen_minutes: { say: quantity('d’écran', 'd’écran'), value: formatDuration },
  screen_late_minutes: { say: quantity('d’écran tard le soir', 'd’écran tard le soir'), value: formatDuration },
  social_minutes: { say: quantity('de réseaux sociaux', 'de réseaux sociaux'), value: formatDuration },
  kcal: { say: quantity('de calories mangées', 'de calories mangées'), value: (v) => `${fmtInt(v)} kcal` },
  fiber_g: { say: quantity('de fibres', 'de fibres'), value: (v) => `${fmtInt(v)} g` },
  sugar_g: { say: quantity('de sucres', 'de sucres'), value: (v) => `${fmtInt(v)} g` },
  fat_g: { say: quantity('de lipides', 'de lipides'), value: (v) => `${fmtInt(v)} g` },
  alcohol_g: { say: quantity('d’alcool', 'd’alcool'), value: verres },
  restingHR: { say: (up) => `Cœur au repos plus ${up ? 'rapide' : 'lent'}`, value: (v) => `${fmtInt(v)} bpm` },
  hrv_ms: { say: (up) => `Variabilité cardiaque plus ${up ? 'haute' : 'basse'}`, value: (v) => `${fmtInt(v)} ms` },
  hrv_sdnn_ms: { say: (up) => `Variabilité cardiaque plus ${up ? 'haute' : 'basse'}`, value: (v) => `${fmtInt(v)} ms` }, // Version iOS : app Santé (correctif 64)
  weather_sunshine_h: { say: quantity('de soleil', 'de soleil'), value: (v) => `${fmtInt(v)} h` },
  weather_temp_max_c: { say: (up) => `Plus ${up ? 'chaud' : 'frais'}`, value: (v) => `${fmtInt(v)} °C` },
  weather_pressure_change_hpa: { say: (up) => `Pression plus ${up ? 'changeante' : 'stable'}`, value: (v) => `${fmtInt(v)} hPa` },
}
for (const [g, word] of Object.entries(FODMAP_WORD)) {
  // Un nombre de repas n'a de sens que sur le jour même et la veille (au-delà, une moyenne par jour) ; jamais « 0 repas »
  PHRASES[`fodmap_${g}`] = {
    say: quantity(`de repas riches en ${word}`, `de repas riches en ${word}`),
    value: (v, horizon) => (horizon === 'short' && Math.round(v) >= 1 ? `${fmtInt(v)} repas` : ''),
  }
}

/**
 * Ce qui s'est passé, dit avec la valeur du facteur sur sa fenêtre (« Nuits plus courtes que d'habitude (6 h 21) »,
 * « Plus d'alcool que d'habitude (1 verre) ») ; l'horizon moyen ou long le précise. Facteur inconnu : son libellé.
 * @param {{ key: string, label: string, horizon?: string, value?: number, usual?: number }} c  une contribution du jour
 */
export function contributionText(c) {
  // Habitude (oui ou non) : part des jours « oui » sur la fenêtre, dite sans chiffre
  if (c?.key?.startsWith('habit_') && isNum(c.value) && isNum(c.usual) && c.value !== c.usual) {
    return `« ${c.label} » ${c.value > c.usual ? 'plus' : 'moins'} souvent ${HABIT}${WHEN[c.horizon] ?? ''}`
  }
  const p = PHRASES[c?.key]
  if (!p || !isNum(c.value) || !isNum(c.usual) || c.value === c.usual) return c?.label ?? ''
  const up = c.value > c.usual
  // T4-suite : la nuit même, au singulier, si elle va dans le même sens que la fenêtre (jour même et veille).
  if (c.key === 'sleepMinutes' && c.horizon === 'short' && isNum(c.dayValue) && c.dayValue > 0 && (c.dayValue > c.usual) === up) {
    return `Nuit plus ${up ? 'longue' : 'courte'} ${HABIT} (${formatDuration(c.dayValue)})`
  }
  const shown = p.value(Math.max(0, c.value), c.horizon)
  // POLISH-SIM-143 : le jour même inconnu (aucun repas noté), seule la veille a compté : on le dit.
  if (c.eveOnly && c.horizon === 'short') {
    const what = c.key === 'sleepMinutes' ? `nuit plus ${up ? 'longue' : 'courte'}` : p.say(up).replace(/^./, (x) => x.toLowerCase())
    return `La veille, ${what} ${HABIT}${shown ? ` (${shown})` : ''}`
  }
  return `${p.say(up)} ${HABIT}${WHEN[c.horizon] ?? ''}${shown ? ` (${shown})` : ''}`
}

/** Points sur 5 avec leur signe et l'unité : « −0,29 pt ». */
export function formatPoints(v) {
  const n = Math.abs(v).toLocaleString(appLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return `${v > 0 ? '+' : '−'}${n} pt`
}

/** POLISH-SIM-71 : en dessous, un effet ne se montre pas (« −0,02 pt » sur une note sur 5 ne dit rien). */
export const MIN_SHOWN_POINTS = 0.05
/** Note sur 5 à partir de laquelle un jour est dit « bas » : un demi-point sous le milieu de l'échelle. */
export const LOW_DAY = 2.5

/**
 * Ce que « Ce qui a pu peser ce jour-là » montre : les effets d'au moins 0,05 pt, et la phrase à dire quand il n'y en
 * a aucun, ou quand la note du jour est basse sans qu'aucun effet affiché ne la tire vers le bas.
 * @param {object[] | null} contributions  contributions du jour (dayContributions)
 * @param {number | null} value            note du jour sur 5
 * @returns {{ items: object[], note: 'none' | 'unexplained' | null } | null} null : rien à afficher
 */
export function weighView(contributions, value = null) {
  if (!contributions?.length) return null
  const items = contributions.filter((c) => Math.abs(c.points) >= MIN_SHOWN_POINTS)
  if (!items.length) return { items, note: 'none' }
  const low = isNum(value) && value <= LOW_DAY
  return { items, note: low && !items.some((c) => c.points < 0) ? 'unexplained' : null }
}

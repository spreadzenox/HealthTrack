/**
 * Essais d'Agir (ORG-8, revue design du 07/11, maquette validée) : vérifier une piste d'Analyses par soi-même.
 * Fonction pure, sans React ni stockage.
 * - 10 jours tirés au sort, 5 « avec » et 5 « sans » (tirage équilibré : le hasard, pas l'envie du jour, décide).
 *   REFONTE-6c-2 (brief § 4 et § 5, « défi doux ») : 5 jours avec au lieu de 7, le tirage d'ORG-8 gardé ; un essai
 *   déjà commencé garde son calendrier de 14 jours ;
 * - la tenue de la consigne vient des données (montre, téléphone) ; la question n'est posée que si elles manquent ;
 * - « Résultat en cours » : le résultat du lendemain des jours avec / sans, leurs moyennes et l'écart, avec une
 *   fourchette dès 3 lendemains de chaque sorte ;
 * - à la fin, un bilan en mots (grille de `specs/comprendre.SPEC.md` § 7, sur la fourchette au lieu de minutes) :
 *   « Plutôt oui » si la fourchette exclut zéro dans le sens attendu, « Plutôt non » dans l'autre sens, « Pas de
 *   différence nette » sinon, « Trop peu de jours pour conclure » sous 3 lendemains d'une sorte ; sous 10 jours avec,
 *   toujours « À confirmer sur plus de jours » ;
 * - une habitude gardée : les 14 dernières pastilles de tenue ; « Vous vous éloignez de cette habitude » quand 9 jours
 *   sur 14 ne sont pas tenus, au plus une fois par mois et par habitude, effacé dès qu'elle reprend.
 * Des liens vérifiés chez vous, jamais une cause générale ni un traitement.
 */
import { formatDuration } from '../utils/format'
import { appLocale } from '../i18n/locale.js'
import { AUTO_LATE_SCREEN_MIN } from './behaviorTags'
import { LATE_END_H } from './phoneUsage'
import { proposedPistes } from './resultsView'
import { DEVIATION_WINDOW_DAYS, DEVIATION_MIN_PAST_DAYS, CUMULATIVE_FROM_HOUR } from './dayDeviations'

export const TRIAL_TYPE = 'trial'
export const TRIAL_SOURCE = 'app_trial'
export const TRIAL_DAYS = 10
/** Jours « avec » suivis d'un résultat en dessous desquels un bilan reste « à confirmer ». */
export const CONFIRM_BELOW = 10
/** Lendemains de chaque sorte avant de dessiner l'écart et sa fourchette. */
export const RESULT_MIN_EACH = 3
/** POLISH-SIM-176 : jusqu’à combien de jours en arrière « c’était tenu ? » se demande quand la mesure manque. */
export const ASK_BACK_DAYS = 3
/** Habitude : jours non tenus sur les 14 derniers avant de le dire. */
export const DRIFT_DAYS = 9
export const DRIFT_WINDOW = 14
const NUDGE_EVERY_DAYS = 30
const DAY_MS = 86_400_000

const isNum = (v) => typeof v === 'number' && Number.isFinite(v)
const n0 = (v) => Math.round(v).toLocaleString(appLocale())

/**
 * Facteurs mesurés par l'app (le reste se demande) : champ du résumé du jour et façon de l'écrire. `round` : la cible
 * s'arrondit (8 700 pas plutôt que 8 683, POLISH-SIM-150) ; l'écart au calcul reste petit devant le changement visé.
 */
const MEASURED = {
  sleepMinutes: { field: 'sleepMinutes', fmt: (v) => formatDuration(v), missing: 'Nous n’avons pas reçu vos données de sommeil pour hier soir.', missingOld: 'Nous n’avons pas reçu vos données de sommeil pour cette nuit-là.', more: 'Dormir au moins', less: 'Dormir moins de', round: 5 },
  steps: { field: 'steps', fmt: (v) => `${n0(v)} pas`, missing: 'Nous n’avons pas reçu vos pas d’hier.', missingOld: 'Nous n’avons pas reçu vos pas de ce jour-là.', more: 'Faire au moins', less: 'Faire moins de', round: 100, cumulative: true },
  screen_minutes: { field: 'screenMinutes', fmt: (v) => formatDuration(v), missing: 'Nous n’avons pas reçu votre temps d’écran d’hier.', missingOld: 'Nous n’avons pas reçu votre temps d’écran de ce jour-là.', more: 'Au moins', less: 'Moins de', suffix: ' d’écran', round: 5, cumulative: true },
  // REFONTE-6c-7 (SPEC comprendre § 6.5 et § 7) : « Pas d'écran après 22 h ». Un soir se juge sur la mesure « écran
  // tard » de l'app (au moins AUTO_LATE_SCREEN_MIN minutes entre 22 h et 4 h), la même que les points ambre du détail
  // Sommeil et les pistes : un même objet, une seule mesure. Elle est rangée au jour du réveil (`nextDay`).
  screen_late_minutes: { field: 'lateScreenMinutes', nextDay: true, fixed: AUTO_LATE_SCREEN_MIN, text: { less: 'Pas d’écran après 22 h', more: 'Écran après 22 h permis' }, missing: 'Nous n’avons pas reçu votre temps d’écran d’hier soir.', missingOld: 'Nous n’avons pas reçu votre temps d’écran de ce soir-là.' },
}

/** REFONTE-4b-3 : facteur « habitude » (habit_<id> d'Analyses), lu dans les réponses oui / non de Ma journée. */
const HABIT_PREFIX = 'habit_'
const habitIdOf = (key) => (typeof key === 'string' && key.startsWith(HABIT_PREFIX) ? key.slice(HABIT_PREFIX.length) : null)
// « de méditation », « d’étirements »
const ofWord = (what) => (/^[aeéèêiîoôuh]/.test(what) ? `d’${what}` : `de ${what}`)

export function keyOfDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const addDays = (key, n) => {
  const d = new Date(`${key}T12:00:00`)
  d.setDate(d.getDate() + n)
  return keyOfDate(d)
}

/**
 * POLISH-SIM-182 : l'habitude d'où part la cible d'un essai, la même que « d'habitude » sur l'Accueil
 * (services/dayDeviations.js) : médiane des 14 jours passés, aujourd'hui exclu, dès 7 jours de mesure. null pour un
 * facteur non mesuré, à seuil fixe, ou sans assez de jours (la cible part alors du centre de l'analyse).
 * @param {string} key  facteur du contrat d'Analyses
 * @param {Map<string, object>} summaries  résumés par jour (clé AAAA-MM-JJ)
 */
export function usualOf(key, summaries, now = new Date()) {
  const m = MEASURED[key]
  if (!m || m.fixed != null || !(summaries instanceof Map)) return null
  const today = keyOfDate(now)
  const from = addDays(today, -DEVIATION_WINDOW_DAYS)
  const values = [...summaries].filter(([k]) => k >= from && k < today).map(([, d]) => d?.[m.field]).filter(isNum).sort((a, b) => a - b)
  if (values.length < DEVIATION_MIN_PAST_DAYS) return null
  const mid = Math.floor(values.length / 2)
  const med = values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2
  return med > 0 ? med : null
}

/**
 * Nouvel essai à partir d'une piste (facteur du contrat d'Analyses). `rng` : tirage (Math.random par défaut).
 * Sens « avec » : celui qui va avec un meilleur résultat d'après la piste (effet > 0 → plus du facteur).
 * `usual` (POLISH-SIM-182) : l'habitude affichée ailleurs (usualOf) ; la cible en part, sinon du centre de l'analyse.
 */
export function createTrial(factor, { now = new Date(), rng = Math.random, usual = null } = {}) {
  const start = keyOfDate(now)
  const flags = [...Array(TRIAL_DAYS / 2).fill(true), ...Array(TRIAL_DAYS / 2).fill(false)]
  for (let i = flags.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    ;[flags[i], flags[j]] = [flags[j], flags[i]]
  }
  const direction = factor.effect >= 0 ? 'more' : 'less'
  const m = MEASURED[factor.key]
  const change = Math.abs(factor.usualChange?.amount ?? 0)
  if (m?.fixed != null) return { ...base(factor, direction, change, flags, start, now), threshold: m.fixed }
  const from = isNum(usual) ? usual : factor.center
  const threshold = m && isNum(from) ? (direction === 'more' ? from + change : from - change) : null
  return {
    ...base(factor, direction, change, flags, start, now),
    threshold: isNum(threshold) ? Math.max(0, Math.round(threshold / (m.round ?? 1)) * (m.round ?? 1)) : null,
  }
}

function base(factor, direction, change, flags, start, now) {
  return {
    factor: { key: factor.key, label: factor.label, theme: factor.theme, outcome: factor.outcome, effect: factor.effect, center: factor.center ?? null, change },
    direction,
    threshold: null,
    schedule: flags.map((w, i) => ({ date: addDays(start, i), with: w })),
    answers: {},
    startedAt: now.toISOString(),
    endedAt: null,
    kept: false,
    removedAt: null,
    nudgedAt: null,
  }
}

/**
 * REFONTE-6c-7 (SPEC § 7 : la lanterne s'allume « le lendemain matin, à l'ouverture, quand le temps d'écran
 * confirme ») : la journée en cours n'est pas encore une entrée `phone_usage` (seules les journées terminées le
 * deviennent), mais son écran tard, celui de la veille au soir, est complet dès LATE_END_H heures. Rend une copie.
 * @param {Map<string, object>} summaries
 * @param {{ date: string, lateScreenMinutes: number } | null} today  `today` des réglages du temps d'écran
 */
export function withTodayLateScreen(summaries, today, now = new Date()) {
  const out = new Map(summaries)
  if (!today || today.date !== keyOfDate(now) || now.getHours() < LATE_END_H || !isNum(today.lateScreenMinutes)) return out
  const cur = out.get(today.date)
  if (isNum(cur?.lateScreenMinutes)) return out
  out.set(today.date, { ...cur, lateScreenMinutes: today.lateScreenMinutes })
  return out
}

/** La consigne d'un jour « avec » (« Dormir au moins 7 h 40 ») ; « sans » : comme d'habitude. */
export function instruction(trial, withDay = true) {
  if (!withDay) return 'Comme d’habitude'
  const m = MEASURED[trial.factor.key]
  if (m?.text) return m.text[trial.direction]
  if (m && isNum(trial.threshold)) return `${trial.direction === 'more' ? m.more : m.less} ${m.fmt(trial.threshold)}${m.suffix ?? ''}`
  const what = trial.factor.label.toLowerCase()
  // Une habitude se fait ou non : « Méditation », « Pas d’étirements »
  if (habitIdOf(trial.factor.key)) return trial.direction === 'more' ? trial.factor.label : `Pas ${ofWord(what)}`
  // « d’alcool », « d’activité » ; « de sucres »
  const of = ofWord(what)
  return trial.direction === 'more' ? `Un peu plus ${of} que d’habitude` : `Un peu moins ${of} que d’habitude`
}

const pts = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toLocaleString(appLocale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`
const OUTCOME_WORDS = { wellbeing: 'de bien-être', digestion: 'de confort digestif' }

/**
 * REFONTE-6c-9 : le résultat que suit un essai. « sleep » (la piste « Pas d'écran après 22 h » proposée par le détail
 * Sommeil, SPEC comprendre § 6.5 : « Ensuite, on regarde si votre sommeil change. ») ; un essai sans objectif noté
 * compte pour le bien-être.
 */
export function trialOutcome(trial) {
  const o = trial?.factor?.outcome
  return o === 'digestion' || o === 'sleep' ? o : 'wellbeing'
}

/**
 * REFONTE-6c-9 : la série du sommeil d'un essai, nuit par nuit (minutes, rangées au jour du réveil comme l'écran tard).
 * Seules les nuits mesurées comptent : celles que le téléphone déduit de l'écran feraient de la consigne son propre
 * résultat (règle 5).
 * @param {Map<string, object>} summaries
 */
export function sleepOutcome(summaries) {
  const out = new Map()
  for (const [dk, s] of summaries ?? []) if (isNum(s?.sleepMinutes) && s.sleepMinutes > 0 && !s.sleepEstimated) out.set(dk, s.sleepMinutes)
  return out
}

/** REFONTE-6c-9 : écart (minutes de sommeil en moins après les soirs d'écran tard) à partir duquel la piste se propose. */
export const SLEEP_PISTE_MIN = 10

/**
 * REFONTE-6c-9 (SPEC comprendre § 6.5, carte « Piste à tester ») : « Pas d'écran après 22 h », proposée par le détail
 * Sommeil quand les nuits qui suivent un soir d'écran tard sont plus courtes d'au moins SLEEP_PISTE_MIN minutes (le
 * même seuil que la phrase « vous dormez … de moins » ; en dessous, elle dit « à peu près autant » et rien n'est
 * proposé). Un essai tiré au sort vérifie ensuite ce que la description de 14 nuits ne prouve pas.
 * @param {{ diff: number } | null} evenings  `familyBars(...).sleep.evenings`
 */
export function sleepScreenPiste(evenings) {
  if (!evenings || !isNum(evenings.diff) || evenings.diff > -SLEEP_PISTE_MIN) return null
  return { key: 'screen_late_minutes', label: 'Écran après 22 h', theme: 'sleep', outcome: 'sleep', effect: -1, center: null }
}

/**
 * Carte « Proposés par vos analyses » (maquette Agir validée, POLISH-AGIR-PROPOSE) : la consigne des jours « avec »
 * de l'essai qui démarrera (« Dormir au moins 7 h 30 ») et l'effet chiffré de la piste.
 */
export function proposal(factor, outcome = factor.outcome, { usual = null } = {}) {
  const draft = createTrial({ ...factor, outcome }, { rng: () => 0, usual })
  const what = factor.usualChange?.text
  const effect = isNum(factor.effect) && what ? ` : ${pts(factor.effect)} point ${OUTCOME_WORDS[outcome] ?? 'de bien-être'} pour ${what}` : ''
  return {
    title: instruction(draft, true),
    detail: `Lien repéré${effect}. ${TRIAL_DAYS / 2} jours avec, ${TRIAL_DAYS / 2} jours sans, tirés au sort.`,
  }
}

/** Tenu d'après les données (true / false), ou null si la mesure manque. */
function heldFromData(trial, day, summaries) {
  const habit = habitIdOf(trial.factor.key)
  if (habit) {
    const done = summaries.get(day.date)?.habits?.[habit]
    if (typeof done !== 'boolean') return null
    const did = trial.direction === 'more' ? done : !done
    return day.with ? did : !did
  }
  const m = MEASURED[trial.factor.key]
  if (!m || !isNum(trial.threshold)) return null
  const v = summaries.get(m.nextDay ? addDays(day.date, 1) : day.date)?.[m.field]
  if (!isNum(v)) return null
  const above = trial.direction === 'more' ? v >= trial.threshold : v < trial.threshold
  return day.with ? above : !above
}

function meanSd(xs) {
  const n = xs.length
  const m = xs.reduce((s, x) => s + x, 0) / n
  const v = n > 1 ? xs.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1) : 0
  return { n, m, v }
}

/**
 * État d'un essai.
 * @param {object} trial      payload
 * @param {{ summaries: Map<string, object>, outcome: Map<string, number>, now?: Date }} data
 *   `outcome` : le résultat suivi (bien-être 0 à 5, confort digestif 1 à 5 ou sommeil en minutes) par jour.
 */
export function trialStatus(trial, { summaries = new Map(), outcome = new Map(), now = new Date() } = {}) {
  const today = keyOfDate(now)
  const calendar = trial.schedule.map((d) => {
    const fromData = d.date < today ? heldFromData(trial, d, summaries) : null
    const answer = trial.answers?.[d.date]
    return { ...d, future: d.date > today, today: d.date === today, held: fromData ?? (typeof answer === 'boolean' ? answer : null), fromData: fromData !== null }
  })
  const todayDay = calendar.find((d) => d.today) ?? null
  // POLISH-SIM-176 : sans mesure ni réponse, la veille d'abord, puis avant-hier et le jour d'avant, un à la fois ; plus
  // loin, le jour reste inconnu (on ne se souvient plus)
  let ask = null
  for (let back = 1; back <= ASK_BACK_DAYS && !ask; back += 1) {
    const date = addDays(today, -back)
    const day = calendar.find((d) => d.date === date)
    if (!day || day.held !== null) continue
    const m = MEASURED[trial.factor.key]
    const when = back === 1 ? 'hier' : back === 2 ? 'avant-hier' : new Date(`${date}T12:00:00`).toLocaleDateString(appLocale(), { weekday: 'long' })
    const what = instruction(trial, day.with)
    ask = {
      date,
      when,
      missing: (back === 1 ? m?.missing : m?.missingOld) ?? null,
      question: `${when.charAt(0).toUpperCase()}${when.slice(1)}, ${what.charAt(0).toLowerCase()}${what.slice(1)} : c’était tenu ?`,
    }
  }
  // POLISH-ESSAI-SANS : le lendemain de chaque jour passé, selon le calendrier tiré au sort, tenu ou non. C'est le
  // tirage qui protège des facteurs cachés ; ne garder que les jours tenus le défaisait (banc journal/methode/ESSAI-SANS.md).
  const pick = (w) => calendar.filter((d) => d.with === w && d.date < today).map((d) => outcome.get(addDays(d.date, 1))).filter(isNum)
  const withV = pick(true)
  const withoutV = pick(false)
  let result = { with: withV, without: withoutV, meanWith: null, meanWithout: null, diff: null, low: null, high: null }
  if (withV.length) result.meanWith = meanSd(withV).m
  if (withoutV.length) result.meanWithout = meanSd(withoutV).m
  if (withV.length >= RESULT_MIN_EACH && withoutV.length >= RESULT_MIN_EACH) {
    const a = meanSd(withV)
    const b = meanSd(withoutV)
    const diff = a.m - b.m
    const se = Math.sqrt(a.v / a.n + b.v / b.n)
    result = { ...result, diff, low: diff - 2 * se, high: diff + 2 * se }
  }
  const last = trial.schedule[trial.schedule.length - 1].date
  const done = Boolean(trial.endedAt) || today > addDays(last, 1)
  // Les jours « avec » vont avec un meilleur résultat d'après la piste : le sens attendu de l'écart est positif
  let bilan = null
  if (done) bilan = result.diff == null ? 'too_few' : result.low > 0 ? 'yes' : result.high < 0 ? 'no' : 'none'
  const confirm = done && bilan !== 'too_few' && withV.length < CONFIRM_BELOW
  const total = trial.schedule.length
  const dayIndex = Math.min(total, Math.max(1, calendar.findIndex((d) => d.today) + 1 || total))
  const withDays = calendar.filter((d) => d.with)
  return {
    calendar, todayDay, ask, result, done, bilan, confirm, dayIndex, total,
    goal: withDays.length,
    kept: withDays.filter((d) => d.held === true).length,
    missed: withDays.filter((d) => d.held === false).length,
  }
}

/**
 * LANT-1 : une lanterne par jour « avec », dans l'ordre du calendrier (5 pour un défi de 10 jours, 7 pour un ancien
 * essai de 14). Allumée quand le jour est tenu, éteinte quand il ne l'a pas été (rien ne repart à zéro), en attente
 * tant que le jour n'est pas passé ou que la tenue est inconnue. Les jours « sans » n'ont pas de lanterne.
 */
export function lanterns(status) {
  return status.calendar
    .filter((d) => d.with)
    .map((d) => ({ date: d.date, state: d.held === true ? 'lit' : d.held === false ? 'out' : 'pending' }))
}

/**
 * LANT-2 (specs/comprendre.SPEC.md § 6.5 et § 7) : Pilou sur la page du défi. Juste après « Commencer », un saut et la
 * promesse des lanternes ; en cours, il attend sans bulle (sauf le lendemain d'un jour avec manqué : LANT-2b) ; au bilan, deux signes de tête et un mot qui salue l'effort,
 * le même quel que soit le résultat (ni fête, ni tristesse).
 * @returns {{ expr: string, move: string, text: string | null }}
 */
export function pilouSays(status, { started = false } = {}) {
  if (status?.done) {
    const k = status.kept ?? 0
    const text = k > 1 ? `Bravo pour vos ${k} jours réussis.` : k === 1 ? 'Bravo pour votre jour réussi.' : 'Merci d’avoir essayé.'
    return { expr: 'content', move: 'nod', text }
  }
  if (started) return { expr: 'content', move: 'hop', text: 'C’est parti ! Chaque jour réussi allume une lanterne.' }
  // LANT-2b (SPEC § 6.5, « soir manqué ») : le lendemain d'un jour avec pas tenu, un haussement d'épaules souriant ;
  // la lanterne reste éteinte, rien ne repart à zéro
  const cal = status?.calendar ?? []
  const t = cal.findIndex((d) => d.today)
  const yday = t > 0 ? cal[t - 1] : null
  if (yday?.with && yday.held === false) return { expr: 'content', move: 'shrug', text: 'Pas grave : la prochaine lanterne vous attend.' }
  return { expr: 'tranquille', move: 'none', text: null }
}

/**
 * UPG-1 : l'essai en cours, pour la carte Agir de l'Accueil (Agir n'a plus d'onglet depuis la refonte). `rows` : les
 * entrées « trial » ; seule la date compte (la tenue n'y figure pas). Le plus avancé s'il y en a plusieurs ; null sinon.
 * `outcome` : ne garder que les essais de cet objectif (page « Votre bien-être » ou « Votre confort digestif »).
 */
/**
 * POLISH-SIM-182b : un jour « avec », où en est la mesure du jour (pas, écran) face à la consigne du titre :
 * « 169 pas jusqu’ici » avant 21 h (même mot que « Vos données du jour », POLISH-SIM-127c), « 8 350 pas » le soir.
 * null pour un facteur qui ne s'accumule pas dans la journée ou sans mesure reçue aujourd'hui.
 */
function todaySoFar(trial, summary, now) {
  const m = MEASURED[trial.factor?.key]
  const v = m?.cumulative ? summary?.[m.field] : null
  if (!isNum(v)) return null
  return `${m.fmt(v)}${m.suffix ?? ''}${now.getHours() < CUMULATIVE_FROM_HOUR ? ' jusqu’ici' : ''}`
}

/** `summary` : le résumé du jour que l'Accueil a déjà lu (aucune lecture de plus). */
export function homeTrial(rows, now = new Date(), { outcome = null, summary = null } = {}) {
  // POLISH-SIM-120 : sous un objectif, ses seuls essais (un essai sans objectif noté compte pour le bien-être)
  const ofOutcome = (e) => !outcome || (trialOutcome(e.payload) === 'digestion' ? 'digestion' : 'wellbeing') === outcome
  const live = (rows ?? [])
    .filter((e) => e?.type === TRIAL_TYPE && Array.isArray(e.payload?.schedule) && e.payload.schedule.length && !e.payload.removedAt && !e.payload.kept)
    .filter(ofOutcome)
    .map((e) => ({ e, s: trialStatus(e.payload, { now }) }))
    .filter(({ s }) => !s.done && s.todayDay)
    .sort((a, b) => b.s.dayIndex - a.s.dayIndex)
  if (!live.length) return null
  const { e, s } = live[0]
  const withToday = Boolean(s.todayDay.with)
  const head = live.length > 1 ? `${live.length} essais en cours` : 'Essai'
  const progress = withToday ? todaySoFar(e.payload, summary, now) : null
  return {
    to: live.length > 1 ? '/agir' : `/agir/essai/${e.id}`,
    title: instruction(e.payload, true),
    detail: `${head} · jour ${s.dayIndex} sur ${s.total} · ${progress ? `jour avec : ${progress}` : `aujourd’hui, ${withToday ? 'jour avec' : 'jour sans'}`}`,
    withToday,
  }
}

/** Facteurs déjà occupés : un essai pas fini ou une habitude gardée (la page Agir ne les propose plus). */
export function busyTrialKeys(rows, now = new Date()) {
  return new Set((rows ?? [])
    .filter((e) => e?.type === TRIAL_TYPE && e.payload?.factor && !e.payload.removedAt)
    .filter((e) => e.payload.kept || !trialStatus(e.payload, { now }).done)
    .map((e) => e.payload.factor.key))
}

/**
 * POLISH-SIM-167 : sous-titre de la carte Agir de l'Accueil sans essai en cours. Il dit ce que la page Agir montrera
 * (brief § 4 : « Agir : 3 pistes à tester ») au lieu de promettre un essai quand il n'y a rien. POLISH-SIM-179 : les
 * pistes viennent de la même analyse que la page Agir (`results` : dernier résultat connu, aucun calcul de plus).
 */
export function homeActIdle(rows, results, now = new Date()) {
  const n = proposedPistes(results, busyTrialKeys(rows, now)).length
  if (n) return n === 1 ? '1 piste à tester' : `${n} pistes à tester`
  const anyTrial = (rows ?? []).some((e) => e?.type === TRIAL_TYPE && !e.payload?.removedAt)
  if (anyTrial) return 'Vérifier une piste par un essai'
  // POLISH-PISTES-RESUME : sans analyse connue (installation neuve, cache vidé), on n'affirme pas qu'il n'y a rien ;
  // POLISH-SIM-190 : ni un essai que la page Agir (« Rien en cours ») ne propose pas. POLISH-SIM-230 : ni « Pas encore
  // de piste » quand la page en propose une (Stressé J45) : la carte se tait (null) jusqu'à la première analyse.
  if (!results) return null
  // POLISH-SIM-230 : analyses calculées mais pas encore prêtes (page Agir : « Vos premières analyses dans N jours »)
  const compared = Object.values(results?.outcomes ?? {}).some((o) => o && o.status !== 'locked')
  return compared ? 'Aucune piste à tester pour l’instant' : 'Pas encore de piste à essayer'
}

/**
 * LANT-3 (DECOUPAGE-RITUEL-LANTERNES.md) : la lanterne de l'îlot s'allume le matin quand hier était un jour « avec »
 * tenu (d'après les données ou la réponse « c'était tenu ? »). `summaries` : résumés des jours que l'Accueil a déjà
 * lus (aucune lecture de plus). Retourne `{ date: hier, key: aujourd'hui }` (une fois par jour) ou null.
 */
export function morningLantern(rows, { summaries = new Map(), now = new Date() } = {}) {
  const yesterday = addDays(keyOfDate(now), -1)
  const held = (rows ?? [])
    .filter((e) => e?.type === TRIAL_TYPE && Array.isArray(e.payload?.schedule) && !e.payload.removedAt)
    .some((e) => trialStatus(e.payload, { summaries, now }).calendar.some((d) => d.date === yesterday && d.with && d.held === true))
  return held ? { date: yesterday, key: keyOfDate(now) } : null
}

const BILAN_TITLES = { yes: 'Plutôt oui', no: 'Plutôt non', none: 'Pas de différence nette', too_few: 'Trop peu de jours pour conclure' }

/** Le bilan d'un essai fini, en mots : un titre, et la réserve qui va avec (ou null). */
export function bilanWords(status) {
  if (!status?.bilan) return null
  // Lendemains des jours avec dont le résultat est mesuré (la bulle de Pilou, elle, compte les jours tenus)
  const n = status.result.with.length
  const note = status.bilan === 'too_few'
    ? 'Vous pouvez réessayer quand vous voulez.'
    : status.confirm ? `À confirmer sur plus de jours : ${n} lendemains mesurés, c’est encore peu.` : null
  return { title: BILAN_TITLES[status.bilan], note }
}

/** Habitude gardée : les 14 derniers jours (tenu / pas tenu / inconnu) et s'il faut dire qu'on s'en éloigne. */
export function habitStatus(trial, { summaries = new Map(), now = new Date() } = {}) {
  const today = keyOfDate(now)
  const days = []
  for (let i = DRIFT_WINDOW; i >= 1; i -= 1) {
    const date = addDays(today, -i)
    days.push({ date, held: heldFromData(trial, { date, with: true }, summaries) ?? (typeof trial.answers?.[date] === 'boolean' ? trial.answers[date] : null) })
  }
  const missed = days.filter((d) => d.held === false).length
  const recentNudge = trial.nudgedAt && now.getTime() - Date.parse(trial.nudgedAt) < NUDGE_EVERY_DAYS * DAY_MS
  const lastHeld = days[days.length - 1]?.held === true
  return { days, drifting: missed >= DRIFT_DAYS && !lastHeld && !recentNudge }
}

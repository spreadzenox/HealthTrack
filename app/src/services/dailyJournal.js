/**
 * Journal du tableau de bord : les entrées regroupées par jour, avec un résumé de la journée.
 *
 * Les mesures automatiques (FC toutes les heures, pas, calories, sommeil) sont résumées en une
 * ligne au lieu d'occuper une carte chacune ; les saisies et événements (repas, bien-être,
 * cigarettes, activités, pesées) restent listés un par un, pour pouvoir les relire ou les supprimer.
 */
import { localDateKey } from './analysisEngine'
import { isDaytimeHrv } from './hrv'
import { mealKcalExact } from './mealEditing'
import { getNutritionTable } from '../data/nutritionTable'
import { appLocale, localeDate } from '../i18n/locale.js'
import { activityTotal, addActivity, createActivityTotal } from './activityTotals'
import { joinSleepPhases, oneSleepSourcePerNight, sleepNightKey } from './sleepSources'
import { oneSourcePerWorkout } from './workoutSources'

/** Types uniquement résumés (jamais listés individuellement). */
export const JOURNAL_SUMMARY_TYPES = [
  'heart_rate', 'steps', 'calories', 'sleep',
  'respiratory_rate', 'body_temperature', 'blood_pressure', 'blood_glucose', 'weather',
  'phone_usage', 'phone_apps', 'watch_stress',
]

/** Phases qui ne comptent pas comme du sommeil. */
const NOT_ASLEEP = new Set(['awake', 'inBed', 'outOfBed'])

function isNum(v) {
  return typeof v === 'number' && Number.isFinite(v)
}

function emptyDay(dateKey) {
  return {
    dateKey,
    items: [],
    _sleep: 0,
    _inBed: 0,
    _sleepScore: null,
    _sleepHr: null,
    _activity: { steps: createActivityTotal(), calories: createActivityTotal() },
    _phases: [],
    _heartHours: new Map(),
    _nightOxygen: [],
    _reportedOxygen: [],
    _hr: [],
    _resting: [],
    _hrv: [],
    _hrvDay: [],
    _hrvSdnn: [], // iPhone : VFC de l'app Santé en SDNN, jamais mêlée à la RMSSD
    _spo2: [],
    _resp: [],
    _temp: [],
    _skinTemp: [],
    _stress: [],
    _bp: [],
    _glucose: [],
    _weight: [],
    _workouts: [],
    _wellbeing: [],
    _weather: null,
    _phone: null,
    _hasOwnData: false,
    cigarettes: 0,
    meals: 0,
    mealKcal: 0,
    mealKcalPending: false,
  }
}

function last(values) {
  return values.length ? values[values.length - 1] : null
}

/**
 * Total journalier (activityTotals.js) : par heure, la source qui compte le plus (montre et Health Connect
 * mesurent les mêmes pas) ; puis le plus grand entre ce total et les totaux « du jour » des sources.
 */
function dailyTotal(day, kind) {
  return activityTotal(day._activity[kind], kind)
}

function phoneSleep(day) {
  const mins = day._phone?.sleepEstimate?.minutes
  return isNum(mins) && mins > 0 ? mins : null
}

/** Séances du jour : nombre, durée totale si une durée est connue, type quand il n'y en a qu'une. */
function workoutSummary(list) {
  if (!list.length) return null
  const timed = list.filter((w) => w.minutes != null)
  return {
    count: list.length,
    minutes: timed.length ? Math.round(timed.reduce((a, w) => a + w.minutes, 0)) : null,
    type: list.length === 1 ? list[0].type : null,
  }
}

function average(values) {
  const count = values.reduce((total, point) => total + point.count, 0)
  return count ? values.reduce((total, point) => total + point.sum, 0) / count : null
}

function finalize(day) {
  const hr = day._hr
  const wb = day._wellbeing
  return {
    dateKey: day.dateKey,
    items: day.items.sort((a, b) => (b.at < a.at ? -1 : 1)),
    summary: {
      // « Au lit » seulement si la nuit n'a pas de phases (sinon il les chevauche)
      // À défaut de montre : nuit estimée par le téléphone (temps d'écran)
      sleepMinutes: day._sleep > 0 ? day._sleep : day._inBed > 0 ? day._inBed : phoneSleep(day),
      sleepPhases: day._phases,
      deepMinutes: day._phases.some((p) => p.state === 'deep')
        ? day._phases.reduce((sum, p) => sum + (p.state === 'deep' ? p.minutes : 0), 0) : null,
      meanHeartRate: average([...day._heartHours.values()]),
      heartHours: [...day._heartHours].map(([hour, p]) => ({ hour, value: p.sum / p.count })),
      nightOxygen: average(day._reportedOxygen.length ? day._reportedOxygen : day._nightOxygen),
      sleepEstimated: !(day._sleep > 0 || day._inBed > 0) && phoneSleep(day) != null,
      // Score de la nuit (0–100) et FC moyenne de la nuit, tels que la montre les calcule (MONTRE-SCORE)
      watchSleepScore: day._sleepScore != null ? Math.round(day._sleepScore) : null,
      sleepHr: day._sleepHr != null ? Math.round(day._sleepHr) : null,
      screenMinutes: isNum(day._phone?.screenMinutes) ? day._phone.screenMinutes : null,
      // Écran entre 22 h la veille et 4 h, rangé au jour du réveil comme la nuit (REFONTE-6c-5)
      lateScreenMinutes: isNum(day._phone?.lateScreenMinutes) ? day._phone.lateScreenMinutes : null,
      socialMinutes: day._apps ? (isNum(day._apps.minutes?.social) ? day._apps.minutes.social : 0) : null,
      steps: dailyTotal(day, 'steps'),
      burnedKcal: isNum(dailyTotal(day, 'calories')) ? Math.round(dailyTotal(day, 'calories')) : null,
      restingHr: last(day._resting),
      hrv: last(day._hrv),
      // VFC de journée (montre) : moyenne des mesures du jour, à part de la VFC de la nuit
      hrvDay: day._hrvDay.length ? Math.round(day._hrvDay.reduce((a, v) => a + v, 0) / day._hrvDay.length) : null,
      hrvDayCount: day._hrvDay.length,
      hrvSdnn: last(day._hrvSdnn),
      spo2: last(day._spo2),
      respiratoryRate: day._resp.length
        ? Math.round((day._resp.reduce((a, v) => a + v, 0) / day._resp.length) * 10) / 10
        : null,
      temperatureC: last(day._temp),
      // Température de la peau au poignet (montre) : moyenne du jour, jamais mêlée à une température corporelle
      skinTempC: day._skinTemp.length ? Math.round((day._skinTemp.reduce((a, v) => a + v, 0) / day._skinTemp.length) * 10) / 10 : null,
      skinTempCount: day._skinTemp.length,
      // Stress calculé par la montre (score 1–99) : moyenne du jour, jamais mêlé au « Stress » que vous déclarez
      watchStress: day._stress.length ? Math.round(day._stress.reduce((a, v) => a + v, 0) / day._stress.length) : null,
      watchStressCount: day._stress.length,
      bloodPressure: last(day._bp),
      weather: day._weather,
      glucoseMgDl: last(day._glucose),
      // Poids du jour (POLISH-SIM-47) : la dernière pesée, à la main ou par une balance
      weightKg: last(day._weight),
      workouts: workoutSummary(day._workouts),
      heartRate: hr.length ? { min: Math.min(...hr), max: Math.max(...hr), count: hr.length } : null,
      wellbeing: wb.length
        ? { average: Math.round((wb.reduce((s, v) => s + v, 0) / wb.length) * 10) / 10, count: wb.length }
        : null,
      cigarettes: day.cigarettes,
      meals: day.meals,
      mealKcal: Math.round(day.mealKcal),
      mealKcalPending: day.mealKcalPending,
    },
  }
}

/**
 * Une pesée Withings crée une entrée « poids » et une « composition corporelle » au même instant :
 * on n'en garde qu'une (la composition, avec le poids), pour ne pas afficher deux cartes.
 */
function mergeWeighIns(entries) {
  const key = (e) => `${e.source}|${e.at}`
  const weights = new Map(entries.filter((e) => e.type === 'weight').map((e) => [key(e), e]))
  const merged = new Set()
  const out = []
  for (const e of entries) {
    if (e.type === 'body_composition' && weights.has(key(e))) {
      merged.add(key(e))
      const valueKg = weights.get(key(e)).payload?.valueKg
      const hasKg = isNum(e.payload?.valueKg) || !isNum(valueKg)
      out.push(hasKg ? e : { ...e, payload: { ...e.payload, valueKg } })
    } else out.push(e)
  }
  return dropHealthConnectCopies(out.filter((e) => !(e.type === 'weight' && merged.has(key(e)))))
}

const WEIGH_IN_TYPES = new Set(['weight', 'body_composition'])
const SAME_WEIGH_IN_MS = 10 * 60 * 1000

/**
 * Withings (et d'autres balances) écrivent aussi leurs pesées dans Health Connect : la copie
 * relue par Health Connect, à quelques minutes d'une pesée importée directement, est écartée.
 */
function dropHealthConnectCopies(entries) {
  const direct = entries
    .filter((e) => WEIGH_IN_TYPES.has(e.type) && e.source !== 'health_connect')
    .map((e) => new Date(e.at).getTime())
  if (!direct.length) return entries
  return entries.filter((e) => {
    if (!WEIGH_IN_TYPES.has(e.type) || e.source !== 'health_connect') return true
    const t = new Date(e.at).getTime()
    return !direct.some((d) => Math.abs(d - t) <= SAME_WEIGH_IN_MS)
  })
}

/**
 * @param {Array} entries - entrées brutes (ordre indifférent)
 * @returns {Array<{dateKey: string, summary: object, items: Array}>} jours, le plus récent en premier
 */
export function buildDailyJournal(entries) {
  const days = new Map()
  const getDay = (key) => {
    if (!days.has(key)) days.set(key, emptyDay(key))
    return days.get(key)
  }
  // Ordre chronologique : « la dernière valeur » d'un jour est bien la plus récente.
  // Une nuit ou une séance vue par la montre et par Health Connect ne compte qu'une fois (sleepSources.js,
  // workoutSources.js).
  const sorted = mergeWeighIns(oneSourcePerWorkout(oneSleepSourcePerNight(joinSleepPhases((entries || []).filter((e) => e?.at))))).sort((a, b) => (a.at < b.at ? -1 : 1))

  // Les plages horodatées permettent de rattacher les relevés d’oxygène à la nuit du réveil.
  const intervals = sorted.filter((e) => e.type === 'sleep' && !e.payload?.nap && e.payload?.durationMinutes > 0)
    .map((e) => ({ start: Date.parse(e.at), end: Date.parse(e.payload.endDate) || Date.parse(e.at) + e.payload.durationMinutes * 60000,
      day: sleepNightKey(e) }))
  let interval = 0

  for (const e of sorted) {
    const p = e.payload || {}
    if (e.type === 'sleep') {
      if (p.nap) continue // sieste de la montre : pas dans la nuit (gardée dans l'historique et l'export)
      const day = getDay(sleepNightKey(e))
      day._hasOwnData = true
      if (isNum(p.durationMinutes) && p.durationMinutes > 0) {
        if (['deep', 'rem', 'light', 'awake'].includes(p.sleepState)) {
          day._phases.push({ state: p.sleepState, start: Date.parse(e.at), minutes: p.durationMinutes })
        }
        if (!NOT_ASLEEP.has(p.sleepState)) day._sleep += p.durationMinutes
        else if (p.sleepState === 'inBed') day._inBed += p.durationMinutes
      }
      // Résumé de la nuit calculé par la montre (I200) : répété sur chaque phase, on garde le premier
      if (day._sleepScore == null && isNum(p.sleepScore) && p.sleepScore > 0) day._sleepScore = p.sleepScore
      if (day._sleepHr == null && isNum(p.avgHeartRate) && p.avgHeartRate > 0) day._sleepHr = p.avgHeartRate
      continue
    }
    // Fuseau horaire du jour : sert seulement à déduire « Voyage », rien à afficher.
    if (e.type === 'context') continue
    // Rafales de la lecture du visage : entrées de l'humeur estimée, rien d'affiché avant la porte (I110 / I112).
    if (e.type === 'face_burst') continue
    const day = getDay(localDateKey(e.at))
    if (e.type === 'weather') {
      day._weather = p
      continue
    }
    if (e.type === 'phone_usage') {
      // Arrive tout seul chaque jour, comme la météo : ne fait pas apparaître une journée à lui seul.
      getDay(p.date || localDateKey(e.at))._phone = p
      continue
    }
    if (e.type === 'phone_apps') {
      // Temps par catégorie d'app (I116) : même règle que le temps d'écran.
      getDay(p.date || localDateKey(e.at))._apps = p
      continue
    }
    day._hasOwnData = true
    switch (e.type) {
      case 'steps':
      case 'calories': {
        addActivity(day._activity[e.type], e)
        break
      }
      case 'heart_rate': {
        const v = p.bpm ?? p.value
        if (!isNum(v) || v <= 0) break
        if (p.subtype === 'restingHeartRate') day._resting.push(v)
        else if (isDaytimeHrv(p)) day._hrvDay.push(v)
        else if (p.subtype === 'heartRateVariability') day._hrv.push(v)
        else if (p.subtype === 'heartRateVariabilitySdnn') day._hrvSdnn.push(v)
        else if (p.subtype === 'oxygenSaturation') {
          day._spo2.push(v)
          if (v > 100 || p.nap) break
          const percent = p.unit === 'percent' && v <= 1 ? v * 100 : v
          const at = Date.parse(e.at)
          while (interval < intervals.length && intervals[interval].end <= at) interval++
          const night = intervals[interval]
          if (p.during === 'sleep') day._reportedOxygen.push({ sum: percent, count: 1 })
          else if (night && night.start <= at) {
            const count = isNum(p.samples) && p.samples > 0 ? p.samples : 1
            getDay(night.day)._nightOxygen.push({ sum: percent * count, count })
          }
        } else {
          day._hr.push(v)
          if (p.subtype === 'heartRate' || !p.subtype) {
            const hour = new Date(e.at).getHours()
            const point = day._heartHours.get(hour) ?? { sum: 0, count: 0 }
            const count = isNum(p.samples) && p.samples > 0 ? p.samples : 1
            point.sum += v * count
            point.count += count
            day._heartHours.set(hour, point)
          }
        }
        break
      }
      case 'respiratory_rate':
        if (isNum(p.value) && p.value > 0) day._resp.push(p.value)
        break
      case 'body_temperature':
        if (isNum(p.valueC)) (p.subtype === 'skin' ? day._skinTemp : day._temp).push(p.valueC)
        break
      case 'watch_stress':
        if (isNum(p.value) && p.value > 0) day._stress.push(p.value)
        break
      case 'blood_pressure':
        if (isNum(p.systolic) && isNum(p.diastolic)) day._bp.push({ systolic: p.systolic, diastolic: p.diastolic })
        break
      case 'blood_glucose':
        if (isNum(p.mgDl)) day._glucose.push(p.mgDl)
        break
      case 'wellbeing':
        if (isNum(p.score)) day._wellbeing.push(p.score)
        day.items.push(e)
        break
      case 'cigarette':
        day.cigarettes += isNum(p.count) && p.count > 0 ? p.count : 1
        day.items.push(e)
        break
      case 'cycle':
        // Cycle (CYCLE-1b) : une ligne résumée sous le titre du jour, jamais une saisie brute
        break
      case 'food':
        day.meals += 1
        day.mealKcal += mealKcalExact(p.items)
        // Table Ciqual chargée à la demande : tant qu'elle manque, les kcal sont « en cours », pas absentes (POLISH-SIM-59)
        if (!getNutritionTable() && p.items?.length) day.mealKcalPending = true
        day.items.push(e)
        break
      case 'weight':
      case 'body_composition':
        if (isNum(p.valueKg) && p.valueKg > 0) day._weight.push(p.valueKg)
        day.items.push(e)
        break
      case 'activity':
        // Séance de sport (POLISH-SIM-58) : comptée dans le résumé du jour, et listée avec son détail
        if (p.workoutType || p.durationSeconds > 0) {
          day._workouts.push({ type: p.workoutType || null, minutes: p.durationSeconds > 0 ? p.durationSeconds / 60 : null })
        }
        day.items.push(e)
        break
      default:
        day.items.push(e)
    }
  }

  // La météo arrive toute seule : une journée sans aucune autre donnée n'est pas affichée.
  return [...days.values()]
    .filter((d) => d._hasOwnData)
    .sort((a, b) => (a.dateKey < b.dateKey ? 1 : -1))
    .map(finalize)
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/**
 * Titre d'un jour : « Aujourd’hui », « Hier » ou le jour de la semaine, + la date en clair.
 * @param {string} dateKey - AAAA-MM-JJ (heure locale)
 * @param {Date} [now]
 */
export function dayHeading(dateKey, now = new Date()) {
  const [y, m, d] = dateKey.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  let title
  if (dateKey === localDateKey(now.toISOString())) title = 'Aujourd’hui'
  else if (dateKey === localDateKey(yesterday.toISOString())) title = 'Hier'
  else title = capitalize(date.toLocaleDateString(appLocale(), { weekday: 'long' }))
  const opts = { day: 'numeric', month: 'long' }
  if (y !== now.getFullYear()) opts.year = 'numeric'
  return { title, date: localeDate(date, opts) }
}

/**
 * Repas regroupés par jour local (page Alimentation) : le plus récent en premier, repas du soir avant
 * celui du midi, avec le total de kcal estimé du jour.
 * @param {Array<{id, at, payload?: {items?: Array}}>} meals
 * @param {{maxDays?: number}} [opts]
 * @returns {Array<{dateKey: string, meals: Array, kcal: number}>}
 */
export function groupMealsByDay(meals, { maxDays = Infinity } = {}) {
  const days = new Map()
  for (const m of meals) {
    if (Number.isNaN(new Date(m.at).getTime())) continue
    const key = localDateKey(m.at)
    if (!days.has(key)) days.set(key, { dateKey: key, meals: [], kcal: 0 })
    const day = days.get(key)
    day.meals.push(m)
    day.kcal += mealKcalExact(m.payload?.items)
  }
  return [...days.values()]
    .sort((a, b) => (a.dateKey < b.dateKey ? 1 : -1))
    .slice(0, maxDays)
    .map((d) => ({ ...d, kcal: Math.round(d.kcal), meals: d.meals.sort((a, b) => new Date(b.at) - new Date(a.at)) }))
}

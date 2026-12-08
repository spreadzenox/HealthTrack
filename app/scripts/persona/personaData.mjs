// Données de démo d'une simulation de personas (décision C du 07/11, PERSONAS-1).
// Part des données de démo synthétiques (scripts/visual/demoData.mjs) et ne garde que ce qu'aurait vraiment
// la persona : selon son matériel (configuration tirée dans journal/PERSONAS.md) et son jour d'usage (1, 14, 45).

/** Ce que la personne saisit ou que le téléphone lit lui-même dans Halcya (rien d'importé). */
const APP_TYPES = new Set(['food', 'gut', 'stool', 'wellbeing', 'face_burst', 'cigarette', 'fodmap_challenge'])

/**
 * Contexte que l'app lit elle-même une fois la source activée (météo : position choisie ; temps d'écran : accès à
 * l'utilisation). Au jour 1 rien n'est activé : aucune tuile « Météo » ni « Écran » (POLISH-SIM-45, artefact du
 * 10/11). Ensuite, on suppose les deux activées à l'accueil (la météo reprend alors 92 jours, `persona-browse` coche
 * le réglage pour que Sources dise la même chose).
 */
export const CONTEXT_TYPES = new Set(['weather', 'phone_usage'])

/**
 * Matériel simplifié, d'après les colonnes « données reçues » de PERSONAS.md :
 * - phone : téléphone seul (pas et calories du téléphone ; ni cœur, ni poids ; sur iPhone, les horaires de coucher,
 *   PERSONAS-OUTIL-5 ; sur Android, aucune nuit) ;
 * - watch : Galaxy Watch par Health Connect (pas, sommeil, FC, SpO₂ ; ni VFC, ni FC au repos, ni température, ni
 *   respiration : Samsung ne les y écrit pas, PERSONAS.md config. 4 ; Garmin et Xiaomi ressemblent) ;
 * - watch-hrv : montre qui envoie aussi la VFC (Fitbit, Pixel Watch, Oura…) ;
 * - huawei : montre Huawei en direct (tout, dont VFC de jour, température, stress) ;
 * - full : montre + balance connectée (tout) ;
 * - apple-watch : Apple Watch (config. 3 : tout sauf la balance, VFC et SpO₂ comprises ; POLISH-SIM-79) ;
 * - phone-scale : téléphone + balance connectée (config. 5 : pas, calories, pesées).
 */
export const EQUIPMENT = ['phone', 'watch', 'watch-hrv', 'huawei', 'full', 'apple-watch', 'phone-scale']
const WITH_SCALE = new Set(['full', 'phone-scale'])

/** Ce qu'une balance connectée envoie : absent sans balance (POLISH-SIM-66 : « Pesée Withings » chez la Galaxy Watch). */
const SCALE_TYPES = new Set(['weight', 'body_composition'])

export function keepForEquipment(entry, equipment) {
  // POLISH-SIM-63 : le compteur de cigarettes est une option que personne n'active par défaut ; aucune persona ne fume.
  if (entry.type === 'cigarette') return false
  if (APP_TYPES.has(entry.type)) return true
  if (EQUIPMENT.includes(equipment) && SCALE_TYPES.has(entry.type)) return WITH_SCALE.has(equipment)
  const huawei = entry.source === 'huawei_watch'
  const hrv = entry.payload?.subtype === 'heartRateVariability'
  switch (equipment) {
    case 'phone':
      return entry.type === 'steps' || entry.type === 'calories'
    case 'watch':
      return !huawei && !hrv && entry.payload?.subtype !== 'restingHeartRate'
        && !['body_temperature', 'respiratory_rate'].includes(entry.type)
    case 'phone-scale':
      return entry.type === 'steps' || entry.type === 'calories'
    case 'watch-hrv':
    case 'apple-watch':
      return !huawei
    case 'huawei':
      return true
    case 'full':
      return true
    default:
      throw new Error(`Matériel inconnu : ${equipment} (attendu : ${EQUIPMENT.join(', ')})`)
  }
}

/** App qui écrit dans Health Connect selon le matériel (les données de démo disent « Gadgetbridge »). */
// `full` : la montre écrit au nom de son app, la balance au nom de « Withings » (`withSourceName`) ; avant
// PERSONAS-OUTIL-9, tout était au nom de Withings et l'Apple Watch de la config. 11 n'apparaissait nulle part.
const SOURCE_NAME = { phone: 'Samsung Health', watch: 'Samsung Health', 'watch-hrv': 'Fitbit', huawei: 'Samsung Health', full: 'Fitbit', 'apple-watch': 'Apple Watch', 'phone-scale': 'Samsung Health' }
/** iPhone (`--store=appstore`, PERSONAS-OUTIL-3) : ce que l'app Santé donne comme source (PERSONAS.md config. 2, 3, 9 à 11). */
const IOS_SOURCE_NAME = { ...SOURCE_NAME, phone: 'iPhone', watch: 'Apple Watch', huawei: 'iPhone', full: 'Apple Watch', 'phone-scale': 'iPhone' }
/** Magasin joué : `play` (Android, défaut) ou `appstore` (iPhone). */
export const STORES = ['play', 'appstore']
const defaultSource = (equipment, store) => (store === 'appstore' ? IOS_SOURCE_NAME : SOURCE_NAME)[equipment]

/**
 * PERSONAS-OUTIL-5 : iPhone seul (PERSONAS.md config. 2, « Sommeil : horaires de coucher de l'iPhone seulement »).
 * L'iPhone écrit dans Santé une plage « au lit » par nuit (HKCategoryValueSleepAnalysis.inBed, horaires de coucher),
 * sans phases ; l'app la compte à défaut de phases (`nightlySleep`, `dailyJournal`). Plage = la nuit de la démo,
 * couchée 15 min plus tôt et levée 10 min plus tard ; les nuits sans montre de la démo restent sans plage.
 */
const IPHONE_BEDTIME = new Set(['phone', 'phone-scale'])
const isDemoNight = (e) => e.type === 'sleep' && e.source === 'health_connect'

function bedtimeEntry(e) {
  const start = new Date(new Date(e.at).getTime() - 15 * 60000)
  const end = new Date(new Date(e.payload.endDate).getTime() + 10 * 60000)
  return {
    type: 'sleep',
    source: 'health_connect',
    at: start.toISOString(),
    payload: { durationMinutes: Math.round((end - start) / 60000), endDate: end.toISOString(), unit: 'minute', sleepState: 'inBed', connector: 'health_connect', sourceName: 'iPhone' },
  }
}

function withSourceName(entry, sourceName) {
  // PERSONAS-OUTIL-2 : la démo range les pesées sous la connexion Withings directe, absente de la variante play ;
  // une vraie balance les écrit dans Health Connect, au nom de son app (Sources la montre alors dans « Mes appareils »).
  if (SCALE_TYPES.has(entry.type) && entry.source === 'withings') {
    return { ...entry, source: 'health_connect', payload: { ...entry.payload, connector: 'health_connect', sourceName: 'Withings' } }
  }
  if (entry.source !== 'health_connect' || !entry.payload?.sourceName) return entry
  return { ...entry, payload: { ...entry.payload, sourceName } }
}

/** SpO₂ de la nuit (POLISH-SIM-35) : ✓ pour la Galaxy Watch (config. 4) et le « tout mesurer », ≈ Huawei en direct ;
 * ✗ Fitbit / Pixel Watch (config. 13), rien pour le téléphone seul. Valeurs fixées par le rang de la nuit. */
const SPO2_VALUES = [96, 97, 95, 97, 98, 96, 94]

/** Apps qui mesurent l'oxygène du sang sans l'écrire dans Health Connect (PERSONAS.md config. 6 ; PERSONAS-OUTIL-10). */
const NO_SPO2_SOURCES = new Set(['Mi Fitness'])

function spo2Entries({ from, now, equipment, sourceName }) {
  if (!['watch', 'full', 'huawei', 'apple-watch'].includes(equipment)) return []
  if (equipment !== 'huawei' && NO_SPO2_SOURCES.has(sourceName)) return []
  const huawei = equipment === 'huawei'
  const out = []
  for (let n = 0; ; n++) {
    const d = new Date(now); d.setDate(d.getDate() - n); d.setHours(4, 12, 0, 0)
    if (d < from) break
    if (d > now) continue
    const value = SPO2_VALUES[n % SPO2_VALUES.length]
    out.push(huawei
      ? { type: 'heart_rate', source: 'huawei_watch', at: d.toISOString(), payload: { value, unit: '%', subtype: 'oxygenSaturation', during: 'sleep', samples: 1, connector: 'huawei_watch', sourceName: 'Montre Huawei' } }
      : { type: 'heart_rate', source: 'health_connect', at: d.toISOString(), payload: { value, unit: 'percent', subtype: 'oxygenSaturation', connector: 'health_connect', sourceName } })
  }
  return out
}

/**
 * Profil de saisie (POLISH-SIM-9, 09/11) : `full` = la personne note repas, ventre et bien-être comme dans la démo ;
 * `few` = persona pressée (« ne notera presque rien ») : aucun repas, ventre, selles ni cigarette, une note de
 * bien-être un jour sur trois ; ce que le téléphone lit seul (visage) et les imports restent.
 */
export const NOTES = ['full', 'few']
const LOGGED = new Set(['food', 'gut', 'stool', 'cigarette', 'fodmap_challenge'])

function keepForNotes(entry, notes) {
  if (notes === 'full') return true
  if (LOGGED.has(entry.type)) return false
  if (entry.type !== 'wellbeing') return true
  const d = new Date(entry.at)
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) % 3 === 0
}

/**
 * `sourceName` (facultatif, `--source=`) : l'app qui écrit dans Health Connect sur le téléphone tiré (Pixel → « Google Fit »,
 * Amazfit → « Zepp », Xiaomi → « Mi Fitness »), sinon celle de `SOURCE_NAME` (POLISH-SIM-35), ou de `IOS_SOURCE_NAME` pour
 * `store: 'appstore'` (iPhone : « iPhone », « Apple Watch », jamais Samsung Health ; PERSONAS-OUTIL-3).
 *
 * Jour d'usage : jour 1 = installation du jour (aucune saisie dans l'app, l'onboarding n'est pas fait ; une montre
 * apporte ses 30 derniers jours importés) ; jour N = N jours de données (aujourd'hui compris).
 */
/** Lecture du visage : `on` (défaut) ou `off` pour une persona qui n'a jamais activé la caméra (POLISH-SIM-65). */
export const FACE = ['on', 'off']

/**
 * Arrive par Health Connect (ou Santé) : tout ce qui n'est ni saisi dans l'app, ni lu par l'app elle-même (météo,
 * écran), ni reçu de la montre Huawei en direct (Bluetooth). Les pesées de la démo (`withings`) y passent aussi en
 * variante play (`withSourceName`).
 */
const viaHealthStore = (e) => !APP_TYPES.has(e.type) && !CONTEXT_TYPES.has(e.type) && e.source !== 'huawei_watch'

/**
 * `health: 'none'` (`--health=none`, PERSONAS-OUTIL-9) : téléphone sans Health Connect (ni Santé). Avant, l'accueil
 * disait « pas sur ce téléphone » mais les mesures « Samsung Health » étaient injectées quand même.
 */
export function personaEntries(entries, { day, equipment, notes = 'full', goals = [], sourceName: chosen, face = 'on', store = 'play', health = 'on', now = new Date() }) {
  if (!STORES.includes(store)) throw new Error(`Magasin inconnu : ${store} (attendu : ${STORES.join(', ')})`)
  if (!HEALTH.includes(health)) throw new Error(`Health Connect inconnu : ${health} (attendu : ${HEALTH.join(', ')})`)
  const sourceName = chosen || defaultSource(equipment, store)
  if (!NOTES.includes(notes)) throw new Error(`Profil de saisie inconnu : ${notes} (attendu : ${NOTES.join(', ')})`)
  if (!FACE.includes(face)) throw new Error(`Lecture du visage inconnue : ${face} (attendu : ${FACE.join(', ')})`)
  const start = (n) => { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (n - 1)); return d }
  const from = day <= 1 ? start(30) : start(day)
  const bedtime = store === 'appstore' && IPHONE_BEDTIME.has(equipment)
  return entries.filter((e) => {
    const at = new Date(e.at)
    if (at < from || at > now) return false
    if (day <= 1 && (APP_TYPES.has(e.type) || CONTEXT_TYPES.has(e.type))) return false
    if (face === 'off' && e.type === 'face_burst') return false
    if (health === 'none' && viaHealthStore(e)) return false
    return (keepForEquipment(e, equipment) || (bedtime && isDemoNight(e))) && keepForNotes(e, notes)
  }).map((e) => (bedtime && isDemoNight(e) ? bedtimeEntry(e) : withSourceName(e, sourceName)))
    .concat(health === 'none' ? [] : spo2Entries({ from, now, equipment, sourceName }))
    .concat(day > 1 && goals.includes('cycle') ? cycleEntries({ from, now }) : [])
    .concat(day > 1 && notes === 'full' && goals.includes('gut') ? gutEntries(entries, { from, now }) : [])
}

const GUT_LEVELS = ['calm', 'calm', 'calm', 'discomfort', 'calm', 'discomfort', 'pain']
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

/**
 * POLISH-SIM-32 : la démo n'a des notes digestives que sur ses 10 derniers jours ; une persona « ventre » qui note
 * tout en a une chaque soir (21 h) sur toute la période, les jours déjà notés par la démo gardés tels quels.
 * Niveaux synthétiques, fixés par le rang du jour (aucun hasard : mêmes données d'un passage à l'autre).
 */
function gutEntries(entries, { from, now }) {
  const noted = new Set(entries.filter((e) => e.type === 'gut').map((e) => dayKey(new Date(e.at))))
  const out = []
  for (let n = 0; ; n++) {
    const d = new Date(now); d.setDate(d.getDate() - n); d.setHours(21, 5, 0, 0)
    if (d < from) break
    if (d > now || noted.has(dayKey(d))) continue
    out.push({ type: 'gut', source: 'app_gut', at: d.toISOString(), payload: { level: GUT_LEVELS[n % GUT_LEVELS.length] } })
  }
  return out
}

const CYCLE_SYMPTOMS = [['cramps', 'pelvic_pain', 'fatigue'], ['cramps', 'bloating'], ['bloating'], [], []]
const CYCLE_FLOWS = ['medium', 'heavy', 'medium', 'light', 'light']

/**
 * Règles notées à la main (objectif « Mon cycle », CYCLE-2) : 5 jours tous les 28 jours, les dernières il y a 3 jours
 * (le jour 1 tombe donc le 4e jour avant aujourd'hui), avec crampes, douleur et ballonnements les premiers jours.
 * Synthétique : même format que la saisie de l'app (`src/services/cycle.js`), midi heure locale.
 */
function cycleEntries({ from, now }) {
  const out = []
  const noon = (n, minute = 0) => { const d = new Date(now); d.setDate(d.getDate() - n); d.setHours(12, minute, 0, 0); return d }
  for (let first = 7; noon(first) >= from; first += 28) {
    for (let k = 0; k < 5; k++) {
      const n = first - k
      if (n < 0 || noon(n) < from) continue
      out.push({ type: 'cycle', source: 'app_cycle', at: noon(n).toISOString(), payload: { subtype: 'period', flow: CYCLE_FLOWS[k] } })
      CYCLE_SYMPTOMS[k].forEach((symptom, i) => out.push({ type: 'cycle', source: 'app_cycle', at: noon(n, 1 + i).toISOString(), payload: { subtype: 'symptom', symptom } }))
    }
  }
  return out.filter((e) => new Date(e.at) <= now)
}

// --- Mise à jour depuis la version des testeurs d'avant la refonte (objectif du 22/11, parcours 2) ---

/** Premier changement de la refonte « Compagnon » : les testeurs avaient la version d'avant. */
export const REFONTE_FIRST_CHANGE = '2026-11-15-0435-refonte-navigation'

/** Dernière note de Nouveautés vue par un testeur d'avant la refonte. */
export function legacyLastSeen(ids) {
  return [...ids].sort().filter((id) => id < REFONTE_FIRST_CHANGE).pop() ?? null
}

/**
 * PERSONAS-OUTIL-8 (29/11) : dernière note de Nouveautés de la variante jouée, celle que l'accueil marque comme vue.
 * Une note réservée à une autre variante n'est pas dans la liste de l'app : la prendre faisait voir à la persona iPhone
 * toutes les notes comme non lues (« 390 non lues » au jour 14).
 * @param {{ id: string, variants?: string[] }[]} notes
 * @param {'play'|'appstore'|'sideload'} store
 */
export function latestSeenFor(notes, store) {
  return notes
    .filter((n) => !Array.isArray(n.variants) || n.variants.includes(store))
    .map((n) => n.id).sort().pop() ?? null
}

/** Accueil terminé dans l'ancienne version : objectifs d'alors (« sport », « cycle »…), aucune version d'objectifs. */
export function legacyOnboarding({ goals, doneAt }) {
  return { done: true, endedBy: 'completed', doneAt, step: 6, maxStep: 6, goals: [...goals] }
}

const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/**
 * Un essai d'Agir en cours (« Dormir au moins 7 h 30 », 10 jours, 5 avec et 5 sans), commencé il y a 4 jours, au
 * format de `createTrial` (src/services/trials.js). Tirage fixe : mêmes données d'un passage à l'autre.
 */
export function legacyTrial({ now = new Date() } = {}) {
  const start = new Date(now); start.setHours(9, 0, 0, 0); start.setDate(start.getDate() - 3)
  const flags = [true, false, false, true, true, false, true, false, false, true]
  const schedule = flags.map((w, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return { date: keyOf(d), with: w } })
  const answers = Object.fromEntries(schedule.slice(0, 3).map((s, i) => [s.date, i !== 1]))
  return {
    type: 'trial', source: 'app_trial', at: start.toISOString(),
    payload: {
      factor: { key: 'sleepMinutes', label: 'Durée du sommeil', theme: 'sleep', outcome: 'wellbeing', effect: 0.3, center: 420, change: 30 },
      direction: 'more', threshold: 450, schedule, answers,
      startedAt: start.toISOString(), endedAt: null, kept: false, removedAt: null, nudgedAt: null,
    },
  }
}

// --- Installation neuve après la refonte (PERSONAS-OUTIL-1) ---

/** Choix de `--goals` qui veulent le confort digestif : Ventre (1, 2), Tout mesurer, et l'ancien cycle. */
const GUT_CHOICES = new Set(['gut', 'all', 'cycle'])

/**
 * Accueil terminé dans la version de la refonte (étape 5b) : bien-être toujours, confort digestif selon la persona,
 * `goalsVersion: 2` comme l'écrit `chooseObjectives` (src/settings/onboarding.js) ; la migration n'y touche plus.
 */
export function freshOnboarding({ goals, doneAt }) {
  const gut = goals.some((g) => GUT_CHOICES.has(g))
  return { done: true, endedBy: 'completed', doneAt, step: 6, maxStep: 6, goals: ['wellbeing', ...(gut ? ['gut'] : [])], goalsVersion: 2, flow: 2 }
}

// --- Health Connect (ou Santé) à l'accueil du jour 1 (PERSONAS-OUTIL-9) ---

/** `--health` : `on` (défaut) = le téléphone a Health Connect, ou Santé sur iPhone ; `none` = il ne l'a pas. */
export const HEALTH = ['on', 'none']

/**
 * Faut-il le connecteur simulé de l'accueil (`window.__healthtrackFakeHealthConnect`, `healthConnector()`) ?
 * Au jour 1, le navigateur n'a pas de Health Connect : le temps 2 disait « pas sur ce téléphone » et le temps 3
 * « vous notez vous-même » alors que 30 jours de mesures étaient importés (POLISH-SIM-217). Le connecteur simulé
 * demande l'accès (« Autoriser ») comme le vrai, puis « Ce que Halcya a trouvé » relit les mesures déjà injectées.
 */
export function fakeHealthStore({ day, health = 'on' }) {
  if (!HEALTH.includes(health)) throw new Error(`Health Connect inconnu : ${health} (attendu : ${HEALTH.join(', ')})`)
  return day <= 1 && health === 'on'
}

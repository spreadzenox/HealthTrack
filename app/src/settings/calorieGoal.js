/**
 * R29-REPAS-CALORIES (décision du propriétaire du 29/11) : « Calories du jour » remplace « Repas 0 sur 3 » dans Ma
 * journée. Réglage local, joint à l'export JSON : compter ou non, et le repère de la personne (kcal par jour, réglable
 * par 50). Le repère est le sien, jamais une recommandation (règle 6) ; sans repère, la carte montre le total seul.
 */
export const CALORIE_GOAL_KEY = 'healthtrack_calorie_goal'
export const CALORIE_STEP = 50
export const MIN_CALORIE_TARGET = 1000
export const MAX_CALORIE_TARGET = 4500
/** La quête du jour est faite à 90 % du repère : rien n'est signalé au-delà (maquette calories-du-jour). */
export const CALORIE_DONE_RATIO = 0.9

/** Repère arrondi à 50 kcal dans les bornes, sinon null. */
export function roundCalorieTarget(value) {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return null
  const r = Math.round(n / CALORIE_STEP) * CALORIE_STEP
  return Math.min(MAX_CALORIE_TARGET, Math.max(MIN_CALORIE_TARGET, r))
}

/** @returns {{ enabled: boolean, targetKcal: number|null }} */
export function sanitizeCalorieGoal(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}
  return { enabled: r.enabled !== false, targetKcal: roundCalorieTarget(r.targetKcal) }
}

/** Compter les calories est le choix par défaut ; aucun repère tant que la personne n'en a pas choisi. */
export function getCalorieGoal() {
  try {
    const raw = localStorage.getItem(CALORIE_GOAL_KEY)
    if (raw) return sanitizeCalorieGoal(JSON.parse(raw))
  } catch { /* ignore */ }
  return sanitizeCalorieGoal(null)
}

/** Réglage stocké seulement s'il diffère du défaut (pour l'export : rien à joindre sinon). */
export function storedCalorieGoal() {
  try {
    return localStorage.getItem(CALORIE_GOAL_KEY) ? getCalorieGoal() : null
  } catch {
    return null
  }
}

export function setCalorieGoal(patch) {
  const next = sanitizeCalorieGoal({ ...getCalorieGoal(), ...(patch || {}) })
  try {
    if (next.enabled && next.targetKcal == null) localStorage.removeItem(CALORIE_GOAL_KEY)
    else localStorage.setItem(CALORIE_GOAL_KEY, JSON.stringify(next))
  } catch { /* stockage indisponible : rien de gardé */ }
  return next
}

/**
 * La feuille « Votre repère de calories » est proposée une seule fois, juste après le premier repas noté sans repère (maquette
 * calories-du-jour, capture 2). Fermée, acceptée ou refusée : elle ne revient plus ; le repère se règle ensuite dans
 * Paramètres › « Calories du jour ». Marque locale, hors de l'export (ce n'est pas une donnée de la personne).
 */
export const CALORIE_OFFER_KEY = 'healthtrack_calorie_offer_seen'

export function calorieOfferSeen() {
  try {
    return localStorage.getItem(CALORIE_OFFER_KEY) === '1'
  } catch {
    return true
  }
}

export function markCalorieOfferSeen() {
  try {
    localStorage.setItem(CALORIE_OFFER_KEY, '1')
  } catch { /* ignore */ }
}

/**
 * POLISH-SIM-215 : la feuille suit le geste. Elle s'ouvrait en touchant l'onglet Ma journée dès qu'un repas du jour
 * existait (« je n'avais rien demandé »). Elle ne s'ouvre plus que dans les minutes qui suivent un repas noté dans
 * l'app (« Terminé » ramène sur Ma journée). Heure gardée pour la session seulement (sessionStorage), hors de l'export.
 */
export const MEAL_OFFER_WINDOW_MS = 10 * 60 * 1000
export const MEAL_NOTED_KEY = 'healthtrack_meal_noted_at'

/** Un repas vient d'être noté (Food, NewMealForm) ; `null` oublie (tests). */
export function markMealNoted(at = Date.now()) {
  try {
    if (at == null) sessionStorage.removeItem(MEAL_NOTED_KEY)
    else sessionStorage.setItem(MEAL_NOTED_KEY, String(at))
  } catch { /* ignore */ }
}

function mealNotedAt() {
  try {
    const v = Number(sessionStorage.getItem(MEAL_NOTED_KEY))
    return Number.isFinite(v) && v > 0 ? v : null
  } catch {
    return null
  }
}

/** La feuille s'ouvre si l'on compte, sans repère, juste après un repas noté, et jamais deux fois. */
export function shouldOfferCalorieTarget(task, now = Date.now()) {
  const at = mealNotedAt()
  const justNoted = at != null && now >= at && now - at <= MEAL_OFFER_WINDOW_MS
  return Boolean(task && task.id === 'calories' && task.counting && !task.target && task.meals?.length > 0
    && justNoted && !calorieOfferSeen())
}

/** Point de départ de « Choisir un nombre » quand le profil manque. */
export const DEFAULT_CALORIE_TARGET = 2000
const PROFILE_KEYS = ['sex', 'age', 'height', 'weight']

/** Profil complet (sexe, âge, taille, poids connus) : le repère peut partir de lui. */
export function profileComplete(profile) {
  return Boolean(profile && PROFILE_KEYS.every((k) => profile.origins?.[k] && profile.origins[k] !== 'default'))
}

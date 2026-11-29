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

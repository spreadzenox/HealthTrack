/**
 * Ce qu'Analyses montre d'un résultat (ORG-4 et ORG-6, revue design du 07/11), d'après le contrat de la méthode
 * (services/analysisResults.js, forme stable). Fonction pure, sans React.
 * - Avant les résultats : un seul compte à rebours (la prochaine étape seulement, leçon 15).
 * - « Pistes à tester » : 2 ou 3 liens nets sur ce qu'on peut changer (un par facteur, l'horizon où il est le plus net).
 * - « Ce qui pèse » : par horizon prêt (Court / Moyen / Long terme), les facteurs qu'on peut changer, en points sur 5
 *   pour une variation habituelle, avec leur fourchette ; « net » plein, sinon hachuré. Seulement si la méthode prévoit
 *   mieux que « demain = aujourd'hui » hors échantillon (`beatsPersistence`).
 * - « À regarder, pas à changer » : corps et contexte (non actionnables).
 * - POLISH-SIM-50 : si rien n'est net dans « Ce qui va avec », on le dit une fois (`weighNothingNet`) ; sinon, chaque
 *   facteur qui change de sens d'un délai à l'autre sans être net nulle part est nommé une fois (`flipped`).
 * - POLISH-SIM-62 : `compared` dit ce qui a été comparé (facteurs distincts, délai prêt le plus long), pour l'écran
 *   où rien n'est net et où aucune barre ne le montre.
 */
const MAX_PISTES = 3
const MAX_PER_HORIZON = 5

/**
 * METHODE-BIAIS-4 (banc du 21/11) : au long terme, une moyenne sur 21 jours se confond avec la tendance ; la taille
 * d'un facteur sans effet y ressortait à 1,2 point de digestion en moyenne (« Lactose +3,2 pt »), et un vrai effet n'y
 * est presque jamais net avant des mois. Une ligne pas nette n'y montre que sa fourchette, sans chiffre : elle ne sert
 * ni à dire qu'un facteur change de sens, ni à choisir la ligne la plus forte d'un facteur.
 */
export const isRangeOnly = (f) => f.horizon === 'long' && !f.net

/** Couleur du thème d'un facteur ou d'un résultat (DESIGN.md, leçon 12). */
export const THEME_TONE = { wellbeing: 'mint', digestion: 'peach', nutrition: 'peach', activity: 'lilac', sleep: 'night', body: 'rose', context: 'stone', habit: 'honey' }

/**
 * @param {object | null} outcome  OutcomeResult du contrat
 * @returns {{ state: 'loading'|'locked'|'results', daysLeft?: number|null, progress?: { have, need },
 *   symptomsLeft?: number, symptoms?: { have, need }, pistes?: object[], weigh?: object[] | null, nextLock?: object | null, lookOnly?: object[] }}
 */
export function resultsView(outcome) {
  if (!outcome) return { state: 'loading' }
  const horizons = Object.values(outcome.horizons || {})
  const short = outcome.horizons?.short
  if (outcome.status === 'locked') {
    const symptomsLeft = outcome.symptomDaysNeeded != null
      ? Math.max(0, outcome.symptomDaysNeeded - (outcome.symptomDays ?? 0))
      : 0
    return {
      state: 'locked',
      daysLeft: outcome.daysToFirst,
      progress: short ? { have: Math.min(short.daysHave, short.daysNeeded), need: short.daysNeeded } : null,
      symptomsLeft,
      ...(outcome.symptomDaysNeeded != null
        ? { symptoms: { have: Math.min(outcome.symptomDays ?? 0, outcome.symptomDaysNeeded), need: outcome.symptomDaysNeeded } }
        : {}),
    }
  }
  const ready = horizons.filter((h) => h.status === 'ready')
  const all = ready.flatMap((h) => h.factors.map((f) => ({ ...f, horizonLabel: h.label })))
  const best = new Map()
  for (const f of all.filter((x) => x.actionable && x.net)) {
    const cur = best.get(f.key)
    if (!cur || Math.abs(f.effect) > Math.abs(cur.effect)) best.set(f.key, f)
  }
  const pistes = [...best.values()].sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect)).slice(0, MAX_PISTES)
  const weigh = outcome.beatsPersistence === true
    ? ready.map((h) => ({
      id: h.id, label: h.label, window: h.window,
      factors: h.factors.filter((f) => f.actionable).slice(0, MAX_PER_HORIZON),
    })).filter((h) => h.factors.length)
    : null
  const weighFactors = (weigh ?? []).flatMap((x) => x.factors)
  const weighNothingNet = weighFactors.length > 0 && weighFactors.every((x) => !x.net)
  const byKey = new Map()
  for (const x of weighFactors.filter((y) => !y.outOfScale && !isRangeOnly(y) && y.effect !== 0)) {
    byKey.set(x.key, [...(byKey.get(x.key) ?? []), x])
  }
  const flipped = weighNothingNet
    ? []
    : [...byKey.values()]
      .filter((xs) => xs.every((y) => !y.net) && xs.some((y) => y.effect > 0) && xs.some((y) => y.effect < 0))
      .map((xs) => xs[0].label)
  const lookBest = new Map()
  // POLISH-SIM-16 : un effet hors échelle (« pas assez de données ») ne passe jamais devant un effet mesurable.
  const rank = (f) => (f.outOfScale ? -1 : isRangeOnly(f) ? 0 : Math.abs(f.effect))
  for (const f of all.filter((x) => !x.actionable)) {
    const cur = lookBest.get(f.key)
    if (!cur || rank(f) > rank(cur)) lookBest.set(f.key, f)
  }
  const lookOnly = outcome.beatsPersistence === true
    ? [...lookBest.values()].sort((a, b) => rank(b) - rank(a)).slice(0, MAX_PER_HORIZON)
    : []
  const locked = horizons.find((h) => h.status === 'locked')
  const nextLock = locked ? { label: locked.label, window: locked.window, daysLeft: Math.max(0, locked.daysNeeded - locked.daysHave), have: Math.min(locked.daysHave, locked.daysNeeded), need: locked.daysNeeded } : null
  const count = new Set(all.map((x) => x.key)).size
  const compared = count > 0 ? { count, upTo: ready[ready.length - 1].id } : null
  return { state: 'results', pistes, weigh, weighNothingNet, flipped, nextLock, lookOnly, compared }
}

/**
 * POLISH-SIM-179 : les pistes que la page Agir propose d'essayer (hors FODMAP, qui ont la réintroduction, et hors
 * facteur déjà en essai ou gardé en habitude). Seule source de la page Agir et de la carte Agir de l'Accueil.
 */
export function proposedPistes(results, busyKeys = new Set()) {
  return ['wellbeing', 'digestion'].flatMap((outcome) => (resultsView(results?.outcomes?.[outcome]).pistes ?? [])
    .filter((f) => !f.key.startsWith('fodmap_') && !busyKeys.has(f.key))
    .map((factor) => ({ outcome, factor })))
}

/** Titres courts des pistes (gut : « Fructanes → digestion » ; levers : bien-être). */
export function pistesTitles(results) {
  const titles = (id) => resultsView(results?.outcomes?.[id]).pistes?.map((f) => f.label) ?? []
  return { gut: titles('digestion').map((l) => `${l} → digestion`), levers: titles('wellbeing') }
}

/**
 * POLISH-PISTES-RESUME : les titres des pistes du dernier résultat connu (`lastAnalysis` ou `getAnalysis`), ou `null`
 * tant qu'aucune analyse n'est connue. Remplace le résumé mémorisé dans localStorage, que plus aucun écran n'écrivait
 * de façon fiable : Agir et Ma journée lisent la même analyse qu'Analyses.
 */
export function knownPistes(results) {
  return results ? pistesTitles(results) : null
}

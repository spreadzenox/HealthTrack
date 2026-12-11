/**
 * Calendrier unique des premiers résultats (ACC-10, décision D8 du propriétaire du 08/11) : premières pistes du
 * bien-être au jour 14, analyses de la digestion au jour 28. Lu par le moteur d'analyses (UNLOCK_DAYS), Aujourd'hui,
 * l'abonnement et l'accueil ; un test vérifie qu'aucun texte ne donne un autre délai.
 */
export const FIRST_RESULTS_DAY = Object.freeze({ wellbeing: 14, digestion: 28 })

/**
 * Premier score d'un objectif dans l'onglet Objectifs (refonte « Compagnon », brief § 3.5, étape 6a) : 7 jours notés
 * pour le bien-être, 14 pour le confort digestif. Seuls le score et sa tendance s'ouvrent à ces seuils ; les liens
 * (« ce qui l'influence ») gardent FIRST_RESULTS_DAY : au banc de l'étape 6d (15/11), avant 8 jours le moteur ne compare
 * rien et à 8-10 jours il ne retrouve pas même un effet très fort.
 */
export const FIRST_SCORE_DAY = Object.freeze({ wellbeing: 7, digestion: 14 })

/** Digestion : jours avec une gêne ou une douleur notée avant les pistes (= analysisResults.DIGESTION_MIN_SYMPTOM_DAYS). */
export const GUT_PISTES_MIN_SYMPTOM_DAYS = 5

const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`
const notedDays = (n) => `${n} jour${n > 1 ? 's' : ''} noté${n > 1 ? 's' : ''}`

/**
 * PROP-SIM-22 (accord du propriétaire du 11/12) : une seule échéance par objectif, la prochaine, la même phrase
 * partout (Accueil, Objectifs, Ma journée, Confort digestif, visite guidée). Les seuils ne changent pas : score au
 * 7e jour noté et pistes au 14e pour le bien-être ; score au 14e et pistes au 28e, avec au moins 5 jours de gêne,
 * pour la digestion. La barre compte vers cette étape seulement (`have` sur `need`).
 * @param {'wellbeing'|'digestion'} key
 * @param {number} noted jours notés
 * @param {number} [gutDays] digestion : jours avec une gêne ou une douleur notée
 * @returns {{ step: 'score'|'pistes'|'symptoms'|'done', left: number, have: number, need: number, text: string|null }}
 */
export function nextMilestone(key, noted = 0, gutDays = 0) {
  const n = Math.max(0, Number.isFinite(noted) ? noted : 0)
  const score = FIRST_SCORE_DAY[key]
  const pistes = FIRST_RESULTS_DAY[key]
  if (n < score) return { step: 'score', left: score - n, have: n, need: score, text: `Premier score dans ${notedDays(score - n)}` }
  if (n < pistes) return { step: 'pistes', left: pistes - n, have: n, need: pistes, text: `Vos pistes dans ${notedDays(pistes - n)}` }
  const g = Math.max(0, Number.isFinite(gutDays) ? gutDays : 0)
  if (key === 'digestion' && g < GUT_PISTES_MIN_SYMPTOM_DAYS) {
    const left = GUT_PISTES_MIN_SYMPTOM_DAYS - g
    return { step: 'symptoms', left, have: g, need: GUT_PISTES_MIN_SYMPTOM_DAYS, text: `Encore ${plural(left, 'jour')} avec une gêne pour vos pistes` }
  }
  return { step: 'done', left: 0, have: n, need: pistes, text: null }
}

/**
 * Toutes les étapes d'un objectif, pour « Comment c'est calculé » seulement (le reste de l'app ne dit que la
 * prochaine). `current` : l'étape en cours d'après `nextMilestone` (les pistes restent l'étape en cours tant que les
 * jours de gêne manquent).
 */
export function milestoneSteps(key, noted = 0, gutDays = 0) {
  const next = nextMilestone(key, noted, gutDays)
  const current = next.step === 'symptoms' ? 'pistes' : next.step === 'done' ? 'essai' : next.step
  const gut = key === 'digestion'
  return [
    { id: 'score', day: FIRST_SCORE_DAY[key], title: 'Premier score',
      detail: gut ? 'votre confort de la semaine, et sa tendance' : 'votre bien-être de la semaine, et sa tendance' },
    { id: 'pistes', day: FIRST_RESULTS_DAY[key], title: 'Premières pistes',
      detail: gut
        ? `ce qui va avec vos jours de gêne ; il faut au moins ${GUT_PISTES_MIN_SYMPTOM_DAYS} jours avec une gêne ou une douleur notée`
        : 'ce qui va avec vos bons et vos moins bons jours' },
    { id: 'essai', day: null, title: 'Vérifier une piste', detail: 'un essai de 10 jours, dans Agir' },
  ].map((s) => ({ ...s, current: s.id === current }))
}

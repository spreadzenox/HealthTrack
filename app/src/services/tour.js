/**
 * Visite guidée (ACC-8) : étapes et relance (« Voir un exemple »), hors du composant.
 */
import { FIRST_RESULTS_DAY, nextMilestone } from '../config/firstResults'
import { APP_NAME } from '../config/brand'
import { healthStoreName } from './onboardingFlow'
import { loadOnboarding } from '../settings/onboarding'

export const COUNTER_MS = 900

/**
 * Jour affiché par le compteur après `elapsed` ms : calculé sur l'horloge, jamais au nombre de ticks, pour qu'un écran
 * lent à se remplir (analyses sur 75 jours) n'arrête pas l'étiquette à « jour 5 » sous une bulle « Au jour 28 ».
 */
export function counterDay(elapsed, days, duration = COUNTER_MS) {
  if (!(elapsed > 0)) return 1
  return Math.min(days, Math.max(1, Math.ceil((elapsed / duration) * days)))
}

export const TOUR_START_EVENT = 'halcya-tour-start'

/**
 * Relance la visite (« Voir un exemple ») à l'écran `from` (POLISH-SIM-37) : depuis Analyses › Digestion, l'exemple
 * est celui de la digestion, pas le début de la visite.
 */
export function startTour(from) {
  window.dispatchEvent(new CustomEvent(TOUR_START_EVENT, from ? { detail: { from } } : undefined))
}

/** Première étape de la visite sur l'écran `from` (0 si la visite n'y passe pas). */
export function startIndex(steps, from) {
  const i = from ? steps.findIndex((s) => s.route.split('?')[0] === from) : -1
  return i < 0 ? 0 : i
}

const W = FIRST_RESULTS_DAY.wellbeing
// Refonte, étape 7b : les journées se voient dans Données › Tendances, vue Jour (le Journal jour par jour est retiré)
export const DAY_ROUTE = '/tendances?vue=jour'
const D = FIRST_RESULTS_DAY.digestion
// PROP-SIM-22 : une étape par objectif, une seule échéance chacune (la prochaine, la phrase de nextMilestone)
const firstStep = (key) => nextMilestone(key, 0).text
const lower = (t) => t.charAt(0).toLowerCase() + t.slice(1)

/**
 * Étapes (textes exacts de la maquette v3, journal/maquettes/accueil/TEXTES.md § 08). `days` : écran rempli de
 * données fictives de ce nombre de jours ; `reveal` : l'étape qui passe de « maintenant » à l'exemple.
 */
export function tourSteps({ hc, face, gut }) {
  const steps = [
    { route: '/', title: 'Votre Accueil', text: hc ? 'Vos 30 derniers jours arrivent. Le reste se remplit au fil des jours.' : 'Pour l’instant, il attend vos premières notes.', button: `Exemple au jour ${W}` },
    { route: '/', days: W, reveal: true, anchor: '.day-status', title: 'Votre bien-être du jour', text: face ? 'Lu par la caméra quand vous regardez votre téléphone, et par vos notes.' : 'D’après vos notes. Avec la lecture du visage, il se remplit tout seul.', button: 'Suivant' },
    { route: '/', days: W, anchor: '.today-sources', title: 'Vos mesures du jour', text: hc ? 'Ce que vos appareils envoient, comparé à vos habitudes.' : `Avec ${healthStoreName()} ou une montre, vos nuits et vos pas s’affichent ici.`, button: 'Suivant' },
    // POLISH-SIM-99 : l'onglet où l'on note, juste après l'Accueil (refonte, brief § 4)
    { route: '/ma-journee', anchor: '.day-checklist', title: 'Ma journée', text: 'Ce qui se note à la main chaque jour. Une ligne part quand c’est fait.', button: 'Suivant' },
    { route: DAY_ROUTE, title: 'Vos journées', text: 'Chacune de vos journées sera gardée ici.', button: `Exemple au jour ${W}` },
    { route: DAY_ROUTE, days: W, reveal: true, anchor: '.trends-detail', title: 'Une journée d’un coup d’œil', text: 'Touchez un jour pour revoir vos notes et vos repas.', button: 'Suivant' },
    // REFONTE-6a-2 : l'onglet Objectifs s'ouvre sur sa vue d'ensemble, la visite aussi ; le détail du bien-être ensuite
    { route: '/recommendations', title: 'Objectifs', text: gut ? `Un score par objectif. Bien-être : ${lower(firstStep('wellbeing'))}.` : `${firstStep('wellbeing')}.`, button: `Exemple au jour ${W}` },
    { route: '/recommendations', days: W, reveal: true, anchor: '.objectives-list', title: `Au jour ${W} : vos scores`, text: 'Un score sur 5 par objectif. Touchez-en un pour voir ses pistes.', button: 'Suivant' },
    { route: '/recommendations/bien-etre', days: W, anchor: '[aria-labelledby="reco-pistes-wellbeing"]', title: 'Vos premières pistes', text: 'Ce qui va avec vos bons et vos mauvais jours. Des pistes, pas des causes.', button: 'Suivant' },
    { route: '/recommendations/bien-etre', days: W, anchor: '[aria-labelledby="reco-weigh-wellbeing"]', title: 'Le détail de chaque piste', text: 'De combien chaque facteur joue sur votre bien-être, en points sur 5.', button: 'Suivant' },
  ]
  if (gut) {
    steps.push(
      { route: '/recommendations/ventre', title: 'Votre digestion', text: `${firstStep('digestion')}. Toutes les étapes sont dans « Comment c’est calculé ».`, button: `Exemple au jour ${D}` },
      { route: '/recommendations/ventre', days: D, reveal: true, anchor: '[aria-labelledby="reco-weigh-digestion"]', title: `Au jour ${D} : ce qui va avec votre ventre`, text: 'Repas, sommeil, écran : ce qui va avec vos jours calmes et vos jours de gêne.', button: 'Suivant' },
    )
  }
  steps.push(
    { route: '/agir', title: 'Agir', text: 'Ouvert depuis l’Accueil : ici, vous vérifierez une piste par vous-même.', button: `Exemple au jour ${W}` },
    { route: '/agir', days: W, reveal: true, anchor: '.act-card', title: 'Vérifier par un essai', text: `${APP_NAME} vous propose dix jours d’essai, puis compare les jours avec et les jours sans.`, button: 'Revenir à mes données' },
    { route: '/', anchor: '.tabbar', title: 'À vous', text: 'Pour revoir cette visite : « Voir un exemple », en bas des écrans encore vides.', button: 'Terminer', last: true },
  )
  return steps
}


/**
 * Écrans « encore vides » : du 1er au 13e jour après l'accueil, « Voir un exemple » y relance la visite.
 * POLISH-SIM-85 : au 14e jour (FIRST_RESULTS_DAY.wellbeing), « Exemple au jour 14 » ne se propose plus à qui y est.
 */
export function stillEmpty(s = loadOnboarding(), now = Date.now()) {
  if (!s.done || s.endedBy !== 'completed' || !s.doneAt) return false
  const since = now - Date.parse(s.doneAt)
  return Number.isFinite(since) && since < (FIRST_RESULTS_DAY.wellbeing - 1) * 86_400_000
}


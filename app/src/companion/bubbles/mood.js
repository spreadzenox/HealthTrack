/**
 * Jauge « Humeur de Pilou » (titre avec le nom choisi : c’est l’humeur du compagnon, pas celle de la personne, POLISH-SIM-109) (refonte « Compagnon », étape 10 ; brief § 4 et § 5, specs/ile.SPEC.md § 3 et § 12).
 * Elle dit le fait d'avoir noté, jamais le contenu : chaque geste du jour la fait monter, « Oui » comme « Non ».
 * Plancher « Tranquille » ; elle ne redescend jamais dans la journée (une saisie annulée ne la fait pas baisser) :
 * le plus haut cran atteint est gardé pour la date du jour, sur le téléphone seulement.
 * Jour difficile (dernière note du jour « Bof » ou « Difficile », brief § 8) : la note basse elle-même ne fait pas
 * monter la jauge (même cran qu'avant elle, POLISH-SIM-181 : une jauge qui monte se lisait comme la forme de la
 * personne), les autres gestes du jour la font monter comme avant ; son mot devient « Près de vous » et Pilou reste au
 * calme, jamais « De bonne humeur » juste après (POLISH-PILOU-JOUR-DIFFICILE).
 * Même chose quand la dernière note de ventre du jour est « Douleur » (POLISH-SIM-197) : jamais « Ravi » juste après.
 */
import { localDateKey } from '../../services/analysisEngine'
import { scoreToChoice } from '../../services/mood/wellbeingScale'
import { GUT_TYPE, isGutDayNote } from '../../services/today'

export const MOOD_WORDS = ['Tranquille', 'De bonne humeur', 'Content', 'Ravi', 'Rayonnant']
export const MOOD_TOP = MOOD_WORDS.length - 1

export const MOOD_HARD_WORD = 'Près de vous'

const KEY = 'halcya.companion.moodDay'

/** La dernière note de bien-être du jour (saisie, pas une lecture du visage) est « Bof » ou « Difficile ». */
export function hardDay(entries, now = new Date()) {
  const today = localDateKey(now.toISOString())
  const last = (entries || [])
    .filter((e) => e?.type === 'wellbeing' && e.source === 'app_wellbeing' && e.at && localDateKey(e.at) === today)
    .sort((a, b) => (a.at < b.at ? 1 : -1))[0]
  const choice = last ? scoreToChoice(last.payload?.score) : null
  return choice != null && choice <= 2
}

/**
 * La dernière note de ventre du jour est « Douleur » (POLISH-SIM-197).
 * @returns {{ counted: boolean }|null} `counted` : c'est le bilan du soir, compté dans les gestes du jour
 */
export function painDay(entries, now = new Date()) {
  const today = localDateKey(now.toISOString())
  const last = (entries || [])
    .filter((e) => e?.type === GUT_TYPE && e.payload?.level && e.at && localDateKey(e.at) === today)
    .sort((a, b) => (a.at < b.at ? 1 : -1))[0]
  return last?.payload.level === 'pain' ? { counted: isGutDayNote(last) } : null
}

/**
 * Cran tiré des gestes du jour : 0 sans rien, le plus haut quand tout est noté ; le premier geste fait toujours
 * monter d'un cran.
 */
export function moodLevel(done, total) {
  if (!total || done <= 0) return 0
  return Math.min(MOOD_TOP, Math.ceil((Math.min(done, total) / total) * MOOD_TOP))
}

/** Part de la jauge remplie (0 à 1) pour un cran : le plancher garde un peu de couleur. */
export function moodFill(level) {
  return 0.2 + (0.8 * Math.max(0, Math.min(MOOD_TOP, level))) / MOOD_TOP
}

function read(storage) {
  try {
    return JSON.parse(storage?.getItem(KEY) ?? 'null')
  } catch {
    return null
  }
}

/**
 * Cran affiché : le plus haut du jour entre celui d'avant et celui des gestes ; gardé pour la journée.
 * @returns {{ level: number, word: string, fill: number, rose: boolean, calm: boolean }} `rose` : il vient de monter ;
 *   `calm` : jour difficile, Pilou garde son expression tranquille
 *   `pain` : résultat de painDay ; la douleur, comme la note basse, ne fait pas monter la jauge
 */
export function dayMood(done, total, { now = new Date(), storage = globalThis.localStorage, hard = false, pain = null } = {}) {
  const day = localDateKey(now.toISOString())
  const saved = read(storage)
  const before = saved?.day === day && Number.isInteger(saved.level) ? saved.level : 0
  // Jour difficile : la note de bien-être (toujours faite ce jour-là) ne compte pas dans les gestes
  // (de même le bilan du soir « Douleur »)
  const level = Math.max(before, moodLevel(done - (hard ? 1 : 0) - (pain?.counted ? 1 : 0), total))
  if (level !== before || saved?.day !== day) {
    try {
      storage?.setItem(KEY, JSON.stringify({ day, level }))
    } catch {
      // stockage plein ou absent : la jauge reste juste pour cet affichage
    }
  }
  const calm = (hard && done > 0) || Boolean(pain)
  return { level, word: calm ? MOOD_HARD_WORD : MOOD_WORDS[level], fill: moodFill(level), rose: level > before, calm }
}

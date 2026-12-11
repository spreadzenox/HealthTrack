/**
 * Valence et éveil **maison** (HUMEUR-MAISON, consigne du propriétaire du 11/12/2026 : « on va partir directement
 * sur un modèle fait maison, je veux pas perdre la feature »). Remplace HSEmotion, dont les poids sont appris sur
 * AffectNet (licence de recherche non commerciale), comme source de valence / éveil.
 *
 * Un MLP minuscule (8 indices de la rafale → 10 neurones tanh → valence, éveil dans [−1, 1] ; ≈ 110 poids, quelques
 * Ko) lit les **indices déjà stockés** dans chaque rafale (FaceIndices : sourire, sourire des yeux, froncement,
 * sourcils intérieurs levés, coins de la bouche abaissés, yeux ouverts, mâchoire, asymétrie), tirés des blendshapes
 * MediaPipe (Apache-2.0). Poids dans affectModel.json, appris **sans aucune image** sur des données synthétiques :
 * prototypes d'expressions FACS / EMFACS publiés → blendshapes → indices, étiquetés par le modèle circomplexe de
 * Russell (app/scripts/mood/affectSynth.mjs, sources dans l'en-tête ; apprentissage : train-affect.mjs). Aucun jeu de
 * données à licence restreinte, aucune sortie de HSEmotion. Mesures et limites : journal/BIEN-ETRE-AUTO.md.
 *
 * Branché dans `moodFaceBursts` (faceBursts.js) : toute lecture qui compte pour le bien-être porte la valence /
 * l'éveil du modèle maison, calculés à la lecture (l'entrée stockée n'est pas modifiée) ; la valence / l'éveil de
 * HSEmotion éventuellement stockés (anciennes lectures, natif pas encore nettoyé) sont ignorés. La calibration sur les notes
 * du soir (faceMood.js, calibration.js) s'applique ensuite comme avant.
 */
import model from './affectModel.json'

export const AFFECT_INPUTS = model.inputs

/** Indices d'expression : il en faut au moins un pour lire une valence (le lacet et la lumière n'en sont pas). */
const EXPRESSION_INPUTS = AFFECT_INPUTS.filter((k) => k !== 'jawOpen' && k !== 'asymmetry')

/**
 * Valence / éveil de HSEmotion et leurs traces : jusqu'au 11/12/2026, le natif écrivait `affectFrames` avec la
 * valence du modèle (FacePipeline.java), `affectGap` / `affectModels` pour le duo, et les probabilités des
 * 8 expressions (`ex…`). Il n'écrit plus rien de tout cela ; une rafale ancienne qui en porte est relue par le modèle
 * maison et ces sorties ne sont jamais lues (licence de recherche des poids).
 */
export const HSEMOTION_TRACES = [
  'affectFrames', 'affectGap', 'affectModels',
  'exAnger', 'exContempt', 'exDisgust', 'exFear', 'exHappiness', 'exNeutral', 'exSadness', 'exSurprise',
]
const AFFECT_KEYS = ['valence', 'arousal', ...HSEMOTION_TRACES]

const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

/**
 * Valence et éveil d'un jeu d'indices, ou null sans aucun indice d'expression. Un indice absent prend la moyenne
 * d'apprentissage.
 * @param {object|null} values  indices médians d'une rafale
 * @returns {{ valence: number, arousal: number } | null}
 */
export function predictAffect(values) {
  if (!values || !EXPRESSION_INPUTS.some((k) => isNum(values[k]))) return null
  let h = AFFECT_INPUTS.map((k, j) => (isNum(values[k]) ? (values[k] - model.mean[j]) / model.sd[j] : 0))
  for (const { W, b } of model.layers) h = W.map((row, i) => Math.tanh(row.reduce((s, w, j) => s + w * h[j], b[i])))
  return { valence: h[0], arousal: h[1] }
}

const cache = new WeakMap()

/**
 * La rafale telle que l'estimateur la lit : valence / éveil du modèle maison, sans valence ni trace de HSEmotion.
 * Une valence posée sans aucune trace HSEmotion (jeux d'essai, aucune lecture réelle) est gardée telle quelle. Rend
 * une copie (l'entrée stockée ne change pas), toujours la même pour une même entrée.
 */
export function withHomeAffect(entry) {
  const values = entry?.payload?.values
  if (!values) return entry
  const fromHsemotion = HSEMOTION_TRACES.some((k) => k in values)
  if (!fromHsemotion && isNum(values.valence)) return entry
  const hit = cache.get(entry)
  if (hit) return hit
  const kept = Object.fromEntries(Object.entries(values).filter(([k]) => !AFFECT_KEYS.includes(k)))
  const affect = predictAffect(kept)
  const out = { ...entry, payload: { ...entry.payload, values: affect ? { ...kept, ...affect } : kept } }
  cache.set(entry, out)
  return out
}

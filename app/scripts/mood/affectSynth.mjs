/**
 * Données synthétiques **sans aucune image** pour le modèle valence / éveil maison (HUMEUR-MAISON, 11/12/2026).
 *
 * Pourquoi : la valence / l'éveil venaient de HSEmotion, dont les poids sont appris sur AffectNet (licence de
 * recherche non commerciale) : interdits dans une app payante. Aucun jeu de données d'images d'émotions n'est donc
 * utilisé ici (ni AffectNet, Aff-Wild2, SEWA, AFEW, RAF-DB, FER2013, ExpW, CFD…), et aucune sortie de HSEmotion
 * (distiller ses sorties reviendrait à hériter de sa licence). Tout est tiré de **descriptions publiées** :
 *
 * 1. Prototypes d'expressions en unités d'action (AU) — EMFACS :
 *    [EF78] P. Ekman, W. V. Friesen, « Facial Action Coding System », Consulting Psychologists Press, 1978 ;
 *           2e éd. P. Ekman, W. V. Friesen, J. C. Hager, « FACS — The Manual », Research Nexus, 2002
 *           (définitions des AU, intensités A à E, AU41 / AU43 paupières tombantes / fermées).
 *    [FE83] W. V. Friesen, P. Ekman, « EMFACS-7: Emotional Facial Action Coding System », manuscrit, UCSF, 1983.
 *    [ME08] D. Matsumoto, P. Ekman, « Facial expression analysis », Scholarpedia 3(5):4237, 2008, tableau des
 *           prototypes (joie 6+12 ; tristesse 1+4+15 ; surprise 1+2+5B+26 ; peur 1+2+4+5+7+20+26 ;
 *           colère 4+5+7+23 ; dégoût 9+15+16 ; mépris R12A+R14A).
 *    [D98]  D. F. Dinges et al., « PERCLOS: a valid psychophysiological measure of alertness… », FHWA-MCRT-98-006,
 *           1998 : la fermeture des paupières suit la somnolence (prototype « fatigue », AU43, hors EMFACS).
 * 2. Correspondance AU → blendshapes ARKit / MediaPipe (les 52 sorties du Face Landmarker, mêmes noms qu'ARKit) :
 *    [T26]  Turrisi et al., « Blendshape features meet action units: a clinical mapping… », Computers in Human
 *           Behavior Reports, 2026, doi 10.1016/j.chbr.2026.101125 (déjà la source de FaceIndices, voir
 *           journal/protocoles/visage.md §5) ;
 *    [ARK]  Apple, documentation ARKit « ARFaceAnchor.BlendShapeLocation » (description de chaque coefficient).
 *    Les **gains** (combien un AU à pleine intensité monte un coefficient) et les « fuites » entre coefficients
 *    (ex. AU6 qui plisse les yeux fait monter eyeBlink) sont des **hypothèses** de ce script, réglées pour que les
 *    valeurs restent dans les plages vues sur les deux portraits du dépôt (domaine public, NASA :
 *    app/android/app/src/test/resources/face/) — pas une mesure.
 * 3. Étiquettes valence / éveil : modèle circomplexe de Russell —
 *    [R80]  J. A. Russell, « A circumplex model of affect », Journal of Personality and Social Psychology 39(6),
 *           1161–1178, 1980 : angles des mots d'affect par mise à l'échelle circulaire directe (0° = plaisir,
 *           90° = activation). Angles repris ci-dessous (happy 7,8° ; delighted 24,9° ; excited 48,6° ;
 *           astonished 69,8° ; angry 99,0° ; afraid 116,9° ; annoyed 123,0° ; distressed 137,6° ; sad 207,5° ;
 *           tired 267,7° ; relaxed 318,0° ; content 323,0°) — **à revérifier sur l'article** avant toute
 *           publication des chiffres. Dégoût et mépris n'y figurent pas : placés par hypothèse près
 *           d'« annoyed » / « distressed », moins intenses.
 *    Étiquette = intensité × (cos θ, sin θ), puis un peu de bruit (désaccord entre annotateurs).
 *
 * Ce que ces données ne sont pas : des visages réels. Elles encodent une chaîne « expression prototypique → émotion
 * → coordonnées circomplexes » ; le vrai test est la concordance avec les notes du soir des testeurs (journal
 * BIEN-ETRE-AUTO.md, « Modèle maison »).
 *
 * Fonctions pures et déterministes (graine) ; lancé par train-affect.mjs.
 */

/** Les 52 sorties du modèle de blendshapes, dans l'ordre (visage.md §4.3). */
export const BLENDSHAPE_NAMES = [
  '_neutral', 'browDownLeft', 'browDownRight', 'browInnerUp', 'browOuterUpLeft', 'browOuterUpRight', 'cheekPuff',
  'cheekSquintLeft', 'cheekSquintRight', 'eyeBlinkLeft', 'eyeBlinkRight', 'eyeLookDownLeft', 'eyeLookDownRight',
  'eyeLookInLeft', 'eyeLookInRight', 'eyeLookOutLeft', 'eyeLookOutRight', 'eyeLookUpLeft', 'eyeLookUpRight',
  'eyeSquintLeft', 'eyeSquintRight', 'eyeWideLeft', 'eyeWideRight', 'jawForward', 'jawLeft', 'jawOpen', 'jawRight',
  'mouthClose', 'mouthDimpleLeft', 'mouthDimpleRight', 'mouthFrownLeft', 'mouthFrownRight', 'mouthFunnel',
  'mouthLeft', 'mouthLowerDownLeft', 'mouthLowerDownRight', 'mouthPressLeft', 'mouthPressRight', 'mouthPucker',
  'mouthRight', 'mouthRollLower', 'mouthRollUpper', 'mouthShrugLower', 'mouthShrugUpper', 'mouthSmileLeft',
  'mouthSmileRight', 'mouthStretchLeft', 'mouthStretchRight', 'mouthUpperUpLeft', 'mouthUpperUpRight',
  'noseSneerLeft', 'noseSneerRight',
]
const IDX = Object.fromEntries(BLENDSHAPE_NAMES.map((n, i) => [n, i]))

/** Les indices gardés par la rafale et lus par le modèle (FaceIndices.NAMES, sans le lacet). */
export const INDEX_NAMES = ['smile', 'duchenne', 'browDown', 'browInnerUp', 'mouthFrown', 'eyeOpen', 'jawOpen', 'asymmetry']

/** Rejet « parole / bâillement » du natif (FaceIndices.MAX_JAW_OPEN). */
export const MAX_JAW_OPEN = 0.5

const mean2 = (a, b) => (a + b) / 2

/** Indices d'une image d'après ses 52 coefficients : copie exacte de FaceIndices.fromBlendshapes (Java / Swift). */
export function indicesFromBlendshapes(bs) {
  const smile = mean2(bs[IDX.mouthSmileLeft], bs[IDX.mouthSmileRight])
  return {
    smile,
    duchenne: Math.min(smile, mean2(bs[IDX.cheekSquintLeft], bs[IDX.cheekSquintRight])),
    browDown: mean2(bs[IDX.browDownLeft], bs[IDX.browDownRight]),
    browInnerUp: bs[IDX.browInnerUp],
    mouthFrown: mean2(bs[IDX.mouthFrownLeft], bs[IDX.mouthFrownRight]),
    eyeOpen: 1 - mean2(bs[IDX.eyeBlinkLeft], bs[IDX.eyeBlinkRight]),
    jawOpen: bs[IDX.jawOpen],
    asymmetry: Math.abs(bs[IDX.mouthSmileLeft] - bs[IDX.mouthSmileRight]),
  }
}

/** Côtés : un nom sans « Left/Right » touche un seul coefficient, sinon les deux (sauf AU unilatéral). */
const both = (name) => (IDX[name] != null ? [name] : [`${name}Left`, `${name}Right`])

/**
 * Gain de chaque AU (intensité 1 = E, « maximum ») sur les coefficients [T26, ARK] ; fuites entre coefficients
 * marquées « fuite » (hypothèses, voir l'en-tête).
 */
export const AU_TO_BLENDSHAPES = {
  1: { browInnerUp: 0.75 },
  2: { browOuterUp: 0.7 },
  4: { browDown: 0.6, eyeSquint: 0.15 /* fuite */ },
  5: { eyeWide: 0.6, eyeBlink: -0.08 /* fuite : yeux plus ouverts */ },
  6: { cheekSquint: 0.55, eyeSquint: 0.3, eyeBlink: 0.18 /* fuite : yeux plissés par les joues */ },
  7: { eyeSquint: 0.5, eyeBlink: 0.1 /* fuite */ },
  9: { noseSneer: 0.6, browDown: 0.2 /* fuite */ },
  10: { mouthUpperUp: 0.5 },
  12: { mouthSmile: 0.8 },
  14: { mouthDimple: 0.5 },
  15: { mouthFrown: 0.6 },
  16: { mouthLowerDown: 0.5 },
  17: { mouthShrugLower: 0.5 },
  20: { mouthStretch: 0.5 },
  23: { mouthPress: 0.3, mouthRollLower: 0.15 },
  24: { mouthPress: 0.5 },
  25: { jawOpen: 0.06, mouthClose: -0.1 },
  26: { jawOpen: 0.3 },
  43: { eyeBlink: 0.6 },
  64: { eyeLookDown: 0.4 },
}

/** Angle (degrés) d'un mot de Russell 1980 → coordonnées (valence, éveil) sur le cercle unité. */
const polar = (deg) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)]

/**
 * Prototypes : AU (intensité relative 0–1 ; préfixe « R » = côté droit seul), place sur le circomplexe, rayon
 * (une émotion faible est plus près du centre) et fréquence relative dans le tirage. Les variantes viennent de
 * [ME08] / [FE83] ; « fatigue », « calme » et « enthousiasme » sont des hypothèses hors EMFACS (voir l'en-tête).
 */
export const PROTOTYPES = [
  { name: 'neutre', aus: {}, deg: 0, radius: 0, weight: 3 },
  { name: 'joie', aus: { 6: 1, 12: 1 }, deg: 7.8, radius: 0.9, weight: 2 },
  { name: 'joie (lèvres entrouvertes)', aus: { 6: 1, 12: 1, 25: 1 }, deg: 24.9, radius: 0.9, weight: 1 },
  { name: 'sourire social', aus: { 12: 0.7 }, deg: 7.8, radius: 0.45, weight: 1.5 },
  { name: 'enthousiasme', aus: { 5: 0.6, 6: 1, 12: 1, 25: 1, 26: 0.5 }, deg: 48.6, radius: 0.9, weight: 1 },
  { name: 'calme', aus: { 12: 0.3, 43: 0.25 }, deg: 318.0, radius: 0.5, weight: 1.5 },
  { name: 'contentement', aus: { 6: 0.4, 12: 0.5 }, deg: 323.0, radius: 0.6, weight: 1 },
  { name: 'surprise', aus: { 1: 1, 2: 1, 5: 0.6, 26: 1 }, deg: 69.8, radius: 0.8, weight: 1 },
  { name: 'surprise (bouche fermée)', aus: { 1: 1, 2: 1, 5: 0.8 }, deg: 69.8, radius: 0.7, weight: 0.7 },
  { name: 'peur', aus: { 1: 1, 2: 1, 4: 1, 5: 1, 7: 1, 20: 1, 26: 1 }, deg: 116.9, radius: 0.9, weight: 1 },
  { name: 'peur (bouche fermée)', aus: { 1: 1, 2: 1, 4: 1, 5: 1, 20: 1 }, deg: 116.9, radius: 0.8, weight: 0.7 },
  { name: 'colère', aus: { 4: 1, 5: 1, 7: 1, 23: 1 }, deg: 99.0, radius: 0.9, weight: 1 },
  { name: 'colère (lèvres pressées)', aus: { 4: 1, 5: 0.6, 7: 1, 17: 0.6, 24: 1 }, deg: 99.0, radius: 0.8, weight: 0.7 },
  { name: 'agacement', aus: { 4: 0.6, 7: 0.5, 24: 0.4 }, deg: 123.0, radius: 0.55, weight: 1 },
  { name: 'dégoût', aus: { 9: 1, 15: 1, 16: 1 }, deg: 137.6, radius: 0.75, weight: 1 },
  { name: 'dégoût (lèvre levée)', aus: { 10: 1, 17: 1 }, deg: 137.6, radius: 0.65, weight: 0.7 },
  { name: 'mépris', aus: { R12: 0.5, R14: 0.5 }, deg: 150.0, radius: 0.5, weight: 1 },
  { name: 'tristesse', aus: { 1: 1, 4: 1, 15: 1 }, deg: 207.5, radius: 0.85, weight: 1.5 },
  { name: 'tristesse (menton)', aus: { 1: 1, 4: 0.7, 15: 1, 17: 1 }, deg: 207.5, radius: 0.85, weight: 1 },
  { name: 'abattement', aus: { 1: 0.6, 15: 0.7, 43: 0.4, 64: 1 }, deg: 211.3, radius: 0.7, weight: 1 },
  { name: 'fatigue', aus: { 43: 0.8, 64: 0.5 }, deg: 267.7, radius: 0.7, weight: 1.5 },
]

export function prototypeLabel(p, intensity = 1) {
  const [v, a] = polar(p.deg)
  return [v * p.radius * intensity, a * p.radius * intensity]
}

/** Générateur pseudo-aléatoire à graine (mulberry32) et loi normale (Box-Muller). */
export function rng(seed) {
  let s = seed >>> 0
  const uniform = () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const normal = () => {
    const u = Math.max(uniform(), 1e-12)
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * uniform())
  }
  return { uniform, normal }
}

/**
 * Visage au repos de population (moyenne, écart entre personnes) : calé sur les deux portraits du dépôt
 * (browDown ≈ 0,07–0,27, eyeBlink ≈ 0,06–0,12, eyeSquint ≈ 0,3–0,45, mouthPress ≈ 0,3–0,42, mouthShrugLower ≈ 0,25–0,31,
 * sourire ≈ 0,04–0,07) ; les autres proches de 0. Des visages « tristes au repos » (BE-BIAIS, 04/11) existent :
 * d'où l'écart entre personnes sur mouthFrown et browInnerUp.
 */
export const REST_FACE = {
  browDown: [0.15, 0.08], browInnerUp: [0.03, 0.03], browOuterUp: [0.02, 0.02], cheekSquint: [0.01, 0.01],
  eyeBlink: [0.1, 0.06], eyeSquint: [0.3, 0.1], eyeWide: [0.01, 0.01], eyeLookDown: [0.12, 0.06],
  mouthFrown: [0.03, 0.03], mouthPress: [0.3, 0.1], mouthShrugLower: [0.25, 0.08], mouthSmile: [0.06, 0.04],
  mouthStretch: [0.06, 0.04], mouthDimple: [0.01, 0.01], mouthClose: [0.02, 0.02], jawOpen: [0.01, 0.01],
}

const clamp01 = (v) => Math.min(1, Math.max(0, v))

function addTo(bs, name, delta, side = null) {
  const names = both(name)
  for (const n of names) {
    if (side === 'R' && n.endsWith('Left')) continue
    bs[IDX[n]] += delta
  }
}

/** Visage au repos d'une personne tirée au hasard (52 coefficients). `spread` grossit l'écart entre personnes. */
export function restFace(r, spread = 1) {
  const bs = new Array(52).fill(0)
  for (const [name, [m, sd]] of Object.entries(REST_FACE)) {
    const v = m + sd * spread * r.normal()
    for (const n of both(name)) bs[IDX[n]] = clamp01(v + 0.01 * r.normal())
  }
  return bs
}

/** Coefficients d'une expression : AU × intensité × gain de chaque coefficient, ajoutés au visage au repos. */
export function expressionFace(rest, aus, intensity) {
  const bs = rest.slice()
  for (const [key, level] of Object.entries(aus)) {
    const right = key.startsWith('R')
    const au = Number(right ? key.slice(1) : key)
    for (const [name, gain] of Object.entries(AU_TO_BLENDSHAPES[au] || {})) {
      addTo(bs, name, gain * level * intensity, right ? 'R' : null)
    }
  }
  return bs.map(clamp01)
}

function pickPrototype(r) {
  const total = PROTOTYPES.reduce((s, p) => s + p.weight, 0)
  let u = r.uniform() * total
  for (const p of PROTOTYPES) {
    u -= p.weight
    if (u <= 0) return p
  }
  return PROTOTYPES[PROTOTYPES.length - 1]
}

const median = (v) => {
  const s = [...v].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/**
 * Une rafale synthétique : une personne, une expression (parfois un mélange de deux), 3 images bruitées, rejet des
 * images à bouche trop ouverte (comme le natif), médiane des indices. Rend { x: {indice}, y: [valence, éveil],
 * name } ou null si toutes les images sont rejetées.
 *
 * @param {object} r  générateur (rng)
 * @param {{ frameNoise?: number, spread?: number, mixRate?: number, labelNoise?: number, frames?: number }} opts
 */
export function sampleBurst(r, { frameNoise = 0.03, spread = 1, mixRate = 0.3, labelNoise = 0.08, frames = 3 } = {}) {
  const rest = restFace(r, spread)
  const a = pickPrototype(r)
  const ia = 0.25 + 0.75 * r.uniform()
  let aus = Object.fromEntries(Object.entries(a.aus).map(([k, v]) => [k, v * ia]))
  let [v, ar] = prototypeLabel(a, ia)
  let name = a.name
  if (r.uniform() < mixRate) {
    const b = pickPrototype(r)
    const ib = 0.25 + 0.75 * r.uniform()
    const w = 0.5 + 0.5 * r.uniform()
    const mixed = {}
    for (const [k, l] of Object.entries(aus)) mixed[k] = w * l
    for (const [k, l] of Object.entries(b.aus)) mixed[k] = (mixed[k] ?? 0) + (1 - w) * l * ib
    aus = mixed
    const [vb, ab] = prototypeLabel(b, ib)
    v = w * v + (1 - w) * vb
    ar = w * ar + (1 - w) * ab
    name = `${a.name} + ${b.name}`
  }
  const face = expressionFace(rest, aus, 1)
  const valid = []
  for (let f = 0; f < frames; f++) {
    const bs = face.map((x) => clamp01(x + frameNoise * r.normal()))
    if (bs[IDX.jawOpen] > MAX_JAW_OPEN) continue
    valid.push(indicesFromBlendshapes(bs))
  }
  if (!valid.length) return null
  const x = Object.fromEntries(INDEX_NAMES.map((k) => [k, median(valid.map((i) => i[k]))]))
  const clampLabel = (t) => Math.max(-1, Math.min(1, t))
  return { x, y: [clampLabel(v + labelNoise * r.normal()), clampLabel(ar + labelNoise * r.normal())], name }
}

/** Un jeu de n rafales (déterministe pour une graine donnée). */
export function makeDataset(n, seed, opts = {}) {
  const r = rng(seed)
  const out = []
  while (out.length < n) {
    const s = sampleBurst(r, opts)
    if (s) out.push(s)
  }
  return out
}

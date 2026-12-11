#!/usr/bin/env node
/**
 * Apprend le modèle valence / éveil maison et écrit app/src/services/mood/affectModel.json (HUMEUR-MAISON).
 * CPU seul, ≈ 1 min, aucune dépendance, aucun téléchargement, aucune image :
 *
 *   cd app && node scripts/mood/train-affect.mjs            # apprend, mesure, écrit le JSON
 *   cd app && node scripts/mood/train-affect.mjs --dry-run  # mesure sans écrire
 *
 * Jeux (graines fixes, donc reproductible) : apprentissage 30 000 rafales (graine 101) ; **tenu à part** 5 000
 * (graine 202, mêmes réglages, personnes et expressions jamais vues) ; **décalé** 5 000 (graine 303 : bruit des
 * images ×2, écart entre visages au repos ×1,5, 50 % de mélanges) pour voir la tenue hors des réglages d'apprentissage.
 * Références : l'a priori FACE_PRIOR (valence seule, faceMood.js) et une régression linéaire sur les mêmes indices.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { BLENDSHAPE_NAMES, INDEX_NAMES, PROTOTYPES, REST_FACE, expressionFace, indicesFromBlendshapes, makeDataset, prototypeLabel } from './affectSynth.mjs'
import { fitAffectModel, forward, metrics, ridgeFit } from './affectTrain.mjs'

const dry = process.argv.includes('--dry-run')
const OUT = new URL('../../src/services/mood/affectModel.json', import.meta.url)

/** Copie de FACE_PRIOR (faceMood.js, a priori fixe) pour la comparaison : valence = tanh(Σ poids × (indice − neutre)). */
const PRIOR = {
  neutral: { smile: 0.1, duchenne: 0.05, mouthFrown: 0.05, browDown: 0.15, browInnerUp: 0.1 },
  weights: { smile: 1.8, duchenne: 1.2, mouthFrown: -2, browDown: -0.8, browInnerUp: -0.6 },
}
const prior = (x) => [Math.tanh(Object.keys(PRIOR.weights).reduce((t, k) => t + PRIOR.weights[k] * (x[k] - PRIOR.neutral[k]), 0)), 0]

const round = (v, d = 5) => Math.round(v * 10 ** d) / 10 ** d
const roundModel = (m) => ({
  ...m,
  mean: m.mean.map((v) => round(v)),
  sd: m.sd.map((v) => round(v)),
  layers: m.layers.map(({ W, b }) => ({ W: W.map((row) => row.map((v) => round(v))), b: b.map((v) => round(v)) })),
})

const t0 = Date.now()
const train = makeDataset(30000, 101)
const heldOut = makeDataset(5000, 202)
const shifted = makeDataset(5000, 303, { frameNoise: 0.06, spread: 1.5, mixRate: 0.5 })
const model = roundModel(fitAffectModel(train, { hidden: 10, epochs: 40, seed: 7 }))
const lin = ridgeFit(train)

const evalOn = (set) => {
  const y = set.map((s) => s.y)
  const pick = (m) => ({
    valence: Object.fromEntries(Object.entries(m.valence).map(([k, v]) => [k, round(v, 3)])),
    arousal: Object.fromEntries(Object.entries(m.arousal).map(([k, v]) => [k, round(v, 3)])),
  })
  return {
    model: pick(metrics(set.map((s) => forward(model, s.x)), y)),
    linear: pick(metrics(set.map((s) => lin.predict(s.x)), y)),
    prior: { valence: pick(metrics(set.map((s) => prior(s.x)), y)).valence },
  }
}

// Prototypes purs à pleine intensité sur un visage au repos « moyen » : où le modèle les place.
const meanRest = BLENDSHAPE_NAMES.map((n) => REST_FACE[n.replace(/(Left|Right)$/, '')]?.[0] ?? 0)
const restIdx = indicesFromBlendshapes(meanRest)
const perPrototype = PROTOTYPES.map((p) => {
  const x = indicesFromBlendshapes(expressionFace(meanRest, p.aus, 1))
  const [v, a] = prototypeLabel(p)
  const [pv, pa] = forward(model, x)
  return { name: p.name, target: [round(v, 2), round(a, 2)], predicted: [round(pv, 2), round(pa, 2)], jawRejected: x.jawOpen > 0.5 }
})

const portraits = ['face-frontal', 'face-tilted'].map((f) => {
  const bs = JSON.parse(readFileSync(new URL(`../../android/app/src/test/resources/face/${f}.json`, import.meta.url), 'utf8')).blendshapes
  const [v, a] = forward(model, indicesFromBlendshapes(bs))
  return { image: `${f}.png`, valence: round(v, 3), arousal: round(a, 3) }
})

const report = { heldOut: evalOn(heldOut), shifted: evalOn(shifted), portraits, perPrototype, restIndices: restIdx }
const out = {
  version: 1,
  inputs: INDEX_NAMES,
  mean: model.mean,
  sd: model.sd,
  layers: model.layers,
  meta: {
    data: 'synthétique sans image : prototypes FACS / EMFACS → blendshapes MediaPipe → indices, étiquettes du circomplexe de Russell (app/scripts/mood/affectSynth.mjs)',
    sources: ['Ekman, Friesen & Hager 2002 (FACS)', 'Friesen & Ekman 1983 (EMFACS-7)', 'Matsumoto & Ekman 2008 (Scholarpedia)', 'Russell 1980 (circomplexe)', 'Turrisi et al. 2026 (blendshapes ↔ AU)', 'Dinges et al. 1998 (PERCLOS)'],
    architecture: '8 → 10 tanh → 2 tanh',
    train: { samples: train.length, seed: 101, epochs: 40 },
    metrics: { heldOut: report.heldOut.model, shifted: report.shifted.model },
  },
}

console.log(JSON.stringify(report, null, 1))
console.log(`\n${((Date.now() - t0) / 1000).toFixed(1)} s`)
if (!dry) {
  writeFileSync(OUT, `${JSON.stringify(out)}\n`)
  console.log(`écrit : ${OUT.pathname} (${JSON.stringify(out).length} octets)`)
}

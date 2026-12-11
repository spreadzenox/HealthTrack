import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  AU_TO_BLENDSHAPES, BLENDSHAPE_NAMES, INDEX_NAMES, MAX_JAW_OPEN, PROTOTYPES, expressionFace, indicesFromBlendshapes,
  makeDataset, prototypeLabel, restFace, rng, sampleBurst,
} from './affectSynth.mjs'
import { fitAffectModel, forward, metrics, ridgeFit } from './affectTrain.mjs'

const face = (name) =>
  JSON.parse(readFileSync(resolve(`android/app/src/test/resources/face/${name}.json`), 'utf8'))

describe('indices (copie de FaceIndices.fromBlendshapes)', () => {
  it('52 coefficients nommés comme MediaPipe', () => {
    expect(BLENDSHAPE_NAMES).toHaveLength(52)
    expect(BLENDSHAPE_NAMES[44]).toBe('mouthSmileLeft')
    expect(BLENDSHAPE_NAMES[25]).toBe('jawOpen')
  })

  it('même calcul que le natif sur le portrait de test', () => {
    const bs = face('face-frontal').blendshapes
    const i = indicesFromBlendshapes(bs)
    expect(i.smile).toBeCloseTo((bs[44] + bs[45]) / 2, 9)
    expect(i.duchenne).toBeCloseTo(Math.min(i.smile, (bs[7] + bs[8]) / 2), 9)
    expect(i.browDown).toBeCloseTo((bs[1] + bs[2]) / 2, 9)
    expect(i.browInnerUp).toBe(bs[3])
    expect(i.mouthFrown).toBeCloseTo((bs[30] + bs[31]) / 2, 9)
    expect(i.eyeOpen).toBeCloseTo(1 - (bs[9] + bs[10]) / 2, 9)
    expect(i.jawOpen).toBe(bs[25])
    expect(i.asymmetry).toBeCloseTo(Math.abs(bs[44] - bs[45]), 9)
    expect(Object.keys(i)).toEqual(INDEX_NAMES)
  })

  it('exemple du test Swift : sourire 0,7, joues 0,4 → duchenne 0,4', () => {
    const bs = new Array(52).fill(0)
    bs[44] = bs[45] = 0.7
    bs[7] = bs[8] = 0.4
    expect(indicesFromBlendshapes(bs).duchenne).toBeCloseTo(0.4, 9)
  })
})

describe('prototypes et étiquettes (Russell 1980)', () => {
  const byName = (n) => PROTOTYPES.find((p) => p.name === n)

  it('chaque AU utilisé a une correspondance en blendshapes', () => {
    for (const p of PROTOTYPES) {
      for (const k of Object.keys(p.aus)) expect(AU_TO_BLENDSHAPES[Number(k.replace('R', ''))]).toBeTruthy()
    }
  })

  it('quadrants attendus', () => {
    const [vj] = prototypeLabel(byName('joie'))
    const [vs, as] = prototypeLabel(byName('tristesse'))
    const [vp, ap] = prototypeLabel(byName('peur'))
    const [, af] = prototypeLabel(byName('fatigue'))
    const [vc, ac] = prototypeLabel(byName('calme'))
    expect(vj).toBeGreaterThan(0.8)
    expect(vs).toBeLessThan(-0.6)
    expect(as).toBeLessThan(-0.3)
    expect(vp).toBeLessThan(-0.3)
    expect(ap).toBeGreaterThan(0.7)
    expect(af).toBeLessThan(-0.6)
    expect(vc).toBeGreaterThan(0.3)
    expect(ac).toBeLessThan(0)
    expect(prototypeLabel(byName('neutre'))).toEqual([0, 0])
  })

  it('un sourire monte smile et duchenne, un froncement browDown', () => {
    const r = rng(1)
    const rest = restFace(r)
    const joy = indicesFromBlendshapes(expressionFace(rest, { 6: 1, 12: 1 }, 1))
    const anger = indicesFromBlendshapes(expressionFace(rest, { 4: 1, 7: 1 }, 1))
    const base = indicesFromBlendshapes(rest)
    expect(joy.smile - base.smile).toBeGreaterThan(0.5)
    expect(joy.duchenne).toBeGreaterThan(0.3)
    expect(anger.browDown - base.browDown).toBeGreaterThan(0.4)
  })

  it('mépris unilatéral : asymétrie du sourire', () => {
    const rest = new Array(52).fill(0)
    const i = indicesFromBlendshapes(expressionFace(rest, { R12: 0.5 }, 1))
    expect(i.asymmetry).toBeCloseTo(0.4, 9)
  })
})

describe('jeu synthétique', () => {
  it('déterministe pour une graine', () => {
    expect(makeDataset(50, 7)).toEqual(makeDataset(50, 7))
    expect(makeDataset(50, 7)).not.toEqual(makeDataset(50, 8))
  })

  it('valeurs dans [0, 1], étiquettes dans [−1, 1], bouche ouverte rejetée', () => {
    for (const s of makeDataset(500, 3)) {
      for (const k of INDEX_NAMES) {
        expect(s.x[k]).toBeGreaterThanOrEqual(0)
        expect(s.x[k]).toBeLessThanOrEqual(1)
      }
      expect(s.x.jawOpen).toBeLessThanOrEqual(MAX_JAW_OPEN)
      for (const t of s.y) expect(Math.abs(t)).toBeLessThanOrEqual(1)
    }
  })

  it('aucune image valide → pas de rafale', () => {
    const r = rng(1)
    const out = sampleBurst(r, { frames: 0 })
    expect(out).toBeNull()
  })
})

describe('apprentissage', () => {
  const train = makeDataset(3000, 11)
  const test = makeDataset(1000, 12)

  it('métriques : parfait = CCC 1, MAE 0', () => {
    const m = metrics([[0.1, 0.2], [0.5, -0.3], [-0.4, 0.1]], [[0.1, 0.2], [0.5, -0.3], [-0.4, 0.1]])
    expect(m.valence.mae).toBe(0)
    expect(m.valence.ccc).toBeCloseTo(1, 9)
    expect(m.arousal.ccc).toBeCloseTo(1, 9)
  })

  it('le petit MLP bat la régression linéaire et la moyenne sur un jeu tenu à part', () => {
    const model = fitAffectModel(train, { hidden: 8, epochs: 25, seed: 5 })
    const pred = test.map((s) => forward(model, s.x))
    const lin = ridgeFit(train)
    const m = metrics(pred, test.map((s) => s.y))
    const ml = metrics(test.map((s) => lin.predict(s.x)), test.map((s) => s.y))
    expect(m.valence.ccc).toBeGreaterThan(0.6)
    expect(m.arousal.ccc).toBeGreaterThan(0.4)
    expect(m.valence.mae).toBeLessThanOrEqual(ml.valence.mae + 0.01)
  }, 30000)
})

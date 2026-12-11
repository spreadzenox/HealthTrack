import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import model from './affectModel.json'
import { AFFECT_INPUTS, HSEMOTION_TRACES, predictAffect, withHomeAffect } from './affectModel'

const NEUTRAL = { smile: 0.06, duchenne: 0.01, browDown: 0.15, browInnerUp: 0.03, mouthFrown: 0.03, eyeOpen: 0.9, jawOpen: 0.01, asymmetry: 0.01 }

const portrait = (name) => {
  const bs = JSON.parse(readFileSync(resolve(`android/app/src/test/resources/face/${name}.json`), 'utf8')).blendshapes
  const m = (a, b) => (bs[a] + bs[b]) / 2
  const smile = m(44, 45)
  return {
    smile, duchenne: Math.min(smile, m(7, 8)), browDown: m(1, 2), browInnerUp: bs[3], mouthFrown: m(30, 31),
    eyeOpen: 1 - m(9, 10), jawOpen: bs[25], asymmetry: Math.abs(bs[44] - bs[45]), yaw: 2,
  }
}

describe('modèle valence / éveil maison', () => {
  it('quelques Ko, entrées = indices de la rafale, provenance synthétique', () => {
    expect(model.inputs).toEqual(AFFECT_INPUTS)
    expect(AFFECT_INPUTS).toEqual(['smile', 'duchenne', 'browDown', 'browInnerUp', 'mouthFrown', 'eyeOpen', 'jawOpen', 'asymmetry'])
    const params = model.layers.reduce((s, l) => s + l.W.length * l.W[0].length + l.b.length, 0)
    expect(params).toBeLessThan(400)
    expect(JSON.stringify(model).length).toBeLessThan(16000)
    expect(model.meta.data).toMatch(/synthétique/)
    expect(JSON.stringify(model.meta.sources)).not.toMatch(/AffectNet|Aff-Wild|FER2013|RAF-DB|HSEmotion/)
  })

  it('null sans aucun indice d’expression', () => {
    expect(predictAffect(null)).toBeNull()
    expect(predictAffect({ yaw: 3, light: 0.5 })).toBeNull()
  })

  it('dans [−1, 1], indices manquants remplacés par la moyenne', () => {
    const out = predictAffect({ smile: 0.5 })
    expect(Math.abs(out.valence)).toBeLessThanOrEqual(1)
    expect(Math.abs(out.arousal)).toBeLessThanOrEqual(1)
  })

  it('sens attendus : sourire des yeux > neutre > tristesse ; yeux mi-clos = calme ; sourcils levés = éveil', () => {
    const n = predictAffect(NEUTRAL)
    const joy = predictAffect({ ...NEUTRAL, smile: 0.75, duchenne: 0.5, eyeOpen: 0.75 })
    const sad = predictAffect({ ...NEUTRAL, browInnerUp: 0.6, browDown: 0.5, mouthFrown: 0.5 })
    const tired = predictAffect({ ...NEUTRAL, eyeOpen: 0.4 })
    const surprised = predictAffect({ ...NEUTRAL, browInnerUp: 0.7, eyeOpen: 0.97, jawOpen: 0.3 })
    expect(joy.valence).toBeGreaterThan(n.valence + 0.4)
    expect(sad.valence).toBeLessThan(n.valence - 0.2)
    expect(tired.arousal).toBeLessThan(n.arousal - 0.2)
    expect(surprised.arousal).toBeGreaterThan(n.arousal + 0.3)
    expect(Math.abs(n.valence)).toBeLessThan(0.3)
  })

  it('portraits du domaine public (NASA) : visage posé, ni très positif ni très négatif', () => {
    for (const f of ['face-frontal', 'face-tilted']) {
      const out = predictAffect(portrait(f))
      expect(Math.abs(out.valence)).toBeLessThan(0.4)
      expect(Math.abs(out.arousal)).toBeLessThan(0.4)
    }
  })
})

describe('withHomeAffect', () => {
  const burst = {
    type: 'face_burst', at: '2026-12-01T08:00:00Z',
    payload: {
      trigger: 'unlock', frames: 3, valid: 3,
      values: { ...NEUTRAL, yaw: 4, light: 0.5, valence: 0.9, arousal: 0.8, affectGap: 0.1, affectFrames: 3, affectModels: 2, exHappiness: 0.7, exSadness: 0.1 },
    },
  }

  it('remplace la valence / l’éveil de HSEmotion par ceux du modèle maison et retire leurs traces', () => {
    const out = withHomeAffect(burst)
    const v = out.payload.values
    const expected = predictAffect(NEUTRAL)
    expect(v.valence).toBeCloseTo(expected.valence, 9)
    expect(v.arousal).toBeCloseTo(expected.arousal, 9)
    for (const k of ['affectGap', 'affectFrames', 'affectModels', 'exHappiness', 'exSadness']) expect(v).not.toHaveProperty(k)
    expect(v.yaw).toBe(4)
    expect(v.light).toBe(0.5)
    expect(HSEMOTION_TRACES).toEqual(expect.arrayContaining(['affectFrames', 'affectGap', 'affectModels', 'exHappiness', 'exNeutral']))
    expect(HSEMOTION_TRACES).toHaveLength(11)
  })

  it('lecture sans valence (cas courant sans HSEmotion) : valence / éveil maison ajoutés', () => {
    const b = { ...burst, payload: { ...burst.payload, values: { ...NEUTRAL, smile: 0.7, duchenne: 0.5 } } }
    const v = withHomeAffect(b).payload.values
    expect(v.valence).toBeGreaterThan(0.3)
    expect(v.smile).toBe(0.7)
  })

  it('une valence posée sans trace HSEmotion (jeu d’essai) est gardée', () => {
    const b = { ...burst, payload: { ...burst.payload, values: { smile: 0.1, valence: -0.4, arousal: 0.2 } } }
    expect(withHomeAffect(b)).toBe(b)
  })

  it('ne modifie pas l’entrée stockée et rend toujours le même objet pour une même entrée', () => {
    const out = withHomeAffect(burst)
    expect(burst.payload.values.valence).toBe(0.9)
    expect(withHomeAffect(burst)).toBe(out)
    expect(out.at).toBe(burst.at)
  })

  it('sans indice d’expression : valence / éveil HSEmotion retirés, rien à la place', () => {
    const b = { ...burst, payload: { ...burst.payload, values: { yaw: 1, valence: 0.4, arousal: 0.1, affectFrames: 2 } } }
    expect(withHomeAffect(b).payload.values).toEqual({ yaw: 1 })
  })
})

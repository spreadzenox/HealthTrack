import { describe, it, expect } from 'vitest'
import { faceModelTag } from './modelName'
import { describeFaceMood, faceMoodEstimate } from './faceMood'
import { modelLabel } from '../today'

const PLAY = { aiModelName: false }
const SIDELOAD = { aiModelName: true }

/** POL-PLAY-100 : aucun nom de modèle visible dans la variante play (décision du 31/10), visage compris. */
describe('nom technique des modèles du visage', () => {
  it('« (Halcya VA 1) » en sideload, rien en play', () => {
    expect(faceModelTag(SIDELOAD)).toBe(' (Halcya VA 1)')
    expect(faceModelTag(PLAY)).toBe('')
  })

  it('libellé du modèle de la carte Bien-être', () => {
    expect(modelLabel('va', SIDELOAD)).toBe('modèle valence / éveil maison (Halcya VA 1)')
    expect(modelLabel('va', PLAY)).toBe('modèle valence / éveil maison')
    expect(modelLabel('personal', PLAY)).toBe('calibré sur vos notes')
    expect(modelLabel('autre', PLAY)).toBe('autre')
  })

  it('explications de l’estimation (carte Lecture du visage)', () => {
    const burst = (h, values) => ({ type: 'face_burst', source: 'face_sense', at: new Date(2026, 9, 19, h).toISOString(),
      payload: { v: 1, trigger: 'unlock', frames: 3, valid: 3, values } })
    const face = { smile: 0.4, duchenne: 0.2, browDown: 0.1 }
    const est = faceMoodEstimate([burst(8, face), burst(12, face)], { now: new Date(2026, 9, 19, 22) })
    expect(est.model).toBe('va')
    const all = (f) => (describeFaceMood(est, { features: f }) || []).join(' ')
    expect(all(PLAY)).not.toMatch(/Halcya VA|HSEmotion/)
    expect(all(SIDELOAD)).toMatch(/Halcya VA 1/)
  })
})

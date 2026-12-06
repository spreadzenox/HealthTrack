import { describe, expect, it } from 'vitest'
import { GIFT_LAYER_ORDER, STILL_SEASONS, STILL_STAGES, giftLayerKeys, stillKey, stillName, stillStage } from './stills.js'

describe('images fixes de la scène (palier bas)', () => {
  it('étape de croissance : la plus grande atteinte', () => {
    expect(stillStage(null)).toBe(0)
    expect(stillStage(Number.NaN)).toBe(0)
    expect(stillStage(29)).toBe(0)
    expect(stillStage(30)).toBe(30)
    expect(stillStage(45)).toBe(30)
    expect(stillStage(89)).toBe(30)
    expect(stillStage(400)).toBe(90)
  })

  it('une image par étape et par saison, la nuit à part', () => {
    expect(stillKey({ days: 50, season: 'hiver' })).toBe('j30-hiver')
    expect(stillKey({ days: 3, season: 'automne' })).toBe('j0-automne')
    expect(stillKey({ days: 120, season: 'inconnue' })).toBe('j90-printemps-ete')
    expect(stillKey({ days: 120, season: 'hiver', night: true })).toBe('nuit')
  })

  it('le soir, entre la tombée de la nuit et le coucher : îlot sombre, Pilou éveillé (STILL-SOIR)', () => {
    expect(stillKey({ days: 50, season: 'hiver', evening: true })).toBe('soir')
    expect(stillKey({ days: 50, season: 'hiver', evening: true, night: true })).toBe('nuit')
  })

  it('les 14 images existent dans le dépôt', async () => {
    const files = import.meta.glob('./stills/*.webp')
    const names = Object.keys(files).map((f) => f.replace('./stills/', '').replace('.webp', '')).sort()
    const expected = ['nuit', 'soir', ...STILL_STAGES.flatMap((d) => STILL_SEASONS.map((s) => stillName(d, s)))].sort()
    expect(names).toEqual(expected)
  })
})

describe('calques des cadeaux sur l’image fixe (POLISH-SIM-228b)', () => {
  it('l’ordre des calques est celui des jours (GIFT_ITEMS)', async () => {
    const { GIFT_ITEMS } = await import('./gifts.js')
    expect(GIFT_LAYER_ORDER).toEqual(GIFT_ITEMS)
  })

  it('les cadeaux reçus, dans l’ordre des jours ; rien au-delà de 30 jours', () => {
    expect(giftLayerKeys('j0-automne', ['lanterne', 'arbuste', 'inconnu'])).toEqual(['j0-automne--arbuste', 'j0-automne--lanterne'])
    expect(giftLayerKeys('nuit', ['echarpe'])).toEqual(['nuit--echarpe'])
    expect(giftLayerKeys('soir', ['nuage', 'arc-en-ciel'])).toEqual(['soir--nuage', 'soir--arc-en-ciel'])
    expect(giftLayerKeys('j30-hiver', ['arbuste'])).toEqual([])
    expect(giftLayerKeys('j0-hiver', undefined)).toEqual([])
  })

  it('chaque calque possible existe dans le dépôt', () => {
    const files = import.meta.glob('./stills/cadeaux/*.webp')
    const names = new Set(Object.keys(files).map((f) => f.replace('./stills/cadeaux/', '').replace('.webp', '')))
    const keys = ['soir', 'nuit', ...STILL_SEASONS.map((s) => stillName(0, s))]
    const missing = keys.flatMap((k) => giftLayerKeys(k, GIFT_LAYER_ORDER)).filter((n) => !names.has(n))
    expect(missing).toEqual([])
  })
})

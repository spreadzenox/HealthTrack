import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'

const read = (f) => readFileSync(resolve(process.cwd(), f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const body = (css, selector) =>
  [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)]
    .filter(([, sel]) => sel.split(',').map((s) => s.trim()).includes(selector))
    .map(([, , b]) => b)
    .join(';')
const px = (b, prop) => Number((b.match(new RegExp(`(?:^|;|\\s)${prop}:\\s*(-?\\d+)px`)) || [])[1])

// Revue en captures du 07/12 04:30 (POLISH-REVUE-13) : dans Données › Tendances, la croix qui retire une mesure
// (« Retirer Bien-être ») ne se touchait que sur 24 × 24 px. Elle garde sa taille à l'écran ; un débord invisible
// porte la zone de toucher à 44 px, sans déborder sur la puce voisine (6 px d'écart).
describe('Tendances : croix « Retirer » d’une mesure, cible de 44 px (POLISH-REVUE-13)', () => {
  const css = read('src/components/TrendsViewer.css')
  const b = body(css, '.trends-chip-remove')
  const w = px(b, 'width')
  const h = px(b, 'height')
  const after = body(css, '.trends-chip-remove::after')

  it('la croix reste petite à l’écran', () => {
    expect(w).toBeLessThanOrEqual(24)
    expect(h).toBeLessThanOrEqual(24)
  })

  it('son débord invisible porte la cible à au moins 44 × 44 px', () => {
    expect(b).toMatch(/position:\s*relative/)
    expect(after).toMatch(/position:\s*absolute/)
    expect(after).toMatch(/content:\s*['"]{2}/)
    expect(w - px(after, 'left') - px(after, 'right')).toBeGreaterThanOrEqual(44)
    expect(h - px(after, 'top') - px(after, 'bottom')).toBeGreaterThanOrEqual(44)
  })

  it('le débord ne passe pas sur la puce voisine', () => {
    // La croix finit 4 px avant le bord de sa puce (padding 10 px, marge −6 px) ; l'écart entre puces est de 6 px.
    expect(-px(after, 'right')).toBeLessThanOrEqual(4 + 3)
  })
})

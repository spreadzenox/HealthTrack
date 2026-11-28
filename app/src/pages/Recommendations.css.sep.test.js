import { describe, it, expect } from 'vitest'
import process from 'node:process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// POLISH-320-SEP (28/11) : à 320 px, « Alimentation · 18 repas en 14 jours » passe à la ligne et la seconde ligne
// commençait par un point orphelin. Le point est un élément à part, décalé à gauche de sa largeur : en milieu de
// ligne il occupe la marge laissée par le nom ; en début de ligne il sort de l'étiquette, qui le coupe.
const css = readFileSync(join(process.cwd(), 'src/pages/Recommendations.css'), 'utf8')
const rule = (selector) =>
  css.match(new RegExp(`(?:^|\\n)${selector.replace(/\./g, '\\.')}\\s*\\{([^}]*)\\}`))?.[1] ?? ''

describe('Par famille : le point qui sépare le nom de la valeur habituelle', () => {
  it('l’étiquette coupe ce qui dépasse à gauche', () => {
    expect(rule('.reco-family-label')).toMatch(/overflow:\s*hidden/)
  })

  it('le nom réserve la largeur du point, la valeur recule d’autant, le point a cette largeur', () => {
    expect(rule('.reco-family-title')).toMatch(/margin-right:\s*var\(--reco-sep\)/)
    expect(rule('.reco-family-usual')).toMatch(/margin-left:\s*calc\(-1 \* var\(--reco-sep\)\)/)
    const sep = rule('.reco-family-sep')
    expect(sep).toMatch(/display:\s*inline-block/)
    expect(sep).toMatch(/width:\s*var\(--reco-sep\)/)
  })
})

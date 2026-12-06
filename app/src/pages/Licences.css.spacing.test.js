import { describe, it, expect } from 'vitest'
import process from 'node:process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// POLISH-REVUE-8 (06/12) : dans Réglages › Licences, la note d'une ligne (« Code source : … », « doi:… ») était
// séparée de son nom par un grand blanc quand le nom tenait sur une ligne, et collée quand il passait à la ligne.
// Le lien de la licence a une cible tactile de 44 px : elle faisait la hauteur de la première ligne de l'élément.
// Il garde ses 44 px, pris dans la marge intérieure de la ligne, et ne grandit plus la ligne.
const css = readFileSync(join(process.cwd(), 'src/pages/Licences.css'), 'utf8')
const rule = (selector) =>
  css.match(new RegExp(`(?:^|\\n)${selector.replace(/\./g, '\\.')}\\s*\\{([^}]*)\\}`))?.[1] ?? ''
const px = (body, prop) => Number(body.match(new RegExp(`${prop}:\\s*(-?\\d+)px`))?.[1])

describe('Licences : le lien de la licence ne grandit pas la ligne', () => {
  it('garde sa cible de 44 px', () => {
    expect(rule('a.licences-tag')).toMatch(/min-height:\s*var\(--tap-min\)/)
  })

  it('la prend dans la marge intérieure de la ligne, en haut comme en bas', () => {
    const padding = px(rule('.licences-list li').replace(/padding:\s*(\d+)px\s+\d+px/, 'padding-block: $1px'), 'padding-block')
    expect(padding).toBeGreaterThan(0)
    expect(px(rule('a.licences-tag'), 'margin-block')).toBe(-padding)
  })
})

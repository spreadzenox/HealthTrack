import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const SRC = join(import.meta.dirname, '..')
const TOKENS = readFileSync(join(import.meta.dirname, 'tokens.css'), 'utf8')

/** Variables `--nom: #hex` d'un bloc du fichier de tokens. */
function block(selector) {
  const start = TOKENS.indexOf(`${selector} {`)
  const body = TOKENS.slice(start, TOKENS.indexOf('\n}', start))
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]))
}
const LIGHT = block(':root')
const DARK = { ...LIGHT, ...block(":root[data-theme='dark']") }

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

/** Couples texte / fond utilisés par l'app (journal/DESIGN.md § 3). */
const TEXT_ON = {
  'color-bg': ['color-ink', 'color-ink-2', 'color-brand', 'color-ok', 'color-warn', 'color-alert', 'color-danger', 'color-info', 'color-violet'],
  'color-surface': ['color-ink', 'color-ink-2', 'color-brand', 'color-ok', 'color-warn', 'color-alert', 'color-danger', 'color-info', 'color-violet'],
  'color-brand': ['color-on-brand'],
  'color-badge': ['color-on-badge'],
  'mint-bg': ['mint-text', 'mint-label', 'color-ink', 'color-ink-2'],
  'peach-bg': ['peach-text', 'peach-label', 'color-ink', 'color-ink-2'],
  'honey-bg': ['honey-text', 'honey-label', 'color-ink', 'color-ink-2'],
  'lilac-bg': ['lilac-text', 'lilac-bar', 'lilac-label', 'color-ink', 'color-ink-2'],
  'night-bg': ['night-text', 'night-label', 'color-ink', 'color-ink-2'],
  'rose-bg': ['rose-text', 'rose-label', 'color-ink', 'color-ink-2'],
  'stone-bg': ['stone-text', 'stone-label', 'color-ink', 'color-ink-2'],
}

/** Les thèmes de la leçon 12 (AUJ-8), et le miel des habitudes (refonte étape 4) : fond, texte, étiquette (ou barre) et rail. */
const THEMES = { mint: 'label', peach: 'label', honey: 'label', lilac: 'bar', night: 'label', rose: 'label', stone: 'label' }

describe('tokens de design', () => {
  it('reprennent les couleurs validées par le propriétaire (fond crème de la refonte, 14/11)', () => {
    expect(LIGHT).toMatchObject({
      'color-bg': '#fff8f0', 'color-surface': '#f8efe4', 'color-border': '#eadfd1',
      'color-ink': '#10231d', 'color-ink-2': '#4a5e57', 'color-brand': '#0b7a5e',
      'mint-bg': '#e3f5ee', 'peach-bg': '#ffebdd', 'honey-bg': '#fff3d1', 'honey-text': '#5a4520', 'honey-label': '#7a5200', 'honey-track': '#eecb6c', 'lilac-bg': '#ece9ff', 'color-badge': '#c2410c',
      'accent-amber': '#ffb84d', 'accent-mint': '#5ee0b5',
    })
  })

  for (const [name, theme] of [['clair', LIGHT], ['sombre', DARK]]) {
    it(`gardent un contraste ≥ 4,5:1 pour chaque couple texte / fond (thème ${name})`, () => {
      const faibles = []
      for (const [bg, fgs] of Object.entries(TEXT_ON)) {
        for (const fg of fgs) {
          const c = contrast(theme[fg], theme[bg])
          if (c < 4.5) faibles.push(`${fg} sur ${bg} : ${c.toFixed(2)}`)
        }
      }
      expect(faibles).toEqual([])
    })

    it(`donnent à chaque thème un rail visible et une barre lisible dessus (thème ${name})`, () => {
      for (const [t, strong] of Object.entries(THEMES)) {
        expect(theme[`${t}-track`], t).toBeDefined()
        expect(contrast(theme[`${t}-track`], theme[`${t}-bg`]), t).toBeGreaterThanOrEqual(1.4)
        expect(contrast(theme[`${t}-${strong}`], theme[`${t}-track`]), t).toBeGreaterThanOrEqual(3)
      }
    })

    it(`peignent les galets du cairn d'une couleur vive, pas de celle du texte (thème ${name})`, () => {
      // POLISH-CAIRN-TEINTE : avec l'étiquette (#8a3a12), le gros galet de l'Alimentation faisait une tache brune.
      // SPEC comprendre (accessoires) : pêche #FF9C66, bleu nuit #5D78D6, lilas #9D8BF7.
      expect(LIGHT).toMatchObject({ 'peach-pebble': '#ff9c66', 'night-pebble': '#5d78d6', 'lilac-pebble': '#9d8bf7' })
      for (const t of ['peach', 'night', 'lilac', 'honey', 'stone']) {
        expect(theme[`${t}-pebble`], t).toBeDefined()
        expect(theme[`${t}-pebble`], t).not.toBe(theme[`${t}-label`])
        expect(contrast(theme[`${t}-pebble`], theme['color-bg']), t).toBeGreaterThanOrEqual(1.5)
      }
    })

    it(`donnent à chaque thème une étiquette et un rail, peints par le cairn des familles (thème ${name})`, () => {
      // POLISH-SIM-145 : Cairn.jsx peint `var(--<teinte>-label)` ; une variable absente donnait un galet noir.
      for (const t of Object.keys(THEMES)) {
        expect(theme[`${t}-label`], `${t}-label`).toBeDefined()
        expect(theme[`${t}-track`], `${t}-track`).toBeDefined()
      }
    })

    it(`dessinent un rail de progression lilas visible (thème ${name})`, () => {
      // La barre « Vos analyses arrivent dans N jours » est vide au jour 1 : seul son rail se voit.
      expect(theme['lilac-track']).toBeDefined()
      expect(contrast(theme['lilac-track'], theme['lilac-bg'])).toBeGreaterThanOrEqual(1.4)
      expect(contrast(theme['lilac-bar'], theme['lilac-track'])).toBeGreaterThanOrEqual(3)
    })

    it(`gardent le texte d'un bouton secondaire touché lisible sur son fond teinté (thème ${name}, POLISH-CONTRASTE-FOCUS)`, () => {
      // Après un toucher, le bouton reste « survolé » : fond teinté de la marque, texte de la règle :hover.
      const css = readFileSync(join(SRC, 'App.css'), 'utf8')
      const rule = css.slice(css.indexOf('.btn-secondary:hover'), css.indexOf('}', css.indexOf('.btn-secondary:hover')))
      const alpha = Number(rule.match(/rgba\(var\(--brand-rgb\),\s*([\d.]+)\)/)[1])
      const alias = { accent: 'color-brand', 'accent-dim': 'color-ok' }
      const textVar = rule.match(/\bcolor:\s*var\(--([\w-]+)\)/)?.[1] ?? 'accent'
      const text = theme[alias[textVar] ?? textVar]
      const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
      const [b, s] = [hex(theme['color-brand']), hex(theme['color-surface'])]
      const tinted = '#' + b.map((v, i) => Math.round(v * alpha + s[i] * (1 - alpha)).toString(16).padStart(2, '0')).join('')
      expect(contrast(text, tinted)).toBeGreaterThanOrEqual(4.5)
    })
  }

  it('sont la seule source de couleurs des feuilles de style', () => {
    const files = []
    const walk = (dir) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f)
        if (statSync(p).isDirectory()) walk(p)
        else if (p.endsWith('.css') && !p.endsWith('tokens.css')) files.push(p)
      }
    }
    walk(SRC)
    const brutes = []
    for (const file of files) {
      readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
        const code = line.replace(/\/\*.*?\*\//g, '')
        if (/#[0-9a-f]{3,8}\b|rgba?\(\s*\d|hsla?\(|(?<![\w-])(white|black)(?![\w-])/i.test(code)) {
          brutes.push(`${relative(SRC, file)}:${i + 1}  ${line.trim()}`)
        }
      })
    }
    expect(brutes).toEqual([])
  })
})

import { describe, it, expect } from 'vitest'
import process from 'node:process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// POLISH-REVUE-11 (07/12) : dans Paramètres › Calories du jour, « Proposer un repère » touchait presque la case
// « Compter mes calories » (4 px), quand le réglage du repère, lui, s'en écarte de 12 px. Le bouton prend le même
// écart que la rangée − / + qui le remplace une fois le repère choisi.
const read = (path) => readFileSync(join(process.cwd(), path), 'utf8')
const css = read('src/App.css')
const jsx = read('src/components/CalorieGoalSetting.jsx')
const rule = (selector) =>
  css.match(new RegExp(`(?:^|\\n)${selector.replace(/\./g, '\\.')}\\s*\\{([^}]*)\\}`))?.[1] ?? ''

describe('Calories du jour : « Proposer un repère » s’écarte de la case', () => {
  it('le bouton porte sa classe', () => {
    expect(jsx).toMatch(/className="btn btn-secondary calorie-goal-propose"[^>]*>Proposer un repère</)
  })

  it('même écart au-dessus que la rangée du repère', () => {
    const rowTop = Number(rule('.calorie-goal-row').match(/margin:\s*(\d+)px/)?.[1])
    expect(rowTop).toBe(12)
    expect(rule('.calorie-goal-propose')).toMatch(new RegExp(`margin-top:\\s*${rowTop}px`))
  })
})

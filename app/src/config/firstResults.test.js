import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { FIRST_RESULTS_DAY, FIRST_SCORE_DAY, GUT_PISTES_MIN_SYMPTOM_DAYS, nextMilestone, milestoneSteps } from './firstResults'
import { UNLOCK_DAYS, DIGESTION_MIN_SYMPTOM_DAYS } from '../services/analysisResults'
import { TRIAL_DAYS } from '../services/trials'
import { GUT_PISTES_MIN_NOTE_DAYS, PISTES_MIN_DAYS } from '../services/today'

const SRC = join(import.meta.dirname, '..')
const files = (dir, out = []) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) files(p, out)
    else if (/\.jsx?$/.test(p) && !/\.test\./.test(p)) out.push(p)
  }
  return out
}

describe('calendrier unique des premiers résultats (ACC-10)', () => {
  it('jour 14 pour le bien-être, jour 28 pour la digestion, partout la même constante', () => {
    expect(FIRST_RESULTS_DAY).toEqual({ wellbeing: 14, digestion: 28 })
    expect(UNLOCK_DAYS.wellbeing.short).toBe(FIRST_RESULTS_DAY.wellbeing)
    expect(UNLOCK_DAYS.digestion.short).toBe(FIRST_RESULTS_DAY.digestion)
    expect(PISTES_MIN_DAYS).toBe(FIRST_RESULTS_DAY.wellbeing)
    expect(GUT_PISTES_MIN_NOTE_DAYS).toBe(FIRST_RESULTS_DAY.digestion)
  })

  it('aucun texte ne promet les pistes vers le 21e jour (ancien délai)', () => {
    const hits = files(SRC).filter((f) => /<Ordinal n=\{21\}|vers le 21|pistes[^.]{0,40}21 jours/.test(readFileSync(f, 'utf8'))).map((f) => relative(SRC, f))
    expect(hits).toEqual([])
  })
})

describe('une seule échéance par objectif (PROP-SIM-22)', () => {
  it('les seuils ne changent pas', () => {
    expect(FIRST_SCORE_DAY).toEqual({ wellbeing: 7, digestion: 14 })
    expect(GUT_PISTES_MIN_SYMPTOM_DAYS).toBe(DIGESTION_MIN_SYMPTOM_DAYS)
    expect(TRIAL_DAYS).toBe(10)
  })

  it('bien-être : premier score au 7e jour noté, puis pistes au 14e', () => {
    expect(nextMilestone('wellbeing', 0)).toEqual({ step: 'score', left: 7, have: 0, need: 7, text: 'Premier score dans 7 jours notés' })
    expect(nextMilestone('wellbeing', 6).text).toBe('Premier score dans 1 jour noté')
    expect(nextMilestone('wellbeing', 7)).toEqual({ step: 'pistes', left: 7, have: 7, need: 14, text: 'Vos pistes dans 7 jours notés' })
    expect(nextMilestone('wellbeing', 13).text).toBe('Vos pistes dans 1 jour noté')
    expect(nextMilestone('wellbeing', 14, 0)).toMatchObject({ step: 'done', text: null })
  })

  it('digestion : score au 14e, pistes au 28e, puis les 5 jours de gêne seulement s’ils manquent', () => {
    expect(nextMilestone('digestion', 2)).toMatchObject({ step: 'score', left: 12, have: 2, need: 14, text: 'Premier score dans 12 jours notés' })
    expect(nextMilestone('digestion', 14, 0)).toMatchObject({ step: 'pistes', left: 14, have: 14, need: 28, text: 'Vos pistes dans 14 jours notés' })
    expect(nextMilestone('digestion', 28, 3)).toMatchObject({ step: 'symptoms', left: 2, text: 'Encore 2 jours avec une gêne pour vos pistes' })
    expect(nextMilestone('digestion', 30, 4).text).toBe('Encore 1 jour avec une gêne pour vos pistes')
    expect(nextMilestone('digestion', 28, 5)).toMatchObject({ step: 'done', text: null })
    // Avant le 28e jour, la condition de gêne ne se dit pas
    expect(nextMilestone('digestion', 20, 0).step).toBe('pistes')
  })

  it('« Comment c’est calculé » liste toutes les étapes, l’étape en cours marquée', () => {
    const steps = milestoneSteps('digestion', 2, 0)
    expect(steps.map((s) => [s.id, s.day, s.current])).toEqual([['score', 14, true], ['pistes', 28, false], ['essai', null, false]])
    expect(steps[1].detail).toContain('au moins 5 jours avec une gêne ou une douleur notée')
    expect(milestoneSteps('digestion', 28, 2).find((s) => s.current).id).toBe('pistes')
    expect(milestoneSteps('wellbeing', 9).find((s) => s.current).id).toBe('pistes')
    expect(milestoneSteps('wellbeing', 20).find((s) => s.current).id).toBe('essai')
  })

  it('aucun texte ne redonne deux échéances à la fois ni la condition de gêne hors de nextMilestone', () => {
    const own = join(SRC, 'config', 'firstResults.js')
    const re = /Pistes au <Ordinal|pistes au <Ordinal|pistes après \$\{|ses pistes après|dont 5 avec une gêne|Il faut aussi [^.]{0,80}jours avec une gêne|des pistes après|Digestion : \$\{SD\} et|premier score demain/
    const hits = files(SRC).filter((f) => f !== own && re.test(readFileSync(f, 'utf8'))).map((f) => relative(SRC, f))
    expect(hits).toEqual([])
  })
})

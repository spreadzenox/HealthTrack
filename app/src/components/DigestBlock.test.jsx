import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import DigestBlock from './DigestBlock'

const NOW = new Date()
const dayAt = (daysAgo, h = 10) => {
  const d = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() - daysAgo, h)
  return d.toISOString()
}
const note = (daysAgo, level = 'calm', h = 10) => ({ type: 'gut', at: dayAt(daysAgo, h), payload: { level } })

const wrap = (props) => render(
  <BrowserRouter><DigestBlock onNote={vi.fn()} summary={null} read={async () => []} {...props} /></BrowserRouter>,
)

describe('readGutNotes (POLISH-SIM-32)', () => {
  it('lit toutes les notes digestives, comme Analyses, pas seulement les 42 derniers jours', async () => {
    await import('fake-indexeddb/auto')
    const { createEntry: addEntry } = await import('../storage/localHealthStorage')
    const { readGutNotes } = await import('../services/gutNotes')
    await addEntry({ type: 'gut', source: 'manual', at: dayAt(60), payload: { level: 'calm' } })
    await addEntry({ type: 'gut', source: 'manual', at: dayAt(2), payload: { level: 'pain' } })
    const notes = await readGutNotes()
    expect(notes.map((n) => n.payload.level).sort()).toEqual(['calm', 'pain'])
  })
})

describe('DigestBlock (AUJ-4)', () => {
  it('avant les analyses : le compte à rebours, ce qu’elles cherchent, N sur 28 et « Noter ma digestion »', async () => {
    const onNote = vi.fn()
    wrap({ onNote, read: async () => [note(1), note(2), note(3, 'pain')] })
    expect(await screen.findByRole('heading', { name: 'Encore 25 jours notés avant vos pistes digestives' })).toBeInTheDocument()
    expect(screen.getByText(/cherchera quels facteurs sont statistiquement liés à votre confort digestif\./)).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    // POLISH-SIM-32 : quelle fenêtre ? Aucune : tous les jours notés comptent, d'affilée ou non
    // POLISH-COMPTE-SUR : « 3 sur 28 », comme la carte d'Objectifs
    expect(screen.getByText('3').parentElement).toHaveTextContent('3 sur 28 jours notés, pas forcément d’affilée')
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3')
    // POLISH-SIM-102, UPG-7 : les deux paliers nommés, comme dans Objectifs
    // R29-ORDINAL : les ordinaux passent par <Ordinal> (exposant), le texte se lit sur le paragraphe entier
    const steps = document.querySelector('.digest-steps')
    expect(steps.textContent).toBe('Premier score au 14e jour noté, pistes au 28e.')
    expect(steps.querySelectorAll('.ordinal sup')).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: 'Noter ma digestion' }))
    expect(onNote).toHaveBeenCalled()
  })

  it('POLISH-SIM-102 : après 14 jours notés, le score est dans Objectifs, les pistes au 28e', async () => {
    wrap({ read: async () => Array.from({ length: 15 }, (_, i) => note(i + 1)) })
    await screen.findByRole('heading', { name: 'Encore 13 jours notés avant vos pistes digestives' })
    expect(document.querySelector('.digest-steps').textContent).toBe('Votre score de confort est dans Objectifs. Pistes au 28e jour noté.')
    expect(document.body.textContent).not.toMatch(/Premier score au 14e/)
  })

  it('ni délais, ni correction statistique, ni minimum', async () => {
    wrap({ read: async () => [note(1)] })
    await screen.findByRole('heading')
    expect(document.body.textContent).not.toMatch(/Benjamini|délai|minimum|0–4 h/)
  })

  it('les notes du jour sur un petit graphique, rien sans note du jour', async () => {
    const { unmount } = wrap({ read: async () => [note(0, 'calm', 9), note(0, 'discomfort', 14), note(2)] })
    const chart = await screen.findByRole('link', { name: /Vos notes du jour : Calme, Gêne/ })
    // AUJ-9 : il ouvre Journal › Tendances sur le confort digestif
    expect(chart).toHaveAttribute('href', '/tendances?mesure=digestion')
    unmount()
    wrap({ read: async () => [note(2)] })
    await screen.findByRole('heading')
    expect(screen.queryByRole('link', { name: /Vos notes du jour/ })).toBeNull()
  })

  it('POLISH-SIM-68 : le bilan du jour se lit ici, celui d’hier non', async () => {
    const dayNote = (daysAgo, level) => ({ type: 'gut', at: dayAt(daysAgo, 20), payload: { level, scope: 'day' } })
    const { unmount } = wrap({ read: async () => [note(1, 'pain'), dayNote(0, 'discomfort')] })
    expect(await screen.findByText('Bilan du jour : Gêne')).toBeInTheDocument()
    unmount()
    wrap({ read: async () => [dayNote(1, 'discomfort')] })
    await screen.findByRole('heading')
    expect(screen.queryByText(/Bilan du jour/)).toBeNull()
  })

  it('analyses prêtes : une ligne qui ouvre Analyses › Digestion, sans résultat recopié ici', async () => {
    wrap({ read: async () => [note(1)], summary: { gut: ['Oignon → digestion'], levers: [] } })
    const link = await screen.findByRole('link', { name: /Vos analyses digestives sont prêtes/ })
    expect(link).toHaveAttribute('href', '/recommendations/ventre')
    expect(screen.queryByText('Oignon → digestion')).toBeNull()
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  it('POLISH-SIM-52 : 28 jours notés sans lien net, le titre le dit au lieu de « prêtes »', async () => {
    const days = Array.from({ length: 30 }, (_, i) => note(i + 1))
    const { unmount } = wrap({ read: async () => days, summary: { gut: [], levers: ['Plus de pas'] } })
    const link = await screen.findByRole('link', { name: /Analyses digestives : aucun lien net pour l’instant/ })
    expect(link).toHaveAttribute('href', '/recommendations/ventre')
    expect(screen.queryByText(/sont prêtes/)).toBeNull()
    unmount()
    // Analyses jamais ouvert : rien n'est connu, le titre n'annonce pas de résultat
    wrap({ read: async () => days, summary: null })
    expect(await screen.findByRole('link', { name: /Voir vos analyses digestives/ })).toHaveAttribute('href', '/recommendations/ventre')
    expect(screen.queryByText(/sont prêtes/)).toBeNull()
  })

  it('AUJ-4b : « Vos apports jusqu’ici » après le premier repas, sans couleur d’alerte ; un toucher ouvre Nutrition', async () => {
    const meals = [{ type: 'food', at: dayAt(0, 12), payload: { items: [{ ingredient: 'Abat, cuit (aliment moyen)', quantity_g: 100 }] } }]
    const { unmount } = wrap({ read: async () => [], meals })
    const link = await screen.findByRole('link', { name: /Vos apports jusqu’ici/ })
    expect(link).toHaveAttribute('href', '/nutrition')
    expect(link).toHaveTextContent(/kcal/)
    expect(link).toHaveTextContent(/protéines/)
    expect(link.textContent).not.toMatch(/trop|excès|attention/i)
    unmount()
    wrap({ read: async () => [], meals: [] })
    await screen.findByRole('heading')
    expect(screen.queryByText('Vos apports jusqu’ici')).toBeNull()
  })

  it('POLISH-SIM-243b : les apports s’affichent même si la table nutritionnelle n’était pas encore chargée', async () => {
    const { _resetNutritionTable, loadNutritionTable } = await import('../data/nutritionTable')
    _resetNutritionTable()
    try {
      const meals = [{ type: 'food', at: dayAt(0, 12), payload: { items: [{ ingredient: 'Abat, cuit (aliment moyen)', quantity_g: 100 }] } }]
      wrap({ read: async () => [], meals })
      const link = await screen.findByRole('link', { name: /Vos apports jusqu’ici/ }, { timeout: 5000 })
      expect(link).toHaveTextContent(/kcal/)
    } finally {
      await loadNutritionTable()
    }
  })

  it('POLISH-SIM-243 : « Ne pas compter les calories » retire les kcal des apports du jour, le reste demeure', async () => {
    const { setCalorieGoal } = await import('../settings/calorieGoal')
    setCalorieGoal({ enabled: false })
    try {
      const meals = [{ type: 'food', at: dayAt(0, 12), payload: { items: [{ ingredient: 'Abat, cuit (aliment moyen)', quantity_g: 100 }] } }]
      wrap({ read: async () => [], meals })
      const link = await screen.findByRole('link', { name: /Vos apports jusqu’ici/ })
      expect(link).not.toHaveTextContent(/kcal/)
      expect(link).toHaveTextContent(/protéines/)
    } finally {
      localStorage.clear()
    }
  })
})

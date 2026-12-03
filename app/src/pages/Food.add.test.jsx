import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import Food from './Food'

vi.mock('../storage/localHealthStorage', () => ({
  listEntries: vi.fn(),
  createEntry: vi.fn(),
  deleteEntry: vi.fn(),
  updateEntry: vi.fn(),
}))

const pastMeal = {
  id: 'm1', type: 'food', at: new Date().toISOString(),
  payload: { dish: 'Pâtes au pesto', items: [{ ingredient: 'Pâtes', quantity_g: 120 }] },
}

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>
}

/** L'écran « Nouveau repas » ouvert depuis Ma journée (R29-REPAS-ANCIENNE-PAGE). */
function renderAdd(state) {
  return render(
    <MemoryRouter initialEntries={['/ma-journee', { pathname: '/repas/nouveau', state }]} initialIndex={1}>
      <Routes>
        <Route path="/repas/nouveau" element={<Food add />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Écran « Nouveau repas » (R29-REPAS-ANCIENNE-PAGE, R29-REPAS-TEXTE)', () => {
  beforeEach(async () => {
    const { listEntries, createEntry } = await import('../storage/localHealthStorage')
    listEntries.mockResolvedValue([pastMeal])
    createEntry.mockReset()
    createEntry.mockResolvedValue('id-1')
  })
  afterEach(() => localStorage.clear())

  it('sans geste en cours : trois choix, dont « Décrire sans photo », et aucun reste de l’ancienne page', async () => {
    renderAdd()
    expect(screen.getByRole('heading', { name: 'Nouveau repas' })).toBeInTheDocument()
    expect(screen.getByLabelText('Prendre une photo')).toBeInTheDocument()
    expect(screen.getByLabelText('Choisir depuis la galerie')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Décrire ou saisir sans photo' })).toHaveTextContent('Décrire sans photo')
    // Refaire un repas récent reste à portée
    expect(await screen.findByRole('button', { name: /Refaire Pâtes au pesto/ })).toBeInTheDocument()
    expect(screen.queryByText('Derniers repas enregistrés')).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Vos repas' })).not.toBeInTheDocument()
  })

  it('photo prise depuis Ma journée : l’aperçu seul, sans les choix ni « Refaire »', async () => {
    const { setPendingMealPhoto } = await import('../services/mealPhotoHandoff')
    setPendingMealPhoto(new File(['x'], 'repas.jpg', { type: 'image/jpeg' }))
    renderAdd({ tab: '/ma-journee' })
    expect(await screen.findByAltText('Aperçu')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Analyser les ingrédients/ })).toBeInTheDocument()
    expect(screen.getByLabelText('Prendre une photo').closest('.upload-zone')).not.toBeVisible()
    expect(screen.queryByRole('button', { name: /Refaire Pâtes au pesto/ })).not.toBeInTheDocument()
  })

  it('photo analysée puis enregistrée : « Terminé » ramène à Ma journée', async () => {
    const { setGeminiApiKey } = await import('../settings/geminiApiKey')
    setGeminiApiKey('KEY')
    const gemini = await import('../services/geminiStandalone')
    vi.spyOn(gemini, 'analyzeWithGemini').mockResolvedValue({
      provider: 'gemini', dish: 'Tartines', items: [{ ingredient: 'Pain', quantity: '60 g', quantity_g: 60 }],
    })
    const { setPendingMealPhoto } = await import('../services/mealPhotoHandoff')
    setPendingMealPhoto(new File(['x'], 'repas.jpg', { type: 'image/jpeg' }))
    renderAdd()
    fireEvent.click(await screen.findByRole('button', { name: /Analyser les ingrédients/ }))
    fireEvent.click(await screen.findByRole('button', { name: /Enregistrer ce repas/i }))
    await screen.findByText(/Repas enregistré/)
    expect(screen.queryByRole('button', { name: 'Nouvelle photo' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Terminé' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/ma-journee')
  })

  it('repas refait puis enregistré : la confirmation redit le repas, puis « Terminé » (POLISH-SIM-202)', async () => {
    renderAdd()
    fireEvent.click(await screen.findByRole('button', { name: /Refaire Pâtes au pesto/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'Enregistrer ce repas' }))
    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent('✓ Repas enregistré')
    expect(status).toHaveTextContent('Pâtes au pesto')
    fireEvent.click(screen.getByRole('button', { name: 'Terminé' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/ma-journee')
  })

  it('« Décrire un repas » ouvre directement le champ ; la flèche de retour ramène d’où l’on vient', async () => {
    const { setGeminiApiKey } = await import('../settings/geminiApiKey')
    setGeminiApiKey('KEY')
    renderAdd({ describeMeal: true })
    expect(await screen.findByLabelText('Décrivez votre repas')).toBeInTheDocument()
    expect(screen.getByLabelText('Prendre une photo').closest('.upload-zone')).not.toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Retour' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/ma-journee')
  })
})

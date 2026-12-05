import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import CalorieTargetSheet from './CalorieTargetSheet'
import { IN_APP_SETTINGS } from '../config/distribution'
import {
  profileComplete, getCalorieGoal, calorieOfferSeen, shouldOfferCalorieTarget, markMealNoted, MEAL_OFFER_WINDOW_MS,
} from '../settings/calorieGoal'

const known = { sex: 'manual', age: 'manual', height: 'manual', weight: 'manual', activity: 'manual' }
const full = { weightKg: 70, heightCm: 175, sex: 'M', age: 40, activity: 'moderate', origins: known }
const empty = { weightKg: 70, heightCm: 170, activity: 'light', origins: { sex: 'default', age: 'default', height: 'default', weight: 'default', activity: 'default' } }

describe('Feuille « Votre repère de calories » (R29-REPAS-CALORIES, 2e partie)', () => {
  beforeEach(() => {
    localStorage.clear()
    markMealNoted(null)
  })

  it('s’ouvre une seule fois : au premier repas noté, si l’on compte sans repère', () => {
    const task = { id: 'calories', counting: true, target: null, meals: [{}] }
    markMealNoted()
    expect(shouldOfferCalorieTarget(task)).toBe(true)
    expect(shouldOfferCalorieTarget({ ...task, meals: [] })).toBe(false)
    expect(shouldOfferCalorieTarget({ ...task, target: 1800 })).toBe(false)
    expect(shouldOfferCalorieTarget({ ...task, counting: false })).toBe(false)
    localStorage.setItem('healthtrack_calorie_offer_seen', '1')
    expect(shouldOfferCalorieTarget(task)).toBe(false)
  })

  it('ne s’ouvre pas en arrivant sur Ma journée sans repas noté à l’instant (POLISH-SIM-215)', () => {
    const task = { id: 'calories', counting: true, target: null, meals: [{}] }
    const t0 = Date.parse('2026-12-05T12:00:00')
    // repas du matin, onglet touché plus tard : pas de feuille
    expect(shouldOfferCalorieTarget(task, t0)).toBe(false)
    markMealNoted(t0)
    expect(shouldOfferCalorieTarget(task, t0 + 60_000)).toBe(true)
    expect(shouldOfferCalorieTarget(task, t0 + MEAL_OFFER_WINDOW_MS + 1)).toBe(false)
  })

  it('profil complet : repère estimé, réglable par 50, gardé par « C’est mon repère »', async () => {
    const onClose = vi.fn()
    render(<CalorieTargetSheet onClose={onClose} loadProfile={async () => full} />)
    // Mifflin-St Jeor : 1 598,75 × 1,55 ≈ 2 478 → 2 500
    await waitFor(() => expect(screen.getByTestId('calorie-sheet-value')).toHaveTextContent(/2.500.kcal/))
    fireEvent.click(screen.getByRole('button', { name: 'Plus 50 kcal' }))
    fireEvent.click(screen.getByRole('button', { name: 'C’est mon repère' }))
    expect(getCalorieGoal()).toEqual({ enabled: true, targetKcal: 2550 })
    expect(calorieOfferSeen()).toBe(true)
    expect(onClose).toHaveBeenCalled()
  })

  it('dit que le repère sert à garder son poids, et compte de 50 en 50 (POLISH-SIM-194)', async () => {
    render(<CalorieTargetSheet onClose={() => {}} loadProfile={async () => full} />)
    await screen.findByTestId('calorie-sheet-value')
    expect(screen.getByText(/pour garder votre poids/)).toBeInTheDocument()
    expect(screen.getByText('kcal par jour, de 50 en 50')).toBeInTheDocument()
    expect(screen.queryByText(/par pas de/)).not.toBeInTheDocument()
  })

  it('dit en kcal quand « Calories du jour » se coche, et suit le repère (POLISH-SIM-195, 211)', async () => {
    // Sans repère, le premier repas fait la ligne ; avec un repère, elle revient : « Encore N choses » montait sans
    // explication (Prendre soin J45). La feuille le dit au moment du choix, en kcal plutôt qu'en « 90 % de ce
    // repère », phrase non comprise (Prendre soin J1, 04/12).
    render(<CalorieTargetSheet onClose={() => {}} loadProfile={async () => full} />)
    await waitFor(() => expect(screen.getByTestId('calorie-sheet-value')).toHaveTextContent(/2.500.kcal/))
    expect(screen.getByTestId('calorie-sheet-done')).toHaveTextContent(/^Dans Ma journée, « Calories du jour » se coche quand vos repas atteignent 2.250.kcal\.$/)
    expect(screen.queryByText(/% de ce repère/)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Moins 50 kcal' }))
    expect(screen.getByTestId('calorie-sheet-done')).toHaveTextContent(/2.205.kcal/)
  })

  it('sans profil : demande sexe, âge, taille et poids, ou un nombre directement', async () => {
    render(<CalorieTargetSheet onClose={() => {}} loadProfile={async () => empty} />)
    expect(await screen.findByText('Année de naissance')).toBeInTheDocument()
    expect(profileComplete(empty)).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: 'Choisir un nombre' }))
    expect(screen.getByTestId('calorie-sheet-value')).toHaveTextContent(/2.000.kcal/)
    fireEvent.click(screen.getByRole('button', { name: 'C’est mon repère' }))
    expect(getCalorieGoal().targetKcal).toBe(2000)
  })

  it('« Choisir un nombre » dit où le changer ensuite : Réglages › Paramètres, comme les autres textes (R29-REGLAGES-CHEMIN)', async () => {
    render(<CalorieTargetSheet onClose={() => {}} loadProfile={async () => empty} />)
    await screen.findByText('Année de naissance')
    fireEvent.click(screen.getByRole('button', { name: 'Choisir un nombre' }))
    expect(screen.getByText(`Choisissez un nombre. Vous pourrez le changer dans ${IN_APP_SETTINGS} › Paramètres.`)).toBeInTheDocument()
  })

  it('« Ne pas compter les calories » est à égalité de vue et ne revient plus', async () => {
    render(<CalorieTargetSheet onClose={() => {}} loadProfile={async () => full} />)
    fireEvent.click(screen.getByRole('button', { name: 'Ne pas compter les calories' }))
    expect(getCalorieGoal().enabled).toBe(false)
    expect(calorieOfferSeen()).toBe(true)
  })

  it('« Plus tard » ferme sans rien régler, comme le fond (POLISH-SIM-205)', async () => {
    // Stressé et pressé J14 : la seule sortie visible était « Ne pas compter les calories ».
    const onClose = vi.fn()
    render(<CalorieTargetSheet onClose={onClose} loadProfile={async () => full} />)
    await screen.findByTestId('calorie-sheet-value')
    fireEvent.click(screen.getByRole('button', { name: 'Plus tard' }))
    expect(getCalorieGoal()).toEqual({ enabled: true, targetKcal: null })
    expect(calorieOfferSeen()).toBe(true)
    expect(onClose).toHaveBeenCalled()
  })

  it('fermer par le fond ne règle rien mais ne la repropose pas', async () => {
    const onClose = vi.fn()
    const { container } = render(<CalorieTargetSheet onClose={onClose} loadProfile={async () => full} />)
    await screen.findByTestId('calorie-sheet-value')
    fireEvent.click(container.querySelector('.wellbeing-modal-backdrop'))
    expect(getCalorieGoal()).toEqual({ enabled: true, targetKcal: null })
    expect(calorieOfferSeen()).toBe(true)
    expect(onClose).toHaveBeenCalled()
  })
})

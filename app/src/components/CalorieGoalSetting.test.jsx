import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import CalorieGoalSetting from './CalorieGoalSetting'
import { getCalorieGoal } from '../settings/calorieGoal'

const COMPLETE = {
  weightKg: 70, heightCm: 175, sex: 'M', age: 40, activity: 'moderate',
  origins: { weight: 'manual', height: 'manual', sex: 'manual', age: 'manual', activity: 'manual' },
}
const EMPTY = {
  weightKg: 70, heightCm: 170, activity: 'light',
  origins: { weight: 'default', height: 'default', sex: 'default', age: 'default', activity: 'default' },
}
let profile = COMPLETE

vi.mock('../services/bodyProfile', () => ({
  getBodyProfile: async () => profile,
}))
vi.mock('./BodyProfileCard', () => ({
  ProfileForm: ({ onSaved, onCancel, cancelLabel }) => (
    <div data-testid="profile-form">
      <button type="button" onClick={() => { profile = COMPLETE; onSaved() }}>Enregistrer</button>
      <button type="button" onClick={onCancel}>{cancelLabel}</button>
    </div>
  ),
}))

describe('Paramètres › Calories du jour (R29-REPAS-CALORIES)', () => {
  beforeEach(() => {
    localStorage.clear()
    profile = COMPLETE
  })

  it('propose un repère depuis le profil, réglable par 50 kcal', async () => {
    render(<CalorieGoalSetting />)
    expect(screen.getByRole('checkbox', { name: 'Compter mes calories' })).toBeChecked()
    fireEvent.click(screen.getByRole('button', { name: 'Proposer un repère' }))
    // Mifflin-St Jeor : 10×70 + 6,25×175 − 5×40 + 5 = 1 598,75 ; × 1,55 ≈ 2 478 → 2 500
    await waitFor(() => expect(getCalorieGoal().targetKcal).toBe(2500))
    fireEvent.click(screen.getByRole('button', { name: 'Moins 50 kcal' }))
    expect(getCalorieGoal().targetKcal).toBe(2450)
    expect(screen.getByTestId('calorie-goal-value')).toHaveTextContent(/2.450.kcal/)
  })

  it('le texte dit que le repère part du profil, sans parler des pas (POLISH-SIM-184)', () => {
    render(<CalorieGoalSetting />)
    expect(screen.getByText(/Le repère part de votre profil :/)).toBeInTheDocument()
    expect(screen.queryByText(/vos pas/)).not.toBeInTheDocument()
  })

  it('sans profil rempli, « Proposer » demande d’abord le profil, puis calcule (POLISH-SIM-184)', async () => {
    profile = EMPTY
    render(<CalorieGoalSetting />)
    fireEvent.click(screen.getByRole('button', { name: 'Proposer un repère' }))
    expect(await screen.findByTestId('profile-form')).toBeInTheDocument()
    expect(getCalorieGoal().targetKcal ?? null).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await waitFor(() => expect(getCalorieGoal().targetKcal).toBe(2500))
    expect(screen.queryByTestId('profile-form')).not.toBeInTheDocument()
  })

  it('sans profil, « Choisir un nombre » pose 2 000 kcal à régler (POLISH-SIM-184)', async () => {
    profile = EMPTY
    render(<CalorieGoalSetting />)
    fireEvent.click(screen.getByRole('button', { name: 'Proposer un repère' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Choisir un nombre' }))
    expect(getCalorieGoal().targetKcal).toBe(2000)
    expect(screen.queryByTestId('profile-form')).not.toBeInTheDocument()
  })

  it('un repère posé se recalcule d’après le profil rempli plus tard (POLISH-SIM-184)', async () => {
    localStorage.setItem('healthtrack_calorie_goal', JSON.stringify({ enabled: true, targetKcal: 1800 }))
    render(<CalorieGoalSetting />)
    fireEvent.click(screen.getByRole('button', { name: 'Recalculer d’après mon profil' }))
    await waitFor(() => expect(getCalorieGoal().targetKcal).toBe(2500))
  })

  it('décocher garde le repère et dit que les repas restent, sans chiffre', () => {
    localStorage.setItem('healthtrack_calorie_goal', JSON.stringify({ enabled: true, targetKcal: 1800 }))
    render(<CalorieGoalSetting />)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Compter mes calories' }))
    expect(getCalorieGoal()).toEqual({ enabled: false, targetKcal: 1800 })
    expect(screen.getByText('Ma journée montre vos repas sans chiffre.')).toBeInTheDocument()
  })
})

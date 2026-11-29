import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import CalorieGoalSetting from './CalorieGoalSetting'
import { getCalorieGoal } from '../settings/calorieGoal'

vi.mock('../services/bodyProfile', () => ({
  getBodyProfile: async () => ({ weightKg: 70, heightCm: 175, sex: 'M', age: 40, activity: 'moderate' }),
}))

describe('Paramètres › Calories du jour (R29-REPAS-CALORIES)', () => {
  beforeEach(() => localStorage.clear())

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

  it('décocher garde le repère et dit que les repas restent, sans chiffre', () => {
    localStorage.setItem('healthtrack_calorie_goal', JSON.stringify({ enabled: true, targetKcal: 1800 }))
    render(<CalorieGoalSetting />)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Compter mes calories' }))
    expect(getCalorieGoal()).toEqual({ enabled: false, targetKcal: 1800 })
    expect(screen.getByText('Ma journée montre vos repas sans chiffre.')).toBeInTheDocument()
  })
})

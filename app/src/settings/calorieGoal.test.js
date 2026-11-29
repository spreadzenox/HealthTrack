import { describe, it, expect, beforeEach } from 'vitest'
import { getCalorieGoal, setCalorieGoal, roundCalorieTarget, storedCalorieGoal, CALORIE_GOAL_KEY } from './calorieGoal'

describe('calorieGoal', () => {
  beforeEach(() => localStorage.clear())

  it('par défaut : on compte, sans repère, rien de stocké', () => {
    expect(getCalorieGoal()).toEqual({ enabled: true, targetKcal: null })
    expect(storedCalorieGoal()).toBeNull()
  })

  it('le repère est arrondi à 50 kcal et borné', () => {
    expect(roundCalorieTarget(2012)).toBe(2000)
    expect(roundCalorieTarget(2026)).toBe(2050)
    expect(roundCalorieTarget(300)).toBe(1000)
    expect(roundCalorieTarget(9000)).toBe(4500)
    expect(roundCalorieTarget('x')).toBeNull()
    expect(roundCalorieTarget(0)).toBeNull()
  })

  it('enregistre le repère et le choix de ne pas compter, et revient au défaut', () => {
    expect(setCalorieGoal({ targetKcal: 1830 })).toEqual({ enabled: true, targetKcal: 1850 })
    expect(getCalorieGoal()).toEqual({ enabled: true, targetKcal: 1850 })
    expect(setCalorieGoal({ enabled: false })).toEqual({ enabled: false, targetKcal: 1850 })
    expect(storedCalorieGoal()).toEqual({ enabled: false, targetKcal: 1850 })
    setCalorieGoal({ enabled: true, targetKcal: null })
    expect(localStorage.getItem(CALORIE_GOAL_KEY)).toBeNull()
  })

  it('un réglage illisible redonne le défaut', () => {
    localStorage.setItem(CALORIE_GOAL_KEY, '{oops')
    expect(getCalorieGoal()).toEqual({ enabled: true, targetKcal: null })
  })
})

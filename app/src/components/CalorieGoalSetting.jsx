/**
 * Paramètres › « Calories du jour » (R29-REPAS-CALORIES, décision du propriétaire du 29/11) : compter ou non, et le
 * repère de la personne, réglable par 50 kcal. « Proposer » part du profil de Données, présenté comme un point de
 * départ, jamais comme une recommandation (règle 6). Sans profil rempli, « Proposer » demande d'abord le profil (même
 * formulaire que « Votre repère de calories ») ; un repère posé se recalcule d'après le profil rempli plus tard
 * (POLISH-SIM-184). Décoché : Ma journée montre les repas sans chiffre, hors de ce qui reste à faire.
 */
import { useState } from 'react'
import {
  getCalorieGoal, setCalorieGoal, roundCalorieTarget, profileComplete, DEFAULT_CALORIE_TARGET, CALORIE_STEP, MIN_CALORIE_TARGET, MAX_CALORIE_TARGET,
} from '../settings/calorieGoal'
import { getBodyProfile } from '../services/bodyProfile'
import { computeDailyEnergyKcal } from '../services/nutrientReferenceIntakes'
import { ProfileForm } from './BodyProfileCard'
import { appLocale } from '../i18n/locale.js'

const fr = (n) => n.toLocaleString(appLocale())

export default function CalorieGoalSetting() {
  const [goal, setGoal] = useState(() => getCalorieGoal())
  const [askProfile, setAskProfile] = useState(null)
  const save = (patch) => setGoal(setCalorieGoal(patch))
  const step = (delta) => save({ targetKcal: (goal.targetKcal ?? DEFAULT_CALORIE_TARGET) + delta })
  const propose = async () => {
    try {
      const profile = await getBodyProfile()
      if (!profileComplete(profile)) {
        setAskProfile(profile)
        return
      }
      setAskProfile(null)
      save({ targetKcal: roundCalorieTarget(computeDailyEnergyKcal(profile)) ?? DEFAULT_CALORIE_TARGET })
    } catch {
      setAskProfile(null)
      save({ targetKcal: DEFAULT_CALORIE_TARGET })
    }
  }
  const chooseNumber = () => {
    setAskProfile(null)
    if (!goal.targetKcal) save({ targetKcal: DEFAULT_CALORIE_TARGET })
  }

  return (
    <div className="settings-block" id="calories">
      <h3 className="section-title">Calories du jour</h3>
      <label className={`theme-choice${goal.enabled ? ' is-selected' : ''}`}>
        <input type="checkbox" checked={goal.enabled} onChange={() => save({ enabled: !goal.enabled })} />
        <span>Compter mes calories</span>
      </label>
      {goal.enabled && (
        <>
          {askProfile ? (
            <>
              <p className="hint">Pour l’estimer : votre sexe, votre âge, votre taille et votre poids.</p>
              <ProfileForm profile={askProfile} onSaved={propose} onCancel={chooseNumber} cancelLabel="Choisir un nombre" />
            </>
          ) : goal.targetKcal ? (
            <>
              <div className="calorie-goal-row" role="group" aria-label="Mon repère">
                <button type="button" className="calorie-goal-step" aria-label={`Moins ${CALORIE_STEP} kcal`}
                  disabled={goal.targetKcal <= MIN_CALORIE_TARGET} onClick={() => step(-CALORIE_STEP)}>−</button>
                <span className="calorie-goal-value" data-testid="calorie-goal-value">{fr(goal.targetKcal)}&nbsp;kcal</span>
                <button type="button" className="calorie-goal-step" aria-label={`Plus ${CALORIE_STEP} kcal`}
                  disabled={goal.targetKcal >= MAX_CALORIE_TARGET} onClick={() => step(CALORIE_STEP)}>+</button>
              </div>
              <button type="button" className="calorie-goal-recompute" onClick={propose}>Recalculer d’après mon profil</button>
            </>
          ) : (
            <button type="button" className="btn btn-secondary calorie-goal-propose" onClick={propose}>Proposer un repère</button>
          )}
          <p className="hint">
            Ma journée additionne les calories de vos repas. Le repère part de votre profil : changez-le comme vous
            voulez. Rien n’est signalé au-delà.
          </p>
        </>
      )}
      {!goal.enabled && <p className="hint">Ma journée montre vos repas sans chiffre.</p>}
    </div>
  )
}

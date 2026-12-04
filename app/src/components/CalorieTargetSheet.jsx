/**
 * « Votre repère de calories » (R29-REPAS-CALORIES, 2e partie ; maquette calories-du-jour, capture 2 ; titre
 * précisé par POLISH-SIM-185) : proposée une fois, au premier repas noté sans repère. Le repère part du profil de Données et des pas (`computeDailyEnergyKcal`),
 * réglable de 50 en 50 kcal, « pour garder votre poids » (POLISH-SIM-194) ; sans profil, la feuille demande sexe, âge, taille et poids (ou un nombre directement).
 * « Ne pas compter les calories » est à égalité de vue ; « Plus tard » ferme comme le fond (POLISH-SIM-205). C'est un repère de la personne, jamais une recommandation
 * (règle 6) : rien n'est signalé au-delà.
 */
import { useEffect, useState } from 'react'
import {
  setCalorieGoal, roundCalorieTarget, markCalorieOfferSeen, profileComplete, DEFAULT_CALORIE_TARGET, CALORIE_DONE_RATIO, CALORIE_STEP, MIN_CALORIE_TARGET, MAX_CALORIE_TARGET,
} from '../settings/calorieGoal'
import { getBodyProfile } from '../services/bodyProfile'
import { computeDailyEnergyKcal } from '../services/nutrientReferenceIntakes'
import { ProfileForm } from './BodyProfileCard'
import { appLocale } from '../i18n/locale.js'
import { IN_APP_SETTINGS } from '../config/distribution'
import '../pages/Nutrition.css'

const fr = (n) => n.toLocaleString(appLocale())

/** @param {{ onClose: () => void, loadProfile?: () => Promise<object> }} props */
export default function CalorieTargetSheet({ onClose, loadProfile = getBodyProfile }) {
  const [profile, setProfile] = useState(null)
  const [askProfile, setAskProfile] = useState(false)
  const [target, setTarget] = useState(null)

  const fromProfile = (p) => {
    setProfile(p)
    if (profileComplete(p)) {
      setAskProfile(false)
      setTarget(roundCalorieTarget(computeDailyEnergyKcal(p)) ?? DEFAULT_CALORIE_TARGET)
    } else {
      setAskProfile(true)
    }
  }
  const reload = () => loadProfile().then(fromProfile, () => setTarget(DEFAULT_CALORIE_TARGET))

  useEffect(() => {
    reload()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const close = (patch) => {
    if (patch) setCalorieGoal(patch)
    markCalorieOfferSeen()
    onClose()
  }
  const step = (delta) => setTarget((t) => roundCalorieTarget((t ?? DEFAULT_CALORIE_TARGET) + delta))
  const directly = () => {
    setAskProfile(false)
    setTarget(DEFAULT_CALORIE_TARGET)
  }

  return (
    <div className="wellbeing-modal-backdrop" role="presentation" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="wellbeing-modal calorie-sheet" role="dialog" aria-modal="true" aria-labelledby="calorie-sheet-title">
        <h2 id="calorie-sheet-title" className="wellbeing-modal-title">Votre repère de calories</h2>
        {askProfile && profile && (
          <>
            <p className="wellbeing-modal-desc">Pour l’estimer : votre sexe, votre âge, votre taille et votre poids.</p>
            <ProfileForm profile={profile} onSaved={reload} onCancel={directly} cancelLabel="Choisir un nombre" />
          </>
        )}
        {!askProfile && target != null && (
          <>
            <p className="wellbeing-modal-desc">
              {profileComplete(profile)
                ? 'Estimé d’après votre profil et vos pas, pour garder votre poids. À vous de l’ajuster.'
                : `Choisissez un nombre. Vous pourrez le changer dans ${IN_APP_SETTINGS} › Paramètres.`}
            </p>
            <div className="calorie-goal-row" role="group" aria-label="Mon repère">
              <button type="button" className="calorie-goal-step" aria-label={`Moins ${CALORIE_STEP} kcal`}
                disabled={target <= MIN_CALORIE_TARGET} onClick={() => step(-CALORIE_STEP)}>−</button>
              <span className="calorie-goal-value" data-testid="calorie-sheet-value">{fr(target)}&nbsp;kcal</span>
              <button type="button" className="calorie-goal-step" aria-label={`Plus ${CALORIE_STEP} kcal`}
                disabled={target >= MAX_CALORIE_TARGET} onClick={() => step(CALORIE_STEP)}>+</button>
            </div>
            <p className="hint calorie-sheet-unit">kcal par jour, de 50 en 50</p>
            {/* POLISH-SIM-195 : sans repère, le premier repas faisait la ligne ; avec un repère, elle attend 90 % du repère.
                POLISH-SIM-211 : « 90 % de ce repère » n'était pas compris ; le seuil est dit en kcal, comme dayChecklist. */}
            <p className="hint" data-testid="calorie-sheet-done">
              Dans Ma journée, « Calories du jour » se coche quand vos repas atteignent {fr(Math.ceil(target * CALORIE_DONE_RATIO))}&nbsp;kcal.
            </p>
            <button type="button" className="btn calorie-sheet-main" onClick={() => close({ targetKcal: target })}>
              C’est mon repère
            </button>
          </>
        )}
        <button type="button" className="btn btn-secondary calorie-sheet-main" onClick={() => close({ enabled: false })}>
          Ne pas compter les calories
        </button>
        {/* POLISH-SIM-205 : sortie neutre visible, même effet que le fond (rien réglé, plus reproposée). */}
        <button type="button" className="calorie-goal-recompute" onClick={() => close()}>Plus tard</button>
      </div>
    </div>
  )
}

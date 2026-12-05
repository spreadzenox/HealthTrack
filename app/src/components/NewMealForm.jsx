import { useEffect, useRef, useState } from 'react'
import { createEntry } from '../storage/localHealthStorage'
import { atToLocalInput, dishToSave, itemForStorage, itemsForEditing, localInputToAt } from '../services/mealEditing'
import { mealTimeError } from '../services/quickMeals'
import { pastSlotAt, yesterdaySlotInput } from '../services/dayChecklist'
import { MEAL_TEXT_MAX_LENGTH } from '../services/geminiStandalone'
import {
  aiPrivacyHint, analyzeMealDescription, canAnalyzeMeals, describeButtonLabel, needsAiConsent, rememberAiConsent,
} from '../services/mealAi'
import useDisclosure from '../hooks/useDisclosure'
import MealEditor from './MealEditor'
import MealNameField from './MealNameField'
import MealFodmapLine from './MealFodmapLine'
import { gutCardMode } from '../settings/onboarding'
import AiCreditsHint from './AiCreditsHint'
import NutritionTableGate from './NutritionTableGate'
import { markMealNoted } from '../settings/calorieGoal'

/**
 * Saisie d'un repas sans photo : vide (ingrédients ajoutés par recherche, ou déduits par l'IA
 * d'une description en quelques mots) ou pré-rempli à partir d'un repas déjà enregistré
 * (« Refaire »). Heure par défaut : maintenant ; depuis un cercle de Ma journée déjà passé (`slot`), le milieu
 * de ce créneau, et le repas est rangé dans ce cercle tant que l'heure n'est pas changée (POLISH-SIM-122).
 */
export default function NewMealForm(props) {
  return (
    <NutritionTableGate>
      <NewMealFormForm {...props} />
    </NutritionTableGate>
  )
}

function NewMealFormForm({ title, dish, initialItems, onSaved, onCancel, autoFocusDescription = false, slot = null, hideTitle = false }) {
  const [items, setItems] = useState(() => itemsForEditing(initialItems))
  // FODMAP du repas en cours de saisie (N4), seulement avec l'objectif « Mon ventre »
  const [showFodmap] = useState(() => gutCardMode() !== 'hide')
  // Description libre → IA (relais en play, clé Gemini en sideload), seulement pour un repas vide (pas pour « Refaire »)
  const [describable] = useState(() => items.length === 0)
  const [canDescribe] = useState(() => canAnalyzeMeals())
  const [disclosure, askConsent] = useDisclosure()
  const [description, setDescription] = useState('')
  const [describing, setDescribing] = useState(false)
  const [described, setDescribed] = useState(null)
  // Nom du repas modifiable (POLISH-SIM-49) : celui de « Refaire » ou celui proposé par l'IA ; null = pas de champ
  const [name, setName] = useState(dish || null)
  const [pastAt] = useState(() => pastSlotAt(slot, new Date()))
  const [initialTime] = useState(() => atToLocalInput(pastAt ?? new Date().toISOString()))
  const [time, setTime] = useState(initialTime)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const ref = useRef(null)

  useEffect(() => {
    ref.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [])

  const describe = async () => {
    if (needsAiConsent()) {
      if (!(await askConsent('ai_meal'))) return
      rememberAiConsent()
    }
    setDescribing(true)
    setError(null)
    try {
      const result = await analyzeMealDescription(description)
      if (!result.items.length) {
        setError('Aucun aliment reconnu : précisez la description ou ajoutez-les ci-dessous.')
        return
      }
      const aiItems = itemsForEditing(result.items)
      setItems(aiItems)
      setDescribed({
        provider: result.provider, model: result.model, dish: result.dish, ingredients: aiItems.map((it) => it.ingredient),
      })
      if (result.dish) setName(result.dish)
    } catch (err) {
      setError(err.message || 'Analyse impossible, réessayez ou ajoutez les aliments ci-dessous.')
    } finally {
      setDescribing(false)
    }
  }

  // Un aliment ajouté ou corrigé à la main règle l'erreur précédente (IA sans résultat, repas vide) : elle ne doit pas
  // laisser croire que l'enregistrement a raté (simulation de personas du 08/11)
  // Plus aucun aliment de l'IA (POLISH-SIM-110) : son nom non retouché s'efface et la description revient, gardée,
  // pour relancer ; le repas redevient une saisie à la main
  const changeItems = (next) => {
    setItems(next)
    setError(null)
    if (described && !next.some((it) => described.ingredients.includes(it.ingredient))) {
      setDescribed(null)
      if (described.dish && name === described.dish) setName('')
    }
  }

  const save = async () => {
    const toSave = items.filter((it) => it.ingredient)
    if (!toSave.length) {
      setError('Ajoutez au moins un ingrédient.')
      return
    }
    // Heure inchangée = au moment de l'enregistrement (le formulaire a pu rester ouvert)
    // Depuis un cercle passé, l'heure proposée est celle du créneau, pas celle de l'enregistrement
    const unchanged = time === initialTime
    const at = unchanged ? (pastAt ?? new Date().toISOString()) : localInputToAt(time)
    const timeError = mealTimeError(at)
    if (timeError) {
      setError(timeError)
      return
    }
    setSaving(true)
    setError(null)
    const mealDish = dishToSave(name)
    try {
      const payload = {
        items: toSave.map(itemForStorage),
        provider: described ? `${described.provider}_text` : 'manual',
        ...(described?.model ? { model: described.model } : {}),
        ...(mealDish ? { dish: mealDish } : {}),
        ...(slot && unchanged ? { slot } : {}),
      }
      await createEntry({ type: 'food', source: 'app_food', at, payload })
      markMealNoted()
      window.dispatchEvent(new CustomEvent('health-entries-updated'))
      // POLISH-SIM-202 : le repas enregistré, pour que la confirmation le redise
      onSaved?.(payload)
    } catch {
      setError('Enregistrement impossible, réessayez.')
      setSaving(false)
    }
  }

  return (
    // hideTitle : l'écran porte déjà le même titre (« Nouveau repas ») ; la section reste nommée pour les lecteurs d'écran
    <section className="new-meal" ref={ref} {...(hideTitle ? { 'aria-label': title } : { 'aria-labelledby': 'new-meal-title' })}>
      {disclosure}
      {!hideTitle && <h3 id="new-meal-title" className="new-meal-title">{title}</h3>}
      {describable && !described && canDescribe && (
        <div className="meal-describe">
          <label htmlFor="meal-description">Décrivez votre repas</label>
          <textarea
            id="meal-description"
            rows={2}
            maxLength={MEAL_TEXT_MAX_LENGTH}
            placeholder="Ex. : 2 œufs au plat, une tartine beurrée et un café"
            autoFocus={autoFocusDescription}
            value={description}
            disabled={describing || saving}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button
            type="button"
            className="btn"
            onClick={describe}
            disabled={describing || saving || !description.trim()}
          >
            {describing ? 'Analyse…' : describeButtonLabel()}
          </button>
          <AiCreditsHint />
          <p className="hint gemini-privacy">{aiPrivacyHint('text')}</p>
        </div>
      )}
      {described && (
        <p className="results-hint">
          Estimation de l’IA d’après votre description : vérifiez les grammes avant d’enregistrer.
        </p>
      )}
      {items.length === 0 && (
        <p className="results-hint">
          {describable && canDescribe ? 'Ou cherchez' : 'Cherchez'} chaque aliment ci-dessous, puis
          ajustez les grammes.{!canDescribe && ' Rien n’est envoyé en ligne.'}
          {describable && !canDescribe && ' Pour décrire le repas en quelques mots, ajoutez une clé Gemini dans Réglages (roue en haut à droite) → Paramètres.'}
        </p>
      )}
      {name !== null && (
        <MealNameField id="new-meal-name" value={name} onChange={setName} disabled={saving || describing} />
      )}
      <div className="sme-time">
        <label htmlFor="new-meal-time">Heure du repas</label>
        <input
          id="new-meal-time"
          type="datetime-local"
          value={time}
          max={atToLocalInput(new Date().toISOString())}
          disabled={saving}
          onChange={(e) => setTime(e.target.value)}
        />
      </div>
      <div className="sme-time-shortcuts">
        {[['noon', 'Hier midi'], ['evening', 'Hier soir']].map(([id, label]) => {
          const value = yesterdaySlotInput(id)
          return (
            <button
              key={id}
              type="button"
              className="sme-time-chip"
              aria-pressed={time === value}
              disabled={saving}
              onClick={() => setTime(value)}
            >
              {label}
            </button>
          )
        })}
      </div>
      <MealEditor items={items} onChange={changeItems} disabled={saving || describing} />
      {showFodmap && <MealFodmapLine items={items} />}
      {error && <p className="error-msg" role="alert">{error}</p>}
      <div className="actions">
        <button type="button" className="btn" onClick={save} disabled={saving || items.length === 0}>
          {saving ? 'Enregistrement…' : 'Enregistrer ce repas'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>
          Annuler
        </button>
      </div>
    </section>
  )
}

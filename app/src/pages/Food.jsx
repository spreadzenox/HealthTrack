import { useState, useRef, useEffect, useMemo } from 'react'
import PilouFigure from '../companion/life/PilouFigure'
import JournalTabs from '../components/JournalTabs'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { MEAL_ADD_PATH } from '../components/MealPhotoButton'
import { takePendingMealPhoto } from '../services/mealPhotoHandoff'
import '../Food.css'
import { listEntries, createEntry } from '../storage/localHealthStorage'
import { markMealNoted } from '../settings/calorieGoal'
import AiCreditsHint from '../components/AiCreditsHint'
import { aiPrivacyHint, analyzeMealPhoto, canAnalyzeMeals, MISSING_KEY_MESSAGE, needsAiConsent, rememberAiConsent } from '../services/mealAi'
import useDisclosure from '../hooks/useDisclosure'
import MealItemList from '../components/MealItemList'
import { groupMealsByDay, dayHeading } from '../services/dailyJournal'
import MealEditor from '../components/MealEditor'
import MealNameField from '../components/MealNameField'
import DeleteEntryButton from '../components/DeleteEntryButton'
import EntryActionsToggle from '../components/EntryActionsToggle'
import { isDeletableEntry } from '../utils/entries'
import { dishToSave, itemForStorage, mealKcal, mealUncounted } from '../services/mealEditing'
import SavedMealEditor from '../components/SavedMealEditor'
import NewMealForm from '../components/NewMealForm'
import { frequentMeals, mealLabel } from '../services/quickMeals'
import LineIcon from '../components/LineIcon'
import MealsEmpty from '../components/MealsEmpty'
import MealFodmapLine from '../components/MealFodmapLine'
import { gutCardMode } from '../settings/onboarding'
import { appLocale } from '../i18n/locale.js'
import { mealSlotPhrase, pastSlotAt } from '../services/dayChecklist'
import { FEATURES } from '../config/distribution'

/** Jours de repas affichés d'emblée, puis ajoutés à chaque « Voir les jours précédents ». */
const INITIAL_DAYS = 5
const MORE_DAYS = 7
const NEW_MEAL_TITLE = 'Nouveau repas'

function timeOf(at) {
  return new Date(at).toLocaleTimeString(appLocale(), { hour: '2-digit', minute: '2-digit' })
}

/**
 * Un repas enregistré : ses ingrédients, et « Refaire · Modifier · Supprimer » repliés derrière « ⋯ » (POL-PLAY-50,
 * comme le Journal depuis POL-PLAY-27) pour ne pas répéter trois liens sous chaque repas.
 */
function MealRow({ e, onRedo, onEdit, onDeleted }) {
  const [open, setOpen] = useState(false)
  const items = e.payload?.items || []
  const deletable = isDeletableEntry(e)
  const hasActions = items.length > 0 || deletable
  const run = (action) => () => { setOpen(false); action() }
  return (
    <div className={`entry-card-row${!open ? ' entry-card-row-closed' : ' entry-card-row-stacked'}`}>
      <MealItemList items={items} max={6} />
      {open && items.length > 0 && (
        <div className="entry-edit">
          <button type="button" className="entry-delete-btn" onClick={run(onRedo)} aria-label="Refaire ce repas">
            Refaire
          </button>
        </div>
      )}
      {open && deletable && (
        <div className="entry-edit">
          <button type="button" className="entry-delete-btn" onClick={run(onEdit)} aria-label="Modifier ce repas">
            Modifier
          </button>
        </div>
      )}
      {open && deletable && <DeleteEntryButton entryId={e.id} label="ce repas" onDeleted={onDeleted} />}
      {hasActions && <EntryActionsToggle open={open} label="ce repas" onToggle={() => setOpen((o) => !o)} />}
    </div>
  )
}

/**
 * R29-REPAS-ANCIENNE-PAGE (retours du propriétaire du 29/11) : `add` = l'écran « Nouveau repas » (/repas/nouveau),
 * où mènent la photo prise depuis l'Accueil ou Ma journée, « Décrire un repas » et « Refaire ». Il ne montre que le
 * geste en cours : ni onglets de l'ancien Journal, ni liste des repas passés ; « Terminé » ramène d'où l'on vient.
 * Sans geste en cours, trois choix : photo, galerie, décrire (R29-REPAS-TEXTE : la description à égalité de la photo).
 */
export default function Food({ add = false }) {
  const [disclosure, askConsent] = useDisclosure()
  // FODMAP par sous-groupe sur les cartes repas : seulement quand le ventre fait partie de l'objectif (POL-4)
  const [showFodmap] = useState(() => gutCardMode() !== 'hide')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const [items, setItems] = useState([])
  // Nom proposé par l'IA, modifiable avant d'enregistrer (POLISH-SIM-49)
  const [dishName, setDishName] = useState('')
  const [savedId, setSavedId] = useState(null)
  const [recentMeals, setRecentMeals] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [visibleDays, setVisibleDays] = useState(INITIAL_DAYS)
  // Saisie sans photo : { title, dish?, items } ; quickSaved = le repas enregistré (payload), pour la confirmation
  const [quickMeal, setQuickMeal] = useState(null)
  const [quickSaved, setQuickSaved] = useState(null)
  const cameraInputRef = useRef(null)
  const galleryInputRef = useRef(null)
  const navigate = useNavigate()
  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate('/ma-journee'))

  const loadRecent = async () => {
    try {
      const data = await listEntries({ type: 'food', limit: 100 })
      setRecentMeals(data)
    } catch {
      // Liste indisponible : la page reste utilisable pour analyser une photo
    }
  }

  useEffect(() => {
    loadRecent()
  }, [])

  const habits = useMemo(() => frequentMeals(recentMeals), [recentMeals])
  const mealDays = useMemo(() => groupMealsByDay(recentMeals), [recentMeals])

  const startQuickMeal = (meal) => {
    setQuickSaved(null)
    setEditingId(null)
    setFocusDescription(false)
    // nonce : un nouveau « Refaire » remplace le formulaire ouvert, même pour un repas au même nom
    setQuickMeal({ title: NEW_MEAL_TITLE, items: [], ...meal, nonce: Date.now() })
  }

  const redo = (payload) => startQuickMeal({
    title: `Refaire : ${mealLabel(payload)}`,
    dish: payload?.dish,
    items: payload?.items,
  })

  // POLISH-SIM-162 : l'état consommé est effacé, sauf l'onglet d'où vient la personne (barre d'onglets).
  const keepTab = (state) => (state?.tab ? { tab: state.tab } : null)
  // « Refaire » depuis le tableau de bord : le repas arrive dans l'état de navigation, consommé une seule fois
  const location = useLocation()
  const redoFromNav = location.state?.redoMeal
  useEffect(() => {
    if (!redoFromNav) return
    redo(redoFromNav)
    navigate(location.pathname, { replace: true, state: keepTab(location.state) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [redoFromNav])

  // POLISH-SIM-122 : cercle Matin, Midi ou Soir touché dans Ma journée ; un créneau passé propose son heure.
  // Lu une fois à l'ouverture (les effets ci-dessous effacent l'état de navigation).
  const [mealSlot] = useState(() => location.state?.mealSlot ?? null)
  const [slotPastAt] = useState(() => pastSlotAt(location.state?.mealSlot, new Date()))
  // La photo prise depuis ce cercle-là seulement y est rangée (une autre photo, non).
  const [photoSlot, setPhotoSlot] = useState(null)

  // POLISH-SIM-25 : « Décrire un repas » (Autre chose, ou appareil photo fermé sans photo) ouvre directement le champ.
  const describeFromNav = Boolean(location.state?.describeMeal)
  const [focusDescription, setFocusDescription] = useState(false)
  useEffect(() => {
    if (!describeFromNav) return
    startQuickMeal(mealSlot ? { slot: mealSlot } : undefined)
    setFocusDescription(true)
    navigate(location.pathname, { replace: true, state: keepTab(location.state) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [describeFromNav])

  const handleFile = (f) => {
    if (!f?.type?.startsWith('image/')) return
    setError(null)
    setResult(null)
    setSavedId(null)
    setPhotoSlot(null)
    setFile(f)
    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result)
    reader.readAsDataURL(f)
  }

  // TESTEUR-4b : photo prise depuis l'Accueil, Nutrition ou le Journal vierge, reprise une seule fois.
  useEffect(() => {
    const f = takePendingMealPhoto()
    if (f) {
      handleFile(f)
      setPhotoSlot(mealSlot)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onInputChange = (e) => {
    const f = e.target.files?.[0]
    if (f) handleFile(f)
  }

  const onDrop = (e) => {
    e.preventDefault()
    e.currentTarget.classList.remove('dragover')
    const f = e.dataTransfer?.files?.[0]
    if (f) handleFile(f)
  }

  const onDragOver = (e) => {
    e.preventDefault()
    e.currentTarget.classList.add('dragover')
  }

  const onDragLeave = (e) => {
    e.currentTarget.classList.remove('dragover')
  }

  const analyze = async () => {
    if (!file) return
    if (!canAnalyzeMeals()) {
      setError(MISSING_KEY_MESSAGE)
      return
    }
    if (needsAiConsent()) {
      if (!(await askConsent('ai_meal'))) return
      rememberAiConsent()
    }
    setLoading(true)
    setError(null)
    setResult(null)
    setSavedId(null)
    try {
      const data = await analyzeMealPhoto(file)
      setResult(data)
      setItems(data.items || [])
      setDishName(data.dish || '')
    } catch (err) {
      setError(err.message || "Erreur lors de l’analyse.")
    } finally {
      setLoading(false)
    }
  }

  const saveMeal = async () => {
    const toSave = items.filter((it) => it.ingredient)
    if (!toSave.length) return
    const dish = dishToSave(dishName)
    setSaving(true)
    setError(null)
    try {
      const id = await createEntry({
        type: 'food',
        source: 'app_food',
        ...(photoSlot && slotPastAt ? { at: slotPastAt } : {}),
        payload: {
          items: toSave.map(itemForStorage),
          provider: result.provider,
          ...(result.model ? { model: result.model } : {}),
          ...(dish ? { dish } : {}),
          ...(photoSlot ? { slot: photoSlot } : {}),
        },
      })
      setSavedId(id)
      markMealNoted()
      loadRecent()
      window.dispatchEvent(new CustomEvent('health-entries-updated'))
    } catch (err) {
      setError(err.message || "Erreur lors de l’enregistrement.")
    } finally {
      setSaving(false)
    }
  }

  const reset = () => {
    setFile(null)
    setPreview(null)
    setResult(null)
    setItems([])
    setSavedId(null)
    setError(null)
    if (cameraInputRef.current) cameraInputRef.current.value = ''
    if (galleryInputRef.current) galleryInputRef.current.value = ''
  }

  return (
    <section className="food-page">
      {disclosure}
      {add ? (
        <div className="meal-add-head">
          <button type="button" className="meal-add-back" onClick={goBack} aria-label="Retour">
            <LineIcon name="chevron" size={22} />
          </button>
          <h2 className="page-title">{NEW_MEAL_TITLE}</h2>
        </div>
      ) : (
        <>
          <JournalTabs />
          <h2 className="page-title">Vos repas</h2>
          {/* R29-REPAS-ANCIENNE-PAGE (suite) : un seul bouton vers « Nouveau repas », sans l'ancienne zone d'ajout */}
          {/* Sans repas, « Ajouter mon premier repas » (plus bas) suffit */}
          {!preview && !quickMeal && !quickSaved && recentMeals.length > 0 && (
            <Link to={MEAL_ADD_PATH} state={keepTab(location.state)} className="upload-btn upload-btn--primary meal-add-link">
              <LineIcon name="plus" /> Ajouter un repas
            </Link>
          )}
        </>
      )}

      <div
        // Sur « Vos repas », la zone reste dans la page (champs photo de « Ajouter mon premier repas ») mais cachée
        hidden={add ? Boolean(preview || quickMeal || quickSaved) : true}
        className={`upload-zone${add ? ' meal-add-choices' : ''}`}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
      >
        {/* Hidden input wired to camera (rear camera hint) */}
        <input
          ref={cameraInputRef}
          id="camera-upload"
          type="file"
          accept="image/*"
          capture="environment"
          onChange={onInputChange}
          aria-label="Prendre une photo"
          className="hidden-file-input"
        />
        {/* Hidden input wired to gallery (no capture attribute) */}
        <input
          ref={galleryInputRef}
          id="gallery-upload"
          type="file"
          accept="image/*"
          onChange={onInputChange}
          aria-label="Choisir depuis la galerie"
          className="hidden-file-input"
        />

        <div className="upload-actions">
          <label htmlFor="camera-upload" className="upload-btn upload-btn--primary">
            <LineIcon name="camera" /> Photo du repas
          </label>
          <label htmlFor="gallery-upload" className="upload-btn">
            <LineIcon name="image" /> Galerie
          </label>
          {!quickMeal && (
            <button
              type="button"
              className="upload-btn quick-meal-btn"
              onClick={() => startQuickMeal()}
              aria-label="Décrire ou saisir sans photo"
            >
              <LineIcon name="pen" /> {add ? 'Décrire sans photo' : 'Décrire'}
            </button>
          )}
        </div>
      </div>

      {add && !quickMeal && !preview && !quickSaved && habits.length > 0 && (
        <div className="meal-habits">
          {/* POLISH-SIM-111 : un repas noté une fois y figure déjà (refaire un repas récent) */}
          <h3 className="section-title">Refaire un repas</h3>
          <ul className="meal-habits-list">
            {habits.map((h) => (
              <li key={h.key}>
                <button
                  type="button"
                  className="meal-habit"
                  onClick={() => redo({ dish: h.dish, items: h.items })}
                  aria-label={`Refaire ${h.label}${h.count > 1 ? ` (${h.count} fois)` : ''}`}
                >
                  <span className="meal-habit-name">{h.label}</span>
                  <span className="meal-habit-meta">
                    {h.kcal > 0 ? `≈ ${h.kcal.toLocaleString(appLocale())} kcal` : `${h.items.length} ingr.`}
                    {h.count > 1 && ` · ${h.count} fois`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {quickMeal && (
        <NewMealForm
          key={quickMeal.nonce}
          title={quickMeal.title}
          // Sur l'écran « Nouveau repas », le formulaire ne répète pas le titre de l'écran
          hideTitle={add && quickMeal.title === NEW_MEAL_TITLE}
          dish={quickMeal.dish}
          initialItems={quickMeal.items}
          slot={quickMeal.slot}
          autoFocusDescription={focusDescription}
          onCancel={() => { setQuickMeal(null); setFocusDescription(false) }}
          onSaved={(payload) => {
            setQuickMeal(null)
            setQuickSaved(payload ?? {})
            loadRecent()
          }}
        />
      )}

      {quickSaved && !quickMeal && (
        // POLISH-SIM-202 : la confirmation redit le repas (nom, kcal) au lieu d'un écran vide
        <p className="saved-msg quick-saved" role="status">
          ✓ Repas enregistré
          {quickSaved.items?.length > 0 && (
            <span className="quick-saved-meal">
              {mealLabel(quickSaved)}
              {mealKcal(quickSaved.items) > 0 &&
                ` · ${mealUncounted(quickSaved.items).length ? '≥' : '≈'} ${mealKcal(quickSaved.items).toLocaleString(appLocale())} kcal`}
            </span>
          )}
        </p>
      )}
      {add && quickSaved && !quickMeal && (
        <div className="actions meal-add-done">
          <button type="button" className="btn" onClick={goBack}>Terminé</button>
        </div>
      )}

      {preview && (
        <div className="preview-wrap">
          <img src={preview} alt="Aperçu" />
        </div>
      )}

      {preview && photoSlot && slotPastAt && (
        <p className="meal-slot-hint">{mealSlotPhrase(photoSlot)}, rangé à {timeOf(slotPastAt)}</p>
      )}

      {preview && !result && (
        <div className="actions">
          <button type="button" className="btn btn-secondary" onClick={reset}>
            Annuler
          </button>
          <button type="button" className="btn" onClick={analyze} disabled={loading}>
            {loading ? 'Analyse…' : 'Analyser les ingrédients'}
          </button>
        </div>
      )}

      {preview && !result && (
        <>
          <AiCreditsHint />
          <p className="hint gemini-privacy">{aiPrivacyHint('photo')}</p>
        </>
      )}

      {loading && (
        <div className="loading food-pilou-sniff">
          {/* Lot VIE (étape 11) : Pilou renifle l'assiette pendant l'analyse (SPEC journée § 3.1) */}
          <PilouFigure size={72} expr="curieux" move="sniff" />
          <p>Pilou regarde votre assiette…</p>
        </div>
      )}

      {error && <div className="error-msg" role="alert">{error}</div>}

      {result && !loading && (
        <section className="results" aria-labelledby="results-title">
          <h2 id="results-title">Ingrédients détectés</h2>
          {/* R29-REPAS-ANCIENNE-PAGE : une seule ligne sous le titre (avant : étiquette « Analyse IA · une estimation »
              puis trois lignes d'avertissement qui redisaient la même chose). */}
          <div className="results-hint">
            {result.items?.length > 0
              ? (savedId ? 'Estimation de l’IA.' : 'Estimation de l’IA : vérifiez les grammes avant d’enregistrer.')
              : 'Aucun ingrédient reconnu. Ajoutez-les ci-dessous ou essayez une autre photo.'}
            {FEATURES.aiModelName && (result.model || result.provider) && (
              <details className="provider-details">
                <summary>détails</summary>
                <span>Modèle : {result.model || result.provider}</span>
              </details>
            )}
          </div>
          {result.dish && (
            <MealNameField id="photo-meal-name" value={dishName} onChange={setDishName} disabled={Boolean(savedId) || saving} />
          )}
          <MealEditor items={items} onChange={setItems} disabled={Boolean(savedId) || saving} />
          {/* Avant d'enregistrer : les FODMAP du repas tel que corrigé (N4), comme sur la carte enregistrée. */}
          {showFodmap && <MealFodmapLine items={items} />}
          <div className="actions">
            {savedId ? (
              <p className="saved-msg">✓ Repas enregistré</p>
            ) : (
              <button
                type="button"
                className="btn"
                onClick={saveMeal}
                disabled={saving || items.length === 0}
              >
                {saving ? 'Enregistrement…' : 'Enregistrer ce repas'}
              </button>
            )}
            {add && savedId ? (
              <button type="button" className="btn" onClick={goBack}>Terminé</button>
            ) : (
              <button type="button" className="btn btn-secondary" onClick={reset}>
                Nouvelle photo
              </button>
            )}
          </div>
        </section>
      )}

      {!add && <h3 className="section-title">Derniers repas enregistrés</h3>}
      {add ? null : recentMeals.length === 0 ? (
        <MealsEmpty inputId="camera-upload" />
      ) : (
        <>
          {mealDays.slice(0, visibleDays).map((day) => {
            const { title, date } = dayHeading(day.dateKey)
            return (
              <section key={day.dateKey} className="meal-day" aria-label={`${title} ${date}`}>
                <h4 className="meal-day-title">
                  <span>{title} <span className="meal-day-date">{date}</span></span>
                  {/* Un seul repas : sa carte donne déjà l'estimation, le titre ne la redit pas. */}
                  {day.meals.length > 1 && (
                    <span className="meal-day-total">
                      {day.meals.length} repas
                      {day.kcal > 0 && ` · ${day.meals.some((e) => mealUncounted(e.payload?.items).length) ? '≥' : '≈'} ${day.kcal.toLocaleString(appLocale())} kcal`}
                    </span>
                  )}
                </h4>
                <ul className="meals-list">
                  {day.meals.map((e) => (
                    <li key={e.id} className="meal-card">
                      <div className="meal-head">
                        <time className="meal-at" dateTime={e.at}>{timeOf(e.at)}</time>
                        {mealKcal(e.payload?.items) > 0 && (
                          <span className="meal-kcal">
                            {`${mealUncounted(e.payload.items).length ? '≥' : '≈'} ${mealKcal(e.payload.items).toLocaleString(appLocale())} kcal`}
                          </span>
                        )}
                      </div>
                      {e.payload?.dish && <p className="meal-dish">{e.payload.dish}</p>}
                      {editingId === e.id ? (
                        <SavedMealEditor
                          entry={e}
                          onCancel={() => setEditingId(null)}
                          onSaved={() => {
                            setEditingId(null)
                            loadRecent()
                          }}
                        />
                      ) : (
                        <MealRow
                          e={e}
                          onRedo={() => navigate(MEAL_ADD_PATH, { state: { redoMeal: e.payload, ...keepTab(location.state) } })}
                          onEdit={() => setEditingId(e.id)}
                          onDeleted={(id) => setRecentMeals((meals) => meals.filter((m) => m.id !== id))}
                        />
                      )}
                      {showFodmap && editingId !== e.id && <MealFodmapLine items={e.payload?.items} />}
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
          {mealDays.length > visibleDays && (
            <button
              type="button"
              className="btn btn-secondary day-more-btn"
              onClick={() => setVisibleDays((n) => n + MORE_DAYS)}
            >
              Voir les jours précédents
            </button>
          )}
        </>
      )}
    </section>
  )
}

import { useId, useState } from 'react'
import { defaultGrams, itemKcal, mealKcal, mealUncounted, quantityUnit, searchIngredients, setItemGrams } from '../services/mealEditing'
import './MealEditor.css'
import { frenchLigatures } from '../utils/format'
import { appLocale } from '../i18n/locale.js'

const STEP_G = 10
/** Au-delà, une portion fait demander « c'est bien ça ? », sans rien bloquer (POLISH-SIM-153). */
export const IMPLAUSIBLE_G = 2000

const kgText = (g) => (g / 1000).toLocaleString(appLocale(), { maximumFractionDigits: 1 })

/**
 * Liste d'ingrédients modifiable avant enregistrement : grammes, suppression, ajout et
 * remplacement par recherche dans la base, kcal par ingrédient et total.
 */
/**
 * POLISH-SIM-169 : au toucher, tout le nombre est sélectionné, pour que taper « 120 » remplace « 100 » au lieu de
 * s'y ajouter (« 100 » + 20 → 10020). L'iPhone perd une sélection faite pendant le focus : refaite juste après.
 */
function selectAll(e) {
  const el = e.currentTarget
  el.select?.()
  setTimeout(() => { if (document.activeElement === el) el.select?.() }, 0)
}

export default function MealEditor({ items, onChange, disabled = false }) {
  const searchId = useId()
  const [query, setQuery] = useState('')
  const [replaceIndex, setReplaceIndex] = useState(null)
  const suggestions = searchIngredients(query, 6)
  const total = mealKcal(items)
  const uncounted = mealUncounted(items)

  const update = (index, next) => onChange(items.map((it, i) => (i === index ? next : it)))
  const remove = (index) => {
    onChange(items.filter((_, i) => i !== index))
    setReplaceIndex(null)
  }
  const nudge = (index, delta) => {
    const current = items[index].quantity_g ?? 0
    update(index, setItemGrams(items[index], current + delta))
  }

  const pick = (name) => {
    if (replaceIndex != null && items[replaceIndex]) {
      const { ingredient: _old, unknown: _u, confidence: _c, ...rest } = items[replaceIndex]
      const next = { ...rest, ingredient: name }
      update(replaceIndex, rest.quantity_g != null ? setItemGrams(next, rest.quantity_g) : next)
    } else {
      onChange([...items, setItemGrams({ ingredient: name }, defaultGrams(name))])
    }
    setQuery('')
    setReplaceIndex(null)
  }

  const startReplace = (index) => {
    setReplaceIndex(index)
    setQuery(items[index].ingredient)
  }

  const searchLabel = replaceIndex != null ? `Remplacer par` : 'Ajouter un ingrédient'

  return (
    <div className="meal-editor">
      <ul className="meal-editor-list">
        {items.map((item, i) => {
          const kcal = itemKcal(item)
          const unit = quantityUnit(item.ingredient)
          const unitWord = unit === 'ml' ? 'Millilitres' : 'Grammes'
          return (
            <li key={i} className={`meal-editor-item${item.unknown ? ' is-unknown' : ''}`}>
              <div className="mei-head">
                <span className="mei-name">{frenchLigatures(item.ingredient)}</span>
                {item.confidence === 'low' && <span className="mei-badge">à vérifier</span>}
                <span className="mei-kcal">{kcal != null ? `${kcal} kcal` : '—'}</span>
              </div>
              {item.unknown && (
                <p className="mei-warn">
                  Aliment absent de la base : ses nutriments ne seront pas comptés.
                  {!disabled && (
                    <button
                      type="button"
                      className="mei-link"
                      onClick={() => startReplace(i)}
                      aria-label={`Remplacer ${item.ingredient}`}
                    >
                      Remplacer
                    </button>
                  )}
                </p>
              )}
              {item.quantity_g > IMPLAUSIBLE_G && (
                <p className="mei-warn" role="status">{kgText(item.quantity_g)} kg, c’est bien ça ?</p>
              )}
              <div className="mei-controls">
                <button
                  type="button"
                  className="mei-step"
                  onClick={() => nudge(i, -STEP_G)}
                  disabled={disabled || !item.quantity_g}
                  aria-label={`Retirer ${STEP_G} ${unit} à ${item.ingredient}`}
                >
                  −
                </button>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="5"
                  className="mei-grams"
                  value={item.quantity_g ?? ''}
                  placeholder="?"
                  disabled={disabled}
                  onChange={(e) => update(i, setItemGrams(item, e.target.value))}
                  onFocus={selectAll}
                  aria-label={`${unitWord} de ${item.ingredient}`}
                />
                <span className="mei-unit">{unit}</span>
                <button
                  type="button"
                  className="mei-step"
                  onClick={() => nudge(i, STEP_G)}
                  disabled={disabled}
                  aria-label={`Ajouter ${STEP_G} ${unit} à ${item.ingredient}`}
                >
                  +
                </button>
                {!disabled && (
                  <button
                    type="button"
                    className="mei-remove"
                    onClick={() => remove(i)}
                    aria-label={`Supprimer ${item.ingredient}`}
                  >
                    ✕
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      {items.length > 0 && (
        <p className="meal-editor-total">
          {uncounted.length === items.length ? (
            <>Total estimé : <strong>inconnu</strong><span className="mei-total-note">, aucun aliment compté</span></>
          ) : (
            <>
              Total estimé : <strong>≈ {total.toLocaleString(appLocale())} kcal</strong>
              {uncounted.length > 0 && (
                <span className="mei-total-note">, sans {uncounted.map(frenchLigatures).join(', ')}</span>
              )}
            </>
          )}
        </p>
      )}

      {!disabled && (
        <div className="meal-editor-add">
          <label className="mei-search-label" htmlFor={searchId}>{searchLabel}</label>
          <div className="mei-search-row">
            <input
              id={searchId}
              type="search"
              className="mei-search"
              placeholder="ex. riz, poulet, huile d’olive…"
              value={query}
              autoComplete="off"
              onChange={(e) => setQuery(e.target.value)}
            />
            {replaceIndex != null && (
              <button
                type="button"
                className="mei-link"
                onClick={() => { setReplaceIndex(null); setQuery('') }}
              >
                Annuler
              </button>
            )}
          </div>
          {suggestions.length > 0 && (
            <ul className="mei-suggestions" role="listbox" aria-label="Suggestions d’ingrédients">
              {suggestions.map((name) => (
                <li key={name} role="option" aria-selected="false" tabIndex={0}
                  onClick={() => pick(name)}
                  onKeyDown={(e) => { if (e.key === 'Enter') pick(name) }}
                >
                  {frenchLigatures(name)}
                </li>
              ))}
            </ul>
          )}
          {query.trim().length >= 2 && suggestions.length === 0 && (
            <p className="mei-none">Aucun aliment trouvé. Essayez un mot plus simple.</p>
          )}
        </div>
      )}
    </div>
  )
}

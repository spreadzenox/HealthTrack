/**
 * Bandeau d'ajout de l'Accueil (nouvel écran Aujourd'hui, revue design du propriétaire du 07/11, AUJ-1) : le seul
 * vrai endroit pour ajouter, juste sous la date. Repas en photo (ouvre l'appareil photo), bien-être (note de 1 à 5),
 * digestion (note digestive dans une fenêtre), cigarette si le compteur est actif, et « Autre chose » pour le reste.
 * Chaque bouton garde la couleur de son thème (leçon 12) : vert = bien-être, orange = digestion, neutre = le reste.
 */
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import AddSheet from './AddSheet'
import MealPhotoButton, { MEAL_ADD_PATH } from './MealPhotoButton'
import LineIcon from './LineIcon'
import WeightEntrySheet from './WeightEntrySheet'
import { useCurrentTab } from './tabs'
import './AddStrip.css'

/**
 * @param {{
 *   onWellbeing: () => void,
 *   digestion?: import('react').ReactNode,
 *   stool?: import('react').ReactNode,
 *   cigarette?: import('react').ReactNode,
 *   cigaretteInStrip?: boolean,
 *   onCountCigarettes?: () => void,
 *   period?: import('react').ReactNode,
 *   open?: null | 'digestion' | 'stool' | 'period' | 'other' | 'weight',
 *   onOpenChange?: (open: null | 'digestion' | 'stool' | 'period' | 'other' | 'weight') => void,
 * }} props
 *   `open` / `onOpenChange` : fenêtre ouverte, pilotable de l'extérieur (« Noter ma digestion » du bloc digestif,
 *   AUJ-4 : le même geste que le bouton du bandeau).
 */
export default function AddStrip({
  onWellbeing, digestion = null, stool = null, period = null, cigarette = null, cigaretteInStrip = false, onCountCigarettes, open: openProp, onOpenChange,
}) {
  const [innerOpen, setInnerOpen] = useState(null)
  const otherButton = useRef(null)
  const tab = useCurrentTab()
  const open = openProp !== undefined ? openProp : innerOpen
  const setOpen = onOpenChange ?? setInnerOpen
  const close = () => setOpen(null)
  const closeOther = () => {
    close()
    otherButton.current?.focus()
  }
  return (
    <section id="today-add" className="add-strip" aria-label="Ajouter">
      <div className="add-strip-row">
        <MealPhotoButton className="add-chip is-meal">
          <LineIcon name="camera" size={22} />
          <span>Repas</span>
        </MealPhotoButton>
        <button type="button" className="add-chip is-wellbeing" onClick={onWellbeing}>
          <LineIcon name="smile" size={22} />
          <span>Bien-être</span>
        </button>
        {digestion && (
          <button type="button" className="add-chip is-digestion" onClick={() => setOpen('digestion')}>
            <LineIcon name="digestion" size={22} />
            <span>Digestion</span>
          </button>
        )}
        {/* AUJ-1b : la photo des selles, geste explicite ; la fenêtre dit ce qui part avant d'ouvrir l'appareil photo */}
        {stool && (
          <button type="button" className="add-chip is-digestion" onClick={() => setOpen('stool')}>
            <LineIcon name="camera" size={22} />
            <span>Selles</span>
          </button>
        )}
        {/* CYCLE-2 : les règles en un geste, seulement avec « Mon cycle » ou des données de cycle (rose = corps) */}
        {period && (
          <button type="button" className="add-chip is-body" onClick={() => setOpen('period')}>
            <LineIcon name="drop" size={22} />
            <span>Règles</span>
          </button>
        )}
        {cigarette && cigaretteInStrip && <div className="add-chip-slot">{cigarette}</div>}
        <button ref={otherButton} type="button" className="add-chip" onClick={() => setOpen('other')}>
          <LineIcon name="dots" size={22} />
          <span>Autre chose</span>
        </button>
      </div>

      {open === 'digestion' && <AddSheet title="Ma digestion" onClose={close}>{digestion}</AddSheet>}
      {open === 'stool' && <AddSheet title="Photo des selles" onClose={close}>{stool}</AddSheet>}
      {open === 'period' && <AddSheet title="Mes règles" onClose={close}>{period}</AddSheet>}
      {open === 'weight' && <WeightEntrySheet onClose={closeOther} />}
      {open === 'other' && (
        <AddSheet title="Autre chose" onClose={closeOther} focusOnOpen>
          <div className="add-sheet-list">
            <button type="button" className="add-sheet-item add-sheet-weight" onClick={() => setOpen('weight')}>
              <LineIcon name="scale" size={20} />
              Noter mon poids
            </button>
            <Link to={MEAL_ADD_PATH} state={{ describeMeal: true, tab }} className="add-sheet-item">
              <LineIcon name="pen" size={20} />
              Décrire un repas
            </Link>
            {/* POLISH-SIM-42 : pas de « + 1 cigarette » d'un toucher pour qui ne fume pas ; on active le compteur. */}
            {cigarette && !cigaretteInStrip && onCountCigarettes && (
              <button type="button" className="add-sheet-item" onClick={() => { onCountCigarettes(); close() }}>
                <LineIcon name="cigarette" size={20} />
                Je fume : compter mes cigarettes
              </button>
            )}
          </div>
        </AddSheet>
      )}
    </section>
  )
}

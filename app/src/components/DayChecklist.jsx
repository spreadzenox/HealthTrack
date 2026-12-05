/**
 * La checklist de « Ma journée » (refonte « Compagnon », étape 3 ; brief § 4, specs/journee.SPEC.md § 1, 2 et 8) :
 * seulement ce qui se note à la main. Calories du jour (repas notés), bien-être (« Noter »), digestion le soir (seulement avec l'objectif digestion). Une ligne part quand
 * c'est fait ; tout fait : « Plus rien à faire ». « Déjà noté (n) » rouvre les saisies du jour pour les modifier, notes
 * digestives d'un moment comprises (POLISH-SIM-123 : « Noté à 08:35 : Gêne » sous la ligne du soir).
 * Étape 4 : une ligne miel par habitude suivie, « Oui » et « Non » de même poids (on note, on ne juge pas).
 * Aucun compteur de jours manqués (brief § 5). R29-REPAS-CALORIES (décision du propriétaire du 29/11) : les
 * calories du jour remplacent les cercles Matin, Midi, Soir (« Compter mes calories » dans Paramètres).
 * Étape 11 (lot VIE) : la bannière de Pilou remplace « Encore N choses » et répond à chaque saisie ; la fin de
 * journée est la sienne (fête sobre, ou le calme du soir à partir de 21 h).
 * POLISH-SIM-152 : une habitude répondue reste à sa place (« Noté ») tant qu'il en reste à répondre, pour que la
 * ligne suivante ne remonte pas sous le doigt ; la dernière réponse les range toutes ensemble.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { dayChecklist } from '../services/dayChecklist'
import { GUT_EVENING_FROM_HOUR, gutLevelLabel } from '../services/today'
import { mealTitle } from '../services/mealEditing'
import { scoreToChoice } from '../services/mood/wellbeingScale'
import { appLocale } from '../i18n/locale.js'
import MealPhotoButton, { MEAL_ADD_PATH } from './MealPhotoButton'
import LineIcon from './LineIcon'
import { useCurrentTab } from './tabs'
import CalorieTargetSheet from './CalorieTargetSheet'
import { shouldOfferCalorieTarget } from '../settings/calorieGoal'
import PilouBanner from '../companion/life/PilouBanner'
import PilouFigure from '../companion/life/PilouFigure'
import { finishedLine } from '../companion/life/lines'
import { companionName } from '../companion/life/companionState'
import { useDayDone } from '../companion/life/useDayDone'
import { localDateKey } from '../services/analysisEngine'
import './DayChecklist.css'

/** Temps laissé à la ligne pour dire « Noté » puis partir (spec § 2 : pose ≥ 300 ms, glissé 400 ms). */
export const LEAVE_MS = 700

const TASKS = {
  calories: { title: 'Calories du jour', tone: 'peach' },
  wellbeing: { title: 'Bien-être', tone: 'mint' },
  gut: { title: 'Votre digestion ce soir', tone: 'peach' },
}

/** Titre et couleur d'une tâche ; une habitude porte son nom et le miel (brief § 6). */
const metaOf = (t) => (t.habit ? { title: t.habit.label, tone: 'honey' }
  : t.id === 'calories' && !t.counting ? { title: 'Repas', tone: 'peach' } : TASKS[t.id])

const hhmm = (iso) => new Date(iso).toLocaleTimeString(appLocale(), { hour: '2-digit', minute: '2-digit' })
const remainingText = (n) => `Encore ${n} ${n > 1 ? 'choses' : 'chose'} aujourd’hui`

const kcalText = (n) => `${Math.round(n).toLocaleString(appLocale())}\u00a0kcal`

/**
 * Ce qui reste, en mots, pour « Encore N choses » touchée (POLISH-SIM-216) : les calories disent où l'on en est du
 * repère, le bilan du soir dit son heure. Seulement ce qui compte dans N.
 */
function todoLabels(tasks) {
  return tasks.filter((t) => !t.done && !t.optional).map((t) => {
    if (t.id === 'calories') return t.target ? `Calories du jour : ${kcalText(t.kcal)} sur ${kcalText(t.target)}` : metaOf(t).title
    if (t.id === 'gut' && !t.available) return `Votre digestion ce soir, à partir de ${GUT_EVENING_FROM_HOUR} h`
    return metaOf(t).title
  })
}

/**
 * R29-REPAS-CALORIES (décision du 29/11) : « Calories du jour » à la place des trois cercles. Le total, une barre vers
 * le repère (sans couleur ni message au-delà : règle 6), les repas notés avec leurs kcal, puis « Photographier » et
 * « Décrire ». Un repas aux grammes inconnus dit « grammes à préciser ». Sans calories comptées : les repas seuls.
 */
function CaloriesLine({ task }) {
  const tab = useCurrentTab()
  const { counting, kcal, target } = task
  const fill = target ? Math.min(1, kcal / target) : 0
  // Sans repas ni repère, pas de « 0 kcal » : il se lisait comme un manque chez qui ne note pas ses repas (personas, 30/11)
  const showTotal = counting && (target || task.meals.length > 0)
  return (
    <>
      <div className="day-line-head">
        <span className="day-line-title">{counting ? 'Calories du jour' : 'Repas'}</span>
        {showTotal && (
          <span className="day-line-count" data-testid="day-kcal-total">
            {target ? `${kcalText(kcal)} sur ${kcalText(target)}` : kcalText(kcal)}
          </span>
        )}
      </div>
      {counting && target && (
        <div className="day-kcal-bar" role="progressbar" aria-label="Calories du jour" aria-valuemin={0}
          aria-valuemax={target} aria-valuenow={Math.min(kcal, target)}>
          <span style={{ width: `${fill * 100}%` }} />
        </div>
      )}
      {task.meals.length > 0 && (
        <ul className="day-kcal-meals">
          {task.meals.map(({ entry, kcal: k, uncounted }) => (
            <li key={entry.id ?? entry.at}>
              <Link to="/food" state={{ tab }} className="day-kcal-meal">
                <span className="day-noted-time mono">{hhmm(entry.at)}</span>
                <span className="day-kcal-meal-name">{mealTitle(entry)}</span>
                {counting && (
                  <span className="day-kcal-meal-kcal">{uncounted ? 'grammes à préciser' : k > 0 ? kcalText(k) : ''}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="day-kcal-actions">
        <MealPhotoButton className="day-kcal-action" ariaLabel="Photographier un repas">
          <LineIcon name="camera" size={20} /> Photographier
        </MealPhotoButton>
        {/* R29-REPAS-TEXTE : un repas sans photo se note d'ici, sans passer par l'appareil photo */}
        <Link to={MEAL_ADD_PATH} state={{ describeMeal: true, tab }} className="day-kcal-action">Décrire</Link>
      </div>
      {counting && !target && (
        <Link to="/settings#calories" className="day-meals-link">Choisir mon repère</Link>
      )}
    </>
  )
}

function NoteLine({ title, hint, sub, onNote, onMoment }) {
  return (
    <>
      <div className="day-line-row">
        <span className="day-line-titles">
          <span className="day-line-title">{title}</span>
          {sub && <span className="day-line-sub">{sub}</span>}
        </span>
        {onNote
          ? <button type="button" className="day-line-btn" onClick={onNote}>Noter</button>
          : <span className="day-line-hint">{hint}</span>}
      </div>
      {/* POLISH-DIGESTION-AVANT-SOIR : une gêne du matin se note ici aussi, dans la même feuille. */}
      {onMoment && <button type="button" className="day-line-moment" onClick={onMoment}>Noter un moment</button>}
    </>
  )
}

function HabitLine({ habit, onAnswer }) {
  return (
    <div className="day-line-row">
      <span className="day-line-title">{habit.label}</span>
      <span className="day-habit-answers">
        <button type="button" className="day-habit-btn" onClick={() => onAnswer(habit, true)}>Oui</button>
        <button type="button" className="day-habit-btn" onClick={() => onAnswer(habit, false)}>Non</button>
      </span>
    </div>
  )
}

/**
 * @param {{ entries: object[], askGut?: boolean, habits?: { id: string, label: string }[], now?: Date,
 *   sheetOpen?: boolean, onWellbeing: (entry?: object) => void, onGut: () => void,
 *   onHabit?: (habit: object, done: boolean) => void, onHabitUndo?: (entry: object) => void }} props
 */
export default function DayChecklist({ entries, askGut = false, habits = [], now, sheetOpen = false, onWellbeing, onGut, onHabit, onHabitUndo }) {
  const at = now || new Date()
  const list = dayChecklist(entries, { now: at, askGut, habits })
  const [notedOpen, setNotedOpen] = useState(false)
  const tab = useCurrentTab()
  // R29-REPAS-CALORIES : au premier repas noté sans repère, la feuille du repère s'ouvre une fois.
  // POLISH-SIM-215 : seulement juste après le repas noté, jamais en touchant l'onglet.
  // POLISH-SIM-185 : une seule feuille à la fois ; si une autre est ouverte, celle du repère attend qu'elle se ferme.
  const [, setGoalVersion] = useState(0)
  const offerTarget = !sheetOpen && shouldOfferCalorieTarget(list.tasks.find((t) => t.id === 'calories'))
  // Une ligne faite sous nos yeux reste le temps de dire « Noté », puis part (spec § 2). Une habitude répondue
  // attend les autres sur place (POLISH-SIM-152). Effet avant l'affichage : la ligne ne disparaît pas une image.
  const pendingBefore = useRef(null)
  const timers = useRef([])
  const [leaving, setLeaving] = useState([])
  const [held, setHeld] = useState([])
  const [said, setSaid] = useState('')
  // « id, tabulation, titre » par ligne à faire : une ligne qui part garde son titre, habitude comprise
  const pendingKey = list.tasks.filter((t) => !t.done).map((t) => `${t.id}\t${metaOf(t).title}`).join('\n')
  useLayoutEffect(() => {
    const before = pendingBefore.current
    const pending = pendingKey ? pendingKey.split('\n').map((line) => line.split('\t')) : []
    pendingBefore.current = pending
    if (!before) return
    const gone = before.filter(([id]) => !pending.some(([p]) => p === id))
    if (!gone.length) return
    const isHabit = (id) => id.startsWith('habit:')
    const habitsLeft = pending.some(([id]) => isHabit(id))
    const goneIds = gone.map(([id]) => id)
    let ids = goneIds
    if (habitsLeft) {
      setHeld((h) => [...new Set([...h, ...goneIds.filter(isHabit)])])
      ids = goneIds.filter((id) => !isHabit(id))
    } else {
      // Plus aucune habitude à répondre : celles qui attendaient partent avec la dernière.
      ids = [...new Set([...goneIds, ...held])]
      setHeld([])
    }
    setSaid(`${gone.map(([, title]) => title).join(', ')} : noté. ${list.remaining ? `${remainingText(list.remaining)}.` : 'Plus rien à faire.'}`)
    if (!ids.length) return
    setLeaving((l) => [...new Set([...l, ...ids])])
    timers.current.push(setTimeout(() => setLeaving((l) => l.filter((id) => !ids.includes(id))), LEAVE_MS))
  }, [pendingKey]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const shown = list.tasks.filter((t) => !t.done || leaving.includes(t.id) || held.includes(t.id))
  const finished = list.allDone && !leaving.length
  useDayDone(finished)

  return (
    <section className="day-checklist" aria-label="À noter aujourd’hui">
      <p className="visually-hidden" role="status">{said}</p>
      {offerTarget && <CalorieTargetSheet onClose={() => setGoalVersion((v) => v + 1)} />}
      {!finished && (
        <PilouBanner entries={entries} tasks={list.tasks} remaining={list.allDone ? 0 : list.remaining}
          todayKey={localDateKey(at.toISOString())} now={at} todo={todoLabels(list.tasks)} />
      )}
      {shown.map((t) => {
        const gone = t.done
        const waits = gone && !leaving.includes(t.id)
        const meta = metaOf(t)
        return (
          <div key={t.id} role="group" aria-label={meta.title} data-tone={meta.tone}
            className={`day-line${gone ? (waits ? ' is-answered' : ' is-leaving') : ''}${t.id === 'gut' && !t.available && !gone ? ' is-waiting' : ''}`}>
            {gone ? (
              <div className="day-line-row">
                <span className="day-line-title">{meta.title}</span>
                <span className="day-line-done"><LineIcon name="check" size={18} /> Noté</span>
              </div>
            ) : (
              <>
                {t.id === 'calories' && <CaloriesLine task={t} />}
                {t.id === 'wellbeing' && <NoteLine title="Bien-être" onNote={() => onWellbeing()} />}
                {t.habit && <HabitLine habit={t.habit} onAnswer={onHabit} />}
                {t.id === 'gut' && (
                  <NoteLine title="Votre digestion ce soir" hint={`À partir de ${GUT_EVENING_FROM_HOUR} h`}
                    sub={t.moment ? `Dans la journée : ${gutLevelLabel(t.moment.payload?.level).toLowerCase()} à ${hhmm(t.moment.at)}` : null}
                    onNote={t.available ? onGut : undefined} onMoment={t.available ? undefined : onGut} />
                )}
              </>
            )}
          </div>
        )
      })}
      {finished && (() => {
        const end = finishedLine(at.getHours(), companionName())
        return (
          <div className={`day-finished${end.move === 'sleep' ? ' is-night' : ''}`} data-tone="mint" data-testid="day-finished">
            <PilouFigure size={88} expr={end.expr} move={end.move} className="day-finished-pilou" />
            <h2 className="day-finished-title">{end.title}</h2>
            <p className="day-finished-text">{end.text}</p>
          </div>
        )
      })()}
      {list.noted.length > 0 && (
        <div className="day-noted">
          <button type="button" className="day-noted-toggle" aria-expanded={notedOpen} onClick={() => setNotedOpen((o) => !o)}>
            Déjà noté ({list.noted.length})
            <LineIcon name="chevron" size={18} className={notedOpen ? 'day-noted-chevron is-open' : 'day-noted-chevron'} />
          </button>
          {notedOpen && (
            <ul className="day-noted-list">
              {list.noted.map(({ kind, entry, habit }) => {
                const answer = kind === 'habit' ? `${habit.label} · ${entry.payload?.done ? 'oui' : 'non'}` : null
                const inner = (
                  <>
                    {kind !== 'habit' && <span className="day-noted-time mono">{hhmm(entry.at)}</span>}
                    <span className="day-noted-name">
                      {kind === 'meal' && mealTitle(entry)}
                      {kind === 'wellbeing' && `Bien-être · ${scoreToChoice(entry.payload?.score)} sur 5`}
                      {answer}
                      {kind === 'gut' && `Digestion du jour · ${gutLevelLabel(entry.payload?.level)}`}
                      {kind === 'gutMoment' && `Digestion · ${gutLevelLabel(entry.payload?.level)}`}
                    </span>
                    <LineIcon name="chevron" size={18} />
                  </>
                )
                return (
                  <li key={`${kind}-${entry.id ?? entry.at}`}>
                    {kind === 'meal' && <Link to="/food" state={{ tab }} className="day-noted-item">{inner}</Link>}
                    {kind === 'wellbeing' && <button type="button" className="day-noted-item" onClick={() => onWellbeing(entry)}>{inner}</button>}
                    {(kind === 'gut' || kind === 'gutMoment') && <button type="button" className="day-noted-item" onClick={onGut}>{inner}</button>}
                    {kind === 'habit' && (
                      <button type="button" className="day-noted-item" aria-label={`${answer}, changer la réponse`}
                        onClick={() => onHabitUndo?.(entry)}>{inner}</button>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}

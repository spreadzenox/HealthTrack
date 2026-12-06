import SeeExample from '../components/SeeExample'
import { useState, useEffect, useCallback, useMemo } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { eveningNotePlugin } from '../services/eveningNote'
import WellbeingPrompt from '../components/WellbeingPrompt'
import CigaretteQuickAdd from '../components/CigaretteQuickAdd'
import { shouldShowCigaretteCounter, setCigaretteCounterPinned } from '../settings/cigaretteCounter'
import DayStatusCard from '../components/DayStatusCard'
import PaymentIssueCard from '../components/PaymentIssueCard'
import LaunchEndCard from '../components/LaunchEndCard'
import { loadWellbeingToday } from '../services/mood/faceMoodData'
import { loadJournalEntries } from '../services/journalEntries'
import { buildDailyJournal } from '../services/dailyJournal'
import { localDateKey } from '../services/analysisEngine'
import { GutCard } from '../components/TodayCards'
import DigestBlock from '../components/DigestBlock'
import HomeGutObjective from '../components/HomeGutObjective'
import DayChecklist from '../components/DayChecklist'
import YesterdayHabits from '../components/YesterdayHabits'
import StoolPhotoLine from '../components/StoolPhotoLine'
import TodayBySource from '../components/TodayBySource'
import { useDetailsMode } from '../hooks/useDetailsMode'
import { headerLine, measureTiles } from '../services/today'
import { gutAsked, gutCardMode, shouldShowUnlockReminder, dismissUnlockReminder } from '../settings/onboarding'
import { describeFaceUnlock, getFaceSenseStatus } from '../services/faceSense'
import AddStrip from '../components/AddStrip'
import LineIcon from '../components/LineIcon'
import PeriodSheet from '../components/PeriodSheet'
import { listEntries, createEntry, deleteEntry } from '../storage/localHealthStorage'
import { habitEntry, yesterdayCatchUp, skipYesterday } from '../services/habits'
import { getHabits } from '../settings/habits'
import { CYCLE_TYPE, cycleVisible } from '../services/cycle'
import { goalsOf } from '../settings/onboarding'
import { TRIAL_TYPE, homeActIdle, homeTrial } from '../services/trials'
import { getAnalysis, lastAnalysis } from '../services/analysisRunner'
import { isExampleMode } from '../storage/exampleMode'
import { syncPilouWidget } from '../companion/world/widgetSync'
import CompanionHome from '../companion/bubbles/CompanionHome'
import { lanternToShow, markLanternShown } from '../companion/bubbles/morningLantern'
import { bus, EVENTS } from '../companion/bus'
import { useFirstWeekInputs } from '../companion/bubbles/useFirstWeekInputs'

/**
 * Refonte « Compagnon », étape 2 : l'ancien écran Aujourd'hui est rangé dans deux onglets. `view="home"` (Accueil) :
 * le bien-être du jour, les mesures, le lien vers Agir. `view="day"` (Ma journée) : ce qui se note à la main, la
 * checklist du jour d'abord (étape 3), puis le bandeau d'ajout et le bloc digestif. Pilou arrive à l'étape 8.
 */
export default function Dashboard({ view = 'home' }) {
  const home = view === 'home'
  const day = !home
  // Entrées des derniers jours : tuiles du jour et compteur de cigarettes (le journal des jours est dans l'onglet Journal)
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [wellbeingOpen, setWellbeingOpen] = useState(false)
  // « Déjà noté » de Ma journée rouvre la note du jour pour la modifier
  const [wellbeingEntry, setWellbeingEntry] = useState(undefined)
  // Écarts de « Ce qui change aujourd'hui », relus par la carte des analyses (TESTEUR-1d-3)
  // « Noter maintenant » d'Analyses › Digestion arrive ici avec la fenêtre « Ma digestion » ouverte (ORG-4)
  const location = useLocation()
  const [addOpen, setAddOpen] = useState(() => (location.state?.open === 'digestion' ? 'digestion' : null))
  // POLISH-SIM-223 : l'état reste sur l'entrée de l'historique ; « Terminé » d'un repas (retour arrière) rouvrait
  // « Ma digestion ». Lu une fois à l'arrivée, il est effacé.
  const navigate = useNavigate()
  const arrivedOpen = location.state?.open
  useEffect(() => {
    if (arrivedOpen) navigate(`${location.pathname}${location.search}${location.hash}`, { replace: true, state: null })
  }, [arrivedOpen]) // eslint-disable-line react-hooks/exhaustive-deps
  const [details, toggleDetails] = useDetailsMode()
  // L'objectif choisi règle l'Accueil : la carte des pistes parle sommeil avec « énergie et sommeil » (I155), la
  // carte ventre n'apparaît qu'avec « Mon ventre » (POL-4 ; aucune note effacée)
  const [gutMode] = useState(() => gutCardMode())
  // Bien-être estimé (visage) : undefined pendant la lecture, null sans aucune lecture avec un visage
  const [wellbeing, setWellbeing] = useState(undefined)
  // Rappel discret de la lecture au déverrouillage (POL-PLAY-84), une seule fois, pour qui a dit « Plus tard »
  const [unlockReminder, setUnlockReminder] = useState(false)
  useEffect(() => {
    if (!shouldShowUnlockReminder(undefined, { state: 'off' })) return undefined
    let alive = true
    getFaceSenseStatus()
      .then((s) => { if (alive) setUnlockReminder(shouldShowUnlockReminder(undefined, describeFaceUnlock(s))) })
      .catch(() => {})
    return () => { alive = false }
  }, [])
  const closeUnlockReminder = useCallback(() => {
    dismissUnlockReminder()
    setUnlockReminder(false)
  }, [])
  const days = useMemo(() => buildDailyJournal(entries), [entries])
  // POLISH-SIM-42 : « Je fume : compter mes cigarettes » met le compteur dans le bandeau (relu au rendu)
  const [, setCigaretteTick] = useState(0)
  // CYCLE-2 : « Règles » dans le bandeau avec « Mon cycle », ou dès qu'une donnée de cycle existe
  const [cycleOn, setCycleOn] = useState(() => cycleVisible(goalsOf(), false))
  useEffect(() => {
    if (cycleOn) return undefined
    let alive = true
    listEntries({ type: CYCLE_TYPE, limit: 1 })
      .then((rows) => { if (alive && rows.length) setCycleOn(true) })
      .catch(() => {})
    return () => { alive = false }
  }, [cycleOn])

  const loadEntries = useCallback(async (isCancelled = () => false) => {
    try {
      const r = await loadJournalEntries(false)
      if (!isCancelled()) setEntries(r.entries)
    } catch (e) {
      if (!isCancelled()) setError(e.message)
    } finally {
      if (!isCancelled()) setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    loadEntries(() => cancelled)
    const handler = () => loadEntries(() => cancelled)
    window.addEventListener('health-entries-updated', handler)
    return () => {
      cancelled = true
      window.removeEventListener('health-entries-updated', handler)
    }
  }, [loadEntries])

  useEffect(() => {
    let cancelled = false
    const load = () => loadWellbeingToday()
      .then((d) => { if (!cancelled) setWellbeing(d) })
      .catch(() => { if (!cancelled) setWellbeing(null) })
    load()
    window.addEventListener('health-entries-updated', load)
    return () => {
      cancelled = true
      window.removeEventListener('health-entries-updated', load)
    }
  }, [])

  // UPG-1 : l'essai en cours, dit sur la carte Agir (Agir n'a plus d'onglet depuis la refonte)
  const [trialRows, setTrialRows] = useState(null)
  useEffect(() => {
    if (!home) return undefined
    let cancelled = false
    const load = () => listEntries({ type: TRIAL_TYPE, limit: Infinity })
      .then((rows) => { if (!cancelled) setTrialRows(rows) })
      .catch(() => {})
    load()
    window.addEventListener('health-entries-updated', load)
    return () => {
      cancelled = true
      window.removeEventListener('health-entries-updated', load)
    }
  }, [home])
  // POLISH-SIM-230 (Stressé J45 : « Pas encore de piste à essayer » alors qu'Agir proposait « 8 300 pas ») : sans
  // analyse jamais gardée sur ce téléphone, la carte la calcule une fois (Worker), puis elle reste gardée ; les
  // ouvertures suivantes de l'Accueil ne calculent rien (budget de lectures). Après une écriture (import du jour au
  // lancement, saisie), elle recalcule comme HomeGutObjective (POLISH-SIM-203) : sinon elle gardait le résultat
  // calculé avant l'import (« Aucune piste ») quand Agir proposait déjà la piste. undefined : pas encore connue.
  const [actResults, setActResults] = useState(() => lastAnalysis('analysisResults') ?? (isExampleMode() ? null : undefined))
  const [actRevision, setActRevision] = useState(0)
  useEffect(() => {
    if (!home || isExampleMode()) return undefined
    const onUpdate = () => setActRevision((r) => r + 1)
    window.addEventListener('health-entries-updated', onUpdate)
    return () => window.removeEventListener('health-entries-updated', onUpdate)
  }, [home])
  const actKnown = actResults !== undefined
  useEffect(() => {
    if (!home || (actKnown && actRevision === 0)) return undefined
    let alive = true
    getAnalysis('analysisResults')
      .then((r) => { if (alive) setActResults(r ?? null) })
      .catch(() => { if (alive && !actKnown) setActResults(null) })
    return () => { alive = false }
  }, [home, actKnown, actRevision])
  // LANT-3 : hier, un jour « avec » tenu : la lanterne de l'îlot s'allume ce matin (une fois par jour, aucune lecture de plus)
  useEffect(() => {
    if (!home || loading || error || !trialRows) return
    const lit = lanternToShow({ trials: trialRows, entries })
    if (!lit) return
    markLanternShown(lit.key)
    bus.emit(EVENTS.LANTERN_LIT, { date: lit.date, at: Date.now() })
  }, [home, loading, error, trialRows, entries])

  const todayKey = localDateKey(new Date().toISOString())
  const todaySummary = days.find((d) => d.dateKey === todayKey)?.summary ?? null
  // POLISH-SIM-182b : un jour « avec », la carte dit aussi où en est la mesure du jour (« 169 pas jusqu’ici »)
  const trial = trialRows ? homeTrial(trialRows, new Date(), { summary: todaySummary }) : null
  const actLink = (
    <Link to={trial?.to ?? '/agir'} className="more-item home-act-link">
      <span className="more-text">
        {/* POLISH-SIM-126 : pendant un essai, la carte garde le mot « Agir » au-dessus du titre */}
        {trial && <span className="home-act-kicker">Agir</span>}
        <span className="more-title">{trial?.title ?? 'Agir'}</span>
        <span className="more-desc">{trial?.detail ?? (trialRows && actResults !== undefined ? homeActIdle(trialRows, actResults) : null)}</span>
      </span>
      <LineIcon name="chevron" size={20} className="more-chevron" />
    </Link>
  )
  const yesterdayKey = localDateKey(new Date(Date.now() - 86_400_000).toISOString())
  const yesterdaySummary = days.find((d) => d.dateKey === yesterdayKey)?.summary ?? null
  const tiles = useMemo(() => measureTiles(todaySummary, entries, new Date(), yesterdaySummary),
    [todaySummary, yesterdaySummary, entries])

  // Refonte étape 4 : les habitudes suivies (Réglages), une ligne oui ou non chacune dans la checklist
  const [habits] = useState(() => getHabits())
  // `dateKey` : la carte « Hier » répond pour la veille (REFONTE-7c-2), la checklist pour aujourd'hui
  const answerHabit = useCallback(async (habit, done, dateKey) => {
    try {
      await createEntry(habitEntry(habit, dateKey || localDateKey(new Date().toISOString()), done))
      window.dispatchEvent(new CustomEvent('health-entries-updated'))
    } catch (e) {
      setError(e.message)
    }
  }, [])
  const undoHabit = useCallback(async (entry) => {
    try {
      await deleteEntry(entry.id)
      window.dispatchEvent(new CustomEvent('health-entries-updated'))
    } catch (e) {
      setError(e.message)
    }
  }, [])

  const [, setSkipTick] = useState(0)
  const catchUp = day && !loading ? yesterdayCatchUp(entries, habits) : null
  const skipCatchUp = useCallback((dateKey) => { skipYesterday(dateKey); setSkipTick((t) => t + 1) }, [])

  // Refonte étape 10 : l'îlot et ses bulles, la jauge d'humeur et la première semaine (companion/bubbles)
  const firstWeekInputs = useFirstWeekInputs()

  const head = headerLine()
  // Refonte étape 1 : sans l'objectif digestion, on ne demande pas le ventre (sauf à qui le note déjà)
  const askGut = gutAsked(gutMode, entries)
  // Étape 13 : le widget de Pilou (Android) suit ce qui reste à noter aujourd'hui
  useEffect(() => {
    if (!loading && !error) syncPilouWidget({ entries, askGut, habits })
  }, [entries, askGut, habits, loading, error])

  return (
    <section className="dashboard">
      <header className="today-head">
        <h1 className="today-date">{day ? 'Ma journée' : head.date}</h1>
      </header>
      {/* Refonte « Compagnon », étapes 8 et 10 : l'îlot (la scène 3D, montée par CompanionHome) et ses bulles. */}
      {home && !loading && !error && (
        <CompanionHome entries={entries} askGut={askGut} habits={habits}
          wellbeing={firstWeekInputs.wellbeing} gut={firstWeekInputs.gut}
          onWellbeing={() => { setWellbeingEntry(undefined); setWellbeingOpen(true) }} onHabit={answerHabit} />
      )}
      {/* « Hier » : les habitudes de la veille restées sans réponse, en tête de liste (journee.SPEC § 10). */}
      {day && !error && <YesterdayHabits catchUp={catchUp} onAnswer={answerHabit} onSkip={skipCatchUp} />}
      {/* Refonte étape 3 : la checklist du jour, ce qu'il reste à noter et ce qui l'est déjà. */}
      {day && !loading && !error && (
        <DayChecklist entries={entries} askGut={askGut} habits={habits} sheetOpen={addOpen != null || !!wellbeingOpen}
          onWellbeing={(entry) => { setWellbeingEntry(entry); setWellbeingOpen(true) }}
          onGut={() => setAddOpen('digestion')} onHabit={answerHabit} onHabitUndo={undoHabit} />
      )}
      {/* Le seul vrai endroit pour ajouter le reste (AUJ-1), sous la checklist. */}
      {day && (
        <AddStrip
          open={addOpen}
          onOpenChange={setAddOpen}
          onWellbeing={() => { setWellbeingEntry(undefined); setWellbeingOpen(true) }}
          digestion={askGut ? <GutCard title="Ma digestion" details={details} onToggleDetails={toggleDetails} /> : null}
          stool={askGut ? <StoolPhotoLine /> : null}
          period={cycleOn ? <PeriodSheet /> : null}
          cigarette={!loading && <CigaretteQuickAdd />}
          cigaretteInStrip={!loading && shouldShowCigaretteCounter(entries)}
          onCountCigarettes={() => { setCigaretteCounterPinned(true); setCigaretteTick((t) => t + 1) }}
        />
      )}
      {/* Sans habitude suivie : le chemin vers Réglages, sous la rangée « Ajouter » (au-dessus, il se lisait comme son titre). */}
      {day && !loading && !error && habits.length === 0 && (
        <Link to="/settings#habitudes" className="day-habits-link">Suivre une habitude</Link>
      )}
      {home && <PaymentIssueCard />}
      {home && <LaunchEndCard />}
      {/* AUJ-2 : le bien-être du jour (valeur, lectures, courbe) ; détails dans l'historique. */}
      {home && (
        <DayStatusCard data={loading ? undefined : wellbeing} entries={entries}
          onAddManual={() => setWellbeingOpen(true)} onReminder={eveningNotePlugin() ? () => setWellbeingOpen('reminder') : undefined}
          unlockReminder={unlockReminder}
          onDismissReminder={closeUnlockReminder} />
      )}
      {/* Brief § 4 : sous l'île, les cartes des objectifs ; le confort digestif suit le bien-être du jour (constat du 25/11) */}
      {home && !loading && !error && gutMode === 'show' && <HomeGutObjective />}
      {/* UPG-1 : un jour « avec » de l'essai, sa consigne remonte sous le bien-être du jour. */}
      {home && !loading && trial?.withToday && actLink}
      {/* AUJ-3 : vos données du jour, un bloc, l'écart à votre norme sur chaque mesure. */}
      {home && !loading && !error && (
        <TodayBySource tiles={tiles} summary={todaySummary} entries={entries} />
      )}
      {/* Agir n'a plus d'onglet : il se range sous l'Accueil (brief § 4) ; un essai en cours y est dit (UPG-1). */}
      {home && !loading && !trial?.withToday && actLink}
      {/* AUJ-4 : le bloc digestif ; les résultats des analyses n'ont qu'une maison (leçon 16). */}
      {day && !loading && askGut && <DigestBlock onNote={() => setAddOpen('digestion')}
        meals={entries.filter((e) => e.type === 'food' && e.at && localDateKey(e.at) === todayKey)} />}

      <WellbeingPrompt open={!!wellbeingOpen} initialMode={wellbeingOpen === 'reminder' ? 'reminder' : 'now'}
        entry={wellbeingEntry} onClose={() => { setWellbeingOpen(false); setWellbeingEntry(undefined) }} />

      {loading && (
        <div className="loading">
          <div className="spinner" aria-hidden />
          <p>Chargement des données…</p>
        </div>
      )}
      {error && <div className="error-msg" role="alert">{error}</div>}
      {home && <SeeExample />}
    </section>
  )
}

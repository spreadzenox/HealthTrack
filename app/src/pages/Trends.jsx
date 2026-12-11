/**
 * Journal › Tendances (ORG-3, revue design du 07/11 ; quitte Analyses : Journal = voir ce qui s'est passé). Un
 * visualiseur : jour, semaine ou mois, une ou plusieurs mesures superposables. La vue Jour suit la maquette validée
 * (correction T2 du 07/11) : les lectures du jour et la note, puis la même fiche du jour qu'en Semaine ; l'ancien
 * historique du bien-être (WellbeingHistory) est retiré. « Votre forme », le radar et les comptes à rebours en texte sont
 * retirés de cette page (code gardé). `?mesure=digestion` et `?vue=jour` ouvrent la page réglée (AUJ-9).
 */
import PilouPeek from '../companion/life/PilouPeek'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import JournalTabs from '../components/JournalTabs'
import SeeExample from '../components/SeeExample'
import TrendsViewer from '../components/TrendsViewer'
import { getAnalysis } from '../services/analysisRunner'
import { readMeasureDays } from '../services/trendsMeasureDays'
import { buildTrendSeries, defaultTrendsView } from '../services/trendsData'
import { keepKeys, readKeptKeys } from '../services/trendsKeptKeys'
import { dayFaceDetail, dayReadingsView, latestReadingDay, watchDayKeys } from '../services/trendsDay'
import { loadFaceMoodEntries } from '../services/mood/faceMoodData'
import { moodFaceBursts } from '../services/faceBursts'
import { exampleEntries, isExampleMode } from '../storage/exampleMode'
import { gutCardMode } from '../settings/onboarding'

const readStates = () => getAnalysis('dayStates').catch(() => null)
// Détail d'un jour (ORG-3c) : lectures du visage et notes, contributions du modèle d'Analyses (ORG-5, contrat)
// POLISH-SIM-117 : les notes aussi sans lecture du visage (la vue Jour place la note en losange)
const readFace = () => loadFaceMoodEntries({ notesAlways: true }).then(({ bursts, notes }) => [...bursts, ...notes]).catch(() => [])
const readChanges = () => getAnalysis('changes').catch(() => null)
const readContributions = () => getAnalysis('analysisResults').then((r) => r?.contributions ?? null).catch(() => null)

export default function Trends({
  readDays = readMeasureDays, readDayStates = readStates, readFaceEntries = readFace, readDayContributions = readContributions, readDayChanges = readChanges, readDayEntries, now,
}) {
  const [params] = useSearchParams()
  const asked = params.get('mesure')
  // Choisie par la personne ; sinon la vue par défaut, décidée une fois les données lues (correction T1)
  const [chosen, setPeriod] = useState(null)
  const [data, setData] = useState(null)
  // Budget de lectures (perf D2) : à l'ouverture, seulement l'estimation TS-1 ; les contributions (calcul d'Analyses)
  // au premier jour touché, les changements durables à la première vue Mois.
  const [wantContrib, setWantContrib] = useState(false)
  const [contributions, setContributions] = useState(null)
  const [changes, setChanges] = useState(null)
  // REFONTE-7b-2 (2) : la visite entre dans l'exemple ou en sort → le chargement, jamais les données d'avant (l'exemple
  // attend le calcul d'Analyses, 3 à 6 s : « Vos courbes apparaîtront… » restait affiché). Une saisie relit sans spinner.
  const shownSource = useRef(undefined)
  useEffect(() => {
    let alive = true
    const load = () => {
      const source = isExampleMode() ? exampleEntries() : null
      if (shownSource.current !== undefined && shownSource.current !== source) setData(null)
      shownSource.current = source
      return Promise.all([readDayStates(), readDays().catch(() => []), readFaceEntries()])
        .then(([states, days, face]) => alive && shownSource.current === source && setData({ states, days, face }))
    }
    load()
    window.addEventListener('health-entries-updated', load)
    return () => {
      alive = false
      window.removeEventListener('health-entries-updated', load)
    }
  }, [readDays, readDayStates, readFaceEntries])
  useEffect(() => {
    if (!wantContrib) return undefined
    let alive = true
    readDayContributions().then((c) => alive && setContributions(c))
    return () => {
      alive = false
    }
  }, [wantContrib, readDayContributions])
  // T1 : une courbe dès qu'une mesure le peut. L'estimation TS-1 est attendue (spinner) avant de décider : le
  // bien-être ne manque jamais seulement parce qu'elle n'est pas encore calculée.
  const view = useMemo(() => {
    if (!data) return null
    const askedDay = params.get('vue') === 'jour'
    const available = buildTrendSeries({ states: data.states, days: data.days, period: 'week', now: now || new Date() }).available
    // POLISH-SIM-130 : sans lien qui demande une mesure, les courbes choisies plus tôt dans la session (hors exemple)
    const kept = !asked && !askedDay && !isExampleMode() ? readKeptKeys() : null
    if (kept?.some((k) => available.includes(k))) return { period: 'week', keys: kept }
    if (!available.includes(asked) && data.days.some((d) => watchDayKeys(d.summary).includes(asked))) {
      return { period: 'day', keys: [asked] }
    }
    if (!asked && !askedDay && !available.length && !data.face.length) {
      const latest = data.days.find((d) => watchDayKeys(d.summary).length)
      if (latest) return { period: 'day', keys: watchDayKeys(latest.summary).slice(0, 1) }
    }
    return defaultTrendsView({
      asked,
      askedDay,
      available,
      hasWellbeing: data.face.length > 0 || Boolean(data.states?.days?.some((d) => !d.future && d.observed?.wellbeing)),
      gut: gutCardMode() === 'show',
    })
  }, [data, asked, params, now])
  const period = chosen ?? view?.period ?? 'week'
  useEffect(() => {
    if (period !== 'month' || changes) return undefined
    let alive = true
    readDayChanges().then((c) => alive && setChanges(c ?? {}))
    return () => {
      alive = false
    }
  }, [period, changes, readDayChanges])
  // Les contributions de chaque note affichée, dans l'ordre des courbes. POLISH-SIM-161 : bien-être et confort
  // digestif ensemble donnent les deux. POLISH-SIM-34 : sans l'un ni l'autre (Sommeil, Pas…), aucune : le modèle
  // d'Analyses n'explique que ces deux notes.
  const dayExtra = (date, keys) => {
    const outcomes = keys.filter((k) => k === 'wellbeing' || k === 'digestion')
    if (outcomes.length && !wantContrib) setTimeout(() => setWantContrib(true), 0)
    return {
      face: dayFaceDetail(data?.face ?? [], date),
      weighs: outcomes.map((outcome) => ({ outcome, contributions: contributions?.[outcome]?.[date] ?? null })),
    }
  }
  return (
    <section className="journal-page">
      <JournalTabs />
      {/* Lot VIE (étape 12) : la petite tête de Pilou dépasse du bord de la carte, décorative */}
      {data && <PilouPeek />}
      {data ? (
        <TrendsViewer
          states={data.states}
          days={data.days}
          now={now}
          initialKeys={view.keys}
          period={period}
          onPeriod={setPeriod}
          onKeys={(k) => !isExampleMode() && keepKeys(k)}
          dayReadings={(date) => dayReadingsView(data.face, date, now || new Date())}
          initialDay={latestReadingDay(data.face, now || new Date())}
          faceOn={moodFaceBursts(data.face).length > 0}
          dayExtra={dayExtra}
          changes={changes}
          readDayEntries={readDayEntries}
        />
      ) : (
        <div className="loading"><div className="spinner" aria-hidden /></div>
      )}
      {/* « Voir un exemple » des premiers jours : la visite passe ici depuis la fin du Journal (étape 7b) */}
      <SeeExample />
    </section>
  )
}

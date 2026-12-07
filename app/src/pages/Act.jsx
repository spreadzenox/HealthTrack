/**
 * Onglet « Agir » (ORG-1, ORG-1b, ORG-8 ; leçon 14 : Journal = voir, Analyses = comprendre, Agir = agir).
 * En cours (essais et test FODMAP), Mes habitudes, Proposés par vos analyses (« Commencer »), Terminés ; une section
 * vide ne s'affiche pas. Au départ, un état vide simple. En bas : vos essais figurent dans votre rapport médecin.
 */
import SeeExample from '../components/SeeExample'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { listEntries } from '../storage/localHealthStorage'
import { GUT_TYPE } from '../services/today'
import { goalsOf, wantsGut } from '../settings/onboarding'
import { FODMAP_CHALLENGE_TYPE } from '../services/fodmapChallenge'
import { actSections } from '../services/act'
import { getAnalysis } from '../services/analysisRunner'
import { knownPistes, proposedPistes, resultsView, THEME_TONE } from '../services/resultsView'
import { bilanWords, createTrial, habitStatus, instruction, proposal, trialStatus, usualOf } from '../services/trials'
import { readTrialsData, saveNewTrial, saveTrial } from '../services/trialsData'
import LineIcon from '../components/LineIcon'
import { FEATURES } from '../config/distribution'
import { useEntitlement } from '../hooks/useEntitlement'
import TrialDots from '../components/TrialDots'

const GUT_WINDOW_DAYS = 120

async function readAct() {
  const since = new Date(Date.now() - GUT_WINDOW_DAYS * 86_400_000).toISOString()
  const [challenges, gut, wellbeing, trialsData, results] = await Promise.all([
    listEntries({ type: FODMAP_CHALLENGE_TYPE, limit: Infinity }),
    listEntries({ type: GUT_TYPE, since, limit: Infinity }),
    listEntries({ type: 'wellbeing', limit: 1 }),
    readTrialsData(),
    getAnalysis('analysisResults').catch(() => null),
  ])
  return { challenges, gut, wellbeing, pistes: knownPistes(results), trialsData, results }
}

const EMPTY_WORDS = {
  wellbeing: { what: 'votre bien-être', weigh: 'Ce qui va avec votre bien-être' },
  digestion: { what: 'votre confort digestif', weigh: 'Ce qui va avec votre confort digestif' },
}

/** État des analyses pour Agir vide : comparées sans piste nette, ou pas encore prêtes (POLISH-AGIR-ETAT). */
function emptyStatus(view, outcomeId) {
  const w = EMPTY_WORDS[outcomeId]
  if (view.state === 'results' && view.compared && !view.pistes?.length) {
    const n = view.compared.count
    return {
      compared: `Vos analyses ont comparé ${n} facteur${n > 1 ? 's' : ''} à ${w.what} : aucun lien assez net pour l’instant.`,
      link: w.weigh,
    }
  }
  if (view.state === 'locked' && view.daysLeft > 0) {
    const n = view.daysLeft
    return { locked: `Vos premières analyses dans ${n} jour${n > 1 ? 's' : ''}.`, link: 'Où en sont vos analyses' }
  }
  return { link: 'Où en sont vos analyses' }
}

function Card({ item, action }) {
  return (
    <li>
      <Link to={item.to} className="today-card act-card" data-tone={item.tone ?? 'peach'}>
        <span className="act-card-body">
          <span className="act-card-title">{item.title}</span>
          {item.detail && <span className="act-card-detail">{item.detail}</span>}
          {item.dots && <TrialDots days={item.dots} />}
        </span>
        {action ? <span className="act-card-action">{action}</span> : <LineIcon name="chevron" size={20} className="act-chevron" />}
      </Link>
    </li>
  )
}

/** POLISH-REVUE-15 : version Play sans abonnement, une piste proposée reste floutée, comme dans « Votre bien-être ». */
function LockedCard({ tone }) {
  return (
    <li>
      <div className="today-card act-card" data-tone={tone ?? 'stone'}>
        <span className="act-card-body is-locked"><span className="pistes-first-blur" aria-hidden="true" /></span>
        <Link to="/premium" className="act-card-action">Débloquer</Link>
      </div>
    </li>
  )
}

function Section({ title, items, action }) {
  if (!items.length) return null
  return (
    <section className="act-section" aria-label={title}>
      <h2 className="act-section-title">{title}</h2>
      <ul className="act-list">{items.map((i) => <Card key={i.id} item={i} action={action} />)}</ul>
    </section>
  )
}

/** Habitude gardée : les 14 dernières pastilles ; si l'on s'en éloigne, deux gestes (au plus une fois par mois). */
function Habit({ entry, status, onRelaunch, onRemove }) {
  const t = entry.payload
  return (
    <li className="today-card act-card act-habit" data-tone={THEME_TONE[t.factor.theme] ?? 'stone'}>
      <span className="act-card-body">
        <span className="act-card-title">{instruction(t)}</span>
        <TrialDots days={status.days.map((d) => ({ ...d, with: true }))} />
        {status.drifting && (
          <span className="act-drift">
            <span className="act-card-detail">Vous vous éloignez de cette habitude</span>
            <span className="act-drift-actions">
              <button type="button" className="act-drift-btn" onClick={onRelaunch}>Relancer le test</button>
              <button type="button" className="act-drift-btn is-quiet" onClick={onRemove}>Supprimer cette habitude</button>
            </span>
          </span>
        )}
      </span>
    </li>
  )
}

export default function Act({ read = readAct, now }) {
  const [data, setData] = useState(null)
  const navigate = useNavigate()
  const [ent] = useEntitlement()
  const load = useCallback(() => {
    read().then((d) => setData(d)).catch(() => setData({ challenges: [], gut: [], pistes: null, trialsData: null, results: null }))
  }, [read])
  useEffect(() => {
     
    load()
    window.addEventListener('health-entries-updated', load)
    return () => window.removeEventListener('health-entries-updated', load)
  }, [load])
  if (!data) return null

  const at = now || new Date()
  const fodmap = actSections({ challenges: data.challenges, gut: data.gut, pistes: data.pistes, now: at })
  const td = data.trialsData ?? { trials: [], summaries: new Map(), outcomes: { wellbeing: new Map(), digestion: new Map() } }
  const trials = td.trials.filter((e) => !e.payload?.removedAt)
  const statusOf = (e) => trialStatus(e.payload, { summaries: td.summaries, outcome: td.outcomes[e.payload.factor.outcome] ?? new Map(), now: at })
  const live = trials.filter((e) => !statusOf(e).done)
  const kept = trials.filter((e) => e.payload.kept)
  const ended = trials.filter((e) => statusOf(e).done && !e.payload.kept)
  const busyKeys = new Set(trials.filter((e) => !statusOf(e).done || e.payload.kept).map((e) => e.payload.factor.key))

  const current = [
    ...live.map((e) => {
      const s = statusOf(e)
      return {
        id: `trial-${e.id}`, to: `/agir/essai/${e.id}`, tone: THEME_TONE[e.payload.factor.theme] ?? 'stone',
        // POLISH-AGIR-TITRES (maquette validée) : le titre est la consigne des jours « avec », comme la page de l'essai
        title: instruction(e.payload, true),
        detail: s.todayDay?.with
          ? `Jour ${s.dayIndex} sur ${s.total}. Aujourd’hui, jour avec.`
          : `Jour ${s.dayIndex} sur ${s.total}. Aujourd’hui, jour sans : comme d’habitude.`,
        dots: s.calendar,
      }
    }),
    ...fodmap.current,
  ]
  // POLISH-SIM-179 : même liste que la carte Agir de l'Accueil (proposedPistes)
  const proposedTrials = proposedPistes(data.results, busyKeys).map(({ outcome: o, factor: f }) => ({
    id: `propose-${o}-${f.key}`, factor: f, tone: THEME_TONE[f.theme] ?? 'stone',
    // POLISH-SIM-182 : la cible part de la même habitude que l'Accueil
    ...proposal(f, o, { usual: usualOf(f.key, td.summaries, at) }),
  }))
  const done = [
    ...ended.map((e) => {
      const s = statusOf(e)
      return {
        id: `trial-${e.id}`, to: `/agir/essai/${e.id}`, tone: THEME_TONE[e.payload.factor.theme] ?? 'stone',
        title: instruction(e.payload, true),
        detail: bilanWords(s)?.title ?? '',
      }
    }),
    ...fodmap.done,
  ]
  const start = async (factor) => {
    const id = await saveNewTrial(createTrial(factor, { now: at, usual: usualOf(factor.key, td.summaries, at) }))
    navigate(`/agir/essai/${id}`, { state: { started: true } })
  }
  // POLISH-SIM-70 : avec l'objectif ventre, l'état vide parle de la digestion et ouvre son analyse (comme la barre d'onglets)
  const gutFirst = wantsGut(goalsOf())
  // POLISH-SIM-92 : « notez… chaque jour » ne se dit qu'à qui n'a pas encore noté aujourd'hui
  const dayStart = new Date(at)
  dayStart.setHours(0, 0, 0, 0)
  const notedToday = ((gutFirst ? data.gut : data.wellbeing) ?? []).some((e) => new Date(e.at) >= dayStart && new Date(e.at) <= at)
  const empty = !current.length && !kept.length && !proposedTrials.length && !fodmap.proposed.length && !done.length
  // POLISH-AGIR-ETAT (personas du 28/11 08:30) : l'état vide dit où en sont les analyses et mène à leur détail
  const outcomeId = gutFirst ? 'digestion' : 'wellbeing'
  // POLISH-REVUE-15 : mêmes droits que « Votre bien-être » (version Play sans abonnement, hors période de lancement)
  const locked = FEATURES.billing && !ent.premium
  const status = emptyStatus(resultsView(data.results?.outcomes?.[outcomeId]), outcomeId)
  return (
    <section className="act-page" aria-labelledby="act-title">
      {/* POLISH-AGIR-RETOUR : ouverte depuis l'Accueil (onglet allumé), comme les pages d'Objectifs qui disent où revenir */}
      <p className="act-back"><Link to="/">← Accueil</Link></p>
      <h1 id="act-title" className="page-title">Agir</h1>
      {empty ? (
        <div className="today-card act-empty">
          <p className="act-empty-title">Rien en cours pour l’instant</p>
          {status.compared
            ? <p className="act-empty-text">{status.compared}</p>
            : <p className="act-empty-text">Quand vos analyses repèrent une piste, vous pourrez l’essayer ici, de 3 à 10 jours selon la piste, pour voir si elle compte pour vous.</p>}
          {status.locked && <p className="act-empty-text">{status.locked}</p>}
          {!notedToday && <p className="act-empty-text">{status.compared ? 'Continuez à noter' : 'D’ici là, notez'} votre {gutFirst ? 'digestion' : 'bien-être'} chaque jour.</p>}
          <Link to={gutFirst ? '/recommendations/ventre' : '/recommendations/bien-etre'} className="act-empty-link">{status.link}</Link>
        </div>
      ) : (
        <>
          <Section title="En cours" items={current} />
          {kept.length > 0 && (
            <section className="act-section" aria-label="Mes habitudes">
              <h2 className="act-section-title">Mes habitudes</h2>
              <ul className="act-list">
                {kept.map((e) => (
                  <Habit key={e.id} entry={e} status={habitStatus(e.payload, { summaries: td.summaries, now: at })}
                    onRelaunch={() => start({ ...e.payload.factor, usualChange: { amount: e.payload.factor.change } })}
                    onRemove={() => saveTrial(e.id, { ...e.payload, removedAt: at.toISOString() })} />
                ))}
              </ul>
            </section>
          )}
          {(proposedTrials.length > 0 || fodmap.proposed.length > 0) && (
            <section className="act-section" aria-label="Proposés par vos analyses">
              <h2 className="act-section-title">Proposés par vos analyses</h2>
              <ul className="act-list">
                {locked && [...proposedTrials, ...fodmap.proposed].map((p) => <LockedCard key={p.id} tone={p.tone} />)}
                {!locked && proposedTrials.map((p) => (
                  <li key={p.id}>
                    <div className="today-card act-card" data-tone={p.tone}>
                      <span className="act-card-body">
                        <span className="act-card-title">{p.title}</span>
                        <span className="act-card-detail">{p.detail}</span>
                      </span>
                      <button type="button" className="act-card-action" onClick={() => start(p.factor)}>Commencer</button>
                    </div>
                  </li>
                ))}
                {!locked && fodmap.proposed.map((i) => <Card key={i.id} item={i} action="Commencer" />)}
              </ul>
            </section>
          )}
          <Section title="Terminés" items={done} />
        </>
      )}
      <p className="act-report">
        Tous vos essais, vérifiés ou non, figurent dans votre <Link to="/data#rapport-medecin">rapport médecin</Link>.
      </p>
      <SeeExample />
    </section>
  )
}

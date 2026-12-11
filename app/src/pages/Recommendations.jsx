/**
 * Détail d'un objectif (ORG-4 et ORG-6, revue design du 07/11 ; leçon 14 : comprendre les liens statistiques).
 * Ouvert depuis sa carte de l'onglet Objectifs (pages/Objectives.jsx, refonte « Compagnon », étape 6a), à la place
 * des deux sous-onglets. Deux écrans de même structure, Bien-être et Digestion, sur le contrat de la méthode (services/analysisResults.js,
 * calculé dans le worker) :
 * - avant les résultats, un seul compte à rebours avec la phrase du propriétaire, « Noter maintenant » et « Recevoir
 *   un rappel » ;
 * - ensuite « Pistes à tester » (« Vérifier par un essai », vers Agir), « Ce qui va avec votre … » par horizon (Court / Moyen / Long
 *   terme, barres de part et d'autre de zéro en points sur 5 pour une variation habituelle, fourchette, couleur du
 *   thème, hachurées si pas assez net) et, à part, « À regarder, pas à changer » ;
 * - « Comment c'est calculé » en lien discret en bas.
 * REFONTE-6b : en tête des résultats, « Par famille » : Sommeil, Alimentation, Activité (et Habitudes ou Écrans s'ils
 * ont un lien net), chacune avec la force de son lien le plus net en trois points et en mots
 * (services/influenceFamilies.js). Le titre de la SPEC, « Ce qui influence », n'est pas repris : ce sont des liens.
 * REFONTE-6c : une famille qui a des facteurs comparés ouvre son détail (`…/famille/:family`) : son lien net « à
 * tester », puis ses seuls facteurs, délai par délai. Sans abonnement (pistes floutées) ou sans facteur, on revient
 * au détail de l'objectif.
 * REFONTE-6c-3 : sous « Par famille », « Ce qui va avec » se replie sur « N facteurs comparés, délai par délai » et
 * un chevron (les familles montrent déjà ces liens) ; ouvert dans l'exemple de la visite guidée.
 * REFONTE-6e : sous Confort digestif, une ligne « Réintroduction guidée » quand un test existe ou qu'une analyse
 * digestive cite un groupe FODMAP (services/act.js) ; la page de la réintroduction revient ici.
 * Retirés : l'historique, « Sur quelques semaines », « Autres liens repérés », « Bientôt » et l'analyse « dans les
 * heures ». Des liens statistiques, jamais une cause ni un diagnostic.
 */
import PilouFigure from '../companion/life/PilouFigure'
import PilouWaiting from '../companion/life/PilouWaiting'
import Cairn from '../companion/life/Cairn'
import SeeExample from '../components/SeeExample'
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import DoctorReportCard from '../components/DoctorReportCard'
import WellbeingPrompt from '../components/WellbeingPrompt'
import GutEveningReminder from '../components/GutEveningReminder'
import { getAnalysis, peekAnalysis } from '../services/analysisRunner'
import { isExampleMode } from '../storage/exampleMode'
import { THEME_TONE, isRangeOnly, pistesTitles, resultsView } from '../services/resultsView'
import { influenceFamilies, familyDetail, familyUsuals, familyPeriods, familyBars, eveningsText } from '../services/influenceFamilies'
import { buildDailyJournal } from '../services/dailyJournal'
import { readGutNotes } from '../services/gutNotes'
import { actSections, reintroLine } from '../services/act'
import { FODMAP_CHALLENGE_TYPE, FODMAP_GROUPS } from '../services/fodmapChallenge'
import DetailsToggle from '../components/DetailsToggle'
import LineIcon from '../components/LineIcon'
import { listEntries } from '../storage/localHealthStorage'
import { TRIAL_DAYS, TRIAL_TYPE, createTrial, homeTrial, trialStatus, trialOutcome, sleepScreenPiste, usualOf } from '../services/trials'
import { saveNewTrial } from '../services/trialsData'
import { scoreToChoice } from '../services/mood/wellbeingScale'
import { GUT_LEVELS, GUT_TYPE } from '../services/today'
import { localDateKey } from '../services/analysisEngine'
import { OBS_SD } from '../services/method/stateSpace'
import { eveningNotePlugin } from '../services/eveningNote'
import { APP_NAME } from '../config/brand'
import { FEATURES, IN_APP_SETTINGS } from '../config/distribution'
import { FIRST_SCORE_DAY, milestoneSteps, nextMilestone } from '../config/firstResults'
import { useEntitlement } from '../hooks/useEntitlement'
import { gutCardMode } from '../settings/onboarding'
import { formatSigned } from '../utils/format'
import { keepWhole } from '../utils/keepWhole'
import './Recommendations.css'
import TrialLink from '../components/TrialLink'
import { monoDigits } from '../utils/monoDigits'

const WORDS = {
  wellbeing: { what: 'votre bien-être', note: 'votre bien-être', weigh: 'Ce qui va avec votre bien-être', scale: 'de bien-être', plus: 'meilleur bien-être', days: 'avec votre bien-être noté ou lu' },
  digestion: { what: 'votre confort digestif', note: 'votre digestion', weigh: 'Ce qui va avec votre confort digestif', scale: 'de confort digestif', levels: ' (Calme 5, Gêne 3, Douleur 1)', plus: 'plus de confort', days: 'avec votre digestion notée' },
}

/** POLISH-SIM-62 : jusqu'où remontent les délais comparés (le plus long prêt). */
/** POLISH-SIM-160 : « a, b et c », chaque nom commençant par une minuscule (les sigles gardent leurs capitales). */
const listFr = (names) => {
  const low = names.map((n) => (/^\p{Lu}{2}/u.test(n) ? n : n.charAt(0).toLocaleLowerCase('fr') + n.slice(1)))
  return low.length > 1 ? `${low.slice(0, -1).join(', ')} et ${low[low.length - 1]}` : low[0]
}
const COMPARED_UP_TO = { short: 'à la veille', medium: 'à 6 jours avant', long: 'à 27 jours avant' }

// POLISH-SIM-247 : un effet qui s'arrondit à zéro s'écrit « 0,0 », jamais « −0,0 » (formatSigned).
const pts = (v) => formatSigned(v, 1)

/** POLISH-SIM-82 : les niveaux notés aujourd'hui (notes au fil de l'eau et bilan du jour), dans l'ordre de l'échelle. */
function gutLevelsToday(gutEntries, now = new Date()) {
  const today = localDateKey(now.toISOString())
  const seen = new Set((gutEntries || []).filter((e) => e?.type === GUT_TYPE && e.at && localDateKey(e.at) === today).map((e) => e.payload?.level))
  return GUT_LEVELS.filter((l) => seen.has(l.id)).map((l) => l.label)
}

/** POLISH-SIM-82b : les notes de bien-être données aujourd'hui, telles que saisies (1 à 5), dans l'ordre. */
function wellbeingNotesToday(entries, now = new Date()) {
  const today = localDateKey(now.toISOString())
  return (entries || [])
    .filter((e) => e?.type === 'wellbeing' && e.at && localDateKey(e.at) === today && scoreToChoice(e.payload?.score) != null)
    .sort((a, b) => new Date(a.at) - new Date(b.at))
    .map((e) => `${scoreToChoice(e.payload.score)}/5`)
}

const readWellbeingToday = () => {
  const since = new Date()
  since.setHours(0, 0, 0, 0)
  return listEntries({ type: 'wellbeing', since: since.toISOString(), limit: 50 })
}

/** Tests de réintroduction et notes digestives assez loin pour couvrir un test, sa pause et un redémarrage (comme Agir). */
const REINTRO_WINDOW_DAYS = 120
const readReintroData = async () => {
  const since = new Date(Date.now() - REINTRO_WINDOW_DAYS * 86_400_000).toISOString()
  const [challenges, gut] = await Promise.all([
    listEntries({ type: FODMAP_CHALLENGE_TYPE, limit: Infinity }),
    listEntries({ type: GUT_TYPE, since, limit: Infinity }),
  ])
  return { challenges, gut }
}

/** REFONTE-6e : la réintroduction guidée vit sous Confort digestif ; la ligne n'apparaît que si elle a quelque chose à dire. */
function ReintroLink({ line }) {
  if (!line) return null
  return (
    <Link to="/reintroduction" className="today-card act-card reco-reintro" data-tone="peach" data-testid="reco-reintro">
      <span className="act-card-body">
        <span className="act-card-title">Réintroduction guidée</span>
        <span className="act-card-detail">{line}</span>
      </span>
      <LineIcon name="chevron" size={20} className="act-chevron" />
    </Link>
  )
}

const readTrialRows = () => listEntries({ type: TRIAL_TYPE, limit: Infinity })

/**
 * PROP-SIM-22 : une seule échéance, la prochaine (`nextMilestone`, la même phrase qu'Objectifs et l'Accueil) :
 * « Premier score dans N jours notés », puis « Vos pistes dans N jours notés » ; la barre compte vers cette étape.
 * La condition des 5 jours de gêne ne se dit ici qu'une fois le 28e jour noté atteint sans elle ; toutes les étapes
 * sont dans « Comment c'est calculé ».
 */
function Countdown({ outcome, view, onNote, onReminder, notedToday = [], canNote = true }) {
  const w = WORDS[outcome]
  const n = view.daysLeft
  const have = view.progress?.have
  const scoreDay = FIRST_SCORE_DAY[outcome]
  const next = have != null ? nextMilestone(outcome, have, view.symptoms?.have) : null
  const notedDays = (k) => `${k} jour${k > 1 ? 's' : ''} noté${k > 1 ? 's' : ''}`
  const title = next?.text ?? (n != null && n > 0 ? `Vos pistes dans ${notedDays(n)}` : 'Vos pistes arrivent bientôt')
  const bar = next && (next.step === 'score' || next.step === 'pistes') ? { have: next.have, need: next.need } : null
  // POLISH-SIM-220 : la note du jour est celle qui atteint le palier du premier score ; sans cette ligne, « Premier
  // score dans 1 jour noté » vu avant la note puis un score dans Objectifs se lisaient comme une contradiction.
  const unlockedToday = canNote && notedToday.length > 0 && have === scoreDay
  return (
    <section className="today-card reco-countdown" data-testid={`reco-countdown-${outcome}`} aria-labelledby={`reco-cd-${outcome}`}>
      <h3 id={`reco-cd-${outcome}`} className="today-card-title">{keepWhole(title)}</h3>
      <p className="today-card-text">
        Notez {w.note} chaque jour : {APP_NAME} cherchera ensuite quels facteurs sont statistiquement liés à {w.what}.
      </p>
      {bar && (
        <>
          <div className="pistes-progress" role="progressbar" aria-valuemin={0} aria-valuemax={bar.need}
            aria-valuenow={bar.have} aria-label="Jours notés">
            <div className="pistes-progress-bar" style={{ width: `${(bar.have / bar.need) * 100}%` }} />
          </div>
          <p className="pistes-count"><span className="mono">{bar.have}</span> sur <span className="mono">{bar.need}</span> jours notés, pas forcément d’affilée</p>
        </>
      )}
      {next?.step === 'symptoms' && (
        <p className="today-card-text" data-testid="reco-symptoms">
          Vous en avez noté <span className="mono">{next.have}</span> sur <span className="mono">{next.need}</span>.
        </p>
      )}
      {/* POLISH-GUT-OFF-NOTE : suivi masqué, on n'invite pas à noter (le bandeau dit où le rallumer) */}
      {!canNote ? null : notedToday.length > 0 ? (
        <>
          <p className="reco-noted" role="status" data-testid="reco-noted-today">Noté aujourd’hui : {outcome === 'wellbeing' ? <span className="mono">{notedToday.join(', ')}</span> : notedToday.join(', ')}</p>
          {unlockedToday && (
            <p className="today-card-text reco-unlocked" data-testid="reco-score-unlocked">
              Votre note d’aujourd’hui débloque votre premier score, sur la carte d’Objectifs. <Link to="/recommendations">Voir votre score</Link>
            </p>
          )}
          <button type="button" className="reco-cta is-secondary" onClick={onNote}>Ajouter une note</button>
        </>
      ) : (
        <button type="button" className="reco-cta" onClick={onNote}>Noter maintenant</button>
      )}
      {!canNote ? null : outcome === 'wellbeing'
        ? onReminder && <button type="button" className="reco-cta is-secondary" onClick={onReminder}>Recevoir un rappel</button>
        : <GutEveningReminder />}
    </section>
  )
}

/** Barre de part et d'autre de zéro, avec sa fourchette ; hachurée si le lien n'est pas assez net. */
function EffectBar({ f, max }) {
  if (f.outOfScale) {
    // POLISH-SIM-16 : un chiffre plus grand que la note elle-même ne s'affiche pas.
    return (
      <li className="reco-effect is-unsure is-out" data-tone={THEME_TONE[f.theme] ?? 'stone'}>
        <span className="reco-effect-label">
          {f.label}
          <span className="reco-effect-for">pour {f.usualChange?.text}</span>
        </span>
        <span className="reco-effect-out">pas assez de données</span>
      </li>
    )
  }
  const pos = (v) => `${50 + (v / max) * 50}%`
  const left = Math.min(0, f.effect)
  const right = Math.max(0, f.effect)
  // METHODE-BIAIS-4 : au long terme, pas nette, la ligne ne montre que sa fourchette (resultsView.js).
  const rangeOnly = isRangeOnly(f)
  return (
    <li className={`reco-effect${f.net ? '' : ' is-unsure'}`} data-tone={THEME_TONE[f.theme] ?? 'stone'}>
      <span className="reco-effect-label">
        {f.label}
        <span className="reco-effect-for">pour {f.usualChange?.text}</span>
      </span>
      <span className="reco-effect-track" aria-hidden="true">
        <span className="reco-effect-zero" />
        <span className="reco-effect-range" style={{ left: pos(Math.max(-max, f.low)), right: `calc(100% - ${pos(Math.min(max, f.high))})` }} />
        {!rangeOnly && <span className="reco-effect-bar" style={{ left: pos(left), right: `calc(100% - ${pos(right)})` }} />}
      </span>
      {rangeOnly
        ? <span className="reco-effect-value is-unsure is-word">pas assez net</span>
        : <span className={`reco-effect-value${f.net ? '' : ' is-unsure'}`} aria-label={`${pts(f.effect)} point sur 5${f.net ? '' : ', pas assez net'}`}>{monoDigits(pts(f.effect))}&nbsp;pt</span>}
    </li>
  )
}

function EffectList({ factors }) {
  const shown = factors.filter((f) => !f.outOfScale && !isRangeOnly(f))
  const max = Math.max(0.3, ...shown.map((f) => Math.max(Math.abs(f.low), Math.abs(f.high), Math.abs(f.effect))))
  return <ul className="reco-effects">{factors.map((f) => <EffectBar key={`${f.key}-${f.horizon}`} f={f} max={max} />)}</ul>
}

/** POLISH-SIM-23 : l'unité « pt » dite une fois, sous le premier titre qui a des barres ;
 *  POLISH-SIM-53 et 54 : le sens du « + » et, pour la digestion, la note de chaque niveau. */
function Unit({ w }) {
  return <p className="reco-unit">pt : points de votre note {w.scale}, sur 5{w.levels ?? ''}. + : {w.plus}.</p>
}

/** REFONTE-6b : la force du lien le plus net de chaque famille, en trois points et en mots. */
function Families({ outcome, families, base, usuals = {} }) {
  return (
    <section className="reco-block" aria-labelledby={`reco-families-${outcome}`}>
      <h3 id={`reco-families-${outcome}`} className="reco-section-title">Par famille</h3>
      {/* Lot VIE (étape 12) : le cairn des galets, la taille du galet = la force du lien (SPEC comprendre § 6.3) */}
      <Cairn families={families} />
      <ul className="reco-families">
        {families.map((fam) => {
          // REFONTE-6c : une famille qui a des facteurs comparés ouvre son détail ; la carte entière est le lien
          // POLISH-SIM-170 : sans facteur comparé, elle mène là où donner ce qui manque
          const open = fam.state !== 'nodata'
          const to = open ? `${base}/famille/${fam.id}` : fam.action?.to
          const body = (
            <>
              <span className="reco-family-name">
                <span className="reco-family-label">
                  <span className="reco-family-title">{fam.label}</span>
                  {/* REFONTE-6b-2 : ce que vous faites d'habitude dans la famille (SPEC comprendre § 6.3) ;
                      POLISH-320-SEP : le point est à part, l'étiquette le coupe quand la valeur passe à la ligne */}
                  {usuals[fam.id] && <>{' '}
                    <span className="reco-family-usual" data-testid={`reco-family-usual-${fam.id}`}>
                      <span className="reco-family-sep" aria-hidden="true">· </span>{monoDigits(usuals[fam.id])}
                    </span>
                  </>}
                  {to && <LineIcon name="chevron" size={16} className="reco-family-chevron" />}
                </span>
                {fam.lead && fam.lead !== fam.label && <span className="reco-family-lead">{fam.lead}</span>}
              </span>
              {fam.level > 0 && (
                <span className="reco-family-dots" aria-hidden="true">
                  {[1, 2, 3].map((i) => <span key={i} className={`reco-family-dot${i <= fam.level ? ' is-on' : ''}`} />)}
                </span>
              )}
              <span className="reco-family-word">{fam.word}</span>
              {fam.action && <span className="reco-family-action">{fam.action.text}</span>}
            </>
          )
          return (
            <li key={fam.id} className={`today-card reco-family${fam.level ? '' : ' is-quiet'}${to ? ' is-link' : ''}`} data-tone={fam.tone} data-testid={`reco-family-${fam.id}`}>
              {to ? <Link to={to} className="reco-family-link">{body}</Link> : body}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const FODMAP_HINTS = Object.fromEntries(FODMAP_GROUPS.map((g) => [`fodmap_${g.id}`, g.hint]))
const PLAIN_SUBJECT = { wellbeing: 'vous allez', digestion: 'votre digestion va' }

/**
 * UPG-9 (« Ventre, sans technique » : « −2,7 pt pour 1 repas riche en fructanes, je n'y comprends rien ») : la piste
 * se dit d'abord en clair, avec des aliments pour un groupe FODMAP ; « plutôt » garde le lien pour ce qu'il est, une
 * piste à vérifier par un essai. Le chiffre, son unité et son délai restent derrière le chevron.
 */
function pistePlain(f) {
  const change = (f.usualChange?.text ?? f.label).replace(/ \(FODMAP[^)]*\)/, '')
  const hint = FODMAP_HINTS[f.key]
  const subject = PLAIN_SUBJECT[f.outcome] ?? PLAIN_SUBJECT.wellbeing
  return `Avec ${change}${hint ? ` (${hint})` : ''}, ${subject} plutôt ${f.effect > 0 ? 'mieux' : 'moins bien'}.`
}

/**
 * Une piste : le lien net en clair, son chiffre sur demande, et le chemin vers l'essai (ou vers l'abonnement tant que c'est flouté).
 * REFONTE-6c-6 (SPEC comprendre § 6.5) : dans le détail d'une famille (`onTry`), « Je teste » lance l'essai ici même ;
 * s'il est déjà en cours (`trialId`), le lien y mène. Les groupes FODMAP passent par la réintroduction guidée.
 */
function PisteCard({ f, locked = false, onTry = null, trialId = null }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const tryHere = !locked && onTry && !f.key.startsWith('fodmap_')
  const start = async () => {
    if (busy) return
    setBusy(true)
    try {
      await onTry(f)
    } catch {
      setBusy(false)
    }
  }
  return (
    <li className="today-card reco-piste" data-tone={THEME_TONE[f.theme] ?? 'stone'}>
      <span className={`reco-piste-title${locked ? ' is-locked' : ''}`}>
        {locked ? <span className="pistes-first-blur" aria-hidden="true" /> : f.label}
      </span>
      {!locked && <span className="reco-piste-text">{pistePlain(f)}</span>}
      {!locked && open && (
        <span className="reco-piste-text" data-testid="reco-piste-detail">
          {monoDigits(pts(f.effect))} point sur 5 pour {f.usualChange?.text} ({f.horizonLabel.toLowerCase()})
        </span>
      )}
      {!locked && <DetailsToggle on={open} onToggle={() => setOpen((v) => !v)} />}
      {tryHere && trialId == null && <span className="reco-piste-text reco-piste-how">{TRIAL_DAYS / 2} jours avec, {TRIAL_DAYS / 2} jours sans, tirés au sort.</span>}
      {locked
        ? <Link to="/premium" className="reco-piste-try">Débloquer</Link>
        : tryHere
          ? trialId != null
            ? <Link to={`/agir/essai/${trialId}`} className="reco-piste-try">Essai en cours</Link>
            : <button type="button" className="reco-piste-start" onClick={start} disabled={busy}>Je teste</button>
          : <Link to="/agir" className="reco-piste-try">Vérifier par un essai</Link>}
    </li>
  )
}

/**
 * POLISH-SIM-128 : sans piste, une phrase simple. PROP-SIM-20 B (11/12) : « rien de sûr » plutôt que « rien à éviter »,
 * qu'aucune donnée ne prouve ; les écarts du détail, dessous, peuvent venir du hasard. Rien n'est nommé.
 */
const FAMILY_NONE = {
  wellbeing: 'Rien de sûr pour l’instant : aucun aliment ne va nettement avec un bien-être moins bon. Les écarts du détail peuvent venir du hasard. Continuez à noter vos repas.',
  digestion: 'Rien de sûr pour l’instant : aucun aliment ne va nettement avec une digestion moins bonne. Les écarts du détail peuvent venir du hasard. Continuez à noter vos repas.',
}

/** POLISH-FODMAP-ABSENT : les groupes FODMAP que la méthode n'a pas pu comparer (aucun repas au-dessus du repère). */
function FodmapNotCompared({ groups }) {
  if (!groups?.length) return null
  const many = groups.length > 1
  return (
    <p className="reco-next" data-testid="reco-family-fodmap-missing">
      Pas encore comparé{many ? 's' : ''}, trop peu de vos repas en sont riches : {listFr(groups.map((g) => `${g.label} (${g.hint})`))}.
    </p>
  )
}

/**
 * REFONTE-6c : le détail d'une famille. Ses liens nets d'abord, puis tout ce qui a été comparé dans la famille.
 * POLISH-SIM-128 (« Ventre, sans technique ») : les lignes chiffrées (groupes, pt, fourchettes) derrière le chevron,
 * et, quand plusieurs délais sont montrés, une phrase qui dit qu'ils se lisent séparément.
 */
/**
 * REFONTE-6c-4 (SPEC comprendre § 6.5) : les 14 jours de la famille en barres, sous la ligne d'en-tête qui les dit en
 * mots (les barres sont donc décoratives pour le lecteur d'écran). Le trait pointillé est la valeur habituelle de
 * l'en-tête ; aucune couleur de jugement (règle 6). Animation (CSS, sauf « réduire les animations ») : les barres
 * montent une à une (`--i`, 45 ms d'écart), puis pâlissent et les deux moyennes se tracent.
 */
function FamilyBars({ bars }) {
  if (!bars) return null
  const max = Math.max(...bars.days.map((d) => d.value ?? 0), bars.usual ?? 0)
  if (!(max > 0)) return null
  const pct = (v) => `${Math.max(6, (v / max) * 100)}%`
  // REFONTE-6c-5 : avec assez de nuits de chaque côté, les deux médianes (POLISH-SIM-189) remplacent le trait de l’habitude
  const ev = bars.evenings
  const words = eveningsText(ev)
  return (
    <>
      <div className={`reco-family-bars${ev ? ' has-split' : ''}`} data-testid="reco-family-bars" aria-hidden="true">
        {bars.days.map((d, i) => (
          <span key={d.dateKey} className={`reco-family-bar-col${d.late ? ' is-late' : ''}`} style={{ '--i': i }}>
            <span className={`reco-family-bar${d.value ? '' : ' is-empty'}`} style={d.value ? { height: pct(d.value) } : undefined} />
          </span>
        ))}
        {ev ? (
          <>
            <span className="reco-family-mean-line" style={{ bottom: pct(ev.other) }} />
            <span className="reco-family-mean-line is-late" style={{ bottom: pct(ev.late) }} />
          </>
        ) : bars.usual != null && <span className="reco-family-usual-line" style={{ bottom: pct(bars.usual) }} />}
      </div>
      {words && (
        <div className="reco-family-evenings" data-testid="reco-family-evenings">
          {/* REFONTE-6c-8 (SPEC § 6.5, la carte) : l'écart en une phrase, puis la légende des deux traits */}
          <p className="reco-family-evenings-sentence" data-testid="reco-family-evenings-sentence">{monoDigits(words.sentence)}</p>
          <p className="reco-family-evening is-other"><span className="reco-family-key" aria-hidden="true" /><span>{monoDigits(words.other)}</span></p>
          <p className="reco-family-evening is-late"><span className="reco-family-key" aria-hidden="true" /><span>{monoDigits(words.late)} <strong>{monoDigits(words.diff)}</strong></span></p>
          <p className="reco-unit">{monoDigits(words.note)}</p>
        </div>
      )}
    </>
  )
}

/**
 * REFONTE-6c-9 (SPEC comprendre § 6.5, carte « Piste à tester ») : sous l'écart du sommeil, « Pas d'écran après
 * 22 h », quand les nuits qui suivent un soir d'écran tard sont nettement plus courtes. L'essai suit le sommeil (la
 * nuit qui suit chaque soir), tiré au sort comme les autres ; s'il est déjà en cours, le lien y mène.
 */
function SleepPisteCard({ evenings, onTry, trialId = null }) {
  const [busy, setBusy] = useState(false)
  const piste = sleepScreenPiste(evenings)
  if (!piste) return null
  const start = async () => {
    if (busy) return
    setBusy(true)
    try {
      await onTry(piste)
    } catch {
      setBusy(false)
    }
  }
  return (
    <section className="reco-block" aria-labelledby="reco-sleep-piste">
      <h3 id="reco-sleep-piste" className="reco-section-title">Une piste pour vos nuits</h3>
      <ul className="reco-pistes">
        <li className="today-card reco-piste" data-tone={THEME_TONE.sleep ?? 'stone'} data-testid="reco-sleep-piste">
          <span className="reco-piste-title">Pas d’écran après 22&nbsp;h</span>
          <span className="reco-piste-text">Ensuite, on regarde si votre sommeil change.</span>
          {trialId == null && <span className="reco-piste-text reco-piste-how">{TRIAL_DAYS / 2} soirs sans écran, {TRIAL_DAYS / 2} comme d’habitude, tirés au sort.</span>}
          {trialId != null
            ? <Link to={`/agir/essai/${trialId}`} className="reco-piste-try">Essai en cours</Link>
            : <button type="button" className="reco-piste-start" onClick={start} disabled={busy}>Je teste</button>}
        </li>
      </ul>
      {/* SPEC § 6.5 : Pilou attend à côté de la piste, comme sous les pistes des autres familles */}
      <PilouWaiting />
    </section>
  )
}

function FamilyDetail({ outcome, detail, onTry = null, liveTrials = new Map() }) {
  const w = WORDS[outcome]
  const many = detail.pistes.length > 1
  const [open, setOpen] = useState(false)
  // POLISH-6c-9-a : dire de quel lien il s'agit. Sous « Une piste pour vos nuits » (piste lue sur le sommeil),
  // « aucun lien dans cette famille » se lisait comme une contradiction ; ici, c'est le lien avec l'objectif.
  const none = detail.id === 'nutrition' ? FAMILY_NONE[outcome] : `Aucun lien assez net pour l’instant avec ${w.what}.`
  return (
    <>
      {detail.pistes.length > 0 ? (
        <section className="reco-block" aria-labelledby="reco-family-pistes">
          <h3 id="reco-family-pistes" className="reco-section-title">{many ? 'Pistes à tester' : 'Piste à tester'}</h3>
          <ul className="reco-pistes">{detail.pistes.map((f) => <PisteCard key={f.key} f={f} onTry={onTry} trialId={liveTrials.get(f.key) ?? null} />)}</ul>
          {/* Lot VIE (étape 12) : Pilou attend discrètement à côté de la piste (SPEC comprendre § 6.5) */}
          <PilouWaiting />
        </section>
      ) : (
        <section className="reco-block">
          <p className="today-card-text" data-testid="reco-family-none">{none}</p>
        </section>
      )}
      {detail.bars && (
        <section className="reco-block" aria-labelledby="reco-family-bars">
          <h3 id="reco-family-bars" className="reco-section-title">Ce qui a été comparé</h3>
          <div className="reco-family-compared-row">
            <p className="reco-next" data-testid="reco-family-compared">
              <span className="mono">{detail.count}</span> facteur{detail.count > 1 ? 's comparés' : ' comparé'}, délai par délai.
            </p>
            <DetailsToggle on={open} onToggle={() => setOpen((v) => !v)} />
          </div>
          {open && (
            <>
              <Unit w={w} />
              {/* POLISH-SIM-204 : sous « Rien de sûr », la légende se lit avant la première barre hachurée */}
              {detail.horizons.some((h) => h.factors.some((f) => !f.net)) && (
                <p className="reco-legend"><span className="reco-legend-unsure" aria-hidden="true" /> hachuré, chiffre en gris : pas assez net</p>
              )}
              {detail.horizons.length > 1 && (
                <p className="reco-unit">Chaque délai se lit à part : un même facteur peut aller dans un sens le jour même et dans l’autre ensuite.</p>
              )}
              {detail.horizons.map((h) => (
                <div key={h.id} className="reco-horizon">
                  <p className="reco-horizon-title">{h.label} <span className="reco-horizon-window">{h.window}</span></p>
                  <EffectList factors={h.factors} />
                </div>
              ))}
              <FodmapNotCompared groups={detail.fodmapNotCompared} />
            </>
          )}
        </section>
      )}
      {!detail.bars && (
        <p className="reco-next" data-testid="reco-family-compared">
          <span className="mono">{detail.count}</span> facteur{detail.count > 1 ? 's comparés' : ' comparé'} à {w.what} dans cette famille
          {/* POLISH-SIM-160 : sans barres, les nommer */}
          {detail.names?.length ? ` : ${listFr(detail.names)}.` : '.'}
        </p>
      )}
      {!detail.bars && <FodmapNotCompared groups={detail.fodmapNotCompared} />}
    </>
  )
}

function Results({ outcome, view, locked, families = [], base, usuals }) {
  const w = WORDS[outcome]
  const showWeigh = !locked && view.weigh && view.weigh.length > 0
  // POLISH-SIM-69 : rien de net, les barres hachurées étaient lues comme un résultat. Elles se replient, et le
  // haut de la page dit ce qui a été comparé et ce qui manque.
  const [unsureOpen, setUnsureOpen] = useState(false)
  const quiet = showWeigh && view.weighNothingNet && !view.pistes.length && view.lookOnly.every((x) => !x.net)
  const bars = !quiet || unsureOpen
  // REFONTE-6c-3 : avec « Par famille » au-dessus, les barres de « Ce qui va avec » répétaient le détail de chaque
  // famille. Elles se replient sur une ligne, comme dans le détail d'une famille. Ouvertes d'emblée quand on les a
  // demandées (« Voir les liens pas encore nets ») et dans l'exemple de la visite guidée, qui les montre.
  const foldable = !quiet && families.length > 0 && !isExampleMode()
  const [weighOpen, setWeighOpen] = useState(false)
  const weighShown = !foldable || weighOpen
  const weighCount = showWeigh ? new Set(view.weigh.flatMap((h) => h.factors.map((f) => f.key))).size : 0
  const nextLock = view.nextLock && (
    <p className="reco-next">
      {/* POLISH-SIM-56 : dire ce qui est compté (jours avec ce résultat) et de quel délai il s'agit ;
          passage du 26/11 20:30 : dire aussi les jours déjà comptés (« 45 jours que je note, et encore 11 ? ») ;
          POLISH-SIM-248 : « encore 7 » ne disait pas quoi, « encore 7 jours » */}
      {view.nextLock.label}{view.nextLock.window ? ` (${view.nextLock.window})` : ''} : <span className="mono">{view.nextLock.have}</span> jour{view.nextLock.have > 1 ? 's' : ''} sur <span className="mono">{view.nextLock.need}</span> {w.days}, encore <span className="mono">{view.nextLock.daysLeft}</span> jour{view.nextLock.daysLeft > 1 ? 's' : ''}.
    </p>
  )
  return (
    <>
      {!locked && families.length > 0 && <Families outcome={outcome} families={families} base={base} usuals={usuals} />}
      <section className="reco-block" aria-labelledby={`reco-pistes-${outcome}`}>
        <h3 id={`reco-pistes-${outcome}`} className="reco-section-title">Pistes à tester</h3>
        {/* POLISH-PISTE-VERROU : sans abonnement, la barre floutée seule ne disait rien (ni à l'œil ni au lecteur
            d'écran) ; dire combien de pistes attendent, sans en nommer aucune (PRODUIT.md : « 2 pistes repérées… ») */}
        {locked && view.pistes.length > 0 && (
          <p className="today-card-text reco-locked-count">
            <span className="mono">{view.pistes.length}</span> piste{view.pistes.length > 1 ? 's repérées' : ' repérée'} pour {w.what}.
          </p>
        )}
        {view.pistes.length ? (
          <ul className="reco-pistes">
            {view.pistes.map((f) => <PisteCard key={f.key} f={f} locked={locked} />)}
          </ul>
        ) : (
          <p className="today-card-text">Aucun lien assez net pour l’instant sur ce que vous pouvez changer.</p>
        )}
        {/* POLISH-SIM-62 : sans piste ni barre, dire au moins ce qui a été comparé */}
        {!view.pistes.length && (quiet || (!showWeigh && !(view.lookOnly.length && !locked))) && view.compared && (
          <p className="reco-next" data-testid="reco-compared">
            <span className="mono">{view.compared.count}</span> facteur{view.compared.count > 1 ? 's comparés' : ' comparé'} à {w.what}, du jour même {COMPARED_UP_TO[view.compared.upTo]}.
          </p>
        )}
        {quiet && nextLock}
        {quiet && (
          <button type="button" className="reco-how-link" aria-expanded={unsureOpen} onClick={() => setUnsureOpen(!unsureOpen)}>
            Voir les liens pas encore nets
          </button>
        )}
      </section>
      {showWeigh && bars && (
        <section className="reco-block" aria-labelledby={`reco-weigh-${outcome}`}>
          <h3 id={`reco-weigh-${outcome}`} className="reco-section-title">{w.weigh}</h3>
          {foldable && (
            <div className="reco-family-compared-row">
              <p className="reco-next" data-testid="reco-weigh-count">
                <span className="mono">{weighCount}</span> facteur{weighCount > 1 ? 's comparés' : ' comparé'}, délai par délai.
              </p>
              <DetailsToggle on={weighOpen} onToggle={() => setWeighOpen((v) => !v)} />
            </div>
          )}
          {weighShown && (
            <>
              <Unit w={w} />
              {view.weighNothingNet && (
                <p className="reco-unsure-all">Rien n’est net pour l’instant (barres hachurées, chiffres en gris) : ces chiffres bougeront avec vos prochains jours notés.</p>
              )}
              {view.weigh.map((h) => (
                <div key={h.id} className="reco-horizon">
                  <p className="reco-horizon-title">{h.label} <span className="reco-horizon-window">{h.window}</span></p>
                  <EffectList factors={h.factors} />
                </div>
              ))}
              {!view.weighNothingNet && (
                <p className="reco-legend"><span className="reco-legend-unsure" aria-hidden="true" /> hachuré, chiffre en gris : pas assez net</p>
              )}
              {view.flipped?.map((label) => (
                <p key={label} className="reco-flipped">{label} change de sens selon le délai : rien à en tirer pour l’instant.</p>
              ))}
            </>
          )}
        </section>
      )}
      {!locked && bars && view.lookOnly.length > 0 && (
        <section className="reco-block" aria-labelledby={`reco-look-${outcome}`}>
          <h3 id={`reco-look-${outcome}`} className="reco-section-title">À regarder, pas à changer</h3>
          {!(showWeigh && weighShown) && <Unit w={w} />}
          <EffectList factors={view.lookOnly} />
        </section>
      )}
      {!quiet && nextLock}
    </>
  )
}

/**
 * « Comment c'est calculé », un seul lien en bas (POLISH-SIM-121 : « Votre bien-être » en avait deux l'un sous
 * l'autre). Sur le bien-être, il dit d'abord d'où vient le chiffre (REFONTE-6b, SPEC § 6.4), puis comment il est
 * comparé.
 */
// Poids de la note face au visage au départ, tiré des précisions du modèle (stateSpace) : 0,8² / 0,35² ≈ 5
const NOTE_VS_FACE = Math.round(OBS_SD.faceDefault ** 2 / OBS_SD.note ** 2)

/** PROP-SIM-22 : toutes les étapes de l'objectif, l'étape en cours marquée (la seule place où elles sont toutes dites). */
function MilestoneSteps({ outcome, noted, gutDays }) {
  const steps = milestoneSteps(outcome, noted, gutDays)
  const need = FIRST_SCORE_DAY[outcome]
  return (
    <div className="reco-steps" data-testid={`reco-steps-${outcome}`}>
      <p className="reco-how-text">Chaque jour où vous notez {WORDS[outcome].note} compte, même s’il y a des trous.</p>
      <ol className="reco-steps-list">
        {steps.map((s) => (
          <li key={s.id} className={`reco-step${s.current ? ' is-current' : ''}`} aria-current={s.current ? 'step' : undefined}>
            <span className="reco-step-day mono">
              {s.day == null ? 'ensuite' : s.current && s.id === 'score' ? `${Math.min(noted, need)} / ${s.day}` : s.day}
            </span>
            <span className="reco-step-body">
              <span className="reco-step-title">{s.title}{s.day != null && <span className="visually-hidden"> : au jour noté {s.day}</span>}</span>
              <span className="reco-step-detail">{s.detail}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Jours notés et jours de gêne d'après le dernier résultat d'analyse (rien tant qu'il n'est pas connu). */
function milestoneProgress(outcome, results) {
  const o = results?.outcomes?.[outcome]
  if (!o || !Number.isFinite(o.daysHave)) return null
  return { outcome, noted: o.daysHave, gutDays: o.symptomDays ?? 0 }
}

function HowItWorks({ wellbeing = false, steps = null }) {
  const [open, setOpen] = useState(false)
  const [more, setMore] = useState(false)
  return (
    <div className="reco-how">
      <button type="button" className="reco-how-link" aria-expanded={open} onClick={() => setOpen(!open)}>
        Comment c’est calculé
      </button>
      {open && wellbeing && <PilouFigure size={64} expr="content" move="hop" className="reco-how-pilou" />}
      {open && steps && <MilestoneSteps {...steps} />}
      {open && wellbeing && (
        <p className="reco-how-text" data-testid="reco-how-wellbeing">
          Deux sources, réunies chaque jour : votre note et la lecture du visage, si vous l’utilisez. Votre note
          compte environ {NOTE_VS_FACE} fois plus que le visage au départ, puis selon l’accord des deux chez vous. Un
          jour sans note ni lecture, {APP_NAME} l’estime d’après les jours voisins.
        </p>
      )}
      {open && (
        <p className="reco-how-text" data-testid="reco-how-simple">
          {APP_NAME} compare vos jours notés à ce que vous avez fait le jour même et les semaines d’avant. Un lien
          n’est montré que s’il revient sur plusieurs semaines, et tout est calculé sur le téléphone.
        </p>
      )}
      {open && (
        <button type="button" className="reco-how-link" aria-expanded={more} onClick={() => setMore(!more)}>
          Le détail
        </button>
      )}
      {open && more && (
        <p className="reco-how-text">
          Une ligne par jour. Chaque facteur est regardé sur trois fenêtres avant le jour mesuré : le jour même et la
          veille, de 2 à 6 jours avant, de 7 à 27 jours avant. Un modèle régularisé tient compte du jour de la semaine,
          des jours malades ou en voyage et de la tendance. Un lien n’est dit net que s’il tient quand on retire des
          semaines entières, et les effets ne sont montrés que si le modèle prévoit mieux que « demain comme
          aujourd’hui ».
        </p>
      )}
    </div>
  )
}

/**
 * REFONTE-6b-2 : les jours qu'il faut pour la valeur habituelle des familles (services/influenceFamilies.js
 * `familyUsuals`) : nuits, pas, repas et temps d'écran des 15 derniers jours, une nuit de plus pour celle qui finit le premier jour.
 */
async function readFamilyDaysFromStorage(now = new Date()) {
  const DAY = 86_400_000
  const since = new Date(now.getTime() - 15 * DAY).toISOString()
  const lists = await Promise.all([
    listEntries({ type: 'sleep', since: new Date(now.getTime() - 16 * DAY).toISOString(), limit: Infinity }),
    listEntries({ type: 'steps', since, limit: Infinity }),
    listEntries({ type: 'food', since, limit: Infinity }),
    // REFONTE-6c-5 : l'écran tard de chaque soir, pour les points et les deux moyennes du sommeil
    listEntries({ type: 'phone_usage', since, limit: Infinity }),
  ])
  return buildDailyJournal(lists.flat())
}

export default function Recommendations({ view = 'wellbeing', read = () => getAnalysis('analysisResults'), readGut = readGutNotes, readWellbeing = readWellbeingToday, readReintro = readReintroData, readTrials = readTrialRows, readFamilyDays = readFamilyDaysFromStorage, startTrial = saveNewTrial }) {
  const outcome = view === 'gut' ? 'digestion' : 'wellbeing'
  const [results, setResults] = useState(() => peekAnalysis('analysisResults').result ?? null)
  const [error, setError] = useState(null)
  const [revision, setRevision] = useState(0)
  const [noteOpen, setNoteOpen] = useState(false)
  const [noted, setNoted] = useState(null)
  const [ent] = useEntitlement()
  const navigate = useNavigate()
  const [showGut] = useState(() => gutCardMode() !== 'hide')
  const [gutToday, setGutToday] = useState([])
  const [wbToday, setWbToday] = useState([])
  const [reintro, setReintro] = useState(null)
  const [trial, setTrial] = useState(null)
  const [trialRows, setTrialRows] = useState([])
  const [familyDays, setFamilyDays] = useState(null)
  const usuals = useMemo(() => familyUsuals(familyDays), [familyDays])
  const periods = useMemo(() => familyPeriods(familyDays), [familyDays])
  const bars = useMemo(() => familyBars(familyDays), [familyDays])
  const { family } = useParams()
  const base = outcome === 'digestion' ? '/recommendations/ventre' : '/recommendations/bien-etre'

  useEffect(() => {
    const onUpdate = () => setRevision((r) => r + 1)
    window.addEventListener('health-entries-updated', onUpdate)
    return () => window.removeEventListener('health-entries-updated', onUpdate)
  }, [])
  useEffect(() => {
    let alive = true
    read()
      .then((r) => {
        if (!alive) return
        setResults(r)
      })
      .catch((e) => alive && setError(e?.message || 'Calcul impossible'))
    return () => {
      alive = false
    }
  }, [read, revision])

  useEffect(() => {
    let alive = true
    const [readNotes, toToday, set] = outcome === 'digestion' ? [readGut, gutLevelsToday, setGutToday] : [readWellbeing, wellbeingNotesToday, setWbToday]
    Promise.resolve()
      .then(readNotes)
      .then((list) => alive && set(toToday(list)))
      .catch(() => alive && set([]))
    return () => {
      alive = false
    }
  }, [outcome, readGut, readWellbeing, revision])

  // REFONTE-6e : tests de réintroduction, pour la ligne du confort digestif (une lecture en échec ne montre rien)
  useEffect(() => {
    if (outcome !== 'digestion') return undefined
    let alive = true
    Promise.resolve()
      .then(readReintro)
      .then((d) => alive && setReintro(d))
      .catch(() => alive && setReintro(null))
    return () => {
      alive = false
    }
  }, [outcome, readReintro, revision])

  useEffect(() => {
    let alive = true
    Promise.resolve()
      .then(readTrials)
      .then((rows) => {
        if (!alive) return
        setTrial(homeTrial(rows, new Date(), { outcome }))
        setTrialRows(Array.isArray(rows) ? rows : [])
      })
      .catch(() => {
        if (!alive) return
        setTrial(null)
        setTrialRows([])
      })
    return () => {
      alive = false
    }
  }, [outcome, readTrials, revision])

  // REFONTE-6b-2 : la valeur habituelle de chaque famille ; une lecture en échec n'affiche rien
  useEffect(() => {
    let alive = true
    Promise.resolve()
      .then(() => readFamilyDays())
      .then((days) => alive && setFamilyDays(days))
      .catch(() => alive && setFamilyDays(null))
    return () => {
      alive = false
    }
  }, [readFamilyDays, revision])

  const v = results ? resultsView(results.outcomes?.[outcome]) : { state: 'loading' }
  // Version Play sans abonnement (hors période de lancement) : les pistes restent floues, comme avant
  const locked = FEATURES.billing && !ent.premium
  // REFONTE-6c : le détail d'une famille, seulement quand il a quelque chose à montrer
  const detail = family && v.state === 'results' && !locked ? familyDetail(results.outcomes?.[outcome], family) : null
  const reintroText = outcome === 'digestion' && reintro && !isExampleMode()
    ? reintroLine(actSections({ ...reintro, pistes: results && !locked ? pistesTitles(results) : null }))
    : null
  const gutOff = outcome === 'digestion' && !showGut && !isExampleMode()
  const objectiveTitle = outcome === 'digestion' ? 'Votre confort digestif' : 'Votre bien-être'
  const onNote = outcome === 'wellbeing' ? () => setNoteOpen(true) : () => navigate('/ma-journee', { state: { open: 'digestion' } })
  // La note qui vient d'être enregistrée ici se lit dans la carte, même si la relecture des notes échoue
  const notedToday = outcome === 'digestion' ? gutToday : wbToday.length ? wbToday : noted != null ? [`${noted}/5`] : []
  const onReminder = outcome === 'wellbeing' && eveningNotePlugin() ? () => setNoteOpen('reminder') : null

  // REFONTE-6c-6 : les essais en cours ou gardés en habitude, par facteur (comme Agir, un seul à la fois par piste)
  const busyTrials = trialRows
    .filter((e) => e?.type === TRIAL_TYPE && e.payload?.factor?.key && !e.payload.removedAt)
    .filter((e) => e.payload.kept || !trialStatus(e.payload).done)
  // REFONTE-6c-9 : l'essai sur le sommeil (carte sous l'écart des nuits) se compte à part des pistes du bien-être
  const liveTrials = new Map(busyTrials.filter((e) => trialOutcome(e.payload) !== 'sleep').map((e) => [e.payload.factor.key, e.id]))
  const sleepTrialId = busyTrials.find((e) => trialOutcome(e.payload) === 'sleep')?.id ?? null
  const onTrySleep = async (piste) => {
    const id = await startTrial(createTrial(piste, { now: new Date() }))
    navigate(`/agir/essai/${id}`, { state: { started: true } })
  }
  const onTry = async (f) => {
    // POLISH-SIM-182 : la cible part de la même habitude que l'Accueil (14 jours passés)
    const now = new Date()
    const summaries = new Map((familyDays ?? []).map((d) => [d.dateKey, d.summary]))
    const id = await startTrial(createTrial({ ...f, outcome }, { now, usual: usualOf(f.key, summaries, now) }))
    navigate(`/agir/essai/${id}`, { state: { started: true } })
  }

  if (family && !detail && (v.state !== 'loading' || error)) return <Navigate to={base} replace />
  if (detail) {
    return (
      <section className="reco-page" data-tone={detail.tone}>
        <p className="reco-back"><Link to={base}>← {objectiveTitle}</Link></p>
        <h2 className="page-title">{detail.label}</h2>
        {/* REFONTE-6c-3 (SPEC comprendre § 6.5) : ce que la personne fait d'habitude dans cette famille */}
        {periods[detail.id] && <p className="reco-family-period" data-testid="reco-family-period">{monoDigits(periods[detail.id])}</p>}
        <FamilyBars bars={bars[detail.id]} />
        {detail.id === 'sleep' && outcome === 'wellbeing' && <SleepPisteCard evenings={bars.sleep?.evenings} onTry={onTrySleep} trialId={sleepTrialId} />}
        <FamilyDetail outcome={outcome} detail={detail} onTry={onTry} liveTrials={liveTrials} />
        <HowItWorks />
      </section>
    )
  }

  return (
    <section className="reco-page" data-tone={outcome === 'digestion' ? 'peach' : 'mint'}>
      {/* REFONTE-6a : le détail d'un objectif s'ouvre depuis sa carte d'Objectifs */}
      <p className="reco-back"><Link to="/recommendations">← Objectifs</Link></p>
      <h2 className="page-title">{objectiveTitle}</h2>
      {/* Pendant l'exemple (« Voir un exemple »), la digestion fictive s'affiche : pas de bandeau « masqué » (POLISH-SIM-37b) */}
      {gutOff && (
        <p className="reco-intro" data-testid="gut-off">
          Le suivi digestif est masqué. Pour le retrouver : {IN_APP_SETTINGS} › Paramètres › <Link to="/settings">Vos objectifs</Link>.
        </p>
      )}
      {error && <div className="error-msg" role="alert">{error}</div>}
      {outcome === 'wellbeing' && noted != null && v.state !== 'locked' && <p className="reco-noted" role="status">Noté : <span className="mono">{noted}/5</span></p>}
      {!isExampleMode() && <TrialLink trial={trial} className="reco-trial" testId="reco-trial" />}
      {v.state === 'loading' && !error && (
        <div className="loading"><div className="spinner" aria-hidden /><p>Calcul des analyses…</p></div>
      )}
      {v.state === 'locked' && <Countdown outcome={outcome} view={v} onNote={onNote} onReminder={onReminder} notedToday={notedToday} canNote={!gutOff} />}
      {v.state === 'results' && <Results outcome={outcome} view={v} locked={locked} families={influenceFamilies(results.outcomes?.[outcome])} base={base} usuals={usuals} />}
      {v.state !== 'loading' && <ReintroLink line={reintroText} />}
      {outcome === 'digestion' && v.state === 'results' && <DoctorReportCard />}
      <HowItWorks wellbeing={outcome === 'wellbeing'} steps={milestoneProgress(outcome, results)} />
      <SeeExample />
      <WellbeingPrompt open={!!noteOpen} initialMode={noteOpen === 'reminder' ? 'reminder' : 'now'} onClose={() => setNoteOpen(false)} onSaved={setNoted} />
    </section>
  )
}

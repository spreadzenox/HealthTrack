import { useState, useEffect } from 'react'
import CompanionNameSetting from '../companion/life/CompanionNameSetting'
import { APP_NAME } from '../config/brand'
import { Link, useLocation } from 'react-router-dom'
import { getGeminiApiKey, setGeminiApiKey, hasGeminiApiKey } from '../settings/geminiApiKey'
import { GEMINI_MODELS, getGeminiModel, setGeminiModel } from '../settings/geminiModel'
import { isDebugModeEnabled, setDebugModeEnabled, isDebugMenuUnlocked, unlockDebugMenu, DEBUG_UNLOCK_TAPS } from '../settings/debugMode'
import { CURRENT_VERSION } from '../services/updateCheck'
import { useDebug } from '../contexts/DebugContext'
import { isCigaretteCounterPinned, setCigaretteCounterPinned } from '../settings/cigaretteCounter'
import { THEME_CHOICES, getThemeChoice, setThemeChoice, applyTheme } from '../theme/theme'
import { DISTRIBUTION, FEATURES, STORE, storeOfPurchase } from '../config/distribution'
import { feedbackLink } from '../config/feedback'
import { OBJECTIVES, goalsOf, loadOnboarding, migrateGoals, saveOnboarding, wantsGut } from '../settings/onboarding'
import { syncGutEvening } from '../services/gutEvening'
import RemindersSetting from '../components/RemindersSetting'
import AiCreditsHint from '../components/AiCreditsHint'
import { describeEntitlement, manageSubscriptionUrl, tierName } from '../services/entitlement'
import { PREMIUM_AI_DAILY, GOLD_AI_DAILY } from '../config/premiumBenefits'
import { syncEntitlement, restorePurchases } from '../services/playBilling'
import '../Food.css'
import { useEntitlement } from '../hooks/useEntitlement'
import LineIcon from '../components/LineIcon'
import FaceUnlockSetting from '../components/FaceUnlockSetting'
import HabitsSetting from '../components/HabitsSetting'
import CalorieGoalSetting from '../components/CalorieGoalSetting'
import StudioSetting from '../companion/studio/StudioSetting'
import MotionSetting from '../companion/MotionSetting'
import LanguageSetting from '../components/LanguageSetting'
import { I18N_EN } from '../i18n/locale.js'
import { installFingerprint, sendFeedback, FEEDBACK_MAX_LENGTH } from '../services/aiRelay'

/** Variante play : l'analyse passe par le relais Halcya, sans clé (jalon 6a). */
function RelayAiBlock() {
  const [ent] = useEntitlement()
  // Plafond du jour selon le niveau servi par le relais : Gold pendant la période de lancement (POL-PLAY-95)
  const tier = tierName(ent)
  const daily = tier === 'Gold' ? GOLD_AI_DAILY : PREMIUM_AI_DAILY
  let quota = `Sans abonnement : 10 analyses offertes, puis 15 par mois. Silver : ${PREMIUM_AI_DAILY} par jour, Gold : ${GOLD_AI_DAILY}.`
  if (ent.premium && ent.source === 'launch') quota = `Pendant le test : jusqu’à ${daily} analyses par jour, sans rien payer.`
  else if (ent.premium) quota = `Avec ${tier} : jusqu’à ${daily} analyses par jour.`
  return (
    <div className="settings-block">
      <h3 className="section-title">Analyse des repas (IA)</h3>
      <p className="page-intro">
        Quand vous lancez l’analyse d’un repas, notre serveur envoie la photo ou la description du repas à une IA de
        Google, en Europe. Sans IA, vous pouvez ajouter les aliments à la main.
      </p>
      <AiCreditsHint />
      <p className="hint">{quota}</p>
      <div className="gemini-privacy">
        <p className="hint">
          <LineIcon name="lock" size={16} /> Seule la photo ou la description part, sans ses métadonnées.
        </p>
        <details className="settings-advanced">
          <summary>Ce qui est envoyé, en détail</summary>
          <p className="hint">
            Uniquement la photo du repas, réduite et sans métadonnées (position GPS, date, modèle de téléphone), ou
            le texte d’un repas décrit, avec un identifiant aléatoire qui sert à compter vos analyses. Notre serveur
            ne garde ni la photo ni le texte : seulement ce compteur, sous une empreinte anonyme, effacé au bout de
            13 mois sans analyse. Google ne s’en sert pas pour entraîner ses modèles. Les calories sont calculées sur
            le téléphone ; Halcya n’envoie aucune autre donnée de santé.
          </p>
        </details>
      </div>
    </div>
  )
}

/**
 * Variante play : état de l'abonnement, établi par le relais à partir des achats Google Play (jalon 6c), lien de
 * gestion Google Play et « Restaurer un achat » (nouveau téléphone, réinstallation).
 */
function SubscriptionBlock() {
  const [ent, setEnt] = useEntitlement()
  const [restoring, setRestoring] = useState(false)
  const [restoreMsg, setRestoreMsg] = useState('')

  useEffect(() => {
    let alive = true
    syncEntitlement().then((next) => alive && setEnt(next))
    return () => {
      alive = false
    }
  }, [setEnt])

  const restore = async () => {
    setRestoring(true)
    setRestoreMsg('')
    try {
      const { found, entitlement } = await restorePurchases()
      setEnt(entitlement)
      if (entitlement.offline) setRestoreMsg('Pas de connexion : réessayez dans un instant.')
      else setRestoreMsg(found ? 'Abonnement retrouvé.' : `Aucun abonnement trouvé sur ${STORE.account}.`)
    } catch {
      setRestoreMsg(`${STORE.Name} ne répond pas : réessayez dans un instant.`)
    } finally {
      setRestoring(false)
    }
  }

  return (
    <div className="settings-block">
      <h3 className="section-title">Abonnement</h3>
      <p className="page-intro">{describeEntitlement(ent)}</p>
      {(ent.source === 'play' || ent.source === 'appstore') && (
        <a className="btn btn-secondary settings-link-btn" href={manageSubscriptionUrl(ent.productId, ent.source)} target="_blank" rel="noopener noreferrer">
          Gérer mon abonnement {storeOfPurchase(ent.source).inStore}
        </a>
      )}
      {!ent.premium && (
        <Link className="btn settings-link-btn" to="/premium">
          Découvrir le premium
        </Link>
      )}
      {!ent.premium && (
        <button type="button" className="btn btn-secondary settings-link-btn" onClick={restore} disabled={restoring}>
          {restoring ? 'Recherche…' : 'Restaurer un achat'}
        </button>
      )}
      {restoreMsg && <p className="hint" role="status">{restoreMsg}</p>}
    </div>
  )
}

/** POLISH-SIM-100 : après la refonte (étape 5a), une phrase par ancien objectif retiré, pour dire où il est passé. */
const FORMER_GOALS = [
  // POLISH-SIM-155 : « Mon stress et mon sommeil » (ou « energy » du premier accueil) devenu Bien-être sans un mot
  { id: 'stress', text: 'Mon stress et mon sommeil : Bien-être le remplace, le sommeil en fait partie.' },
  { id: 'sport', text: 'Sport : vos séances comptent dans la famille Activité d’Objectifs.' },
  { id: 'cycle', text: 'Mon cycle : notez vos règles dans Ma journée › Règles. Confort digestif le remplace.' },
]

function FormerGoalsNote() {
  // lecture pure : `migrateGoals` n'écrit rien et rend `goalsBefore`, migration du démarrage faite ou non
  const before = migrateGoals(loadOnboarding()).goalsBefore || []
  const lines = FORMER_GOALS.filter((g) => before.includes(g.id))
  if (!lines.length) return null
  return (
    <ul className="hint former-goals" aria-label="Vos anciens objectifs">
      {lines.map((g) => <li key={g.id}>{g.text}</li>)}
    </ul>
  )
}

export default function Settings() {
  const [apiKey, setApiKey] = useState(() => getGeminiApiKey())
  const [saved, setSaved] = useState(false)
  const [geminiModel, setGeminiModelState] = useState(() => getGeminiModel())

  // Debug mode state
  const { refreshDebugMode } = useDebug()
  const [debugEnabled, setDebugEnabled] = useState(() => isDebugModeEnabled())
  const [debugMenuShown, setDebugMenuShown] = useState(
    () => FEATURES.debugMenu || isDebugModeEnabled() || isDebugMenuUnlocked(),
  )
  const [versionTaps, setVersionTaps] = useState(0)

  const [cigarettePinned, setCigarettePinned] = useState(() => isCigaretteCounterPinned())
  const [theme, setTheme] = useState(() => getThemeChoice())
  const [goals, setGoals] = useState(() => goalsOf(loadOnboarding()))

  // Un lien vers une rubrique (« Suivre une habitude » → /settings#habitudes) la fait venir à l'écran (POLISH-SIM-119).
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [hash])

  const handleSave = () => {
    setGeminiApiKey(apiKey)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleDebugToggle = () => {
    const next = !debugEnabled
    setDebugModeEnabled(next)
    setDebugEnabled(next)
    refreshDebugMode()
  }

  const handleVersionTap = () => {
    if (debugMenuShown) return
    const taps = versionTaps + 1
    setVersionTaps(taps)
    if (taps >= DEBUG_UNLOCK_TAPS) {
      unlockDebugMenu()
      setDebugMenuShown(true)
    }
  }

  const gutGoal = wantsGut(goals)
  const handleGutGoal = () => {
    // forme de la refonte (étape 5a) : bien-être toujours, confort digestif coché ou non ; le marqueur de
    // l'ancien « Mon cycle » reste (affichage du cycle)
    const migrated = migrateGoals(loadOnboarding())
    const kept = migrated.goals.filter((g) => g !== 'gut')
    const value = gutGoal ? kept : [...kept, 'gut']
    saveOnboarding({ ...migrated, goals: value })
    setGoals(value)
    // sans carte ventre, plus de rappel du bilan du soir (le choix est gardé pour plus tard)
    syncGutEvening()
  }

  const handleTheme = (value) => {
    setThemeChoice(value)
    setTheme(value)
    applyTheme()
  }

  return (
    <section className="food-page">
      <h2 className="page-title">Paramètres</h2>

      <div className="settings-block">
        <h3 className="section-title">Apparence</h3>
        <div className="theme-choices" role="radiogroup" aria-label="Thème">
          {THEME_CHOICES.map((c) => (
            <label key={c.value} className={`theme-choice${theme === c.value ? ' is-selected' : ''}`}>
              <input
                type="radio"
                name="theme"
                value={c.value}
                checked={theme === c.value}
                onChange={() => handleTheme(c.value)}
              />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Lot VIE (étape 12) : le nom du compagnon */}
      <CompanionNameSetting />
      <StudioSetting />

      {/* Jalon 9 : caché tant que l'anglais n'est pas complet (interrupteur de build VITE_I18N_EN) */}
      {I18N_EN && <LanguageSetting />}

      {/* Refonte étape 5a (brief § 3.2) : le bien-être pour tout le monde, le confort digestif en plus si on le veut. */}
      <div className="settings-block">
        <h3 className="section-title">Vos objectifs</h3>
        <div className="theme-choices" role="group" aria-label="Vos objectifs">
          {OBJECTIVES.map((o) => {
            const checked = o.locked || gutGoal
            return (
              <label key={o.id} className={`theme-choice${checked ? ' is-selected' : ''}`}>
                <input
                  type="checkbox"
                  name="goals"
                  value={o.id}
                  checked={checked}
                  disabled={o.locked}
                  onChange={o.locked ? undefined : handleGutGoal}
                />
                <span>{o.label}</span>
                {o.locked && <span className="goal-locked">Toujours suivi</span>}
              </label>
            )
          })}
        </div>
        <p className="hint">
          Avec «&nbsp;Confort digestif&nbsp;», {APP_NAME} vous propose de noter votre digestion. Vos notes sont gardées,
          quel que soit votre choix.
        </p>
        <FormerGoalsNote />
      </div>

      {/* POLISH-SIM-114 : les rappels existants, regroupés */}
      <RemindersSetting gutGoal={gutGoal} />

      {/* Refonte étape 4 : ce que la personne note par oui ou non dans Ma journée. */}
      <HabitsSetting />

      {/* R29-REPAS-CALORIES : la quête des repas de Ma journée */}
      <CalorieGoalSetting />

      {/* Refonte étape 8 : les mouvements de Pilou (mouvements réduits, brief § 7.7). */}
      <MotionSetting />

      {FEATURES.billing && <SubscriptionBlock />}

      <FaceUnlockSetting />

      {FEATURES.aiRelay ? <RelayAiBlock /> : (
      <div className="settings-block">
        <h3 className="section-title">Analyse des repas (Gemini)</h3>
        <p className="page-intro">
          Pour remplir un repas depuis une photo ou une description, ajoutez votre clé Gemini, gratuite sur{' '}
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">
            Google AI Studio
          </a>. Elle reste sur ce téléphone. Sans clé, la saisie manuelle reste possible.
        </p>
        <label htmlFor="gemini-key" className="input-label">
          Clé API Gemini
        </label>
        <input
          id="gemini-key"
          type="password"
          autoComplete="off"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Ex: AIza..."
          className="settings-input"
        />
        <div className="actions">
          <button type="button" className="btn" onClick={handleSave}>
            Enregistrer
          </button>
          {saved ? (
            <span className="saved-msg">✓ Enregistré</span>
          ) : (
            hasGeminiApiKey() && <span className="saved-msg">✓ Clé enregistrée</span>
          )}
        </div>

        <details className="settings-advanced">
          <summary>Choisir le modèle</summary>
          <label htmlFor="gemini-model" className="input-label">
            Modèle Gemini
          </label>
          <select
            id="gemini-model"
            className="settings-input"
            value={geminiModel}
            onChange={(e) => {
              setGeminiModel(e.target.value)
              setGeminiModelState(getGeminiModel())
            }}
          >
            {GEMINI_MODELS.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
          <p className="hint">
            S’il n’est pas disponible pour votre clé (ou son quota est épuisé), l’app essaie
            automatiquement les autres.
          </p>
        </details>

        <div className="gemini-privacy">
          <p className="hint">
            <strong><LineIcon name="lock" size={16} /> Ce qui est envoyé :</strong> uniquement la photo du repas, réduite et sans
            métadonnées (position GPS, date, modèle de téléphone), ou le texte d’un repas décrit. Les
            calories sont calculées sur le téléphone ; aucune autre donnée de santé n’est envoyée.
          </p>
          <p className="hint">
            <strong>Avec une clé gratuite</strong>, Google peut utiliser les photos et textes envoyés pour
            améliorer ses produits, et ils peuvent être relus par des personnes. Pour l’éviter,
            activez la facturation sur votre projet Google AI Studio (offre payante).{' '}
            <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">
              Conditions Gemini
            </a>
          </p>
        </div>
      </div>
      )}

      {(FEATURES.cigaretteSetting || cigarettePinned) && (
      <div className="settings-block">
        <h3 className="section-title">Cigarettes</h3>
        <div className="debug-toggle-row">
          <label className="connector-toggle" aria-label="Toujours afficher le bouton cigarette">
            <input
              type="checkbox"
              checked={cigarettePinned}
              onChange={() => {
                setCigaretteCounterPinned(!cigarettePinned)
                setCigarettePinned(!cigarettePinned)
              }}
              aria-checked={cigarettePinned}
            />
            <span className="toggle-track">
              <span className="toggle-thumb" />
            </span>
          </label>
          <span className="debug-toggle-label">Toujours afficher « + 1 cigarette » sur l’accueil</span>
        </div>
        <p className="hint">Sinon, le bouton n’apparaît que si une cigarette a été notée ces 14 derniers jours.</p>
      </div>
      )}

      {/* ── Mode diagnostic ─────────────────────────────────────────────────────── */}
      {debugMenuShown && (
        <div className="settings-block">
          <h3 className="section-title">Mode diagnostic</h3>
          <div className="debug-toggle-row">
            <label className="connector-toggle" aria-label="Activer le mode diagnostic">
              <input
                type="checkbox"
                checked={debugEnabled}
                onChange={handleDebugToggle}
                aria-checked={debugEnabled}
                data-testid="debug-mode-toggle"
              />
              <span className="toggle-track">
                <span className="toggle-thumb" />
              </span>
            </label>
            <span className="debug-toggle-label">Afficher les journaux techniques</span>
          </div>
          <p className="hint">Connexions et analyses, pour comprendre un problème ou les transmettre.</p>
          <InstallFingerprint />
        </div>
      )}

      <FeedbackBlock />

      <button type="button" className="settings-version" onClick={handleVersionTap}>
        Version {CURRENT_VERSION}
      </button>
    </section>
  )
}

/** GOLD-a3 : empreinte de l'installation, celle des journaux du relais (pour l'ajouter à GOLD_INSTALLS). */
function InstallFingerprint() {
  const [fp, setFp] = useState('')
  useEffect(() => {
    let alive = true
    installFingerprint().then((v) => alive && setFp(v), () => {})
    return () => { alive = false }
  }, [])
  if (!fp) return null
  return (
    <p className="hint">
      Empreinte de l’installation : <span style={{ fontFamily: 'var(--font-mono)' }} data-testid="install-fingerprint">{fp}</span>
    </p>
  )
}

/**
 * « Votre avis » (AVIS-RELAIS-2, retours du 04/11) : un texte envoyé au relais sur le geste de la personne, avec la
 * version et la variante de l'app, rien d'autre. Le lien d'avant (Play Store ou ticket GitHub) reste en secours.
 */
function FeedbackBlock() {
  const link = feedbackLink(DISTRIBUTION, CURRENT_VERSION)
  const [text, setText] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')
  const send = async () => {
    setStatus('sending')
    setError('')
    try {
      await sendFeedback(text, { version: CURRENT_VERSION, variant: STORE?.id === 'appstore' ? 'ios' : DISTRIBUTION })
      setText('')
      setStatus('sent')
    } catch (err) {
      setError(err?.message || 'Votre avis n’a pas pu partir. Réessayez plus tard.')
      setStatus('error')
    }
  }
  return (
    <div className="settings-block">
      <h3 className="section-title">Votre avis</h3>
      <label className="hint" htmlFor="feedback-text">Un souci, une idée, ce qui vous plaît : écrivez-le ici.</label>
      <textarea
        id="feedback-text"
        className="feedback-text"
        rows={4}
        maxLength={FEEDBACK_MAX_LENGTH}
        value={text}
        disabled={status === 'sending'}
        onChange={(e) => { setText(e.target.value); if (status !== 'sending') setStatus('idle') }}
      />
      <p className="hint">Seuls ce texte et la version de l’app partent. N’y mettez ni nom, ni e-mail, ni donnée de santé.</p>
      {status === 'sent' && <p className="hint" role="status" data-testid="feedback-sent">Merci, votre avis est bien arrivé.</p>}
      {status === 'error' && <p className="hint" role="alert">{error}</p>}
      <div className="actions">
        <button type="button" className="btn" onClick={send} disabled={status === 'sending' || !text.trim()}>
          {status === 'sending' ? 'Envoi…' : 'Envoyer'}
        </button>
      </div>
      <p className="hint">
        Autre moyen : <a href={link.url} target="_blank" rel="noopener noreferrer">{link.fallback}</a>
      </p>
    </div>
  )
}

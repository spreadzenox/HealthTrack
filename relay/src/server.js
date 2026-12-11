/**
 * Routes du relais :
 * - GET  /health            → { ok: true } (vérification du déploiement ; pas /healthz : Cloud Run réserve les chemins
 *   qui finissent par « z ») ;
 * - POST /v1/meal/analyze    → analyse d'un repas, photo (`{ kind: 'photo', image: { mimeType, data } }`) ou
 *   description (`{ kind: 'text', description }`), en-tête `X-Install-Id` obligatoire (identifiant aléatoire de
 *   l'installation). Réponse : `{ parsed, model, quota: { remaining, resetAt } }`, `parsed` étant le JSON du modèle,
 *   décodé par l'app comme dans l'appel direct.
 *
 * - POST /v1/subscription/verify → droits premium de la variante play (`{ purchaseToken? }`, en-tête `X-Install-Id`),
 *   relus chez Google Play (src/billing.js), ou transaction StoreKit 2 signée de l'app iPhone (src/appstore.js) ;
 * - POST /pubsub/rtdn          → notifications d'abonnement Google Play (push Pub/Sub authentifié) ;
 * - POST /appstore/notifications → notifications serveur V2 de l'App Store (`{ signedPayload }` signé par Apple) ;
 * - GET  /v1/credits            → crédits d'analyse IA de l'installation (src/credits.js), sans rien consommer.
 * - POST /v1/feedback          → « Votre avis » (`{ text, version, variant }`, en-tête `X-Install-Id`), envoyé sur geste
 *   de l'utilisateur ; quota en mémoire (src/feedback.js), texte gardé 90 jours sans identifiant d'installation.
 * - GET  /v1/feedback/digest?days=7 → résumé anonyme des avis (AVIS-RELAIS-3, .github/workflows/feedback-digest.yml) :
 *   jeton OIDC du compte de la CI obligatoire ; comptes par jour, variante, version et thème, jamais le texte d'un avis.
 * - POST /v1/bench/analyze      → banc Silver / Gold (GOLD-b5, .github/workflows/bench-gold.yml) : jeton OIDC du compte
 *   de la CI obligatoire ; `{ tier: 'silver' | 'gold', dish, kind, image | description }`. Même chemin que l'analyse
 *   (modèles, plafond global du jour et par minute, plafond Gold du jour, budget du mois) ; la réponse dit quel
 *   niveau a réellement répondu (`served`) pour que le banc écarte une mesure Gold servie par Flash-Lite.
 *
 * - POST /v1/pilou/style      → double numérique par photo (étape 15 de la refonte, src/pilou.js) : `{ image }` (selfie
 *   JPEG de 512 px), en-tête `X-Install-Id`. Réponse `{ parsed, month: { remaining, resetAt } }` (`parsed` = la fiche). Répond `503 disabled`
 *   tant que `PILOU_STYLE=on` n'est pas réglé ; 3 analyses par mois et par installation ; ni la photo, ni la fiche, ni
 *   le corps ne sont journalisés.
 *
 * Play Integrity (src/integrity.js) : en-tête facultatif `X-Integrity-Token` sur l'analyse ; selon INTEGRITY_MODE, un
 * verdict refusé est seulement journalisé (observe) ou bloque l'analyse avec une 403 `integrity` (enforce). Seules les
 * requêtes Android sont concernées. Une requête iPhone (`X-Platform: ios`) n'est vérifiée que si APP_ATTEST_MODE n'est
 * pas `off` : assertion App Attest (`X-AppAttest-Key`, `X-AppAttest-Assertion`, `X-AppAttest-Time`) sur le corps brut,
 * bloquante seulement en `enforce` (I6-RELAIS-5d-2).
 *
 * Crédits : en-têtes facultatifs `X-Credits` (dernier état donné par le relais) et `X-Purchase-Token` (jeton
 * Google Play, pour retrouver le premium après un redémarrage du relais). Les réponses d'analyse et de crédits
 * portent `credits: { plan, remaining, resetAt, state, … }`.
 *
 * Rien n'est stocké : la photo ou le texte ne vivent que le temps de la requête, et les journaux ne contiennent que
 * le type d'analyse, le modèle, la durée et le statut (jamais le contenu, ni l'identifiant d'installation en clair).
 *
 * Niveaux (31/10) : Gold appelle d'abord le dernier Flash (GOLD_MODELS, réflexion MEDIUM, délai d'environ 25 s) puis
 * Flash-Lite en secours ; Silver et gratuit appellent Flash-Lite. Les jetons de chaque appel (entrée, cache, réflexion,
 * sortie) et son coût sont journalisés et cumulés par mois (src/costs.js) : au-delà de 15 € de Vertex dans le mois,
 * Gold repasse sur Flash-Lite ; au-delà de 19 €, plus d'analyse jusqu'au mois suivant.
 */
import { createHash } from 'node:crypto'
import { HttpError, readBody, readJson } from './http.js'
import { isTokenShape } from './billing.js'
import { isIosRequest } from './integrity.js'
import { stripJpegMetadata } from './jpeg.js'
import { parseClientState } from './credits.js'
import { dayKey } from './quota.js'
import { TIMEOUT_USAGE_METADATA, readUsage } from './costs.js'
import { DIGEST_MAX_DAYS, FEEDBACK_MAX_LENGTH, digestFeedback, parseFeedback } from './feedback.js'
import { MEAL_TEXT_MAX_LENGTH, RESPONSE_SCHEMA, STOOL_INSTRUCTION, STOOL_SCHEMA, photoInstruction, textInstruction, textUserPart } from './prompts.js'
import { fromTestLabNetwork } from './testLabNet.js'
import { PILOU_CAP_MESSAGE, PILOU_DISABLED_MESSAGE, PILOU_FAILED_MESSAGE, PILOU_MAX_BODY_BYTES, buildPilouRequest, normalizePilouStyle } from './pilou.js'

/** Taille maximale du corps JSON (photo en base64 comprise). */
export const MAX_BODY_BYTES = 6 * 1024 * 1024
/** Taille maximale de la photo décodée (l'app l'envoie réduite à 1 280 px, ~200–400 Ko). */
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024

const INSTALL_ID = /^[A-Za-z0-9_-]{16,64}$/

const TEST_ENV = /^(true|unset|other|denied|error|legacy|failed)(\+harness)?$/
/**
 * En-tête `X-Test-Env` de l'app (INSTALLS-21b) : comment elle a lu le réglage « firebase.test.lab ». Toujours une
 * valeur bornée : `none` sans en-tête, `invalid` si elle n'est pas dans la liste.
 */
export const testEnvValue = (value) => {
  if (value === undefined || value === null || value === '') return 'none'
  const text = String(value)
  return text.length <= 24 && TEST_ENV.test(text) ? text : 'invalid'
}

const QUOTA_MESSAGES = {
  install: "Vous avez utilisé toutes vos analyses IA d'aujourd'hui. Elles reviennent demain.",
  global: "Le service d'analyse IA a atteint sa limite du jour. Réessayez demain.",
  minute: "Beaucoup de demandes en ce moment : réessayez dans une minute.",
  credits: "Vous avez utilisé toutes vos analyses IA gratuites. De nouvelles arrivent au début du mois prochain.",
  premium_day: "Vous avez utilisé vos analyses IA du jour. Elles reviennent demain.",
}

/** Refus Play Integrity (mode enforce) : app modifiée, appareil non certifié, ou app installée hors de Google Play. */
export const INTEGRITY_MESSAGE_IOS =
  "L'analyse IA n'est disponible que dans l'app installée depuis l'App Store. Mettez l'app à jour, puis réessayez."
export const INTEGRITY_MESSAGE =
  "L'analyse IA n'est disponible que dans l'app installée depuis Google Play, sur un téléphone certifié. Mettez l'app à jour depuis le Play Store, puis réessayez."

/** « Votre avis » : quota atteint (5 par jour et par installation, ou plafond global du jour). */
export const FEEDBACK_QUOTA_MESSAGE = "Merci, nous avons bien reçu vos avis d'aujourd'hui. Vous pourrez en envoyer d'autres demain."
/** « Votre avis » : stockage injoignable. */
export const FEEDBACK_STORE_MESSAGE = "Votre avis n'a pas pu être envoyé. Réessayez dans quelques minutes."
export { FEEDBACK_MAX_LENGTH }

/** Durée pendant laquelle le relais se fie à un droit premium (ou à son absence) déjà relu chez Google Play. */
export const PREMIUM_CACHE_MS = 60 * 60_000

/** Empreinte courte de l'identifiant d'installation, pour compter sans l'écrire en clair dans les journaux. */
export const hashInstallId = (id) => createHash('sha256').update(id).digest('hex').slice(0, 12)

/** Taille maximale des corps des routes d'abonnement (jeton d'achat, message Pub/Sub). */
const SMALL_BODY_BYTES = 64 * 1024
/** Notification V2 de l'App Store : trois JWS emboîtés (environ 20 Ko en pratique). */
const NOTIFICATION_BODY_BYTES = 96 * 1024

/** Le modèle a-t-il reconnu au moins un aliment ? (« not_food » ou liste vide : rien à décompter) */
export function mealHasItems(parsed) {
  if (!parsed || parsed.not_food === true || !Array.isArray(parsed.ingredients)) return false
  return parsed.ingredients.some((it) => String(it?.ingredient ?? '').trim())
}

/** Valide la demande et prépare les parties envoyées au modèle. */
export function buildRequest(body, ingredientNames) {
  if (body?.kind === 'photo') {
    const { mimeType, data } = body.image ?? {}
    if (mimeType !== 'image/jpeg' || typeof data !== 'string' || !data) {
      throw new HttpError(400, 'bad_image', 'Photo attendue au format JPEG.')
    }
    const bytes = Buffer.from(data, 'base64')
    if (bytes.length > MAX_IMAGE_BYTES) throw new HttpError(413, 'too_large', 'Photo trop volumineuse.')
    const clean = stripJpegMetadata(bytes)
    if (!clean) throw new HttpError(400, 'bad_image', 'Photo illisible.')
    return {
      kind: 'photo',
      systemInstruction: photoInstruction(ingredientNames),
      parts: [{ inlineData: { mimeType: 'image/jpeg', data: clean.toString('base64') } }],
    }
  }
  if (body?.kind === 'text') {
    const description = typeof body.description === 'string' ? body.description.trim() : ''
    if (!description) throw new HttpError(400, 'empty', 'Décrivez votre repas en quelques mots.')
    if (description.length > MEAL_TEXT_MAX_LENGTH) {
      throw new HttpError(400, 'too_long', `Description limitée à ${MEAL_TEXT_MAX_LENGTH} caractères.`)
    }
    return {
      kind: 'text',
      systemInstruction: textInstruction(ingredientNames),
      parts: [{ text: textUserPart(description) }],
    }
  }
  throw new HttpError(400, 'bad_kind', 'Type d\'analyse inconnu (photo ou text).')
}

/** Valide une photo de selles (SELLES-PHOTO-1) : JPEG seulement, métadonnées retirées, consigne fixe du relais. */
export function buildStoolRequest(body) {
  const { mimeType, data } = body?.image ?? {}
  if (mimeType !== 'image/jpeg' || typeof data !== 'string' || !data) {
    throw new HttpError(400, 'bad_image', 'Photo attendue au format JPEG.')
  }
  const bytes = Buffer.from(data, 'base64')
  if (bytes.length > MAX_IMAGE_BYTES) throw new HttpError(413, 'too_large', 'Photo trop volumineuse.')
  const clean = stripJpegMetadata(bytes)
  if (!clean) throw new HttpError(400, 'bad_image', 'Photo illisible.')
  return {
    kind: 'stool',
    systemInstruction: STOOL_INSTRUCTION,
    parts: [{ inlineData: { mimeType: 'image/jpeg', data: clean.toString('base64') } }],
    schema: STOOL_SCHEMA,
    // Tâche simple : Flash-Lite même pour Gold (environ 10 fois moins cher qu'un repas Gold)
    liteOnly: true,
  }
}

const UNREADABLE_STOOL = Object.freeze({ visible: false, bristol: null, confidence: 'low' })

/** Ne laisse sortir que `{ visible, bristol 1..7, confidence }` : tout autre champ du modèle est jeté. */
export function normalizeStool(parsed) {
  const bristol = Number(parsed?.bristol)
  if (parsed?.visible !== true || !Number.isInteger(bristol) || bristol < 1 || bristol > 7) return { ...UNREADABLE_STOOL }
  const confidence = ['high', 'medium', 'low'].includes(parsed.confidence) ? parsed.confidence : 'low'
  return { visible: true, bristol, confidence }
}

/**
 * @param {{ quota: ReturnType<import('./quota.js').createQuota>, vertex: ReturnType<import('./vertex.js').createVertexClient>,
 *   ingredientNames: string[], billing?: ReturnType<import('./billing.js').createBillingRoutes>,
 *   billingQuota?: ReturnType<import('./quota.js').createQuota>, allowedOrigins?: string[],
 *   log?: (entry: object) => void, now?: () => number }} deps
 */
export function createHandler({ quota, vertex, ingredientNames, credits = null, billing = null, integrity = null, appAttest = null, billingQuota = null, benchAuth = null, feedback = null, pilou = null, goldVertex = null, costs = null, goldDailyCap = 40, goldInstalls = [], allowedOrigins = [], log = () => {}, now = Date.now }) {
  const origins = new Set(allowedOrigins)
  /**
   * « plateforme:installId » → { premium, source, until } : droits relus récemment (mémoire seulement). La plateforme
   * fait partie de la clé : la période de lancement de l'iPhone finit plus tôt (02/11), et des droits vus côté play ne
   * doivent pas servir à une requête iPhone.
   */
  const premiumCache = new Map()
  /** Empreintes (hashInstallId) des installations qui gardent Gold hors période de lancement (GOLD_INSTALLS). */
  const goldSet = new Set(goldInstalls)
  /** Analyses Gold du jour (UTC) sur cette instance : borne le coût d'une journée ; le cumul du mois, lui, est durable. */
  const goldDay = { day: '', count: 0 }

  const cacheKey = (installId, platform) => `${platform}:${installId}`

  function rememberEntitlement(installId, payload, platform = 'android') {
    const t = now()
    const expires = Date.parse(payload?.launchUntil ?? payload?.expiresAt ?? '')
    const horizon = t + PREMIUM_CACHE_MS
    const until = payload?.premium && Number.isFinite(expires) ? Math.min(expires, horizon) : horizon
    premiumCache.set(cacheKey(installId, platform), { premium: Boolean(payload?.premium), source: payload?.premium ? payload?.source ?? null : null, tier: payload?.premium ? payload?.tier ?? null : null, until })
  }

  /** Droits de cette installation : cache, sinon une relecture (bornée par billingQuota) auprès de Google Play. */
  async function entitlementOf(installId, purchaseToken, platform = 'android') {
    const cached = premiumCache.get(cacheKey(installId, platform))
    const fallback = { premium: Boolean(cached?.premium), source: cached?.source ?? null, tier: cached?.tier ?? null }
    if (cached && cached.until > now()) return fallback
    if (!billing) return { premium: false, source: null, tier: null }
    const slot = billingQuota ? billingQuota.take(installId) : { ok: true }
    if (!slot.ok) return fallback
    try {
      const result = await billing.verify(purchaseToken ? { purchaseToken } : {}, installId, { platform })
      rememberEntitlement(installId, result.payload, platform)
      const premium = Boolean(result.payload?.premium)
      return { premium, source: premium ? result.payload?.source ?? null : null, tier: premium ? result.payload?.tier ?? null : null }
    } catch (err) {
      log({ event: 'premium_lookup_failed', status: err?.status ?? null })
      return fallback
    }
  }

  /**
   * Niveau de l'analyse : Gold pendant la période de lancement (toute installation play premium par `launch`), pour un
   * abonnement au produit Gold (`halcya_gold`, niveau relu chez Google) et pour les installations de GOLD_INSTALLS ;
   * Silver pour l'abonnement historique ; sinon gratuit. Silver et gratuit gardent Flash-Lite.
   */
  function tierOf(installId, entitlement) {
    if (!entitlement.premium) return goldSet.has(hashInstallId(installId)) ? 'gold' : 'free'
    if (entitlement.source === 'launch' || entitlement.tier === 'gold' || goldSet.has(hashInstallId(installId))) return 'gold'
    return 'silver'
  }

  /** Gold sert le dernier Flash seulement sous les plafonds : coût du mois (15 €) et analyses Gold du jour. */
  function goldSlot() {
    if (!goldVertex) return { ok: false, why: 'off' }
    if (costs && !costs.goldAllowed()) return { ok: false, why: 'month_budget' }
    const day = dayKey(now())
    if (goldDay.day !== day) Object.assign(goldDay, { day, count: 0 })
    if (goldDay.count >= goldDailyCap) return { ok: false, why: 'day_cap' }
    goldDay.count += 1
    return { ok: true }
  }

  /** Note les jetons de chaque appel facturé (jamais le contenu) et ajoute leur coût au cumul du mois. */
  async function account(spent, tier) {
    let eur = 0
    for (const { model, usageMetadata, estimated } of spent ?? []) {
      const usage = readUsage(usageMetadata)
      let cost = null
      if (costs) {
        try {
          cost = await costs.add(model, usage)
        } catch (err) {
          log({ event: 'costs_store_failed', op: 'add', status: err?.status ?? null })
        }
      }
      if (cost !== null) eur += cost
      log({ event: 'usage', model, tier, ...usage, ...(estimated === true ? { estimated: true } : {}), ...(cost !== null ? { eur: Number(cost.toFixed(5)) } : {}) })
    }
    return eur
  }

  async function generate(request, tier) {
    const args = { systemInstruction: request.systemInstruction, parts: request.parts, schema: request.schema ?? RESPONSE_SCHEMA, ...(request.temperature !== undefined ? { temperature: request.temperature } : {}) }
    if (tier === 'gold' && !request.liteOnly) {
      const slot = goldSlot()
      if (slot.ok) {
        try {
          const out = await goldVertex.generateJson(args)
          const eur = await account(out.spent, tier)
          return { ...out, eur, served: 'gold' }
        } catch (err) {
          // Délai dépassé, modèle indisponible ou plafond chez Google : Flash-Lite prend le relais
          await account(err?.spent, tier)
          if (err?.name === 'TimeoutError') {
            await account([{ model: err?.model || 'gold-timeout', usageMetadata: TIMEOUT_USAGE_METADATA, estimated: true }], tier)
          }
          log({ event: 'gold_fallback', status: err?.status ?? null, reason: err?.name === 'TimeoutError' ? 'timeout' : 'error', message: String(err?.message ?? err).slice(0, 200) })
        }
      } else {
        log({ event: 'gold_fallback', reason: slot.why })
      }
    }
    try {
      const out = await vertex.generateJson(args)
      const eur = await account(out.spent, tier)
      return { ...out, eur, served: 'lite' }
    } catch (err) {
      await account(err?.spent, tier)
      throw err
    }
  }

  const purchaseTokenHeader = (req) => {
    const raw = String(req.headers['x-purchase-token'] ?? '')
    return isTokenShape(raw) ? raw : null
  }
  const reportedCredits = (req) => parseClientState(req.headers['x-credits'])

  // Registre durable des crédits (Firestore) : une panne ne bloque jamais l'analyse, on continue en mémoire
  async function hydrateCredits(installId) {
    try {
      await credits.hydrate?.(installId)
    } catch (err) {
      log({ event: 'credits_store_failed', op: 'get', status: err?.status ?? null })
    }
  }
  async function persistCredits(installId) {
    try {
      await credits.persist?.(installId)
    } catch (err) {
      log({ event: 'credits_store_failed', op: 'set', status: err?.status ?? null })
    }
  }

  function send(res, status, payload, origin) {
    const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    if (origin && origins.has(origin)) {
      headers['Access-Control-Allow-Origin'] = origin
      headers.Vary = 'Origin'
    }
    res.writeHead(status, headers)
    res.end(JSON.stringify(payload))
  }

  return async function handle(req, res) {
    const origin = req.headers.origin
    const path = new URL(req.url, 'http://relay').pathname

    if (req.method === 'OPTIONS') {
      const headers = { 'Access-Control-Max-Age': '600', Vary: 'Origin' }
      if (origin && origins.has(origin)) {
        headers['Access-Control-Allow-Origin'] = origin
        headers['Access-Control-Allow-Methods'] = 'POST, GET'
        headers['Access-Control-Allow-Headers'] = 'Content-Type, X-Install-Id, X-Credits, X-Purchase-Token, X-Integrity-Token, X-Integrity-Status, X-Test-Device, X-Test-Env, X-Platform, X-AppAttest-Key, X-AppAttest-Assertion, X-AppAttest-Time'
      }
      res.writeHead(204, headers)
      res.end()
      return
    }

    if (req.method === 'GET' && path === '/health') {
      send(res, 200, { ok: true }, origin)
      return
    }

    if (appAttest && (path === '/v1/attest/challenge' || path === '/v1/attest/register')) {
      if (req.method !== 'POST') {
        send(res, 405, { error: 'method', message: 'POST attendu.' }, origin)
        return
      }
      try {
        const installId = String(req.headers['x-install-id'] ?? '')
        if (!INSTALL_ID.test(installId)) throw new HttpError(400, 'install_id', 'Identifiant d\'installation manquant.')
        // Le défi n'a pas de corps ; l'enregistrement porte keyId, attestation et challenge
        const body = path === '/v1/attest/register' ? await readJson(req, SMALL_BODY_BYTES) : null
        const slot = billingQuota ? billingQuota.take(installId) : { ok: true }
        if (!slot.ok) {
          send(res, 429, { error: 'quota', scope: slot.scope, message: QUOTA_MESSAGES.minute, resetAt: slot.resetAt }, origin)
          return
        }
        const result = body === null ? appAttest.challenge(installId) : await appAttest.register(installId, body)
        send(res, result.status, result.payload, origin)
      } catch (err) {
        if (!(err instanceof HttpError)) throw err
        send(res, err.status, { error: err.code, message: err.message }, origin)
      }
      return
    }

    if (billing && (path === '/v1/subscription/verify' || path === '/pubsub/rtdn' || path === '/appstore/notifications')) {
      if (req.method !== 'POST') {
        send(res, 405, { error: 'method', message: 'POST attendu.' }, origin)
        return
      }
      try {
        let result
        if (path === '/pubsub/rtdn') {
          result = await billing.rtdn(await readJson(req, SMALL_BODY_BYTES), req.headers.authorization)
        } else if (path === '/appstore/notifications') {
          result = await billing.appStoreNotification(await readJson(req, NOTIFICATION_BODY_BYTES))
        } else {
          const installId = String(req.headers['x-install-id'] ?? '')
          if (!INSTALL_ID.test(installId)) throw new HttpError(400, 'install_id', 'Identifiant d\'installation manquant.')
          const body = await readJson(req, SMALL_BODY_BYTES)
          const slot = billingQuota ? billingQuota.take(installId) : { ok: true }
          if (!slot.ok) {
            send(res, 429, { error: 'quota', scope: slot.scope, message: QUOTA_MESSAGES.minute, resetAt: slot.resetAt }, origin)
            return
          }
          const platform = isIosRequest(req.headers) ? 'ios' : 'android'
          result = await billing.verify(body, installId, { platform })
          if (result.status === 200) rememberEntitlement(installId, result.payload, platform)
        }
        if (result.status === 204) {
          res.writeHead(204, { 'Cache-Control': 'no-store' })
          res.end()
        } else {
          send(res, result.status, result.payload, origin)
        }
      } catch (err) {
        if (err instanceof HttpError) {
          log({ event: 'rejected', route: path, code: err.code, status: err.status })
          send(res, err.status, { error: err.code, message: err.message }, origin)
          return
        }
        log({ event: 'error', route: path, status: err?.status ?? null, message: String(err?.message ?? err).slice(0, 300) })
        send(res, 502, { error: 'upstream', message: 'Google Play ne répond pas. Réessayez dans un instant.' }, origin)
      }
      return
    }

    if (credits && path === '/v1/credits') {
      if (req.method !== 'GET') {
        send(res, 405, { error: 'method', message: 'GET attendu.' }, origin)
        return
      }
      const installId = String(req.headers['x-install-id'] ?? '')
      if (!INSTALL_ID.test(installId)) {
        send(res, 400, { error: 'install_id', message: 'Identifiant d\'installation manquant.' }, origin)
        return
      }
      const entitlement = await entitlementOf(installId, purchaseTokenHeader(req), isIosRequest(req.headers) ? 'ios' : 'android')
      const { premium } = entitlement
      await hydrateCredits(installId)
      send(res, 200, { credits: credits.peek(installId, { premium, tier: tierOf(installId, entitlement), reported: reportedCredits(req) }) }, origin)
      return
    }

    if (feedback?.digestAuth && path === '/v1/feedback/digest') {
      if (req.method !== 'GET') {
        send(res, 405, { error: 'method', message: 'GET attendu.' }, origin)
        return
      }
      if (!(await feedback.digestAuth(req.headers.authorization))) {
        send(res, 401, { error: 'unauthenticated', message: 'Résumé réservé à la CI.' }, origin)
        return
      }
      const asked = Number(new URL(req.url, 'http://relay').searchParams.get('days'))
      const days = Number.isInteger(asked) && asked >= 1 ? Math.min(asked, DIGEST_MAX_DAYS) : 7
      const until = new Date(now()).toISOString()
      const since = new Date(now() - days * 86_400_000).toISOString()
      try {
        const items = await feedback.store.list({ since })
        log({ event: 'feedback_digest', days, total: items.length, status: 200 })
        send(res, 200, { days, ...digestFeedback(items, { since, until }) }, origin)
      } catch (err) {
        log({ event: 'feedback_store_failed', op: 'list', status: err?.status ?? null })
        send(res, 503, { error: 'store', status: err?.status ?? null }, origin)
      }
      return
    }

    if (feedback && path === '/v1/feedback') {
      if (req.method !== 'POST') {
        send(res, 405, { error: 'method', message: 'POST attendu.' }, origin)
        return
      }
      try {
        const installId = String(req.headers['x-install-id'] ?? '')
        if (!INSTALL_ID.test(installId)) throw new HttpError(400, 'install_id', 'Identifiant d\'installation manquant.')
        // Texte (2 000 caractères) et quelques champs : 16 Ko suffisent largement, même en UTF-8 accentué
        const raw = await readBody(req, 16 * 1024)
        let body
        try {
          body = JSON.parse(raw.toString('utf8'))
        } catch {
          throw new HttpError(400, 'bad_json', 'JSON attendu.')
        }
        const platform = isIosRequest(req.headers) ? 'ios' : 'android'
        const entry = parseFeedback(body, { now: now(), platform })
        if (integrity) {
          const attest = { keyId: req.headers['x-appattest-key'], assertion: req.headers['x-appattest-assertion'], time: req.headers['x-appattest-time'] }
          const check = await integrity.check(installId, req.headers['x-integrity-token'], { clientStatus: req.headers['x-integrity-status'], platform: req.headers['x-platform'], attest, body: raw, testnet: fromTestLabNetwork(req) })
          if (!check.ok) throw new HttpError(403, 'integrity', platform === 'ios' ? INTEGRITY_MESSAGE_IOS : INTEGRITY_MESSAGE)
        }
        const slot = feedback.quota.take(installId)
        if (!slot.ok) {
          send(res, 429, { error: 'quota', scope: slot.scope, message: FEEDBACK_QUOTA_MESSAGE, resetAt: slot.resetAt }, origin)
          return
        }
        try {
          await feedback.store.add(entry)
        } catch (err) {
          feedback.quota.refund(installId)
          log({ event: 'feedback_store_failed', status: err?.status ?? null })
          send(res, 503, { error: 'store', message: FEEDBACK_STORE_MESSAGE }, origin)
          return
        }
        // Journal : ni le texte, ni l'identifiant d'installation
        log({ event: 'feedback', variant: entry.variant, platform, chars: entry.text.length, status: 200 })
        send(res, 200, { ok: true }, origin)
      } catch (err) {
        if (!(err instanceof HttpError)) throw err
        log({ event: 'rejected', route: path, code: err.code, status: err.status })
        send(res, err.status, { error: err.code, message: err.message }, origin)
      }
      return
    }

    if (benchAuth && path === '/v1/bench/analyze') {
      if (req.method !== 'POST') {
        send(res, 405, { error: 'method', message: 'POST attendu.' }, origin)
        return
      }
      const started = now()
      let slotId = null
      try {
        if (!(await benchAuth(req.headers.authorization))) throw new HttpError(401, 'unauthenticated', 'Banc réservé à la CI.')
        const body = await readJson(req, MAX_BODY_BYTES)
        const tier = body?.tier
        if (tier !== 'gold' && tier !== 'silver') throw new HttpError(400, 'bad_tier', 'Niveau attendu : silver ou gold.')
        const dish = typeof body?.dish === 'string' ? body.dish : ''
        if (!/^[A-Za-z0-9_-]{1,40}$/.test(dish)) throw new HttpError(400, 'bad_dish', 'Identifiant de plat attendu.')
        const request = buildRequest(body, ingredientNames)
        if (costs) {
          try {
            await costs.hydrate()
          } catch (err) {
            log({ event: 'costs_store_failed', op: 'get', status: err?.status ?? null })
          }
          if (costs.stopped()) {
            send(res, 429, { error: 'quota', scope: 'global', reason: 'month_budget' }, origin)
            return
          }
        }
        // Un « identifiant d'installation » par plat : le banc compte dans les plafonds global et par minute
        const slot = quota.take(`bench-${dish}`)
        if (!slot.ok) {
          send(res, 429, { error: 'quota', scope: slot.scope, resetAt: slot.resetAt }, origin)
          return
        }
        slotId = `bench-${dish}`
        const { parsed, model, location, eur, served } = await generate(request, tier)
        log({ event: 'bench', kind: request.kind, model, location, tier, served, eur: Number(eur.toFixed(5)), status: 200, ms: now() - started })
        send(res, 200, { parsed, model, served, eur: Number(eur.toFixed(5)), ms: now() - started }, origin)
      } catch (err) {
        if (err instanceof HttpError) {
          send(res, err.status, { error: err.code, message: err.message }, origin)
          return
        }
        if (slotId && !err?.billed) quota.refund(slotId)
        log({ event: 'error', route: path, status: err?.status ?? null, message: String(err?.message ?? err).slice(0, 300) })
        send(res, err?.status === 429 ? 503 : 502, { error: 'upstream', status: err?.status ?? null }, origin)
      }
      return
    }

    if (path === '/v1/pilou/style') {
      if (!pilou?.enabled) {
        send(res, 503, { error: 'disabled', message: PILOU_DISABLED_MESSAGE }, origin)
        return
      }
      if (req.method !== 'POST') {
        send(res, 405, { error: 'method', message: 'POST attendu.' }, origin)
        return
      }
      const started = now()
      let capKey = null
      let reserved = false
      try {
        const installId = String(req.headers['x-install-id'] ?? '')
        if (!INSTALL_ID.test(installId)) throw new HttpError(400, 'install_id', 'Identifiant d\'installation manquant.')
        // Corps brut gardé : l'assertion App Attest de l'iPhone signe ces octets exacts ; il n'est jamais journalisé
        const raw = await readBody(req, PILOU_MAX_BODY_BYTES)
        let body
        try {
          body = JSON.parse(raw.toString('utf8'))
        } catch {
          throw new HttpError(400, 'bad_json', 'JSON attendu.')
        }
        const request = buildPilouRequest(body)
        body = null
        if (integrity) {
          const attest = { keyId: req.headers['x-appattest-key'], assertion: req.headers['x-appattest-assertion'], time: req.headers['x-appattest-time'] }
          const check = await integrity.check(installId, req.headers['x-integrity-token'], { clientStatus: req.headers['x-integrity-status'], platform: req.headers['x-platform'], attest, body: raw, testnet: fromTestLabNetwork(req) })
          if (!check.ok) throw new HttpError(403, 'integrity', String(check.status).startsWith('attest_') ? INTEGRITY_MESSAGE_IOS : INTEGRITY_MESSAGE)
        }
        if (costs) {
          try {
            await costs.hydrate()
          } catch (err) {
            log({ event: 'costs_store_failed', op: 'get', status: err?.status ?? null })
          }
          if (costs.stopped()) {
            send(res, 429, { error: 'quota', scope: 'global', message: QUOTA_MESSAGES.global }, origin)
            return
          }
        }
        capKey = hashInstallId(installId)
        const month = pilou.cap.take(capKey)
        if (!month.ok) {
          capKey = null
          log({ event: 'quota', route: 'pilou', scope: 'month' })
          send(res, 429, { error: 'quota', scope: 'month', message: PILOU_CAP_MESSAGE, resetAt: month.resetAt }, origin)
          return
        }
        // Plafonds globaux du jour et par minute, partagés avec les repas (ils protègent le budget)
        const slot = quota.take(`pilou-${capKey}`)
        if (!slot.ok) {
          pilou.cap.refund(capKey)
          capKey = null
          send(res, 429, { error: 'quota', scope: slot.scope, message: QUOTA_MESSAGES[slot.scope] ?? QUOTA_MESSAGES.global, resetAt: slot.resetAt }, origin)
          return
        }
        reserved = true
        const generated = await generate(request, 'free')
        // La photo n'est plus référencée : effacée de la mémoire dès la réponse du modèle
        request.parts = null
        const style = normalizePilouStyle(generated.parsed)
        log({ event: 'pilou_style', model: generated.model, location: generated.location, eur: Number(generated.eur.toFixed(5)), unsure: style.incertains.length, status: 200, ms: now() - started })
        // `parsed` comme les autres analyses (client commun de l'app) ; `month` et non `quota`, qui est celui des repas
        send(res, 200, { parsed: style, month: { remaining: month.remaining, resetAt: month.resetAt } }, origin)
      } catch (err) {
        if (err instanceof HttpError) {
          log({ event: 'rejected', route: path, code: err.code, status: err.status })
          send(res, err.status, { error: err.code, message: err.message }, origin)
          return
        }
        // Échec côté Vertex : l'analyse n'est rendue que si elle n'a rien coûté
        if (capKey && !err?.billed) pilou.cap.refund(capKey)
        if (reserved && !err?.billed) quota.refund(`pilou-${capKey}`)
        log({ event: 'error', route: path, status: err?.status ?? null, ms: now() - started, message: String(err?.message ?? err).slice(0, 300) })
        send(res, err?.status === 429 ? 503 : 502, { error: 'upstream', message: PILOU_FAILED_MESSAGE }, origin)
      }
      return
    }

    if (path !== '/v1/meal/analyze' && path !== '/v1/stool/analyze') {
      send(res, 404, { error: 'not_found', message: 'Adresse inconnue.' }, origin)
      return
    }
    if (req.method !== 'POST') {
      send(res, 405, { error: 'method', message: 'POST attendu.' }, origin)
      return
    }

    const started = now()
    let kind = null
    let installId = null
    let reserved = false
    let credit = null
    let premium = false
    let tier = 'free'
    try {
      installId = String(req.headers['x-install-id'] ?? '')
      if (!INSTALL_ID.test(installId)) throw new HttpError(400, 'install_id', 'Identifiant d\'installation manquant.')
      // Appareil de test de Google (Firebase Test Lab : robots du rapport de pré-lancement de la Play Console), signalé
      // par l'app (INSTALLS-21). Seulement pour les bilans : il ne change aucun droit, le falsifier n'apporte rien
      const testDevice = req.headers['x-test-device'] === '1'
      // Comment l'app a lu le réglage de Test Lab (INSTALLS-21b) : valeur bornée, pour comprendre pourquoi aucun robot
      // n'était repéré ; journalisée avec le premier crédit seulement
      const testEnv = testEnvValue(req.headers['x-test-env'])
      // Requête venue du réseau de test de Google (blocs publiés de Firebase Test Lab, INSTALLS-21c-1) : un booléen
      // pour les bilans, calculé en mémoire ; l'adresse n'est jamais écrite. Il ne change aucun droit
      const testnet = fromTestLabNetwork(req)

      // Corps brut gardé : l'assertion App Attest de l'iPhone signe ces octets exacts (I6-RELAIS-5d-2)
      const raw = await readBody(req, MAX_BODY_BYTES)
      let body
      try {
        body = JSON.parse(raw.toString('utf8'))
      } catch {
        throw new HttpError(400, 'bad_json', 'JSON attendu.')
      }
      const request = path === '/v1/stool/analyze' ? buildStoolRequest(body) : buildRequest(body, ingredientNames)
      kind = request.kind

      if (integrity) {
        const attest = { keyId: req.headers['x-appattest-key'], assertion: req.headers['x-appattest-assertion'], time: req.headers['x-appattest-time'] }
        const check = await integrity.check(installId, req.headers['x-integrity-token'], { clientStatus: req.headers['x-integrity-status'], testDevice, testnet, platform: req.headers['x-platform'], attest, body: raw })
        if (!check.ok) throw new HttpError(403, 'integrity', String(check.status).startsWith('attest_') ? INTEGRITY_MESSAGE_IOS : INTEGRITY_MESSAGE)
      }

      // Budget Vertex du mois épuisé (19 € par défaut, sur 20 €) : plus d'analyse jusqu'au mois suivant
      if (costs) {
        try {
          await costs.hydrate()
        } catch (err) {
          log({ event: 'costs_store_failed', op: 'get', status: err?.status ?? null })
        }
        if (costs.stopped()) {
          log({ event: 'quota', scope: 'global', reason: 'month_budget' })
          send(res, 429, { error: 'quota', scope: 'global', message: QUOTA_MESSAGES.global }, origin)
          return
        }
      }

      const slot = quota.take(installId)
      if (!slot.ok) {
        log({ event: 'quota', scope: slot.scope, install: hashInstallId(installId) })
        send(res, 429, { error: 'quota', scope: slot.scope, message: QUOTA_MESSAGES[slot.scope], resetAt: slot.resetAt }, origin)
        return
      }
      reserved = true

      if (credits) {
        const entitlement = await entitlementOf(installId, purchaseTokenHeader(req), isIosRequest(req.headers) ? 'ios' : 'android')
        premium = entitlement.premium
        tier = tierOf(installId, entitlement)
        await hydrateCredits(installId)
        credit = credits.take(installId, { premium, tier, reported: reportedCredits(req) })
        if (credit.ok) await persistCredits(installId)
        if (!credit.ok) {
          quota.refund(installId)
          reserved = false
          const { ok: _ok, scope, ...state } = credit
          log({ event: 'quota', scope, install: hashInstallId(installId) })
          send(res, 429, { error: 'quota', scope, message: QUOTA_MESSAGES[scope], resetAt: credit.resetAt, credits: state }, origin)
          return
        }
      }

      let generated
      try {
        generated = await generate(testnet || testDevice ? { ...request, liteOnly: true } : request, tier)
      } catch (err) {
        // Selles : réponse vide ou illisible (filtre de sécurité de Vertex, photo ambiguë) → « photo difficile à lire »,
        // sans consommer de crédit ; le quota du jour reste pris si l'appel a coûté (il protège le budget)
        if (kind !== 'stool' || err?.status !== 502) throw err
        if (!err?.billed) quota.refund(installId)
        if (credit?.ok) {
          credits.refund(installId, { premium })
          await persistCredits(installId)
        }
        log({ event: 'analyze', kind, status: 200, unreadable: true, ms: now() - started, install: hashInstallId(installId) })
        const payload = { parsed: { ...UNREADABLE_STOOL }, unreadable: true }
        if (credit) payload.credits = credits.peek(installId, { premium, tier, reported: null })
        send(res, 200, payload, origin)
        return
      }
      const { model, location, eur, served } = generated
      const parsed = kind === 'stool' ? normalizeStool(generated.parsed) : generated.parsed
      log({ event: 'analyze', kind, model, location, tier, served, eur: Number(eur.toFixed(5)), status: 200, ms: now() - started, install: hashInstallId(installId), ...(installId.startsWith('ci-smoke-') ? { ci: true } : {}) })
      // Nouvelle installation qui prend son premier crédit (CREDITS-INSTALLS) : compté par jour, sans identifiant ;
      // l'analyse de test du workflow (« ci-smoke-<run> », une installation neuve à chaque fois) n'est pas comptée
      if (credit?.firstUse && !installId.startsWith('ci-smoke-')) log({ event: 'first_credit', plan: credit.plan, ...(testDevice ? { testlab: true } : {}), testnet, testenv: testEnv })
      const payload = { parsed, model, quota: { remaining: slot.remaining, resetAt: slot.resetAt } }
      // Repas sans résultat (« pas un repas », aucun aliment reconnu) : l'analyse n'est pas décomptée, comme une photo
      // de selles illisible ; le quota du jour reste pris, il protège le budget (POLISH-SIM-19)
      if (credit?.ok && kind !== 'stool' && !mealHasItems(parsed)) {
        credits.refund(installId, { premium })
        await persistCredits(installId)
        payload.credits = credits.peek(installId, { premium, tier, reported: null })
      } else if (credit) {
        const { ok: _ok, firstUse: _first, ...state } = credit
        payload.credits = state
      }
      send(res, 200, payload, origin)
    } catch (err) {
      if (err instanceof HttpError) {
        log({ event: 'rejected', kind, code: err.code, status: err.status })
        send(res, err.status, { error: err.code, message: err.message }, origin)
        return
      }
      // Échec côté Vertex : l'appel n'est rendu au quota que s'il n'a rien coûté
      if (reserved && !err?.billed) {
        quota.refund(installId)
        if (credit?.ok) {
          credits.refund(installId, { premium })
          await persistCredits(installId)
        }
      }
      log({ event: 'error', kind, status: err?.status ?? null, ms: now() - started, message: String(err?.message ?? err).slice(0, 300) })
      const status = err?.status === 429 ? 503 : 502
      send(res, status, { error: 'upstream', message: "L'analyse IA n'a pas abouti. Réessayez dans un instant." }, origin)
    }
  }
}

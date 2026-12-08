#!/usr/bin/env node
/**
 * Navigateur des simulations de personas (décision C du 07/11, PERSONAS-1).
 * Lance l'app (Vite, variante play par défaut) dans un téléphone simulé (≈ Galaxy A56, Chromium), avec les données de
 * démo que la persona aurait (personaData.mjs), puis attend des gestes sur un petit serveur local. Chaque geste
 * renvoie une capture de l'écran : l'agent qui simule la persona ne voit que ces captures, jamais le code.
 *
 *   node scripts/persona/persona-browse.mjs --day=14 --equipment=watch --port=7801 --out=/tmp/sim-1 [--dark] [--sideload]
 *     [--goals=care,stress]   objectifs de la persona (jour > 1 ; au jour 1 l'agent les choisit lui-même) :
 *                             gut, cycle, stress, sport, care, all (POLISH-SIM-7). Sans --legacy, l'accueil de la
 *                             refonte est écrit : bien-être, plus confort digestif pour gut, all ou cycle (PERSONAS-OUTIL-1)
 *     [--legacy]              mise à jour depuis la version des testeurs d'avant la refonte (jour > 1) : accueil
 *                             d'alors (objectifs de --goals, ex. sport,cycle, sans version d'objectifs), Nouveautés
 *                             vues jusqu'au 14/11, un essai d'Agir en cours ; aucune habitude
 *     [--notes=few]           profil de saisie : full (défaut) ou few (persona pressée, presque rien de noté)
 *     [--face=off]            persona qui n'a jamais activé la lecture du visage : aucune lecture (POLISH-SIM-65) ;
 *                             à tirer pour une part des personas « téléphone seul » (défaut : on)
 *     [--source=Zepp]         app qui écrit dans Health Connect, selon le téléphone ou la montre tirés (Pixel : « Google Fit » ;
 *                             Amazfit : Zepp ; Xiaomi : Mi Fitness) ; défaut selon --equipment (Samsung Health, Fitbit…)
 *     [--store=appstore]      configuration iPhone : build de l'App Store, mesures venues de Santé (« iPhone »,
 *                             « Apple Watch », jamais Samsung Health ; PERSONAS-OUTIL-3). L'écran garde l'apparence web ;
 *                             l'app se croit sur iOS (« Santé », PERSONAS-OUTIL-6), sans plugins natifs
 *     [--platform=web]        avec --store=appstore : plateforme web comme avant le 29/11
 *     [--health=none]         téléphone sans Health Connect (ni Santé) : aucune mesure importée, à tout jour (seule la
 *                             montre Huawei en direct reste). Par défaut, l'accueil du jour 1 trouve Health Connect
 *                             (ou Santé) et demande l'accès ; « Ce que Halcya a trouvé » montre alors les 30 jours de
 *                             mesures injectés (PERSONAS-OUTIL-9, POLISH-SIM-217)
 *
 * Gestes (GET, réponse JSON { shot, url } ; la capture est un PNG à lire) :
 *   /start                     capture de l'écran actuel
 *   /tap?text=Journal          toucher l'élément dont le texte visible ou le nom accessible est « Journal »
 *                              (&n=2 : la 2e occurrence) ; /tap?x=200&y=640 : toucher un point de l'écran
 *   /type?text=pâtes           écrire dans le champ qui a le focus (&label=… : le champ nommé ainsi)
 *   /scroll?dy=600             faire défiler (négatif : remonter)
 *   /back                      bouton retour d'Android
 *   /full                      capture de toute la page (défilement compris)
 *   /quit                      arrêter
 * Aucun appel réseau réel : relais Halcya, météo et GitHub sont simulés ou coupés ; analyse de repas factice.
 */
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { execSync } from 'node:child_process'
import { generateDemoEntries } from '../visual/demoData.mjs'
import { gotoRoute } from '../visual/navigate.mjs'
import { personaEntries, latestSeenFor, legacyLastSeen, legacyOnboarding, legacyTrial, freshOnboarding, fakeHealthStore } from './personaData.mjs'
import { buildIndex, fakeMealFromDescription, DEFAULT_MEAL } from './fakeMeal.mjs'

const APP_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [k, v] = a.replace(/^--/, '').split('=')
  return [k, v ?? true]
}))
const day = Number(args.day || 14)
const equipment = String(args.equipment || 'phone')
const legacy = Boolean(args.legacy)
const goals = args.goals ? String(args.goals).split(',').filter(Boolean) : []
const notes = String(args.notes || 'full')
const port = Number(args.port || 7801)
const vitePort = port + 100
const outDir = resolve(String(args.out || join(APP_DIR, '.persona')))
mkdirSync(outDir, { recursive: true })

async function loadPlaywright() {
  try { return await import('playwright') } catch {
    return createRequire(join(execSync('npm root -g').toString().trim(), 'noop.js'))('playwright')
  }
}

const vite = spawn(join(APP_DIR, 'node_modules/.bin/vite'), ['--port', String(vitePort), '--strictPort', '--host', '127.0.0.1'], {
  cwd: APP_DIR, stdio: ['ignore', 'ignore', 'pipe'],
  // iPhone : --store=appstore joue la build iPhone (variante appstore, textes de l'App Store)
  env: { ...process.env, BROWSER: 'none', ...(args.store === 'appstore' ? { VITE_DISTRIBUTION: 'appstore', VITE_STORE: 'appstore' } : args.sideload ? {} : { VITE_DISTRIBUTION: 'play' }) },
})
process.on('exit', () => vite.kill('SIGTERM'))
const base = `http://127.0.0.1:${vitePort}`
for (let i = 0; i < 100; i++) {
  try { if ((await fetch(base)).ok) break } catch { /* pas prêt */ }
  await new Promise((r) => setTimeout(r, 300))
}

const { chromium } = await loadPlaywright()
// Les champs date et heure natifs suivent la langue du système, pas celle du contexte : téléphone en français.
const browser = await chromium.launch({ env: { ...process.env, LANG: 'fr_FR.UTF-8', LANGUAGE: 'fr' } })
const context = await browser.newContext({
  // iPhone : l'iPhone 12 du propriétaire (390 × 844 points) avec --store=appstore
  viewport: args.store === 'appstore' ? { width: 390, height: 844 } : { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true,
  locale: 'fr-FR', timezoneId: 'Europe/Paris', colorScheme: args.dark ? 'dark' : 'light',
})
const json = (route, body) => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) })
await context.route('https://api.github.com/**', (r) => r.abort())
await context.route('https://*.open-meteo.com/**', (r) => r.abort())
// Une seule fin de période pour toute la session, comme le vrai relais (launch-period.json) : recalculée à chaque appel,
// elle reculait de quelques secondes et l'app disait « Gold est prolongé » au 1er jour (UPG-9)
const LAUNCH_UNTIL = new Date(Date.now() + 20 * 86400000).toISOString()
await context.route('**/v1/subscription/verify', (r) => json(r, { ok: true, premium: true, source: 'launch', launchUntil: LAUNCH_UNTIL }))
await context.route('**/v1/credits', (r) => json(r, { credits: { plan: 'premium', tier: 'gold', remaining: 20, daily: 20, resetAt: new Date(Date.now() + 86400000).toISOString(), state: 'x' } }))
// Analyse factice : une description écrite revient avec ses propres aliments (PERSONAS-OUTIL-2) ; une photo, le plat
// de démonstration
const mealIndex = buildIndex(Object.keys(JSON.parse(readFileSync(join(APP_DIR, 'src/data/ingredientsNutrition.json'), 'utf8'))))
await context.route('**/v1/meal/analyze', (r) => {
  let body = {}
  try { body = r.request().postDataJSON() || {} } catch { /* corps illisible : plat de démonstration */ }
  const parsed = body.kind === 'text' ? fakeMealFromDescription(body.description, mealIndex) : DEFAULT_MEAL
  return json(r, { parsed, quota: { remaining: 19, resetAt: new Date(Date.now() + 6 * 3600000).toISOString() } })
})
// Faux Play Billing (aucun achat) : comme sur le téléphone, l'app relit ses droits au démarrage auprès du relais
// (période de lancement : Gold offert). Sans lui, le navigateur restait en gratuit (constat des simulations du 08/11).
await context.addInitScript(() => {
  window.__HT_PLAY_BILLING__ = {
    getProducts: async () => ({ products: [] }), purchase: async () => ({ status: 'cancelled' }),
    queryPurchases: async () => ({ purchases: [] }), addListener: async () => ({ remove() {} }),
  }
})
// iPhone : l'app se croit sur iOS (plateforme personnalisée de Capacitor), comme sur le vrai téléphone : « Santé » au
// lieu de « Health Connect », chemins propres à l'iPhone (PERSONAS-OUTIL-6). Les plugins natifs restent absents
// (Santé « pas sur ce téléphone », pas de lecture du visage) ; --platform=web garde l'ancien comportement
const iosPlatform = args.store === 'appstore' && args.platform !== 'web'
if (iosPlatform) await context.addInitScript(() => { window.CapacitorCustomPlatform = { name: 'ios', plugins: {} } })
// Erreurs JS de l'app dans la sortie de l'outil (l'agent ne les voit pas ; la routine les relit)
context.on('page', (pg) => pg.on('pageerror', (e) => console.log('Erreur JS :', String(e).slice(0, 300))))
// --dark : le thème de l'app est un réglage (clair par défaut), pas le schéma du téléphone (POLISH-SIM-81b)
if (args.dark) await context.addInitScript(() => { localStorage.setItem('healthtrack_theme', 'dark') })
const changeIds = readdirSync(join(APP_DIR, 'src/data/changelog')).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, '')).sort()
const store = args.store === 'appstore' ? 'appstore' : args.sideload ? 'sideload' : 'play'
const changeNotes = changeIds.map((id) => {
  const { variants } = JSON.parse(readFileSync(join(APP_DIR, 'src/data/changelog', `${id}.json`), 'utf8'))
  return { id, variants }
})
const latestId = legacy ? legacyLastSeen(changeIds) : latestSeenFor(changeNotes, store)
// Jour 1 : premier lancement, l'onboarding s'ouvre ; sinon il a été fait le jour de l'installation.
// Au jour 1, les 30 jours importés sont déjà dans la base : sans marque, l'app y verrait quelqu'un qui a déjà des
// données (`needsOnboarding` → « existing ») et sauterait l'accueil (artefact des J1 du 08/11). On marque donc
// l'onboarding comme commencé (maxStep 1, écran 0), ce qui le rouvre au premier écran.
if (day === 1) {
  await context.addInitScript(() => {
    if (!localStorage.getItem('healthtrack_onboarding')) {
      localStorage.setItem('healthtrack_onboarding', JSON.stringify({ done: false, step: 0, maxStep: 1 }))
    }
  })
}
// Jour 1 : Health Connect (ou Santé) simulé, accès à donner au temps 2 comme sur le téléphone (PERSONAS-OUTIL-9)
const health = String(args.health || 'on')
if (fakeHealthStore({ day, health })) {
  await context.addInitScript(() => { window.__healthtrackFakeHealthConnect = true })
}
if (day > 1) {
  await context.addInitScript(({ doneAt, latestId, goals, mealConsent, onboarding }) => {
    if (!localStorage.getItem('healthtrack_onboarding')) {
      // Une persona qui note ses repas depuis des jours a déjà accepté l'analyse par l'IA (POLISH-SIM-78)
      if (mealConsent) localStorage.setItem('halcya_ai_meal_consent', '1')
      localStorage.setItem('healthtrack_onboarding', JSON.stringify(onboarding))
      // L'onboarding marque toutes les Nouveautés comme lues : pas de « 258 autres changements » (artefact du 08/11)
      localStorage.setItem('healthtrack-whats-new-last-seen', latestId)
      // Pilou rencontré pendant l'accueil (lot VIE), jour 7 déjà fêté : la persona voit l'app de tous les jours
      localStorage.setItem('halcya_companion', JSON.stringify({ name: 'Pilou', metAt: doneAt, metBy: 'onboarding', ceremony7At: doneAt, ceremony7By: 'shown' }))
      // Météo activée à l'accueil (personaData garde ses jours) : Sources la dit « activée » (POLISH-SIM-45)
      localStorage.setItem('healthtrack_weather', JSON.stringify({ enabled: true, location: { lat: 48.9, lon: 2.3, name: 'Paris' }, lastSyncAt: new Date().toISOString(), today: { date: new Date().toISOString().slice(0, 10), tempMaxC: 12, tempMinC: 5, precipMm: 0, sunshineH: 3, pressureHpa: 1016, pressureChangeHpa: null, aqi: 22, pollen: {}, pollenMax: 0 } }))
    }
  }, { doneAt: new Date(Date.now() - (day - 1) * 86400000).toISOString(), latestId, goals, mealConsent: notes === 'full',
    onboarding: (legacy ? legacyOnboarding : freshOnboarding)({ goals, doneAt: new Date(Date.now() - (day - 1) * 86400000).toISOString() }) })
}
const page = await context.newPage()
await page.goto(base, { waitUntil: 'load' })
const sourceName = args.source ? String(args.source) : undefined
const face = String(args.face || 'on')
const entries = personaEntries(generateDemoEntries(), { day, equipment, notes, goals: legacy ? goals : [...goals, ...freshOnboarding({ goals }).goals], sourceName, face, health, store: args.store === 'appstore' ? 'appstore' : 'play' })
  .concat(legacy && day > 1 ? [legacyTrial()] : [])
await page.evaluate(async (list) => {
  await new Promise((res) => { const q = indexedDB.deleteDatabase('HealthTrack'); q.onsuccess = q.onerror = q.onblocked = () => res() })
  if (list.length) await (await import('/src/storage/localHealthStorage.js')).upsertEntries(list)
}, entries)
await gotoRoute(page, base + '/')

let n = 0
async function shot(full = false) {
  await page.waitForTimeout(600)
  // Visite guidée : capture à la fin du « Exemple au jour 14 » (rideau et compteur, ≈ 1 s), jamais au milieu
  // (POLISH-SIM-20, 21 : « jour 10 » et bande claire venaient d'une capture à 600 ms)
  await page.waitForSelector('.tour-curtain', { state: 'detached', timeout: 3000 }).catch(() => {})
  // Table Ciqual (1,3 Mo) : le serveur de dev la transforme en plusieurs secondes, l'APK la lit en un éclair.
  // Capture une fois chargée, comme la verrait la personne (POLISH-SIM-59 : « Repas 1 » sans kcal)
  await page.evaluate(() => import('/src/data/nutritionTable.js').then((m) => m.loadNutritionTable())).catch(() => {})
  await page.waitForTimeout(100)
  const file = join(outDir, `${String(++n).padStart(3, '0')}.png`)
  await page.screenshot({ path: file, fullPage: full })
  return { shot: file, url: page.url().replace(base, '') }
}

async function tap(q) {
  if (q.get('x')) { await page.touchscreen.tap(Number(q.get('x')), Number(q.get('y'))); return }
  const text = q.get('text')
  const nth = Math.max(0, Number(q.get('n') || 1) - 1)
  const candidates = [
    page.getByRole('button', { name: text, exact: true }), page.getByRole('link', { name: text, exact: true }),
    page.getByRole('tab', { name: text, exact: true }), page.getByText(text, { exact: true }),
    page.getByRole('button', { name: text }), page.getByRole('link', { name: text }), page.getByText(text),
  ]
  for (const loc of candidates) {
    const visible = loc.filter({ visible: true })
    if (await visible.count() > nth) { await visible.nth(nth).click({ timeout: 4000 }); return }
  }
  throw new Error(`Rien de visible ne s'appelle « ${text} »`)
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x')
  const q = url.searchParams
  try {
    let out
    switch (url.pathname) {
      case '/start': out = await shot(); break
      case '/tap': await tap(q); out = await shot(); break
      case '/type':
        if (q.get('label')) await page.getByLabel(q.get('label')).first().fill(q.get('text'))
        else await page.keyboard.type(q.get('text'))
        out = await shot(); break
      case '/scroll': await page.mouse.wheel(0, Number(q.get('dy') || 600)); out = await shot(); break
      case '/back': await page.goBack(); out = await shot(); break
      case '/full': out = await shot(true); break
      case '/quit': res.end('{"ok":true}'); await browser.close(); process.exit(0)
      default: throw new Error('Geste inconnu')
    }
    res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(out))
  } catch (e) {
    res.statusCode = 400; res.end(JSON.stringify({ error: String(e.message || e).split('\n')[0] }))
  }
}).listen(port, '127.0.0.1', () => console.log(`Prêt : http://127.0.0.1:${port}/start (jour ${day}, ${equipment}, ${entries.length} entrées)`))

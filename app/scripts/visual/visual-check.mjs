#!/usr/bin/env node
/**
 * Vérification visuelle : lance l'app (Vite), injecte des données de démo dans
 * IndexedDB, puis capture chaque page dans un viewport mobile (≈ Galaxy A56)
 * avec Playwright/Chromium. Collecte aussi les erreurs console et JS.
 *
 * Usage :
 *   npm run visual                         # toutes les pages, données de démo
 *   npm run visual -- --empty              # état vide (premier lancement)
 *   npm run visual -- --routes=/ --weigh-in # une pesée ce matin (ligne « Poids » d'Aujourd'hui)
 *   npm run visual -- --routes=/ma-journee --onboarding=gut --gut-moment  # une gêne notée il y a 15 min (avant 18 h)
 *   npm run visual -- --routes=/ --onboarding=gut --gut-moment=pain       # … une douleur (Pilou « près de vous »)
 *   npm run visual -- --routes=/,/food     # pages choisies
 *   npm run visual -- --dark               # thème sombre de l'app (le clair est celui par défaut)
 *   npm run visual -- --light              # schéma de couleurs clair du téléphone (avec --theme=system)
 *   npm run visual -- --theme=system       # thème « Comme le téléphone »
 *   npm run visual -- --update-banner      # simule une release plus récente
 *   npm run visual -- --update-banner=progress  # … et un téléchargement en cours (plugin AppUpdate simulé)
 *   npm run visual -- --update-banner=stalled   # … téléchargement bloqué (aucun octet depuis 45 s)
 *   npm run visual -- --routes=/ --click="Noter moi-même"   # la note de bien-être manuelle (carte bien-être, POL-3)
 *   npm run visual -- --routes=/ --tz=America/New_York  # autre fuseau, pour voir l'Accueil à une autre heure
 *   npm run visual -- --routes=/ --now=14:00 --usage-days=76  # horloge du navigateur partie de 14:00 (dans le fuseau
 *                                          --tz ; une date ISO complète marche aussi) : l'Accueil de démo de jour, quelle
 *                                          que soit l'heure du run ; --usage-days : décompte de l'îlot déjà gardé, la
 *                                          croissance se voit dès la première capture (VISUAL-NOW)
 *                                          (ex. le bilan du soir du ventre, proposé à partir de 18 h)
 *   npm run visual -- --lang=en            # app en anglais (VITE_I18N_EN=1, langue choisie « English », jalon 9) :
 *                                          compte par page les mots français restants (avertissement, pas un échec)
 *   npm run visual -- --routes=/ --meet         # Pilou pas encore rencontré : la rencontre d'un utilisateur qui met à jour (lot VIE)
 *   npm run visual -- --routes=/ --ceremony     # Pilou rencontré, jour 7 pas encore fêté : la cérémonie (données de démo)
 *   npm run visual -- --whats-new          # affiche le bandeau « Nouveautés »
 *   npm run visual -- --radar              # simule un début d'infection (« Radar forme » en alerte)
 *   npm run visual -- --radar=explained    # … avec « Voyage » noté chaque jour (« Probablement lié à… »)
 *   npm run visual -- --routes=/connectors --hrv-gap  # plus de VFC depuis 4 jours (« qui envoie quoi »)
 *   npm run visual -- --play --routes=/agir --trial=8 --click="Dormir au moins"  # essai du sommeil au jour 8
 *                                          sur 14 (tirage fixe), sur les données de démo (POLISH-ESSAI-AXES) ;
 *                                          --trial-factor=alcohol --click="alcool" : facteur sans mesure ;
 *                                          --trial-factor=habit --click="Méditation" : une habitude, tenue lue dans les
 *                                          réponses oui / non de Ma journée des jours passés (REFONTE-4b-3) ;
 *                                          --trial-factor=late-screen --click="Pas d’écran" : « Pas d'écran après 22 h »,
 *                                          tenue lue dans l'écran tard du lendemain (REFONTE-6c-7) ;
 *                                          --trial-factor=sleep-screen : la même consigne, qui suit le sommeil (REFONTE-6c-9)
 *                                          --trial-factor=steps --trial=1 --routes=/ --now=08:30 : « Faire au moins 8 200
 *                                          pas », jour avec ; la carte de l'Accueil dit « … pas jusqu’ici » (POLISH-SIM-182b)
 *   npm run visual -- --routes=/recommendations/bien-etre/famille/sleep --screen-sleep  # nuits de 45 min plus courtes
 *                                          après un soir d'écran tard : l'écart et la carte « Une piste pour vos nuits »
 *   npm run visual -- --wellbeing-gap      # aucune note de bien-être de J-9 à J-4 (saisie interrompue)
 *                                          --wellbeing-gap=week : de J-9 à J-2 (Objectifs sans score de la semaine)
 *   npm run visual -- --routes=/tendances --history-days=2  # historique presque vide : seules les données des 2 derniers
 *                                          jours (aujourd'hui et hier) sont gardées (T3, captures à côté de la maquette)
 *   npm run visual -- --routes=/tendances?vue=jour --no-face --wellbeing-today  # sans caméra : la note seule en Jour
 *   npm run visual -- --routes=/agir --history-days=2 --wellbeing-today  # Agir vide, bien-être noté il y a une heure
 *                                          --wellbeing-today=low : « Bof » il y a une minute (Accueil, jour difficile)
 *   npm run visual -- --routes=/tendances --wellbeing-today=first --click=Semaine  # jour 1 : les mesures importées
 *                                          restent, rien de noté dans l'app ni lu par le visage avant cette note (POLISH-SIM-218)
 *   npm run visual -- --routes=/ma-journee --day-done --tz=Pacific/Kiritimati  # Ma journée finie : « Plus rien à
 *                                          faire » (refonte étape 3 ; un fuseau où il est tard) ; =partial : un repas
 *                                          et le bien-être notés, « Déjà noté (2) »
 *   npm run visual -- --routes=/ma-journee,/settings --habits  # trois habitudes suivies (Méditation, Lecture et une
 *                                          libre, refonte étape 4) ; avec --day-done, leurs réponses du jour aussi ;
 *                                          --habits=history : « Méditation » répondue chaque jour noté (Objectifs, 4b)
 *   npm run visual -- --empty --routes=/nutrition --first-meal  # un seul repas, noté aujourd'hui (POLISH-SIM-97)
 *   npm run visual -- --routes=/ma-journee --onboarding=gut --no-calories  # « Ne pas compter les calories » choisi
 *                                          (plus de kcal dans « Vos apports jusqu'ici », POLISH-SIM-243)
 *   npm run visual -- --routes=/ma-journee --first-meal  # … et la feuille « Votre repère du jour » (R29-REPAS-CALORIES)
 *   npm run visual -- --routes=/ma-journee --first-meal=earlier  # repas noté plus tôt : l'onglet n'ouvre pas la feuille (POLISH-SIM-215)
 *   npm run visual -- --routes=/tendances --cycle --click="Jour > Jour précédent"  # règles d'hier : ligne « Règles » (CYCLE-1b, 7a)
 *   npm run visual -- --routes=/ --calibration  # notes de bien-être d'hier seulement : calibration de départ
 *                                          en cours (BE-BIAIS-2, 1 jour sur 3, note du jour demandée)
 *   npm run visual -- --routes=/ --pistes-summary   # pistes déjà repérées : la carte lilas cite celle qui touche
 *                                          une mesure du jour (TESTEUR-1d-3) ; =short-night : nuit de 5 h 20
 *   npm run visual -- --routes=/bien-etre --face-dense --click=Jour  # aujourd'hui, une lecture du visage toutes
 *                                          les 6 min depuis 7 h (déverrouillages fréquents) : vue Jour par heure (I83)
 *   npm run visual -- --routes=/recommendations --onboarding=gut  # Objectifs avec l'objectif digestion : les deux
 *                                          cartes (REFONTE-6a) ; --history-days=2 : avant le premier score
 *   npm run visual -- --routes=/recommendations --gut-links  # bilans du soir du ventre : une piste repas → ventre
 *                                          --gut-links=lactose : gêne les jours de lait ou yaourt (piste par sous-groupe, N5)
 *                                          --gut-links=lactose-net : la même, plus marquée (lien net, REFONTE-6e-2)
 *   npm run visual -- --routes=/reintroduction --fodmap  # réintroduction guidée (7b) : 8 jours de ventre calme, choix ;
 *                                          --click="Blé" : préparation ; --fodmap=day2 : test du lait au jour 2 ;
 *                                          =question : gêne après la portion ; =result : résultat et pause ;
 *                                          --portion-reminder=on|off : rappel de la portion (7b-2, faux plugin)
 *   npm run visual -- --routes=/food --food-analysis
 *                                          --food-analysis=fodmap : lentilles, oignon, ail (FODMAP avant d'enregistrer, N4)
 *                                          # analyse photo simulée (réponse Gemini factice) sur /food
 *   npm run visual -- --routes=/ --scroll-end=.add-strip-row  # rangée horizontale défilée jusqu'au bout (GRANDE-POLICE-1)
 *   npm run visual -- --routes=/ --meal-photo-cancel  # appareil photo fermé sans photo : « Décrire le repas » (POLISH-SIM-17)
 *   npm run visual -- --routes=/repas/nouveau --meal-text       # repas décrit en texte, réponse Gemini factice
 *   npm run visual -- --routes=/repas/nouveau --meal-text=form  # formulaire de description, avant l'envoi
 *   npm run visual -- --routes=/repas/nouveau --meal-text --search=ail  # … recherche d'un aliment dans l'éditeur du repas
 *                                          --search=pesto --search-pick="Sauce pesto, préemballée" : l'ajoute (portion par défaut)
 *   npm run visual -- --play --routes=/food --food-analysis  # variante play : relais Halcya factice, accord accepté ;
 *                                                  --ai-consent=ask : s'arrête sur la divulgation avant l'envoi (6a-2)
 *   npm run visual -- --play --routes=/premium [--billing=none]  # paywall : faux plugin Play Billing (formules
 *                                                     synthétiques, essai 14 j, Gold mensuel) ; --billing=none :
 *                                                     aucune formule ; --billing=silver : Silver seul
 *   npm run visual -- --play --store=appstore --routes=/premium --subscription=launch [--ios-launch=ended]  # app
 *                                          iPhone (VITE_STORE=appstore) : le relais factice voit X-Platform: ios ;
 *                                          --ios-launch=ended : période de lancement finie sur iPhone (02/11)
 *   npm run visual -- --play --routes=/ --subscription=launch --launch-ends-in=2  # fin de Gold offert dans 2 jours :
 *                                          carte de l'Accueil (FIN-LANCEMENT-1)
 *   npm run visual -- --play --routes=/ --subscription=launch --launch-ends-in=42 --launch-extended  # le relais
 *                                          recule la fin de Gold offert : carte « Gold offert jusqu'au … » (P44-3b)
 *   npm run visual -- --play --routes=/premium,/settings --subscription=launch --launch-ends-in=never  # Gold offert
 *                                          sans date de fin (installation du propriétaire, GOLD-a3-3)
 *   npm run visual -- --play --routes=/ --launch-ended=2  # période de lancement finie il y a 2 jours (relais factice
 *                                          « free ») : carte « Le test est terminé. Merci ! » (FIN-LANCEMENT-2)
 *   npm run visual -- --play --routes=/settings --subscription=active  # état d'abonnement factice renvoyé par le
 *                                                  relais (free par défaut, launch, active, trial, paused, grace,
 *                                                  on_hold ; grace / on_hold : carte de l'Accueil, 6e) (6c)
 *   npm run visual -- --routes=/data --import          # aperçu d'une sauvegarde choisie (avant import)
 *   npm run visual -- --routes=/data --import=replace  # … puis confirmation « Remplacer mes données »
 *   npm run visual -- --routes=/connectors --devices   # « Mes appareils » : simule Huawei Health + Garmin installés
 *   npm run visual -- --devices=com.huawei.health,nodomain.freeyourgadget.gadgetbridge  # paquets choisis
 *   npm run visual -- --routes=/connectors --ble          # « Capteurs Bluetooth » : faux Bluetooth, recherche lancée
 *   npm run visual -- --routes=/connectors --ble=measure  # … puis mesure cardio en direct sur la ceinture simulée
 *   npm run visual -- --routes=/connectors --ble=receive  # … attente d'une mesure du tensiomètre simulé (1 reçue)
 *   npm run visual -- --routes=/connectors --ble=received # … mesures du tensiomètre reçues et enregistrées
 *   npm run visual -- --routes=/connectors --ble=watch --devices  # « Montre Huawei en direct » : test, la montre répond
 *   npm run visual -- --routes=/connectors --ble=watch-silent --devices  # … la montre ne répond pas (liée à Huawei Santé)
 *   npm run visual -- --routes=/connectors --ble=watch-silent --devices --setup  # … assistant « Libérer et appairer »
 *   npm run visual -- --routes=/connectors --ble=watch --connect       # … « Connexion à la montre » (avant import des paramètres)
 *   npm run visual -- --routes=/connectors --ble=watch --connect=done  # … montre appairée et authentifiée (rapport factice)
 *   npm run visual -- --routes=/connectors --ble=watch --connect=restored  # … données restaurées (sauvegarde Android) : « À reconnecter »
 *   npm run visual -- --routes=/montre --connect=done   # écran « Données de la montre » (M5) avec l'issue de chaque lecture
 *   npm run visual -- --routes=/montre --connect=background   # … dernière lecture faite app fermée (« en arrière-plan »)
 *   npm run visual -- --routes=/connectors --ble=watch --connect=stalled  # … la montre n'a pas répondu pour le sommeil
 *   npm run visual -- --routes=/connectors --ble=watch --connect=done --companion  # … « Synchro dès que la montre se reconnecte » (à activer)
 *   npm run visual -- --routes=/connectors --ble=watch --connect=done --companion=on  # … activée, montre vue il y a 5 min, relue app fermée il y a 3 min
 *   npm run visual -- --routes=/connectors --phone      # « Temps d'écran et sommeil » : faux plugin, accès accordé
 *   npm run visual -- --routes=/connectors --phone=ask  # … accès pas encore accordé (guide pas à pas)
 *   npm run visual -- --routes=/connectors --face       # « Lecture du visage » : faux plugin, service actif
 *   npm run visual -- --routes=/connectors --face=off   # … pas encore activée ; --face=stopped : arrêtée par le téléphone (Samsung) ;
 *                                                                      --face=blocked : caméra refusée en arrière-plan ;
 *                                                                      --face=nomodel : modèle valence / éveil absent ;
 *                                                                      --face-diag : Diagnostic de la carte déplié
 *   npm run visual -- --play --routes=/connectors --face   # variante play (VITE_DISTRIBUTION=play) : lecture à l'ouverture ;
 *                                                        --face=reading : bandeau « Lecture du visage » en cours (jalon 3b-2)
 *                                                        --face-unlock=off|on|paused : interrupteur « Aussi à chaque
 *                                                        déverrouillage » (aperçu faceUnlockPlay, POL-1b)
 *   npm run visual -- --routes=/connectors --face=off --disclosure=camera  # divulgation avant la caméra (jalon 3b) ;
 *                                                     --phone=ask --disclosure=usage, --disclosure=location (sans données de démo : --empty)
 *   npm run visual -- --routes=/ --click="Noter moi-même" --phrase="Crevée mais contente, apéro"  # phrase → propositions (I119)
 *   npm run visual -- --routes=/ --click="Noter moi-même" --evening-note  # « Note du soir d'un geste » (faux plugin, éteinte ; =on : allumée)
 *   npm run visual -- --routes=/ --tz=America/New_York --gut-evening  # bilan du ventre du soir : proposition du rappel (=on : choisi)
 *   (météo : jamais d'appel à Open-Meteo ; avec les données de démo, météo activée sur Paris et à jour ;
 *    --empty → carte « Météo, pression et air » à activer)
 *   npm run visual -- --empty --routes=/ --onboarding   # premier lancement : l'Accueil redirige vers /bienvenue (jalon 4)
 *   npm run visual -- --routes=/bienvenue --click="Commencer > Continuer"  # écrans suivants de l'onboarding
 *                                          (sans --onboarding, il est noté « fait » pour que les autres pages s'affichent)
 *   npm run visual -- --routes=/bienvenue --onboarding=notes   # accueil en 4 temps (refonte, étape 5b) : goal, goal-gut,
 *                                          watch, watch-yes, watch-huawei, watch-no, watch-city, auto, auto-none, auto-quiet, auto-found, notes,
 *                                          notes-gut, face (avec --face=on), premium (avec --play), tour (visite
 *                                          guidée, route /, --click="Exemple au jour 14" pour l'exemple) ; sans valeur
 *                                          avec --empty : la carte d'ouverture
 *   npm run visual -- --play --face=on --face-unlock=off --routes=/ --onboarding=unlock-later   # rappel discret de la
 *                                          lecture au déverrouillage dans la carte Bien-être (POL-PLAY-84)
 *   npm run visual -- --routes=/ --goal=energy   # Accueil réglé par l'objectif « énergie et sommeil » (I155 ; sans carte ventre, POL-4)
 *   npm run visual -- --routes=/bienvenue --click="Mon ventre > Continuer > Continuer > Health Connect > Continuer"
 *                                          # écran Health Connect (dans le navigateur : « pas disponible »)
 *   npm run visual -- --size=360x640 --dpr=3   # autre viewport (captures 1080×1920 de la fiche Play)
 *   npm run visual -- --play --size=360x780     # petit téléphone : « TEXTE QUI DÉBORDE » signale les boutons, liens
 *                                          # et onglets dont le libellé dépasse ou touche le bord (avertissement)
 *                                          # « SANS NOM ACCESSIBLE » / « CIBLE < 44 px » : bouton icône sans
 *                                          # aria-label, champ sans étiquette, cible tactile trop petite (avertissement)
 *                                          # « CLIQUABLE MUET » : élément touchable sans rôle (TalkBack ne l'annonce pas) ;
 *                                          # « SANS TITRE H1 » : page sans titre de niveau 1 (navigation par titres)
 *                                          # « CONTRASTE FAIBLE » : texte sous 4,5:1 sur son fond (3:1 en grand ; WCAG 1.4.3)
 *   npm run visual -- --play --font-scale=1.3   # grande police d'Android (Paramètres → Affichage → Taille de police) :
 *                                          # la WebView agrandit le texte d'autant ; simulé par la taille de base
 *                                          # (`html { font-size }`, quasi tout le CSS est en rem) ; à lire avec
 *                                          # « DÉBORDEMENT HORIZONTAL » et « TEXTE QUI DÉBORDE » (1.3, 1.5, 2)
 *   npm run visual -- --url=http://localhost:5173   # serveur déjà lancé
 *   npm run visual -- --out=.visual/avant  # dossier de sortie
 *   npm run visual -- --viewport --insets=24,48 # simule les barres d'état / navigation d'Android 15+
 *                                          # (variables --safe-area-inset-* injectées par Capacitor, en px)
 *   npm run visual -- --routes=/recommendations --open-details  # tous les chevrons « détails » et volets ouverts
 *   npm run visual -- --routes=/recommendations --click="Comment c’est calculé > Le modèle qui prédit votre bien-être"
 *                                          # clique un bouton (nom accessible) ou un volet <summary> avant la capture
 *                                          # (« Analyse avancée > Comment fonctionne » : plusieurs clics à la suite)
 *
 * Sortie : <out>/<page>.png (page entière), <out>/tiles/<page>-<n>.png (un écran
 * par image, à regarder en priorité) + <out>/report.json. Code de sortie 1 si une page
 * lève une erreur JS non gérée (pageerror) ou ne se charge pas.
 */
import { spawn, execSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { generateDemoEntries } from './demoData.mjs'
import { gotoRoute } from './navigate.mjs'
import { parseNow, usageDaysStorage } from './clock.mjs'
import { encodeFrame } from '../../src/devices/huawei/protocol.js'

// Même fuseau que le navigateur simulé, pour que les heures des données de démo soient cohérentes.
process.env.TZ = 'Europe/Paris'

const APP_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

// Premier repas d'une personne qui commence (--first-meal) : un petit-déjeuner, loin des besoins d'une journée.
const FIRST_MEAL_ITEMS = [
  { ingredient: 'Yaourt nature', quantity_g: 125, quantity: '125 g' },
  { ingredient: 'Banane, chair sans peau, crue', quantity_g: 120, quantity: '120 g' },
]

const DEFAULT_ROUTES = [
  ['/', 'dashboard'],
  ['/ma-journee', 'ma-journee'],
  ['/tendances', 'tendances'],
  ['/food', 'food'],
  ['/repas/nouveau', 'repas-nouveau'],
  ['/nutrition', 'nutrition'],
  ['/data', 'data'],
  ['/connectors', 'connectors'],
  ['/recommendations', 'recommendations'],
  ['/recommendations/bien-etre', 'recommendations-bien-etre'],
  ['/recommendations/bien-etre/famille/sleep', 'recommendations-famille-sommeil'],
  ['/recommendations/ventre', 'recommendations-ventre'],
  ['/settings', 'settings'],
  ['/plus', 'plus'],
  ['/montre', 'montre'],
  ['/premium', 'premium'],
  ['/bien-etre', 'bien-etre'],
  ['/reintroduction', 'reintroduction'],
  ['/agir', 'agir'],
  ['/licences', 'licences'],
  ['/bienvenue', 'bienvenue'],
]

const FAKE_MEAL_ANALYSIS = {
  not_food: false,
  dish: 'Poulet, riz et haricots verts',
  ingredients: [
    { ingredient: 'Poulet, filet sans peau grillé/poêlé', quantity_g: 140, confidence: 'high' },
    { ingredient: 'riz blanc, cuit', quantity_g: 180, confidence: 'medium' },
    { ingredient: 'Haricot vert, cuit', quantity_g: 90, confidence: 'medium' },
    { ingredient: "Huile d'olive vierge extra", quantity_g: 10, confidence: 'low' },
    { ingredient: 'Sauce maison du chef', quantity_g: 30, confidence: 'low' },
  ],
}

// --food-analysis=fodmap : un repas riche en plusieurs groupes FODMAP (ligne pêche sous l'éditeur, N4)
const FAKE_MEAL_ANALYSIS_FODMAP = {
  not_food: false,
  dish: 'Dahl de lentilles, oignon et ail',
  ingredients: [
    { ingredient: "Lentille verte, bouillie/cuite à l'eau", quantity_g: 150, confidence: 'medium' },
    { ingredient: 'Oignon, cru', quantity_g: 60, confidence: 'medium' },
    { ingredient: 'Ail, cru', quantity_g: 6, confidence: 'low' },
    { ingredient: 'riz blanc, cuit', quantity_g: 120, confidence: 'medium' },
  ],
}

const MEAL_TEXT = 'Deux œufs au plat, une tartine beurrée et un café'
const FAKE_MEAL_TEXT_ANALYSIS = {
  not_food: false,
  dish: 'Œufs au plat et tartine beurrée',
  ingredients: [
    { ingredient: 'Oeuf au plat, sans matière grasse', quantity_g: 110, confidence: 'high' },
    { ingredient: 'Pain (aliment moyen)', quantity_g: 35, confidence: 'high' },
    { ingredient: 'Beurre à 80% MG minimum, doux', quantity_g: 10, confidence: 'medium' },
    { ingredient: 'Café expresso, non instantané, sans sucres ajoutés, prêt à boire', quantity_g: 100, confidence: 'medium' },
    { ingredient: "Huile d'olive vierge extra", quantity_g: 5, confidence: 'low' },
  ],
}

// PNG 1×1 (la photo elle-même n'est pas analysée : la réponse est factice)
const DEMO_PHOTO = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
)

/** « 360x640 » → { width: 360, height: 640 } (captures de la fiche Play : ratio ≤ 2, voir scripts/store). */
function parseSize(text) {
  const m = String(text).match(/^(\d+)x(\d+)$/)
  if (!m) throw new Error(`--size attendu sous la forme LARGEURxHAUTEUR, reçu « ${text} »`)
  return { width: Number(m[1]), height: Number(m[2]) }
}

function parseArgs(argv) {
  const args = {}
  for (const a of argv) {
    const m = a.match(/^--([^=]+)(?:=(.*))?$/)
    if (m) args[m[1]] = m[2] ?? true
  }
  return args
}

async function loadPlaywright() {
  try {
    return await import('playwright')
  } catch {
    const globalRoot = execSync('npm root -g').toString().trim()
    return createRequire(join(globalRoot, 'noop.js'))('playwright')
  }
}

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      /* pas encore prêt */
    }
    await new Promise((r) => setTimeout(r, 300))
  }
  throw new Error(`Serveur injoignable : ${url}`)
}

function latestChangelogId() {
  // Même tri que src/data/changelog.js : le nom de fichier commence par la date.
  const files = readdirSync(join(APP_DIR, 'src/data/changelog')).filter((f) => f.endsWith('.json'))
  return files.sort().at(-1)?.replace(/\.json$/, '') ?? null
}

function routeName(path) {
  return path === '/' ? 'dashboard' : path.replace(/^\//, '').replace(/\//g, '_')
}

/**
 * Boutons, liens et onglets dont le libellé dépasse de leur cadre (texte qui touche ou franchit la bordure sur un
 * écran étroit, `--size=360x780`). Exécuté dans la page ; un avertissement à regarder, pas un échec.
 */
// Les éléments les plus profonds qui dépassent le bord droit de la page (au plus 3) : le coupable d'un
// « DÉBORDEMENT HORIZONTAL », décrit par sa balise, ses classes et le début de son texte.
function findWideElements() {
  const limit = document.documentElement.clientWidth + 1
  const wide = [...document.body.querySelectorAll('*')].filter((el) => el.getBoundingClientRect().right > limit)
  const deepest = wide.filter((el) => !wide.some((other) => other !== el && el.contains(other)))
  return deepest.slice(0, 3).map((el) => {
    const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : ''
    const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30)
    return `${el.tagName.toLowerCase()}${cls}${text ? ` « ${text} »` : ''} → ${Math.round(el.getBoundingClientRect().right)} px`
  })
}

function findTextOverflow() {
  const out = []
  for (const el of document.querySelectorAll('button, a, [role="tab"]')) {
    const st = getComputedStyle(el)
    if (st.display === 'none' || st.visibility === 'hidden' || el.clientWidth === 0) continue
    const boxed = parseFloat(st.borderLeftWidth) > 0 || !/rgba\(0, 0, 0, 0\)|transparent/.test(st.backgroundColor)
    // Largeur du texte lui-même (rectangles des lignes de texte), pas celle des boîtes qui l'entourent : un libellé
    // sur deux lignes dans une case flex remplit sa case sans toucher les bords (« Autre chose », GRANDE-POLICE-1).
    let left = Infinity
    let right = -Infinity
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent.trim()) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const r of range.getClientRects()) {
        if (r.width === 0) continue
        left = Math.min(left, r.left)
        right = Math.max(right, r.right)
      }
    }
    const textWidth = right > left ? right - left : 0
    // Texte plus large que le cadre, ou (bouton à bord ou à fond) collé à moins de 4 px de chaque bord
    const tight = boxed ? textWidth > el.clientWidth - 8 : false
    if (el.scrollWidth > el.clientWidth + 1 || tight) {
      const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)
      if (text && !out.includes(text)) out.push(text)
    }
    // Libellé coupé par des points de suspension à l'intérieur (ex. « Aujourd'… » de la barre du bas, NAV-LIBELLE-320)
    for (const inner of el.querySelectorAll('*')) {
      const ist = getComputedStyle(inner)
      if (ist.textOverflow !== 'ellipsis' || inner.clientWidth === 0) continue
      if (inner.scrollWidth > inner.clientWidth + 1) {
        const text = '…' + (inner.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)
        if (!out.includes(text)) out.push(text)
      }
    }
  }
  return out.slice(0, 8)
}

/**
 * Accessibilité (lecteur d'écran, doigts) : éléments interactifs visibles sans nom accessible (bouton icône sans
 * aria-label, champ sans étiquette), et cibles tactiles de moins de 44 px de côté (DESIGN.md). Exécuté dans la page ;
 * un avertissement comme « TEXTE QUI DÉBORDE », pas un échec. Les liens dans une phrase ne comptent pas comme cibles.
 */
function findA11y() {
  const unnamed = []
  const small = []
  const sel = 'button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], summary'
  const label = (el) => {
    const t = (s) => (s || '').trim().replace(/\s+/g, ' ')
    if (t(el.getAttribute('aria-label'))) return t(el.getAttribute('aria-label'))
    const by = el.getAttribute('aria-labelledby')
    if (by) {
      const txt = by.split(/\s+/).map((id) => document.getElementById(id)?.textContent || '').join(' ')
      if (t(txt)) return t(txt)
    }
    if (el.labels?.length) {
      const txt = [...el.labels].map((l) => l.textContent).join(' ')
      if (t(txt)) return t(txt)
    }
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) {
      if (['button', 'submit', 'reset'].includes(el.type) && t(el.value)) return t(el.value)
      return t(el.getAttribute('title')) || t(el.getAttribute('placeholder'))
    }
    const alt = [...el.querySelectorAll('img[alt], svg[aria-label], [role="img"][aria-label]')]
      .map((i) => i.getAttribute('alt') || i.getAttribute('aria-label')).join(' ')
    return t(el.innerText) || t(alt) || t(el.getAttribute('title'))
  }
  const describe = (el) => {
    const cls = typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : ''
    return `${el.tagName.toLowerCase()}${cls}`
  }
  for (const el of document.querySelectorAll(sel)) {
    const st = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    if (st.display === 'none' || st.visibility === 'hidden' || r.width === 0 || r.height === 0) continue
    if (el.closest('[aria-hidden="true"], [inert]')) continue
    // Dans un volet replié (hors de son <summary>) : pas rendu, innerText vide
    let hidden = false
    for (let d = el.parentElement?.closest('details:not([open])'); d && !hidden; d = d.parentElement?.closest('details:not([open])')) {
      hidden = !d.querySelector(':scope > summary')?.contains(el)
    }
    if (hidden) continue
    // Champ fichier caché : la cible est l'étiquette ou le bouton qui l'ouvre
    if (el.tagName === 'INPUT' && el.type === 'file') continue
    if (el.tagName === 'INPUT' && ['radio', 'checkbox'].includes(el.type) && (st.opacity === '0' || r.width < 2)) continue
    if (!label(el)) {
      const d = describe(el)
      if (!unnamed.includes(d)) unnamed.push(d)
    }
    // Lien dans une phrase (inline au milieu d'un texte) : pas une cible isolée
    const inline = el.tagName === 'A' && st.display === 'inline' && (el.parentElement?.innerText || '').trim().length > (el.innerText || '').trim().length + 2
    // La zone touchable peut être agrandie par une étiquette englobante (case dans un <label>)
    let box = el.closest('label')?.getBoundingClientRect() || r
    // Débord invisible (::after absolu à bords négatifs, POLISH-PROFIL-SERRE) : il agrandit la zone touchable.
    const after = getComputedStyle(el, '::after')
    if (after.content !== 'none' && after.position === 'absolute' && st.position !== 'static') {
      const out = (v) => Math.max(0, -(parseFloat(v) || 0))
      box = { width: box.width + out(after.left) + out(after.right), height: box.height + out(after.top) + out(after.bottom) }
    }
    // Colonnes d'un graphique (data-scrub, historique du bien-être) : jointives, elles forment une seule bande touchable
    // de la largeur du graphique ; seule leur hauteur compte.
    const scrub = el.hasAttribute('data-scrub')
    if (!inline && (box.height < 43.5 || (!scrub && box.width < 43.5))) {
      const name = (label(el) || describe(el)).slice(0, 30)
      const d = `${name} ${Math.round(box.width)}×${Math.round(box.height)}`
      if (!small.includes(d)) small.push(d)
    }
  }
  return { unnamed: unnamed.slice(0, 8), small: small.slice(0, 8) }
}

/**
 * Lecteur d'écran (TalkBack, A11Y-3) : éléments qu'on touche (curseur « main ») sans rôle interactif, donc annoncés
 * comme du simple texte et sans action par TalkBack ; et page sans titre de niveau 1 (TalkBack navigue par titres).
 * Exécuté dans la page ; un avertissement, pas un échec.
 */
function findScreenReader() {
  const mute = []
  const interactive = 'button, a[href], input, select, textarea, label, summary, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="link"], [role="menuitem"], [role="option"], [role="slider"]'
  for (const el of document.querySelectorAll('body *')) {
    if (el.matches(interactive) || el.closest(interactive)) continue
    const st = getComputedStyle(el)
    if (st.cursor !== 'pointer') continue
    // Hérité du parent : seul l'élément le plus haut qui déclare le curseur compte
    if (el.parentElement && getComputedStyle(el.parentElement).cursor === 'pointer') continue
    const r = el.getBoundingClientRect()
    if (st.display === 'none' || st.visibility === 'hidden' || r.width === 0 || r.height === 0) continue
    if (el.closest('[aria-hidden="true"], [inert], details:not([open]) > :not(summary)')) continue
    const cls = typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : ''
    const d = `${el.tagName.toLowerCase()}${cls} « ${(el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 24)} »`
    if (!mute.includes(d)) mute.push(d)
  }
  const h1 = [...document.querySelectorAll('h1, [role="heading"][aria-level="1"]')]
    .some((h) => h.getBoundingClientRect().height > 0 || h.classList.contains('sr-only'))
  return { mute: mute.slice(0, 8), noH1: !h1 }
}

/**
 * Contrastes (WCAG 2.1, 1.4.3) : textes visibles dont le contraste avec leur fond est sous 4,5:1 (3:1 pour un grand
 * texte : ≥ 24 px, ou ≥ 18,66 px en gras). Le fond est la pile des couleurs de fond des ancêtres (transparences
 * fusionnées sur le fond de la page) ; un fond en image ou en dégradé est ignoré (inconnu), comme les contrôles
 * désactivés (exemptés par la norme) et le texte des SVG. Exécuté dans la page ; un avertissement, pas un échec.
 */
function findContrast() {
  const parse = (c) => {
    const m = (c || '').match(/rgba?\(([^)]+)\)/)
    if (!m) return null
    const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(Number)
    return { r, g, b, a }
  }
  const over = (top, under) => {
    const a = top.a + under.a * (1 - top.a)
    if (!a) return { r: 0, g: 0, b: 0, a: 0 }
    const mix = (k) => (top[k] * top.a + under[k] * under.a * (1 - top.a)) / a
    return { r: mix('r'), g: mix('g'), b: mix('b'), a }
  }
  const lum = ({ r, g, b }) => {
    const ch = (v) => {
      const s = v / 255
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)
  }
  const ratio = (x, y) => {
    const [l1, l2] = [lum(x), lum(y)].sort((p, q) => q - p)
    return (l1 + 0.05) / (l2 + 0.05)
  }
  const pageBg = () => {
    for (const el of [document.body, document.documentElement]) {
      const c = parse(getComputedStyle(el).backgroundColor)
      if (c && c.a > 0) return over(c, { r: 255, g: 255, b: 255, a: 1 })
    }
    return { r: 255, g: 255, b: 255, a: 1 }
  }
  const base = pageBg()
  const out = []
  const seen = new Set()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent.trim().replace(/\s+/g, ' ')
    const el = n.parentElement
    if (!text || !el || seen.has(el)) continue
    seen.add(el)
    if (el.closest('svg, [aria-hidden="true"], [inert], :disabled, [aria-disabled="true"], script, style, noscript')) continue
    let hidden = false
    for (let d = el.closest('details:not([open])'); d && !hidden; d = d.parentElement?.closest('details:not([open])')) {
      hidden = !d.querySelector(':scope > summary')?.contains(el)
    }
    if (hidden) continue
    const st = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    if (st.display === 'none' || st.visibility === 'hidden' || r.width === 0 || r.height === 0) continue
    // Pile des fonds du plus proche au plus lointain, et opacité cumulée
    const layers = []
    let opacity = 1
    let unknown = false
    for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
      const s = getComputedStyle(a)
      opacity *= Number(s.opacity)
      if (s.backgroundImage && s.backgroundImage !== 'none') { unknown = true; break }
      const c = parse(s.backgroundColor)
      if (c && c.a > 0) {
        layers.push(c)
        if (c.a >= 1) break
      }
    }
    if (unknown || opacity < 0.05) continue
    let bg = base
    for (const c of layers.reverse()) bg = over(c, bg)
    const fgRaw = parse(st.color)
    if (!fgRaw) continue
    // Opacité d'un ancêtre : le texte se fond dans le fond qui est sous lui
    const fg = over({ ...fgRaw, a: fgRaw.a * opacity }, bg)
    const size = parseFloat(st.fontSize)
    const large = size >= 24 || (size >= 18.66 && Number(st.fontWeight) >= 700)
    const k = ratio(fg, bg)
    if (k < (large ? 3 : 4.5)) {
      const d = `${text.slice(0, 30)} ${k.toFixed(2)}:1`
      if (!out.includes(d)) out.push(d)
    }
  }
  return out.slice(0, 8)
}

/**
 * Mots français encore visibles dans une page censée être en anglais (`--lang=en`) : mots-outils fréquents et mots à
 * lettres accentuées françaises. Exécuté dans la page ; un avertissement pour les runs de traduction, pas un échec.
 */
function countFrench() {
  const STOP = new Set(['vous', 'votre', 'vos', 'les', 'des', 'une', 'est', 'pas', 'sur', 'avec', 'pour', 'dans', 'aux', 'du', 'et', 'ou', 'le', 'la'])
  const words = (document.body.innerText || '').split(/[^\p{L}'’-]+/u).filter(Boolean)
  const hits = words.filter((w) => STOP.has(w.toLowerCase()) || /[àâçéèêëîïôûùüœ]/i.test(w))
  return { count: hits.length, samples: [...new Set(hits)].slice(0, 5) }
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const port = Number(args.port || 5199)
  const outDir = resolve(APP_DIR, args.out || '.visual')
  const routes = args.routes
    ? String(args.routes).split(',').map((p) => [p, routeName(p)])
    : DEFAULT_ROUTES
  mkdirSync(outDir, { recursive: true })

  let server = null
  let baseUrl = args.url
  if (!baseUrl) {
    baseUrl = `http://127.0.0.1:${port}`
    server = spawn(join(APP_DIR, 'node_modules/.bin/vite'), ['--port', String(port), '--strictPort', '--host', '127.0.0.1'], {
      cwd: APP_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        BROWSER: 'none',
        ...(args.play ? { VITE_DISTRIBUTION: 'play' } : {}),
        ...(args.store ? { VITE_STORE: String(args.store) } : {}),
        ...(args.lang === 'en' ? { VITE_I18N_EN: '1' } : {}),
      },
    })
    server.stderr.on('data', (d) => process.stderr.write(`[vite] ${d}`))
  }

  const cleanup = () => server?.kill('SIGTERM')
  process.on('exit', cleanup)

  try {
    await waitForServer(baseUrl)
    const { chromium } = await loadPlaywright()
    const browser = await chromium.launch()
    const context = await browser.newContext({
      viewport: args.size ? parseSize(args.size) : { width: 412, height: 915 },
      deviceScaleFactor: Number(args.dpr || 2),
      isMobile: true,
      hasTouch: true,
      locale: args.lang === 'en' ? 'en-GB' : 'fr-FR',
      timezoneId: args.tz || 'Europe/Paris',
      colorScheme: args.light ? 'light' : 'dark',
    })

    // Horloge (VISUAL-NOW) : le temps part de --now puis s'écoule normalement (timers et animations inchangés).
    const startAt = args.now ? parseNow(args.now, { tz: args.tz || 'Europe/Paris' }) : null
    if (startAt) {
      await context.clock.install({ time: startAt })
      await context.clock.resume()
    }
    if (args['first-meal'] && args['first-meal'] !== 'earlier') {
      // POLISH-SIM-215 : la feuille du repère ne vient que juste après un repas noté ; on simule ce geste.
      await context.addInitScript(() => sessionStorage.setItem('healthtrack_meal_noted_at', String(Date.now())))
    }
    if (args['day-done']) {
      // La feuille du repère (R29-REPAS-CALORIES) s'ouvre au premier repas : déjà vue, pour voir la journée finie.
      await context.addInitScript(() => localStorage.setItem('healthtrack_calorie_offer_seen', '1'))
    }
    if (args['no-calories']) {
      // POLISH-SIM-243 : « Ne pas compter les calories » choisi (Paramètres › Calories du jour ou feuille du repère).
      await context.addInitScript(() => {
        localStorage.setItem('healthtrack_calorie_goal', JSON.stringify({ enabled: false, targetKcal: null }))
        localStorage.setItem('healthtrack_calorie_offer_seen', '1')
      })
    }
    if (args['usage-days'] != null) {
      const { key, value } = usageDaysStorage(args['usage-days'])
      await context.addInitScript(([k, v]) => localStorage.setItem(k, v), [key, value])
    }

    // Grande police d'Android : la WebView multiplie la taille du texte par l'échelle du système (textZoom).
    if (args['font-scale']) {
      const scale = Number(args['font-scale'])
      if (!(scale >= 0.8 && scale <= 3)) throw new Error(`--font-scale invalide : ${args['font-scale']}`)
      await context.addInitScript((pct) => {
        const apply = () => {
          const st = document.createElement('style')
          st.textContent = `html { font-size: ${pct}% !important; }`
          document.head.appendChild(st)
        }
        if (document.head) apply()
        else document.addEventListener('DOMContentLoaded', apply)
      }, Math.round(scale * 100))
    }

    // Langue de l'app (src/i18n/locale.js, jalon 9) : choisie dans les Paramètres
    if (args.lang === 'en') {
      await context.addInitScript(() => localStorage.setItem('halcya.lang', 'en'))
    }

    // Thème de l'app (src/theme/theme.js) : clair par défaut, comme sur un premier lancement.
    const themeChoice = args.dark ? 'dark' : args.theme
    if (themeChoice) {
      await context.addInitScript((choice) => {
        localStorage.setItem('healthtrack_theme', choice)
      }, themeChoice)
    }

    // Pas d'appel réseau réel vers GitHub : release simulée (ancienne par défaut).
    await context.route('https://api.github.com/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          tag_name: args['update-banner'] ? 'v99999' : 'v0',
          html_url: 'https://github.com/spreadzenox/HealthTrack/releases',
          assets: [
            {
              name: 'HealthTrack-v99999.apk',
              size: 33_562_556,
              digest: `sha256:${'0'.repeat(64)}`,
              browser_download_url: 'https://example.invalid/app.apk',
            },
          ],
        }),
      })
    )
    const bannerMode = args['update-banner']
    if (bannerMode === 'progress' || bannerMode === 'stalled') {
      // Plugin natif AppUpdate simulé (lu par loadAppUpdatePlugin en dev seulement).
      await context.addInitScript((mode) => {
        const t0 = Date.now()
        window.__HT_APP_UPDATE__ = {
          canInstall: async () => ({ granted: true }),
          openInstallSettings: async () => {},
          start: async () => ({ id: 1 }),
          cancel: async () => {},
          install: async () => ({ ok: true }),
          status: async () => {
            const s = (Date.now() - t0) / 1000
            const downloaded = mode === 'stalled' ? 4_200_000 : Math.min(33_000_000, 9_000_000 + s * 1_400_000)
            return { state: 'running', version: '99999', downloaded, total: 33_562_556, reason: 0 }
          },
        }
        if (mode === 'stalled') {
          const realNow = Date.now.bind(Date)
          let first = null
          Date.now = () => {
            const n = realNow()
            if (first == null) first = n
            return n + (n - first > 1500 ? 60_000 : 0)
          }
        }
      }, bannerMode)
    }
    if (args['pistes-summary'] !== undefined) {
      // Pistes déjà repérées par Analyses (résumé mémorisé, TESTEUR-1d-3) : la carte lilas de l'Accueil cite celle qui
      // touche une mesure du jour (nuit, pas ou écran, selon les écarts des données de démo)
      await context.addInitScript(() => localStorage.setItem('healthtrack_pistes_summary', JSON.stringify({
        gut: [],
        levers: ['Plus de protéines → meilleur bien-être', 'Nuits plus longues → meilleur bien-être',
          'Plus de pas → meilleur bien-être', 'Moins de temps d’écran → meilleur bien-être'],
        leverVars: ['protein_g', 'sleepMinutes', 'steps', 'screen_minutes'],
        at: new Date().toISOString(),
      })))
    }
    if (args.play && args['launch-ended'] !== undefined) {
      // Dernière fin de période retenue par l'app, passée de N jours (le relais ne la renvoie plus après la fin)
      const last = new Date(Date.now() - Number(args['launch-ended']) * 86_400_000).toISOString()
      await context.addInitScript((iso) => localStorage.setItem('halcya_launch_last_until', iso), last)
    }
    if (args.play) {
      // Paywall (variante play) : faux plugin PlayBilling (lu par src/services/playBilling.js en dev) avec des
      // formules synthétiques ; --billing=none : Google Play ne propose encore aucune formule
      await context.addInitScript((mode) => {
        const phase = (formattedPrice, priceMicros, billingPeriod) => ({ formattedPrice, priceMicros, currency: 'EUR', billingPeriod })
        const offers = mode === 'none' ? [] : [
          { basePlanId: 'annuel', offerId: 'essai', offerToken: 'fake-a', phases: [phase('Gratuit', 0, 'P14D'), phase('29,99 €', 29990000, 'P1Y')] },
          { basePlanId: 'mensuel', offerId: null, offerToken: 'fake-m', phases: [phase('4,99 €', 4990000, 'P1M')] },
        ]
        // Gold (GOLD-b4) : mensuel seul, sans essai ; --billing=silver : Gold pas encore proposé
        const gold = mode === 'none' || mode === 'silver' ? [] : [
          { productId: 'halcya_gold', offers: [{ basePlanId: 'mensuel', offerId: null, offerToken: 'fake-g', phases: [phase('9,99 €', 9990000, 'P1M')] }] },
        ]
        window.__HT_PLAY_BILLING__ = {
          getProducts: async () => ({ products: offers.length ? [{ productId: 'halcya_premium', offers }, ...gold] : [] }),
          purchase: async () => ({ status: 'cancelled' }),
          queryPurchases: async () => ({ purchases: [] }),
          addListener: async () => ({ remove() {} }),
        }
        // rappel local de fin d'essai (VC-18b) : le paywall le promet là où le téléphone sait le programmer
        window.__HT_TRIAL_REMINDER__ = { schedule: async () => ({ notifications: true }), cancel: async () => ({}) }
      }, String(args.billing ?? ''))
    }
    // --launch-extended : l'app avait retenu une fin de période plus proche (hier) que celle du relais factice (P44-3b)
    if (args['launch-extended']) {
      await context.addInitScript((iso) => {
        if (!localStorage.getItem('halcya_launch_extended')) localStorage.setItem('halcya_launch_last_until', iso)
      }, new Date(Date.now() - 86_400_000).toISOString())
    }
    // Abonnement (variante play) : jamais d'appel au vrai relais ; état factice choisi par --subscription.
    // Dates comptées depuis un instant fixe : le relais réel sert la même date à chaque vérification, et la carte
    // « Gold offert jusqu'au … » (P44-3b) disparaît si la date change de quelques millisecondes entre deux appels.
    const relayT0 = Date.now()
    await context.route('**/v1/subscription/verify', (route) => {
      const inDays = (n) => new Date(relayT0 + n * 86_400_000).toISOString()
      // Période de lancement : la vraie date du relais (relay/src/launch-period.json, iosUntil pour l'iPhone) tant
      // qu'elle est à venir, pour que les captures montrent la date que verront les testeurs ; sinon J+20.
      const ios = route.request().headers()['x-platform'] === 'ios'
      const launchUntil = (() => {
        // --launch-ends-in=N : fin de période dans N jours (carte « Gold offert jusqu'au … », FIN-LANCEMENT-1)
        // --launch-ends-in=never : Gold offert sans date de fin (installation du propriétaire, GOLD-a3-3)
        if (args['launch-ends-in'] === 'never') return null
        if (args['launch-ends-in'] !== undefined) return inDays(Number(args['launch-ends-in']))
        try {
          const p = JSON.parse(readFileSync(join(APP_DIR, '../relay/src/launch-period.json'), 'utf8'))
          const until = (ios && p.iosUntil) || p.until
          if (until && Date.parse(until) > Date.now()) return new Date(until).toISOString()
        } catch { /* fichier absent : date synthétique */ }
        return inDays(20)
      })()
      const states = {
        free: { premium: false, source: null },
        launch: { premium: true, source: 'launch', launchUntil },
        active: { premium: true, source: 'play', state: 'active', tier: 'silver', productId: 'halcya_premium', expiresAt: inDays(300), autoRenewing: true },
        gold: { premium: true, source: 'play', state: 'active', tier: 'gold', productId: 'halcya_gold', expiresAt: inDays(30), autoRenewing: true },
        trial: { premium: true, source: 'play', state: 'active', trial: true, productId: 'halcya_premium', expiresAt: inDays(12), autoRenewing: true },
        paused: { premium: false, source: null, state: 'paused', productId: 'halcya_premium', expiresAt: inDays(25) },
        grace: { premium: true, source: 'play', state: 'grace', productId: 'halcya_premium', expiresAt: inDays(5), autoRenewing: true },
        on_hold: { premium: false, source: 'play', state: 'on_hold', productId: 'halcya_premium', expiresAt: inDays(-1) },
      }
      let sub = typeof args.subscription === 'string' && states[args.subscription] ? args.subscription : 'free'
      // --ios-launch=ended : comme le relais après le 06/11, plus de Gold d'office pour une requête X-Platform: ios
      if (sub === 'launch' && ios && args['ios-launch'] === 'ended') sub = 'free'
      console.log(`  relais factice : /v1/subscription/verify${ios ? ' (X-Platform: ios)' : ''} → ${sub}`)
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ ok: true, ...states[sub] }),
      })
    })
    // Crédits d'analyse IA (variante play) : compteur factice, premium si l'abonnement factice l'est
    await context.route('**/v1/credits', (route) => {
      // Comme relay/src/credits.js : période de lancement et Gold = 20 par jour, Silver (actif, essai, grâce) = 10.
      const sub = String(args.subscription ?? '')
      const premium = ['launch', 'gold', 'active', 'trial', 'grace'].includes(sub)
      const gold = sub === 'launch' || sub === 'gold'
      const d = new Date()
      const credits = premium
        ? { plan: 'premium', tier: gold ? 'gold' : 'silver', remaining: gold ? 19 : 9, daily: gold ? 20 : 10, resetAt: new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1)).toISOString(), state: 'x' }
        : { plan: 'free', remaining: 22, monthly: 12, welcome: 10, resetAt: new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString(), state: 'x' }
      return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ credits }) })
    })
    // Onboarding (jalon 4) : noté « fait » pour que chaque page s'affiche même --empty, sauf sur /bienvenue
    // (ou avec --onboarding, pour vérifier la redirection d'une installation vierge).
    // Écrans de l'onboarding ouverts directement : « aha » (jalon 4b, résumé depuis les données de démo, sans relire
    // Health Connect), premier geste et paywall soft (jalon 4c ; ce dernier avec --play).
    // Accueil en 4 temps (refonte « Compagnon », étape 5b) : écran ouvert par son nom (lastScreen), parcours version 3.
    const at = (lastScreen, extra = {}) => ({ flow: 3, lastScreen, ...extra })
    const ONBOARDING_AT = {
      goal: at('goal', { goals: ['wellbeing'], goalsVersion: 2 }),
      'goal-gut': at('goal', { goals: ['wellbeing', 'gut'], goalsVersion: 2 }),
      watch: at('watch'),
      'watch-yes': at('watch', { watch: 'yes' }),
      'watch-huawei': at('watch', { watch: 'yes', huawei: 'pair' }),
      'watch-no': at('watch', { watch: 'no' }),
      // Position refusée : la ville se choisit sous la ligne Météo (POLISH-SIM-183)
      'watch-city': at('watch', { watch: 'no', weather: 'unavailable' }),
      auto: at('auto', { watch: 'yes' }),
      'auto-none': at('auto', { watch: 'no' }),
      // Rien de suivi seul : ni montre, ni Health Connect, ni météo (POLISH-SIM-133)
      'auto-quiet': at('auto', { watch: 'no', weather: 'off', health: 'unavailable' }),
      // « Ce que Halcya a trouvé » sous les tuiles : résumé depuis les données de démo, sans relire Health Connect
      'auto-found': at('auto', { watch: 'yes', health: 'granted', imported: true }),
      notes: at('notes', { goals: ['wellbeing'], goalsVersion: 2 }),
      'notes-gut': at('notes', { goals: ['wellbeing', 'gut'], goalsVersion: 2 }),
      face: at('face', { goals: ['wellbeing', 'gut'], goalsVersion: 2 }),
      premium: at('premium', { goals: ['wellbeing', 'gut'], goalsVersion: 2 }),
      // Visite guidée (ACC-8) : accueil fini à l'instant ; --click="Exemple au jour 14" pour l'exemple
      tour: { flow: 2, done: true, endedBy: 'completed', doneAt: new Date().toISOString(), goals: ['gut'], health: 'granted', tour: 'pending' },
      // Accueil fini à l'instant, visite déjà vue, sans objectif digestion : « Voir un exemple » en bas des écrans
      // (POLISH-SIM-37 : --routes=/recommendations/ventre --click="Voir un exemple")
      recent: { flow: 2, done: true, endedBy: 'completed', doneAt: new Date().toISOString(), goals: ['stress'], tour: 'done' },
      // Accueil fini il y a un mois, avec l'objectif digestion : les deux cartes d'Objectifs (REFONTE-6a,
      // --routes=/recommendations --onboarding=gut)
      gut: { flow: 3, done: true, endedBy: 'completed', doneAt: new Date(Date.now() - 30 * 86_400_000).toISOString(), goals: ['wellbeing', 'gut'], goalsVersion: 2, tour: 'done' },
      // Mise à jour d'un ancien « Mon stress », « Mon sport » et « Mon cycle » (étape 5a) : Réglages dit où ils sont passés
      // (POLISH-SIM-100, --routes=/settings --onboarding=former)
      former: { flow: 3, done: true, endedBy: 'completed', doneAt: new Date(Date.now() - 45 * 86_400_000).toISOString(), goals: ['wellbeing', 'gut', 'cycle'], goalsBefore: ['stress', 'sport', 'cycle'], goalsVersion: 2, tour: 'done' },
    }
    if (args.onboarding === 'unlock-later') {
      // « Plus tard » à la lecture au déverrouillage il y a 3 jours (POL-PLAY-84) : rappel discret dans la carte
      // Bien-être de l'Accueil (avec --play --face --face-unlock=off)
      await context.addInitScript(() => {
        try {
          const doneAt = new Date(Date.now() - 3 * 86_400_000).toISOString()
          localStorage.setItem('healthtrack_onboarding', JSON.stringify({
            done: true, endedBy: 'completed', doneAt, goal: 'gut', face: 'later', unlockLater: true, step: 6, maxStep: 6,
          }))
        } catch {
          /* ignore */
        }
      })
    } else if (ONBOARDING_AT[args.onboarding]) {
      await context.addInitScript((state) => {
        // Health Connect simulé (aucun import) : la carte « Connecter Health Connect » s'affiche dans le navigateur
        window.__healthtrackFakeHealthConnect = true
        try {
          localStorage.setItem('healthtrack_onboarding', JSON.stringify(state))
        } catch {
          /* ignore */
        }
      }, ONBOARDING_AT[args.onboarding])
    }
    // Pilou déjà rencontré, cérémonie du jour 7 passée (lot VIE) : aucune surimpression sur les captures. --meet : la
    // rencontre d'un utilisateur d'avant la refonte ; --ceremony : la cérémonie du jour 7 (avec des données de démo).
    if (!args.meet) {
      await context.addInitScript((ceremony) => {
        try {
          if (!location.pathname.startsWith('/bienvenue') && !localStorage.getItem('halcya_companion')) {
            const at = new Date().toISOString()
            localStorage.setItem('halcya_companion', JSON.stringify(ceremony
              ? { name: 'Pilou', metAt: at, metBy: 'visual', ceremony7Checked: true }
              : { name: 'Pilou', metAt: at, metBy: 'visual', ceremony7At: at, ceremony7By: 'visual' }))
          }
        } catch {
          /* ignore */
        }
      }, !!args.ceremony)
    }
    if (!args.onboarding) {
      await context.addInitScript((goal) => {
        try {
          if (!location.pathname.startsWith('/bienvenue') && !localStorage.getItem('healthtrack_onboarding')) {
            localStorage.setItem('healthtrack_onboarding', JSON.stringify({ done: true, endedBy: 'visual', goal }))
          }
        } catch {
          /* ignore */
        }
      }, typeof args.goal === 'string' ? args.goal : null)
    }
    if (args.habits) {
      await context.addInitScript(() => {
        try {
          if (!localStorage.getItem('healthtrack_habits')) {
            localStorage.setItem('healthtrack_habits', JSON.stringify([
              { id: 'meditation' }, { id: 'reading' }, { id: 'custom:marche-du-soir', label: 'Marche du soir' },
            ]))
          }
        } catch {
          /* ignore */
        }
      })
    }
    // Météo : jamais d'appel réseau réel. Avec les données de démo, météo activée (Paris) et à jour.
    await context.route('https://*.open-meteo.com/**', (route) => route.abort())
    if (!args.empty) {
      await context.addInitScript(() => {
        try {
          localStorage.setItem(
            'healthtrack_weather',
            JSON.stringify({
              enabled: true,
              location: { lat: 48.9, lon: 2.4, name: 'Paris' },
              lastSyncAt: new Date(Date.now() - 40 * 60000).toISOString(),
              lastError: null,
              today: { tempMaxC: 14.2, tempMinC: 6.8, precipMm: 2.4, sunshineH: 1.5, pressureHpa: 1004, pressureChangeHpa: -8.2, aqi: 24, pollen: { grass: 3 }, pollenMax: 3 },
            }),
          )
        } catch {
          /* ignore */
        }
      })
    }
    if (args['food-analysis'] || args['meal-text']) {
      // Analyse photo ou texte sans clé réelle ni appel réseau : réponse Gemini factice.
      const fakeMeal = args['meal-text'] ? FAKE_MEAL_TEXT_ANALYSIS
        : args['food-analysis'] === 'fodmap' ? FAKE_MEAL_ANALYSIS_FODMAP : FAKE_MEAL_ANALYSIS
      await context.addInitScript(() => {
        try {
          localStorage.setItem('healthtrack_gemini_api_key', 'demo-key')
        } catch {
          /* ignore */
        }
      })
      await context.route('https://generativelanguage.googleapis.com/**', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(fakeMeal) }] } }] }),
        })
      )
      // Variante play : même réponse, par le relais Halcya
      await context.route('**/v1/meal/analyze', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'Access-Control-Allow-Origin': '*' },
          body: JSON.stringify({
            parsed: fakeMeal,
            model: 'gemini-2.5-flash-lite',
            quota: { remaining: 18, resetAt: new Date(Date.now() + 6 * 3600_000).toISOString() },
          }),
        })
      )
    }
    if (!args['whats-new']) {
      await context.addInitScript((latestId) => {
        try {
          if (latestId) localStorage.setItem('healthtrack-whats-new-last-seen', latestId)
        } catch {
          /* ignore */
        }
      }, latestChangelogId())
    }
    if (args.insets) {
      // Comme Capacitor (SystemBars) sur Android 15+ : encarts injectés sur <html>, barres système
      // dessinées en bandes semi-transparentes pour voir ce qui passerait dessous.
      const [top, bottom] = String(args.insets).split(',').map((v) => Number(v) || 0)
      await context.addInitScript(
        ({ top, bottom }) => {
          window.addEventListener('DOMContentLoaded', () => {
            document.documentElement.style.setProperty('--safe-area-inset-top', `${top}px`)
            document.documentElement.style.setProperty('--safe-area-inset-bottom', `${bottom}px`)
            for (const [edge, height] of [['top', top], ['bottom', bottom]]) {
              const bar = document.createElement('div')
              bar.setAttribute('aria-hidden', 'true')
              bar.style.cssText = `position:fixed;left:0;right:0;${edge}:0;height:${height}px;z-index:2147483647;pointer-events:none;background:rgba(255,0,80,0.35)`
              document.body.appendChild(bar)
            }
          })
        },
        { top, bottom }
      )
    }
    if (args.connect === 'done' || args.connect === 'stalled' || args.connect === 'restored' || args.connect === 'background') {
      // --connect=done : « Connexion à la montre » réussie (rapport factice déjà en mémoire)
      // --connect=stalled : … mais la montre n'a pas répondu pour le sommeil (I69)
      // --connect=restored : données restaurées par la sauvegarde Android, clé de la montre restée sur l'ancien téléphone
      // --connect=background : dernière lecture faite app fermée (capture du client Java, écran « Montre »)
      await context.addInitScript(([stalled, restored, background]) => {
        const step = (id, label, status, detail = null) => ({ id, label, status, detail })
        const t = new Date(Date.now() - 120000).toISOString()
        localStorage.setItem('healthtrack_huawei_secrets', JSON.stringify({ v1: '00', v2: '00', v3: '00' }))
        localStorage.setItem(
          'healthtrack_watch_autosync',
          JSON.stringify({
            at: t, auto: true, outcome: restored ? 'restored' : 'connected', label: '38 minutes → 9 mesures', inserted: stalled ? 0 : 9, stalled: stalled ? ['sommeil'] : null, battery: 84, failures: 0, everConnected: true,
            // Issue de chaque lecture (écran « Montre », M5)
            readsAt: t,
            readsBackground: background,
            reads: [['sleep', 'ok'], ['minutes', 'ok'], ['totals', 'ok'], ['workouts', 'empty'], ['sleepFile', stalled ? 'timeout' : 'ok'], ['stress', 'ok'], ['hrvDay', 'ok'], ['skinTemp', 'ok']].map(([id, outcome]) => ({ id, outcome, count: outcome === 'ok' ? 3 : 0 })),
          }),
        )
        localStorage.setItem(
          'healthtrack_watch_connect_last',
          JSON.stringify({
            startedAt: t,
            finishedAt: t,
            steps: [
              step('connect', 'Connexion à la montre', 'ok', 'Bluetooth classique'),
              step('link', 'Paramètres du lien', 'ok', 'HiChain · version 2 · GCM'),
              step('negotiate', 'Négociation de sécurité', 'ok', 'HiChain'),
              step('bind', 'Premier appairage (PIN et clé)', 'ok', 'clé gardée sur ce téléphone'),
              step('auth', 'Authentification', 'ok', 'trames chiffrées (AES-GCM)'),
              step('check', 'Échange chiffré (batterie)', 'ok', 'batterie 87 %'),
              step('associate', 'Fin d’association côté montre', 'ok', '11 acceptés, appareil principal déclaré'),
              step('sync', 'Lecture des mesures', 'ok', '1 248 minutes, 2 nuits → 214 mesures'),
            ],
            sync: { label: '1 248 minutes, 2 nuits → 214 mesures', inserted: 214 },
            association: { deviceStatus: 1, sentSetupStatus: true, accepted: 11, refused: 0, steps: [], freshData: false, userSaw: 'watchface' },
            outcome: { code: 'connected', title: 'Montre appairée à Halcya' },
            log: [],
          }),
        )
      }, [args.connect === 'stalled', args.connect === 'restored', args.connect === 'background'])
    }
    if (args.companion) {
      // Montre en appareil compagnon (src/services/watchPresence.js) : Android 13+, association à faire ou faite
      await context.addInitScript((on) => {
        const state = { associations: on ? [{ id: 7, deviceId: 'fake-watch' }] : [] }
        window.__healthtrackFakeCompanion = {
          status: async () => ({ supported: true, associations: state.associations, ...(on ? { last: { at: Date.now() - 5 * 60000, event: 'appeared', appearedCount: 3 } } : {}) }),
          associate: async ({ deviceId }) => {
            state.associations = [{ id: 7, deviceId }]
            return { associated: true, id: 7 }
          },
          addListener: async () => ({ remove: async () => {} }),
        }
        // Relecture app fermée (BackgroundWatchSync.java) : montre relue il y a 3 min
        if (on) {
          window.__healthtrackFakeWatchCapture = {
            list: async () => ({ captures: [] }),
            remove: async () => ({ removed: 0 }),
            background: async () => ({ busy: false, lastSuccessAt: Date.now() - 3 * 60000, battery: 74 }),
            shareResume: async () => {},
          }
        }
      }, args.companion === 'on')
    }
    if (args.devices) {
      // « Mes appareils » : apps santé « installées » (lu par src/components/MyDevices.jsx).
      const packages = args.devices === true ? ['com.huawei.health', 'com.garmin.android.apps.connectmobile'] : String(args.devices).split(',')
      await context.addInitScript((pkgs) => {
        window.__healthtrackFakeInstalledPackages = pkgs
      }, packages)
    }
    if (args.ble) {
      // « Capteurs Bluetooth » : faux client BLE (lu par src/devices/ble/bleService.js), sans adresse réelle.
      // Réponse de la montre simulée aux paramètres du lien (protocole v2, authentification v2, 1 étiquette récente)
      const linkAnswer = Array.from(
        encodeFrame(1, 1, [
          { tag: 1, value: [2] },
          { tag: 2, value: [0x02, 0x00] },
          { tag: 3, value: [0x01, 0xf4] },
          { tag: 4, value: [0x00, 0x1e] },
          { tag: 5, value: [0x00, 0x02, ...Array(16).fill(0x42)] },
          { tag: 7, value: [0x01] },
        ]),
      )
      await context.addInitScript(({ mode, linkAnswer }) => {
        const dv = (bytes) => new DataView(Uint8Array.from(bytes).buffer)
        const DIS = '0000180a-0000-1000-8000-00805f9b34fb'
        const FE86 = '0000fe86-0000-1000-8000-00805f9b34fb'
        let watchNotify = null
        const HR = '0000180d-0000-1000-8000-00805f9b34fb'
        let onDisconnect = null
        if (mode === 'watch' || mode === 'watch-silent') {
          // GT 6 Pro : Bluetooth classique (RFCOMM) ; « watch-silent » = montre liée à Huawei Santé, muette
          const listeners = {}
          const hex = linkAnswer.map((b) => b.toString(16).padStart(2, '0')).join('')
          window.__healthtrackFakeAppManager = { uninstall: async () => {}, openSettings: async () => {} }
          window.__healthtrackFakeBtClassic = {
            listBonded: async () => ({ devices: [{ deviceId: 'fake-watch', name: 'HUAWEI WATCH GT 6 Pro-A1B', type: 3, uuids: ['82ff3820-8411-400c-b85a-55bdb32cf060'] }] }),
            discover: async () => ({ devices: [{ deviceId: 'fake-watch', name: 'HUAWEI WATCH GT 6 Pro-A1B', rssi: -50 }] }),
            pair: async () => ({ state: 'bonded' }),
            openBluetoothSettings: async () => {},
            addListener: async (e, cb) => {
              listeners[e] = cb
              return { remove: async () => {} }
            },
            connect: async () => {},
            write: async () => {
              if (mode === 'watch') setTimeout(() => listeners.data?.({ value: hex }), 150)
            },
            disconnect: async () => {},
          }
        }
        window.__healthtrackFakeBle = {
          scanMs: 300,
          initialize: async () => {},
          isEnabled: async () => true,
          getBondedDevices: async () => [{ deviceId: 'fake-watch', name: 'HUAWEI WATCH GT 6 Pro-A1B' }],
          requestLEScan: async (_o, cb) => {
            cb({ device: { deviceId: 'fake-h10', name: 'Polar H10 9A1B2C3D' }, rssi: -58, uuids: [HR], manufacturerData: { 107: dv([1]) } })
            cb({ device: { deviceId: 'fake-bp', name: 'BP7000' }, rssi: -72, uuids: ['00001810-0000-1000-8000-00805f9b34fb'] })
            cb({ device: { deviceId: 'fake-tv', name: '[TV] Salon' }, rssi: -80, manufacturerData: { 117: dv([1]) } })
            cb({ device: { deviceId: 'fake-x', name: '' }, rssi: -90, manufacturerData: { 6: dv([1]) } })
          },
          stopLEScan: async () => {},
          connect: async (_id, cb) => {
            onDisconnect = cb
          },
          disconnect: async () => {},
          getServices: async () => [
            { uuid: DIS, characteristics: [{ uuid: '00002a24-0000-1000-8000-00805f9b34fb' }] },
            { uuid: FE86, characteristics: [{ uuid: '0000fe01-0000-1000-8000-00805f9b34fb' }, { uuid: '0000fe02-0000-1000-8000-00805f9b34fb' }] },
          ],
          read: async (_id, _s, c) => {
            if (c.startsWith('00002a24')) return dv([...new TextEncoder().encode('GT6 Pro')])
            if (c.startsWith('00002a26')) return dv([...new TextEncoder().encode('6.0.0.110')])
            throw new Error('absent')
          },
          write: async () => {
            if (mode === 'watch') setTimeout(() => watchNotify?.(dv(linkAnswer)), 100)
          },
          startNotifications: async (_id, _s, c, cb) => {
            if (c.startsWith('0000fe02')) {
              watchNotify = cb
              return
            }
            if (c.startsWith('00002a35')) {
              // tensiomètre : mesure du jour (mmHg, horodatée, pouls) puis, en mode « received », une ancienne et déconnexion
              const sf = (v) => [v & 0xff, (v >> 8) & 0x0f]
              const d = new Date()
              const ts = [d.getFullYear() & 0xff, d.getFullYear() >> 8, d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), 0]
              setTimeout(() => cb(dv([0x06, ...sf(127), ...sf(81), ...sf(96), ...ts, ...sf(63)])), 200)
              if (mode === 'received') {
                setTimeout(() => cb(dv([0x04, ...sf(122), ...sf(79), ...sf(93), ...sf(66)])), 400)
                setTimeout(() => onDisconnect?.(), 600)
              }
              return
            }
            let i = 0
            window.__fakeBleTimer = setInterval(() => {
              const rr = 960 + (i++ % 3) * 25
              cb(dv([0x10, 62 + (i % 2), rr & 0xff, rr >> 8]))
            }, 200)
          },
          stopNotifications: async () => clearInterval(window.__fakeBleTimer),
        }
      }, { mode: String(args.ble), linkAnswer })
    }
    if (args.phone) {
      // « Temps d'écran et sommeil » : faux plugin PhoneUsage (lu par src/services/phoneUsageSync.js).
      // --phone → accès accordé et activé ; --phone=ask → accès pas encore accordé (guide pas à pas).
      await context.addInitScript((mode) => {
        const granted = mode !== 'ask'
        try {
          localStorage.setItem('healthtrack_phone_usage', JSON.stringify({ enabled: true }))
        } catch {
          /* ignore */
        }
        const at = (d, h, m) => new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - d, h, m).getTime()
        const events = []
        for (let d = 9; d >= 0; d--) {
          for (const [h, m, mins] of [[3, 12, 1], [7, 5, 18], [12, 30, 40], [18, 10, 85], [22, 35, 55 + d * 3]]) {
            const t = at(d, h, m)
            if (t + mins * 60000 > Date.now()) continue
            events.push({ t, e: 'on' }, { t: t + 4000, e: 'unlock' }, { t: t + mins * 60000, e: 'off' })
          }
        }
        window.__healthtrackFakePhoneUsage = {
          checkAccess: async () => ({ granted, supported: true }),
          openAccessSettings: async () => {},
          queryScreenEvents: async () => ({ events }),
          // Temps par app (I116) : chaque session d'écran répartie entre quelques apps fictives.
          queryAppEvents: async () => {
            const cycle = ['com.instagram.android', 'com.whatsapp', 'com.google.android.youtube', 'com.example.notes']
            const appEvents = []
            for (let i = 0; i < events.length; i += 3) {
              const on = events[i].t
              const off = events[i + 2].t
              const step = (off - on) / cycle.length
              cycle.forEach((p, k) => appEvents.push({ t: on + k * step, e: 'fg', p }, { t: on + (k + 1) * step, e: 'bg', p }))
              appEvents.push({ t: off, e: 'off' })
            }
            return {
              events: appEvents,
              apps: {
                'com.instagram.android': { label: 'Instagram', category: -1 },
                'com.whatsapp': { label: 'WhatsApp', category: 4 },
                'com.google.android.youtube': { label: 'YouTube', category: 2 },
                'com.example.notes': { label: 'Notes', category: 7 },
              },
            }
          },
        }
      }, String(args.phone))
    }
    if (args.face) {
      // « Lecture du visage » : faux plugin FaceSense (lu par src/services/faceSense.js). Jamais de score.
      await context.addInitScript(([mode, play, unlockMode]) => {
        const on = mode !== 'off'
        try {
          localStorage.setItem('healthtrack_face_sense', JSON.stringify({ enabled: on }))
        } catch {
          /* ignore */
        }
        const status = {
          models: true, enabled: on, permission: true, running: on && mode !== 'stopped', batteryExempt: false,
          dayUnlocks: 14, dayBursts: 11, dayFaces: 8, timed: 11, sumCameraMs: 11 * 1350, sumInferenceMs: 11 * 120,
          lastOutcome: 'face', lastTrigger: 'unlock', lastOutcomeAt: Date.now() - 6 * 60000,
          outcomes: { face: 8, no_valid_frame: 3, 'skip:too_soon': 3 }, rejected: { no_face: 4, too_dark: 3, turned: 2 },
          startBattery: 82, battery: 76, manufacturer: 'samsung', model: 'SM-A566B', release: '16', sdk: 36, pending: 11,
          retries: 3, retryFaces: 2,
          // Cause de l'arrêt (I123) : --face=stopped → arrêtée par le téléphone, sans mise à jour ni redémarrage.
          startedAt: Date.now() - 5 * 3600000, lastUpdateAt: Date.now() - 26 * 3600000, bootAt: Date.now() - 50 * 3600000,
          // Modèle valence / éveil (étape 2) ; --face=nomodel : pas encore téléchargé.
          affectModel: mode !== 'nomodel', affectBursts: 6, affectLoadMs: 280, affectDownloadMs: 8400,
          // Duo (I126) : second modèle (MobileFaceNet) ; --face=nomodel : absent lui aussi.
          affectModel2: mode !== 'nomodel', affectDuoBursts: 4, affect2LoadMs: 110,
          resumeNotices: 1, resumeTaps: 1, resumeCheck: 'running', resumeCheckAt: Date.now() - 40 * 60000, resumeCheckTrigger: 'periodic',
          // Repérage du déverrouillage et accès caméra (signalement du 19/10 15:05) ; --face=blocked : caméra refusée.
          dayScreenOns: 19, dayPresents: 12, dayUnlock_user_present: 12, dayUnlock_keyguard: 2, lastUnlockAt: Date.now() - 6 * 60000,
          lastUnlockSource: 'user_present', lastScreenOnAt: Date.now() - 6 * 60000, cameraOp: 'foreground', startOrigin: 'app', starts: 3,
          attempts: JSON.stringify([
            { at: Date.now() - 30 * 60000, trigger: 'manual', source: 'test', outcome: 'face' },
            { at: Date.now() - 12 * 60000, trigger: 'unlock', source: 'keyguard', outcome: 'no_valid_frame' },
            { at: Date.now() - 6 * 60000, trigger: 'unlock', source: 'user_present', outcome: mode === 'blocked' ? 'camera:camera_disabled' : 'face',
              ...(mode === 'blocked' ? { detail: 'onError:3' } : {}) },
          ]),
        }
        // Variante play (--play) : pas de service, lectures à l'ouverture de l'app ; --face=reading : lecture en cours.
        // (intervalle de 30 min côté JS remis à zéro : la page est rechargée après le remplissage des données)
        if (play) localStorage.removeItem('healthtrack_face_app_open')
        if (play) Object.assign(status, { mode: 'app_open', running: false, dayAppOpens: 3, dayAppOpenFaces: 2, lastTrigger: 'app_open' })
        // Interrupteur de build faceUnlockPlay (POL-1b) : --face-unlock=off|on|paused → ligne « Aussi à chaque déverrouillage ».
        if (play && unlockMode) Object.assign(status, { unlockAvailable: true, unlock: unlockMode !== 'off', running: unlockMode === 'on' })
        // 11 rafales en attente (scores fictifs) sur 3 jours, rangées dans l'historique à l'affichage de la carte (I90)
        let bursts = Array.from({ length: 11 }, (_, i) => ({
          name: `capture-${i}-000.json`,
          json: JSON.stringify({ v: 1, at: Date.now() - (i + 1) * 5 * 3600000, trigger: i === 0 ? 'manual' : 'unlock', frames: 3, valid: i % 4 === 3 ? 0 : 3, values: { smile: 0.2 }, rejected: {}, ms: { camera: 1350, inference: 120 } }),
        }))
        window.__healthtrackFakeFaceSense = {
          status: async () => ({ ...status, pending: bursts.length }),
          list: async () => ({ bursts }),
          remove: async ({ names }) => {
            bursts = bursts.filter((b) => !names.includes(b.name))
            return { removed: names.length }
          },
          start: async (o) => {
            if (o?.unlock) Object.assign(status, { unlock: true, running: true })
            return { started: true, permission: true }
          },
          stop: async () => {},
          stopUnlock: async () => Object.assign(status, { unlock: false, running: false }),
          test: async () => {},
          requestBatteryExemption: async () => {},
          openNeverSleep: async () => ({ opened: 'samsung' }),
          prepareAffect: async () => ({ ready: mode !== 'nomodel', downloading: mode === 'nomodel' }),
          ...(play ? { readNow: () => new Promise((r) => setTimeout(() => r({ outcome: 'face' }), mode === 'reading' ? 600000 : 50)) } : {}),
        }
        // Sonde vocale (I124) : un A56 plausible, français téléchargeable mais pas encore installé.
        window.__healthtrackFakeVoiceProbe = {
          probe: async () => ({ sdk: 36, language: 'fr-FR', available: true, onDevice: true, supportFrom: 'on_device',
            defaultService: 'com.google.android.as', services: ['com.google.android.as', 'com.samsung.android.bixby.agent'],
            support: { installed: ['en-US'], pending: [], supported: ['fr-FR', 'de-DE'], online: [] }, errors: [] }),
        }
      }, [String(args.face), !!args.play, args['face-unlock'] ? String(args['face-unlock']) : null])
    }
    if (args['evening-note']) {
      await context.addInitScript((mode) => {
        let s = { enabled: mode === 'on', minuteOfDay: 21 * 60 + 40, notifications: true, nextAt: Date.now() + 3600000,
          pending: 0, asked: 5, answers: 4, check: 'asked', checkAt: Date.now() - 86400000 }
        window.__healthtrackFakeEveningNote = {
          status: async () => s,
          configure: async (o) => (s = { ...s, ...o }),
          requestNotifications: async () => ({ asked: true, notifications: true }),
          list: async () => ({ notes: [] }),
          remove: async () => ({ removed: 0 }),
        }
      }, String(args['evening-note']))
    }
    // Rappel de la portion d'une réintroduction (7b-2) : --portion-reminder=off (interrupteur éteint) | on.
    if (args['portion-reminder']) {
      await context.addInitScript((mode) => {
        if (mode === 'on') localStorage.setItem('halcya_portion_reminder', JSON.stringify({ enabled: true, minute: 12 * 60 }))
        window.__healthtrackFakePortionReminder = {
          schedule: async (o) => ({ count: o.items.length, notifications: true }),
          requestNotifications: async () => ({ asked: true, notifications: true }),
          takeOpen: async () => ({ open: false }),
        }
      }, String(args['portion-reminder']))
    }
    // Bilan du ventre du soir par notification (I170) : --gut-evening=off (proposition dans la carte) | on.
    if (args['gut-evening']) {
      await context.addInitScript((mode) => {
        let s = { enabled: mode === 'on', minuteOfDay: 20 * 60, notifications: true, nextAt: Date.now() + 3600000, pending: 0 }
        if (mode === 'on') localStorage.setItem('healthtrack_gut_evening', JSON.stringify({ enabled: true }))
        window.__healthtrackFakeGutEvening = {
          status: async () => s,
          configure: async (o) => (s = { ...s, ...o }),
          requestNotifications: async () => ({ asked: true, notifications: true }),
          list: async () => ({ notes: [] }),
          remove: async () => ({ removed: 0 }),
        }
      }, String(args['gut-evening']))
    }

    const page = await context.newPage()
    const report = { baseUrl, seeded: !args.empty, routes: [] }
    let current = null
    page.on('console', (msg) => {
      if (current && (msg.type() === 'error' || msg.type() === 'warning')) {
        current.console.push(`${msg.type()}: ${msg.text()}`)
      }
    })
    page.on('pageerror', (err) => current?.pageErrors.push(String(err?.stack || err)))

    // Base propre + données de démo injectées via le module de stockage de l'app.
    await page.goto(baseUrl, { waitUntil: 'load' })
    let entries = args.empty ? [] : generateDemoEntries({ illness: Boolean(args.radar), ...(startAt ? { now: startAt } : {}) })
    if (args['wellbeing-gap']) {
      // Saisie interrompue (vacances…) : pas de note de bien-être entre 9 et 4 jours avant aujourd'hui.
      const dayStart = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d }
      const from = dayStart(9)
      // --wellbeing-gap=week : jusqu'à avant-hier compris, il ne reste qu'hier et aujourd'hui dans la semaine
      // (Objectifs : « Pas assez de notes cette semaine pour un score », POLISH-SEMAINE-NOTEE)
      const to = dayStart(args['wellbeing-gap'] === 'week' ? 1 : 3)
      entries = entries.filter((e) => e.type !== 'wellbeing' || new Date(e.at) < from || new Date(e.at) >= to)
    }
    if (args['screen-sleep']) {
      // REFONTE-6c-9 : la nuit rangée au même jour qu'un écran tard (≥ 30 min entre 22 h et 4 h) dure 45 min de moins
      const late = new Set(entries.filter((e) => e.type === 'phone_usage' && e.payload.lateScreenMinutes >= 30).map((e) => e.payload.date))
      const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      for (const e of entries) {
        if (e.type === 'sleep' && e.payload.endDate && late.has(key(new Date(e.payload.endDate)))) e.payload.durationMinutes -= 45
      }
    }
    if (args.trial) {
      // Essai du sommeil commencé il y a N − 1 jours (jour N sur 10), tirage fixe 5 avec / 5 sans (REFONTE-6c-2) ;
      // --trial=12 : l'essai est fini, la page montre son bilan
      const n = Math.min(12, Math.max(1, Number(args.trial) || 8))
      const start = new Date(); start.setHours(9, 0, 0, 0); start.setDate(start.getDate() - (n - 1))
      const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      const flags = [true, false, false, true, true, false, true, false, true, false]
      const schedule = flags.map((w, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return { date: key(d), with: w } })
      // --trial-factor=alcohol : un facteur sans mesure, chaque lendemain compte (fourchette visible)
      const alcohol = args['trial-factor'] === 'alcohol'
      // --trial-factor=habit : « Méditation », répondue « Oui » les jours avec passés (sauf le 2e), « Non » les autres
      const habit = args['trial-factor'] === 'habit'
      // --trial-factor=late-screen : « Pas d'écran après 22 h », tenue lue dans l'écran tard des données de démo (REFONTE-6c-7)
      // --trial-factor=sleep-screen : la même consigne, proposée par le détail Sommeil, qui suit le sommeil (REFONTE-6c-9)
      const sleepScreen = args['trial-factor'] === 'sleep-screen'
      const lateScreen = args['trial-factor'] === 'late-screen' || sleepScreen
      // --trial-factor=steps : « Faire au moins 8 200 pas » ; --trial=1 : jour avec, la carte de l'Accueil dit les pas
      // du jour (« … pas jusqu'ici », POLISH-SIM-182b)
      const steps = args['trial-factor'] === 'steps'
      if (habit) {
        schedule.filter((d) => d.date < key(new Date())).forEach((d, i) => entries.push({ type: 'habit', source: 'app_habit',
          at: new Date(`${d.date}T12:01:00`).toISOString(), payload: { habit: 'meditation', label: 'Méditation', done: d.with && i !== 3 } }))
      }
      entries.push({ type: 'trial', source: 'app_trial', at: start.toISOString(), payload: {
        factor: alcohol
          ? { key: 'alcohol', label: 'Alcool', theme: 'nutrition', outcome: 'wellbeing', effect: -0.3, center: null, change: 0 }
          : sleepScreen
            ? { key: 'screen_late_minutes', label: 'Écran après 22 h', theme: 'sleep', outcome: 'sleep', effect: -1, center: null, change: 0 }
          : lateScreen
            ? { key: 'screen_late_minutes', label: 'Écran tard (veille au soir, 22 h–4 h)', theme: 'context', outcome: 'wellbeing', effect: -0.5, center: 45, change: 30 }
          : steps
            ? { key: 'steps', label: 'Pas', theme: 'activity', outcome: 'wellbeing', effect: 0.3, center: 6700, change: 1500 }
          : habit
            ? { key: 'habit_meditation', label: 'Méditation', theme: 'habit', outcome: 'wellbeing', effect: 0.6, center: 0.4, change: 1 }
            : { key: 'sleepMinutes', label: 'Sommeil', theme: 'sleep', outcome: 'wellbeing', effect: 0.4, center: 420, change: 30 },
        direction: alcohol || lateScreen ? 'less' : 'more', threshold: lateScreen ? 30 : steps ? 8200 : alcohol || habit ? null : 450, schedule, answers: {}, startedAt: start.toISOString(), endedAt: null,
        kept: false, removedAt: null, nudgedAt: null,
      } })
    }
    if (args['history-days']) {
      // Historique presque vide : seules les entrées des N derniers jours (aujourd'hui compris) restent (T3).
      const n = Math.max(1, Number(args['history-days']) || 2)
      const from = new Date(); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - (n - 1))
      entries = entries.filter((e) => new Date(e.at) >= from)
    }
    if (args['no-face']) {
      // Caméra jamais activée : aucune lecture du visage, les notes seules (POLISH-SIM-117, Tendances › Jour)
      entries = entries.filter((e) => e.type !== 'face_burst')
    }
    if (args['wellbeing-today']) {
      // Bien-être déjà noté aujourd'hui, il y a une heure (POLISH-SIM-92 : Agir vide ne redemande pas la note).
      // --wellbeing-today=low : « Bof » noté il y a une minute, la note la plus récente du jour (jour difficile,
      // POLISH-PILOU-JOUR-DIFFICILE : la jauge de Pilou dit « Près de vous »).
      const low = args['wellbeing-today'] === 'low'
      // --wellbeing-today=first : jour 1 d'une persona qui vient d'importer ses mesures. Rien de noté dans l'app
      // (sources app_*) ni de lecture du visage : la note du jour est la toute première. Sinon les notes du ventre
      // et des selles d'avant donnent au modèle des jours passés, et le bien-être a déjà sa courbe
      // (Tendances › Semaine, POLISH-SIM-218, PERSONAS-OUTIL-9).
      if (args['wellbeing-today'] === 'first') entries = entries.filter((e) => !String(e.source).startsWith('app_') && e.source !== 'face_sense')
      entries.push({ type: 'wellbeing', source: 'app_wellbeing', at: new Date(Date.now() - (low ? 60_000 : 3600_000)).toISOString(), payload: { score: low ? 1.25 : 4 } })
    }
    if (args.calibration) {
      // Début de la lecture du visage : une seule note de bien-être, hier (calibration de départ, 1 jour sur 3).
      const yesterday = new Date(); yesterday.setHours(0, 0, 0, 0); yesterday.setDate(yesterday.getDate() - 1)
      const today = new Date(); today.setHours(0, 0, 0, 0)
      entries = entries.filter((e) => e.type !== 'wellbeing' || (new Date(e.at) >= yesterday && new Date(e.at) < today))
    }
    if (args['pistes-summary'] === 'short-night') {
      // La nuit qui finit aujourd'hui raccourcie à 5 h 20 : « Nuit plus courte » touche la piste des nuits (TESTEUR-1d-3)
      const start = new Date(); start.setHours(0, 0, 0, 0)
      entries = entries.map((e) => (e.type === 'sleep' && new Date(e.payload?.endDate) >= start
        ? { ...e, payload: { ...e.payload, durationMinutes: 320 } } : e))
    }
    if (args['face-dense']) {
      // Déverrouillages fréquents : la première lecture du jour recopiée toutes les 6 min depuis 7 h, valence en
      // vague lente (données synthétiques, déterministes).
      const start = new Date(); start.setHours(0, 0, 0, 0)
      const model = entries.find((e) => e.type === 'face_burst' && new Date(e.at) >= start)
      if (model) {
        for (let t = start.getTime() + 7 * 3600000, k = 0; t < Date.now(); t += 6 * 60000, k++) {
          const values = { ...model.payload.values, valence: 0.1 + 0.25 * Math.sin(k / 9) + ((k * 37) % 11 - 5) / 60 }
          entries.push({ ...model, at: new Date(t).toISOString(), payload: { ...model.payload, values } })
        }
      }
    }
    const daysAgo = (n, h) => { const d = new Date(); d.setHours(h, 0, 0, 0); d.setDate(d.getDate() - n); return d }
    if (args.radar === 'explained') {
      // Check-in du matin avec « Voyage » chacun des jours simulés « malades » : radar expliqué.
      for (const n of [0, 1, 2]) {
        entries.push({ type: 'wellbeing', source: 'app_wellbeing', at: daysAgo(n, 8).toISOString(), payload: { score: 3, tags: ['travel'] } })
      }
    }
    if (args.cycle) {
      // Cycle (CYCLE-1b) : règles il y a 29 jours, puis hier et avant-hier (flux abondant, moyen), symptômes
      // d'hier ; aujourd'hui : 3e jour du cycle (données synthétiques).
      const period = (n, flow) => ({ type: 'cycle', source: 'app_cycle', at: daysAgo(n, 12).toISOString(), payload: { subtype: 'period', flow } })
      entries.push(period(29, 'medium'), period(28, 'light'), period(2, 'heavy'), period(1, 'medium'))
      // Une minute par symptôme, comme symptomEntry : l'import dédoublonne sur (source, date, type)
      const symptom = (n, symptom, minute) => ({ type: 'cycle', source: 'app_cycle', at: new Date(daysAgo(n, 12).getTime() + minute * 60000).toISOString(), payload: { subtype: 'symptom', symptom } })
      entries.push(symptom(1, 'cramps', 2), symptom(1, 'bloating', 4))
    }
    if (args['gut-links']) {
      // Bilans du soir du ventre (I170) chaque jour, gêne plus fréquente les jours avec de la banane : une piste
      // repas → ventre visible dans Analyses (données synthétiques, tirage déterministe).
      let seed = 4242
      const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648)
      for (let n = 74; n >= 1; n--) {
        const bilan = daysAgo(n, 21)
        const start = daysAgo(n, 0)
        const lactose = String(args['gut-links']).startsWith('lactose')
        const culprit = lactose ? /^(lait|yaourt)/i : /^banane/i
        // lactose-net : lien plus marqué (gêne presque chaque jour de lait, presque jamais sinon), pour un lien net
        // sur un groupe FODMAP et la ligne « À tester d'après vos analyses » du confort digestif (REFONTE-6e-2)
        const [pWith, pWithout] = args['gut-links'] === 'lactose-net' ? [0.95, 0.03] : [0.75, 0.15]
        const banana = entries.some((e) => e.type === 'food' && new Date(e.at) >= start && new Date(e.at) < bilan &&
          e.payload?.items?.some((it) => culprit.test(it.ingredient)))
        const level = rnd() < (banana ? pWith : pWithout) ? (rnd() < 0.5 ? 'pain' : 'discomfort') : 'calm'
        entries.push({ type: 'gut', source: 'app_gut', at: bilan.toISOString(), payload: { level, scope: 'day' } })
      }
    }
    if (args.fodmap) {
      // Réintroduction guidée (7b) : ventre calme les 8 derniers jours (bilans du soir), puis un test selon l'option.
      entries = entries.filter((e) => e.type !== 'gut' || new Date(e.at) < daysAgo(8, 0))
      for (let n = 8; n >= 1; n--) entries.push({ type: 'gut', source: 'app_gut', at: daysAgo(n, 21).toISOString(), payload: { level: 'calm', scope: 'day' } })
      const plans = {
        milk: { unit: 'ml', units: 'ml', amounts: [125, 250, 375] },
        wheat: { unit: 'tranche', units: 'tranches', amounts: [1, 2, 3] },
      }
      const test = (group, food, startN, doseDays) => ({
        type: 'fodmap_challenge', source: 'app_fodmap', at: daysAgo(startN, 8).toISOString(),
        payload: {
          group, food, plan: plans[food], startedAt: daysAgo(startN, 8).toISOString(), answers: [], restarts: 0,
          doses: doseDays.map(([n, h], i) => ({ day: i + 1, amount: plans[food].amounts[i], unit: plans[food].unit, at: daysAgo(n, h).toISOString() })),
        },
      })
      if (args.fodmap === 'day2') entries.push(test('lactose', 'milk', 1, [[1, 12]]))
      if (args.fodmap === 'question') {
        entries.push(test('lactose', 'milk', 1, [[1, 12], [0, 9]]))
        entries.push({ type: 'gut', source: 'app_gut', at: daysAgo(0, 14).toISOString(), payload: { level: 'discomfort' } })
      }
      if (args.fodmap === 'result') entries.push(test('fructans', 'wheat', 4, [[4, 12], [3, 12], [2, 12]]))
    }
    if (args['hrv-gap']) {
      // La montre n'envoie plus sa VFC depuis 4 jours (le reste continue d'arriver).
      const from = daysAgo(4, 0)
      entries = entries.filter((e) => e.payload?.subtype !== 'heartRateVariability' || new Date(e.at) < from)
    }
    if (args['weigh-in']) {
      // Une pesée ce matin, arrivée par Health Connect (POLISH-SIM-84 : ligne « Poids » d'Aujourd'hui).
      const at = new Date(); at.setHours(7, 30, 0, 0)
      entries.push({ type: 'weight', source: 'health_connect', at: at.toISOString(), payload: { valueKg: 72.4 } })
    }
    if (args['gut-moment']) {
      // Une « Gêne » notée il y a un quart d'heure par le bouton Digestion (POLISH-SIM-123 : à lancer avant 18 h,
      // avec --onboarding=gut ; Ma journée la cite sous la ligne du soir et dans « Déjà noté »).
      // =pain : une « Douleur » (POLISH-SIM-197 : Pilou « près de vous », jamais « ravi »)
      const level = args['gut-moment'] === 'pain' ? 'pain' : 'discomfort'
      entries.push({ type: 'gut', source: 'app_gut', at: new Date(Date.now() - 15 * 60_000).toISOString(), payload: { level } })
    }
    if (args['first-meal']) {
      // Un seul repas, noté aujourd'hui (POLISH-SIM-97 : Nutrition au premier jour dit « journée en cours »).
      const at = new Date(Math.max(new Date().setHours(0, 0, 0, 0), Date.now() - 3600_000))
      entries.push({ type: 'food', source: 'app_food', at: at.toISOString(), payload: { items: FIRST_MEAL_ITEMS, provider: 'gemini' } })
    }
    if (args['day-done']) {
      // Ma journée finie (refonte étape 3) : trois repas, la note de bien-être et le bilan digestif du jour.
      // À lancer le soir du fuseau (--tz) pour que les heures soient passées ; =partial : un repas et le bien-être.
      // Heures calculées dans le fuseau de la page, pas dans celui de ce script.
      const t = await page.evaluate(() => {
        const at = (h, m = 0) => { const d = new Date(); d.setHours(h, m, 0, 0); return d.toISOString() }
        return { start: at(0), m1: at(0, 10), w: at(0, 20), m2: at(11, 10), m3: at(16, 10), g: at(18, 5), h1: at(12, 1), h2: at(12, 4), h3: at(12, 30) }
      })
      entries = entries.filter((e) => e.at < t.start || !['food', 'wellbeing', 'gut'].includes(e.type))
      const meal = (at, dish) => ({ type: 'food', source: 'app_food', at, payload: { dish, items: FIRST_MEAL_ITEMS, provider: 'gemini' } })
      const partial = args['day-done'] === 'partial'
      entries.push(meal(t.m1, 'Yaourt et banane'), { type: 'wellbeing', source: 'app_wellbeing', at: t.w, payload: { score: 3.75 } })
      if (args.habits) {
        const habit = (at, id, label, done) => ({ type: 'habit', source: 'app_habit', at, payload: { habit: id, label, done } })
        entries.push(habit(t.h1, 'meditation', 'Méditation', true))
        if (!partial) entries.push(habit(t.h2, 'reading', 'Lecture', false), habit(t.h3, 'custom:marche-du-soir', 'Marche du soir', true))
      }
      if (!partial) {
        entries.push(meal(t.m2, 'Salade de lentilles'), meal(t.m3, 'Soupe de légumes'),
          { type: 'gut', source: 'app_gut', at: t.g, payload: { level: 'calm', scope: 'day' } })
      }
    }
    if (args.habits === 'history') {
      // Étape 4b : une réponse « Méditation » par jour noté, « oui » les jours de meilleure note (lien fabriqué pour
      // voir la ligne miel dans Objectifs), saisie le soir.
      const notes = entries.filter((e) => e.type === 'wellbeing' && typeof e.payload?.score === 'number')
      const median = notes.map((e) => e.payload.score).sort((a, b) => a - b)[Math.floor(notes.length / 2)]
      const seen = new Set()
      for (const e of notes) {
        const d = new Date(e.at)
        const day = d.toDateString()
        if (seen.has(day)) continue
        seen.add(day)
        d.setHours(12, 1, 0, 0)
        entries.push({ type: 'habit', source: 'app_habit', at: d.toISOString(), created_at: new Date(d.getTime() + 9 * 3600_000).toISOString(), payload: { habit: 'meditation', label: 'Méditation', done: e.payload.score >= median } })
      }
    }
    const seedResult = await page.evaluate(async (list) => {
      await new Promise((res) => {
        const req = indexedDB.deleteDatabase('HealthTrack')
        req.onsuccess = req.onerror = req.onblocked = () => res()
      })
      if (!list.length) return { inserted: 0 }
      const storage = await import('/src/storage/localHealthStorage.js')
      return storage.upsertEntries(list)
    }, entries)
    report.seed = seedResult

    let failed = false
    for (const [path, name] of routes) {
      current = { path, name, console: [], pageErrors: [] }
      try {
        await gotoRoute(page, baseUrl + path)
        await page.waitForTimeout(700)
        if (args.onboarding === 'aha' && path === '/bienvenue') {
          await page.locator('.onb-facts, .onb-note').first().waitFor({ timeout: 10000 })
        }
        if (args['food-analysis'] && path === '/food') {
          await page.locator('#gallery-upload').setInputFiles({ name: 'repas.png', mimeType: 'image/png', buffer: DEMO_PHOTO })
          await page.getByRole('button', { name: 'Analyser les ingrédients' }).click()
          if (args.play) {
            const accept = page.getByRole('button', { name: /J’accepte, analyser ce repas/ })
            await accept.waitFor({ timeout: 10000 })
            if (args['ai-consent'] !== 'ask') await accept.click()
          }
          if (!(args.play && args['ai-consent'] === 'ask')) {
            await page.getByLabel('Nom', { exact: true }).waitFor({ timeout: 10000 }) // nom du plat modifiable (POLISH-SIM-49)
          }
        }
        // « Décrire sans photo » n'est plus que sur « Nouveau repas » depuis le 29/11 (R29-REPAS-ANCIENNE-PAGE)
        if (args['meal-text'] && (path === '/food' || path === '/repas/nouveau')) {
          await page.getByRole('button', { name: /Décrire ou saisir sans photo/ }).click()
          await page.getByLabel('Décrivez votre repas').fill(MEAL_TEXT)
          if (args['meal-text'] !== 'form') {
            await page.getByRole('button', { name: /Remplir avec (Gemini|l’IA)/ }).click()
            if (args.play) await page.getByRole('button', { name: /J’accepte, analyser ce repas/ }).click()
            await page.getByLabel('Nom', { exact: true }).waitFor({ timeout: 10000 })
          }
          await page.evaluate(() => document.querySelector('.new-meal')?.scrollIntoView({ block: 'start' }))
          await page.waitForTimeout(500)
        }
        if (args.import && path === '/data') {
          // Sauvegarde de démo (+ une entrée illisible) choisie dans le sélecteur de fichier.
          const backup = {
            version: 1,
            exportedAt: new Date().toISOString(),
            entries: [...generateDemoEntries(), { type: 'food' }],
          }
          await page.locator('input[type="file"]').setInputFiles({
            name: 'healthtrack-export.json',
            mimeType: 'application/json',
            buffer: Buffer.from(JSON.stringify(backup)),
          })
          await page.getByRole('button', { name: 'Ajouter à mes données' }).waitFor({ timeout: 10000 })
          if (args.import === 'replace') await page.getByRole('button', { name: 'Remplacer mes données' }).click()
          await page.evaluate(() => document.querySelector('.import-preview')?.scrollIntoView({ block: 'start' }))
          await page.waitForTimeout(400)
        }
        if (args.disclosure) {
          // --disclosure=camera|usage|location : divulgation affichée avant la demande d'Android (jalon 3b)
          const trigger = { camera: 'Activer la lecture du visage', location: 'Utiliser ma position approximative' }[args.disclosure]
          // --disclosure=camera_unlock (avec --play --face --face-unlock=off) : l'interrupteur « Aussi à chaque déverrouillage »
          const button = args.disclosure === 'camera_unlock'
            ? page.getByRole('switch', { name: /Aussi à chaque déverrouillage/ })
            : trigger
            ? page.getByRole('button', { name: trigger })
            : page.locator('section', { hasText: 'Temps d’écran' }).getByRole('button', { name: 'Activer' })
          await button.first().evaluate((el) => el.scrollIntoView({ block: 'center' }))
          // (case à cocher masquée sous son interrupteur dessiné : clic direct sur l'élément)
          if (args.disclosure === 'camera_unlock') await button.first().evaluate((el) => el.click())
          else await button.first().click()
          await page.getByRole('dialog').waitFor({ timeout: 10000 })
          await page.waitForTimeout(300)
        }
        if (args['face-diag']) {
          // --face-diag : Diagnostic de la carte « Lecture du visage » déplié et centré (modèles, accord du duo…)
          await page.evaluate(() => {
            const d = [...document.querySelectorAll('details.connectors-more')].find((x) => x.querySelector('summary')?.textContent === 'Diagnostic')
            if (d) { d.open = true; d.scrollIntoView({ block: 'start' }) }
          })
          await page.waitForTimeout(300)
        }
        if (args.ble === 'watch' && args.connect === 'restored') {
          // --connect=restored : seulement la carte « À reconnecter » (le test de connexion n'est pas affiché hors diagnostic)
          await page.evaluate(() => document.querySelector('.watch-connect')?.scrollIntoView({ block: 'center' }))
          await page.waitForTimeout(300)
        } else if (args.ble === 'watch' || args.ble === 'watch-silent') {
          // le test vit sous « Dépannage », replié une fois la montre connectée
          await page.evaluate(() => document.querySelectorAll('details.watch-trouble, details.connectors-more').forEach((d) => (d.open = true)))
          const testButton = page.getByRole('button', { name: /^(Tester la connexion directe|Relancer le test)$/ }).first()
          await testButton.evaluate((el) => el.scrollIntoView({ block: 'center' }))
          await testButton.click()
          await page.getByRole('button', { name: 'Relancer le test' }).waitFor({ timeout: 30000 })
          // --setup : capture centrée sur l'assistant « Libérer et appairer la montre »
          await page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView({ block: 'start' }), args.connect ? '.watch-connect' : args.setup ? '.watch-setup' : '.watch-diag')
          await page.waitForTimeout(300)
        } else if (args.ble) {
          // « Capteurs Bluetooth » vit derrière « Ajouter une source » (POL-8, VC-25)
          const add = page.getByRole('button', { name: 'Ajouter une source' })
          if ((await add.count()) && (await add.getAttribute('aria-expanded')) === 'false') await add.click()
          await page.getByRole('button', { name: 'Rechercher autour de moi' }).click()
          await page.waitForTimeout(700)
          if (args.ble === 'measure') {
            await page.getByRole('button', { name: /Mesurer ma variabilité cardiaque/ }).click()
            await page.waitForTimeout(2500)
          }
          if (args.ble === 'receive' || args.ble === 'received') {
            await page.getByRole('button', { name: 'Recevoir la mesure' }).click()
            await page.waitForTimeout(1200)
          }
          await page.evaluate(() => document.querySelector('.ble-devices')?.scrollIntoView({ block: 'start' }))
          await page.waitForTimeout(300)
        }
        // Un bouton, ou à défaut un volet repliable (<summary>), un choix radio ou une case qui contient ce texte ; « A > B » clique A puis B.
        for (const target of args.click ? String(args.click).split(' > ') : []) {
          let button = page.getByRole('button', { name: target }).first()
          if (!(await button.count())) button = page.locator('summary', { hasText: target }).first()
          // radio ou case masqués sous leur libellé (choix Silver / Gold du paywall) : clic forcé
          let force = false
          if (!(await button.count())) (button = page.getByRole('radio', { name: target }).first()), (force = true)
          if (!(await button.count())) (button = page.getByRole('checkbox', { name: target }).first()), (force = true)
          // lien (« Autre chose > Décrire un repas », POLISH-SIM-25)
          if (!(await button.count())) (button = page.getByRole('link', { name: target }).first()), (force = false)
          if (await button.count()) {
            await button.click({ force })
            await page.waitForTimeout(700)
          }
        }
        // --meal-photo-cancel : appareil photo fermé sans photo depuis le bouton Repas (POLISH-SIM-17)
        if (args['meal-photo-cancel']) {
          await page.evaluate(() => document.querySelector('[data-testid="meal-photo-input"]')?.dispatchEvent(new Event('cancel')))
          await page.waitForTimeout(400)
        }
        // --scroll-end=.add-strip-row : fait défiler une rangée horizontale jusqu'au bout (cases cachées du bandeau d'ajout)
        if (args['scroll-end']) {
          await page.evaluate((sel) => document.querySelectorAll(sel).forEach((el) => { el.scrollLeft = el.scrollWidth }), String(args['scroll-end']))
          await page.waitForTimeout(300)
        }
        // --settle=2500 : laisse finir calculs et animations après les clics (visite guidée, ACC-8)
        if (args.settle) await page.waitForTimeout(Number(args.settle))
        // Tous les chevrons « détails » et volets <details> ouverts d'un coup (relecture des textes dépliés, SLOP-1b-8).
        if (args['open-details']) {
          await page.evaluate(() => {
            document.querySelectorAll('details').forEach((d) => { d.open = true })
            document.querySelectorAll('button[aria-label="Afficher les détails"]').forEach((b) => b.click())
          })
          await page.waitForTimeout(500)
        }
        if (args.phrase) {
          const field = page.getByLabel(/En une phrase/).first()
          if (await field.count()) {
            await field.fill(String(args.phrase))
            await field.evaluate((el) => el.scrollIntoView({ block: 'center' }))
            await page.waitForTimeout(300)
          }
        }
        if (args.search) {
          const field = page.locator('input.mei-search').first()
          if (await field.count()) {
            await field.fill(String(args.search))
            if (args['search-pick']) {
              // ajoute l'aliment proposé (POLISH-SIM-PESTO : portion par défaut), puis montre sa ligne
              await page.getByRole('option', { name: String(args['search-pick']) }).click()
              await page.waitForTimeout(300)
              await page.locator('.mei-row, li').filter({ hasText: String(args['search-pick']) }).last()
                .evaluate((el) => el.scrollIntoView({ block: 'center' }))
            } else {
              await field.evaluate((el) => el.scrollIntoView({ block: 'start' }))
            }
            await page.waitForTimeout(300)
          }
        }
        const file = join(outDir, `${name}.png`)
        await page.screenshot({ path: file, fullPage: !args.viewport })
        current.screenshot = file
        // Découpe en écrans successifs (plus lisibles qu'une capture très haute).
        const height = await page.evaluate(() => document.documentElement.scrollHeight)
        const vp = page.viewportSize()
        // La barre d'onglets fixe recouvre le bas du 1er écran : les écrans se chevauchent
        // de sa hauteur pour que ce qu'elle cache apparaisse en haut de l'écran suivant.
        const overlap = await page.evaluate(() => document.querySelector('.tabbar')?.getBoundingClientRect().height || 0)
        const step = vp.height - Math.round(overlap)
        current.tiles = []
        for (let k = 0; (k === 0 || k * step + overlap < height) && k < 12; k++) {
          const tile = join(outDir, 'tiles', `${name}-${k + 1}.png`)
          mkdirSync(dirname(tile), { recursive: true })
          const h = Math.min(vp.height, height - k * step)
          // Écrans suivants : barre masquée, sinon elle cache de nouveau le même contenu
          if (k === 1) await page.evaluate(() => document.querySelector('.tabbar')?.style.setProperty('visibility', 'hidden'))
          await page.screenshot({ path: tile, fullPage: true, clip: { x: 0, y: k * step, width: vp.width, height: h } })
          current.tiles.push(tile)
        }
        await page.evaluate(() => document.querySelector('.tabbar')?.style.removeProperty('visibility'))
        if (args.lang === 'en') current.frenchLeft = await page.evaluate(countFrench)
        current.overflowX = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
        )
        if (current.overflowX) current.overflowCulprits = await page.evaluate(findWideElements)
        current.textOverflow = await page.evaluate(findTextOverflow)
        current.a11y = await page.evaluate(findA11y)
        current.contrast = await page.evaluate(findContrast)
        current.sr = await page.evaluate(findScreenReader)
      } catch (e) {
        current.error = String(e?.message || e)
      }
      if (current.error || current.pageErrors.length) failed = true
      report.routes.push(current)
    }

    await browser.close()
    writeFileSync(join(outDir, 'report.json'), JSON.stringify(report, null, 2))

    console.log(`\nVérification visuelle — ${report.routes.length} page(s), données : ${report.seeded ? `démo (${seedResult?.inserted ?? 0} entrées)` : 'vides'}`)
    for (const r of report.routes) {
      const flags = [
        r.error ? `ÉCHEC: ${r.error}` : 'ok',
        r.pageErrors.length ? `${r.pageErrors.length} erreur(s) JS` : null,
        r.console.length ? `${r.console.length} msg console` : null,
        r.overflowX ? `DÉBORDEMENT HORIZONTAL${r.overflowCulprits?.length ? ` (${r.overflowCulprits.join(', ')})` : ''}` : null,
        r.textOverflow?.length ? `TEXTE QUI DÉBORDE (« ${r.textOverflow.join(' », « ')} »)` : null,
        r.a11y?.unnamed.length ? `SANS NOM ACCESSIBLE (${r.a11y.unnamed.join(', ')})` : null,
        r.a11y?.small.length ? `CIBLE < 44 px (« ${r.a11y.small.join(' », « ')} »)` : null,
        r.sr?.mute.length ? `CLIQUABLE MUET (${r.sr.mute.join(', ')})` : null,
        r.sr?.noH1 ? 'SANS TITRE H1' : null,
        r.contrast?.length ? `CONTRASTE FAIBLE (« ${r.contrast.join(' », « ')} »)` : null,
        r.frenchLeft?.count ? `${r.frenchLeft.count} mot(s) français restant(s) (ex. « ${r.frenchLeft.samples.join(' », « ')} »)` : null,
      ].filter(Boolean)
      console.log(`  ${r.path.padEnd(18)} ${flags.join(' · ')}${r.tiles ? `  (${r.tiles.length} écran(s))` : ''}`)
    }
    console.log(`Captures : ${outDir}/<page>.png et ${outDir}/tiles/<page>-<n>.png`)
    console.log(`Rapport : ${join(outDir, 'report.json')}`)
    process.exitCode = failed ? 1 : 0
  } finally {
    cleanup()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})

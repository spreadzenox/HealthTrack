# Run 28/11 18:30 — Les nuits de l'iPhone seul (PERSONAS-OUTIL-5)

**Type** : 🔧 (outil des personas, aucun code de l'app) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main 2fe9d68 (#1336) ; Build & Release, Tests, Play — AAB et émulateur A56 verts · **TestFlight** :
1381.1381 chez « Testeurs Halcya » (inchangé ; build du soir vers 21:20) · **Parité** : 70 % (33/47), inchangée

## État de départ
- Main vert. PR ouvertes : #51 (`cursor/*`, pas touchée) et #1334 (journal seul, relayée par l'orchestrateur) :
  laissée à l'orchestrateur, comme aux runs précédents.
- Pas de nouvelle réponse du propriétaire. Run de 18:30 : run de code (les runs « idées » sont à 08:30 et 20:30).

## Fait
- Dernier « À vérifier » ouvert de la synthèse des personas du 28/11 08:30 : « Sommeil sur iPhone seul », « Il faut
  vos nuits au moins un jour sur deux » alors que l'iPhone écrit des horaires de coucher dans Santé.
- Vérifié dans le code : le greffon Santé (`@capgo/capacitor-health`, `sleepStateFromValue`) rend `inBed` pour
  `HKCategoryValueSleepAnalysis.inBed` ; `HealthConnectConnector` garde `sleepState` ; `nightlySleep` (analyses) et
  `dailyJournal` comptent « au lit » à défaut de phases, comme une nuit mesurée (`sleepEstimated` faux). L'app n'a
  pas de défaut.
- Défaut de l'outil : `personaData.mjs` ne gardait aucune nuit pour `--equipment=phone` (et `phone-scale`), même avec
  `--store=appstore`. **PERSONAS-OUTIL-5** : sur iPhone, une plage `inBed` par nuit de la démo (couché 15 min plus tôt,
  levé 10 min plus tard), source « iPhone » (PERSONAS.md config. 2 : « horaires de coucher de l'iPhone
  seulement ») ; Android seul reste sans nuit ; les nuits sans montre de la démo restent sans plage (≈).
- Tests d'abord (`personaData.test.mjs`, 2 tests rouges puis verts, dont un qui passe les nuits par
  `buildDailyJournal` ; l'attente « --source garde la main » inclut désormais « iPhone » pour les horaires de coucher).

## Vérifications
- Outil rejoué : iPhone seul, jour 45, `--goals=care` : Objectifs › Votre bien-être, « Sommeil · 8 h 03 par nuit ·
  Pas assez net pour l'instant », plus de « Il faut vos nuits » :
  [capture](captures/2026-11-28-1830/iphone-seul-J45-bien-etre.png). 8 h 03 : temps au lit, plus long que le sommeil,
  ce que l'app ne peut pas savoir sans montre (attendu).
- Suite complète et build : voir la PR. Pas de capture de l'app à refaire (aucun code de l'app changé).
- iPhone : `app/scripts/persona/**` est exclu des chemins du build iOS : aucun build de Mac.

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; le 29 ou le 30/11, le message E.

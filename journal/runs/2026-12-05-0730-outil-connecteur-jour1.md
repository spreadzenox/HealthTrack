# 05/12 07:30 — L'outil des personas trouve Health Connect au jour 1 (PERSONAS-OUTIL-9, suite)

**Type** : 🧰 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **6e634b5** (#1449),
tous les workflows verts (Tests, Build & Release, Play — AAB ; émulateur en cours au début du run) · **Alpha** :
**101498** en examen chez Google · **TestFlight** : **1497.1497** approuvée, chez « Testeurs Halcya »
(IN_BETA_TESTING) ; 1473.1473 expirée par le nettoyage · **Parité** : 70 % (33/47, inchangée : outillage seul)

## Pourquoi
Rien de rouge sur main, aucune PR de la routine ouverte, pas de décision du propriétaire en attente de code ; le run
de 08:00 est un run « idées » qui fait passer des personas. Reste de PERSONAS-OUTIL-9 le plus utile avant lui : au
jour 1, le navigateur n'avait pas de Health Connect, l'accueil disait « pas sur ce téléphone » puis « Pour l'instant,
vous notez vous-même » alors que 30 jours de pas étaient injectés (POLISH-SIM-217, relevé trois fois).

## Ce qui a été fait
- **TestFlight** : relevé (essai de `ios-store-beta-expire.yml`) : 1497.1497 examen APPROVED, IN_BETA_TESTING. Nettoyage
  réel lancé (autorisation permanente du 09/11) : 1473.1473 expirée ; gardées 1244.1244 (version de l'App Store) et
  1497.1497.
- **Outil** (`scripts/persona/persona-browse.mjs`, `personaData.mjs`) : au jour 1, le connecteur simulé de l'accueil
  (`window.__healthtrackFakeHealthConnect`, déjà utilisé par `npm run visual -- --onboarding=sources`) est posé ; il
  demande l'accès comme le vrai, et « Ce que Halcya a trouvé » relit les mesures injectées. `--health=none` garde le
  téléphone sans Health Connect. Fonction `fakeHealthStore`, test rouge d'abord.
- **Parcours rejoué** (jour 1, téléphone seul, « Non, pas pour l'instant ») : temps 2 « Connecter Health Connect » puis
  « Connecté. » ([capture](captures/2026-12-05-0730/accueil-temps2-health-connect.png)) ; temps 3 « Pas (votre
  téléphone) », Samsung Health trouvé, 7 729 pas par jour sur 29 jours
  ([capture](captures/2026-12-05-0730/accueil-temps3-trouve.png)).
- **Relevé en passant** (POLISH-REVUE-6, au BACKLOG) : sans montre, « Ce que Halcya a trouvé » dit encore
  « Variabilité cardiaque : votre montre la mesure » et liste cœur au repos et tension « pas partagée ».
- Pas de changement dans l'app : pas de note de Nouveautés, pas de build iPhone (`app/scripts/persona/**` hors filtre).

## Vérifications
- `npm run test` vert ; `npm run lint` sans erreur.
- Captures lues. Une erreur `SecurityError` (localStorage sur la page vide avant la première adresse) sort au
  démarrage de l'outil : elle vient du script d'init du jour 1 déjà présent, sans effet sur l'app.

## Suite proposée
1. Merger cette PR une fois Tests vert.
2. Run « idées » de 08:00 : personas au jour 1 avec le connecteur ; POLISH-REVUE-6 à reproduire en test.
3. PERSONAS-OUTIL-9, reste : source Samsung avec Health Connect coupé (jour > 1), Apple Watch nommée.

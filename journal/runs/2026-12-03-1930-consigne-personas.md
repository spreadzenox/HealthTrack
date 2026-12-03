# 03/12 19:30 — consigne des personas garantie (PERSONAS-OUTIL-7) ; merge de #1421 refusé

**Type** : 🔧 (outil) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **9aeb83a** ;
release **v1016** (#1419, APK 35 716 097 octets) ; Alpha **101462** en examen chez Google · **TestFlight** :
1444.1444 chez les testeurs ; 1462.1462 en examen bêta depuis le 02/12 20:31 UTC (pas de nouveau relevé) ·
**Parité** : 70 % (33/47, inchangée : outil seulement)

## Pourquoi
main vert (Tests, émulateur, Play — AAB et Build & Release de b5dbbec et 9aeb83a verts), aucune PR « [Auto] »
ouverte. POLISH-SIM-198 et 186 attendent PROP-SIM-22 et PROP-SIM-20 ; l'étape prête suivante est l'outillage des
personas, PERSONAS-OUTIL-7 (deux agents partis sans le brief le 02/12). Elle ne coûte aucun build Mac : le chemin
`app/scripts/persona/**` est exclu du build iPhone.

## Ce qui a été fait
- `app/scripts/persona/consigne.mjs` : `buildConsigne` met en tête la persona (n°, nom et description de
  PERSONAS.md ; 4 et 5 retirées le 13/11 refusées), le matériel, le moment (jour 1 ou jour N) et une note facultative,
  puis le brief entier avec `__PORT__`, `OUTFILE` (chemin absolu du rapport) et `SIMID` substitués, « RAPPORT »
  intact. `checkConsigne` refuse un marqueur resté, un port absent des gestes, une consigne plus courte que le brief
  ou sans « RÈGLES STRICTES » / « RAPPORT ». La ligne de commande écrit le fichier et sort en erreur sinon.
- Pas de script npm : toucher `app/package.json` relancerait un build iPhone d'une heure (CI économe).
- Mode d'emploi dans `journal/simulations/README.md` ; BACKLOG (fait ; homonyme « faux greffon Santé » toujours
  ouvert) ; PRODUIT.md § 5.
- Crons : TestFlight (20:20 UTC) et Alpha (22:45 UTC) du 02/12 au soir toujours pas partis à 18:30 UTC ; seul
  « Votre avis » du 03/12 est parti (05:36 UTC). CD-CRON-RETARD inchangé.

## Vérifications
- Tests rouges d'abord (module absent), puis 7 verts (`consigne.test.mjs`).
- Essai réel : consigne de 3 910 caractères, 8 fois le port 7811, aucun marqueur ; `--persona=5` refusé (code 1).
- ESLint sans erreur sur les deux fichiers ; `npm run test` : 469 fichiers verts (4 894 tests) ; `npm run build` vert.
- `npm run visual -- --routes=/` : aucune erreur JS. Aucun écran touché : pas de capture à comparer ni de Nouveautés.
- PR **#1421** : 12 checks verts (Vitest, Build APK, relais, montre, perf, émulateurs API 28, 32, 34, 35, 36) ; pas
  de build iPhone (chemin exclu). À jour sur main 9aeb83a.
- ⛔ **Merge en squash refusé par les permissions de la session** (19:47). Rien contourné : #1421 reste prête.

## Suite proposée
1. Merger #1421 (squash) : run suivant, ou le propriétaire à la main.
2. Le run « idées » de 20:30 lance ses personas avec `consigne.mjs` (première utilisation réelle).
3. Ce soir : départ de TestFlight (21:20) et de l'Alpha (23:45) si les crons partent, ajout de la build à
   « Testeurs Halcya », expiration des anciennes.
4. Polish : POLISH-SIM-198 et 186 attendent PROP-SIM-22 et PROP-SIM-20.

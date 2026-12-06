# 06/12 07:30 — #1471 mergée ; l'outil des personas suit Xiaomi et l'image fixe (PERSONAS-OUTIL-10) ; heures de Mac S49

**Type** : 🔀🧰 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **97ae000** puis
**41c32a7** (#1471, journal), tous les workflows verts · **TestFlight** : **1521.1521** chez « Testeurs Halcya »
(inchangé) · **Alpha** : version du 05/12 partie le 06/12 à 03:30 UTC, verte · **Parité** : 70 % (33/47, inchangée :
outillage seulement)

## Pourquoi
Priorité (b) : #1471 (journal des runs de 05:30 et 06:30), verte, à jour sur main. Ensuite plus d'étape POLISH-SIM
ouverte (PROP-SIM-19, 22, 23, 24 attendent le propriétaire) : pris PERSONAS-OUTIL-10, petite étape d'outillage, juste
avant le run « idées » de 08:30 qui fera tourner deux personas. Dimanche : relevé des heures de Mac (CI-ECO-HEURES).

## Ce qui a été fait
- **#1471 mergée** (squash, 41c32a7), titre et texte écrits sans ligne d'attribution.
- `app/scripts/persona/personaData.mjs` : `NO_SPO2_SOURCES` ; avec `--source="Mi Fitness"`, la montre simulée
  n'envoie plus l'oxygène du sang (Xiaomi le mesure sans l'écrire dans Health Connect, PERSONAS.md config. 6). Zepp,
  Samsung Health et Huawei en direct inchangés.
- Vérifié : « Non disponible / Non demandé » dans Réglages › Sources au jour 1, après « Connecté. » à l'accueil, est un
  artefact de l'outil. Le faux Health Connect (`window.__healthtrackFakeHealthConnect`) ne sert qu'à l'accueil
  (`src/services/onboardingFlow.js`) ; Sources lit le vrai greffon, absent du navigateur. Rien à changer dans l'app.
- `journal/simulations/brief.md` : deux lignes « pas un défaut à relever » : l'étiquette d'état de Health Connect dans
  Sources, et l'îlot de Pilou en image fixe (cadeaux et croissance visibles, sans animation ni fleurs).
- Heures de Mac de la semaine S49 (`journal/outils/heures-mac.sh 2026-11-30 2026-12-06`, au 06/12 07:30) :
  **40,5 h**, soit 5,8 h par jour (cible 3 h) ; builds de PR 33,9 h (146 jobs), soir et TestFlight 6,1 h, manuels
  0,5 h. S48 : 62,4 h.

## Vérifications
- Tests d'abord : `personaData.test.mjs` (1 rouge avant le code), `consigne.test.mjs` ; 56 tests verts dans
  `scripts/persona/`. `npm run test` et `npm run build` : voir la PR.
- Aucun écran touché : ni capture ni note de Nouveautés. `app/scripts/persona/**` est exclu du build iPhone de PR
  (CI économe).

## Apprentissages / décisions
- Les heures de Mac baissent (62,4 → 40,5 h) mais restent près du double de la cible : 84 % viennent des builds de PR,
  un par PR prête. Regrouper davantage de petites étapes partageant les mêmes écrans dans une même PR reste le levier.

## Suite proposée
1. Merger la PR de ce run quand ses checks sont verts.
2. Run « idées » de 08:30 : deux personas avec le brief à jour (vérifier qu'aucune ne relève l'image fixe).
3. Soir du 06/12 : build iOS et TestFlight, puis Alpha de 23:45. Lundi 07/12 : archiver S49 dans `semaines/2026-S49.md`.
4. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19.

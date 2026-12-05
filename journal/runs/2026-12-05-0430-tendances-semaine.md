# 05/12 04:30 — Tendances › Semaine ne se vide plus après la première note de bien-être (POLISH-SIM-218)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main au départ **002be35**
(#1445), tous les workflows verts ; #1446 (journal) mergée à ce run · **TestFlight** : **1497.1497** (envoi du 04/12,
efb2fb8) ajoutée au groupe « Testeurs Halcya » et soumise à l'examen bêta (03:31 UTC) ; 1473.1473 reste chez les
testeurs · **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Priorité (b) : #1446, PR de journal du run précédent, verte et à jour : mergée. Puis l'examen bêta de la build du soir
(autorisation permanente), traitée par Apple depuis une heure. Ensuite le backlog : POLISH-SIM-218 (persona « Tout
mesurer », jour 1). POLISH-SIM-216 laissé : le seuil de 90 % vient de la maquette « Calories du jour » présentée au
propriétaire ; le changer est sa décision, pas un polish.

## Ce qui a été fait
- **Cause** : au jour 1, la première note de bien-être fait ouvrir Tendances en Jour avec le seul bien-être
  (`defaultTrendsView`, `hasWellbeing`). En touchant Semaine, le bien-être n'a pas encore sa courbe (3 jours) : aucune
  mesure choisie n'est affichable, et l'écran tombait sur « Choisissez une courbe » sans graphique.
- **Correctif** (`TrendsViewer.jsx`) : en Semaine ou en Mois, quand le seul choix est le bien-être et qu'il n'a de
  courbe ni en Semaine ni en Mois, la première courbe qui existe (les pas) reste affichée, avec au-dessus « Bien-être :
  la courbe arrive après 3 jours de mesures. ». Une mesure demandée explicitement (« Poids » de l'Accueil) garde son
  comportement (sélecteur et phrase d'attente, POLISH-SIM-151).
- Test `Trends.test.jsx` (POLISH-SIM-218), rouge avant le code.
- Nouveautés : `2026-12-05-0430-tendances-semaine.json`.

## Vérifications
- `npm run test` vert (469 fichiers, 4 917 tests) ; `npm run build` vert ; `npm run lint` sans erreur.
- Capture : l'outil visuel ne sait pas produire un jour 1 avec des pas et une seule note (les données de démo gardent
  des estimations du visage, même avec `--history-days=3 --wellbeing-gap=week --no-face`) ; la capture lue montre le
  cas courant inchangé ([capture](captures/2026-12-05-0430/tendances-semaine-demo.png)). Ajouté à PERSONAS-OUTIL-9.
- Aucun correctif iPhone sur ces fichiers (`iphone/patches/`, `iphone/overlay/`).
- Envois du 04/12 : TestFlight parti à 02:27 UTC (+6,1 h) ; « Play — Alpha » pas encore parti à 03:40 UTC (+4,9 h).

## Suite proposée
1. Build iPhone de la PR de ce run, lire la capture iPhone de Tendances, merger.
2. Relever l'examen bêta de 1497.1497 ; une fois approuvée, expirer les anciennes (ios-store-beta-expire.yml).
3. Relever l'Alpha du 04/12 ; POLISH-SIM-216 en proposition au propriétaire (seuil de 90 %), PERSONAS-OUTIL-9.

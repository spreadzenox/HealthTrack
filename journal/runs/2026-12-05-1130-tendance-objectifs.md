# 05/12 11:30 — POLISH-SIM-221 : Objectifs dit sur quoi porte la tendance

## Contexte
#1453 (POLISH-SIM-222, run de 10:30) avait tous ses checks verts, build iPhone compris : capture iPhone de
Tendances › Jour lue (« Bien-être 3,4/5 · votre note · estimation du jour 3,3 » ; « Confort digestif 5,0/5 · noté
« calme » · 2 notes · estimation du jour 4,2 »), branche à jour, mergée en squash (main 4ac214b, release v1039,
APK 35,7 Mo). Run de code : POLISH-SIM-221, relevé par les deux personas du 05/12 08:30.

## Constat
- La phrase de tendance d'Objectifs compare la moyenne des 3 derniers jours à celle des 4 d'avant, sur la courbe
  lissée du modèle. « Plutôt stable cette semaine » se lisait comme un jugement du jour, et la courbe lissée peut
  rester plate le lendemain d'une douleur notée.
- Pilou disait « Plutôt une bonne semaine. » dès que la tendance montait, même à 2,9/5 sous la moyenne habituelle.

## Ce qui a été fait
- `objectivesOverview.js` : « En hausse ces 3 derniers jours » / « Un peu en baisse ces 3 derniers jours » (la
  phrase dit sur quoi elle porte) ; « Plutôt stable cette semaine » se tait (tendance `null`) quand une note des
  3 derniers jours s'écarte d'au moins 1 point du score (`MARKED_NOTE`) ; chaque barre garde la note du jour
  (`note`) ; la carte porte `usual`, la moyenne des 30 derniers jours (même série que Tendances › Mois).
- `guide.js` (Pilou) : « Plutôt une bonne semaine. » seulement si le score n'est pas sous `usual`, sinon « Ça
  remonte ces derniers jours. » ; sans tendance nette, « Je regarde vos semaines avec vous. ».
- Tests `objectivesOverview.test.js`, `Ceremony7.test.jsx`, `Objectives.test.jsx`, rouges avant le code.
- Nouveautés : `2026-12-05-1130-tendance-objectifs.json`.

## Vérifications
- `npm run test`, `npm run lint`, `npm run build` : voir la PR.
- Captures (outil des personas, `--equipment=phone --goals=gut`) : jour 45
  [clair](captures/2026-12-05-1130/objectifs-tendance.png), [sombre](captures/2026-12-05-1130/objectifs-tendance-sombre.png)
  (« ↑ En hausse ces 3 derniers jours » sur les deux cartes) ; jour 14
  [« Plutôt stable » inchangé](captures/2026-12-05-1130/objectifs-stable-j14.png) quand aucune note ne s'écarte.
- iPhone : aucun correctif de `iphone/patches/` ne touche ces fichiers ; code partagé, PR en attente du build iPhone.

## Apprentissages / décisions
- Une phrase de tendance nomme sa fenêtre ; un « stable » calculé sur une courbe lissée ne doit pas contredire
  une note forte de la même période.

## Suite proposée
1. Build iPhone de la PR, lire la capture iPhone d'Objectifs, merger.
2. POLISH-SIM-223 (deux feuilles après un repas), POLISH-REVUE-6, POLISH-SIM-224, 225.

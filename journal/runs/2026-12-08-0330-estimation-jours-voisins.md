# 08/12 03:30 — Tendances : l'estimation à côté d'une note dit « avec les jours voisins » (POLISH-SIM-242)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **738d00e** vert
(Tests, émulateurs, Build & Release, Play — AAB) · **TestFlight** : **1540.1540** chez « Testeurs Halcya » (inchangé) ·
**Parité** : 70 % (33/47, inchangée)

## Pourquoi
Aucune PR de la routine ouverte, main verte, aucune nouvelle décision du propriétaire dans le prompt : priorité (e),
POLISH-SIM-242 (persona « Ventre, sans technique » J14 du 07/12 08:30 : « noté « douleur » · estimation du jour 2,4 »
lu comme « l'app ne me croit pas »). Pas un run « idées » (03:30).

Constat de démarrage : #1495 (POLISH-SIM-240, 241) a été mergée le 07/12 à 09:30 UTC, après son build iOS vert,
mais sans compte rendu ; aucun run entre 10:30 et ce run. Les envois du soir du 07/12 (Alpha, TestFlight) n'étaient
pas encore partis à 02:30 UTC : les jours précédents, le cron de GitHub les a lancés entre 01:40 et 03:50 UTC.

## Ce qui a été fait
- **D'où vient le 2,4** : c'est le point plein de la courbe, le confort digestif lissé par le modèle d'état
  (`method/stateSpace.js`, `digestionOwn` ou `digestion`) avec les jours voisins et les habitudes de la semaine ; ce
  n'est pas une moyenne des notes du jour. Le retirer ramènerait POLISH-SIM-207 (un point plein à 2,3 sous une
  fiche à 1,0, sans explication).
- **Correction** (`services/trendsData.js`, `curvePointNear`) : quand l'estimation s'écarte de la note et que le visage
  n'y entre pas, la ligne dit « estimation du jour 2,4 avec les jours voisins » (digestion, et bien-être noté avec
  moins de 3 lectures du visage) ; « avec le visage » inchangé. Mêmes mots que la ligne existante « estimé avec les
  jours voisins (il faut 3 lectures) ».
- `TrendsViewer.css` : `.trends-detail-range` alignée à droite avec `text-wrap: balance`, pour que la ligne plus longue
  ne laisse plus « voisins » seul sous la ligne (repli sans effet sur une WebView ancienne : retour à la ligne normal).
- Note de Nouveautés commune : `2026-12-08-0230-estimation-jours-voisins.json`.

## Vérifications
- `trendsData.test.js` : 7 attentes rouges avant (dont le nouveau cas POLISH-SIM-242), vertes après ; tests de
  `components/` et `Trends.test.jsx` verts. `npm run test` : 4 972 verts (473 fichiers) ; `npm run lint` sans erreur ;
  `npm run build` vert.
- `npm run visual -- --routes=/tendances --onboarding=gut --now=12:30 --click="Jour > Jour précédent"` en clair et
  `--dark` : « noté « douleur » · estimation du / jour 2,6 avec les jours voisins », deux moitiés alignées à droite
  ([clair](captures/2026-12-08-0330/tendances-jour-jours-voisins.png),
  [sombre](captures/2026-12-08-0330/tendances-jour-jours-voisins-sombre.png)) ; aucune erreur JS.

## Mac
Code embarqué changé : un build iOS de PR (PR ouverte en brouillon, passée « prête » une fois le journal poussé).

## Suite proposée
1. Merger cette PR quand ses checks sont verts (build iOS compris), captures iPhone de Tendances regardées.
2. Vérifier les envois du 07/12 au soir (Alpha, TestFlight) puis l'examen bêta de la nouvelle build.
3. POLISH-SIM-243 (détail du repas et Nutrition après « Ne pas compter les calories »).
4. Réponses du propriétaire attendues : POLISH-REVUE-16, PROP-SIM-22, PROP-SIM-19, PROP-SIM-23.

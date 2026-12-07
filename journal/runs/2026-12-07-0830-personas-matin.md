# 07/12 08:30 — deux personas du matin (run « idées »)

**Type** : 💡 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **4d2cc31** (#1493,
Tests et émulateurs verts ; 5c73862 : Build & Release v1070 et Play — AAB verts) · **Alpha** : 101539 partie le
07/12 à 03:50 UTC · **TestFlight** : **1540.1540** chez « Testeurs Halcya » (inchangé) · **Parité** : 70 % (33/47,
inchangée : journal seul)

## Pourquoi
Run de 08 h (heure de Paris) : sans code produit. Main vert, aucune PR « [Auto] » ouverte, `upstream.json` suit
HEAD (rien à avancer côté iPhone). Les étapes 1 à 15 de la refonte sont livrées ; restent les réponses du
propriétaire (POLISH-REVUE-16, PROP-SIM-19, 22). Donc les deux simulations quotidiennes de personas (décision C).

## Ce qui a été fait
- Tirage : « Prendre soin de soi, maigrir » (config 15, Samsung + Galaxy Ring, jour 1, `--equipment=watch-hrv
  --source="Samsung Health"`) et « Ventre, sans technique » (config 1, Samsung, jour 14, `--goals=gut`). Consignes
  par `consigne.mjs` (aucun marqueur), collées en entier, plus une ligne sur le sommeil estimé et le visage absents
  du téléphone simulé ; deux agents à accès visuel seul, environ 45 et 40 gestes. Captures brutes de l'outil
  retirées, seules les captures citées gardées.
- [Synthèse](../simulations/2026-12-07-0830-synthese.md) : **POLISH-SIM-240 à 243** au BACKLOG ; PROP-SIM-19, 22,
  23 et 24 relevées encore ; la feuille du repère de calories ouverte d'elle-même au premier repas revient chez une
  3ᵉ persona en deux jours, à porter au propriétaire avec PROP-SIM-23.

## Vérifications
- Captures lues : `trouve` (240 confirmé, et dans le code : `Onboarding.jsx:653`), `digestion-notee-encore-3`
  (241), `tendances-note-vs-estimation` (242), `popup-calories`, `objectifs-page`, `rapport-pdf-telecharge`,
  `bien-etre-sommeil`. 243 (« 423 kcal » après « Ne pas compter ») sans capture : à reproduire.
- Écarté : le PDF « téléchargé » sans partage est un artefact de la version web (`saveTextFile.js` ouvre la feuille
  de partage sur le téléphone).
- Journal seul : Tests de la PR à attendre avant merge ; pas de build iPhone (CI économe).

## Mac
Journal seul : aucun build iOS de PR.

## Suite proposée
1. Merger la PR de ce journal une fois Tests vert.
2. Run de code : POLISH-SIM-240 (test rouge d'abord, petit), puis 241 ; 242 et 243 commencent par reproduire.
3. Réponses du propriétaire attendues : POLISH-REVUE-16, PROP-SIM-22, PROP-SIM-19, PROP-SIM-23.

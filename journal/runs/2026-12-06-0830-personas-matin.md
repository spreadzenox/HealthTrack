# 06/12 08:30 — deux personas du matin (run « idées »)

**Type** : 💡 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **6d59a4d** (#1472,
Build & Release, Tests, émulateurs et Play — AAB verts) · **Alpha** : envoi du 05/12 parti à 03:30 UTC (vert) ·
**TestFlight** : **1521.1521** chez « Testeurs Halcya » · **Parité** : 70 % (33/47, inchangée : journal seul)

## Pourquoi
Run de 08 h (heure de Paris) : sans code produit. Main vert, aucune PR « [Auto] » ouverte, `upstream.json` suit
HEAD (rien à avancer côté iPhone). Les étapes 1 à 15 de la refonte sont livrées ; restent les réponses du
propriétaire (PROP-SIM-19, 22). Donc les deux simulations quotidiennes de personas (décision C).

## Ce qui a été fait
- Tirage : « Tout mesurer » (config 1, Android seul, Samsung, jour 14) et « Stressé et pressé » (config 1, Pixel,
  Google Fit, jour 45, `--notes=few`). Consignes par `consigne.mjs` (aucun marqueur), collées en entier ; deux agents
  à accès visuel seul, environ 45 et 34 gestes.
- [Synthèse](../simulations/2026-12-06-0830-synthese.md) : **POLISH-SIM-230 à 236** au BACKLOG ; PROP-SIM-24
  relevée encore ; sommeil et visage écartés (absents de la version web).

## Vérifications
- Captures lues : `accueil-agir-vide`, `agir-piste`, `accueil-plus-rien-a-faire` (230 et 231 confirmés),
  `accueil-apres`, `tendances-pas` (232 et 233 à reproduire).
- Journal seul : Tests de la PR à attendre avant merge ; pas de build iPhone (CI économe).

## Suite proposée
1. Merger la PR de ce journal une fois Tests vert.
2. Run de code : POLISH-SIM-230 (reproduire `--day=45 --equipment=phone --goals=stress --notes=few`, test rouge
   d'abord), puis 231, 232.
3. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19.

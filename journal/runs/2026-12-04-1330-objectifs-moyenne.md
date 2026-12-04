# 04/12 13:30 — #1434 mergée ; « Moyenne de vos 7 derniers jours » sous le score (POLISH-REVUE-3)

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **dbecdbd** (#1434) ;
Build & Release en cours au moment du compte rendu (dernière release publiée : v1025, APK 35 717 693 octets) ·
**TestFlight** : **1473.1473** chez « Testeurs Halcya » (inchangé) · **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Priorité (b) : #1434 (POLISH-SIM-210) restée ouverte, tous ses checks verts, build iPhone compris. Ensuite, aucune
étape du backlog codable sans réponse (POLISH-SIM-186 attend PROP-SIM-20, POLISH-SIM-198 attend PROP-SIM-22) : revue
en captures de la version du jour, comme à 05:30 et 07:30.

## Ce qui a été fait
- **#1434 mergée** (squash, dbecdbd) après lecture des captures de Nutrition : Android
  (`captures/2026-12-04-1230/nutrition-kcal.png`, « ≈ 168 kcal aujourd'hui ») et iPhone
  (`iphone-16e-demo-clair-nutrition.png`, « ≈ 573 kcal/j en moyenne »). Branche à jour sur main ; vérifié qu'aucun
  écran n'affiche `energy_kcal` sans arrondi (`DigestBlock` arrondit, `analysisEngine` calcule).
- Revue `--dark` de /recommendations, /recommendations/ventre, /nutrition, /settings, /food :
  - **POLISH-REVUE-3** (`Objectives.jsx`) : « Moyenne de vos 7 derniers jours » était sous les 7 barres de chaque
    jour, lue comme leur légende. Elle suit maintenant le chiffre et sa fourchette, avant la tendance et les barres.
  - **POLISH-REVUE-4** noté au BACKLOG sans changement : « Vos repas » montre 560 + 224 kcal et « ≈ 783 kcal » pour
    le mercredi. Le total du jour est la somme exacte arrondie une fois (choix gardé par POLISH-SIM-210) ; le changer
    toucherait quatre calculs ensemble. À reprendre seulement si une persona le relève.
- Nouveautés : `2026-12-04-1330-objectifs-moyenne.json` (commune aux deux magasins, aucun correctif iPhone touché).

## Vérifications
- Test rouge d'abord (`Objectives.test.jsx` : la mention suit la fourchette et précède les barres), puis vert.
- `npm run test`, `npm run lint`, `npm run build` : voir la PR.
- `npm run visual -- --routes=/recommendations` : aucune erreur JS
  ([capture](captures/2026-12-04-1330/objectifs-moyenne.png)).

## Suite proposée
1. Merger la PR de ce run après son build iPhone (capture iPhone d'Objectifs).
2. PROP-SIM-22 toujours en tête du résumé ; POLISH-SIM-186 et 198 attendent les réponses.
3. Ce soir : TestFlight et Alpha du soir.

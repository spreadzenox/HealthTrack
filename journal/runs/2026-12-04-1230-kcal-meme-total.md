# 04/12 12:30 — #1433 mergée ; les calories du jour arrondies une seule fois (POLISH-SIM-210)

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **176acf7** (#1433) ;
release **v1025** (APK 35 717 693 octets) · **TestFlight** : **1473.1473** chez « Testeurs Halcya » (inchangé) ·
**Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Priorité (b) : #1433 (POLISH-SIM-207) restée ouverte, tous ses checks verts, build iPhone compris. Puis la suite
proposée : POLISH-SIM-210 (reproduire avant de coder).

## Ce qui a été fait
- **#1433 mergée** (squash, 176acf7) après lecture des captures de la fiche du jour : Android
  (`tendances-jour-estimation.png`, « noté « douleur » · estimation du jour 2,6 ») et iPhone
  (`iphone-16e-demo-clair-tendances-jour-veille.png`, « votre note · estimation du jour 3,3 »). Branche à jour sur
  main. Build & Release vert : **v1025**, APK 35,7 Mo.
- **POLISH-SIM-210** (`nutritionKPIs.js`) : cause trouvée, un double arrondi. `computeTotalsFromItems` arrondissait le
  total des kcal au dixième, puis Nutrition (`formatNutrientAmount`) et « Vos apports jusqu'ici » (`DigestBlock`) à
  l'unité : 143,4975 → 143,5 → 144, alors que Ma journée (`mealKcal`) arrondit une fois la somme exacte (143). Les
  kcal restent exactes dans les totaux ; les autres nutriments gardent leur dixième (rien d'autre ne change).
- Nouveautés : `2026-12-04-1230-kcal-meme-total.json` (commune aux deux magasins, aucun correctif iPhone touché).

## Vérifications
- Test rouge d'abord (`nutritionKPIs.test.js` : 90,25 g d'abat à 159 kcal/100 g → 143 des deux côtés), puis vert.
- `npm run test` : 469 fichiers, 4 908 tests verts ; `npm run lint` : 0 erreur ; `npm run build` vert.
- `npm run visual -- --empty --routes=/ma-journee,/nutrition --first-meal --light` : aucune erreur JS ; Nutrition
  affiche « ≈ 168 kcal aujourd'hui » en entier ([capture](captures/2026-12-04-1230/nutrition-kcal.png)).

## Suite proposée
1. Merger la PR de ce run après son build iPhone (capture iPhone de Nutrition).
2. Suite du backlog (POLISH-SIM-198, 186) ; PROP-SIM-22 toujours en tête du résumé.
3. Ce soir : TestFlight et Alpha du soir.

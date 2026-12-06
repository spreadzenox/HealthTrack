# 06/12 04:30 — Les cadeaux de la première semaine se voient sur l'image fixe (POLISH-SIM-228b)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **ddc10c9**, tous les
workflows verts ; Alpha du 05/12 partie à 03:30 UTC (succès, cron en retard) · **TestFlight** : 1521.1521 soumise à
l'examen bêta (run de 03:30) · **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Priorité (b) : la PR #1470 du run de 03:30 était en brouillon et proposait d'y ajouter POLISH-SIM-228b pour partager
un seul build iPhone. Au jour 1, la bulle dit « Un arbuste pour l'îlot ! » mais, au palier « bas » (téléphone lent,
Chromium des personas), l'îlot est une image fixe sans cadeaux.

## Ce qui a été fait
- `scripts/companion/render-gift-stills.mjs` : pour l'îlot nu des 4 saisons, le soir et la nuit, rend la scène du
  banc avec et sans chaque cadeau (nouveau paramètre `cadeaux=` de `banc.js`) au cadrage des images fixes, et ne garde
  que les pixels qui changent. 42 calques WebP de 1 à 3 Ko dans `src/companion/scene/stills/cadeaux/` ; l'écharpe et
  le papillon suivent Pilou là où il est (nuit comprise).
- `stills.js` : `giftLayerKeys(image, cadeaux)` donne les calques dans l'ordre des jours, rien au-delà de 30 jours.
- `CompanionScene.jsx` : les cadeaux reçus (`gift:placed`, rejoué) se posent sur l'image fixe, en fondu de 400 ms
  (aucun en mouvements réduits), décoratifs (`aria-hidden`).
- Tests d'abord : `stills.test.js` (ordre = `GIFT_ITEMS`, chaque calque existe) et `CompanionScene.test.jsx` (palier
  bas + cadeau reçu → calques). Nouveautés : `2026-12-06-0430-cadeaux-image-fixe.json`.
- **Tranché** : rien au-delà de 30 jours (l'îlot voisin change le cadrage, l'arbuste y devient arbre).

## Vérifications
- Composition image fixe + 7 calques relue (printemps-été, nuit) : cadeaux nets, aux places de la 3D, sans halo.
- Composition hiver, soir, nuit : [capture](captures/2026-12-06-0430/calques-hiver-soir-nuit.png).
- Vraie app au jour 3, la nuit, dans le navigateur des personas (palier bas) : arbuste et lanterne sur l'image fixe
  ([capture](captures/2026-12-06-0430/j3-avant-ouvrir.png)) ; « Ouvrir » : « Une écharpe pour Pilou ! » et l'écharpe
  paraît sur Pilou endormi ([capture](captures/2026-12-06-0430/j3-echarpe-image-fixe.png)).
- `npm run test` : 469 fichiers verts (3 sautés), 4 945 tests ; `npm run build` vert ; eslint propre sur les fichiers
  touchés. Ajouté à la PR #1470, passée en « prête » pour son seul build iPhone.

## Apprentissages / décisions
- Un calque « avec moins sans » rendu par la vraie scène garde l'occlusion et les ombres sans modéliser quoi que ce
  soit à part : utile pour tout ce qui doit apparaître sur une image fixe.

## Suite proposée
1. Build iPhone de #1470 (passée en « prête »), captures, merge.
2. Relever l'examen bêta de 1521.1521, puis expirer les anciennes builds.
3. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19.

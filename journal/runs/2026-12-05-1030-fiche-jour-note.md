# 05/12 10:30 — La fiche du jour montre la note, bien-être et digestion (POLISH-SIM-222)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main au départ **e479606**
(#1452 mergée), tous les workflows verts · **TestFlight** : **1497.1497** chez « Testeurs Halcya » (inchangé) ·
**Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Aucune PR de la routine ouverte, main vert (#1452, POLISH-SIM-220, mergée entre les deux runs). Run de code :
POLISH-SIM-222, relevé par « Ventre et données » au jour 14 (`detail-jour.png`) : dans la fiche d'un jour de
Tendances, le grand chiffre du bien-être était l'estimation (3,2 pour une note de 3,4), celui du confort digestif la
note (1,0, estimation 2,4 à côté).

## Ce qui a été fait
- `trendsData.js` : `detailValue` rend la note du bien-être dès qu'il y en a une, même avec 3 lectures du visage ou
  plus (avant : l'estimation). Même règle que la digestion : la note quand il y en a une, l'estimation sinon.
- `detailSource` : un jour noté dit « votre note » et, si l'estimation s'en écarte, « · estimation du jour 3,2 avec
  le visage » (les mots de la légende, comme « noté « douleur » · estimation du jour 2,4 »).
- Retiré : `noteText` (UPG-6, POLISH-SIM-90 : « vous avez noté 2,6 · estimé avec le visage »), sans usage maintenant
  que la note est le grand chiffre ; son test dans `trendsDay.test.js` aussi.
- Tests `trendsData.test.js` (POLISH-SIM-222), rouges avant le code.
- Nouveautés : `2026-12-05-1030-fiche-jour-note.json`.

## Vérifications
- `npm run test` vert (4 919 tests) ; `npm run lint` sans erreur ; `npm run build` vert ; `npm run visual` lancé.
- Captures lues (outil des personas, `--day=14 --equipment=phone --goals=gut`, jour du 04/12) :
  [clair](captures/2026-12-05-1030/fiche-jour-note.png), [sombre](captures/2026-12-05-1030/fiche-jour-note-sombre.png) :
  « Bien-être 3,4 /5 · votre note · estimation du jour 3,2 avec le visage » ; « Confort digestif 1,0 /5 · noté
  « douleur » · estimation du jour 2,4 ».
- iPhone : `iphone/upstream.json` suit HEAD, aucun correctif touché ; la PR attend « iOS — build simulateur ».

## Apprentissages / décisions
- Une fiche qui met côte à côte deux mesures leur doit la même règle pour le grand chiffre ; l'autre valeur se dit
  en petit, avec les mots de la légende.

## Suite proposée
1. Build iPhone de la PR, lire la capture iPhone de Tendances › Jour, merger.
2. POLISH-SIM-221 (« Plutôt stable » malgré une douleur), 223 (deux feuilles après un repas), POLISH-REVUE-6.

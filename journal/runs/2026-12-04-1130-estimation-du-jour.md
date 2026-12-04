# 04/12 11:30 — #1432 mergée ; Tendances › Jour nomme la note et l'estimation (POLISH-SIM-207)

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **5f11aa3** (#1432) ;
release **v1024** (APK 35 717 569 octets) · **TestFlight** : **1473.1473** chez « Testeurs Halcya » (inchangé) ·
**Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Priorité (b) : #1432 (POLISH-SIM-211) restée ouverte, tous ses checks verts, build iPhone compris, branche à jour sur
main. Puis la suite du backlog : POLISH-SIM-207 (codable sans réponse du propriétaire ; 210 reste à reproduire).

## Ce qui a été fait
- **#1432 mergée** (squash, 5f11aa3) après lecture de la capture Android de la feuille et de la capture iPhone de
  Ma journée (`iphone-16e-vide-ma-journee.png` : la feuille elle-même n'est pas capturée côté iPhone ; changement de
  texte seul, code partagé). Build & Release vert : **v1024**, APK 35,7 Mo ; Tests et Play — AAB verts.
- **POLISH-SIM-207** (`trendsData.js`) : relu avec POLISH-SIM-188 (le chiffre d'un jour noté reste la note) et
  POLISH-REVUE-2 (lectures du visage, inchangé). Nouveau `curvePoint` : quand le point plein de la courbe (estimation
  lissée) s'écarte de la note à un dixième près, `detailSource` l'ajoute avec les mots de la légende :
  « noté « douleur » · estimation du jour 2,6 », « votre note · estimation du jour 2,2 » (bien-être noté avec moins
  de 3 lectures du visage). Égaux au dixième : rien n'est ajouté.
- Nouveautés : `2026-12-04-1130-estimation-du-jour.json` (commune aux deux magasins, aucun correctif iPhone touché).

## Vérifications
- Test rouge d'abord (`trendsData.test.js` : 5 attentes nouvelles ou changées), puis vert.
- `npm run test` : 469 fichiers, 4 907 tests verts ; `npm run lint` : 0 erreur ; `npm run build` vert.
- `npm run visual -- --routes=/tendances --onboarding=gut --now=12:30 --click="Jour > Jour précédent"` (clair et
  `--dark`) : fiche du 3 décembre lue, la ligne tient sur une ligne ([clair](captures/2026-12-04-1130/tendances-jour-estimation.png),
  [sombre](captures/2026-12-04-1130/tendances-jour-estimation-sombre.png)) ; aucune erreur JS.

## Suite proposée
1. Merger la PR de ce run après son build iPhone (capture iPhone de Tendances).
2. POLISH-SIM-210 (reproduire avec le repas de la persona).
3. Ce soir : TestFlight et Alpha du soir.

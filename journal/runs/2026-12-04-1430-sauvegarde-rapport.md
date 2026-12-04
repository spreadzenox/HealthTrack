# 04/12 14:30 — #1435 mergée ; le rapport PDF de Sauvegarde perd la couleur de la digestion (POLISH-REVUE-5)

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **1108049** (#1435) ;
release **v1027** (APK 35 717 965 octets) ·
**TestFlight** : **1473.1473** chez « Testeurs Halcya » (inchangé) · **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Priorité (b) : #1435 (POLISH-REVUE-3) restée ouverte, tous ses checks verts, build iPhone compris. Ensuite, aucune
étape du backlog codable sans réponse (POLISH-SIM-186 attend PROP-SIM-20, POLISH-SIM-198 attend PROP-SIM-22) : revue
en captures `--play` d'écrans peu revus aujourd'hui (/data, /plus, /agir, /connectors, /reintroduction).

## Ce qui a été fait
- **#1435 mergée** (squash, 1108049) après lecture des captures d'Objectifs : Android
  (`captures/2026-12-04-1330/objectifs-moyenne.png`) et iPhone (`iphone-16e-demo-clair-recommendations.png` de
  `captures/pr-1435`) : « Moyenne de vos 7 derniers jours » sous le chiffre des deux côtés. Branche à jour sur main.
  Build & Release vert, release v1027.
- **POLISH-REVUE-5** (`DoctorReportCard.jsx`, `Data.jsx`) : dans Réglages › Sauvegarde, la carte « Rapport PDF pour mon
  médecin » avait le fond pêche et le titre brun de la digestion entre des blocs neutres (Exporter, Importer,
  Supprimer). Sur cette page la couleur n'a pas ce sens (le rapport couvre aussi le bien-être ; retours du 06/11 :
  même apparence = même type d'information). Nouvelle option `tone="neutral"` : la carte prend l'allure d'un
  `data-block` (titre `section-title`, texte `data-hint`). Dans « Votre confort digestif », elle garde le pêche.
- Nouveautés : `2026-12-04-1430-sauvegarde-rapport.json` (commune aux deux magasins, aucun correctif iPhone touché).
- Revue sans autre constat : Réglages, Agir (vide), Sources, Réintroduction (verrou premium).

## Vérifications
- Test rouge d'abord (`DoctorReportCard.test.jsx` : pêche par défaut, neutre avec `tone="neutral"`), puis vert.
- `npm run test` : 469 fichiers verts (3 ignorés), 4 910 tests ; `npm run lint` : 0 erreur ; `npm run build` vert.
- `npm run visual -- --play --routes=/data` clair et `--dark` : aucune erreur JS
  ([capture claire](captures/2026-12-04-1430/sauvegarde-rapport-clair.png)).

## Suite proposée
1. Merger la PR de ce run après son build iPhone (capture iPhone de Sauvegarde, si elle existe).
2. PROP-SIM-22 toujours en tête du résumé ; POLISH-SIM-186 et 198 attendent les réponses.
3. Ce soir : TestFlight et Alpha du soir.

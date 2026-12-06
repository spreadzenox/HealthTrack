# 06/12 13:30 — #1476 mergée ; les jours sous les barres d'Objectifs (POLISH-SIM-234)

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **d5059d9** (#1476,
Build & Release vert, release **v1057**, APK 35 747 917 octets) · **Alpha** : envoi du 05/12 parti à 03:30 UTC (vert) ·
**TestFlight** : **1521.1521** chez « Testeurs Halcya » (rien de nouveau avant le build du soir) · **Parité** : 70 %
(33/47, inchangée : code partagé)

## Pourquoi
Priorité (b) : #1476 (POLISH-SIM-233) était prête, tous ses checks verts, build iPhone compris (11:43 → 12:23 UTC), à
jour sur main. Ensuite l'étape suivante du BACKLOG : POLISH-SIM-234.

## Ce qui a été fait
- **#1476 mergée** (squash, d5059d9), titre et texte écrits sans ligne d'attribution. Avant le merge : diff relu,
  captures du détail d'un jour de Tendances lues des deux côtés : iPhone `iphone-16e-demo-clair-tendances-jour-veille.png`
  (branche `captures/pr-1476`) et Android `tendances-detail-jour.png` : « Bien-être 3,0 /5 · votre note » (la colonne
  garde une décimale comme les autres mesures ; « Vos saisies » dit « 3 / 5 »).
- **POLISH-SIM-234** (Tout mesurer J14, `pistes-ventre.png`) :
  - le lien qui suit « Votre note d'aujourd'hui débloque votre premier score » disait « Voir dans Objectifs » alors que
    la page est déjà sous Objectifs (lien retour en haut). Il dit maintenant où est le score : « … premier score, sur
    la carte d'Objectifs. Voir votre score » (même destination : la carte de la vue d'ensemble) ;
  - les 7 barres des cartes d'Objectifs portent l'initiale de leur jour (L … D, d'après la date locale de chaque
    barre ; la dernière est aujourd'hui). Pas de valeur au toucher : la carte entière est un lien vers « Ce qui va
    avec » ; la valeur de chaque jour est dans Données › Tendances.
- Tests rouges d'abord : `Objectives.test.jsx` (initiales, dernier = aujourd'hui), `Recommendations.test.jsx` (texte et
  nom du lien). Nouveautés : `2026-12-06-1330-jours-objectifs.json`. Aucun correctif de `iphone/patches/` ne touche
  `Objectives.jsx`, `Objectives.css` ni `Recommendations.jsx`.

## Vérifications
- `npm run test` : 469 fichiers verts (3 sautés), 4 954 tests ; `npm run lint` sans erreur ; `npm run build` vert.
- `npm run visual -- --routes=/recommendations --onboarding=gut` vert, clair et `--dark` : initiales sous les barres,
  lisibles dans les deux thèmes ([capture](captures/2026-12-06-1330/objectifs-jours.png)).
- PR : brouillon pendant le travail, puis « prête » pour un seul build iPhone.

## Apprentissages / décisions
- Un lien ne nomme pas l'endroit d'où l'on vient : il nomme ce qu'on y trouve (« Voir votre score »).

## Suite proposée
1. Merger la PR de ce run dès son build iPhone vert, captures d'Objectifs des deux côtés.
2. POLISH-SIM-235 (Pas : nommer la même source à l'Accueil et dans Sources), puis 236.
3. Soir du 06/12 : build iOS et TestFlight, puis Alpha de 23:45. Lundi 07/12 : archiver S49.
4. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19.

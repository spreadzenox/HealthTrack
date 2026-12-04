# 04/12 18:30 — #1439 mergée ; apostrophes typographiques du compagnon

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **21e0504** (#1439) ;
release **v1030** (APK 35 718 373 octets) · **TestFlight** : **1473.1473** chez « Testeurs Halcya » (inchangé) ·
**Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
main vert ; #1439 (R29-ORDINAL) ouverte par le run précédent, tous ses checks verts, build iPhone compris. Capture
iPhone de « Votre confort digestif » lue (`captures/pr-1439`, « Pistes au 28ᵉ jour noté » en exposant), console sans
erreur, branche déjà sur origin/main : mergée en squash (main 21e0504), Build & Release vert, release v1030.

Les étapes ouvertes du backlog attendent une réponse (PROP-SIM-20, PROP-SIM-22). Revue en captures `--play` (données
de démo) de 5 écrans peu revus : /recommendations/ventre/famille/meals, /recommendations/bien-etre/famille/activity,
/licences, /pilou/studio, /bienvenue. Aucune erreur JS.

## Constat corrigé (R29-APOSTROPHES-PILOU)
Sous Pilou, le Studio disait « Pilou, tel qu'à l'origine » avec une apostrophe droite, alors que l'app écrit « ’ »
partout (VC-15). Le test de garde (`src/data/wording.test.js`) ne lisait pas `src/companion`.

- Le test des apostrophes lit aussi `src/companion` (rouge avant le code : 15 lignes). Le test du mot « humeur » garde
  ses dossiers : « Humeur de Pilou » est voulue par le brief de la refonte.
- `studio/Studio.jsx` ×4 (libellé « Boucles d’oreilles », message d'échec, « revenu à son apparence d’origine »,
  bouton « Revenir au Pilou d’origine »), `studio/traits.js` ×4 (noms de champs, description lue par le lecteur
  d'écran), `world/growth.js` ×6 (nouvelles de l'îlot : saisons, mare, petit arbre), `world/widget.js` (texte du widget
  repas). Tests adaptés : `Studio.test.jsx`, `traits.test.js`, `world.test.js`, `news.test.js`, `widget.test.js`,
  `CompanionScene.news.test.jsx`.
- Nouveautés : `2026-12-04-1830-apostrophes-pilou.json`.

Capture : `runs/captures/2026-12-04-1830/studio-apostrophe.png` (après).

Vu et laissé : la famille `activity` de « Votre bien-être » n'existe pas (la page générique s'affiche, comme prévu),
Licences, Bienvenue : rien à corriger.

## Vérifications
- `npm run test` : 4 911 tests verts ; ESLint sans erreur sur `src/companion` ; `npm run build` vert ;
  `npm run visual -- --play --routes=/pilou/studio,/` : aucune erreur JS (un avertissement WebGL de performance).
- Aucun correctif iPhone sur ces fichiers (`iphone/patches/`, `iphone/overlay/`) : code partagé.

## Suite proposée
1. Build iPhone de la PR (passée « prête »), lire la capture iPhone du Studio ou de l'Accueil, merger au run suivant.
2. PROP-SIM-22 toujours en tête du résumé. Ce soir : TestFlight et Alpha du soir (relever l'heure de départ).

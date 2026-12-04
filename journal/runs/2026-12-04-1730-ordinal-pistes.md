# 04/12 17:30 — #1438 mergée ; « Pistes au 28ᵉ jour noté » avec son exposant

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **6aa947a** (#1438) ;
release **v1029** (APK 35 718 261 octets) · **TestFlight** : **1473.1473** chez « Testeurs Halcya » (inchangé) ·
**Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
#1438 (R29-REPAS-TEXTE, Nutrition vide « Décrire un repas ») prête, tous les checks verts dont le build iPhone
(16:13 UTC), branche à jour sur main. Captures lues des deux côtés : `iphone-16e-vide-nutrition.png`
(branche `captures/pr-1438`) et la capture Android du run précédent. Mergée en squash : main 6aa947a, Build & Release
vert, release v1029.

Ensuite, les étapes ouvertes du backlog attendent une réponse (PROP-SIM-20, PROP-SIM-22) : revue en captures
`--play` (données de démo) des écrans peu revus aujourd'hui : /reintroduction, /premium, /agir, /montre,
/recommendations/ventre. Aucune erreur JS.

## Constat corrigé (R29-ORDINAL)
« Votre confort digestif » disait « Pistes au 28e jour noté. », avec un « e » sur la ligne alors que l'app écrit ses
ordinaux avec `<Ordinal>` (exposant, POL-PLAY-101). Trois textes calculés le contournaient :
`DigestBlock.jsx` (Ma journée, deux phrases), `Objectives.jsx` (carte Confort digestif) et `Recommendations.jsx`.
Tous passent par `<Ordinal>`.

- Test de garde dans `src/ordinalGlyphs.test.js` : aucun `${n}e` dans un texte de l'app (rouge avant le code, 4 fichiers).
- `DigestBlock.test.jsx` lit le paragraphe entier (le texte est coupé par l'exposant) et compte les deux exposants.
- Nouveautés : `2026-12-04-1730-ordinal-pistes.json`.

Capture : `runs/captures/2026-12-04-1730/pistes-ordinal.png`.

Vu et laissé : la page Paywall, Agir vide, Données de la montre, Réintroduction (premium) : rien à corriger.

## Vérifications
- `npm run test` : 4 911 tests verts une fois les deux tests de DigestBlock adaptés ; ESLint sans erreur sur les
  fichiers touchés ; `npm run build` vert ; `npm run visual -- --play` (toutes les pages), puis
  `/recommendations/ventre`, `/recommendations`, `/ma-journee` : aucune erreur JS.
- Aucun correctif iPhone sur ces fichiers (`iphone/patches/`, `iphone/overlay/`) : code partagé.

## Suite proposée
1. Build iPhone de la PR (passée « prête »), lire la capture iPhone de « Votre confort digestif », merger au run suivant.
2. PROP-SIM-22 toujours en tête du résumé. Ce soir : TestFlight et Alpha du soir (relever l'heure de départ).

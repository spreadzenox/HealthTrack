# 05/12 12:30 — Accueil sans montre : plus de mesures de montre « pas partagées » (POLISH-REVUE-6)

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main au départ **4ac214b**
(#1453), tous les workflows verts · **TestFlight** : **1497.1497** chez « Testeurs Halcya » (inchangé) ·
**Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
PR #1454 du run précédent (POLISH-SIM-221) ouverte, tous ses checks verts dont « Build iOS (simulateur) et captures ».
Priorité (b) : la finir. Puis l'étape de polish suivante : POLISH-REVUE-6, relevé au jour 1 le 05/12 à 07:30.

## Ce qui a été fait
- **#1454 mergée** (squash, branche à jour sur main) après lecture des captures : Android (journal, clair et jour 14)
  et iPhone (`captures/pr-1454`, `iphone-16e-demo-clair-recommendations.png` : « ↑ En hausse ces 3 derniers jours »).
  Build & Release : **v1040**, APK 35,7 Mo.
- `deviceCapabilities.js` : `measureStatuses({ watch: false })` ne rend plus « pas partagée » (ce statut parle de ce
  qu'une montre mesure) et vide la liste « Pas mesuré par vos appareils » ; « reçu » et « en partie » restent.
- `Onboarding.jsx` : `FoundStep` reçoit `state.watch` ; « Non, pas pour l'instant » passe `watch: false`. Sans réponse
  ou avec « Oui », rien ne change.
- Tests `deviceCapabilities.test.js` (POLISH-REVUE-6), rouges avant le code.
- Nouveautés : `2026-12-05-1230-trouve-sans-montre.json`.

## Vérifications
- `npm run test` vert (4 924 tests) ; `npm run build` vert ; lint des fichiers touchés sans erreur.
- Parcours rejoué avec l'outil des personas (`--day=1 --equipment=phone`, « Confort digestif », « Non, pas pour
  l'instant », Health Connect connecté) : « Ce que Halcya a trouvé » montre Samsung Health, « Bien reçu : pas. » et les
  30 jours, sans ligne de montre ([capture](captures/2026-12-05-1230/trouve-sans-montre.png)).
- iPhone : `iphone/upstream.json` suit HEAD, aucun correctif dans `iphone/patches/` ; la PR attend « iOS — build
  simulateur ».

## Apprentissages / décisions
- Un statut qui suppose un appareil (« votre montre la mesure ») suit la réponse de la personne sur cet appareil.

## Suite proposée
1. Build iPhone de la PR, lire la capture iPhone de l'accueil (temps 3), merger.
2. POLISH-SIM-223 (deux feuilles après un repas), POLISH-SIM-224, 225.

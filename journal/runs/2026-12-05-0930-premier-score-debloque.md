# 05/12 09:30 — La note qui débloque le premier score le dit (POLISH-SIM-220)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main au départ **6cf0ac6**
(#1451), tous les workflows verts · **TestFlight** : **1497.1497** chez « Testeurs Halcya » (inchangé depuis 07:30) ·
**Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Aucune PR de la routine ouverte, main vert. Run de code : POLISH-SIM-220 (« Premier score dans 1 jour noté » vu à
côté d'un confort digestif de 3,4/5 dans Objectifs, 3ᵉ signalement après POLISH-SIM-199 et 212).

## Ce qui a été fait
- **Reproduction** (`persona-browse.mjs --day=14 --equipment=phone --goals=gut`) : avant la note du jour, Objectifs
  et « Votre confort digestif » disent tous deux « Premier score dans 1 jour noté », 13 sur 14 ; après « Gêne », tous
  deux passent au score (3,4/5 ; « 14 sur 28 »). Calcul direct : `analysisResults` et `dayStates` comptent 13 jours.
  Aucun compte faux : la persona a vu la page avant sa note et Objectifs après, et rien ne lui disait que sa note
  venait de débloquer le score (POLISH-SIM-208 avait retiré le renvoi permanent vers Objectifs).
- **Correctif** (`Recommendations.jsx`, `Countdown`) : le jour où la note atteint le palier du premier score (7ᵉ jour
  noté pour le bien-être, 14ᵉ pour la digestion), sous « Noté aujourd'hui », une ligne « Votre note d'aujourd'hui
  débloque votre premier score. Voir dans Objectifs ». Le lendemain, rien ne le redit.
- Test `Recommendations.test.jsx` (POLISH-SIM-220), rouge avant le code.
- Nouveautés : `2026-12-05-0830-premier-score-debloque.json`.

## Vérifications
- `npm run test` vert ; `npm run lint` sans erreur ; `npm run build` vert.
- Captures lues (outil des personas, jour 14) : [avant la note](captures/2026-12-05-0930/confort-avant-note.png),
  [après, clair](captures/2026-12-05-0930/confort-apres-note.png),
  [après, sombre](captures/2026-12-05-0930/confort-apres-note-sombre.png).
- iPhone : `scripts/upstream.sh` → v1504 (HEAD), 0 correctif ; la PR attend « iOS — build simulateur ».

## Apprentissages / décisions
- Trois signalements, trois fois le même mécanisme : une capture avant la note, l'autre après. Quand un palier est
  franchi par un geste, le dire au moment du geste.

## Suite proposée
1. Build iPhone de la PR, lire la capture iPhone de la page du confort digestif, merger.
2. POLISH-SIM-222 (grand chiffre de Tendances › Jour), 221, 223 ; POLISH-REVUE-6.

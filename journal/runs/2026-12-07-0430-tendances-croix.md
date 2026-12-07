# 07/12 04:30 — Tendances : la croix d'une mesure se touche sur 44 px (POLISH-REVUE-13)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **3dcebee** (journal de
#1489), tous les workflows de main verts ; Alpha du 06/12 au soir pas encore partie à 03:45 UTC (« Play — fiche du
Store » du cron de nuit en cours, l'Alpha suit d'habitude) · **TestFlight** : **1540.1540** approuvée par Apple, en test
chez « Testeurs Halcya » ; **1521.1521** expirée ; gardées 1540.1540 et 1244.1244 (version 893) · **Parité** : 70 %
(33/47, inchangée : code partagé)

## Pourquoi
Main vert, aucune PR de la routine ouverte, aucune décision du propriétaire en attente de livraison (PROP-SIM-19, 22,
23 attendent sa réponse). Priorité (e) : polish. Revue en captures d'écrans peu relus ces derniers jours, pour un seul
build iPhone de PR au plus (S49 : 6,9 h de Mac par jour pour une cible de 3 h).

## Ce qui a été fait
- TestFlight : « expiration des builds » en essai (nettoyage) : 1540.1540 « examen APPROVED, IN_BETA_TESTING » ; puis
  en vrai sur main : 1521.1521 expirée (autorisation permanente du 09/11). Version de l'App Store seulement lue.
- Revue `npm run visual -- --play --onboarding=gut --gut-links=lactose --now=12:30` : Premium, Objectifs, Votre
  confort digestif, Sauvegarde (`/data`), Plus, Tendances ; puis Tendances › Jour en sombre. Seul relevé : l'outil
  signale « CIBLE < 44 px » sur « Retirer Bien-être 24×24 » et « Retirer Confort digestif 24×24 » (Tendances ›
  Semaine, deux mesures affichées).
- **POLISH-REVUE-13** : `.trends-chip-remove` reçoit un `::after` absolu invisible (10 px dessus et dessous, 14 px vers
  le nom de la mesure, 6 px vers l'extérieur) : cible de 44 × 44, croix inchangée à l'écran, rien sur la puce voisine
  (6 px d'écart, la croix finit 4 px avant le bord de sa puce). Même méthode que POLISH-PROFIL-SERRE (10/11), que
  l'outil visuel sait compter.
- Test `src/components/trendsChipTarget.test.js` (3 cas), rouge avant le correctif (2 échecs), vert après.
- Note de Nouveautés `2026-12-07-0430-tendances-croix.json` (Android et iPhone).

## Vérifications
- `npm run test` : 472 fichiers, 4 969 tests verts (44 ignorés, comme avant) ; `npm run lint` sans erreur ;
  `npm run build` vert ; tests SLOP verts avec la nouvelle note.
- `npm run visual -- --play --routes=/tendances` : plus d'avertissement « CIBLE < 44 px » ; Tendances › Jour en sombre
  relue (une seule mesure : pas de croix).
- Relus sans défaut : Premium (Silver, Annuel coché, frise de l'essai), Objectifs (Bien-être 3,0, Confort digestif
  3,5, jours sous les barres), Votre confort digestif en version gratuite (« Aucun lien assez net », rapport PDF à
  débloquer, en orange : la page est celle de la digestion), Sauvegarde, Plus, Tendances › Semaine.

## Suite proposée
1. Merger la PR quand le build iOS sur simulateur et les émulateurs sont verts (captures de Tendances des deux côtés).
2. Vérifier l'Alpha du 06/12 au soir.
3. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19, PROP-SIM-23.

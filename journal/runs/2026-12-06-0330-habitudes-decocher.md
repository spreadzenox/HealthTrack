# 06/12 03:30 — Méditation se décoche (POLISH-SIM-229) ; cadeau du J1 invisible : cause trouvée (POLISH-SIM-228)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main au départ **ddc10c9**
(#1469), tous les workflows verts (Tests, émulateurs, Build & Release, Play — AAB) · **TestFlight** : **1521.1521**
(envoi du 05/12 au soir, parti à 01:42 UTC) ajoutée au groupe « Testeurs Halcya » et soumise à l'examen bêta
(02:30 UTC) · **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Main vert, aucune PR de la routine ouverte : suivi iPhone (build du soir traitée par Apple), puis la suite du
backlog, POLISH-SIM-228 et 229 (personas du 05/12 au soir).

## Ce qui a été fait
- **TestFlight** : `ios-store-beta-submit.yml` sur main, build vide (la plus récente traitée) : 1521.1521, « À
  tester », groupe externe, examen bêta. L'Alpha du 05/12 (cron 22:45 UTC) n'était pas encore partie à 02:40 UTC :
  cron de GitHub en retard, comme les jours précédents (03:51 UTC le 05/12).
- **POLISH-SIM-229** : rejoué au jour 1 dans le navigateur des personas. Le texte disait « Cochez les habitudes qui
  vous parlent. » au-dessus de Méditation déjà cochée. Il dit « Cochez les habitudes qui vous parlent, décochez les
  autres. » ([capture](captures/2026-12-06-0330/habitudes-decocher.png)), vrai dans les deux états. Test d'abord
  (`Onboarding.test.jsx`) ; « Décochez… » seul reste interdit (POLISH-SIM-140). Écartés, avec la raison au BACKLOG :
  décocher Méditation d'office (la SPEC la propose cochée) et une durée qui suit les cases.
- **POLISH-SIM-228** : rejoué au jour 1, « Ouvrir » : « Un arbuste pour l'îlot ! » et aucun arbuste
  ([capture](captures/2026-12-06-0330/cadeau-j1-image-fixe.png)). La scène 3D pose bien les cadeaux (banc de la scène
  dans le même Chromium, [capture](captures/2026-12-06-0330/banc-cadeaux-3d.png)). Cause : sans GPU, les images sont
  lentes, la scène passe au palier « bas », qui montre une image fixe sans cadeaux. Un téléphone d'entrée de gamme
  aurait le même défaut. Correctif écrit en **POLISH-SIM-228b** (calques des cadeaux sur l'image fixe), et
  **PERSONAS-OUTIL-10** (dire aux personas que l'îlot est une image fixe).

## Vérifications
- `npm run test` en local : 469 fichiers verts (3 sautés) ; eslint propre sur les deux fichiers touchés. PR #1470.
- `npm run visual -- --routes=/bienvenue --onboarding=notes` : capture lue, texte sur deux lignes, rien ne déborde.
- PR ouverte **en brouillon** : un seul build iPhone quand elle sera prête (CI économe). Le run suivant peut y
  ajouter POLISH-SIM-228b pour partager ce build, ou la passer en « prête » telle quelle.

## Apprentissages / décisions
- Ce que voit une persona de l'îlot est l'image fixe du palier « bas » : un constat sur l'îlot (cadeaux, fleurs,
  croissance) se vérifie sur le banc de la scène avant de devenir un correctif.

## Suite proposée
1. POLISH-SIM-228b dans la même PR (ou PR prête telle quelle), build iPhone, captures, merge.
2. Relever l'examen bêta de 1521.1521 ; une fois approuvée, expirer les anciennes (`ios-store-beta-expire.yml`).
3. Relever l'Alpha du 05/12. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19.

# 07/12 06:30 — #1491 mergée ; Agir ne dévoile plus la piste floutée (POLISH-REVUE-15)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : #1491 mergée (main
**c6d11fe**), release **v1069** publiée (APK 35,8 Mo), Build & Release vert ; Tests, émulateurs et Play — AAB en cours
à 05:35 UTC · **TestFlight** : **1540.1540** chez « Testeurs Halcya » (inchangé) ; gardées 1540.1540 et 1244.1244
(version 893) · **Parité** : 70 % (33/47, inchangée)

## Pourquoi
Priorité (b) : la PR #1491 du run de 05:30 était prête (tous les checks verts, build iOS compris ; branche à jour ;
capture `/montre` relue). Mergée en squash. Puis priorité (e), polish : revue en captures Play gratuite d'écrans peu
relus (Sauvegarde, Réintroduction guidée, Votre bien-être, Agir, détail d'une famille). Pas un run « idées » (06:30).

## Ce qui a été fait
- **#1491 mergée** (POLISH-REVUE-14, « 1 séance sur 7 j »), release v1069.
- Relevé : sans abonnement, « Votre bien-être » montre « 1 piste repérée » floutée avec « Débloquer », mais **Agir
  affichait la même piste en clair** (« Dormir au moins 8 h 15 · Lien repéré : +0,5 point de bien-être pour 40 min de
  sommeil de plus ») avec « Commencer ». Le résultat payant se lisait, et l'essai se lançait, sans abonnement.
- **POLISH-REVUE-15** : `pages/Act.jsx` prend les mêmes droits que `Recommendations.jsx`
  (`FEATURES.billing && !ent.premium`, via `useEntitlement`) ; chaque piste proposée (essai ou groupe FODMAP) devient
  une carte floutée (`pistes-first-blur`, même tonalité) avec un lien « Débloquer » vers `/premium`. En cours,
  habitudes et terminés inchangés ; sideload inchangée (pas de facturation). CSS : `.act-card-body.is-locked`,
  `a.act-card-action` (cible de 44 px).
- Test `pages/Act.play.test.jsx` (variante play, relais « premium: false ») : rouge avant, vert après.
- Notes de Nouveautés : `2026-12-07-0630-agir-pistes-premium.json` (`["play"]`) et sa jumelle iPhone dans
  `iphone/overlay/app/src/data/changelog/` (`["appstore"]`) : `FEATURES.billing` vaut aussi pour l'App Store.

## Vérifications
- `npm run visual -- --play --now=12:30 --routes=/agir`, clair et `--dark` : carte floutée lisible, « Débloquer »
  ([capture](captures/2026-12-07-0630/agir-pistes-verrou-clair-sombre.png)) ; sans `--play`, la piste reste en clair
  avec « Commencer » ([capture](captures/2026-12-07-0630/agir-sideload-inchange.png)).
- `npm run test` : 473 fichiers, 4 970 tests verts (44 ignorés, comme avant) ; `npm run lint` sans erreur ; `npm run build` vert.
- Relus sans défaut : Sauvegarde (Play gratuit), Réintroduction guidée (carte premium), Votre bien-être.

## Mac
La PR change le code embarqué : un build iOS de PR. Elle reste en brouillon le temps des checks Linux, puis passe
« prête » pour son unique build iOS.

## Suite proposée
1. Merger la PR quand ses checks sont verts (captures iOS d'Agir si le build les prend ; sinon Android suffit, le
   rendu étant le même code).
2. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19, PROP-SIM-20.

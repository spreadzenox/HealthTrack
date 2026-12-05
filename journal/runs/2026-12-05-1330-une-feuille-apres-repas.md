# 05/12 13:30 — Après un repas, « Ma digestion » ne se rouvre plus (POLISH-SIM-223)

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main au départ **9f5f998**
(#1454), tous les workflows verts · **TestFlight** : **1497.1497** chez « Testeurs Halcya » (inchangé) ·
**Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
PR #1455 du run précédent (POLISH-REVUE-6) ouverte, tous ses checks verts dont « Build iOS (simulateur) et
captures ». Priorité (b) : la finir. Puis l'étape de polish suivante : POLISH-SIM-223 (synthèse du 05/12 08:30).

## Ce qui a été fait
- **#1455 mergée** (squash, branche à jour sur main) après lecture des captures : Android
  (`trouve-sans-montre.png` : « Bien reçu : pas. », aucune ligne de montre) et iPhone (`captures/pr-1455`,
  `iphone-16e-vierge-onboarding-montre-non.png`, accueil rendu ; le temps 3 n'a pas de données sur le simulateur).
  Build & Release : **v1041**, APK 35,7 Mo.
- Cause de POLISH-SIM-223 : « Noter maintenant » (Objectifs › confort digestif) navigue vers `/ma-journee` avec
  l'état `{ open: 'digestion' }`. Cet état reste sur l'entrée de l'historique ; « Repas › Décrire » puis
  « Terminé » (`navigate(-1)`) remonte Ma journée avec lui, et « Ma digestion » se rouvre, suivie du repère de calories.
- `Dashboard.jsx` : l'état d'ouverture est lu une fois, puis effacé (`navigate(chemin, { replace: true, state: null })`).
  Vaut aussi pour les deux autres chemins qui passent cet état (bulle digestion de l'Accueil, « Noter un moment »).
- Tests `Dashboard.test.jsx` (POLISH-SIM-223, 2), rouges avant le code.
- Nouveautés : `2026-12-05-1330-une-feuille-apres-repas.json`.

## Vérifications
- `npm run test` vert (4 926 tests) ; `npm run build` vert ; lint des fichiers touchés sans erreur.
- Parcours rejoué avec l'outil des personas (`--day=14 --equipment=phone --goals=gut`) : Objectifs › « Ce qui va
  avec votre confort digestif » › « Noter maintenant » › Gêne › Fermer › Décrire › « muesli au lait » › IA ›
  Enregistrer › Terminé : une seule feuille, le repère de calories (voulu une fois, avec « Ne pas compter les
  calories ») ([capture](captures/2026-12-05-1330/apres-termine.png)) ; « Plus tard » : Ma journée, rien ne se
  rouvre, « gêne à 13:32 » noté ([capture](captures/2026-12-05-1330/apres-plus-tard.png)).
- iPhone : `iphone/upstream.json` suit HEAD, aucun correctif dans `iphone/patches/` ; la PR attend « iOS — build
  simulateur ».

## Apprentissages / décisions
- Un état de navigation qui ouvre une feuille se consomme : sinon chaque retour arrière la rouvre.
- Le repère de calories proposé à une persona « ventre » reste tel quel (R29, POLISH-SIM-215) : une seule feuille,
  avec « Ne pas compter les calories ». À proposer au propriétaire si une autre persona le relève.

## Suite proposée
1. Build iPhone de la PR, lire la capture iPhone de Ma journée, merger.
2. POLISH-SIM-225 (Sauvegarde sans montre), POLISH-SIM-224.

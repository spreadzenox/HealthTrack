# 05/12 01:30 — Le repère de calories suit le repas noté (POLISH-SIM-215)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **efb2fb8** (#1444),
tous les checks verts · **TestFlight** : **1473.1473** chez « Testeurs Halcya » (envoi du 04/12 au soir pas encore
parti à 00:30 UTC) · **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
main verte, aucune PR de la routine ouverte. Suite proposée par les runs précédents : POLISH-SIM-215, une persona
J14 qui voyait « Votre repère de calories » s'ouvrir toute seule en touchant l'onglet Ma journée.

## Ce qui a été fait
- **Cause** : `shouldOfferCalorieTarget` ouvrait la feuille dès qu'un repas du jour existait, sans repère et sans
  l'avoir déjà vue. Un repas noté le matin suffisait donc à la faire surgir à la première visite de l'onglet.
- **Correctif** : la feuille suit le geste prévu par la maquette (« au premier repas noté »). `Food.jsx` et
  `NewMealForm.jsx` notent l'heure du repas enregistré (`markMealNoted`, sessionStorage, hors export et hors
  sauvegarde) ; la feuille ne s'ouvre que dans les 10 minutes qui suivent, toujours une seule fois. Sans ce geste,
  le réglage reste dans Réglages › Paramètres.
- Outil visuel : `--first-meal` simule le geste (la feuille, [capture](captures/2026-12-05-0130/feuille-apres-repas.png)) ;
  `--first-meal=earlier` l'arrivée sur l'onglet avec un repas plus ancien (pas de feuille,
  [capture](captures/2026-12-05-0130/ma-journee-sans-feuille.png)).
- Tests : `CalorieTargetSheet.test.jsx` (fenêtre de 10 min) et `DayChecklist.test.jsx` (onglet sans geste), rouges
  avant le code.
- Nouveautés : `2026-12-05-0130-repere-apres-repas.json`.

## Vérifications
- `npm run test` vert (469 fichiers) ; `npm run build` vert ; `npm run lint` sans erreur.
- Captures lues : Ma journée sans feuille à l'arrivée, feuille juste après un repas.
- Aucun correctif iPhone sur ces fichiers (`iphone/patches/`, `iphone/overlay/`) : code partagé.
- Envois du soir : ni « iOS — TestFlight » ni « Play — Alpha » n'ont tourné pour le 04/12 à 00:30 UTC
  (CD-CRON-RETARD) ; aucune nouvelle build à soumettre à l'examen bêta.

## Suite proposée
1. Build iPhone de **#1445** (passée « prête »), lire la capture iPhone de Ma journée, merger au run suivant.
2. POLISH-SIM-216 (« Encore 6 choses » devient 7 après le repère), 218, PERSONAS-OUTIL-9.
3. Relever le départ de TestFlight et de l'Alpha du 04/12 ; soumettre la build à l'examen bêta dès qu'Apple l'a traitée.

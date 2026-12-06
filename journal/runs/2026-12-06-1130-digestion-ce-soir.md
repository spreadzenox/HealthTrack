# 06/12 11:30 — #1474 mergée ; la bulle de digestion dit « Ce soir » (POLISH-SIM-232)

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **6432932** (#1474,
Build & Release vert, release **v1055**, APK 35 747 709 octets) · **Alpha** : envoi du 05/12 parti à 03:30 UTC (vert) ·
**TestFlight** : **1521.1521** chez « Testeurs Halcya » (rien de nouveau avant le build du soir) · **Parité** : 70 %
(33/47, inchangée : code partagé)

## Pourquoi
Priorité (b) : #1474 (POLISH-SIM-230 et 231) était prête, tous ses checks verts, build iPhone compris (09:44 → 10:24
UTC), à jour sur main. Ensuite l'étape suivante du BACKLOG : POLISH-SIM-232.

## Ce qui a été fait
- **#1474 mergée** (squash, 6432932), titre et texte écrits sans ligne d'attribution. Avant le merge : diff relu,
  captures regardées : iPhone `iphone-16e-demo-clair-accueil.png` (branche `captures/pr-1474`, îlot et bandeau
  corrects), Android `carte-agir-avant-apres-visite.png` (« Agir » seul, puis « 1 piste à tester »).
- **POLISH-SIM-232** (Tout mesurer J14) tranché sur le code :
  - le repas qui se décoche en validant un repère de 2 600 kcal est voulu (R29-REPAS-CALORIES : faite à 90 % du
    repère) et Ma journée le dit déjà (« 330 kcal sur 2 600 kcal », barre ; « Encore N choses » touché, POLISH-SIM-216) ;
  - une gêne notée à 08:34 ne remplace pas le bilan du soir (POLISH-SIM-123) ; Ma journée le dit (« À partir de
    18 h », « Dans la journée : gêne à 08:34 »), mais la bulle de l'îlot ne disait que « Digestion » avec une lune.
  - Correctif : avant 18 h, la bulle dit « Ce soir » (icône de digestion et lune gardées ; ile.SPEC § 3 inchangée sur
    le fond) ; lecteur d'écran : « Ce soir : digestion, à partir de 18 h » (le nom accessible contient le mot visible).
- Tests rouges d'abord : `bubbles.test.js` ; `CompanionHome.test.jsx` suit le nouveau nom accessible. Nouveautés :
  `2026-12-06-1130-digestion-ce-soir.json`. Aucun correctif de `iphone/patches/` ne touche `bubbles.js`.

## Vérifications
- `npm run test` : 469 fichiers verts (3 sautés), 4 951 tests ; `npm run lint` sans erreur ; `npm run build` vert.
- `npm run visual -- --routes=/ --onboarding=gut --gut-moment --now=10:00` vert : bulle « Ce soir » avec l'icône de
  digestion et la lune ([capture](captures/2026-12-06-1130/accueil-ce-soir.png)).
- PR #1475 : brouillon pendant le travail, puis « prête » pour un seul build iPhone.

## Apprentissages / décisions
- Une bulle de l'îlot porte un seul mot : quand ce mot ne suffit plus (attente du soir), c'est lui qui change, pas
  une ligne de plus.

## Suite proposée
1. Merger la PR de ce run dès son build iPhone vert, captures de l'Accueil des deux côtés.
2. POLISH-SIM-233 (« 3,4 /5 votre note »), puis 234 à 236.
3. Soir du 06/12 : build iOS et TestFlight, puis Alpha de 23:45. Lundi 07/12 : archiver S49.
4. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19.

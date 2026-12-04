# 04/12 19:30 — #1440 mergée ; le repère de calories dit « Réglages › Paramètres »

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **2bde894** (#1440) ; release **v1031** (APK 35 718 513 octets) ·
**TestFlight** : **1473.1473** chez « Testeurs Halcya » (inchangé, build du soir pas encore partie) ·
**Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
main : le seul rouge était le job émulateur « Bord à bord sous Android 14 (API 34) » sur 21e0504, panne
d'infrastructure (« Premature EOF » au téléchargement de l'émulateur, puis adb sans port 5554). Relancé ; la relance a
été annulée par le run plus récent de main (2bde894), qui refait tous les émulateurs.

#1440 (R29-APOSTROPHES-PILOU) : tous les checks verts, build iPhone compris, branche déjà sur origin/main. Capture
iPhone de l'Accueil lue (`captures/pr-1440`, `iphone-16e-demo-clair-accueil.png`), rien d'anormal. Mergée en squash :
main 2bde894.

Ensuite, revue en captures `--play --empty` (installation neuve) de 8 écrans : /settings, /plus, /data, /nouveautes,
/bien-etre, /repas/nouveau, /pilou/photo, /connectors. Aucune erreur JS.

## Constat corrigé (R29-REGLAGES-CHEMIN)
La feuille « Votre repère de calories », après « Choisir un nombre », disait « Vous pourrez le changer dans
Paramètres. ». Tous les autres textes donnent le chemin depuis la roue : « Réglages › Paramètres » (« Réglages de
l’app › Paramètres » sur iPhone, `IN_APP_SETTINGS`). La feuille fait pareil.

- Test dans `CalorieTargetSheet.test.jsx` (rouge avant le code).
- `CalorieTargetSheet.jsx` : le texte passe par `IN_APP_SETTINGS`.
- Nouveautés : `2026-12-04-1930-reglages-chemin.json`.

Capture : `runs/captures/2026-12-04-1930/repere-chemin.png` (`--play --empty --routes=/ma-journee --first-meal
--click="Choisir un nombre"`).

Vu et laissé : Sauvegarde vide, Nouveau repas, Sources (web), Paramètres, Accueil au jour 1 : rien à corriger.

## Vérifications
- `npm run test` : 4 912 tests verts ; `npm run build` vert ; ESLint sans erreur sur les deux fichiers touchés.
- Aucun correctif iPhone sur ce fichier (`iphone/patches/`, `iphone/overlay/`) : code partagé.

## Suite proposée
1. Build iPhone de la PR (passée « prête »), lire une capture iPhone, merger au run suivant.
2. PROP-SIM-22 toujours en tête du résumé. Ce soir : TestFlight et Alpha du soir (relever l'heure de départ).

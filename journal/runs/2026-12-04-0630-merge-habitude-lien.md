# 04/12 06:30 — #1427 mergée (« Suivre une habitude » sous la rangée « Ajouter »)

**Type** : 🔀 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **c03d8fe** (#1427) ;
release de #1425 = **v1020** (APK 35,7 Mo) ; « Build & Release » de #1427 en cours au moment du compte rendu ·
**TestFlight** : **1473.1473** chez « Testeurs Halcya » (inchangé) · **Parité** : 70 % (33/47, inchangée : code
partagé)

## Pourquoi
Priorité (b) : #1427 (POLISH-REVUE-1) était « prête », à jour sur main, tous ses checks verts (Tests, Build APK,
émulateurs, build iPhone sur simulateur).

## Ce qui a été fait
- Captures lues des deux côtés avant le merge :
  - iPhone (`captures/pr-1427`) : Ma journée vide, le lien « Suivre une habitude » est sous la rangée Repas,
    Bien-être, Autre chose ; Ma journée de démo (sombre) intacte ; console sans erreur.
  - Android (`npm run visual -- --empty --routes=/ma-journee`) : même placement, aucune erreur JS.
- **#1427 mergée** (squash, titre et texte écrits à la main, sans ligne d'attribution).

## Suite proposée
1. Noter la release de #1427 (v1021 attendue).
2. Run « idées » de 08:00 : deux personas sur la version du jour ; relancer PROP-SIM-22 en tête du résumé
   (POLISH-SIM-198 en dépend).

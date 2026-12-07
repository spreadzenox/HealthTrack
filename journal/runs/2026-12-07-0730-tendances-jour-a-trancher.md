# 07/12 07:30 — #1492 mergée ; Tendances › Jour en gratuit, un point à trancher (POLISH-REVUE-16)

**Type** : 🔎 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : #1492 mergée (main
**5c73862**), release **v1070** publiée (APK 35,8 Mo) ; Tests, émulateurs et Play — AAB en cours à 06:40 UTC ·
**TestFlight** : **1540.1540** chez « Testeurs Halcya » (inchangé) · **Parité** : 70 % (33/47, inchangée)

## Pourquoi
Priorité (b) : #1492 (POLISH-REVUE-15, Agir) du run de 06:30 était prête : tous les checks verts, build iOS compris,
branche à jour sur main. Captures relues des deux côtés : Android (carte floutée, clair et sombre) et iPhone 16e
(`captures/pr-1492` : `iphone-16e-demo-clair-agir.png`, piste floutée avec « Débloquer » ; `…-agir-essai.png`,
essai en cours lisible). Mergée en squash. Puis (e), polish : suite de la revue « résultats payants visibles en
gratuit » ouverte par POLISH-REVUE-15. Pas un run « idées » (07:30).

## Ce qui a été fait
- **#1492 mergée**, release v1070.
- Recherche des autres écrans qui lisent les résultats d'Analyses sans regarder l'abonnement : `DigestBlock` (titre
  seulement, « Vos analyses digestives sont prêtes », pas le contenu) ; `HomeGutObjective`, `Objectives`, `Trial`
  (états du jour, pas de pistes) ; **`Trends` lit `analysisResults.contributions`** pour le détail d'un jour.
- Capture `npm run visual -- --play --routes=/tendances --now=12:30 --click="Jour > Jour précédent"` (relais
  « free ») : Tendances › Jour montre « Ce qui a pu jouer ce jour-là » en clair (« Nuit plus longue que d'habitude
  (8 h 21) +0,40 pt », etc.) ([capture](captures/2026-12-07-0730/tendances-jour-gratuit-ce-qui-a-pu-jouer.png)).
- Pas codé : PRODUIT.md met les « graphiques » dans le gratuit et « ce qui va avec vos bons et mauvais jours » dans
  le premium ; cette vue est entre les deux, c'est le périmètre de l'abonnement. **POLISH-REVUE-16** au BACKLOG avec
  deux pistes et une recommandation (garder gratuit).
- Tentative de relire Objectifs et le rapport médecin : les adresses `/objectifs` et `/rapport` ne sont pas les
  bonnes (l'Accueil s'affiche). À reprendre avec les vraies routes.

## Mac
Journal seul : aucun build iOS de PR.

## Suite proposée
1. Réponse du propriétaire sur POLISH-REVUE-16 (a ou b), avec PROP-SIM-22, PROP-SIM-19, PROP-SIM-20.
2. Vérifier que Tests, émulateurs et Play — AAB de 5c73862 finissent verts.
3. Revue en captures Play gratuite d'Objectifs et du rapport médecin (bonnes routes, voir `App.jsx`).

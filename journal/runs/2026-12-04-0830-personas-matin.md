# 04/12 08:30 — #1429 mergée ; deux personas du matin (run « idées »)

**Type** : 🔀💡 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **30d4b2c** (#1429) ;
release **v1022** (APK 35,7 Mo, 35 717 261 octets) · **TestFlight** : **1473.1473** chez « Testeurs Halcya »
(inchangé) · **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Priorité (b) : #1429 (POLISH-REVUE-2, run de 07:30) était « prête », à jour sur main, tous ses checks verts, build
iPhone compris. Puis run « idées » de 08:00 : deux personas sur la version du jour (aucun code produit).

## Ce qui a été fait
- Captures lues avant le merge : iPhone (`captures/pr-1429`, Tendances › Jour, console sans erreur JS) et Android
  (capture sombre du run de 07:30 : 3,2 « d'après 2 lectures du visage (la courbe en attend 3) »).
- **#1429 mergée** (squash, titre et texte écrits à la main). Release **v1022** publiée.
- Personas ([synthèse](../simulations/2026-12-04-0830-synthese.md)) : « Ventre et données » J14 et « Prendre soin de
  soi, maigrir » J1, Android seul. Consignes par `consigne.mjs`. Étapes **POLISH-SIM-207 à 211** et **PROP-SIM-25** au
  BACKLOG ; PROP-SIM-23 (poids) relevée une 2ᵉ fois ; 10ᵉ et 11ᵉ personas troublées par les délais (PROP-SIM-22).

## Vérifications
- Seul le journal change : les checks de la PR doivent passer avant le merge.

## Suite proposée
1. Merger la PR de ce run (journal seul, pas de build iPhone).
2. Run de code : POLISH-SIM-208 (phrase en trop, petit), puis 209 (reproduire l'habitude perdue), 210, 207.
3. Relancer PROP-SIM-22 en tête du résumé.

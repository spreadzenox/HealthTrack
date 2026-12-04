# 04/12 00:30 — #1421 et #1422 mergées ; TestFlight 1473.1473 chez les testeurs

**Type** : 🔀 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **7abd168** ; release
**v1017** (#1421, APK 35 716 105 octets) ; Alpha **101472** (b5dbbec) placée le 03/12 à 21:50 UTC, en examen chez
Google · **TestFlight** : **1473.1473** chez « Testeurs Halcya » (approuvée) ; 1462.1462 et 1444.1444 expirées ;
1244.1244 gardée pour la soumission App Store · **Parité** : 70 % (33/47, inchangée)

## Pourquoi
Priorité (b) : la chaîne #1421 → #1422 → #1423 attendait son merge depuis 19:30 (refusé cinq runs de suite). Puis la
règle du soir sur iPhone : après l'Alpha, ajouter la build TestFlight du jour au groupe externe et expirer les anciennes.

## Ce qui a été fait
- **#1421 mergée** (squash, à jour sur main, 12 checks verts) : le merge repasse. « Build & Release » vert, release
  v1017 publiée avec son APK.
- **#1422** (journal seul) remise sur main par cherry-pick de son seul commit (elle contenait #1421), checks relancés
  et tous verts (émulateurs compris), puis **mergée** (main 7abd168).
- **#1423** remise sur main de la même façon (4 commits, sans conflit), compte rendu de ce run ajouté, passée en
  « prête » : un build iPhone, merge au run suivant après lecture des captures iPhone des écrans touchés
  (Ma journée : feuille du repère de calories, confirmation d'un repas ; détail d'une famille dans les pistes).
- **TestFlight** : `ios-store-beta-submit.yml` sur main avec 1473.1473 : « À tester » complété, ajoutée au groupe,
  soumise ; approuvée aussitôt (IN_BETA_TESTING). `ios-store-beta-expire.yml` (nettoyage réel) : 1462.1462 et
  1444.1444 expirées, version de l'App Store non touchée.
- Crons du soir du 03/12 : « iOS — TestFlight » à 20:34 UTC, « Play — Alpha » à 21:50 UTC (101472, même AAB que le
  test interne). Noté dans CD-CRON-RETARD, laissé ouvert.

## Vérifications
- Checks de #1422 après remise sur main : 12 verts. `npm run test` et `npm run lint` relancés localement sur la
  branche de #1423 remise sur main : 469 fichiers verts (4 896 tests), ESLint sans erreur.

## Suite proposée
1. Merger #1423 (squash) une fois le build iPhone vert et ses captures lues.
2. Polish : POLISH-SIM-203 (à reproduire), 206.

# 02/12 22:30 — merge de #1410 refusé ; POLISH-SIM-196 en PR empilée

**Type** : 🔧⛔ · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 96a93d6, release
**v1010** inchangée, Alpha **101462** en examen chez Google · **TestFlight** : 1444.1444 chez les testeurs ;
**1462.1462** en examen bêta depuis 20:31 UTC · **Parité** : 70 % (33/47), inchangée

## État de départ
- main vert (Tests, émulateur, soumission bêta et relais du run de 21:30 en succès).
- PR « [Auto] » ouverte : #1410 (POLISH-SIM-194), prête, 15 checks verts dont le build iOS (37 min), à jour sur main.

## Fait
- **#1410** : feuille « Votre repère de calories » capturée sur la branche (`--routes=/ma-journee --first-meal
  --click="Choisir un nombre"`) : « kcal par jour, de 50 en 50 » tient sur une ligne, rien ne déborde. La phrase « pour
  garder votre poids » (profil complet) n'est pas dans les données de démo : couverte par le test. **Merge (squash, sans
  attribution) refusé par les permissions de la session** ; rien contourné.
- **POLISH-SIM-196** (persona « Ventre et données » J14) : la fiche d'un jour de Tendances garde la note digestive la
  plus marquée sans dire qu'il y en a eu d'autres. `dayFaceDetail` compte les notes du jour (`gutNotes`) et
  `detailSource` écrit « noté « douleur » · 2 notes » au-delà d'une note ; chiffre (note la plus marquée) et courbe
  (estimation, TS-1) inchangés. Test d'abord (`trendsDay.test.js`, `trendsData.test.js`, rouges puis verts). Code
  partagé, aucun correctif iPhone touché ; note de Nouveautés commune.
- Branche **empilée sur #1410** : les mêmes lignes de journal des deux côtés, pour qu'elles se fusionnent sans conflit
  quelle que soit la PR mergée la première.

## Vérifications
- `npm run test` (4873 verts), `build`, `lint` (0 erreur), `visual --routes=/tendances --onboarding=gut
  --click="Ajouter une mesure > Confort digestif > lundi 30 novembre"` : « 5,0 /5 · noté « calme » · 2 notes »
  ([capture](captures/2026-12-02-2230/tendances-30-11-deux-notes.png)) ; mardi 1er (une note) : « noté « douleur » »
  seul, comme avant.

## Suite proposée
1. Merger #1410 puis cette PR (ou celle-ci seule, qui contient les deux) une fois son build iOS vert et la capture
   iPhone de Tendances lue ; le merge reste refusé à la routine tant que la permission n'est pas accordée.
2. Dès que 1462.1462 est validée par Apple : « TestFlight — expiration » (garde 1244.1244 et 1462.1462).
3. Polish suivant : POLISH-SIM-193 (puce « Poids · dès 3 pesées ») ou 197 (Pilou « ravi » après une douleur).

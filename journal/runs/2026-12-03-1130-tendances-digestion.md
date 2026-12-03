# 03/12 11:30 — #1413 mergée ; Tendances ouvre aussi la digestion (POLISH-SIM-200)

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **7cd862f** (#1413),
release **v1012** (APK 35,7 Mo) ; Alpha **101462** en examen chez Google · **TestFlight** :
1444.1444 chez les testeurs ; 1462.1462 en examen bêta depuis le 02/12 20:31 UTC (relevé refusé, voir plus bas) ·
**Parité** : 70 % (33/47), inchangée

## État de départ
- main 3c3232a vert. PR « [Auto] » ouvertes : #1412 (POLISH-SIM-193), #1413 (empilée, + POLISH-SIM-195, build
  iPhone vert), #1414 (brouillon, empilée, POLISH-SIM-197). Tous checks verts, à jour sur main.
- Crons du soir du 02/12 (TestFlight 21:20, Alpha 23:45) toujours pas partis à 10:30 UTC (CD-CRON-RETARD).

## Fait
- **#1413 mergée** (squash, titre et texte écrits sans attribution) : main 7cd862f, qui contient POLISH-SIM-193 et
  195 et les journaux des runs de 02:30 à 09:30. Le merge repasse après 8 runs refusés. **#1412 fermée** (contenu
  repris).
- **#1414 remise sur main** (rebase de son seul commit, poussé sur sa branche) et **passée en « prête »** : un seul
  build iPhone pour elle (CI-ECO 1). Merge au run suivant si tout est vert et la capture iPhone de l'Accueil lue.
- Relevé de l'examen bêta (« TestFlight — examen bêta (relevé) », lecture seule) : **refusé par les permissions de
  la session**, pas de nouvel essai. 1462.1462 toujours « en examen » d'après le dernier relevé.
- **POLISH-SIM-200** (Ventre sans technique J14 : Tendances s'ouvrait sur Bien-être seul alors que la persona suit sa
  digestion). T1 du 07/11 relue et gardée (bien-être d'abord, Semaine). Avec l'objectif digestion, Tendances s'ouvre
  sur Bien-être **et** Confort digestif quand la digestion a sa courbe ; sans courbe de bien-être, la digestion passe
  avant les autres mesures. Sans l'objectif : rien ne change. Tests d'abord (rouges, puis verts) :
  `trendsData.test.js`, `Trends.test.jsx`. Suite complète : 4 883 tests verts ; lint sans erreur ; build OK. Capture lue :
  [tendances-digestion-deux-courbes.png](captures/2026-12-03-1130/tendances-digestion-deux-courbes.png) (deux
  puces, Semaine, légende et échelle digestive ; avertissement de cible 24×24 des croix « Retirer », déjà là avant).
- Code partagé, aucun correctif iPhone (aucun ne touche `Trends.jsx` ni `trendsData.js`) ; ligne PARITE.md ; note
  de Nouveautés commune.
- PR **brouillon** empilée sur #1414 (deux PR avec build iPhone au plus, CI-ECO 4).

## Suite proposée
1. Merger #1414 une fois son build iPhone vert et la capture de l'Accueil lue ; puis remettre la PR de ce run sur
   main, la passer en « prête » (un build iPhone) et la merger au run d'après.
2. Vérifier « Tests », émulateur et « Play — AAB » de 7cd862f (en cours à 10:50 UTC) ; vérifier le départ de TestFlight et de l'Alpha du
   02/12 au soir ; ajouter la build iPhone à « Testeurs Halcya » dès qu'Apple l'a traitée ; puis « TestFlight —
   expiration » (garde 1244.1244 et 1462.1462).
3. Polish suivant : POLISH-SIM-201 (Ouvrir / Partager après « Créer le PDF ») ou 199 (reproduire).

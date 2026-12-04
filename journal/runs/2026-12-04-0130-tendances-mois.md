# 04/12 01:30 — Tendances › Mois commence avec vos données (POLISH-SIM-206)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **7abd168** (v1017) ;
Alpha **101472** en examen chez Google · **TestFlight** : **1473.1473** chez « Testeurs Halcya » · **Parité** : 70 %
(33/47, inchangée : code partagé, rien de propre à l'iPhone)

## Pourquoi
Priorité (b) : #1423 (POLISH-SIM-205, 202, 204) était « prête », à jour sur main, tous ses checks verts, build iPhone
sur simulateur compris. Captures iPhone lues (Nouveau repas, détail de la famille Sommeil, Ma journée sombre ; console
sans erreur). **Le merge (squash) a été refusé par les permissions de la session**, comme pour #1421 de 19:30 à 23:30.
Ensuite le backlog : POLISH-SIM-206 (persona « Stressé et pressé », 03/12 20:30 : axe du Mois au 04/11, données dès le
19/11).

## Ce qui a été fait
- `monthStart` (`app/src/services/trendsData.js`) : en vue Mois, l'axe commence au premier jour où une courbe
  affichée, ou un repère « changement », a une valeur ; il garde au moins 7 jours jusqu'à aujourd'hui. Branché dans
  `TrendsViewer.jsx` après le tri des jours futurs (POLISH-SIM-61). Semaine et Jour inchangés ; T1 à T4 relues.
- Tests d'abord rouges puis verts (2 cas : coupe et plancher d'une semaine ; seules les courbes affichées comptent).
  Le test TS-2 (repère au 25/10 dans les données de test) a montré qu'un repère doit aussi compter : corrigé.
- Note de Nouveautés commune (Android et iPhone).
- Branche empilée sur #1423 pour éviter les conflits de journal ; PR brouillon.

## Vérifications
- `npm run test` : 4 896 tests verts ; `npm run lint` sans erreur ; `npm run build` vert.
- `npm run visual -- --routes=/tendances --history-days=14 --click=Mois`, clair et `--dark` : axe au 21/11, premier
  jour de données ; aucune erreur JS ([capture sombre](captures/2026-12-04-0130/tendances-mois-sombre.png)).
- Aucun correctif iPhone ne touche `TrendsViewer.jsx` ni `trendsData.js`.

## Suite proposée
1. Merger #1423 puis cette PR (remise sur main par cherry-pick, un build iPhone) ; ou que le propriétaire autorise
   le merge pour la routine.
2. Polish : POLISH-SIM-203 (à reproduire).

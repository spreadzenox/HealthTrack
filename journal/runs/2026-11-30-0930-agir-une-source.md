# Run 30/11 09:30 — POLISH-SIM-179 et 180 : carte Agir sur la même liste qu'Agir ; Tendances › Jour sans contradiction

**Type** : 🔧 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 0523ecc (#1370) verte
au départ (Tests, émulateur A56) ; Alpha : 101425 (version du 29/11) en examen chez Google · **TestFlight** :
1424.1424 chez « Testeurs Halcya » ; 1244.1244 gardée pour la version 893 · **Parité** : 70 % (33/47), inchangée

## État de départ
- Aucune PR « [Auto] » ouverte ; #51 (`cursor/*`) pas touchée. Rien en cours sur main.
- 09:30, heure de Paris : run de code. Pris : POLISH-SIM-179 puis 180 (suite proposée par le run de 08:30), regroupés
  dans une seule PR pour un seul build iOS (CI économe).

## Fait
- **POLISH-SIM-179** : cause trouvée : `rememberPistesSummary` n'est plus appelé nulle part depuis la refonte, le
  résumé `healthtrack_pistes_summary` n'est donc jamais écrit et la carte disait « Aucune piste à tester » quand Agir
  en proposait une. `proposedPistes(results, busyKeys)` (`services/resultsView.js`) devient la liste unique de la
  page Agir et de la carte de l'Accueil ; l'Accueil lit le dernier résultat connu de l'analyse (`lastAnalysis`, aucun
  calcul ni lecture de plus) ; `busyTrialKeys` retire, comme Agir, les facteurs déjà en essai ou gardés. Tests
  d'abord (résumé vide, analyse présente → « 1 piste à tester » ; facteur en essai non compté).
- **POLISH-SIM-180** : la phrase « Rien de ce que Halcya compare n'explique cette note basse. » devient « Rien de ce
  que Halcya compare ne va avec une note plus basse ce jour-là. » (spec du BACKLOG), test mis à jour.
- Reste noté au BACKLOG : POLISH-PISTES-RESUME (les propositions FODMAP d'Agir et `DigestBlock` lisent encore le
  résumé mort).
- Nouveautés Android et iPhone ; ligne de `PARITE.md`. Aucun correctif iPhone. Aucune donnée ne sort.

## Suite proposée
1. Finir la PR (build iOS sur simulateur, captures) puis merge.
2. POLISH-PISTES-RESUME ; POLISH-SIM-181 à trancher avec le brief au run « idées » de 20:30.
3. 02/12 : P44-2b (fin de Gold offert).

## Pour le propriétaire
Rien de nouveau. Toujours en tête : recruter des testeurs (4 sur 12), PI2, le message E aujourd'hui, P51.

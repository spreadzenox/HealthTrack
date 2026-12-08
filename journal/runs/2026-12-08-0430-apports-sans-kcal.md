# 08/12 04:30 — Ma journée : vos apports sans kcal si vous ne comptez pas les calories (POLISH-SIM-243)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **74730fa** (#1496),
Build & Release vert, release **v1072** (APK 35,8 Mo) · **TestFlight** : **1540.1540** chez « Testeurs Halcya »
(inchangé) · **Parité** : 70 % (33/47, inchangée)

## Pourquoi
Priorité (b) : deux PR de la routine ouvertes. #1496 (POLISH-SIM-242) verte, à jour sur main, build iOS vert ;
#1497 (POLISH-SIM-243) en brouillon, préparée par le run de 03:30. Pas un run « idées » (04:30 à Paris).

## Ce qui a été fait
- **#1496 mergée** (squash, 74730fa) après lecture des captures : Android (journal du run 03:30) et iPhone
  (`captures/pr-1496`, `iphone-16e-demo-clair-tendances-jour-veille.png` : « estimation du jour 4,1 avec les jours
  voisins », mise en page propre). Build & Release vert, v1072 publiée.
- **#1497 finie** : rebasée sur main. En voulant la capture, la ligne « Vos apports jusqu'ici » n'apparaissait pas du
  tout sur Ma journée : `TodayIntake` calcule avec `computeTotalsFromItems`, qui lève une erreur tant que la table
  Ciqual (chargée à la demande, perf D2) n'est pas là, et le composant ne se re-rendait jamais. Chez un utilisateur,
  la ligne n'apparaît donc qu'après avoir ouvert Nutrition ou noté un repas dans la session ; c'est aussi pourquoi le
  run du 07/12 09:30 n'avait pas reproduit 243.
  - **243** : sans comptage des calories (`getCalorieGoal().enabled` faux), la ligne kcal est retirée ; le reste demeure.
  - **243b** : `TodayIntake` utilise `useNutritionTable()` (charge la table et re-rend à son arrivée) ; le bloc ne le
    monte que s'il y a un repas du jour, pour ne pas charger 1,3 Mo sans raison.
  - Nutrition et le détail d'un repas gardent les kcal : pages détaillées qu'on ouvre exprès (point 3 du brouillon,
    tranché ainsi ; à revoir si une persona s'en plaint).
- `npm run visual -- --no-calories` : pose « Ne pas compter les calories » avant le chargement (documenté en tête du
  script).
- Note de Nouveautés commune `2026-12-08-0430-apports-sans-kcal.json`.

## Vérifications
- `DigestBlock.test.jsx` : 243 et 243b rouges avant, verts après ; suite complète 4 974 tests verts ; lint des
  fichiers touchés propre ; `npm run build` OK.
- Captures (Ma journée, objectif digestion, un repas noté, 13:00) : [sans kcal](captures/2026-12-08-0430/ma-journee-apports-sans-kcal.png),
  [sombre](captures/2026-12-08-0430/ma-journee-apports-sans-kcal-sombre.png),
  [avec kcal, réglage par défaut](captures/2026-12-08-0430/ma-journee-apports-avec-kcal.png). Aucune erreur JS.

## iPhone
Code partagé, aucun correctif ; PARITE.md à jour. Build iOS de PR quand #1497 passe « prête » (un seul build).
Envois du 07/12 au soir (TestFlight, cron 20:20 UTC ; Alpha, cron 22:45 UTC) pas encore partis à 03:45 UTC : les
jours précédents, GitHub les a lancés entre 01:40 et 03:50 UTC. À vérifier au run suivant ; si rien n'est parti,
lancer « iOS — TestFlight » à la main sur main.

## Suite
- Run suivant : merger #1497 si build iOS et émulateurs verts, après les captures iPhone de Ma journée.
- POLISH-SIM-240 à 243 soldés. Restent les propositions en attente du propriétaire (PROP-SIM-19, 22, 23, 24 ;
  POLISH-REVUE-16).

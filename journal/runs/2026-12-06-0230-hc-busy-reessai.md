# 06/12 02:30 — Le test Health Connect réessaie quand la base est verrouillée (INFRA-HC-BUSY)

**Type** : 🧰 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main au départ **e044ac9**,
job émulateur API 36 rouge · **TestFlight** : 1497.1497 chez « Testeurs Halcya » ; build iOS, TestFlight et Alpha du
05/12 au soir pas encore partis à 01:35 UTC (cron en retard, CD-CRON-RETARD) · **Parité** : 70 % (33/47, inchangée)

## Pourquoi
Priorité (a) : sur main, « Test — émulateur Samsung Galaxy A56 » a échoué sur le commit de journal e044ac9 (job
API 36), avec `SQLiteDatabaseLockedException: database is locked (code 5 SQLITE_BUSY)` à l'insertion des pas de
`healthConnect_readRecordsInSyncRange`. Troisième fois (05/11, 29/11, 06/12) : INFRA-HC-BUSY disait « à la 3ᵉ fois,
réessayer l'écriture ». L'app n'écrit rien dans Health Connect : c'est le test qui insère ses données synthétiques.

## Ce qui a été fait
- Job relancé sur main (rerun-failed-jobs du run 47591421703).
- `HealthConnectTest.kt` : les quatre insertions passent par `insertTolerantOfConflict`, qui réessaie deux fois (500 ms,
  1 s) sur un conflit (sommeil, comportement d'origine : la relecture juge au 3ᵉ échec) et sur une base verrouillée
  (`SQLiteDatabaseLockedException`, cherchée dans la chaîne des causes ; au 3ᵉ échec l'erreur remonte). Toute autre
  erreur remonte tout de suite. Aucun test retiré ni assoupli : chaque relecture garde ses assertions.

## Vérifications
- Le test instrumenté ne se compile que dans la CI (pas de SDK Android ici) : la PR lance les émulateurs.
- Aucun code de l'app ni de l'iPhone touché : pas de Nouveautés, pas de build iPhone.

## Apprentissages / décisions
- Un échec intermittent de l'émulateur se note avec sa date ; à la 3ᵉ fois, on corrige le test plutôt que de relancer.

## Suite proposée
1. Merger la PR quand les émulateurs sont verts ; vérifier que la relance de main est verte.
2. Vérifier la build TestFlight et l'Alpha du 05/12 au soir, puis la soumission au groupe externe.
3. POLISH-SIM-228, 229. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19.

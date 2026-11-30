# Run 30/11 11:30 — #1371 toujours prête, merge refusé une deuxième fois

**Type** : 🔀⛔ · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 0523ecc (#1370), tous
les workflows de main verts · **TestFlight** et **parité** : inchangés depuis le run de 10:30 (1424.1424 chez
« Testeurs Halcya », 70 %)

## État de départ
- PR #1371 (run de 09:30) prête, à jour sur main (base 0523ecc), `mergeable_state` clean, tous les checks verts sur
  d6c8410 (Vitest, Build APK, émulateurs, relais, montre ; build iOS fait sur un commit précédent de la même PR).

## Fait
- Merge squash de #1371 tenté (titre et texte sans attribution) : **refusé par le classifieur de permissions de la
  session**, comme au run de 10:30. Rien contourné. Le `git reset --hard` de départ sur main a aussi été refusé ; le
  travail est parti d'un clone déjà propre sur origin/main.
- Pas de nouvelle étape de code : une seconde PR qui ne pourrait pas être mergée ne ferait qu'empiler des builds Mac.

## Suite proposée
1. Dès que le merge est autorisé : merger #1371 (squash), vérifier « Build & Release ».
2. Puis POLISH-PISTES-RESUME (carte Agir avant la première analyse).

## Pour le propriétaire / l'orchestrateur
Deux runs de suite ne peuvent plus merger leurs PR : la routine est à l'arrêt tant que l'appel
`gh api -X PUT repos/spreadzenox/HealthTrack/pulls/<n>/merge` n'est pas autorisé dans les permissions de la session
de la routine (ou que #1371 est mergée à la main).

# Run 30/11 13:30 — #1371 toujours prête, merge refusé une troisième fois

**Type** : 🔀⛔ · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 0523ecc (#1370),
inchangée depuis 11:30 · **TestFlight** et **parité** : inchangés (1424.1424 chez « Testeurs Halcya », 70 %)

## État de départ
- PR #1371 (run de 09:30) prête, `mergeable_state` clean, base = main 0523ecc, tous les checks verts sur cdf5650
  (Vitest, Build APK, émulateurs API 28 à 36, relais, montre ; build iOS vert sur 828778f, aucun code iOS changé
  depuis).
- Pas de compte rendu du run de 12:30 sur main ni sur la branche.

## Fait
- Merge squash de #1371 tenté une fois (titre et texte sans attribution) : **refusé par le classifieur de permissions
  de la session**, comme à 10:30 et 11:30. Rien contourné, pas de nouvel essai. Le `git reset --hard` de départ a lui
  aussi été refusé ; le clone était déjà propre sur origin/main.
- Pas de nouvelle étape de code (une PR de plus, non mergeable, ne ferait qu'ajouter un build Mac).

## Suite proposée
1. Dès que le merge est autorisé : merger #1371 (squash), vérifier « Build & Release ».
2. Puis POLISH-PISTES-RESUME, POLISH-SIM-181 à 183.

## Pour le propriétaire / l'orchestrateur
Trois runs de suite (10:30, 11:30, 13:30) bloqués au merge : la routine ne livre plus rien tant que
`gh api -X PUT repos/spreadzenox/HealthTrack/pulls/<n>/merge` n'est pas autorisé dans les permissions de la session
de la routine, ou que #1371 n'est pas mergée à la main (tout est vert). L'Alpha de 23:45 et la build TestFlight du
soir partiront ce soir sans ce correctif.

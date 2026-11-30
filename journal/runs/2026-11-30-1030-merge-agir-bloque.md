# Run 30/11 10:30 — #1371 vérifiée, merge refusé par les permissions de la session

**Type** : 🔀 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 0523ecc (#1370), rien
de nouveau depuis le run de 09:30 ; Alpha : 101425 en examen chez Google · **TestFlight** : 1424.1424 chez « Testeurs
Halcya » ; 1244.1244 gardée pour la version 893 · **Parité** : 70 % (33/47), inchangée

## État de départ
- PR #1371 (run de 09:30, POLISH-SIM-179 et 180) ouverte, prête, à jour sur main, `mergeable_state` clean. Tous les
  checks verts, dont « Build iOS (simulateur) et captures » (08:38 → 09:21 UTC) et les émulateurs Android.
- #51 (`cursor/*`) pas touchée.

## Fait
- Vérifications refaites sur la branche : `npm ci`, `npm run build`, `npm run visual` (tous les écrans ok).
- Captures relues : iPhone (`captures/pr-1371`) Accueil et Agir (« Dormir au moins 7 h 55 », Commencer) ; Android
  `agir-1` (même piste) et `dashboard-2`.
- Constat : dans `npm run visual`, l'Accueil est capturé avant Agir, donc avant tout calcul de l'analyse ; la carte dit
  « Aucune piste à tester pour l’instant ». Le correctif marche dès que l'analyse a été calculée une fois (cache
  persistant lu par `lastAnalysis`), mais pas sur une installation neuve. Pas bloquant (mieux qu'avant dans tous les
  cas) : noté dans POLISH-PISTES-RESUME au BACKLOG plutôt que de repousser du code et relancer une heure de Mac.
- **Merge refusé** : l'appel de merge (squash, sha 828778f) a été refusé par le classifieur de permissions de la
  session (« Destructive or Unwanted Actions »). Rien contourné. Ce compte rendu est poussé sur la branche de #1371
  (journal seul : pas de nouveau build Mac).

## Suite proposée
1. Run suivant : merger #1371 (squash, titre et texte sans attribution), vérifier « Build & Release ».
2. POLISH-PISTES-RESUME (avec le cas « aucune analyse encore » ci-dessus).
3. 02/12 : P44-2b (fin de Gold offert).

## Pour le propriétaire
Si les runs suivants voient aussi leur merge refusé, il faut autoriser le merge des PR « [Auto] » dans les permissions
de la session de la routine (`gh api -X PUT …/pulls/<n>/merge`). Sinon rien de nouveau : recruter des testeurs (4 sur
12), PI2, le message E aujourd'hui, P51.

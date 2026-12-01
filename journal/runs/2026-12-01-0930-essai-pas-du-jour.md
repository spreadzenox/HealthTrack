# Run 01/12 09:30 — la carte de l'essai dit les pas du jour ; TestFlight du 30/11 lancé à la main

**Type** : 🔧 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 95070d4 vert (Tests,
émulateur ; release v1003) ; Alpha du 30/11 (cron de 23:45) toujours pas partie à 08:30 UTC · **TestFlight** :
« iOS — TestFlight » lancé à la main sur main à ~08:40 UTC (cron de 21:20 du 30/11 jamais parti) ; dernière chez les
testeurs : 1424.1424 · **Parité** : 70 % (33/47), inchangée (code partagé)

## État de départ
- Aucune PR de la routine ouverte ; #51 (`cursor/*`) pas touchée. `git reset --hard` refusé par les permissions :
  clone placé sur origin/main par `git checkout --detach origin/main` (aucun changement local).
- Dernier cron parti : « Votre avis — résumé » le 30/11 17:27 UTC. Rien depuis (CD-CRON-RETARD).

## Fait
- **Lancement manuel de « iOS — TestFlight »** (workflow_dispatch, main), comme prévu au run de 08:30 et permis par
  CI-ECO (2). Accepté cette fois. Le prochain run vérifie la build chez Apple, puis examen bêta et expiration.
- **POLISH-SIM-182b** (relevé « Stressé et pressé » J14 du 30/11) : un jour « avec » d'un essai sur les pas ou le
  temps d'écran, la carte de l'essai de l'Accueil dit « Essai · jour 1 sur 10 · jour avec : 462 pas jusqu’ici »
  (avant 21 h, même mot que « Vos données du jour » ; le soir, le nombre seul). `homeTrial(rows, now, { summary })`
  (`trials.js`, drapeau `cumulative` dans `MEASURED`) ; l'Accueil passe le résumé du jour qu'il a déjà lu.
  Sommeil, habitudes, facteurs sans mesure et jours « sans » : ligne inchangée. Objectifs et Agir inchangés.
- Outil de captures : `--trial-factor=steps` (« Faire au moins 8 200 pas »).
- Notes de Nouveautés : `2026-12-01-0930-essai-pas-du-jour.json` (play, sideload) et sa jumelle iPhone (appstore).

## Vérifications
- Test d'abord (`trials.test.js` : matin « jusqu’ici », soir sans, sans pas reçus, jour sans, sommeil).
- `npm run test` : 4 865 tests verts ; `npm run lint` : 0 erreur ; `npm run build` OK.
- Capture `npm run visual -- --play --routes=/ --trial=1 --trial-factor=steps --now=08:30` regardée : carte Agir
  « Faire au moins 8 200 pas / Essai · jour 1 sur 10 · jour avec : 462 pas jusqu’ici », et « Pas 462 jusqu’ici ·
  d’habitude 7 181 par jour » plus bas : mêmes chiffres, même mot. Aucune erreur JS.
- PR ouverte en brouillon puis passée prête : build iOS sur simulateur (captures iPhone) avant merge.

## Suite proposée
1. Run suivant : build iOS de la PR et émulateurs verts, capture iPhone de l'Accueil regardée, merge.
2. Vérifier la build TestFlight lancée à la main (traitée par Apple → examen bêta, expiration des anciennes).
3. 02/12 : P44-2b (fin de Gold offert).

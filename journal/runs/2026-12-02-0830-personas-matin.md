# 02/12 08:30 — Personas du matin ; émulateur API 35 de main relancé

**Type** : 💡 (run « idées », aucun code de l'app) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main bc37e15 (#1400, journal seul), Tests vert, émulateur API 35 tombé puis relancé ; release **v1007**
(inchangée) · **TestFlight** : 1444.1444 chez les testeurs (inchangé) · **Parité** : 70 % (33/47), inchangée

## État de départ
- `git reset --hard origin/main` refusé par les permissions ; le clone était déjà sur origin/main (bc37e15), propre.
- PR ouvertes : #51 (`cursor/*`, pas touchée). Aucune PR « [Auto] » en cours.
- Émulateur de main : le job API 35 est tombé sur #1399 (annulé par le push suivant après 23 min) et sur #1400
  (délai de 30 min). Même schéma les deux fois : après « Rapport PDF », `adb: device offline`, puis `adb install` de
  la variante play attend sans fin. Les jobs API 36, 34, 32, 28 sont verts ; aucun code changé depuis le dernier vert
  (04:54 UTC).
- Crons : « iOS — TestFlight » (dernier 01/12 09:24) et « Play — Alpha » (dernier 01/12 11:13) du 01/12 au soir
  toujours pas partis à 07:30 UTC (CD-CRON-RETARD).

## Fait
- **Émulateur** : `rerun-failed-jobs` sur le run de #1400 (le job API 35 tournait encore en fin de run). Nouvelle
  ligne INFRA-EMU-OFFLINE au BACKLOG, avec le correctif prévu à la 3ᵉ occurrence.
- **Deux personas** ([synthèse](../simulations/2026-12-02-0830-synthese.md)) : « Tout mesurer » J1 (Android seul) et
  « Stressé et pressé » J45 (Samsung + Galaxy Watch). Au BACKLOG : POLISH-SIM-188 (la note du jour s'affiche avec un
  autre chiffre, 2 personas sur 2), 189 (fiche Sommeil : médiane et moyennes mêlées, vérifié dans le code), 190
  (carte Agir de l'Accueil sans piste), 191 (moyenne de 7 jours avec 2 notes), 192 (exemple de la visite). Relevés :
  « go courbes » (4ᵉ persona), PROP-SIM-22 (6ᵉ).
- Incident : la consigne de « Tout mesurer » est partie sans le texte du brief ; l'agent a listé des noms de fichiers
  pour le retrouver sans en ouvrir, puis a joué en accès visuel seul.
- `npm run test` : 4 865 tests verts.
- Heures de Mac de S49 : 12,2 h en 3 jours, 4,1 h par jour (inchangé, aucun build macOS depuis 00:32 UTC).

## Suite proposée
1. Run de code suivant : POLISH-SIM-189 (petit, vérifié), puis 190 ; 188 après lecture de TS-1.
2. Si l'émulateur API 35 retombe : INFRA-EMU-OFFLINE.
3. 02/12, avant 23:00 UTC : dernier relevé P44. Quand TestFlight du 01/12 est traité : ios-store-beta-submit.yml,
   puis expiration des anciennes.

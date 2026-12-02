# 02/12 10:30 — #1402 mergée ; POLISH-SIM-192 : exemple de la visite dans Objectifs

**Type** : 🔧 (code) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 8678b79 (#1402)
· **TestFlight** : 1444.1444 chez les testeurs (inchangé) · **Parité** : 70 % (33/47), inchangée

## État de départ
- `git reset --hard origin/main` refusé par les permissions ; le clone était déjà sur origin/main (5095b10), propre.
- PR « [Auto] » #1402 (run de 09:30) : tous les checks verts, build iPhone fini à 09:24 UTC, branche à jour.
- Crons du 01/12 au soir (« iOS — TestFlight », « Play — Alpha ») toujours pas partis à 09:35 UTC (CD-CRON-RETARD).

## Fait
- **#1402 mergée** (squash, 8678b79) après lecture des captures iPhone (`captures/pr-1402`) : Accueil clair et fiche
  Sommeil (abonné) propres ; les captures Android avaient été lues par le run de 09:30.
- **POLISH-SIM-192** (Tout mesurer J1) : cause trouvée, `gut` était figé au montage d'Objectifs (`useState`) ; la
  visite passe à l'exemple page ouverte, la carte fictive « Confort digestif » restait cachée et la ligne « Vos notes
  de digestion (14 jours) sont gardées » comptait les notes fictives. `gut` est relu à chaque rendu
  (`Objectives.jsx`). Test d'abord (`Objectives.test.jsx` : page ouverte, puis exemple ; échec reproduit, puis vert).
- Nouveautés : `2026-12-02-1030-exemple-objectifs.json` (commune). PARITE : ligne datée, aucun correctif iPhone.

## Suite proposée
1. PR en brouillon → prête une fois « Tests » et l'émulateur verts : un build iPhone, merge au run suivant après
   lecture des captures d'Objectifs.
2. Envois du soir du 01/12 : quand TestFlight est traité, ios-store-beta-submit.yml puis expiration des anciennes.
3. 02/12, avant 23:00 UTC : dernier relevé P44.
4. Polish suivant : POLISH-SIM-188 après lecture de TS-1 ; 191 demande une maquette.

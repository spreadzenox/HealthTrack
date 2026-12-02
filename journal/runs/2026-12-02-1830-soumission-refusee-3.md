# 02/12 18:30 — soumission bêta de 1462.1462 refusée une 3e fois ; journaux regroupés

**Type** : 📝⛔ · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main fcc67a5 (#1407),
release **v1010** (APK 35,7 Mo, 02/12 14:33 UTC) inchangée · **TestFlight** : 1444.1444 chez les testeurs ;
**1462.1462** envoyée à Apple, pas encore soumise · **Parité** : 70 % (33/47), inchangée

## État de départ
- `git reset --hard origin/main` refusé par les permissions ; passage sur origin/main en détaché (fcc67a5), clone propre.
- main vert (Tests, émulateur, « iOS — build simulateur » du cron, « iOS — TestFlight » du cron à 16:11 UTC).
- PR « [Auto] » ouvertes : #1408 et #1409 (journal seul, runs de 16:30 et 17:30, checks verts). Reprises ici.

## Fait
- **Lancement de `ios-store-beta-submit.yml` (build 1462.1462, sur main) refusé une 3e fois** par les permissions
  de la session. Rien contourné. Pas de nouvel essai, ni de lancement manuel de « Relais — déploiement » (même type
  de geste) : le dernier relevé P44-2b du 02/12 ne peut donc pas être lu par la routine avant 23:00 UTC.
- Comptes rendus de 16:30 et 17:30 regroupés avec celui-ci dans une seule PR (#1409) ; #1408 fermée.
- Pas de PR de code : les restes de polish attendent des réponses du propriétaire (PROP-SIM-20, PROP-SIM-22,
  « go courbes ») et chaque merge ou lancement peut être refusé.

## Suite proposée
1. **Propriétaire** : onglet Actions → « TestFlight — examen bêta (soumission) » → Run workflow sur main (champ
   build vide), ou autoriser ce lancement pour la routine. Puis « TestFlight — expiration » (garde 1244.1244).
2. P44-2b : sans relevé frais, les 3 installations déjà inscrites gardent Gold jusqu'au 27/12. Une installation qui
   aurait analysé son 1er repas le 02/12 serait vue au prochain déploiement du relais (à rattraper alors).
3. Ce soir : vérifier le départ de « Play — Alpha » (23:45), en retard possible (CD-CRON-RETARD).

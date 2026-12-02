# 02/12 17:30 — soumission bêta de 1462.1462 refusée une 2e fois par les permissions

**Type** : 📝⛔ · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main fcc67a5 (#1407),
release **v1010** (APK 35,7 Mo) inchangée · **TestFlight** : 1444.1444 chez les testeurs ; **1462.1462** envoyée à
Apple (02/12 14:39 UTC), pas encore soumise · **Parité** : 70 % (33/47), inchangée

## État de départ
- `git reset --hard origin/main` refusé par les permissions ; le clone était déjà propre sur origin/main (fcc67a5).
- PR « [Auto] » ouverte : #1408 (journal du run de 16:30, checks verts, à jour sur main). Reprise ici.
- Le cron « iOS — TestFlight » du 01/12 au soir est enfin parti le 02/12 à 16:11 UTC (≈ 19 h de retard,
  CD-CRON-RETARD) : envoi sauté, rien de nouveau depuis 1462.1462. « iOS — build simulateur » (cron) en cours.

## Fait
- **Lancement de `ios-store-beta-submit.yml` (build 1462.1462, sur main) refusé une 2e fois** par les permissions
  de la session. Rien contourné, pas de nouvel essai ; l'expiration des anciennes builds attend aussi.
- Pas de PR de code : un merge ou un lancement de workflow peut être refusé, une PR de plus coûterait un build
  iPhone pour rester en attente.

## Suite proposée
1. **Propriétaire** : lancer « TestFlight — examen bêta (soumission) » sur main (onglet Actions, champ build vide ou
   `1462.1462`), ou autoriser ce lancement pour la routine. Ensuite « TestFlight — expiration » (garde 1244.1244).
2. 02/12 avant 23:00 UTC : dernier relevé P44 (Gold prolongé pour les testeurs actifs).
3. Ce soir : vérifier le départ de « Play — Alpha » (23:45), en retard possible.
4. Polish : POLISH-SIM-186 attend PROP-SIM-20 ; « go courbes » et PROP-SIM-22 attendent le propriétaire.

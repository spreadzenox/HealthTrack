# 02/12 16:30 — v1010 publiée ; soumission de la build iPhone 1462.1462 refusée par les permissions

**Type** : 📝⛔ · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main fcc67a5 (#1407),
release **v1010** (APK 35,7 Mo) · **TestFlight** : 1444.1444 chez les testeurs ; **1462.1462** envoyée à Apple
(14:39 UTC) · **Parité** : 70 % (33/47), inchangée

## État de départ
- `git reset --hard origin/main` refusé par les permissions ; travail sur un `checkout --detach origin/main`.
- Aucune PR « [Auto] » ouverte. main vert : Tests et émulateur sur fcc67a5 ; Build & Release, émulateur et
  « Play — AAB » sur 6bb51af (#1405) ; release **v1010** publiée avec son APK (35 714 865 octets).
- « iOS — TestFlight » lancé à la main au run de 15:30 : succès, build **1462.1462** envoyée à 14:39 UTC.

## Fait
- **Soumission à l'examen bêta refusée par les permissions de la session** : le lancement de
  `ios-store-beta-submit.yml` (build 1462.1462, sur main) a été bloqué avant tout appel. Rien contourné, pas de
  nouvel essai. L'expiration des anciennes builds attend donc aussi.
- Pas de PR de code : les gestes vers l'extérieur (merge, lancement de workflow) sont refusés à cette session, une
  PR de plus resterait en attente et coûterait un build iPhone.

## Suite proposée
1. Run suivant : lancer `ios-store-beta-submit.yml` avec `build=1462.1462` (ou vide), puis
   `ios-store-beta-expire.yml` (garder 1244.1244, la dernière validée et celle en examen depuis moins de 24 h).
   À défaut, le propriétaire peut le lancer depuis l'onglet Actions (workflow « TestFlight — examen bêta
   (soumission) », branche main).
2. 02/12 avant 23:00 UTC : dernier relevé P44 (Gold prolongé pour les testeurs actifs).
3. Ce soir : vérifier que « Play — Alpha » (23:45) part, en retard possible (CD-CRON-RETARD).
4. Polish : POLISH-SIM-186 attend PROP-SIM-20 ; « go courbes » et PROP-SIM-22 attendent le propriétaire.

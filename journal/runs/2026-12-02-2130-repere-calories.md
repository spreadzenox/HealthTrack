# 02/12 21:30 — #1409 mergée ; 1462.1462 soumise à l'examen bêta ; POLISH-SIM-194 en PR

**Type** : 🔧 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 96a93d6 (#1409),
release **v1010** inchangée (journal seul), Alpha **101462** en examen chez Google · **TestFlight** : 1444.1444 chez
les testeurs ; **1462.1462** ajoutée à « Testeurs Halcya » et en examen bêta · **Parité** : 70 % (33/47), inchangée

## État de départ
- `git reset --hard origin/main` refusé par les permissions ; HEAD détaché déjà sur origin/main (fcc67a5), propre.
- main vert. PR « [Auto] » ouverte : #1409 (journal 16:30 à 20:30), 12 checks verts, à jour sur main.

## Fait
- **#1409 mergée** (squash, titre et texte écrits sans attribution) → main 96a93d6.
- **« TestFlight — examen bêta (soumission) » lancé sur main** (build vide), accepté cette fois (run 46964304467,
  succès) : build **1462.1462** traitée par Apple, « À tester » rempli, ajoutée au groupe externe « Testeurs Halcya »,
  soumise à l'examen bêta. Version de l'App Store intacte. Expiration de 1444.1444 au run qui verra 1462.1462 validée
  (1244.1244, celle de la soumission App Store, reste gardée).
- **« Relais — déploiement » lancé sur main** (run 46964566673, succès) pour le dernier relevé P44-2b avant 23:00 UTC :
  les 3 mêmes installations (64, 4 et 7 repas), déjà inscrites ; 0 sans jeton accepté, 344 écartées. **P44-2b soldée**,
  rien à changer : ces 3 testeurs gardent Gold jusqu'au 27/12, les autres repassent en gratuit après ce soir.
- **POLISH-SIM-194** (persona « Prendre soin de soi » J45) : la feuille « Votre repère de calories » disait
  « C’est un repère » sans dire lequel, et « par pas de 50 » se lisait comme des pas. Désormais : « Estimé d’après
  votre profil et vos pas, pour garder votre poids. À vous de l’ajuster. » et « kcal par jour, de 50 en 50 »
  (`CalorieTargetSheet.jsx`, test d'abord dans `CalorieTargetSheet.test.jsx`). Le calcul est bien celui de l'entretien
  (Mifflin-St Jeor × activité). Code partagé, aucun correctif iPhone ; note de Nouveautés commune.

## Vérifications
- En local : `npm run test` (vert), `build` (vert), `lint` (0 erreur), `visual` (vert, aucune erreur JS ; la feuille
  n'est pas dans le parcours des captures, son texte est couvert par le test). Captures des deux côtés à regarder sur
  le build de la PR avant le merge.

## Suite proposée
1. Run suivant : passer la PR en « prête » si elle ne l'est pas, build iPhone, captures de la feuille des deux côtés,
   merge.
2. Dès que 1462.1462 est validée par Apple : « TestFlight — expiration » (garde 1244.1244 et 1462.1462).
3. Polish suivant : POLISH-SIM-193 (puce « Poids · dès 3 pesées ») ou 196 (deux notes digestives le même jour).

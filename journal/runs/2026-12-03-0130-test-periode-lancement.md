# 03/12 01:30 — test daté réparé (fin de la période de lancement)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 96a93d6, release
**v1010** inchangée, Alpha **101462** en examen chez Google · **TestFlight** : 1444.1444 chez les testeurs ;
1462.1462 en examen bêta depuis le 02/12 20:31 UTC · **Parité** : 70 % (33/47), inchangée

## État de départ
- PR « [Auto] » ouvertes : #1410 (verte) et #1411 (empilée, contient #1410). Le dernier commit de #1411
  (journal de 00:30) a **« Frontend (Vitest) » rouge** : 1 test sur 4 916.
- Cause : `Onboarding.face.test.jsx` (ACC-9) posait une période de lancement finissant le **02/12 23:00 UTC**, en
  dur. Depuis 23:00 UTC la période est passée, l'écran « Gold est offert pendant le test » ne s'affiche plus
  (comportement voulu de l'app) et le test échoue. main 96a93d6 porte le même test : **main serait rouge** au
  prochain passage des tests.

## Fait
- Test réparé : l'échéance est calculée à partir de l'horloge (aujourd'hui + 10 jours) et le mois n'est plus
  imposé dans le texte attendu. Aucun code de l'app ne change. Suite complète en local : 0 échec.
- Autres dates fixes de période de lancement dans les tests (`LaunchEndCard`, `entitlement`, `platform.appstore`) :
  vérifiées, elles testent des périodes passées ou formatent une date sans dépendre de l'horloge ; la suite passe.
- Commit poussé sur la branche de #1411 (réparer ce qui la bloque, règle CI-ECO 1). Merge retenté une fois.

## Suite proposée
1. Si le merge reste refusé : **propriétaire**, merger #1411 (squash) puis fermer #1410 ; sans ce merge, main
   passera rouge au prochain push (même test).
2. Dès que 1462.1462 est validée par Apple : « TestFlight — expiration » (garde 1244.1244 et 1462.1462).
3. Polish suivant : POLISH-SIM-193 ou 197.

# Run 29/11 20:30 — Calories du jour : maquette (R29-REPAS-CALORIES), rythme des rappels (R29-NOTIF-PLUS)

**Type** : 💡 run « idées » (20:00, sans code produit) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main verte (4ee83a1 : Build & Release, Play — AAB, Tests, émulateur A56 verts) · **TestFlight** :
1400.1400 chez « Testeurs Halcya » ; 1244.1244 gardée pour la version 893 ; build du soir à venir (cron de 21:20) ·
**Parité** : 70 % (33/47), inchangée

## État de départ
- #1358 (R29-NOTIF-IOS, run de 19:30) ouverte, tous les checks verts (Vitest, Build APK, 5 émulateurs, build iOS sur
  simulateur terminé à 19:11 UTC), branche à jour sur main. Son compte rendu prévoyait le merge au run suivant.
  Aucun écran ne change. #51 `cursor/*` pas touchée.

## Fait
- **#1358 mergée** (squash, 15138f4), diff relu (`reminderNotifications.js`, une fois par lancement, iOS seulement).
- **R29-REPAS-CALORIES, maquette** : `journal/maquettes/calories-du-jour/` (`maquette.html`, `render.mjs`, 5
  captures + l'état actuel). Carte « Calories du jour » à la place de « Repas 0 sur 3 », repère proposé une fois par
  `computeDailyEnergyKcal` (déjà dans l'app), réglable par 50 kcal ; quête faite à 90 % ; rien d'affiché au-delà
  (règle 6, troubles alimentaires) ; compte pour une chose ; case « Compter mes calories » dans Paramètres.
  Vérifié dans le code : les kcal viennent de la table Ciqual locale (`mealKcal`, `mealUncounted`) ; la recherche
  d'aliments et « Refaire » ne coûtent aucun crédit IA. Conflit noté : brief § 5 « aucune calorie ici », remplacé
  pour Ma journée par la décision du 29/11.
- **R29-NOTIF-PLUS, rythme** au BACKLOG : constat (les 3 rappels sont éteints par défaut, rien après une absence),
  proposition à la fin de l'accueil, rappel de midi (2 par jour au plus), absence J+3/J+7/J+14 reprogrammés à chaque
  ouverture puis plus rien.
- BACKLOG (R29-NOTIF-IOS coché), PRODUIT § 2, résumé de la semaine.

## Suite proposée
1. Run de code suivant : R29-REPAS-CALORIES selon la maquette (code partagé, iPhone dans le même run), puis
   R29-NOTIF-PLUS, puis la fin de R29-REPAS-ANCIENNE-PAGE (cartes de résultat de l'analyse).
2. Vérifier sur main : Build & Release de 15138f4, build du soir et TestFlight (21:20), Alpha de 23:45 ; au matin,
   soumission bêta de la build du soir et expiration de 1400.1400.
3. Lundi 30/11 : archiver S48 (`heures-mac.sh`). 02/12 : P44-2b.

## Pour le propriétaire
Rien d'obligatoire : la maquette des calories du jour sera codée telle quelle au prochain run de code, sauf remarque.
Toujours en tête : recruter des testeurs (4 sur 12), PI2, message E, P51.

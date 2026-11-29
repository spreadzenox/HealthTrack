# Run 29/11 22:30 — Calories du jour, 1re partie (R29-REPAS-CALORIES)

**Type** : 🔧 (décision du propriétaire du 29/11, maquette du run de 20:30) · **Contrôle d'intégrité** : empreinte
conforme (dd430fbd…) · **Android** : main verte (3fdf513 : Tests et émulateur A56 verts ; 15138f4 : Build & Release,
Play — AAB verts) · **TestFlight** : 1400.1400 chez « Testeurs Halcya » ; 1244.1244 gardée pour la version 893 ; build
du soir pas encore partie à 21:30 UTC (cron de 21:20 en retard, comme d'habitude) · **Parité** : 70 % (33/47), inchangée

## État de départ
- Aucune PR de la routine ouverte ; #51 `cursor/*` pas touchée. Pas de run à 21:30.

## Fait
- `settings/calorieGoal.js` (+ tests) : compter ou non (oui par défaut), repère arrondi à 50 kcal, borné 1 000 à
  4 500, rien de stocké tant que rien n'est choisi ; joint à l'export JSON et relu à l'import (remplacer : celui du
  fichier ; ajouter : celui de l'appareil prime ; ancien fichier : rien ne change), test dans `localHealthStorage.test.js`.
- `services/dayChecklist.js` : `caloriesTask` remplace la ligne `meals` (trois cercles). Une seule chose du compte ;
  faite à 90 % du repère, ou au premier repas sans repère ; décochée : `optional`, la ligne reste mais hors du compte.
  kcal par `mealKcalExact` (table Ciqual locale, comme Nutrition), un repas dont un aliment n'a pas de kcal :
  `uncounted`. Aucune migration : seule la présentation change, les heures des repas restent.
- `DayChecklist.jsx` : carte `CaloriesLine` (total, barre `progressbar` sans couleur ni message au-delà, repas avec
  heure et kcal ou « grammes à préciser », « Photographier » et « Décrire », « Choisir mon repère » vers
  `/settings#calories`). Décochée : titre « Repas », sans chiffre.
- Bulle de l'Accueil (« 1 240 kcal », remplie vers le repère ; « Repas » à 0), points du bandeau de Pilou, widget
  Android (une ligne « Calories du jour », hors du widget si on ne compte pas). `PilouWidgetRule.java` n'a rien à
  changer (il ne lit que des libellés).
- Paramètres › « Calories du jour » (`CalorieGoalSetting`, + tests) : case, « Proposer un repère »
  (`computeDailyEnergyKcal` du profil de Données, pas compris), − et + par 50 kcal.
- Tests mis à jour (Ma journée, bulles, widget, bandeau, Accueil) : 2 choses au lieu de 4 un jour vide.
- Captures relues : Ma journée (carte vide, « Choisir mon repère »), Accueil (bulle « Repas »), Paramètres (bloc).
- Nouveautés : Android (`play`, `sideload`) et iPhone (`appstore`).

## Suite proposée
1. PR de ce run : checks, build iPhone sur simulateur (PR passée en prête), merge au run suivant si tout est vert ;
   relire les captures iPhone de Ma journée.
2. 2e partie : la feuille du repère proposée une fois au premier repas (profil manquant : sexe, âge, taille, poids),
   la bulle « Repas » de l'Accueil (R29-REPAS-TEXTE) ; une persona « Prendre soin de soi, maigrir » J14.
3. Puis R29-NOTIF-PLUS. Lundi 30/11 : archiver S48 (`heures-mac.sh`). 02/12 : P44-2b.

## Pour le propriétaire
Rien à faire. Le repère se choisit dans Paramètres › « Calories du jour » ; sans repère, la carte montre le total et
compte comme faite au premier repas.

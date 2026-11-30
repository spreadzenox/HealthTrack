# Run 30/11 00:30 — Repère de calories au premier repas (R29-REPAS-CALORIES, 2e partie)

**Type** : 🔧 (décision du propriétaire du 29/11, maquette `calories-du-jour`, capture 2) · **Contrôle d'intégrité** :
empreinte conforme (dd430fbd…) · **Android** : main verte (db41460 : Tests et émulateur A56 verts ; release v989 du
run précédent) · **TestFlight** : 1400.1400 chez « Testeurs Halcya » ; 1244.1244 gardée pour la version 893 ; build du
soir et Alpha de 23:45 pas encore partis à 23:31 UTC (crons en retard, comme chaque soir) · **Parité** : 70 % (33/47),
inchangée (code partagé : la feuille vaut pour les deux apps)

## État de départ
- Aucune PR de la routine ouverte ; #51 `cursor/*` pas touchée. Premier run de la semaine S49 (lundi 00:31 à Paris).

## Fait
- **S48 archivée** dans `semaines/2026-S48.md` (liens relatifs corrigés), résumé S49 ouvert avec les mêmes actions en
  attente. Heures de Mac de S48 (`outils/heures-mac.sh`) : **62,4 h**, 8,9 h par jour (PR 55,7 h, 208 jobs ; soir et
  TestFlight 6,6 h ; manuel 0,1 h).
- `settings/calorieGoal.js` : `shouldOfferCalorieTarget`, `calorieOfferSeen`, `markCalorieOfferSeen`
  (`healthtrack_calorie_offer_seen`, marque locale hors export).
- `CalorieTargetSheet.jsx` (+ 5 tests) : « Votre repère du jour ». Profil complet : repère par
  `computeDailyEnergyKcal`, − et + par 50, « C'est mon repère ». Sans profil : le formulaire du profil de Données
  (`ProfileForm`, désormais exporté de `BodyProfileCard.jsx`, libellé d'annulation réglable) ou « Choisir un nombre »
  (2 000 au départ). « Ne pas compter les calories » à égalité de vue. Fermer par le fond : rien de réglé, pas
  reproposée.
- `DayChecklist.jsx` : ouvre la feuille une fois au premier repas noté quand on compte sans repère (+ 1 test).
- Visuel : `--routes=/ma-journee --first-meal` montre la feuille ; `--day-done` la marque vue.
- Nouveautés : Android (`play`, `sideload`) et iPhone (`appstore`).

## Vérifications
- Voir la PR : `npm run test`, `npm run lint`, `npm run build`, captures de Ma journée avec la feuille.

## Suite proposée
1. PR de ce run : checks, build iPhone sur simulateur (PR passée en prête), captures iPhone de Ma journée, merge.
2. Vérifier l'Alpha de 23:45 (v989 attendue), le build du soir et TestFlight ; soumission bêta au matin.
3. R29-NOTIF-PLUS, puis la bulle « Repas » de l'Accueil (R29-REPAS-TEXTE). 02/12 : P44-2b.

## Pour le propriétaire
Aujourd'hui : le message E aux testeurs (fin de Gold offert le 2/12), sauf si vous dites « prolonge Gold ».

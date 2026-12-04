# 03/12 22:30 — « Repas enregistré » redit le repas (POLISH-SIM-202) ; merge de #1421 refusé

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **9aeb83a** ;
release **v1016** (APK 35 716 097 octets) ; Alpha **101462** en examen chez Google · **TestFlight** : **1473.1473**
envoyée le 03/12 à 20:39 UTC (cron du soir reparti) ; 1444.1444 chez les testeurs ; 1462.1462 en examen bêta depuis
le 02/12 20:31 UTC · **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Priorité (b) : #1421, #1422 et #1423 (chaîne empilée, toutes vertes et sans conflit avec main 9aeb83a) attendent
leur merge. Puis la plus petite étape prête du polish : POLISH-SIM-202, relevée par deux personas à 20:30.

## Ce qui a été fait
- ⛔ **Merge en squash de #1421 refusé par les permissions de la session** (4ᵉ run d'affilée). Rien contourné.
- `NewMealForm.jsx` : `onSaved(payload)` rend le repas enregistré. `Food.jsx` : la confirmation d'un repas décrit
  ou refait redit son nom (`mealLabel`) et ses kcal (≈, ou ≥ si un aliment n'est pas compté), au-dessus de
  « Terminé ». Le parcours photo montrait déjà les aliments : inchangé.
- Note de Nouveautés commune aux deux magasins ; aucun correctif iPhone ne touche ces fichiers.
- Ajouté à la branche de **#1423** (brouillon) : une seule chaîne, un seul build iPhone le moment venu.
- TestFlight du 03/12 au soir parti (« iOS — TestFlight » vert, build 1473.1473) ; « iOS — build simulateur » de
  main en cours. Alpha de 23:45 pas encore partie à l'heure du run.

## Vérifications
- Test rouge d'abord (le nom du repas absent de la confirmation), puis vert.
- `npm run test` : 4 896 tests verts ; `npm run build` vert ; `npm run lint` sans erreur.
- `npm run visual -- --routes=/repas/nouveau --meal-text --click="Enregistrer ce repas"`, clair puis `--dark` :
  « ✓ Repas enregistré », puis « Œufs au plat et tartine beurrée · ≈ 396 kcal », puis « Terminé » ; aucune erreur JS
  ([capture sombre](captures/2026-12-03-2230/repas-enregistre-sombre.png)).

## Suite proposée
1. Merger #1421, #1422 puis #1423 (squash), dans cet ordre : run suivant si le merge repasse, sinon le propriétaire.
   Passer #1423 en « prête » une fois les deux premières mergées (un build iPhone).
2. Après l'Alpha de 23:45 : ajouter 1473.1473 à « Testeurs Halcya » et la soumettre à l'examen bêta dès qu'Apple
   l'a traitée ; expirer les anciennes.
3. Polish : POLISH-SIM-203 (à reproduire), 204, 206.

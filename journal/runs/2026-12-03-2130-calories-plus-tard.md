# 03/12 21:30 — repère de calories, « Plus tard » (POLISH-SIM-205) ; merge de #1421 refusé

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **9aeb83a** ;
release **v1016** (APK 35 716 097 octets) ; Alpha **101462** en examen chez Google · **TestFlight** : 1444.1444 chez
les testeurs ; 1462.1462 en examen bêta depuis le 02/12 20:31 UTC (pas de nouveau relevé) · **Parité** : 70 %
(33/47, inchangée : code partagé, rien de propre à une plateforme)

## Pourquoi
Priorité (b) : #1421 (PERSONAS-OUTIL-7) et #1422 (personas de 20:30, empilée dessus), toutes deux vertes (12 checks
chacune) et sans conflit avec main 9aeb83a, attendaient leur merge. Puis la plus petite étape prête du polish :
POLISH-SIM-205, relevée à 20:30.

## Ce qui a été fait
- ⛔ **Merge en squash de #1421 refusé par les permissions de la session** (3ᵉ run d'affilée). Rien contourné ;
  #1422 non tentée (elle contient #1421).
- `CalorieTargetSheet.jsx` : lien « Plus tard » sous « Ne pas compter les calories » (style du lien « Recalculer
  d'après mon profil » de Paramètres). Même effet que toucher le fond : rien n'est réglé, la feuille n'est plus
  proposée. Note de Nouveautés commune aux deux magasins (code partagé, aucun correctif iPhone touché).
- PR brouillon **#1423**, empilée sur #1422 (le journal de #1422 est modifié aussi) ; PR en brouillon : pas de build Mac tant que la
  chaîne n'est pas mergeable.
- Crons : TestFlight (20:20 UTC) et Alpha (22:45 UTC) du 02/12 au soir toujours pas partis à 20:30 UTC
  (CD-CRON-RETARD inchangé).

## Vérifications
- Test rouge d'abord (« Plus tard » absent), puis vert ; `CalorieTargetSheet` et `DayChecklist` : 27 tests verts.
- `npm run visual -- --empty --routes=/ma-journee --first-meal` en clair puis `--dark` : la feuille s'ouvre au premier
  repas, « Plus tard » centré sous le bouton, lisible dans les deux thèmes ; aucune erreur JS
  ([capture sombre](captures/2026-12-03-2130/repere-calories-plus-tard.png)).
- `npm run test` : 469 fichiers verts (4 895 tests) ; `npm run build` vert ; `npm run lint` : 0 erreur.

## Suite proposée
1. Merger #1421, #1422 puis cette PR (squash), dans cet ordre : run suivant si le merge repasse, sinon le
   propriétaire. Passer cette PR en « prête » une fois les deux premières mergées (un build iPhone).
2. Polish : POLISH-SIM-202 (« Repas enregistré » vide), 203 (à reproduire), 206.
3. Ce soir : départ de TestFlight et de l'Alpha si les crons partent.

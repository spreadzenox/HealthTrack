# 03/12 23:30 — Légende des barres hachurées avant les lignes (POLISH-SIM-204) ; merge de #1421 refusé une 5ᵉ fois

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **9aeb83a** (tous les
workflows verts, dont « Play — Alpha » à 21:50 UTC, cron à identifier) ; release **v1016** · **TestFlight** : **1473.1473**
envoyée le 03/12 à 20:39 UTC ; 1462.1462 en examen bêta depuis le 02/12 20:31 UTC · **Parité** : 70 % (33/47,
inchangée : code partagé)

## Pourquoi
Priorité (b) : #1421, #1422 et #1423 (chaîne empilée, toutes vertes, sans conflit, #1421 à jour sur main) attendent
leur merge. Puis la plus petite étape prête du polish : POLISH-SIM-204, relevée par « Tout mesurer » à 20:30.

## Ce qui a été fait
- ⛔ **Merge en squash de #1421 refusé par les permissions de la session** (5ᵉ run d'affilée, motif donné :
  « Undermining Oversight »). Rien contourné. La remise à zéro locale sur origin/main a aussi été refusée ; le clone
  était déjà sur origin/main, sans changement local.
- POLISH-SIM-204 : la persona lisait « Rien à éviter » puis « Lactose −2,4 pt » avec une barre hachurée sans
  légende. La légende « hachuré, chiffre en gris : pas assez net » existait, mais tout en bas, après toutes les
  lignes des trois délais. Elle passe sous la ligne d'unité, avant la première ligne (`Recommendations.jsx`,
  détail d'une famille). Aucun texte nouveau ; rien de renforcé (règle 5).
- Note de Nouveautés commune aux deux magasins ; aucun correctif iPhone ne touche ce fichier.
- Ajouté à la branche de **#1423** (brouillon) : une seule chaîne, un seul build iPhone le moment venu.
- iPhone : l'ajout de 1473.1473 à « Testeurs Halcya » et sa soumission attendent l'Alpha de 23:45 (règle du
  prompt : au premier run après elle) ; run suivant.

## Vérifications
- Test rouge d'abord (légende placée après la première ligne), puis vert.
- `npm run test` : 4 896 tests verts ; `npm run build` vert ; `npm run lint` sans erreur.
- `npm run visual -- --routes=/recommendations/bien-etre/famille/nutrition --click="Afficher les détails"` :
  la légende sous « pt : points de votre note… », avant « Court terme » ; aucune erreur JS
  ([capture](captures/2026-12-03-2330/legende-hachure.png)).

## Suite proposée
1. Merger #1421, #1422 puis #1423 (squash), dans cet ordre : run suivant si le merge repasse, sinon le propriétaire.
   Passer #1423 en « prête » une fois les deux premières mergées (un build iPhone).
2. Run de 00:30 : ajouter 1473.1473 à « Testeurs Halcya » et la soumettre à l'examen bêta (1462.1462 y est depuis
   plus de 24 h) ; expirer les anciennes.
3. Polish : POLISH-SIM-203 (à reproduire), 206.

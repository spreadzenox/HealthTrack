# Run 01/12 11:30 — le résultat d'un repas tient en une ligne

**Type** : 🔧 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 8fdd3f1 vert (Tests,
émulateur ; release v1004, APK 35,7 Mo) ; Alpha du 30/11 (cron de 23:45) toujours pas partie à 10:45 UTC ·
**TestFlight** : 1444.1444 soumise à l'examen bêta à 09:31 UTC, pas encore validée ; dernière chez les testeurs :
1424.1424 · **Parité** : 70 % (33/47), inchangée (code partagé)

## État de départ
- Aucune PR de la routine ouverte ; #51 (`cursor/*`) pas touchée. `git reset --hard` refusé par les permissions ;
  le clone était déjà sur origin/main, sans changement local.
- Le build iOS du soir (cron du 30/11) tourne encore sur 95070d4 ; aucune autre exécution de la routine en cours.

## Fait
- **R29-REPAS-ANCIENNE-PAGE, reste** (retour du propriétaire du 29/11 : « moche, pas assez épurée ») : sous
  « Ingrédients détectés », une seule ligne « Estimation de l’IA : vérifiez les grammes avant d’enregistrer. »
  (« Estimation de l’IA. » une fois enregistré) à la place de l'étiquette « Analyse IA · une estimation » et des trois
  lignes « Vérifiez les quantités… plusieurs dizaines de grammes ». Repas décrit : « Estimation de l’IA d’après votre
  description : vérifiez les grammes avant d’enregistrer. » « détails » (nom du modèle, sideload seulement) reste au
  bout de la ligne. Règle `.provider-tag` retirée (`App.css`). Code partagé : l'iPhone suit.
- Outil de captures : `--meal-text` joue sur `/repas/nouveau` (il cherchait « Décrire ou saisir sans photo » sur
  `/food`, qui ne l'a plus depuis le 29/11, et échouait).
- Notes de Nouveautés : `2026-12-01-1130-resultat-repas-epure.json` (play, sideload) et sa jumelle iPhone (appstore).

## Vérifications
- Test d'abord (`Food.test.jsx` : photo avant et après enregistrement, repas décrit).
- `npm run test` : 4 865 tests verts ; `npm run lint` : 0 erreur ; `npm run build` OK.
- Captures regardées : `--play --routes=/food --food-analysis` (une ligne sous le titre, puis le nom et les
  ingrédients) et `--routes=/repas/nouveau --meal-text`. Aucune erreur JS.

## Suite proposée
1. Run suivant : build iOS de la PR et émulateurs verts, capture iPhone regardée, merge.
2. Écran d'un repas décrit : « Nouveau repas » écrit deux fois (titre de l'écran et du formulaire) ; garder le seul
   titre de l'écran.
3. Quand Apple a validé 1444.1444, expirer les anciennes builds (sauf 1244.1244, la dernière validée et celle en
   examen depuis moins de 24 h). Vérifier que l'Alpha du 30/11 part. 02/12 : P44-2b (fin de Gold offert).

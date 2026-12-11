# 11/12 14:30 — retrait de HSEmotion (HUMEUR-MAISON, PR 2)

**Type** : 🛠 · **Consigne** : propriétaire, 11/12 (« modèle fait maison »), 2e PR prévue après le merge de #1506 ;
#1506 mergée sur main à 14:13 UTC · **Lecture du visage** : toujours éteinte partout (P49, PI3)

## Ce qui a été fait
- Android : téléchargement HSEmotion, ONNX Runtime (≈ 18 Mo), `FaceAffect`, `OnnxModel`, leurs tests et vecteurs
  retirés ; pipeline réduit aux indices ; nettoyage unique des poids déjà téléchargés et des compteurs.
- iPhone : stubs `prepareAffect` / `affectModel` retirés, commentaires et test à jour, `PARITE.md` mis à jour.
- App : diagnostic sans modèle téléchargé (v6), carte sans téléchargement, étoile « Expressions du visage » et
  habitude des expressions retirées, `ex…` d'anciennes lectures ignorés, page « Licences » sans HSEmotion ni ONNX.
- Vérifications : 4 988 tests Vitest, 143 tests JVM, 0 erreur de lint, captures sans erreur JS.

## Suite
- Mesurer le modèle maison sur les notes des testeurs quand la lecture du visage sera rallumée (plan dans
  `BIEN-ETRE-AUTO.md`).

# Run 30/11 16:30 — #1371 mergée ; pistes à une seule source (POLISH-PISTES-RESUME)

**Type** : 🔀🔧 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 0a578b0 (#1371),
release v995 (APK 35 712 293 octets), Tests, Build & Release et Play — AAB verts (émulateur en cours au moment du
compte rendu) · **TestFlight** et **parité** : inchangés (1424.1424 chez « Testeurs Halcya », 70 %)

## État de départ
- #1371 verte, à jour, `mergeable_state` clean ; cinq refus de merge de suite (10:30 à 15:30).

## Fait
1. **Merge squash de #1371** (titre et texte sans attribution) : accepté cette fois. « Build & Release » a publié v995.
2. **POLISH-PISTES-RESUME** (code partagé, tests d'abord) :
   - `knownPistes(results)` (`resultsView.js`) : titres des pistes du dernier résultat connu, `null` sans résultat.
   - Agir (`actSections`, réintroduction proposée par les analyses) lit `knownPistes(getAnalysis(...))` ;
     `DigestBlock` lit `knownPistes(lastAnalysis('analysisResults'))` (aucun calcul de plus sur l'Accueil).
   - `homeActIdle` sans résultat connu : « Vérifier une piste par un essai » au lieu de « Aucune piste à tester ».
   - Retirés : `services/pistesSummary.js` et son test (fonctions plus appelées), l'écriture du résumé dans
     Recommendations ; la clé `healthtrack_pistes_summary` reste dans `DELETED_KEYS` pour effacer les anciennes copies.
   - Nouveautés Android (`play`, `sideload`) et iPhone (`appstore`).

## Vérifié
- Vitest complet : 4 853 verts (44 ignorés, comme avant). Lint des fichiers touchés : 0 erreur. Build OK.
- Captures `npm run visual` (démo et `--empty`) : `/` (carte Agir « Vérifier une piste par un essai » avant tout calcul),
  `/agir` (démo : « Dormir au moins 7 h 55 » proposé ; vide : « Rien en cours pour l'instant »), `/ma-journee`.
- Aucun correctif iPhone touché (plus aucun dans `iphone/patches/`).

## Suite proposée
1. Run suivant : passer la PR en « prête » si ce n'est fait, attendre le build iOS, regarder les captures, merger.
2. Puis POLISH-SIM-181 (à trancher avec le brief § 5), 182, 183, 127c.

# 08/12 09:30 — Votre bien-être : « 0,0 pt » et « encore 7 jours » (POLISH-SIM-247, 248)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **ec9aabe** (#1501,
Tests, émulateurs, Play — abonnements verts) · **Alpha** : 101539 (06/12 au soir) reste la dernière ; « Play — Alpha »
du 08/12 07:52 UTC vert · **TestFlight** : **1552.1552** approuvée par Apple, en test chez « Testeurs Halcya » ; **1540.1540** expirée
(gardées 1552.1552 et 1244.1244, build de la version App Store) ·
**Parité** : 70 % (33/47, inchangée)

## Pourquoi
Run de code (09:30 à Paris). Main vert, aucune PR « [Auto] » ouverte (#1501 mergée), `upstream.json` suit HEAD.
Aucune décision du propriétaire à livrer (POLISH-REVUE-16, PROP-SIM-19, 22, 23, 24 attendent). Le compte rendu de
08:30 proposait POLISH-SIM-247 et 248 d'abord : deux petits défauts du même écran, un seul build iPhone.

## Ce qui a été fait
- **247** : `pts` de `pages/Recommendations.jsx` décidait du signe avant l'arrondi (−0,03 → « −0,0 pt »). Il passe
  par `formatSigned(v, 1)` (`utils/format.js`), qui écrit « 0,0 » sans signe. Même défaut possible dans
  `formatPoints` de `services/trendsDay.js` (Tendances › Jour, « −0,00 pt » pour 0) : même correction.
- **248** : la ligne du prochain horizon finit par « encore 7 jours » (« encore 1 jour »).
- Tests rouges d'abord : nouveau test POLISH-SIM-247 (un facteur à −0,03 → « 0,0 pt », aria-label « 0,0 point sur
  5, pas assez net »), deux attentes « encore 12 jours. », `formatPoints(-0.001)` et `formatPoints(0)` → « 0,00 pt ».

## Vérifications
- `npm run test` : 4 977 verts (473 fichiers) ; `npm run lint` : 0 erreur ; `npm run build` OK.
- `npm run visual -- --routes=/recommendations/bien-etre --click="Voir les liens pas encore nets"` : valeurs
  inchangées ailleurs (« +0,4 pt », « −0,2 pt »), aucune erreur JS ([capture](captures/2026-12-08-0930/bien-etre-ce-qui-va-avec.png)).
  Les données de démo n'ont ni effet arrondi à zéro ni horizon verrouillé : les deux cas sont couverts par les tests.

## iPhone
Relevé « TestFlight — examen bêta (relevé) » : 1552.1552 « examen APPROVED, IN_BETA_TESTING ». Puis « expiration des
builds » (nettoyage, autorisation permanente) : « expirées : 1540.1540. La version de l'App Store n'a pas été touchée. »
Code partagé, aucun correctif de `iphone/patches/` sur ces fichiers. Un build iOS sur simulateur à la sortie du
brouillon ; merge au run suivant, après captures regardées des deux côtés.

## Mac
Un build iOS de PR (≈ 30 min).

## Suite
1. Run suivant : checks de la PR (Tests, émulateurs, build iOS), captures, merge.
2. TestFlight : rien à faire avant la build du soir (relevé et nettoyage faits ce run).
3. Polish : POLISH-SIM-244 (Météo qui déborde, reproduire), 245, 246, 249.
4. En attente du propriétaire : POLISH-REVUE-16, PROP-SIM-19, 22, 23, « go courbes ».

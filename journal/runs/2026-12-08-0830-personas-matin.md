# 08/12 08:30 — deux personas du matin (run « idées ») ; 1552.1552 soumise à l'examen bêta

**Type** : 💡 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **9820f33** (#1500,
Build & Release, Tests, Play — AAB et émulateurs verts) · **Alpha** : 101539 (06/12 au soir) reste la dernière ;
rien du 07/12 au soir à 07:30 UTC (premier rattrapage CD-RATTRAPAGE cette nuit) · **TestFlight** : **1552.1552**
(07/12 au soir, cron parti le 08/12 à 06:45 UTC) ajoutée à « Testeurs Halcya » et soumise à l'examen bêta à 07:31
UTC · **Parité** : 70 % (33/47, inchangée : journal seul)

## Pourquoi
Run de 08 h (heure de Paris) : sans code produit. Main vert, aucune PR « [Auto] » ouverte (#1500 mergée à 06:48
UTC), `upstream.json` suit HEAD. Les étapes de la refonte sont livrées ; les propositions attendent le propriétaire
(POLISH-REVUE-16, PROP-SIM-19, 22, 23, 24). Donc les deux simulations quotidiennes de personas (décision C). La build
TestFlight du 07/12 au soir venait d'être traitée par Apple : sa soumission quotidienne revenait à ce run.

## Ce qui a été fait
- `ios-store-beta-submit.yml` lancé sur main avec `build=1552.1552` : « 1552.1552 — fait : à tester, groupe, examen
  bêta. » Les anciennes seront expirées une fois 1552.1552 acceptée.
- Tirage : « Tout mesurer » (config 2, iPhone seul, jour 1, `--equipment=phone --store=appstore`) et « Stressé et
  pressé » (config 4, Samsung + Galaxy Watch, jour 45, `--equipment=watch --goals=stress --notes=few`). Consignes par
  `consigne.mjs`, collées en entier ; deux agents à accès visuel seul, environ 42 et 26 gestes.
- [Synthèse](../simulations/2026-12-08-0830-synthese.md) : **POLISH-SIM-244 à 249** au BACKLOG ; « go courbes »,
  PROP-SIM-22 et « ← Objectifs » depuis Agir (2ᵉ persona) relevés encore.

## Vérifications
- Captures lues : `meteo-debord` (244 confirmé : carte coupée à droite), `suivi-sommeil` et `accueil-visite` (245 :
  « 6 derniers mois » dans `permissionDisclosures.js:145`, « 30 derniers jours » dans `tour.js:49` ; 246),
  `liens-techniques` (247 : « −0,0 pt »), `votre-bien-etre` (248), `sauvegarde` (249), `detail-jour-stress` (voulu).
- Écartés : recherche de ville sans réseau, Santé et visage sur la configuration iPhone (limites de l'outil).
- Journal seul : Tests de la PR à attendre avant merge ; aucun build iOS de PR.

## Mac
Journal seul : aucun build iOS de PR. Le build TestFlight du soir (≈ 5 min de Mac) est parti par le cron.

## Suite proposée
1. Merger la PR de ce journal une fois Tests vert.
2. Runs de code : POLISH-SIM-247 et 248 (petits, test rouge d'abord), puis 244 (reproduire), 245, 246 ; 249
   commence par regarder le PDF.
3. Relever l'examen bêta de 1552.1552, puis expirer les anciennes. Vérifier cette nuit le premier rattrapage des
   envois du soir.
4. Réponses du propriétaire attendues : POLISH-REVUE-16, PROP-SIM-22, PROP-SIM-19, PROP-SIM-23, « go courbes ».

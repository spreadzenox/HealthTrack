# Run 29/11 14:30 — Tendances › Jour : plus de « lecture du visage » pour qui ne l'utilise pas (POLISH-JOUR-SANS-VISAGE)

**Type** : 🔧 (petit correctif, code partagé) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main f9f91c4 (#1352, mergée par le run de 13:30) : Tests, Build & Release (release **v983**), Play — AAB
et émulateurs verts · **TestFlight** : 1400.1400 chez « Testeurs Halcya » (rien de nouveau avant la build du soir) ;
1244.1244 gardée pour la version 893 · **Parité** : 70 % (33/47), inchangée (code partagé)

## État de départ
- Aucune PR de la routine à finir (#1334 attend l'orchestrateur, #51 `cursor/*` pas touchée). Pas de nouvelle
  réponse du propriétaire. 14:30, heure de Paris : run de code. Suite proposée : « digestion absente de Données au
  jour 1 » (persona « Ventre, sans technique » J1 du 29/11 08:30).

## Vérifié
- Capture de la persona : la douleur de 08:35 est bien dans « Vos saisies » sous le graphique. Ce qui trompe : le
  graphique du jour dit « Aucune lecture du visage ce jour-là » à une personne qui n'a jamais activé le visage, et
  la phrase du « + » (« Une valeur par jour, en Semaine ») ne dit pas ce qui va se passer.

## Fait
- `components/TrendsViewer.jsx` : prop `faceOn` ; si aucune lecture du visage n'a jamais eu lieu, la vue Jour vide
  dit « Pas de note de bien-être ce jour-là ». Phrase du « + » : « Une valeur par jour : ces courbes s’ouvrent en
  Semaine » (ou « en Semaine ou en Mois »). `pages/Trends.jsx` : `faceOn = moodFaceBursts(data.face).length > 0`.
- Tests vus rouges (4) puis verts (`Trends.test.jsx`). Suite complète verte (462 fichiers, 4 818 tests), build OK,
  lint des fichiers touchés propre.
- Capture relue : `--routes=/tendances?vue=jour --no-face --history-days=2 --click="Jour suivant"`
  ([capture](captures/2026-11-29-1430/jour-sans-visage.png)) : « Pas de note de bien-être ce jour-là ».
- Nouveautés : `2026-11-29-1430-jour-sans-visage.json` (play, sideload) et sa jumelle iPhone (appstore). PARITE.md,
  BACKLOG et résumé à jour.
- PR ouverte en brouillon puis passée en « prête » une fois tout poussé (un seul build iPhone) ; merge au run suivant
  si tout est vert.

## Suite proposée
1. Run suivant : checks de la PR (dont iOS), capture iPhone de Tendances si présente, merge ; Build & Release.
2. Vérifier le pesto à 100 g sans fructanes.
3. Proposition possible : la note digestive du jour en losange pêche dans la vue Jour (maquette avant code).
4. Run « idées » de 20:30 : PROP-SIM-22, deux personas. Lundi 30/11 : archiver S48 (`heures-mac.sh`). 02/12 : P44-2b.

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; aujourd'hui ou lundi, le message E.

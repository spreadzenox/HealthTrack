# Simulations de personas

**But** : voir l'app avec les yeux d'un vrai utilisateur (décision C du propriétaire, 07/11).
Un agent qui ne sait presque rien de l'app reçoit une persona, une configuration de matériel
(tirée au prorata des parts de marché) et un moment (jour 1, 14 ou 45, avec des données de
démo synthétiques cohérentes). Il n'a qu'un accès visuel, réalise des tâches concrètes et
note ce qu'il comprend ou non, captures à l'appui. Personas et configurations :
[`../PERSONAS.md`](../PERSONAS.md).

**Nommage** : `simulations/AAAA-MM-JJ-HHMM-<persona>-J<n>.md`
(ex. `2026-11-08-0130-sportif-J14.md` ; persona en minuscules avec tirets ; `n` = 1, 14 ou 45).

## Outil (PERSONAS-1, 08/11)

`npm run persona -- --day=14 --equipment=watch --goals=care --notes=few --port=7811 --out=<dossier>` (dans `app/`) lance la variante play
dans un téléphone simulé avec les données de démo que la persona aurait (`scripts/persona/personaData.mjs`, testé) :
**jour 1** = premier lancement (le nouvel accueil s'ouvre au premier écran même si 30 jours sont déjà importés ; corrigé le 08/11 20:35 : avant, il était sauté), aucune saisie ; **jour N** = N jours de
données. **Matériel** : `phone` (pas et calories), `watch` (Health Connect sans VFC : Samsung, Garmin, Xiaomi),
`watch-hrv` (avec VFC : Apple Watch, Fitbit, Pixel), `huawei` (connexion directe), `full` (+ balance).
Oxygène du sang chaque nuit pour `watch`, `huawei` et `full` (POLISH-SIM-35). **`--source=`** : l'app qui écrit dans
Health Connect selon le matériel tiré (`--source="Google Fit"` pour un Pixel seul, `Zepp` pour une Amazfit,
`"Mi Fitness"` pour Xiaomi) ; sans lui, « Samsung Health » (`phone`, `watch`) ou « Fitbit » (`watch-hrv`). Relais,
météo et GitHub sont simulés (période de lancement, Gold), analyse de repas factice. L'agent n'agit que par des
gestes HTTP (`/tap?text=…`, `/tap?x=&y=`, `/type`, `/scroll`, `/back`, `/full`) qui renvoient chacun une capture ;
il ne lit jamais le code. Consigne donnée aux agents : `brief.md`. Tirage : persona uniforme, configuration au
prorata des poids, moment uniforme parmi 1, 14, 45 ; une configuration iPhone est jouée sur l'apparence Android
(même code).

**Consigne de l'agent (PERSONAS-OUTIL-7 « consigne », 03/12)** : ne jamais la recopier à la main. Dans `app/` :
`node scripts/persona/consigne.mjs --persona=2 --equipment="Samsung + Galaxy Watch (config 4)" --day=14 --port=7811
--simid=AAAA-MM-JJ-HHMM-<persona>-J<n> --out=<dossier>/consigne.txt [--notes="…"]` écrit le brief avec la persona
(n°, nom, description de `../PERSONAS.md`), le matériel et le moment en tête, le port, le rapport et le dossier des
captures substitués ; le titre du rapport prend la date du simid et la commande `cp` le chemin absolu du dossier
des captures (PERSONAS-OUTIL-8, 05/12). Il refuse (code 1) une persona retirée (4, 5), un simid sans date, un
marqueur resté, un autre port ou un brief tronqué. On colle ensuite **tout le contenu du fichier** dans le message de lancement de l'agent. Tests :
`consigne.test.mjs`.

**Mise à jour depuis la version des testeurs (`--legacy`, 16/11, REFONTE-UPG-0)** : pour un jour > 1, rejoue un
testeur qui avait la version d'avant la refonte « Compagnon » : accueil fini dans l'ancienne version (objectifs de
`--goals`, par exemple `sport,cycle`, sans version d'objectifs : l'app les convertit à l'ouverture comme chez lui),
Nouveautés lues jusqu'au 14/11, un essai d'Agir en cours (jour 4 sur 10), aucune habitude. Exemple :
`npm run persona -- --day=45 --equipment=watch --goals=sport,cycle --legacy --port=7811 --out=<dossier>`.

**iPhone (PERSONAS-OUTIL-6, 29/11)** : avec `--store=appstore`, l'app se croit sur iOS (« Santé », chemins propres à
l'iPhone) ; les plugins natifs restent absents, donc Santé dit « pas sur ce téléphone » et le visage est éteint : ces
deux constats sont des artefacts de l'outil. `--platform=web` rend l'ancien comportement. Les erreurs JS de la page
s'écrivent dans la sortie de l'outil : à relire avant la synthèse.

**Objectif et saisie (POLISH-SIM-7 et 9, 09/11 ; PERSONAS-OUTIL-1, 23/11)** : `--goals=` donne les objectifs de la
persona pour un jour > 1 (`gut`, `cycle`, `stress`, `sport`, `care`, `all` ; au jour 1 l'agent les choisit lui-même).
Sans `--legacy`, l'outil écrit l'accueil de la refonte (`goalsVersion: 2`) : bien-être toujours, plus confort
digestif pour `gut`, `all` ou `cycle` ; avec `--legacy`, les objectifs d'alors tels quels. Correspondance :
Ventre (1, 2) → `gut` ; Tout mesurer → `all` (bien-être et confort digestif) ; Prendre soin de soi → `care` ;
Stressé et pressé → `stress` (bien-être seul). **Cycle (11/11)** : avec `--goals=cycle` et un jour > 1, la persona a aussi ses règles notées à la main (5 jours tous
les 28 jours, les dernières finies il y a 3 jours, crampes et ballonnements les premiers jours), au format de la saisie
de l'app. **Brief** : remplacer `__PORT__`, `OUTFILE` et `SIMID` (un `sed s/PORT/…/` abîmait « RAPPORT »).
`--notes=few` (Stressé et pressé) : aucun repas ni ventre, une note de
bien-être un jour sur trois ; le visage et les imports restent. Dire à l'agent que Health Connect, le sommeil estimé
et la lecture du visage n'existent pas dans la version web.

## Modèle de rapport

```markdown
# Simulation — <Persona> — J<n> — AAAA-MM-JJ HH:MM

- **Persona** : <n° et nom> — <description reprise de PERSONAS.md>
- **Configuration** : <n° et nom> (<appareils>, poids <x> %) — données reçues / absentes
- **Moment** : jour <1 | 14 | 45> — données de démo utilisées : <résumé>

## Tâches
1. <tâche concrète> — réussie / ratée / abandonnée
2. …

## Compris
- <ce qui est clair> — capture : `<chemin/vers/capture.png>`

## Pas compris
- <ce qui bloque ou trouble, avec les mots de la persona> — capture : `<chemin/vers/capture.png>`

## Constats → étapes POLISH au BACKLOG
- [ ] <constat> → étape POLISH proposée dans `journal/BACKLOG.md`
```

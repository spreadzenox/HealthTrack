# Run 29/11 02:30 — Le widget de Pilou ne fait plus la fête un jour difficile (POLISH-WIDGET-JOUR-DIFFICILE)

**Type** : 🔧 (code) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 691b5ce (#1341)
vert (Tests, Build & Release, Play — AAB ; émulateur A56 en cours au départ) · **TestFlight** : 1381.1381 chez
« Testeurs Halcya » (le build iOS du soir sur 691b5ce tournait au départ) · **Parité** : 70 % (33/47), inchangée

## État de départ
- Main vert. PR ouvertes : #1334 (INFRA-XCODE27, journal, à l'orchestrateur) et #51 (`cursor/*`), pas touchées.
  Aucune PR de la routine à finir. Pas de nouvelle réponse du propriétaire.

## Fait
- **POLISH-WIDGET-JOUR-DIFFICILE** (suite proposée par le run de 01:30) : le widget Android passait à la pose
  « fête » (bouche ouverte, étincelles) dès que tout était noté, même juste après une note « Difficile » ; l'Accueil,
  lui, dit « Près de vous » depuis #1341. L'état envoyé au widget porte `hard` (`widgetDayState`, même `hardDay`
  que l'Accueil) ; `PilouWidgetRule.java` et `widget.js` gardent la pose « content » au lieu de « fete » ce jour-là,
  et le lecteur d'écran dit « Pilou est près de vous » (la nuit : « dort »). Le jour de Pilou suivant (4 h), l'état
  d'hier ne compte plus.
- Tests d'abord, vus rouges puis verts : `widget.test.js`, `widgetSync.test.js` (notes de 1,25 et 3,75 en interne,
  soit 2 et 4 sur 5), `PilouWidgetRuleTest` (JUnit lancé à la main avec `javac`, 8 verts).
- Vitest complet : 462 fichiers, 4 810 tests verts ; lint sans erreur ; build OK ; `npm run visual --routes=/
  --wellbeing-today=low` sans erreur JS, Accueil inchangé. Le widget natif n'a pas de capture dans le banc (rendu par
  Android) : vérification par les tests de la règle.
- Note de Nouveautés `2026-11-29-0230-widget-jour-difficile.json` (`play`, `sideload` : l'iPhone n'a pas de widget).
- PARITE : ligne ajoutée, rien à faire côté iPhone.

## Suite proposée
1. Run suivant : finir la PR (checks, build iOS, captures iPhone de l'Accueil), merger.
2. Soumission bêta de la build de cette nuit dès qu'Apple l'a traitée, puis expiration des anciennes.
3. Premier run de lundi : archiver S48, heures de Mac de la semaine.

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; aujourd'hui ou lundi, le message E.

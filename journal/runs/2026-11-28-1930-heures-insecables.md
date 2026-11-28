# Run 28/11 19:30 — Les heures ne se coupent plus en deux (POLISH-NBSP-UNITE)

**Type** : 🔧 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 04bc0ad (#1337) ;
Build & Release, Tests, Play — AAB et émulateur A56 verts · **TestFlight** : 1381.1381 chez « Testeurs Halcya »
(inchangé ; build du soir vers 21:20) · **Parité** : 70 % (33/47), inchangée (code partagé seulement)

## État de départ
- Main vert. PR ouvertes : #51 (`cursor/*`, pas touchée) et #1334 (journal seul, relayée par l'orchestrateur) :
  laissée à l'orchestrateur, comme aux runs précédents.
- Pas de nouvelle réponse du propriétaire. Run de 19:30 : run de code (les runs « idées » sont à 08:30 et 20:30).

## Fait
- Reste de **REFONTE-6c-3** : détail d'une famille du confort digestif avec résultats, à 320 px et en grande police
  (1,3), `--onboarding=gut --gut-links=lactose-net` : Alimentation, Sommeil, Activité et le détail du confort
  digestif. Rapport automatique propre (aucun débordement, contraste, cible tactile).
- Un défaut vu à l'œil : dans le détail du Sommeil, « Les soirs avec écran après 22 / h » et « Soirs avec écran après
  22 h : 7 / h 35 » se coupaient entre le nombre et l'unité.
- **POLISH-NBSP-UNITE** : `formatDuration` et `formatClock` (`utils/format.js`, utilisés par 15 fichiers) mettent une
  espace insécable entre nombre et unité (`NBSP`, « 7 h 35 », « 45 min ») ; « 22 h » écrit en dur aussi (phrase et
  légende des soirs, piste « Pas d'écran après 22 h », consigne de l'essai, Temps d'écran, facteur « Écran tard »).
  Dans le JSX, `&nbsp;` ; dans les gabarits, ` ` (ESLint refuse l'insécable littérale).
- Tests d'abord (3 rouges puis verts : `format.test.js`, `influenceFamilies.test.js`). Attentes de 11 fichiers de
  tests alignées sur l'insécable ; les requêtes par rôle ne normalisent pas l'insécable, d'où `\s` dans leurs regex.
  Rien n'est réécrit dans les données (un essai déjà enregistré garde son libellé).
- Note de Nouveautés `2026-11-28-1930-heures-insecables.json`.

## Vérifications
- Suite complète : 4 802 tests verts ; build OK ; lint propre sur les fichiers touchés.
- Captures relues : [320 px, grande police, après](captures/2026-11-28-1930/sommeil-320-grand-texte.png) (« 22 h » et
  « 7 h 35 » entiers à la ligne), [sombre, taille normale](captures/2026-11-28-1930/sommeil-sombre.png).
- iPhone : code partagé seulement ; build iOS sur simulateur quand la PR passe en « prête ».

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; le 29 ou le 30/11, le message E.

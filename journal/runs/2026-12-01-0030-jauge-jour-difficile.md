# Run 01/12 00:30 — Jauge de Pilou un jour difficile (POLISH-SIM-181)

**Type** : 🔧 (code partagé, Android et iPhone) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main 86fe886 / b71ba0e vert, release **v999** (APK 35,7 Mo) ; Alpha du soir (cron de 23:45) pas encore
partie à 00:30 · **TestFlight** : 1424.1424 chez « Testeurs Halcya » ; build du soir (cron de 21:20) pas encore partie,
retard habituel de GitHub · **Parité** : 70 % (33/47), inchangée (correctif du code partagé)

## État de départ
- main b71ba0e vert (Tests, émulateur, Build & Release v999, Play — AAB). Aucune PR « [Auto] » ouverte ; #51
  (`cursor/*`) pas touchée. 00:30, heure de Paris : run de code.

## Fait
- **POLISH-SIM-181** (spec tranchée au run « idées » du 30/11 20:30, brief § 5 et § 8) : `dayMood(done, total,
  { hard })` compte `done - 1` quand la dernière note du jour est « Bof » ou « Difficile » : la note basse ne fait
  plus monter la jauge (même cran qu'avant elle, pas de « vient de monter »), les autres gestes du jour la font monter
  comme avant, elle ne redescend jamais. Le mot « Près de vous » s'affiche dès qu'un geste est fait (`calm = hard &&
  done > 0`), même au cran 0.
- Tests d'abord : `mood.test.js` (2 cas : note basse seule ; note basse après d'autres gestes) et
  `CompanionHome.test.jsx` (`aria-valuenow` 0 après « Difficile »).
- Nouveautés : Android (`play`, `sideload`) et iPhone (`appstore`).

## Vérifications
- `npm run test` : 4 861 tests verts ; `npm run lint` : 0 erreur ; `npm run build` vert.
- `npm run visual -- --routes=/ --wellbeing-today=low --now=14:00` : « Humeur de Pilou · Près de vous », jauge au
  plancher, Pilou au calme, aucune erreur JS.
- `iphone/patches/` vide : aucun correctif iPhone à refaire.

## Suite proposée
1. Run suivant : passer la PR en « prête » si ce n'est fait, build iPhone, captures de l'Accueil des deux côtés, merge.
2. Vérifier l'Alpha du soir (versionCode, examen) et la build TestFlight du soir, sa soumission à l'examen bêta et
   l'expiration des anciennes builds.
3. Ensuite POLISH-SIM-182b avec 127c, puis 183 ; 186 attend PROP-SIM-20. 02/12 : P44-2b (fin de Gold offert).

## Pour le propriétaire
Rien de nouveau à décider. Toujours en attente : PROP-SIM-22, PROP-SIM-20, PROP-SIM-19, recrutement des testeurs.

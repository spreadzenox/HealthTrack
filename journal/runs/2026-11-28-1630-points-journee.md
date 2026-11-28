# Run 28/11 16:30 — Ma journée : les points se remplissent dans l'ordre (POLISH-RONDS-ORDRE)

**Type** : 🔧 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main f8bf158 (#1333) ;
Build & Release, Tests, Play — AAB et émulateur A56 verts · **TestFlight** : 1381.1381 chez « Testeurs Halcya »
(inchangé ; build du soir vers 21:20) · **Parité** : 70 % (33/47), inchangée (code partagé seulement)

## État de départ
- Main vert. PR ouvertes : #51 (`cursor/*`, pas touchée) et **#1334** (`claude/infra-xcode27`, journal seul :
  avertissement Apple ITMS-90725, SDK iOS 27 exigé à partir d'avril 2027), qui se dit relayée par l'orchestrateur.
  Elle ne vient pas d'un run de la routine : je ne la merge pas et n'y touche pas ; à l'orchestrateur de la merger
  ou de la confirmer. Le constat qu'elle décrit est sans urgence (avant fin février 2027).
- Pas de nouvelle réponse du propriétaire.

## Fait
- **POLISH-RONDS-ORDRE** (« À vérifier » des personas du 28/11 08:30 : ronds de Ma journée remplis « dans le
  désordre ») : reproduit à la lecture du code puis en capture. Les points de « Encore N choses aujourd'hui » suivaient
  l'ordre des lignes (Matin, Midi, Soir, puis Bien-être…) : noter son bien-être en premier remplissait le 4ᵉ point.
  `dotsOf` (`companion/life/PilouBanner.jsx`) met désormais les points faits d'abord, comme une jauge. Les cercles
  Matin, Midi, Soir de la ligne Repas gardent leur ordre (chacun porte son nom).
- Test d'abord (`PilouBanner.test.jsx`), vu rouge puis vert. Note de Nouveautés `2026-11-28-1630-points-journee.json`.

## Vérifications
- Suite complète : 4 795 tests verts ; build OK ; lint propre sur les fichiers touchés.
- Capture relue (`--routes=/ma-journee --history-days=1 --wellbeing-today --now=09:30`) : « Encore 3 choses
  aujourd'hui » ● ○ ○ ○ ([capture](captures/2026-11-28-1630/ma-journee-bien-etre-seul.png)). CSS inchangé, le sombre
  ne bouge pas.
- iPhone : code partagé seulement ; build iOS sur simulateur quand la PR passe en « prête ».

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; le 29 ou le 30/11, le message E.

# Run 29/11 19:30 — Rappels sur iPhone : l'autorisation redemandée à l'ouverture (R29-NOTIF-IOS)

**Type** : 🔧 (retours du propriétaire du 29/11) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main verte (4ee83a1, #1357 : Build & Release, Play — AAB et Tests verts ; émulateur A56 en cours au
départ) · **TestFlight** : 1400.1400 chez « Testeurs Halcya » ; 1244.1244 gardée pour la version 893 ; build du soir à
21:20 · **Parité** : 70 % (33/47), inchangée

## État de départ
- Aucune PR de la routine ouverte ; #51 `cursor/*` pas touchée.

## Diagnostic
- « les notifications sont un peu buggés sur iphone je crois (demande d'autorisation pas systématique) ».
- Sur iPhone, l'autorisation n'est demandée qu'au geste qui allume un rappel (`setEveningNoteEnabled`,
  `setGutEveningEnabled`, `setPortionReminder` → `requestNotifications`, `NotificationAuthorization.request` en Swift).
  La synchro de l'ouverture (`syncEveningNote`, `syncGutEvening`) reprogramme les rappels sans jamais demander.
- Cas muets : les réglages des rappels reviennent de la copie de secours (`iosSettings` de `ios/snapshot.js`, après une
  base reprise par iOS), un rappel allumé dans une build plus ancienne, une question écartée. Le rappel est « allumé »,
  iOS n'a jamais répondu, aucune notification n'arrive et rien ne le dit.

## Fait
- `services/reminderNotifications.js` (+ 8 tests) : à l'ouverture et au retour dans l'app, après la synchro des
  rappels, si un rappel est allumé (note du soir, bilan digestif, portion) et que les notifications ne sont pas
  autorisées, `requestNotifications` **une fois par lancement**. iOS ne montre sa question que tant qu'elle n'a jamais
  eu de réponse : un refus n'est jamais redemandé. **Jamais sur Android** (Android reposerait la question à chaque
  ouverture ; seul le geste l'y pose). Branché dans `hooks/useAutoSync.js`.
- Nouveautés : `iphone/overlay/app/src/data/changelog/2026-11-29-1930-notifications-rappels-iphone.json` (appstore).
- BACKLOG (R29-NOTIF-IOS en cours), PARITE.md.

## Suite proposée
1. PR de ce run : build iOS sur simulateur (PR passée en prête), puis merge au run suivant si tout est vert. Aucun
   écran ne change : pas de capture d'écran touché à relire au-delà de l'accueil.
2. R29-NOTIF-PLUS avec la fin de R29-NOTIF-IOS : un nouvel utilisateur n'a aucun rappel par défaut, donc jamais de
   question ; proposer un rythme (maquette, run « idées » de 20:00 ou suivant), et R29-REPAS-CALORIES.
3. Lundi 30/11 : archiver S48 (`heures-mac.sh`). 02/12 : P44-2b.

## Pour le propriétaire
Rien à faire. Sur iPhone, si un rappel était allumé sans que l'iPhone ait demandé l'autorisation, la question
apparaîtra à l'ouverture de la prochaine build.

# Run 30/11 02:30 — Rappel du soir proposé à la fin de l'accueil (R29-NOTIF-PLUS, 1re partie)

**Type** : 🔧 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main verte au départ (8f04f81 : Tests et émulateur A56 verts ; dernière release v990) ·
**TestFlight** : 1400.1400 chez « Testeurs Halcya » ; 1244.1244 gardée pour la version 893 ; envois du soir du 29/11
pas vérifiés par ce run (à faire au matin) · **Parité** : 70 % (33/47), inchangée

## État de départ
- Aucune PR « [Auto] » ouverte ; #51 `cursor/*` pas touchée. S49 déjà ouverte par le run de 00:30.

## Fait
- `pages/Onboarding.jsx` : `EveningOffer` au temps 4 (« Ce que vous noterez chaque jour »), carte « Un rappel le
  soir ? » (vert bien-être) : « Une notification vers 21 h pour noter votre journée, puis à votre heure habituelle. »,
  « Activer » / « Plus tard ». Seulement si le téléphone sait programmer la note du soir (`eveningNotePlugin()`) et
  qu'elle est éteinte. « Activer » → `setEveningNoteEnabled(true)` (question des notifications d'Android 13+ et
  d'iOS) → « Rappel du soir activé. », ou, refusé, le chemin des réglages du système. « Plus tard » → « Vous pourrez
  l'activer dans Réglages › Rappels. » Choix gardé dans l'état de l'accueil (`evening`). « C'est parti ! » jamais
  bloqué. Styles dans `Onboarding.css`.
- Tests `Onboarding.reminder.test.jsx` (6) : navigateur sans rappel, jamais précoché, activer, plus tard, refus,
  déjà allumé.
- Vérifications : `npm run test` (468 fichiers, 4 854 tests verts), `npm run lint` (aucune erreur), `npm run build`.
- Captures relues : `--routes=/bienvenue --onboarding=notes --evening-note=off` en démo clair, vide, et sombre après
  « Activer » : carte sous la devise, boutons lisibles, aucune erreur JS.
- Nouveautés Android (play, sideload) et iPhone (appstore) ; PARITE, BACKLOG, PRODUIT et résumé à jour.

## Pas fait / suite
1. Finir la PR : build iOS sur simulateur et captures (`captures/pr-<N>`, écran Bienvenue), puis merge.
2. R29-NOTIF-PLUS (2) rappel de 13:30 et (3) rappels d'absence J+3/J+7/J+14 : natifs (Java, Swift), un run chacun.
3. Vu au passage : le temps 4 dit encore « Repas · en photo, 3 par jour » alors que Ma journée compte désormais les
   calories (R29-REPAS-CALORIES) ; à aligner (petit polish, `dailyNotes` de `onboardingFlow.js`).
4. Au matin : Alpha de 23:45 et TestFlight du 29/11 partis avec 970d8ae, soumission bêta et expiration.

## Pour le propriétaire
Rien de nouveau. Toujours en tête : recruter des testeurs (4 sur 12), PI2, message E aujourd'hui, P51.

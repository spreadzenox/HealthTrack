# 06/12 19:30 — Réglages reste allumé dans le Studio et les Licences (POLISH-REVUE-10)

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : #1481 mergée (main
**f968d40**) · **Alpha** : prochain envoi ce soir à 23:45 · **TestFlight** : **1521.1521** chez « Testeurs Halcya »
(build du soir à venir) · **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
La PR #1481 (POLISH-REVUE-9, Nouveautés) du run de 18:30 avait tous ses checks verts, build iPhone compris :
priorité (b), la finir. Ensuite, aucune étape POLISH-SIM ouverte : revue en captures d'un écran peu revu, le Studio
de Pilou, comme le proposait le run précédent.

## Ce qui a été fait
- **#1481 mergée** (squash, message sans attribution) après lecture des captures de Nouveautés : iPhone
  (`captures/pr-1481`, la nouvelle note en paragraphe) et Android (note en plusieurs points avec ses puces).
- **POLISH-REVUE-10** : le Studio de Pilou (`/pilou/studio`, ouvert depuis Réglages) et Licences (`/licences`,
  ouverte depuis le hub des Réglages) n'allumaient pas le bouton Réglages en haut à droite, alors que Nouveautés,
  Sources ou Sauvegarde l'allument ; aucun onglet du bas n'étant allumé, on ne savait plus où l'on était.
  `SETTINGS_PATHS` (`SettingsButton.jsx`) prend `/licences` et `/pilou` (Studio, et la photo quand elle sera
  allumée) ([clair](captures/2026-12-06-1930/studio-clair.png), [sombre](captures/2026-12-06-1930/studio-sombre.png)).
- Test rouge d'abord : `SettingsButton.test.jsx` (deux chemins de plus). Nouveautés :
  `2026-12-06-1930-reglages-actif.json` (les deux plateformes). Aucun correctif de `iphone/patches/` ne touche ce
  fichier.
- Studio relu par ailleurs : rien d'autre à corriger.

## Vérifications
- `npm run test`, `npm run lint`, `npm run build` ; `npm run visual -- --play --routes=/pilou/studio,/licences`
  et `--dark`, captures lues.
- PR ouverte « prête » (travail fini, un seul build iPhone) ; merge au run suivant.

## Apprentissages / décisions
- Une page ajoutée sous Réglages doit entrer dans `SETTINGS_PATHS`, sinon plus rien n'est allumé.

## Suite proposée
1. Merger la PR de ce run dès son build iPhone vert, après la capture iPhone des Licences.
2. Run « idées » de 20:30 : deux personas.
3. Soir du 06/12 : build iOS et TestFlight, puis Alpha de 23:45. Lundi 07/12 : archiver S49.
4. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19.

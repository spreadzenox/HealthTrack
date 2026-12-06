# 06/12 22:30 — Sauvegarde : vos notes nommées comme dans le CSV (POLISH-SIM-239)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **62164f5** (#1484,
Tests et émulateurs verts) · **Alpha** : prochain envoi ce soir à 23:45 · **TestFlight** : **1521.1521** chez
« Testeurs Halcya » (build du soir pas encore parti à 21:30 UTC : cron de GitHub en retard, comme le 05/12)
· **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Main vert, aucune PR « [Auto] » ouverte (#1484 déjà sur main), `upstream.json` suit HEAD. Run de code : l'étape
laissée par le run de 21:30, POLISH-SIM-239.

## Ce qui a été fait
- **POLISH-SIM-239** : Réglages › Sauvegarde disait « 1 note, 59 mesures importées » quand le CSV du même écran dit
  « Repas 1 ». L'aperçu nomme désormais vos notes par type : « 1 repas, 2 notes de bien-être, 59 mesures
  importées » (digestion, selles, symptômes, pesées, habitudes, cigarettes, cycle, règles ; le reste en « autres
  notes »).
- `countUserNotesByType` (index `source`, mêmes sources que les saisies, sans le fuseau horaire) remplace
  `countUserNotes`, retiré avec son test.
- Tests rouges d'abord (`Data.test.jsx`, `localHealthStorage.test.js`). Nouveautés :
  `2026-12-06-2230-sauvegarde-noms.json` (les deux plateformes). Aucun correctif de `iphone/patches/` ne touche ces
  fichiers.

## Vérifications
- `npm run test` (4 962 verts), `npm run lint` (propre), `npm run build` ; `npm run visual -- --play --routes=/data`
  sur données de démo, capture lue : « 111 repas, 75 notes de bien-être, 14 notes de digestion, 6 relevés de selles,
  190 cigarettes, 1 457 mesures importées et votre profil » ([capture](captures/2026-12-06-2230/sauvegarde-clair.png)).
- PR ouverte « prête » (travail fini, un seul build iPhone) ; merge au run suivant.

## Suite proposée
1. Merger la PR de ce run dès son build iPhone vert, après la capture iPhone de Sauvegarde.
2. Vérifier que le build iOS du soir et TestFlight sont partis, puis l'Alpha de 23:45.
3. Lundi 07/12 : archiver S49 dans `semaines/2026-S49.md`.
4. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19 (et PROP-SIM-23).

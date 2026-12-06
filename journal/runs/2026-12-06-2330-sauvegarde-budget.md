# 06/12 23:30 — Sauvegarde : le comptage par type tient dans le budget de lectures (#1485)

**Type** : 🔧 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **62164f5** (#1484,
Tests, émulateurs, Build & Release et Play — AAB verts) · **Alpha** : envoi du soir attendu (cron 23:45, souvent en
retard) · **TestFlight** : **1521.1521** chez « Testeurs Halcya » ; build iOS du soir pas encore parti à 22:30 UTC
· **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Priorité (b) : la PR du run précédent, **#1485** (POLISH-SIM-239), était verte partout sauf **« Budget de lectures
(perf) »** : « /data lit 4099 enregistrements, Worker des analyses compris (max 50) ». Le nouveau
`countUserNotesByType` parcourait vos notes avec un curseur (chaque entrée désérialisée) là où l'ancien
`countUserNotes` ne faisait que des `count()`.

## Ce qui a été fait
- `countUserNotesByType(types)` lit seulement des **clés** : `getAllKeys` sur l'index `source` (vos saisies, moins
  le fuseau horaire `app_context`), puis `getAllKeys` sur l'index `type` pour chaque type nommé, et compte
  l'intersection. Ce qui n'est pas nommé part dans `other` (« autres notes »). Aucune entrée n'est ouverte.
- `Data.jsx` passe la liste des types qu'il nomme (`NOTE_NAMES`).
- Test ajouté : le comptage n'appelle ni `openCursor` ni `getAll` (rouge avec l'ancienne version) ; tests de
  `Data` alignés sur `other`.

## Vérifications
- `npm run perf -- --budget --runs=1 --cpu=1` : **/data lit 3 enregistrements** (contre 4 099), budget respecté
  sur les 10 pages.
- `npm run test` (4 963 verts), `npm run lint` (propre), `npm run build`.
- `npm run visual -- --play --routes=/data`, capture lue : même texte qu'au run de 22:30 (« 111 repas, 75 notes de
  bien-être, 14 notes de digestion, 6 relevés de selles, 190 cigarettes, 1 457 mesures importées et votre profil »).
- Poussé sur la PR « prête » : seul correctif de ce qui la bloquait (règle CI ÉCONOME 1).

## Suite proposée
1. Merger #1485 quand ses checks (dont le build iPhone) sont verts, après la capture iPhone de Sauvegarde.
2. Vérifier le build iOS du soir, TestFlight et l'Alpha de 23:45.
3. Lundi 07/12 : archiver S49 dans `semaines/2026-S49.md`.
4. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19 (et PROP-SIM-23).

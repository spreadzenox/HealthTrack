# 04/12 03:30 — #1424 mergée (Tendances › Mois) ; #1425 remise sur main, « prête »

**Type** : 🔀 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **2491e6c** (#1424) ;
« Build & Release » en cours au moment du compte rendu · **TestFlight** : **1473.1473** chez « Testeurs Halcya »
(inchangé) · **Parité** : 70 % (33/47, inchangée)

## Pourquoi
Priorité (b) : #1424 attendait son merge (tous checks verts, build iPhone compris) ; #1425 (POLISH-SIM-203) était
empilée dessus.

## Ce qui a été fait
- **#1424 mergée** (squash, à jour sur main, 19 checks verts). Captures iPhone de Tendances lues (clair et sombre,
  données de démo) : écran intact ; la vue Mois avait été vérifiée en captures Android par le run de 01:30.
- **#1425** remise sur main par cherry-pick de ses deux commits (sans conflit), compte rendu de ce run ajouté, passée
  en « prête » : un build iPhone, merge au run suivant après lecture des captures iPhone de l'Accueil.

## Vérifications
- `npm ci` puis tests ciblés (HomeGutObjective, Tendances : 18 verts) et ESLint sur les fichiers touchés : verts.
  La suite complète tourne dans les checks de la PR.

## Suite proposée
1. Merger #1425 (squash) une fois le build iPhone vert et la capture de l'Accueil lue ; noter la release de #1424.
2. Polish : constats restants des personas du 03/12 (BACKLOG, POLISH-SIM-2xx).

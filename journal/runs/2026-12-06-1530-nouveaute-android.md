# 06/12 15:30 — #1478 : la note de Nouveautés réservée à Android (build iPhone rouge réparé)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **cecd314** (#1477,
Build & Release vert) · **Alpha** : prochain envoi ce soir à 23:45 · **TestFlight** : **1521.1521** chez « Testeurs
Halcya » (rien de nouveau avant le build du soir) · **Parité** : 70 % (33/47, inchangée)

## Pourquoi
Priorité (b) : #1478 (POLISH-SIM-235, run de 14:30) avait tous ses checks verts sauf « Build iOS (simulateur) et
captures » : `1 page(s) avec un mot propre à Android : iphone-16e [texte] demo-clair-nouveautes : Samsung Health`.
La note de Nouveautés `2026-12-06-1430-source-des-pas.json` s'affichait aussi sur iPhone, où le changement n'existe
pas (l'iPhone garde « votre téléphone »).

## Ce qui a été fait
- La note porte maintenant `"variants": ["play", "sideload"]` : elle ne s'affiche plus sur iPhone. Rien d'autre ne
  change dans la PR (les gestes et tests iPhone du build étaient tous verts ; seule cette vérification de texte
  bloquait).
- Un seul nouveau push sur la PR, pour corriger ce qui la bloque (règle CI-ECO 1).

## Vérifications
- `npm run test` : 469 fichiers verts (3 sautés), 4 955 tests.
- Build iPhone relancé par le push ; à lire avant le merge : captures de l'Accueil et de Nouveautés (branche
  `captures/pr-1478`).

## Apprentissages / décisions
- Deuxième fois aujourd'hui (après #1467) : une note de Nouveautés qui nomme une app ou un service Android doit porter
  `"variants": ["play", "sideload"]` dès sa rédaction.

## Suite proposée
1. Merger #1478 dès son build iPhone vert (captures de l'Accueil et de Nouveautés lues des deux côtés).
2. POLISH-SIM-236 (export CSV : « Calories » dit mangé ou dépensé).
3. Soir du 06/12 : build iOS et TestFlight, puis Alpha de 23:45. Lundi 07/12 : archiver S49.
4. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19.

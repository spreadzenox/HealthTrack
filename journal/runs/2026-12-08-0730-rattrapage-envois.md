# 08/12 07:30 — Rattrapage des envois du soir quand le cron de GitHub saute (CD-RATTRAPAGE)

**Type** : 🔧 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **55cbb33**, checks
verts · **TestFlight** : **1540.1540** chez « Testeurs Halcya » (inchangé) · **Parité** : 70 % (33/47, inchangée)

## Pourquoi
Main vert, aucune PR de la routine ouverte, aucune décision du propriétaire à livrer (PROP-SIM-19, 22, 23, 24 et
POLISH-REVUE-16 attendent sa réponse), plus aucun polish prêt sans réponse. Pas un run « idées » (07:30 à Paris).
Les trois derniers runs ont signalé l'absence des envois du 07/12 au soir sans pouvoir y remédier (lancement manuel de
TestFlight refusé à la session, Alpha jamais à la main). Le relevé des exécutions planifiées montre un problème
récurrent, pas un accident :

| Créneau | Prévu (UTC) | Parti (UTC) |
|---|---|---|
| Alpha du 01/12 | 22:45 | 02/12 17:52 (19 h de retard) |
| Alpha du 03/12 | 22:45 | 04/12 11:17 (12 h 30) |
| TestFlight du 03/12 | 20:20 | jamais |
| Alpha 04, 05, 06/12 | 22:45 | 03:30 à 03:51 (≈ 5 h) |
| Tous les crons du 07/12 au soir, « Votre avis » du 08/12 | — | rien à 06:30 UTC |

Un jour sauté, c'est un jour sans version pour les testeurs. Changement de CI seul : aucun build iPhone (rien sous
`app/` ni `iphone/`).

## Ce qui a été fait
- `.github/scripts/nightly-slot/` : `slot.mjs` (décision pure : un créneau commence au dernier passage de l'heure du
  soir en UTC ; il est servi si une autre exécution planifiée ou manuelle du même workflow s'est terminée depuis,
  réussie ou en échec ; annulée ou sautée ne compte pas), `cli.mjs` (lit les exécutions par l'API, écrit
  `served=oui|non`, laisse passer si l'API ne répond pas, lancement manuel toujours accepté), `slot.test.mjs`
  (8 tests, rouges avant le module, verts après).
- « Play — Alpha » : crons de rattrapage 01:17 et 05:17 UTC ; nouveau job « Créneau du soir déjà servi ? » avant
  l'envoi. Un cron du soir arrivé après un rattrapage ne renvoie rien, donc n'annule pas l'examen de Google en cours.
- « iOS — TestFlight » : crons de rattrapage 23:50 et 03:50 UTC ; la garde tourne dans le job `garde` (Linux) : aucune
  minute Mac quand le créneau est servi. Un échec n'est pas relancé (une heure de Mac) : erreur dans le résumé du job.
- « Tests » (job Relais) lance les 8 tests de la garde.

## Vérifications
- `node --test .github/scripts/nightly-slot/slot.test.mjs` : 8/8. Décision rejouée sur l'historique réel des deux
  workflows : à 07:00 le 08/12, créneau du 07/12 « pas encore servi » ; le 07/12 à 05:00, « déjà servi par #47744957906
  (Alpha) / #47731867321 (TestFlight) », ce qui est juste.
- `vitest run scripts/play src/ios` : 404 tests verts (dont celui qui lit le premier cron de play-alpha.yml : inchangé,
  22:45). YAML des trois workflows relu par un analyseur.

## Ce que ça ne règle pas
Si GitHub ne lance plus aucun cron (comme depuis le 07/12 17:33), les rattrapages ne partent pas non plus. Ce run ne
lance rien à la main : ce matin encore, « iOS — TestFlight » ne peut partir que par le bouton « Run workflow » ou par
l'un des rattrapages s'il part.

## iPhone
Rien sous `iphone/` ni `app/` : aucun build iPhone. PARITE.md inchangé.

## Suite
- Run suivant : regarder les checks de la PR, merger si verts. Puis, au premier soir, le résumé du job « Créneau du
  soir déjà servi ? » (Alpha et TestFlight).
- Propositions en attente du propriétaire inchangées : PROP-SIM-19, 22, 23, 24 ; POLISH-REVUE-16.

# Run 29/11 06:30 — Les pistes floutées se comptent (POLISH-PISTE-VERROU)

**Type** : 🔧 (petit correctif, code partagé) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main 5a866a2 (#1345) vert au départ (Tests, Build & Release, Play — AAB) · **TestFlight** : 1400.1400
chez « Testeurs Halcya » (rien de nouveau avant la build du soir) ; 1244.1244 gardée pour la version 893 ·
**Parité** : 70 % (33/47), inchangée (code partagé, aucun correctif iPhone)

## État de départ
- Aucune PR de la routine à finir (#1334 attend l'orchestrateur, #51 `cursor/*` pas touchée). Pas de nouvelle
  réponse du propriétaire. Les constats codables des personas du 28/11 sont soldés ; reste de REFONTE-6b-2 pris :
  « capture de la version Play sans abonnement ».

## Fait
- **Capture Play sans abonnement** (`--play --launch-ended=2 --onboarding=gut --gut-links=lactose-net`) : le
  détail d'un objectif montrait sous « Pistes à tester » une barre floutée et « Débloquer », sans un mot ; le lecteur
  d'écran n'entendait que « Débloquer » (la barre est `aria-hidden`). Le parcours voulu (PRODUIT.md) dit
  « 2 pistes repérées… », aperçu flouté, « Débloquer ».
- **POLISH-PISTE-VERROU** : au-dessus des pistes floutées, « 1 piste repérée pour votre bien-être. » ou
  « 2 pistes repérées pour votre confort digestif. », sans nommer le facteur. `Recommendations.jsx`
  (`.reco-locked-count`, 12 px sous la phrase) ; 2 tests (`Recommendations.play.test.jsx`) vus rouges puis verts.
  Captures relues : [ventre, clair](captures/2026-11-29-0630/2-ventre-clair.png),
  [ventre, sombre](captures/2026-11-29-0630/3-ventre-sombre.png). Rien ne change avec un abonnement ni pendant
  Gold offert.
- Notes de Nouveautés : `2026-11-29-0630-pistes-verrouillees.json` (play) et sa jumelle iPhone (appstore, overlay).

## Suite proposée
1. **Le 02/12 au matin (P44-2b)** : relancer « Relais — déploiement », inscrire la liste « à inscrire » dans
   `offered.installs` de `relay/src/launch-period.json` par une PR.
2. Run « idées » de 08:30 : deux personas, dont une iPhone ; PROP-SIM-21 (repas pour qui ne les note pas) à préparer.
3. Premier run de lundi : archiver S48, heures de Mac de la semaine.

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; aujourd'hui ou lundi, le message E.

# Run 28/11 13:30 — Objectifs : la fourchette du score (fin de REFONTE-6a-2)

**Type** : 🔧 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 63e9db8 (#1330) vert
(Tests, Build & Release, Play — AAB, émulateur A56) · **TestFlight** : 1381.1381 chez « Testeurs Halcya » (inchangé ;
build du soir à 21:20) · **Parité** : 70 % (33/47), inchangée (code partagé, aucun fichier de `iphone/` touché)

## État de départ
- #1330 mergée, main vert. Aucune PR de la routine ouverte (seule #51, `cursor/*`, pas touchée).
- Pas de nouvelle réponse du propriétaire.

## Fait (test d'abord)
- **REFONTE-6a-2, dernier reste : la fourchette du score** (méta-leçon 4 : l'incertitude se montre, elle ne s'écrit
  pas). `objectiveCard` (`services/objectivesOverview.js`) rend `low` et `high` : la moyenne des bornes basses et
  celle des bornes hautes (bande à 80 % de TS-1) des jours de la semaine. Choix prudent : les jours voisins d'un
  modèle lissé se trompent ensemble, on ne resserre donc pas la fourchette comme pour 7 jours indépendants. Un jour
  sans bornes : pas de fourchette plutôt qu'une inventée.
- Carte d'Objectifs (`pages/Objectives.jsx`, `ScoreRange`) : sous « 3,0 / 5 », une piste de 1 à 5 (160 px au plus),
  la bande de la fourchette et un point au score, aux couleurs du thème de la carte. Aucun texte visible de plus ;
  `role="img"` et « Probablement entre 3,1 et 3,7 sur 5 » pour les lecteurs d'écran.
- Rétrocompatibilité : aucun stockage changé ; les autres lecteurs d'`objectiveCard` (Accueil, bulles, guide de
  Pilou) ignorent les deux champs ajoutés.

## Vérifications
- Tests : 3 nouveaux (2 service, 1 page), vus rouges puis verts. Suite complète, build et lint : voir la PR.
- Captures relues (`--routes=/recommendations --now=14:00 --settle=2500`) : clair, sombre, et 320 px en police 1,3
  (`--size=320x700 --font-scale=1.3 --wellbeing-gap=week`) : la bande est étroite sur les données de démo bien
  notées, plus large avec moins de notes ; rien de coupé.
- iPhone : code partagé seulement ; build iOS sur simulateur de la PR quand elle passe en « prête ».

## Suite proposée
1. REFONTE-6b-2 et 6e-2 (captures restantes), puis les restes des étapes 8 à 14.
2. Ce soir : build iPhone et TestFlight (21:20), Alpha à 23:45 ; soumission bêta de la build du soir, expiration.

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; le 29 ou le 30/11, le message E.

# Simulation — Ventre et données — J14 — 2026-11-29 08:30

- **Persona** : n° 1 « Ventre et données » — 34 ans, SII, mal au ventre souvent, veut comprendre avec des chiffres ; objectif choisi à l'accueil : confort digestif
- **Configuration** : n° 3 « iPhone + Apple Watch » (iPhone 15 + Apple Watch Series 10, poids 11 %) — reçues : sommeil (7 h 10, habitude 7 h 19), VFC (51 ms, habitude 48 ms), pas (114 ce matin, habitude 6 327), FC repos et VFC proposées dans Tendances ; pas vu de phases de sommeil ni de SpO2
- **Moment** : jour 14 — 13 jours sur 14 notés en digestion, repas d'hier (œuf brouillé, haricot vert), digestion « Douleur » hier à 11:19, selles type 4, lectures du visage

## Tâches
1. Savoir ce qui joue sur mon ventre et à quel point c'est fiable — ratée (attendue) : Objectifs › Confort digestif dit « Pistes au 28e jour noté », rien avant ; « Comment c'est calculé » explique bien la méthode.
2. Voir si mon sommeil va avec mes mauvais jours — réussie à moitié : Tendances accepte Confort digestif + Sommeil avec deux axes, lisible ; mais c'est à moi de deviner un lien, et mes notes ne sont pas toutes visibles.
3. Noter le repas de ce midi et ma digestion — réussie : description → IA → aliments, pesto ajouté à la main, alertes FODMAP chiffrées ; digestion « Gêne » notée via la bulle Digestion de l'accueil › « Noter un moment ». Mais l'heure du repas est restée 08:35.
4. Regarder Tendances sur la semaine et le 28/11 — réussie : détail du jour avec mes saisies ; mais ma note « douleur (1) » devient 2,4 sur la courbe.
5. Savoir quoi tester ensuite — ratée (attendue) : Agir « Rien en cours… premières analyses dans 14 jours ».
6. Exporter pour ma gastro-entérologue — réussie : Réglages › Sauvegarde › Rapport PDF pour mon médecin, 2 sem., PDF créé dans Fichiers.

## Compris
- Le rapport PDF médecin (2/4/12 semaines, case caméra décochée par défaut) : exactement ce qu'il me faut pour la gastro — capture : `captures/2026-11-29-0830-ventre-et-donnees-J14/agir.png`
- Les alertes du repas (fructose en excès, lactose, fructanes, sorbitol) avec grammes, repères et sources : enfin des chiffres pour mon SII — capture : `captures/2026-11-29-0830-ventre-et-donnees-J14/repas-fodmap.png`
- Tendances Mois avec Confort digestif + Sommeil sur deux axes (/5 à gauche, h à droite) : je peux comparer à l'œil — capture : `captures/2026-11-29-0830-ventre-et-donnees-J14/tendances-mois-sommeil.png`
- Une gêne se note à tout moment depuis la bulle Digestion de l'accueil — capture : `captures/2026-11-29-0830-ventre-et-donnees-J14/digestion-ce-soir.png`

## Pas compris
- « Vous avez noté douleur (1) · estimé avec les jours voisins » puis 2,4/5 : j'avais mal, pourquoi la courbe me remonte avec mes autres jours ? Pour quelqu'un qui veut des chiffres, ça brouille ma vraie note — capture : `captures/2026-11-29-0830-ventre-et-donnees-J14/tendances-28nov-detail.png`
- J'ai noté 13 jours sur 14, mais je ne vois que 3 losanges « votre note » sur la semaine et ~8 sur le mois. Où sont mes « Gêne » ? — capture : `captures/2026-11-29-0830-ventre-et-donnees-J14/tendances-mois-sommeil.png`
- Objectifs : le bien-être a déjà un score 2,9/5 et des pistes « dans 1 jour noté », mon confort digestif — l'objectif que j'ai choisi — n'a ni score (« Premier score dans 1 jour noté ») ni pistes avant le 28e jour. Pourtant Tendances m'affiche déjà des estimations digestives — capture : `captures/2026-11-29-0830-ventre-et-donnees-J14/objectifs.png`
- Agir dit « premières analyses dans 14 jours » alors que la page bien-être dit « vos pistes dans 1 jour noté » : lequel croire ? — capture : `captures/2026-11-29-0830-ventre-et-donnees-J14/agir.png`
- Dans Ma journée, la carte « Votre digestion ce soir · À partir de 18 h » ne fait rien ; je ne savais pas que je pouvais noter une douleur le matin avant de passer par l'accueil — capture : `captures/2026-11-29-0830-ventre-et-donnees-J14/digestion-ce-soir.png`
- J'ai touché « Midi » mais le repas est enregistré à 08:35 ; il n'y a que « Hier midi / Hier soir », pas « Aujourd'hui midi » — capture : `captures/2026-11-29-0830-ventre-et-donnees-J14/repas-fodmap.png`
- Le pesto ajouté arrive à 100 g (370 kcal) et ne change pas les fructanes (il y a de l'ail dans le pesto) — capture : `captures/2026-11-29-0830-ventre-et-donnees-J14/repas-fodmap.png`

## Constats → étapes POLISH au BACKLOG
- [ ] Tendances › détail du jour (Confort digestif) : quand l'utilisatrice a noté, afficher sa note comme valeur du jour (ou expliquer en une phrase pourquoi l'estimation 2,4 diffère de « Douleur = 1 »), au lieu d'une estimation lissée par les jours voisins.
- [ ] Tendances : les notes « Gêne » (3) semblent cachées sous la courbe ; afficher un losange pour chaque jour noté (13/14) pour que le compte colle avec Objectifs.
- [ ] Objectifs / Agir / page Bien-être : unifier le délai annoncé (« dans 1 jour noté » vs « dans 14 jours » vs « au 28e jour ») et, pour la persona qui a choisi le confort digestif, montrer au moins un score digestif provisoire dès J14 puisque Tendances en calcule déjà.
- [ ] Ma journée › carte « Votre digestion ce soir » : rendre la carte touchable avant 18 h avec « Noter une gêne maintenant » (comme la bulle de l'accueil).
- [ ] Repas : quand on touche « Midi », pré-remplir l'heure à 12:30 du jour (et ajouter « Aujourd'hui midi ») au lieu de l'heure actuelle.
- [ ] Ajout d'ingrédient : portion par défaut adaptée aux sauces (pesto 100 g → ~30 g) et prise en compte de l'ail du pesto dans les fructanes.
- [ ] Réglages › Nouveautés « 390 non lues » et bandeau « Nouveau » toujours présent à J14 : plafonner le compteur (« 9+ ») ou ne compter que depuis l'installation.

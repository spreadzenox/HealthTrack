# Simulation — Ventre et données — J14 — 2026-12-04 08:30

- **Persona** : n° 1, « Ventre et données » — SII, mal au ventre souvent, veut comprendre avec des chiffres.
- **Configuration** : n° 1, Android seul (téléphone seul, pas de montre, poids non précisé) — données reçues : pas du téléphone (164 ce matin, ~10 000 les jours d’avant), lectures du visage (bien-être estimé) ; absentes : sommeil, cardio (aucune montre).
- **Moment** : jour 14 — 14 jours de digestion notés sur 28, bien-être 3,0/5 et confort digestif 3,2/5 (« un peu en baisse »), une note « douleur » hier, 9 repas sur 5 jours la dernière semaine, aucune piste encore.

## Tâches
1. Noter mon mal de ventre de ce matin — réussie (bulle « Digestion » sur l’accueil → « Noter un moment » → « Douleur », enregistré tout de suite).
2. Noter le dîner d’hier soir (carbonara, salade, pomme, yaourt) — réussie (« Décrire » → « Hier soir » → « Remplir avec l’IA » → alerte « Parfois mal digérés » fructose/lactose/fructanes/sorbitol → enregistré).
3. Savoir ce qui joue sur mon ventre — ratée (pas encore possible : 14/28 jours notés ; la page « Votre confort digestif » ne donne rien d’autre que la jauge).
4. Comparer mon ventre aux pas dans Tendances — réussie à moitié (on peut superposer Pas, mais pas de sommeil, et le point du 03/12 ne colle pas avec le détail).
5. Sortir mes chiffres pour le gastro — réussie (Réglages → Sauvegarde → PDF 2 semaines téléchargé ; CSV disponible).
6. Savoir quoi faire ensuite (« Agir ») — ratée : « Rien en cours », attendre 14 jours.

## Compris
- Le compteur « 14 sur 28 jours notés, pas forcément d’affilée » avec la barre : je sais exactement où j’en suis — capture : `captures/2026-12-04-0830-ventre-et-donnees-J14/pistes-14-sur-28.png`
- L’alerte FODMAP sur le repas (fructose en excès, lactose, fructanes, sorbitol, avec l’aliment en cause) : exactement ce que je cherche avec mon SII — capture : `captures/2026-12-04-0830-ventre-et-donnees-J14/repas-fodmap.png`
- La sauvegarde : JSON, CSV pour tableur et PDF médecin sur 2/4/12 semaines, tout est expliqué en une phrase chacun.
- Noter une douleur prend deux touches, et la carte affiche ensuite « Dans la journée : douleur à 08:33 ».

## Pas compris
- Dans Tendances, je touche le 3 décembre : le détail dit « Confort digestif 1,0/5, noté douleur », mais le point plein marron sur la courbe est vers 2,3. Lequel est mon chiffre ? Et pourquoi une « estimation du jour » quand j’ai noté moi-même ? — capture : `captures/2026-12-04-0830-ventre-et-donnees-J14/tendances-03-12.png`
- La page « Votre confort digestif » me dit « Votre score est déjà dans Objectifs »… alors que je viens d’Objectifs. Je tourne en rond, la page ne m’apprend rien de plus que la carte de Ma journée — capture : `captures/2026-12-04-0830-ventre-et-donnees-J14/confort-digestif.png`
- J’ai noté « Douleur » ce matin et ça reste « 14 sur 28 » : est-ce que ma journée compte déjà, ou seulement le bilan du soir à 18 h ? Ce n’est dit nulle part.
- « Agir » écrit « Vos premières analyses dans 14 jours » alors que partout ailleurs c’est « 14 jours notés » : si je saute un jour, ce sera plus long ? — capture : `captures/2026-12-04-0830-ventre-et-donnees-J14/agir.png`
- Dans Nutrition, je vois vitamines et minéraux mais rien sur ce qui me fait mal : combien de repas riches en lactose ou en fructanes cette semaine ? L’info FODMAP du repas disparaît après l’enregistrement — capture : `captures/2026-12-04-0830-ventre-et-donnees-J14/nutrition.png`
- Le petit axe « 6 h — 23 h » avec un point sous la barre de progression : je ne sais pas ce qu’il représente.
- Les barres de la semaine dans Objectifs n’ont ni jours ni valeurs : je ne sais pas quelle barre est aujourd’hui.
- La courbe « attendu d’après vos habitudes » n’existe que pour le bien-être, pas pour mon ventre.

## Constats → étapes POLISH au BACKLOG
- [ ] Tendances, détail d’un jour : le point « estimation » du confort digestif (≈2,3 le 03/12) contredit la valeur affichée (1,0 « noté douleur ») ; quand une note existe, placer le point plein sur la note ou expliquer l’écart dans le détail.
- [ ] Page « Votre confort digestif » (/recommendations/ventre) : retirer « Votre score est déjà dans Objectifs » (on en vient) et montrer à la place le score de la semaine + les dernières notes.
- [ ] Carte des pistes digestives / « Noter un moment » : dire si une note dans la journée compte comme jour noté (ex. « Aujourd’hui compte dès votre bilan du soir »).
- [ ] Agir : remplacer « Vos premières analyses dans 14 jours » par « dans 14 jours notés », comme sur Ma journée et Confort digestif.
- [ ] Nutrition : ajouter une ligne « FODMAP de la semaine » (nombre de repas riches en lactose / fructanes / fructose / polyols) en réutilisant l’alerte du repas.
- [ ] Carte des pistes (Ma journée) : légender ou retirer la frise « 6 h — 23 h » avec son point.
- [ ] Objectifs : ajouter l’initiale du jour sous chaque barre de la semaine, et marquer aujourd’hui.

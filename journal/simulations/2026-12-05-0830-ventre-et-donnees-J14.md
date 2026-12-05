# Simulation — Ventre et données — J14 — 2026-12-05 08:30

- **Persona** : n° 1 « Ventre et données » — SII, mal au ventre souvent, veut comprendre avec des chiffres.
- **Configuration** : n° 1 Android seul (téléphone Samsung, sans montre ni balance, poids 33 %) — reçu : pas du téléphone (112 ce matin, « d'habitude 6 328 ») ; absent : sommeil, montre, poids.
- **Moment** : jour 14 — 13 jours de digestion notés avant ce matin (Calme 5, Gêne 3, Douleur 1 sur la semaine), une douleur hier à 11:19, repas et bien-être des jours passés, Objectifs à 2,9/5 (bien-être) et 3,4/5 (confort digestif).

## Tâches
1. Comprendre l'accueil en 30 secondes — réussie à moitié : Pilou + 3 bulles (Repas, Digestion, Bien-être) clairs, mais « Agir : pas encore de piste » au bout de 14 jours refroidit.
2. Noter ma digestion du matin — réussie : Agir → « Où en sont vos analyses » → « Noter maintenant » → Gêne ; 14 sur 28 jours notés.
3. Noter mon petit-déjeuner par description — réussie : « Décrire » → IA → 3 aliments → Enregistrer ; mais une modale calories et la feuille digestion ont resurgi derrière.
4. Comprendre ce qui joue sur mon ventre — ratée : pistes seulement au 28e jour noté ; dans Tendances, « + » ne propose que « Pas » à croiser (pas les repas).
5. Revoir ma journée de douleur d'hier — réussie : Tendances → toucher 04/12 → détail avec repas, digestion, selles.
6. Préparer un rapport pour mon gastro — réussie : Réglages → Sauvegarde → Rapport PDF 2 sem. → « Halcya-rapport-2026-12-05.pdf téléchargé » (pas d'aperçu).

## Compris
- Le compte à rebours vers les pistes est cohérent partout : « 13 sur 14 », puis « 14 sur 28 jours notés » après ma note, « Pistes au 28e jour noté » — capture : `captures/2026-12-05-0830-ventre-et-donnees-J14/premier-score.png`
- Le détail d'un jour (04/12) liste mes saisies dans l'ordre : selles 09:40, douleur 11:19, repas 13:15, bien-être 22:30 ; c'est exactement ce que je veux pour enquêter — capture : `captures/2026-12-05-0830-ventre-et-donnees-J14/detail-jour.png`
- Noter la digestion en un toucher (Calme / Gêne / Douleur), avec « Dernière note » en rappel : simple et rapide.
- Rapport PDF pour le médecin avec choix de période 2/4/12 semaines : rassurant, je sais quoi montrer.

## Pas compris
- « Vos premières analyses dans 15 jours » sur Agir alors que je note depuis 14 jours : j'ai l'impression d'être à la moitié du chemin sans rien en retour, et rien ne me dit ce que j'aurai au bout — capture : `captures/2026-12-05-0830-ventre-et-donnees-J14/agir-vide.png`
- « Premier score dans 1 jour noté » sur la page Confort digestif, alors qu'Objectifs m'affiche déjà « 3,4 / 5 » de confort digestif : alors j'ai un score ou pas ? — capture : `captures/2026-12-05-0830-ventre-et-donnees-J14/objectifs-stable.png`
- Objectifs dit « Plutôt stable cette semaine » et « Une semaine plutôt régulière » alors que mon ventre est passé de Calme (5) à Douleur (1) hier ; les barres ne montrent pas ce 1 non plus. Pour moi, ce n'était pas stable du tout.
- Dans le détail du 04/12 : Bien-être « 3,2 » alors que j'ai noté 3,4 (« estimé avec le visage »), mais Confort digestif « 1,0 » = ma note, avec une « estimation du jour 2,4 » à côté. Le grand chiffre est tantôt ma note, tantôt l'estimation : lequel croire ? — capture : `captures/2026-12-05-0830-ventre-et-donnees-J14/detail-jour.png`
- Après avoir noté « Gêne », Pilou dit « Digestion · noté » mais toujours « Encore 3 choses aujourd'hui » et les 3 ronds restent vides ; seul le repas a fait avancer le compteur. La digestion ne compte pas ? — capture : `captures/2026-12-05-0830-ventre-et-donnees-J14/digestion-compteur.png`
- Après « Terminé » sur le repas, la feuille « Ma digestion » s'est rouverte toute seule, puis une grande fenêtre « Votre repère de calories » (sexe, âge, taille, poids) m'a bloquée. Je ne compte pas les calories, je veux juste savoir ce qui me donne mal au ventre — capture : `captures/2026-12-05-0830-ventre-et-donnees-J14/modale-calories.png`
- J'ai écrit « muesli au lait de vache » : le titre du repas garde « lait de vache », mais aucun ingrédient lait n'apparaît dans la liste. Pour quelqu'un qui surveille le lactose, je ne sais pas si le lait est compté.
- Sauvegarde : « 92 mesures importées » et « mesures de vos montres » alors que je n'ai pas de montre : importées d'où ?

## Constats → étapes POLISH au BACKLOG
- [ ] Agir (état vide) : au lieu de « Vos premières analyses dans 15 jours », afficher la progression (« 14/28 jours notés ») et un exemple de piste qu'on obtiendra, pour récompenser la moitié du chemin.
- [ ] Page Confort digestif vs Objectifs : aligner « Premier score dans N jours notés » avec la carte Objectifs qui affiche déjà une moyenne 3,4/5 (soit cacher la moyenne avant le seuil, soit retirer le message « premier score »).
- [ ] Objectifs, carte Confort digestif : « Plutôt stable » / « semaine plutôt régulière » ne doit pas s'afficher quand la semaine contient une Douleur (1) après un Calme (5) ; les barres devraient montrer la note saisie, pas seulement l'estimation.
- [ ] Tendances, détail d'un jour : choisir une règle unique pour le grand chiffre (note saisie en priorité, estimation en second) pour Bien-être comme pour Confort digestif.
- [ ] Ma journée / Pilou : une note de digestion doit faire avancer « Encore N choses aujourd'hui » et remplir un rond, ou le libellé doit dire que la digestion compte le soir seulement.
- [ ] Après « Terminé » sur un repas : ne pas rouvrir la feuille « Ma digestion » ni enchaîner la modale « Votre repère de calories » ; proposer le repère calories plus tard, hors du flux de saisie.
- [ ] Tendances, bouton « + » : proposer aussi des séries repas (ex. calories, catégories d'aliments) à croiser avec le confort digestif, pas seulement « Pas ».
- [ ] Sauvegarde : remplacer « mesures de vos montres » / « mesures importées » par un libellé neutre (« mesures du téléphone ») quand aucune montre n'est connectée.

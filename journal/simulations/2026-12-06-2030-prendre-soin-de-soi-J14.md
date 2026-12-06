# Simulation — Prendre soin de soi, maigrir — J14 — 2026-12-06 20:30

- **Persona** : n° 6, « Prendre soin de soi, maigrir » — veut perdre du poids, suivre ses repas, bouger plus et garder la motivation.
- **Configuration** : n° 1, Android seul, Samsung (téléphone Samsung via Samsung Health / Health Connect, pas de montre, poids — %) — reçu : pas (2 682 aujourd'hui, 6 327/j d'habitude) ; absent : sommeil, poids (aucune balance), activité détaillée.
- **Moment** : jour 14 — bien-être noté plusieurs jours (2,8/5 aujourd'hui, 2,9 en moyenne sur 7 j), 19 repas sur 14 jours, notes de digestion sur 9 jours, aucune pesée avant ce soir, pas de repas encore noté aujourd'hui à 20:30.

## Tâches
1. Noter mon dîner (salade de quinoa, poulet, yaourt, pomme) — réussie : « Repas » ouvre l'appareil photo, puis « Décrire le repas », l'IA remplit ; j'ai ajouté le quinoa à la main → 408 kcal enregistrées.
2. Donner mon poids et avoir un objectif de calories — réussie à moitié : la fenêtre « Votre repère de calories » est arrivée toute seule sur Ma journée ; poids enregistré (78,4 kg) mais le repère est fait « pour garder votre poids », je l'ai baissé à la main de 2 250 à 1 950.
3. Voir l'évolution de mon poids — ratée (normal à J14) : Données › « + » › « Poids · dès 3 pesées » : « 1 pesée sur 3 ce mois-ci », message clair.
4. Me fixer un objectif « perdre du poids » — ratée : Objectifs et Réglages › Vos objectifs ne proposent que Bien-être et Confort digestif.
5. Suivre ma marche comme habitude — réussie : Réglages › « Une autre habitude » « Marche 30 min », apparaît tout de suite dans Ma journée avec Oui/Non.
6. Savoir ce qui joue sur mon moral — abandonnée : « Ce qui va avec votre bien-être » dit « Pas assez net pour l'instant » partout, sans pistes.

## Compris
- L'accueil en 30 secondes : Pilou, deux boutons Repas / Bien-être, mes pas du jour avec ma moyenne. — capture : `captures/2026-12-06-2030-prendre-soin-de-soi-J14/accueil.png`
- Le repère de calories est simple, réglable de 50 en 50, et l'explication « se coche quand vos repas atteignent 1 755 kcal » est lisible. — capture : `captures/2026-12-06-2030-prendre-soin-de-soi-J14/repere-calories.png`
- La courbe de poids dit clairement ce qu'il manque (« 1 pesée sur 3 ce mois-ci · Noter mon poids »). — capture : `captures/2026-12-06-2030-prendre-soin-de-soi-J14/tendances-poids.png`
- Ajouter ma propre habitude « Marche 30 min » a marché du premier coup, avec le retour de Pilou « Marche 30 min : fait ». — capture : `captures/2026-12-06-2030-prendre-soin-de-soi-J14/ma-journee-encore1.png`

## Pas compris
- « Je veux maigrir, et l'app me propose un repère "pour garder votre poids" : je dois deviner tout seul de combien baisser. » — capture : `captures/2026-12-06-2030-prendre-soin-de-soi-J14/repere-calories.png`
- « Il est 20 h 30, j'ai fini de manger, et Pilou me dit "Encore 1 chose aujourd'hui" : la seule chose qui reste, c'est d'atteindre 1 755 kcal. Il veut que je remange ? » — capture : `captures/2026-12-06-2030-prendre-soin-de-soi-J14/ma-journee-encore1.png`
- « Dans Objectifs, il n'y a pas de "poids" : seulement bien-être et digestion. Mon vrai objectif n'existe pas. » — capture : `captures/2026-12-06-2030-prendre-soin-de-soi-J14/reglages-objectifs.png`
- « Objectifs dit "En hausse ces 3 derniers jours" alors que la courbe de Données descend aujourd'hui (3,3 → 2,8), et l'accueil dit 2,8 quand Objectifs dit 2,9. » — capture : `captures/2026-12-06-2030-prendre-soin-de-soi-J14/objectifs.png`
- « "Vos notes de digestion (9 jours) sont gardées. Pour les retrouver : Réglages › Paramètres › Vos objectifs" : je n'ai rien demandé, ça fait message technique. » — capture : `captures/2026-12-06-2030-prendre-soin-de-soi-J14/objectifs.png`
- « Sur l'accueil : "D'après 4 lectures du visage" — je n'ai jamais lu mon visage, je note moi-même. » — capture : `captures/2026-12-06-2030-prendre-soin-de-soi-J14/accueil.png`
- « "14 jours sur 35 avec votre bien-être noté ou lu, encore 21" : 35 quoi ? Je suis là depuis 14 jours. » — capture : `captures/2026-12-06-2030-prendre-soin-de-soi-J14/bien-etre-familles.png`

## Constats → étapes POLISH au BACKLOG
- [ ] Repère de calories : ajouter un choix « Garder mon poids / Perdre doucement » (ex. −300 à −500 kcal) au lieu du seul texte « pour garder votre poids » ; afficher l'écart choisi.
- [ ] Ma journée : « Calories du jour » ne doit pas compter comme « chose à faire » (Encore 1 chose) ni se cocher en atteignant un plancher ; pour qui veut maigrir, la valider quand les repas sont notés, et ne jamais pousser à manger plus le soir.
- [ ] Objectifs / Réglages › Vos objectifs : ajouter « Poids » comme objectif (avec poids visé facultatif) et une carte poids dans Objectifs, qui renvoie à « Noter mon poids ».
- [ ] Noter son poids : le seul chemin trouvé passe par la fenêtre calories ou Données › + › Poids ; ajouter « Poids » dans « Autre chose » de Ma journée ou sur l'accueil.
- [ ] Objectifs : aligner « En hausse ces 3 derniers jours » sur la courbe de Tendances (aujourd'hui en baisse) ; préciser « moyenne 7 j » à côté du 2,9 pour ne pas le confondre avec le 2,8 du jour.
- [ ] Accueil, carte Bien-être : « D'après 4 lectures du visage » alors que les notes sont saisies à la main → dire « D'après vos 4 notes ».
- [ ] Objectifs : retirer ou raccourcir « Vos notes de digestion (9 jours) sont gardées… Réglages › Paramètres › Vos objectifs » quand l'objectif n'est pas actif.
- [ ] Votre bien-être : « 14 jours sur 35 … encore 21 » → expliquer le 35 (« il faut 35 jours de notes ») ou montrer une barre de progression.
- [ ] Nouveau repas : le nom « Une salade de quinoa » est gardé mais le quinoa manque dans les aliments reconnus ; signaler quand un mot de la description n'a pas d'aliment (« quinoa : non trouvé, ajoutez-le »).

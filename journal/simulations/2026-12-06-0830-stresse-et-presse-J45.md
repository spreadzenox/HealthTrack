# Simulation — Stressé et pressé — J45 — 2026-12-06 08:30

- **Persona** : n° 7, « Stressé et pressé » — veut se sentir mieux, ne notera presque rien.
- **Configuration** : n° 1 (Android seul, Google Pixel, pas de montre, poids 33 %) — reçu : pas et dépense (Sources : « Google Fit · Reçu »), météo/pression/air (Paris) ; absent : sommeil, fréquence cardiaque, aucune donnée de montre.
- **Moment** : jour 45 — 111 pas à 8 h 30 (« d'habitude 6 328 par jour »), courbe Bien-être sur un mois avec quelques notes et une « estimation du jour » les autres jours, 1 repas en 14 jours, 17 notes et 234 mesures importées au total.

## Tâches
1. Noter comment je me sens, vite — réussie (bulle « Bien-être » sur l'îlot, 1 à 5, Enregistrer : 2 gestes, parfait).
2. Savoir quoi faire pour aller mieux — réussie, mais avec une contradiction (l'accueil disait « Pas encore de piste à essayer », Agir proposait « Faire au moins 8 300 pas » ; « Commencer » lance l'essai tout de suite, sans confirmation).
3. Comprendre ce qui joue sur mon bien-être — réussie à moitié (Objectifs › « Ce qui va avec votre bien-être » : Activité « Lien fort », Sommeil et Alimentation « Pas assez de données »).
4. Donner mes nuits pour le Sommeil — ratée (toucher « Sommeil » ouvre Sources, qui ne propose rien pour un téléphone seul ; « Autre chose » dans Ma journée ne permet pas non plus de noter une nuit).
5. Noter mon petit-déj en une phrase — réussie (« Décrire » › « café et croissant » › IA › Enregistrer ; mais un écran de consentement long d'abord, puis une fenêtre de calories que je n'avais pas demandée en revenant sur Ma journée).
6. Sortir un rapport pour mon médecin — réussie (Réglages › Sauvegarde › Préparer le rapport › Créer le PDF, fichier téléchargé).

## Compris
- L'accueil : Pilou, deux bulles Repas / Bien-être, « Encore 2 choses aujourd'hui ». En 30 secondes je sais quoi toucher. — capture : `captures/2026-12-06-0830-stresse-et-presse-J45/accueil-agir-vide.png`
- La piste proposée est concrète : « Faire au moins 8 300 pas, +0,7 point de bien-être pour 2 000 pas de plus ». Ça me parle. — capture : `captures/2026-12-06-0830-stresse-et-presse-J45/agir-piste.png`
- Les lanternes de l'essai (« chaque jour réussi allume une lanterne ») : simple et motivant.
- Tendances en « Mois » avec la courbe Pas superposée : je vois que mes jours à beaucoup de pas sont souvent mes meilleurs jours.
- Le rapport PDF pour le médecin : trouvé et créé en 3 touches.

## Pas compris
- « Pas encore de piste à essayer » sur l'accueil, et juste derrière une piste toute prête. Alors il y en a une ou pas ? — capture : `captures/2026-12-06-0830-stresse-et-presse-J45/accueil-agir-vide.png`
- Dans l'essai, « Résultat en cours » avec « Avec / Sans / Écart −1 0 +1 », « 5 jours avec, 5 jours sans, tirés au sort », « jour avec » : trop technique pour moi, je veux juste savoir si je dois marcher aujourd'hui. — capture : `captures/2026-12-06-0830-stresse-et-presse-J45/essai-10-jours.png`
- « Sommeil : il faut vos nuits au moins un jour sur deux » : d'accord, mais comment ? J'ai touché et je suis tombé sur une page « Vos sources » qui ne parle pas de sommeil. — capture : `captures/2026-12-06-0830-stresse-et-presse-J45/sommeil-vers-sources.png`
- Après un seul repas noté, une grande fenêtre me demande sexe, année, taille, poids, niveau d'activité. Je voulais juste noter mon café. — capture : `captures/2026-12-06-0830-stresse-et-presse-J45/popup-calories.png`
- « Plus rien à faire aujourd'hui, bravo ! » à 8 h 35 alors que je viens de commencer un essai de 8 300 pas et que j'en suis à 111. — capture : `captures/2026-12-06-0830-stresse-et-presse-J45/accueil-plus-rien-a-faire.png`
- On me parle de « lecture du visage » (accueil, Sources, « bien-être estimé (caméra) » dans le rapport) : je ne l'ai jamais utilisée et je ne sais pas où elle est.
- Sur la page Votre bien-être, une tache violette à côté de Pilou au-dessus des familles : je ne sais pas ce que c'est.
- « Humeur de Pilou : Tranquille » puis « Près de vous » : je ne sais pas si c'est mieux ou moins bien.

## Constats → étapes POLISH au BACKLOG
- [ ] Accueil, carte « Agir » : elle affiche « Pas encore de piste à essayer » alors qu'Agir propose déjà « Faire au moins 8 300 pas ». Afficher la piste proposée (titre + « Commencer ») dès qu'il y en a une.
- [ ] Ma journée et l'îlot : « Plus rien à faire aujourd'hui » s'affiche alors que l'essai du jour (8 300 pas, 111 faits) n'est pas tenu. Garder une ligne « Essai : encore ~8 200 pas » tant que la consigne n'est pas tenue.
- [ ] Votre bien-être › Sommeil : toucher la carte ouvre Sources, où rien ne parle de sommeil pour un téléphone seul. Ajouter une saisie manuelle « J'ai bien / mal dormi » ou, au moins, une phrase sur Sources qui explique comment donner ses nuits.
- [ ] Ma journée, après le 1er repas : la fenêtre « Votre repère de calories » (6 champs) s'ouvre sans être demandée. Ne la proposer que via « Choisir mon repère », ou en une ligne repliable.
- [ ] Essai en cours : « Résultat en cours (Avec / Sans / Écart) » et « jour avec » sont du jargon. Remplacer par une phrase : « Aujourd'hui : marchez au moins 8 300 pas » et « Résultat dans 9 jours ».
- [ ] Agir › « Commencer » : l'essai démarre sans confirmation ni rappel de sa durée (10 jours). Ajouter un écran de confirmation d'une ligne avec « Annuler ».
- [ ] Textes qui parlent de « lecture du visage » / « caméra » (accueil, Sources, case du rapport PDF) alors que la personne ne l'a jamais utilisée : masquer ces mentions tant que la fonction n'est pas active.
- [ ] Ma journée › consentement IA : la feuille reprend presque mot pour mot le paragraphe déjà affiché sous le champ. Raccourcir à 2 lignes + « En savoir plus ».
- [ ] Votre bien-être › « Par famille » : ovale violet vide à côté de Pilou, sans légende. Le retirer ou l'expliquer.

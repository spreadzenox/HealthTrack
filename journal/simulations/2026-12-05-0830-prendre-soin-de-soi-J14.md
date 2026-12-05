# Simulation — Prendre soin de soi, maigrir — J14 — 2026-12-05 08:30

- **Persona** : n° 6, « Prendre soin de soi, maigrir » — veut perdre du poids, suivre ses repas, bouger plus, rester motivée.
- **Configuration** : config 1, Android seul (Google Pixel, sans montre ni balance, poids 33 %) — données reçues : pas (Google Fit « Reçu »), météo ; absentes : sommeil, poids automatique, fréquence cardiaque.
- **Moment** : jour 14 — Accueil avec Pilou « tranquille », 112 pas ce matin (habitude 6 328/j), bien-être moyen 2,9/5 sur 7 jours, « 19 repas en 14 jours », aucune pesée avant ce matin, aucune piste dans « Agir ».

## Tâches
1. Noter mon petit-déjeuner — réussie : « Repas » ouvre l'appareil photo (pas de photo), le toast « Décrire le repas » mène au formulaire ; l'IA a reconnu muesli/yaourt/banane/café, j'ai baissé le muesli à 90 g, enregistré (≈ 533 kcal).
2. Me fixer un objectif « maigrir » — ratée : Objectifs ne propose que « Bien-être » et « Confort digestif » ; le plus proche est « Calories du jour › Proposer un repère » dans Réglages, qui donne 2 250 kcal sans dire si c'est pour maintenir ou pour perdre.
3. Noter mon poids du jour — réussie mais détournée : rien dans Ma journée ni dans « Autre chose » ; je l'ai saisi via le profil calories (Réglages), puis retrouvé dans Données › Tendances › « Poids · dès 3 pesées » (« 1 pesée sur 3 ») ; le lien « Noter mon poids » ouvre Nutrition et il faut encore « Modifier » le profil entier.
4. Noter mon bien-être et voir où j'en suis — réussie : Ma journée › Noter › 4, Pilou réagit, calories « 533 kcal sur 2 250 kcal » visibles.
5. Savoir ce qui joue sur mon bien-être / quoi faire ensuite — abandonnée : « Ce qui va avec votre bien-être » et « Agir » disent « pas assez net » ; « Sommeil » demande mes nuits mais mène à Sources sans moyen de les saisir.
6. Préparer un document pour ma diététicienne — réussie : Agir › « rapport médecin » › Préparer le rapport › choix 2/4/12 sem. › « Créer le PDF » (non lancé).

## Compris
- Décrire un repas en une phrase et corriger les grammes avec −/+ est rapide et clair, le total kcal se met à jour — capture : `captures/2026-12-05-0830-prendre-soin-de-soi-J14/repas-ia.png`
- Dans Tendances, la puce « Poids · dès 3 pesées » explique bien pourquoi la courbe n'apparaît pas encore (« 1 pesée sur 3 ce mois-ci ») — capture : `captures/2026-12-05-0830-prendre-soin-de-soi-J14/tendances-poids.png`
- Le repère calories est calculé tout de suite après sexe/âge/taille/poids, et je peux l'ajuster avec −/+ — capture : `captures/2026-12-05-0830-prendre-soin-de-soi-J14/repere-2250.png`
- L'écran « Votre bien-être » par famille (Sommeil, Alimentation, Activité) montre ce que l'app compare — capture : `captures/2026-12-05-0830-prendre-soin-de-soi-J14/bien-etre-familles.png`

## Pas compris
- « Je veux maigrir, où je mets mon poids ? » Pas de bouton « Poids » dans Ma journée ni dans « Autre chose » (seulement « Décrire un repas » et « Je fume ») — capture : `captures/2026-12-05-0830-prendre-soin-de-soi-J14/autre-chose-sans-poids.png`
- « 2 250 kcal, c'est pour perdre ou pour rester pareille ? » Le repère ne parle pas d'objectif de poids, et « Rien n'est signalé au-delà » me laisse sans repère pour maigrir — capture : `captures/2026-12-05-0830-prendre-soin-de-soi-J14/repere-2250.png`
- « Il faut vos nuits au moins un jour sur deux » : je n'ai pas de montre, je touche Sommeil et j'arrive sur Sources (Google Fit, Météo) sans rien pour noter mes nuits — capture : `captures/2026-12-05-0830-prendre-soin-de-soi-J14/sommeil-vers-sources.png`
- « 19 repas en 14 jours » (Votre bien-être) contre « 9 repas · 6 jours » (Nutrition, sur 7 jours) : deux chiffres, deux périodes, je ne sais pas lequel croire ; et « Moyen terme (de 2 à 6 jours avant) : 14 jours sur 35 … encore 21 » est du charabia pour moi — capture : `captures/2026-12-05-0830-prendre-soin-de-soi-J14/bien-etre-familles.png`
- Objectifs dit « Plutôt une bonne semaine » avec 2,9/5, sous la moyenne ; et la courbe Tendances « attendu d'après vos habitudes » plonge à ~2,7 juste après mon 4/5 de ce matin — décourageant, je ne comprends pas pourquoi.
- Après avoir noté mon repas, Pilou affichait toujours « Encore 2 choses aujourd'hui » ; seul le bien-être l'a fait passer à 1 — mon repas ne compte pas ? Et c'est quoi la dernière chose ?

## Constats → étapes POLISH au BACKLOG
- [ ] Ma journée › « Autre chose » : ajouter « Noter mon poids » (champ unique kg + date) au lieu d'obliger à passer par le profil calories des Réglages.
- [ ] Données › Tendances › puce Poids : le lien « Noter mon poids » doit ouvrir directement un champ poids (pas Nutrition puis « Modifier » le profil entier).
- [ ] Réglages › Vos objectifs : proposer un objectif « Poids » (poids visé, rythme doux) ; le repère calories pourrait alors dire « pour maintenir » ou « pour perdre doucement ».
- [ ] Réglages › Calories du jour : sous « 2 250 kcal », préciser en une ligne ce que représente ce repère (dépense estimée pour garder son poids).
- [ ] Votre bien-être › Sommeil (sans montre) : ne pas renvoyer vers Sources vide ; proposer une saisie manuelle « heure de coucher/lever » ou dire franchement « nécessite une montre ».
- [ ] Votre bien-être : aligner le compteur de repas avec Nutrition (même période affichée) et réécrire « Moyen terme … 14 jours sur 35, encore 21 » en langage simple.
- [ ] Objectifs : le titre « Plutôt une bonne semaine » ne doit pas accompagner une moyenne sous 3/5 ; aligner le message sur le chiffre.
- [ ] Pilou « Encore N choses » : faire compter le repas enregistré, ou dire quelles choses restent (ex. « encore : bien-être »).
- [ ] Accueil, carte « Bien-être aujourd'hui » : retirer « laissez la caméra lire votre visage : à activer dans Sources » quand la lecture du visage n'est pas disponible sur l'appareil.

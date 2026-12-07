# Simulation — Prendre soin de soi, maigrir — J1 — 2026-12-07 08:30

- **Persona** : n° 6, « Prendre soin de soi, maigrir » — veut perdre du poids : suivre son poids, ses repas, son activité, garder la motivation.
- **Configuration** : n° 15, niche « tout mesurer » (téléphone Samsung + Galaxy Ring, via Samsung Health / Health Connect) — reçu : pas, dépense, durée du sommeil, fréquence cardiaque, cœur au repos, variabilité cardiaque, température ; absent : phases du sommeil, oxygène, poids (pas de balance), cycle ; tension « pas partagée ».
- **Moment** : jour 1 — 30 jours importés à l'installation (7 h 18 de sommeil moyen, 6 431 pas/jour, VFC 48 ms, cœur au repos 62 bpm), aucune saisie avant moi.

## Tâches
1. Comprendre ce que fait l'app et la configurer — réussie (accueil clair, Health Connect branché en un geste, chiffres de la bague affichés tout de suite).
2. Dire que mon objectif est de maigrir — ratée (seuls « Bien-être » et « Confort digestif » sont proposés ; aucun objectif poids).
3. Noter mon petit-déjeuner — réussie (le bouton Repas ouvre l'appareil photo, puis « Décrire le repas » ; l'IA a donné 3 aliments et ≈ 110 kcal).
4. Enregistrer mon poids — réussie mais cachée (seulement via Données › Nutrition › « Compléter mon profil » ; ensuite « Poids · dès 3 pesées » apparaît dans Tendances).
5. Me fixer un budget calories — réussie (proposé en ouvrant Ma journée ; baissé de 2 200 à 1 800 kcal ; la barre « Calories du jour » apparaît).
6. Ajouter une habitude perso « Pas de grignotage » et la cocher — réussie.

## Compris
- L'écran de bienvenue dit clairement que mes données restent sur le téléphone et quand elles en sortent — capture : `captures/2026-12-07-0830-prendre-soin-de-soi-J1/objectifs.png`
- Ce que ma bague envoie et les chiffres de mes 30 derniers jours, dès le premier jour : rassurant — capture : `captures/2026-12-07-0830-prendre-soin-de-soi-J1/trouve.png`
- Décrire un repas en une phrase et voir les grammes et les kcal par aliment, modifiables : exactement ce que je voulais — capture : `captures/2026-12-07-0830-prendre-soin-de-soi-J1/repas-ia.png`
- La barre « Calories du jour : 110 kcal sur 1 800 kcal » dans Ma journée est très parlante — capture : `captures/2026-12-07-0830-prendre-soin-de-soi-J1/ma-journee.png`
- Le compteur « Encore 2 choses aujourd'hui » est le même sur Accueil et Ma journée — capture : `captures/2026-12-07-0830-prendre-soin-de-soi-J1/accueil.png`

## Pas compris
- « Qu'est-ce qui vous amène ? » : je viens pour maigrir et il n'y a que bien-être ou digestion. Du coup je me suis demandé si l'app était faite pour moi — capture : `captures/2026-12-07-0830-prendre-soin-de-soi-J1/objectifs.png`
- « Halcya les comparera à votre digestion » alors que je n'ai pas coché « Confort digestif » — capture : `captures/2026-12-07-0830-prendre-soin-de-soi-J1/trouve.png`
- Le repère de calories dit « pour garder votre poids ». Moi je veux en perdre : je dois deviner de combien baisser, de 50 en 50 (8 appuis pour aller à 1 800). Et « Calories du jour se coche quand vos repas atteignent 1 620 kcal » : on me félicite quand je mange assez ? Pour quelqu'un au régime, c'est à l'envers — capture : `captures/2026-12-07-0830-prendre-soin-de-soi-J1/repere-calories.png`
- Pour me peser, je n'ai trouvé que « Compléter mon profil » dans Nutrition. Rien dans Ma journée ni dans « Autre chose » (il y a « compter mes cigarettes » mais pas « me peser ») — capture : `captures/2026-12-07-0830-prendre-soin-de-soi-J1/nutrition-profil.png`
- Dans Tendances, je ne vois ni la dépense (pourtant « bien reçue ») ni les calories mangées, donc je ne peux pas comparer ce que je mange et ce que je brûle — capture : `captures/2026-12-07-0830-prendre-soin-de-soi-J1/tendances-poids.png`
- Objectifs : « 0 sur 7 jours notés » alors que j'avais déjà noté un repas ; je ne sais pas ce qui compte comme « jour noté » — capture : `captures/2026-12-07-0830-prendre-soin-de-soi-J1/objectifs-page.png`

## Constats → étapes POLISH au BACKLOG
- [ ] Onboarding « Qu'est-ce qui vous amène ? » : ajouter un objectif « Poids / prendre soin de soi » (ou au moins dire que le poids se suit depuis le profil) — la persona minceur ne s'y retrouve pas.
- [ ] Ma journée › « Autre chose » : ajouter « Me peser » (saisie rapide du poids du jour) ; aujourd'hui la pesée n'existe que dans Données › Nutrition › Profil.
- [ ] Feuille « Votre repère de calories » : proposer « garder / perdre doucement » (ex. −300 à −500 kcal) au lieu d'obliger à baisser de 50 en 50 ; revoir « se coche quand vos repas atteignent 90 % », contre-intuitif pour un objectif minceur (cocher « dans le repère » plutôt qu'« atteint »).
- [ ] Onboarding étape 3 (« Ce que Halcya a trouvé ») : ne pas écrire « les comparera à votre digestion » si « Confort digestif » n'est pas choisi.
- [ ] Tendances › « + » : proposer la dépense (reçue de Samsung Health) et les calories des repas comme séries, pour voir mangé vs dépensé à côté du poids.
- [ ] Objectifs : expliquer ce qu'est un « jour noté » (le bien-être seulement ?), car un repas noté laisse « 0 sur 7 ».
- [ ] Bienvenue : la 1re carte cite « une photo de selles » — à adoucir ou à n'afficher qu'avec l'objectif digestion ; surprenant pour une persona minceur dès le 1er écran.

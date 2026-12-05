# Simulation — Prendre soin de soi, maigrir — J45 — 2026-12-05 20:30

- **Persona** : n° 6 « Prendre soin de soi, maigrir » — veut perdre du poids : suivre son poids, ses repas, son activité, et rester motivée
- **Configuration** : n° 6 Android + Xiaomi (Redmi Note + Smart Band 9, poids 4 %) — reçues : pas, sommeil, dépense, séances via Mi Fitness ; absentes : cœur au repos, VFC (la carte Sources le dit clairement). Aucune pesée de balance avant aujourd'hui (« 1 pesée sur 3 ce mois-ci » après la mienne)
- **Moment** : jour 45 — accueil : sommeil 7 h 10 (d'habitude 7 h 38), 2 687 pas à 20 h 30 (d'habitude 6 386), bien-être 3/5 « d'après 4 lectures du visage » ; Nutrition : « 9 repas sur 6 jours », ≈ 516 kcal/j ; Agir vide après 45 jours

## Tâches
1. Comprendre en 30 s ce que l'app fait pour maigrir — ratée : l'accueil parle de Pilou, de bien-être et de visage ; ni poids, ni calories, ni objectif minceur à l'écran.
2. Me fixer un objectif « perdre du poids » — ratée : Objectifs ne propose que Bien-être et Confort digestif ; seul un « repère » calories existe, caché dans Réglages › Paramètres.
3. Noter mon poids du jour (78,4 kg) — réussie mais par un détour : rempli dans le formulaire « Proposer un repère » des Paramètres ; rien dans Ma journée › « Autre chose ».
4. Noter mon dîner (pâtes carbonara, salade, yaourt) — réussie : « Décrire » puis « Remplir avec l'IA », 231 kcal ajoutées à « Calories du jour ».
5. Voir mon poids et mes pas dans le temps — à moitié : Tendances › Pas en mois OK mais graphique très chargé ; Poids « dès 3 pesées » donc aucune courbe, et « Noter mon poids » mène à un formulaire de profil.
6. Savoir quoi faire ensuite — ratée : « Agir » dit « Rien en cours » après 45 jours et ne parle que de bien-être.

## Compris
- Noter un repas en le décrivant est simple et rapide, le total kcal s'affiche tout de suite et Pilou me félicite. — capture : `captures/2026-12-05-2030-prendre-soin-de-soi-J45/autre-chose-sans-poids.png`
- Mes pas et mon sommeil du bracelet sont bien sur l'accueil, avec « d'habitude » pour comparer. — capture : `captures/2026-12-05-2030-prendre-soin-de-soi-J45/accueil.png`
- Tendances me dit clairement qu'il faut 3 pesées avant de voir une courbe de poids. — capture : `captures/2026-12-05-2030-prendre-soin-de-soi-J45/tendances-poids.png`

## Pas compris
- « Moi je veux maigrir : où je mets mon objectif de poids ? » Objectifs n'a que Bien-être et Confort digestif, et l'accueil ne parle jamais de poids. — capture : `captures/2026-12-05-2030-prendre-soin-de-soi-J45/accueil.png`
- « 2 250 kcal, c'est pour maigrir ou pour rester pareille ? » Le repère calculé ne dit pas s'il vise une perte de poids. — capture : `captures/2026-12-05-2030-prendre-soin-de-soi-J45/repere-2250.png`
- « Je voulais noter ma pesée du matin, et Autre chose me propose… les cigarettes. » — capture : `captures/2026-12-05-2030-prendre-soin-de-soi-J45/autre-chose-sans-poids.png`
- « Encore 2 choses aujourd'hui » : toujours 2 avant et après mon repas, je ne sais pas lesquelles. — capture : `captures/2026-12-05-2030-prendre-soin-de-soi-J45/accueil.png`
- « 45 jours que j'utilise l'app et Agir n'a rien à me proposer ? » — capture : `captures/2026-12-05-2030-prendre-soin-de-soi-J45/agir-vide.png`
- Le graphique Pas + Bien-être en mois : deux axes, deux couleurs, des losanges, une zone verte… illisible au premier coup d'œil. — capture : `captures/2026-12-05-2030-prendre-soin-de-soi-J45/tendances-pas-mois.png`

## Constats → étapes POLISH au BACKLOG
- [ ] Objectifs / Paramètres › Vos objectifs : pas d'objectif « Poids » (poids cible, rythme). Ajouter un objectif Poids optionnel, qui ferait aussi apparaître le poids sur l'accueil et dans Objectifs.
- [ ] Ma journée › « Autre chose » : ajouter « Noter mon poids » (un champ kg + Enregistrer), au lieu de passer par le formulaire profil (sexe, année, taille…) de Paramètres ou de Nutrition.
- [ ] Tendances › Poids « Noter mon poids » : le lien ouvre l'onglet Nutrition sur « Votre profil » replié ; ouvrir directement un champ de pesée, et lister les pesées déjà faites.
- [ ] Paramètres › Calories du jour : le repère (2 250 kcal) ne dit pas si c'est un maintien ou une perte ; ajouter une ligne « pour garder votre poids » et, si objectif Poids, proposer un repère de perte modérée.
- [ ] Ma journée / Accueil : « Encore 2 choses aujourd'hui » ne change pas après un repas et ne dit pas quelles choses ; rendre la phrase tapable avec la liste (ex. « Noter votre bien-être »).
- [ ] Agir : écran vide après 45 jours et uniquement centré bien-être ; proposer au moins une piste liée aux données présentes (pas sous l'habitude, repas peu notés : « 9 repas sur 6 jours »).
- [ ] Tendances en vue Mois avec deux séries : trop chargé ; alléger (lisser les points, masquer la zone « attendu » quand 2 séries) ou proposer une série à la fois.

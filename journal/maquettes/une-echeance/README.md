# Proposition PROP-SIM-22 — une seule échéance par objectif

> **Proposition au propriétaire, rien n'est codé.** Les jalons du brief § 3.5 ne changent pas (bien-être : score au
> 7ᵉ jour noté, pistes au 14ᵉ ; digestion : score au 14ᵉ, pistes au 28ᵉ avec 5 jours de gêne) ; seule leur
> présentation change. Maquette statique sur données synthétiques : `maquette.html`
> (`?state=accueil|objectifs|digestion|calcul`, `?theme=dark`), captures par
> `node journal/maquettes/une-echeance/render.mjs`. Run « idées » du 30/11 20:30.

| 1. Accueil, 1ʳᵉ semaine | 2. Objectifs | 2. Sombre | 3. Confort digestif | 4. Comment c'est calculé |
|---|---|---|---|---|
| ![](1-accueil.jpg) | ![](2-objectifs.jpg) | ![](2-objectifs-sombre.jpg) | ![](3-digestion.jpg) | ![](4-calcul.jpg) |

## Le problème
Quatre personas en une semaine (« Ventre sans technique » J1 et « Ventre et données » J14 le 29/11, « Tout mesurer »
J1 et « Stressé et pressé » J14 le 30/11) se perdent dans les délais. Au jour 1 avec l'objectif « Confort digestif »,
l'app affiche à la fois (relevé dans le code le 30/11) :
- Accueil : « Jour 1 sur 7 avant vos premiers résultats » (`CompanionHome.jsx`) **et** sur l'île « Confort digestif :
  premier score dans 14 jours. » (`firstWeek.js`) ;
- Objectifs, visite guidée : « Bien-être : un score après 7 jours notés, des pistes après 14. Digestion : 14 et 28. »
  et « Son score après 14 jours notés, ses pistes après 28, dont 5 avec une gêne. » (`tour.js`) ;
- Confort digestif : « 1 sur 28 jours notés » puis « Premier score au 14e jour noté, pistes au 28e. »
  (`DigestBlock.jsx`) et « Il faut aussi 5 jours avec une gêne ou une douleur notée » (`Recommendations.jsx`).

Mots des personas : « trop de délais différents pour un débutant » ; « vos pistes dans 1 jour noté » contre
« premières analyses dans 14 jours ».

## Ce que la maquette propose
1. **Une phrase par objectif, toujours la prochaine étape seulement**, la même partout : « Premier score dans N jours
   notés », puis, une fois le score là, « Vos pistes dans N jours notés ». Une barre qui compte vers cette étape-là
   (et non vers 28).
2. **Accueil, première semaine** : la barre « Jour N sur 7 » reste seule ; l'étiquette « Confort digestif : premier
   score dans … » de l'île attend la fin de la première semaine pour paraître (un seul compte à rebours à la fois).
3. **Le détail derrière « Comment c'est calculé »** : une feuille qui liste les étapes de l'objectif (score, pistes et
   leur condition de 5 jours de gêne, essai), l'étape en cours marquée. La condition de gêne ne s'affiche hors de la
   feuille que si le 28ᵉ jour est atteint sans elle (« Encore 2 jours avec une gêne pour vos pistes »).
4. **Visite guidée** : une étape par objectif, une seule échéance chacune.

## Ce que ce n'est pas
- Aucun seuil changé, aucun calcul touché ; le test qui vérifie qu'aucun texte ne donne un autre délai
  (`firstResults.js`) reste et couvre les nouvelles phrases.
- Rien de caché sans maison : toutes les étapes restent dans « Comment c'est calculé ».

## Réponse attendue
« PROP-SIM-22 oui / non » (ou « oui sans le 2 »). Si oui : un run de code, test d'abord (une fonction
`nextMilestone(objectif, joursNotés, joursDeGêne)` lue par l'Accueil, Objectifs, Confort digestif et la visite).

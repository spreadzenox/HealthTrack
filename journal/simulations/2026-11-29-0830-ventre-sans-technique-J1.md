# Simulation — Ventre, sans technique — J1 — 2026-11-29 08:30

- **Persona** : n° 2 « Ventre, sans technique » — 52 ans, SII, mal au ventre souvent, peu à l'aise avec les applis, veut surtout savoir quoi éviter ; ne veut pas de la lecture du visage
- **Configuration** : n° 1 « Android seul » (téléphone Samsung, pas de montre, poids 33 %) — reçues : pas et sommeil estimé (absents dans ce navigateur, non relevé) / absentes : montre, cœur, lecture du visage
- **Moment** : jour 1, juste après l'installation — aucune donnée au départ ; j'ai noté une douleur à 08:35 et mon petit-déjeuner ; Sauvegarde annonce pourtant « 61 entrées »

## Tâches
1. Comprendre ce que fait l'app en 30 secondes — réussie (Bienvenue clair, choix « Confort digestif » à l'étape 1 sur 4, mais beaucoup d'écrans avant d'arriver à l'Accueil).
2. Noter mon mal de ventre de ce matin — réussie (bulle Digestion → « Noter un moment » → « Douleur », heure notée en un geste).
3. Noter mon petit-déjeuner sans photo — réussie (« Matin » ouvre l'appareil photo, puis bandeau « Décrire le repas » → texte → IA → Enregistrer).
4. Savoir quoi éviter pour mon ventre — ratée pour aujourd'hui (seulement le rappel « fructanes » sur le pain ; la vraie réponse arrive « au 28e jour noté » et l'exemple est plein de mots savants).
5. Voir ma douleur sur un graphique dans Données — ratée (la courbe parle de « lecture du visage », le « + » ne propose que « Pas », pas la digestion).
6. Trouver un papier pour mon médecin — réussie (Réglages › Sauvegarde › « Rapport PDF pour mon médecin »).

## Compris
- Noter une douleur est très simple : trois gros boutons Calme / Gêne / Douleur, « un geste suffit, l'heure est notée » — capture : `captures/2026-11-29-0830-ventre-sans-technique-J1/digestion-douleur.png`
- Après mon repas, l'app me dit que le pain blanc est « probablement riche en fructanes » et que certaines personnes le digèrent mal : c'est exactement ce que je cherche — capture : `captures/2026-11-29-0830-ventre-sans-technique-J1/repas-fructanes.png`
- Le rapport PDF pour le médecin est facile à trouver et bien expliqué (« deux pages… c'est vous qui l'envoyez ») — capture : `captures/2026-11-29-0830-ventre-sans-technique-J1/sauvegarde-61-entrees.png`

## Pas compris
- « Jour 1 sur 7 avant vos premiers résultats », et juste en dessous « Confort digestif : premier score dans 14 jours ». Puis dans Objectifs « 13 jours notés », « pistes au 28e jour », « il faut aussi 5 jours avec une gêne ». Alors c'est 7, 14 ou 28 jours ? — capture : `captures/2026-11-29-0830-ventre-sans-technique-J1/accueil-7-vs-14-jours.png`
- L'exemple « jour 28 » : « FODMAP », « GOS », « sorbitol », « −2,8 pt » avec des barres et des petits cercles barrés. Je ne sais pas lire ça, moi je veux juste une liste « évitez / ça va » — capture : `captures/2026-11-29-0830-ventre-sans-technique-J1/exemple-jour28-fodmap.png`
- L'explication des fructanes finit par « 0,14 à 1 g selon les mesures, repère 0,3 g. Repères de départ : Varney 2017… » : ça fait document de médecin, je décroche — capture : `captures/2026-11-29-0830-ventre-sans-technique-J1/repas-fructanes.png`
- Dans Données, le graphique dit « Aucune lecture du visage ce jour-là » alors que je n'en veux pas, et ma douleur de ce matin n'y apparaît pas ; le « + » ne propose que « Pas », et « Une valeur par jour, en Semaine » je ne comprends pas — capture : `captures/2026-11-29-0830-ventre-sans-technique-J1/tendances-visage.png`
- « 61 entrées et votre profil » dans Sauvegarde : je n'ai noté que deux choses, d'où viennent les 61 ? Et « JSON », « CSV », je ne sais pas ce que c'est — capture : `captures/2026-11-29-0830-ventre-sans-technique-J1/sauvegarde-61-entrees.png`
- Après « Commencer », un écran avec juste la mascotte et « Passer », sans texte : j'ai cru que ça avait planté (le texte apparaît une seconde après, et « Passer » disparaît) — capture : `captures/2026-11-29-0830-ventre-sans-technique-J1/ecran-vide-mascotte.png`
- Après avoir noté ma douleur, « Encore 5 choses aujourd'hui » et les 5 ronds restent vides : ma note ne compte pas ? — capture : `captures/2026-11-29-0830-ventre-sans-technique-J1/digestion-douleur.png`

## Constats → étapes POLISH au BACKLOG
- [ ] Accueil, carte « Jour 1 sur 7 avant vos premiers résultats » + ligne « Confort digestif : premier score dans 14 jours » + Objectifs « 13 jours / 28e jour / 5 jours avec gêne » : trop de délais différents pour un débutant ; afficher pour l'objectif digestif une seule échéance claire (« Vos premières pistes dans X jours notés ») et garder le détail derrière « Comment c'est calculé ».
- [ ] Objectifs › Confort digestif (et exemple jour 28) : la vue « Court terme » à barres d'erreur avec FODMAP/GOS/sorbitol/« pt » est illisible pour un public non technique ; ajouter en tête un résumé en mots simples (« À surveiller : blé, oignon, ail » / « Pas de lien vu : … ») et repousser le graphique en détail.
- [ ] Objectifs › Confort digestif au jour 1 : rien d'utile avant 14 à 28 jours ; proposer dès J1 un petit encart « En attendant : ce que vos repas notés contiennent souvent » (fructanes, lactose…) à partir des badges déjà calculés sur les repas.
- [ ] Carte « Probablement riche en fructanes » dépliée : retirer de la vue par défaut les grammes (« 0,14 à 1 g, repère 0,3 g ») et les références (Varney 2017…) ou les mettre derrière un lien « Sources ».
- [ ] Données › Tendances, vue Jour : quand l'objectif digestif est actif et la lecture du visage jamais activée, ne pas afficher « Aucune lecture du visage ce jour-là » par défaut ; proposer la digestion (Calme/Gêne/Douleur) comme courbe/points, et l'ajouter au menu « + » (qui ne propose que « Pas ») ; reformuler « Une valeur par jour, en Semaine ».
- [ ] Réglages › Sauvegarde : « 61 entrées » alors que l'utilisatrice a noté 2 choses ; préciser ce qui est compté (ex. « 2 saisies, 59 mesures du téléphone ») et remplacer « JSON »/« CSV » par « fichier de sauvegarde » / « fichier pour Excel ».
- [ ] Bienvenue, écran mascotte juste après « Commencer » : écran sans texte ~1 s avec un « Passer » qui disparaît ; afficher la question tout de suite ou un texte d'attente, et garder « Passer » stable.
- [ ] Ma journée, compteur « Encore 5 choses aujourd'hui » : une note « Douleur » dans la journée ne change rien au compteur ni aux 5 ronds ; donner un retour visible (ou dire clairement que c'est le bilan du soir qui compte).
- [ ] Ma journée, « Matin » sous Repas : ouvre directement l'appareil photo ; pour une personne qui ne veut pas de photo, proposer « Photo / Décrire » dès le toucher plutôt qu'après un échec (« Aucune photo prise »).
- [ ] Onboarding étape 4 « Ce que vous noterez chaque jour » : « Méditation » cochée d'office ; ne rien pré-cocher, ou proposer des habitudes liées à l'objectif digestif (café, repas léger le soir, stress).

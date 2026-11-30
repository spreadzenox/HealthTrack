# Simulation — Ventre, sans technique — J1 — 2026-11-30 20:30

- **Persona** : n° 2 « Ventre, sans technique » — homme de 56 ans, SII (ballonnements et douleurs après certains repas), envoyé par sa diététicienne, peu à l'aise avec les applis, lit vite, n'aime ni les écrans chargés ni les mots techniques ; il veut savoir quoi éviter.
- **Configuration** : n° 1 « Android seul » (Samsung Galaxy A35 sans montre, poids 33 %) — reçues : pas (et calories) via Samsung Health ; absentes : FC, VFC, poids, sommeil mesuré.
- **Moment** : jour 1, premier lancement — accueil fait (Pilou, objectifs Bien-être + Confort digestif, « pas de montre », aucune habitude cochée). Données vues : courbe des pas sur tout novembre dans Données › Mois ; le reste vide jusqu'à mes saisies du soir (1 repas, bilan digestion « Gêne », un moment « Douleur », bien-être 2/5).

## Tâches
1. Comprendre ce que fait l'app en 30 secondes — réussie (l'écran de bienvenue dit « repas, sommeil, appareils, ressenti au même endroit », données sur le téléphone ; clair, un peu long).
2. Noter mon dîner — réussie (bulle Repas → « Aucune photo prise » → « Décrire le repas », phrase tapée, l'IA a sorti 4 aliments, enregistré).
3. Noter mon ventre ce soir — réussie mais floue (Gêne / Douleur en un geste ; pas moyen de dire « ballonnements », et une fenêtre poids/taille s'ouvre derrière).
4. Savoir quels aliments éviter — ratée au J1 (Objectifs : « premier score dans 13 jours notés », « pistes au 28e jour » ; l'exemple au jour 28 montre ce que je veux mais en jargon).
5. Voir mes pas du téléphone — réussie (Données › Mois › Pas : la courbe du mois est là).
6. Trouver un rapport pour ma diététicienne — abandonnée (lien « rapport médecin » vu sur l'écran Agir pendant la visite, disparu quand j'ai passé la visite ; pas retrouvé ensuite).

## Compris
- La saisie d'un repas par une phrase : les aliments reviennent avec des grammes et des boutons – / +, c'est simple — capture : `captures/2026-11-30-2030-ventre-sans-technique-J1/repas-fodmap-jargon.png`
- Le bandeau « Parfois mal digérés : lentilles cuites, pain blanc, pomme » sous le repas : exactement ce que je cherche, je comprends tout de suite — capture : `captures/2026-11-30-2030-ventre-sans-technique-J1/repas-fodmap-jargon.png`
- Ma digestion en trois boutons Calme / Gêne / Douleur, « Un geste suffit » — capture : `captures/2026-11-30-2030-ventre-sans-technique-J1/digestion-double-fenetre.png`
- « Plus rien à faire, bravo ! » sur Ma journée : je sais que j'ai fini pour ce soir.
- L'exemple au jour 28 me fait comprendre qu'un jour l'app me dira « le blé, l'oignon, l'ail vous font du tort » — capture : `captures/2026-11-30-2030-ventre-sans-technique-J1/exemple-j28-pistes.png`

## Pas compris
- « Riche en fructanes », « GOS », « sorbitol », « fructose en excès », puis des grammes et des noms de chercheurs (« Varney 2017, Ferjančič 2024… ») : je ne suis pas chimiste, je veux juste savoir si je dois en manger moins — capture : `captures/2026-11-30-2030-ventre-sans-technique-J1/repas-fodmap-jargon.png`
- Combien de temps je dois attendre ? L'accueil dit « Jour 1 sur 7 avant vos premiers résultats » et « premier score dans 14 jours » (puis 13 après ma saisie) — capture : `captures/2026-11-30-2030-ventre-sans-technique-J1/accueil-attentes.png`
- … Ma journée dit « Encore 27 jours notés », « 1 sur 28 jours », « premier score au 14e jour, pistes au 28e » — capture : `captures/2026-11-30-2030-ventre-sans-technique-J1/ma-journee-28-jours.png`
- … et Objectifs dit « 6 jours », « 13 jours notés », « 1 sur 14 », plus « il faut 5 jours avec une gêne ». Quatre chiffres différents, je ne sais plus lequel croire — capture : `captures/2026-11-30-2030-ventre-sans-technique-J1/objectifs-compteurs.png`
- En touchant « Digestion » sur l'accueil, une grande fenêtre « Votre repère du jour » (sexe, année, taille, poids, niveau d'activité) s'est ouverte derrière la petite fenêtre digestion. « Repère » de quoi ? On comprend seulement en bas que c'est les calories — capture : `captures/2026-11-30-2030-ventre-sans-technique-J1/digestion-double-fenetre.png`
- L'exemple au jour 28 : « pt », « Court terme », « FODMAP », des barres avec des petits ronds hachurés : je ne sais pas lire ce graphique — capture : `captures/2026-11-30-2030-ventre-sans-technique-J1/exemple-j28-pistes.png`
- Les bulles de l'îlot changent de place : j'ai touché « Digestion » où elle était, elle avait bougé, il ne s'est rien passé.
- « Humeur de Pilou : Près de vous » avec une barre colorée : à quoi ça me sert pour mon ventre ?
- J'ai touché « Repas » et l'app m'a dit « Aucune photo prise » alors que je voulais juste écrire.
- Pendant la visite, après « Exemple au jour 28 », « Suivant » m'emmène sur « Agir » avec un bouton « Exemple au jour 14 » : on recule ?
- « Health Connect n'est pas sur ce téléphone », « variabilité cardiaque », « statistiquement liés » : mots que je ne comprends pas dès l'accueil.

## Constats → étapes POLISH au BACKLOG
- [ ] Repas › bandeau « Parfois mal digérés » déplié : remplacer « fructanes / GOS / sorbitol / fructose en excès » par des mots simples (« blé, oignon, ail », « légumes secs », « fruits à noyau »…) en titre, et cacher grammes et références (Varney, Ferjančič…) derrière un « Sources » replié.
- [ ] Délais d'attente : un seul chiffre cohérent partout (Accueil « Jour 1 sur 7 » / « 14 jours », Ma journée « 27 jours » / « 1 sur 28 », Objectifs « 13 jours notés » / « 1 sur 14 ») ; pour l'objectif digestif, une seule phrase du type « Vos premières pistes ventre : dans 27 jours notés ».
- [ ] Bulle Digestion (Accueil) : ne pas ouvrir la fenêtre « Votre repère du jour » (calories) derrière la fenêtre digestion ; la proposer à part, et la titrer « Calories du jour » plutôt que « repère ».
- [ ] Fenêtre digestion : proposer des mots courants en option (ballonnements, crampes, transit) après Gêne/Douleur, pour un SII c'est la première chose à dire.
- [ ] Exemple jour 28 « Ce qui va avec votre confort digestif » : en tête, une phrase simple (« À limiter pour vous : blé, oignon, ail ») avant le graphique en « pt » ; retirer « FODMAP » des libellés ou l'expliquer en une ligne.
- [ ] Bulles de l'îlot : garder une position fixe, ou agrandir la zone de toucher, pour qu'un toucher sur la bulle vue ne tombe pas dans le vide.
- [ ] Rapport pour médecin/diététicienne : lien visible hors visite (Objectifs ou Données), et mentionner « diététicienne » ; aujourd'hui seulement aperçu sur l'écran Agir pendant la visite.
- [ ] Visite guidée : après « Exemple au jour 28 », ne pas enchaîner sur « Exemple au jour 14 » (Agir) ; garder un ordre chronologique.
- [ ] Bulle Repas sans appareil photo : proposer d'emblée « Photographier / Décrire » au lieu du message « Aucune photo prise ».

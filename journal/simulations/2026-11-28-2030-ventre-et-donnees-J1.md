# Simulation — Ventre et données — J1 — 2026-11-28 20:30

- **Persona** : n° 1 « Ventre et données » — 31 ans, ingénieure, SII, ballonnements fréquents, veut comprendre ce qui les déclenche, avec des chiffres.
- **Configuration** : n° 3 « iPhone + Apple Watch » (Apple Watch Series 10, poids 11 %) — données reçues : sommeil, pas, VFC, FC au repos (visibles dans Données) ; absentes à l'écran : phases du sommeil, oxygène (pas proposés dans le choix des courbes) ; lecture du visage absente (normal en web).
- **Moment** : jour 1 — accueil fait moi-même (nom « Pilou », objectif Confort digestif, « Oui » à la montre) ; ensuite une semaine de VFC (41–54 ms) et de sommeil (6 h 30–8 h) déjà là, 297 entrées dans la sauvegarde.

## Tâches
1. Faire l'accueil et comprendre en 30 s ce que fait l'app — réussie (4 étapes claires, données sur le téléphone, Gold offert ; mais une page de mascotte vide au début et « Health Connect » sur un iPhone).
2. Noter « pâtes à l'ail et oignon, pain » et ma digestion — réussie (description → IA → 3 aliments + alerte fructanes ; digestion « Gêne » en un geste), mais l'ail n'est pas dans les aliments reconnus et il n'y a pas de « ballonnements ».
3. Savoir quand et sur combien de données l'app trouvera ce qui joue sur mon ventre — réussie à moitié : la carte de Ma journée le dit (14e jour noté → score, 28e → pistes), mais l'Accueil dit « Jour 1 sur 7 avant vos premiers résultats ».
4. Voir mes données de montre (sommeil, VFC) — réussie (Données › + › VFC et Sommeil superposés, détail au toucher) ; phases du sommeil et oxygène introuvables.
5. Savoir comment exporter mes données brutes — réussie (Réglages › Sauvegarde : JSON et CSV « une ligne par saisie »).
6. Voir ce que coûte l'app — abandonnée : « Gold offert jusqu'au 18 déc. 2026 », mais aucun prix nulle part pour après.

## Compris
- La carte « Encore 27 jours notés avant vos pistes digestives » : barre de progression, « pas forcément d'affilée », « premier score au 14e jour noté, pistes au 28e ». Enfin un chiffre clair sur la quantité de données. — capture : `captures/2026-11-28-2030-ventre-et-donnees-J1/pistes-28-jours.png`
- Le repas décrit revient avec grammes, kcal et un encart « Riche en fructanes / fructose en excès » avec seuils (repère 0,3 g) et sources (Varney 2017, Ciqual) : exactement ce que j'attends en tant qu'ingénieure. — capture : `captures/2026-11-28-2030-ventre-et-donnees-J1/repas-sans-ail.png`
- Le graphique Semaine VFC + Sommeil sur deux axes, avec le détail d'un jour au toucher (54 ms, 7 h 59). — capture : `captures/2026-11-28-2030-ventre-et-donnees-J1/vfc-sommeil.png`
- Export : JSON pour la sauvegarde, CSV « une ligne par saisie » pour un tableur ; c'est dit simplement.

## Pas compris
- « Jour 1 sur 7 avant vos premiers résultats » puis, juste dessous, « Confort digestif : premier score dans 14 jours », et dans Ma journée « 28 jours avant vos pistes ». 7, 14 ou 28 ? Les « résultats » de J7, c'est quoi par rapport à mon ventre ? — capture : `captures/2026-11-28-2030-ventre-et-donnees-J1/accueil-7-ou-14-jours.png`
- J'ai écrit « pâtes à l'ail » : le nom du repas garde « l'ail » mais l'ail n'est pas dans les aliments. Or l'ail, c'est justement un des trucs que je soupçonne ; s'il n'est pas compté, l'analyse de mes déclencheurs sera fausse. — capture : `captures/2026-11-28-2030-ventre-et-donnees-J1/repas-sans-ail.png`
- J'ai un iPhone et l'accueil me parle de « Health Connect n'est pas sur ce téléphone » ; plus loin la Sauvegarde parle bien de « Fichiers › Sur mon iPhone ». Du coup, ma montre est branchée ou pas ? — capture : `captures/2026-11-28-2030-ventre-et-donnees-J1/montre-health-connect.png`
- Digestion : seulement Calme / Gêne / Douleur. Je viens pour les ballonnements, je ne sais pas si « Gêne » veut dire ballonnée, ni comment préciser (gaz, transit…).
- Prix : « Gold offert jusqu'au 18 déc. 2026 », et après ? Ni dans l'accueil ni dans Paramètres › Abonnement il n'y a de montant ni ce qui reste gratuit. — capture : `captures/2026-11-28-2030-ventre-et-donnees-J1/abonnement.png`
- Paramètres parle du bouton « Analyser », mais dans le repas le bouton s'appelle « Remplir avec l'IA ».
- « Méditation » était déjà cochée à la dernière étape de l'accueil alors que je ne l'ai pas choisie.
- Après « Commencer », un écran avec juste la mascotte et « Passer », sans texte : j'ai cru que l'app avait planté.

## Constats → étapes POLISH au BACKLOG
- [ ] Accueil, carte « Jour 1 sur 7 avant vos premiers résultats » : aligner avec « premier score au 14e jour, pistes au 28e » (même vocabulaire et mêmes chiffres partout, ou dire ce qu'on obtient précisément à J7).
- [ ] Analyse IA d'un repas décrit : « pâtes à l'ail et oignon » ne crée pas d'ingrédient « ail » ; garantir que chaque aliment cité (surtout les FODMAP : ail, oignon, blé…) apparaît dans la liste.
- [ ] Onboarding étape 2 « Avez-vous une montre » sur iPhone : remplacer « Health Connect » par « Santé (Apple) », comme le fait déjà la page Sauvegarde.
- [ ] Feuille « Ma digestion » : ajouter des précisions facultatives après Gêne/Douleur (ballonnements, gaz, transit) ou au moins dire ce que « Gêne » recouvre.
- [ ] Paramètres › Abonnement et écran « Gold est offert » : afficher le prix prévu après le test et ce qui reste gratuit sans Gold.
- [ ] Données › choix des courbes : proposer phases du sommeil et oxygène quand la montre les envoie (absents de la liste Sommeil / Pas / VFC / Cœur au repos).
- [ ] Paramètres › Analyse des repas : le texte cite « Analyser », le bouton s'appelle « Remplir avec l'IA » ; unifier.
- [ ] Onboarding étape 4 : ne pas pré-cocher « Méditation ».
- [ ] Onboarding après « Commencer » : l'écran mascotte seule sans texte pendant le chargement ; ajouter une phrase ou passer directement à « Comment voulez-vous l'appeler ? ».

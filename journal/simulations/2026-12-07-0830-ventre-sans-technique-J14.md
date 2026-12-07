# Simulation — Ventre, sans technique — J14 — 2026-12-07 08:30

- **Persona** : n° 2 « Ventre, sans technique » — SII, peu à l’aise avec les applis, veut surtout savoir quoi éviter pour son ventre.
- **Configuration** : n° 1 Android seul, Samsung (téléphone Samsung, Samsung Health, pas de montre, poids — %) — reçu : pas, dépense (Samsung Health), météo/air automatique ; absent : sommeil, montre, poids.
- **Moment** : jour 14 — 13 jours de digestion notés avant ce matin (14 après ma note), 19 repas sur 14 jours, bien-être 3,0/5 et confort digestif 3,4/5 sur 7 jours, 163 pas ce matin (habitude 6 327), dernière note « Douleur » hier.

## Tâches
1. Savoir quoi éviter pour mon ventre — ratée : Agir et « Votre confort digestif » disent d’attendre le 28e jour noté (encore 14 jours) ; Nutrition « À limiter » ne parle que du sodium.
2. Noter ma digestion ce matin — réussie : Ma journée › Noter maintenant › « Gêne », un tap, très simple.
3. Noter mon petit-déjeuner en l’écrivant — réussie : Décrire › Remplir avec l’IA › Enregistrer ; l’app signale « Riche en fructose en excès : croissant », mais une fenêtre calories surgit juste après.
4. Comprendre mes courbes (Données › Tendances) — à moitié : j’ai vu mes notes, mais pas pourquoi l’app « estime » une autre valeur que celle que j’ai donnée.
5. Préparer un papier pour mon gastro — réussie à moitié : PDF créé (« téléchargé »), mais je ne sais pas où il est ni comment l’envoyer.
6. Noter mon bien-être et voir ce qui joue dessus — réussie pour la note (4/5, Pilou passe à « Content ») ; « Sommeil » m’envoie vers Sources sans me dire quoi faire.

## Compris
- Noter la digestion : trois gros boutons Calme / Gêne / Douleur, et le rappel « Dernière note : Douleur, hier à 11:19 ». Parfait pour moi — capture : `captures/2026-12-07-0830-ventre-sans-technique-J14/digestion-notee-encore-3.png`
- L’alerte sur le croissant, avec une phrase simple (« Bien plus que ce qui gêne certaines personnes », « votre confort digestif dira ce qu’il en est pour vous ») : c’est exactement ce que je cherche, même si la ligne « Varney 2017 / Ciqual » me passe au-dessus — capture : `captures/2026-12-07-0830-ventre-sans-technique-J14/repas-fructose.png`
- Le rapport médecin : 2 / 4 / 12 semaines, un bouton, ça se crée — capture : `captures/2026-12-07-0830-ventre-sans-technique-J14/rapport-pdf-telecharge.png`
- La bulle « Ce soir » explique bien : bilan à partir de 18 h, gêne ou douleur à tout moment.

## Pas compris
- « J’ai noté ma digestion, Pilou me dit merci… mais c’est toujours "Encore 3 choses aujourd’hui" avec trois ronds vides. Ça a compté ou pas ? » (seul le repas a fait baisser le compteur) — capture : `captures/2026-12-07-0830-ventre-sans-technique-J14/digestion-notee-encore-3.png`
- « Je viens d’enregistrer mon café, et hop, on me demande mon sexe, ma taille, mon poids pour les calories. Je n’ai rien demandé. » Et après avoir touché « Ne pas compter les calories », Ma journée affiche encore « 423 kcal » dans « Vos apports jusqu’ici » — capture : `captures/2026-12-07-0830-ventre-sans-technique-J14/popup-calories.png`
- « Dimanche j’ai mis Douleur, c’est 1. Pourquoi l’app écrit "estimation du jour 2,4" ? Elle ne me croit pas ? » Le graphique avec bandes colorées, losanges, points et pointillés « attendu » est trop chargé pour moi — capture : `captures/2026-12-07-0830-ventre-sans-technique-J14/tendances-note-vs-estimation.png`
- « Halcya-rapport-2026-12-07.pdf téléchargé » : téléchargé où ? Comment je l’envoie à mon médecin ? — capture : `captures/2026-12-07-0830-ventre-sans-technique-J14/rapport-pdf-telecharge.png`
- « Pour le bien-être on compte jusqu’à 35 jours, pour le ventre jusqu’à 28 : je ne sais plus quand j’aurai des réponses. » Et « Sommeil : il faut vos nuits » m’amène sur une page Sources où rien ne parle de sommeil ni de comment l’ajouter sans montre — capture : `captures/2026-12-07-0830-ventre-sans-technique-J14/bien-etre-sommeil.png`
- Nutrition : une longue liste (Oméga-3, B12, Folates B9, µg/j…) ; « À limiter » ne cite que le sodium, rien pour le ventre.
- Le lien « Où en sont vos analyses » depuis Agir ouvre une page dont le retour dit « ← Objectifs » au lieu de me ramener à Agir.

## Constats → étapes POLISH au BACKLOG
- [ ] Ma journée / Accueil : une note de digestion en journée (Gêne/Douleur) ne fait pas avancer « Encore N choses » ; afficher au moins « Gêne notée — le bilan du soir compte pour Pilou » dans le bandeau de Pilou pour lever le doute.
- [ ] Après enregistrement d’un repas : ne pas ouvrir d’office la fenêtre « Votre repère de calories » (à J14, sans demande) ; la proposer discrètement via « Choisir mon repère ». Et quand l’utilisateur a choisi « Ne pas compter les calories », masquer les kcal dans « Vos apports jusqu’ici ».
- [ ] Données › Tendances, détail d’un jour : quand l’utilisateur a donné une note, ne pas mettre en avant une « estimation du jour » différente (ou dire en une phrase pourquoi elle existe) ; proposer une vue simple « mes notes seulement » par défaut.
- [ ] Rapport PDF : après « Créer le PDF », proposer un bouton « Envoyer / Partager » (feuille de partage Android) et dire où le fichier est rangé (« dans Téléchargements »).
- [ ] Votre bien-être › Sommeil « Pas assez de données » : le lien mène à Sources sans mention du sommeil ; expliquer « sans montre, ajoutez vos nuits ainsi… » ou proposer une saisie manuelle de l’heure du coucher/lever.
- [ ] Nutrition « À limiter » : pour une personne qui suit son ventre, faire remonter les signaux digestifs déjà calculés au repas (fructose en excès, etc.) en phrases simples, plutôt que le seul sodium.
- [ ] Harmoniser les seuils affichés (28 jours notés pour le ventre, 35 jours pour le bien-être moyen terme) ou les expliquer d’une seule phrase ; corriger le lien retour « ← Objectifs » quand on vient d’Agir.

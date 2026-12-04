# Simulation — Ventre et données — J14 — 2026-11-08 03:40

- **Persona** : n° 1 « Ventre et données » — SII, mal au ventre souvent, veut comprendre avec des chiffres.
- **Configuration** : n° 11 (iPhone + Apple Watch + Withings balance Body et tensiomètre BPM, tout via Santé, poids 2 %) — reçus : sommeil, pas, variabilité cardiaque, cœur au repos, poids, masse grasse, météo ; absents : tension artérielle (nulle part), Apple Watch comme source nommée.
- **Moment** : jour 14 — 13 jours de digestion notés (14 après ce soir), 4 lectures du visage aujourd'hui, sommeil 6 h 30 (habitude 7 h 40), VFC 46 ms, 3 857 pas, poids 77,2 kg prérempli.

## Tâches
1. Comprendre en 30 s ce que l'app fait pour mon ventre — réussie à moitié : accueil clair (Pilou, Repas/Digestion/Bien-être), mais « Agir » dit « Pas encore de piste » sans dire combien de jours il reste avant de l'ouvrir.
2. Noter ma digestion du jour + une crise de douleur — réussie : bilan « Gêne » en un toucher, puis « Noter un moment précis » → « Douleur, à 20:33 » ; pas de choix de l'heure ni du type (ballonnement, transit).
3. Noter mon dîner — réussie : « Décrire » → IA → 5 aliments avec grammes → enregistré (≈ 271 kcal).
4. Savoir ce qui joue sur mon ventre — ratée (attendu à J14) : « Vos pistes dans 14 jours notés » ; explication « Comment c'est calculé » courte et claire.
5. Voir mes chiffres (Tendances, sommeil, montre, balance) — réussie avec doutes : courbes Bien-être + Confort digestif + Sommeil superposées, détail du jour lisible ; tension artérielle introuvable.
6. Exporter pour moi et mon gastro — réussie : CSV « une ligne par saisie » et PDF 2 / 4 / 12 semaines créé.

## Compris
- La page Agir me dit honnêtement qu'il faut noter encore avant d'avoir des pistes, et pointe vers le rapport médecin — capture : `captures/2026-12-04-2030-ventre-et-donnees-J14/agir-15-jours.png`
- Le détail d'un jour dans Tendances donne les vrais chiffres (2,8 /5, 1,0 /5, 6 h 30) — capture : `captures/2026-12-04-2030-ventre-et-donnees-J14/tendances-detail-jour.png`
- Sauvegarde : CSV pour mon tableur + PDF pour le médecin, exactement ce que je voulais ; le nom du fichier et son emplacement sont affichés.
- Noter Calme / Gêne / Douleur est rapide, et la distinction bilan du jour / moment précis est bien expliquée sous les boutons.

## Pas compris
- « Premier score dans 1 jour noté » sur la page Confort digestif, alors que l'onglet Objectifs m'affiche déjà « 3,2 / 5, moyenne de vos 7 derniers jours » et que Tendances trace la courbe depuis le 28/11. J'ai un score ou pas ? — captures : `captures/2026-12-04-2030-ventre-et-donnees-J14/confort-premier-score.png`, `captures/2026-12-04-2030-ventre-et-donnees-J14/objectifs-3-2.png`
- Mon bien-être vaut 2,9 sur l'accueil, 2,8 dans le détail du jour de Tendances, 3,0 dans Objectifs. Trois chiffres pour « le même » bien-être, sans dire lequel est quoi — capture : `captures/2026-12-04-2030-ventre-et-donnees-J14/tendances-detail-jour.png`
- J'ai mis « Gêne » comme bilan du jour, et le graphique me met « 1,0 noté douleur » avec « estimation du jour 2,1 ». Mon bilan est écrasé par la dernière crise ? Et laquelle des deux valeurs compte pour les pistes ? — capture : `captures/2026-12-04-2030-ventre-et-donnees-J14/tendances-detail-jour.png`
- Sources ne montre que « Withings » et lui attribue sommeil, pas, séances, variabilité… alors que l'accueil dit « D'après votre montre ». Où est mon Apple Watch ? Et ma tension (tensiomètre BPM) n'apparaît nulle part, ni dans Sources ni dans les métriques de Tendances — capture : `captures/2026-12-04-2030-ventre-et-donnees-J14/sources-withings-seul.png`
- En touchant l'onglet « Ma journée », une fenêtre « Votre repère de calories » (sexe, âge, taille…) s'est ouverte toute seule ; je n'avais rien demandé — capture : `captures/2026-12-04-2030-ventre-et-donnees-J14/repere-calories-surprise.png`
- Dans Tendances, Poids, Variabilité cardiaque et Cœur au repos ont presque la même pastille rose-rouge : impossible de les distinguer une fois tracés ensemble.

## Constats → étapes POLISH au BACKLOG
- [ ] Confort digestif (/recommendations/ventre) : quand Objectifs affiche déjà une moyenne 7 j, ne plus dire « Premier score dans 1 jour noté » ; aligner les deux écrans sur une seule règle de déblocage.
- [ ] Bien-être : un seul chiffre « du jour » entre Accueil (2,9), détail Tendances (2,8) ; et étiqueter clairement « moyenne 7 jours » le 3,0 d'Objectifs.
- [ ] Détail du jour Tendances : afficher le bilan du jour (« Gêne ») à côté des moments notés au lieu de « noté douleur » seul, et dire quelle valeur sert aux pistes (1,0 ou 2,1).
- [ ] Sources : séparer les appareils qui passent par Santé (Apple Watch vs Withings) au lieu de tout attribuer à Withings ; harmoniser avec « D'après votre montre » de l'accueil.
- [ ] Tension artérielle (tensiomètre Withings BPM) : l'afficher dans Sources et comme métrique de Tendances, ou dire explicitement qu'elle n'est pas lue.
- [ ] Ma journée : ne pas ouvrir le sheet « Votre repère de calories » sans action de l'utilisateur à l'arrivée sur l'onglet.
- [ ] Tendances, puces de métriques : couleurs distinctes pour Poids / Variabilité cardiaque / Cœur au repos.
- [ ] Moment précis de digestion : permettre de corriger l'heure (« il y a 2 h ») et, en option, le type de symptôme (ballonnement, transit).
- [ ] Accueil, carte « Agir » : remplacer « Pas encore de piste à essayer » par le compte à rebours (« pistes après 14 jours notés de plus »).
- [ ] Réglages › Sauvegarde : le header n'est pas fixe, l'engrenage disparaît au défilement — rendre la barre du haut collante ou ajouter un retour.

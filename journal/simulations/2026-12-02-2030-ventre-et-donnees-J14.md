# Simulation — Ventre et données — J14 — 2026-12-02 20:30

- **Persona** : n° 1 « Ventre et données » — SII, mal au ventre souvent, veut comprendre avec des chiffres.
- **Configuration** : n° 1 « Android seul » (téléphone Samsung, Xiaomi, Honor ou Pixel, poids 33 %) — reçues : repas, digestion, bien-être notés à la main (l'écran affiche aussi des pas « d'après votre téléphone » et des lectures du visage issues des données de démonstration) ; absentes : montre (fréquence cardiaque, VFC, oxygène).
- **Moment** : jour 14 — 14 jours de digestion notés (« 14 sur 28 jours »), 11 repas sur les 7 derniers jours, confort digestif moyen 3,2/5 « un peu en baisse », bien-être 3,0/5 « plutôt stable », journal à partir du 18/11 environ.

## Tâches
1. Noter ma digestion de ce soir (bilan « Gêne » + crise « Douleur » à l'instant) — réussie (bulle Digestion de l'accueil, puis la feuille « Ma digestion » ; 2 touchers) mais impossible de dire *quoi* (ballonnements, crampes, transit).
2. Noter mon dîner en le décrivant (« pâtes carbonara avec oignons et un yaourt ») — réussie (Décrire → Remplir avec l'IA → Enregistrer) ; l'alerte fructanes/lactose avec les grammes, c'est exactement ce que je cherche.
3. Savoir ce qui joue sur mon ventre — ratée pour l'instant (« Ce qui va avec votre confort digestif » → « 14 sur 28 jours notés », aucune piste avant 28 jours).
4. Lire mes deux semaines dans Tendances (bien-être + confort digestif, semaine puis mois) — réussie à moitié : la courbe s'ajoute par « + », mais le chiffre du jour ne colle pas à mon bilan et la vue Mois est aux deux tiers vide.
5. Exporter mes données pour les regarder moi-même / pour le médecin — réussie (Réglages → Sauvegarde : CSV, JSON, rapport PDF 2/4/12 semaines).

## Compris
- Noter la digestion en un toucher (Calme / Gêne / Douleur), séparer « bilan de la journée » et « à l'instant » — capture : `captures/2026-12-02-2030-ventre-et-donnees-J14/digestion-instant.png`
- Le repas décrit est découpé en aliments avec des grammes, et l'encadré dit pourquoi l'oignon et les pâtes peuvent me gêner (fructanes 2,3 à 6,6 g, repère 0,3 g ; lactose 3,2 g, repère 1 g), avec les sources — capture : `captures/2026-12-02-2030-ventre-et-donnees-J14/repas-fodmap.png`
- Le détail d'un jour dans Tendances liste toutes mes saisies (repas, digestion, bilan) avec l'heure — capture : `captures/2026-12-02-2030-ventre-et-donnees-J14/tendances-detail-jour.png`
- La règle « 14 sur 28 jours notés, pas forcément d'affilée » est claire et la barre montre où j'en suis — capture : `captures/2026-12-02-2030-ventre-et-donnees-J14/confort-digestif-14-sur-28.png`
- L'export CSV « une ligne par saisie » et le rapport PDF pour le médecin : je sais où sont mes données.

## Pas compris
- « J'ai mis Gêne pour la journée, puis Douleur pour une crise à 20 h 33 : pourquoi ma journée est notée 1,0/5 "noté douleur" ? Ce n'est pas mon bilan. » Et le point plein (estimation) est vers 2, le losange à 1, le détail dit 1,0 : trois chiffres pour le même jour — capture : `captures/2026-12-02-2030-ventre-et-donnees-J14/tendances-detail-jour.png`
- « Pour mon ventre il faut attendre 28 jours, mais le même écran me sort déjà "moins de repas riches en sorbitol : +0,60 pt"… sur mon bien-être, pas sur ma digestion. Le sorbitol, c'est pourtant une histoire de ventre. » — capture : `captures/2026-12-02-2030-ventre-et-donnees-J14/tendances-detail-jour.png`
- « Je viens de noter une douleur et Pilou est "ravi", la jauge monte. » Ça sonne faux un soir de crise — capture : `captures/2026-12-02-2030-ventre-et-donnees-J14/accueil-pilou-ravi.png`
- « Le lien de l'accueil "Ce qui va avec votre confort digestif" promet des réponses et ouvre une page qui dit qu'il n'y en a pas encore ; et le retour s'appelle "← Objectifs" alors que je venais de l'accueil. » — capture : `captures/2026-12-02-2030-ventre-et-donnees-J14/confort-digestif-14-sur-28.png`
- « Moyenne des 7 derniers jours : 3,2 » alors que mes notes de la semaine (5, 3, 3, 3, 5, 1, 1) font 3,0 : je ne sais pas ce qui est moyenné (notes ou estimations).
- « En vue Mois, mes deux semaines sont tassées à droite, les deux tiers du graphique sont vides (03/11–17/11). » — capture : `captures/2026-12-02-2030-ventre-et-donnees-J14/tendances-mois.png`
- Nutrition : vitamines, minéraux… mais rien sur ce qui m'intéresse, mes FODMAP de la semaine (fructanes, lactose, polyols par jour). La liste des repas ne montre pas non plus la digestion du lendemain à côté.
- Après « Enregistrer ce repas », un écran presque blanc avec « Repas enregistré » et « Terminé » : pas de rappel de l'alerte FODMAP ni de « notez votre digestion dans 2-3 h ».
- « Objectifs » ne contient pas d'objectif, seulement mes deux scores.

## Constats → étapes POLISH au BACKLOG
- [ ] Tendances / détail du jour et Objectifs : le confort digestif du jour prend la dernière note « à l'instant » (Douleur = 1,0) au lieu du « bilan de la journée » (Gêne) ; utiliser le bilan quand il existe et afficher les notes ponctuelles à part (« bilan Gêne · 1 crise à 20 h 33 »).
- [ ] Feuille « Ma digestion » (à l'instant) : après Gêne/Douleur, proposer en option le type de symptôme (ballonnements, crampes, gaz, transit) — un toucher, facultatif.
- [ ] Détail du jour, « Ce qui a pu jouer ce jour-là » : un facteur digestif (sorbitol) affiché sur le bien-être alors que la page Confort digestif dit « pas avant 28 jours » ; aligner les seuils ou dire « sur votre bien-être, pas encore sur votre ventre (14/28) ».
- [ ] Accueil, humeur de Pilou : ne pas passer à « ravi » juste après une note « Douleur » ; formuler « Pilou est content que vous l'ayez noté » ou garder l'humeur neutre.
- [ ] Accueil, lien « Ce qui va avec votre confort digestif » : tant que < 28 jours, libeller « Vos pistes : 14/28 jours » ; et sur la page, le retour « ← Objectifs » doit revenir à l'écran d'origine.
- [ ] Objectifs, « Moyenne de vos 7 derniers jours » : préciser si c'est la moyenne des notes ou des estimations (3,2 affiché vs 3,0 des notes).
- [ ] Tendances, vue Mois : commencer l'axe au premier jour noté quand l'historique fait moins d'un mois.
- [ ] Nutrition : ajouter une carte « FODMAP de la semaine » (fructanes, lactose, fructose, polyols par jour vs repères) pour les personnes qui suivent leur ventre.
- [ ] Écran « Repas enregistré » : remplir le vide avec le résumé (kcal, alerte FODMAP) et une invitation « noter votre digestion plus tard ».

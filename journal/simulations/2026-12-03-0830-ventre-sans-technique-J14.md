# Simulation — Ventre, sans technique — J14 — 2026-12-03 08:30

- **Persona** : n° 2 « Ventre, sans technique » — Claire, 44 ans, secrétaire médicale, SII, mal au ventre plusieurs fois par semaine, peu à l'aise avec les applis ; veut savoir QUOI ÉVITER de manger.
- **Configuration** : n° 4 « Samsung + Galaxy Watch » (téléphone Samsung, Galaxy Watch via Samsung Health, poids 8 %) — reçues : sommeil (6 h 30 cette nuit, courbe 7 jours), pas (168 ce matin, habitude 5 684) ; absentes : temps d'écran (normal en web).
- **Moment** : jour 14 — 13 jours de digestion notés sur 14, 11 repas sur 7 jours, une « Douleur » hier à 11:19, Pilou « tranquille », score Confort digestif 3,4/5 dans Objectifs, aucune piste dans Agir.

## Tâches
1. Savoir quoi éviter de manger après 2 semaines — ratée (Agir : « Rien en cours », « premières analyses dans 15 jours » ; Confort digestif : « Pistes au 28e jour noté »).
2. Noter mon ventre ce matin (gêne) — réussie (« Noter maintenant » ouvre une petite fenêtre Calme / Gêne / Douleur, un toucher).
3. Noter mon petit-déjeuner (café au lait, tartines beurrées) — réussie avec effort (l'IA a oublié le lait ; je l'ai ajouté à la main, l'alerte lactose est alors apparue).
4. Voir si mes douleurs suivent ce que je mange (Données) — abandonnée (Tendances montre deux courbes et des « estimations » ; le détail d'un jour liste les saisies mais ne relie pas la douleur au repas d'avant).
5. Faire un papier pour ma gastro-entérologue — réussie mais cachée (Réglages › Sauvegarde › « Rapport PDF pour mon médecin », sous les exports JSON/CSV).
6. Voir mon sommeil de la montre — réussie (Accueil › Sommeil ouvre la courbe de la semaine).

## Compris
- La saisie du ventre est simple : trois gros boutons, « Dernière note » rappelée, et ça s'affiche dans « Déjà noté ».
- Quand j'ajoute le lait, l'app me dit « Riche en lactose » et « Probablement riche en fructanes : pain blanc » : enfin ce que je cherche, l'idée qu'un aliment peut me gêner. — capture : `captures/2026-12-03-0830-ventre-sans-technique-J14/repas-lactose-fructanes.png`
- Mon score de confort digestif (3,4/5) et sa semaine en barres, dans Objectifs. — capture : `captures/2026-12-03-0830-ventre-sans-technique-J14/objectifs-score-3-4.png`

## Pas compris
- « Ça fait 2 semaines que je note tout, et on me dit encore 15 jours ? » Le compteur est passé de « 13 sur 14, premier score dans 1 jour » (barre presque pleine) à « 14 sur 28 » (barre à moitié) juste après ma note : j'ai l'impression de reculer. — capture : `captures/2026-12-03-0830-ventre-sans-technique-J14/confort-digestif-28e-jour.png`
- « Premier score dans 1 jour noté » sur la page Confort digestif, alors qu'Objectifs affiche déjà un score de 3,4/5. Lequel croire ? — capture : `captures/2026-12-03-0830-ventre-sans-technique-J14/objectifs-score-3-4.png`
- Agir dit « Vos premières analyses dans 15 jours » et Ma journée dit « Encore 14 jours notés » le même matin. — capture : `captures/2026-12-03-0830-ventre-sans-technique-J14/agir-15-jours.png`
- J'ai noté « Gêne » mais Pilou dit toujours « Encore 3 choses aujourd'hui » et les trois ronds restent vides : ma note compte ou pas ?
- Dans Tendances, « votre note » et « l'estimation du jour » : le 2/12 j'ai noté Douleur (1/5), le petit losange est à 1 mais le point de la courbe est vers 2,4. C'est quoi une estimation de mon ventre ? Et le graphique avec deux courbes qui se croisent, je n'y lis rien. — capture : `captures/2026-12-03-0830-ventre-sans-technique-J14/tendances-deux-courbes.png`
- Nutrition parle de vitamines, de zinc, de sodium… mais rien sur le lactose ou les fructanes que j'ai mangés cette semaine, alors que la fiche repas les signale. — capture : `captures/2026-12-03-0830-ventre-sans-technique-J14/nutrition-sans-fodmap.png`
- Les références « Varney 2017, Ferjančič 2024, Liljebo 2020 » et « repère 0,3 g » sous l'alerte du repas : trop technique pour moi.
- Le rapport pour le médecin est rangé dans « Sauvegarde », après « JSON » et « tableur » : je ne l'aurais jamais cherché là. Après « Créer le PDF », juste « téléchargé » : où est-il ?

## Constats → étapes POLISH au BACKLOG
- [ ] Confort digestif / Ma journée : la barre de progression change d'objectif (14 → 28 jours) et passe de ~95 % à 50 % le jour où le premier palier est atteint ; afficher le palier franchi (« Score débloqué ✓ ») puis le suivant, sans donner l'impression de reculer.
- [ ] Cohérence des compteurs le même jour : Agir « dans 15 jours » vs Ma journée « Encore 14 jours notés » vs Confort digestif « Premier score dans 1 jour » alors qu'Objectifs montre déjà 3,4/5 ; une seule source et un seul libellé.
- [ ] Persona SII sans piste avant J28 : en attendant, donner dans Agir ou Confort digestif un résumé « Cette semaine : lactose X jours, fructanes Y jours, vos jours de douleur » à partir des alertes déjà calculées sur les repas (sans conclure), pour répondre à « quoi éviter ».
- [ ] Nutrition : ajouter une section « Pour votre ventre » (lactose, fructanes… par jour) quand l'objectif choisi est le confort digestif ; aujourd'hui « À limiter » ne montre que le sodium.
- [ ] Tendances, Confort digestif : le point « estimation du jour » (≈2,4) diffère de la note du jour (Douleur = 1) sans explication ; pour une mesure notée à la main, montrer la note seule ou expliquer l'estimation en une phrase.
- [ ] Tendances : l'objectif choisi à l'installation (confort digestif) n'est pas la courbe affichée par défaut (Bien-être) et l'ajout est perdu au retour ; ouvrir sur Confort digestif.
- [ ] Détail d'un jour : à côté d'une « Douleur », rappeler les repas des 24 h précédentes (y compris le dîner de la veille) pour que l'on voie ce qu'on a mangé avant.
- [ ] Ma journée : noter un moment « Gêne » ne coche aucun des 3 ronds et Pilou garde « Encore 3 choses » ; dire que le bilan du soir reste à faire (« Merci ! Le bilan du ventre se fait ce soir »).
- [ ] Rapport médecin : le rendre accessible ailleurs que dans Réglages › Sauvegarde (ex. lien depuis Confort digestif ou Objectifs) et, après création, proposer « Ouvrir / Partager » au lieu de « téléchargé ».
- [ ] Fiche repas : replier les références scientifiques (Varney 2017…) et grammes de repère derrière « Sources » ; garder la phrase simple visible.
- [ ] Analyse IA par description : « café au lait » n'a pas reconnu le lait (donc pas d'alerte lactose) ; pour un public SII, vérifier que les produits laitiers d'une description sont bien repris.

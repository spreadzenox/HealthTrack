# Journal de bord de Claude — HealthTrack

## 📅 Semaine en cours — S49 (lundi 30 novembre → dimanche 6 décembre 2026)

> Résumé tenu à jour à chaque run : **c'est ce que lit le propriétaire chaque semaine.**
> Le premier run d'une nouvelle semaine archive ce bloc dans `semaines/AAAA-Sww.md` et en ouvre un neuf.
> Semaine précédente : [`semaines/2026-S48.md`](semaines/2026-S48.md) (vos retours sur la version des testeurs
> traités : écran « Nouveau repas », « Vos repas » épuré, avis « Reprendre » après une mise à jour Android, rappels
> iPhone, « Calories du jour » à la place des trois cercles ; passages des personas et leurs défauts corrigés ;
> 62,4 h de Mac).

**🔧 06/12 23:30 : #1485 corrigée pour le budget de lectures.** Le nouveau comptage de la Sauvegarde ouvrait chacune de vos notes (4 099 lectures sur /data, budget 50) ; il compte maintenant par les index, sans rien ouvrir (3 lectures). Même texte à l'écran. Merge dès son build iPhone vert. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-2330-sauvegarde-budget.md)

**🩹 06/12 22:30 : Sauvegarde, vos notes nommées comme dans le CSV (POLISH-SIM-239).** La ligne au-dessus d'« Exporter » disait « 1 note, 59 mesures importées » quand le CSV disait « Repas 1 » : elle dit maintenant « 1 repas, 59 mesures importées » (bien-être, digestion, selles, pesées… nommés de même). #1484 (accueil) déjà sur main. Build iPhone et TestFlight du soir pas encore partis à 21:30 UTC (cron de GitHub en retard, comme la veille). **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-2230-sauvegarde-noms.md)

**🩹 06/12 21:30 : au dernier écran de l'accueil, le résumé reste lisible (POLISH-SIM-237 et 238).** La ligne « Repas, bien-être et 1 habitude · environ 1 minute » se place juste au-dessus de « C'est parti ! » au lieu de passer sous lui ([capture](runs/captures/2026-12-06-2130/resume-clair.png)) ; au premier écran, « Inclus : le bien-être + 1 objectif », qui se lisait comme une limite d'offre, est retiré. PR prête, merge au run suivant après son build iPhone. TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-2130-accueil-resume.md)

**💡 06/12 20:30 : deux personas du soir ; 3 défauts au BACKLOG (POLISH-SIM-237 à 239).** Rien ne change dans l'app. « Tout mesurer » (jour 1, Samsung) réussit 4 tâches sur 5 ; « Prendre soin de soi » (jour 14, Samsung) 2 sur 6. Le plus net : au dernier écran de l'accueil, le résumé « Repas, bien-être, digestion et 4 habitudes » est caché par le bouton « C'est parti ! » ([capture](simulations/captures/2026-12-06-2030-tout-mesurer-J1/habitudes-resume-cache.png)). Pour vous, avec PROP-SIM-23 : à 20:32, dîner noté, Pilou dit encore « Encore 1 chose aujourd'hui » parce que la carte Calories ne se coche qu'à 90 % du repère ; pour qui veut maigrir, cela pousse à manger le soir ([capture](simulations/captures/2026-12-06-2030-prendre-soin-de-soi-J14/ma-journee-encore1.png)). TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-2030-personas-soir.md)

**🔀🩹 06/12 19:30 : #1481 mergée (Nouveautés : une phrase sans puce ; captures Android et iPhone lues) ; le bouton Réglages reste allumé dans le Studio de Pilou et Licences (POLISH-REVUE-10).** Ces deux pages s'ouvrent depuis les Réglages, mais rien n'était allumé en haut ni en bas : on ne savait plus où l'on était. Le bouton Réglages s'y allume maintenant, comme sur Nouveautés ou Sources ([capture](runs/captures/2026-12-06-1930/studio-clair.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-1930-reglages-actif.md)

**🩹 06/12 17:30 : #1479 déjà sur main (release v1060, APK 35,7 Mo) ; dans Licences, la précision suit son nom (POLISH-REVUE-8).** Revue en captures du paywall (rien à corriger) et de Réglages › Licences : sous un nom court, « Code source : … » ou « doi:… » était séparé par un grand blanc, collé sous un nom long. Toutes les lignes ont maintenant le même écart ([capture](runs/captures/2026-12-06-1730/licences-clair.png)) ; le lien de la licence garde sa cible de 44 px. Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-1730-licences-espacement.md)

**🔀🩹 06/12 18:30 : #1480 mergée (release v1061, APK 35,7 Mo ; Licences plus serrées, captures Android et iPhone lues) ; dans Nouveautés, une note d'une phrase n'a plus de puce (POLISH-REVUE-9).** Presque toutes les notes de Nouveautés tiennent en une phrase, affichée comme une liste d'un seul point, décalée sous son titre. Elle s'affiche maintenant en paragraphe, alignée sur le titre ; les notes en plusieurs points gardent leurs puces ([capture](runs/captures/2026-12-06-1830/nouveautes-clair.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-1830-nouveautes-phrase.md)

**🔀🩹 06/12 16:30 : #1478 mergée (release v1059, APK 35,7 Mo ; l'Accueil nomme l'app qui compte vos pas ; captures Android et iPhone lues) ; l'export CSV dit « Dépense » (POLISH-SIM-236).** Une persona lisait 13 lignes « Calories » à côté des lignes « Repas » dans le fichier pour tableur, sans savoir si c'était mangé ou dépensé. Les calories reçues de votre montre ou de votre téléphone s'appellent maintenant « Dépense », comme dans Réglages › Sources ; la colonne technique « Type » ne change pas. Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-1630-export-depense.md)

**🩹 06/12 15:30 : #1478 (l'Accueil nomme l'app qui compte vos pas) attend son build iPhone.** Le premier build était rouge pour une seule raison : la note de Nouveautés citait « Samsung Health » et s'affichait aussi sur iPhone, où ce changement n'existe pas. Elle est maintenant réservée à Android ; tous les tests verts. Merge au prochain run, captures lues des deux côtés. TestFlight 1521.1521 chez les testeurs ; parité 70 %.

**🔀🩹 06/12 14:30 : #1477 mergée (release v1058, APK 35,7 Mo) ; l'Accueil nomme l'app qui compte vos pas (POLISH-SIM-235).** Les jours sous les barres d'Objectifs partent avec la prochaine version des testeurs ; captures d'Objectifs lues des deux côtés (clair et sombre sur iPhone). Une persona « Android seul » lisait « D'après votre téléphone » sous ses pas, et « Samsung Health » dans Réglages › Sources : laquelle comptait ? Quand une seule app envoie les mesures du téléphone, la phrase la nomme maintenant : « D'après votre téléphone (Samsung Health). » ([capture](runs/captures/2026-12-06-1430/accueil-pas-source.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-1430-source-des-pas.md)

**🔀🩹 06/12 13:30 : #1476 mergée (release v1057, APK 35,7 Mo) ; les jours sous les barres d'Objectifs (POLISH-SIM-234).** La note de bien-être en entier part avec la prochaine version des testeurs ; captures de Tendances lues des deux côtés. Une persona ne savait pas à quel jour correspondait chaque barre des cartes d'Objectifs, et le lien « Voir dans Objectifs » de la page Confort digestif la ramenait d'où elle venait. Chaque barre porte maintenant l'initiale de son jour (la dernière est aujourd'hui), et le lien dit « Voir votre score », sur la carte d'Objectifs ([capture](runs/captures/2026-12-06-1330/objectifs-jours.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-1330-jours-objectifs.md)

**🔀🩹 06/12 12:30 : #1475 mergée (release v1056, APK 35,7 Mo) ; une note de bien-être se dit en entier (POLISH-SIM-233).** La bulle « Ce soir » part avec la prochaine version des testeurs ; captures de l'Accueil lues des deux côtés. Une persona lisait « 3,4 /5 votre note » dans le détail d'un jour, alors qu'on note de 1 à 5 en entiers : c'était une note de l'ancienne échelle, convertie. Une note que vous avez donnée s'affiche maintenant en entier, comme dans la saisie (« Bien-être 3 / 5 »), dans Tendances, Vos saisies et l'Accueil ; les estimations gardent leur décimale ([capture](runs/captures/2026-12-06-1230/tendances-vos-saisies.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-1230-note-en-entier.md)

**🔀🩹 06/12 11:30 : #1474 mergée (release v1055, APK 35,7 Mo) ; la bulle de digestion dit « Ce soir » (POLISH-SIM-232).** La carte Agir et « Plus rien à noter » pendant un essai (runs de 09:30 et 10:30) partent avec la prochaine version des testeurs ; captures de l'Accueil lues des deux côtés. Une persona avait noté une gêne à 08:34 et voyait toujours une bulle « Digestion » : avant 18 h, cette bulle dit maintenant « Ce soir » (le bilan du jour se note le soir). Le repas qui se décoche quand on choisit un repère de calories est voulu (la ligne devient « 330 kcal sur 2 600 kcal ») et reste tel quel. Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-1130-digestion-ce-soir.md)

**🩹 06/12 10:30 : pendant un essai, l'îlot ne dit plus « Plus rien à faire » (POLISH-SIM-231).** Un jour « avec » d'un essai (« Faire au moins 8 300 pas »), quand tout est noté, l'îlot disait « Plus rien à faire aujourd'hui » à 111 pas ; il dit maintenant « Plus rien à noter aujourd'hui », la consigne restant sur la carte Agir. Android et iPhone (code partagé). Ajouté à #1474 (carte Agir, run de 09:30), dont le build iPhone avait échoué sur un test sans rapport (la feuille de partage du simulateur n'a pas proposé « Enregistrer dans Fichiers ») : un seul nouveau build pour les deux, merge au run suivant. TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-1030-essai-du-jour.md)

**🩹 06/12 09:30 : la carte Agir de l'Accueil ne contredit plus la page Agir (POLISH-SIM-230).** Au jour 45, une persona lisait « Pas encore de piste à essayer » en bas de l'Accueil, puis « Faire au moins 8 300 pas » sur la page Agir. Tant que vos analyses n'ont pas été ouvertes, la carte n'affiche plus que « Agir » ; ensuite, elle compte les mêmes pistes que la page ([avant / après](runs/captures/2026-12-06-0930/carte-agir-avant-apres-visite.png)). L'Accueil continue de ne rien calculer à l'ouverture (budget de lectures). Android et iPhone (code partagé) ; PR #1474, un build iPhone, merge au run suivant. TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-0930-carte-agir.md)

**💡 06/12 08:30 : deux personas du matin ; 7 défauts au BACKLOG (POLISH-SIM-230 à 236).** Rien ne change dans l'app. « Tout mesurer » (jour 14, téléphone Samsung) réussit 5 tâches sur 6 ; « Stressé et pressé » (jour 45, Pixel) 4 sur 6. Les deux plus nets : au jour 45, la carte Agir de l'accueil dit « Pas encore de piste à essayer » alors que la page Agir propose « Faire au moins 8 300 pas » ([capture](simulations/captures/2026-12-06-0830-stresse-et-presse-J45/accueil-agir-vide.png)) ; une fois l'essai lancé, l'îlot dit « Plus rien à faire aujourd'hui » à 111 pas sur 8 300 ([capture](simulations/captures/2026-12-06-0830-stresse-et-presse-J45/accueil-plus-rien-a-faire.png)). « Tout mesurer » voudrait comparer sa dépense et la météo dans Tendances (PROP-SIM-24). TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-0830-personas-matin.md)

**🔀🧰 06/12 07:30 : #1471 (journal) mergée ; l'outil des personas suit le vrai matériel Xiaomi (PERSONAS-OUTIL-10).** Rien ne change dans l'app. Une persona « Xiaomi » ne reçoit plus l'oxygène du sang (Mi Fitness ne l'envoie pas), et le brief dit aux agents que l'îlot est une image fixe sur leur téléphone simulé et que l'étiquette de Health Connect dans Sources n'y est pas simulée. **Heures de Mac de la semaine : 40,5 h** (5,8 h par jour, cible 3 h ; 62,4 h la semaine dernière), dont 33,9 h de builds de PR. TestFlight : **1521.1521** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-0730-outil-mi-fitness.md)

**🔀 06/12 06:30 : #1470 mergée (release v1053, APK 35,7 Mo) : Méditation se décoche à l'accueil, cadeaux de la première semaine visibles sur l'îlot en image fixe.** Le droit de merger est revenu à cette session. TestFlight : **1521.1521** approuvée par Apple et chez « Testeurs Halcya » ; 1497.1497 expirée. Alpha du 05/12 partie à 03:30 UTC (verte). Parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-0630-merge-1470.md)

**⛔ 06/12 05:30 : #1470 verte (Méditation se décoche, cadeaux sur l'image fixe de l'îlot ; captures Android et iPhone lues), merge refusé par les permissions de la session ; à faire par l'orchestrateur : merger #1470, puis ce journal.** Alpha du 05/12 partie à 03:30 UTC (verte) ; build TestFlight soumise à l'examen bêta à 02:30 UTC. Parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-0530-merge-1470-refuse.md)

**🩹 06/12 04:30 : les cadeaux de la première semaine se voient aussi sur l'îlot en image fixe (POLISH-SIM-228b).** Sur un téléphone lent, l'îlot est une image fixe : l'arbuste promis au jour 1 n'y apparaissait pas. Chaque cadeau a maintenant son calque, de jour (4 saisons), le soir et la nuit ; au jour 3, « Ouvrir » pose l'écharpe sur Pilou endormi ([capture](runs/captures/2026-12-06-0430/j3-echarpe-image-fixe.png)). Au-delà de 30 jours, l'image fixe reste sans cadeaux (tranché). Ajouté à la PR #1470 (Méditation), passée en « prête » : un seul build iPhone, merge au run suivant. Alpha du 05/12 partie à 03:30 UTC ; TestFlight : 1521.1521 en examen bêta ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-0430-cadeaux-image-fixe.md)

**🩹 06/12 03:30 : au premier lancement, Méditation se décoche (POLISH-SIM-229) ; le cadeau du jour 1 invisible : cause trouvée (POLISH-SIM-228).** L'écran des habitudes disait « Cochez les habitudes qui vous parlent. » avec Méditation déjà cochée ; il dit « … décochez les autres. » ([capture](runs/captures/2026-12-06-0330/habitudes-decocher.png)). L'arbuste promis le jour 1 ne se voyait pas : sur un téléphone lent, l'îlot passe en image fixe, qui n'a pas les cadeaux (la 3D les pose bien). Correctif prévu (POLISH-SIM-228b). PR en brouillon : un seul build iPhone. TestFlight : **1521.1521** (envoi du 05/12 au soir) ajoutée à « Testeurs Halcya » et soumise à l'examen bêta ; Alpha du 05/12 pas encore partie à 02:40 UTC (cron en retard) ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-0330-habitudes-decocher.md)

**🧰 06/12 02:30 : un test de l'émulateur Android qui échouait au hasard réessaie (INFRA-HC-BUSY).** Rien ne change dans l'app. Sur main, l'émulateur Android 16 a échoué pour la 3ᵉ fois (05/11, 29/11, 06/12) parce que Health Connect répondait « base verrouillée » quand le test y écrivait ses données synthétiques. Le test réessaie maintenant deux fois avant d'échouer ; ses vérifications restent entières. Envois du 05/12 au soir (build iOS, TestFlight, Alpha) pas encore partis à 01:35 UTC. TestFlight : **1497.1497** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-0230-hc-busy-reessai.md)

**🔀 06/12 01:30 : #1467 mergée (release v1051, APK 35,7 Mo ; POLISH-SIM-227, captures iPhone lues) ; « Bien reçu : pas, dépense » part avec la prochaine version des testeurs.** Le build iPhone de la PR était rouge : la note de Nouveautés citait « Health Connect », un mot que l'iPhone ne doit jamais afficher. Note reformulée (« Quand votre téléphone envoie votre dépense… »), tous les checks verts, mergée. Envois du 05/12 au soir (build iOS, TestFlight, Alpha) pas encore partis à 00:48 UTC : le cron de GitHub part souvent avec 3 à 4 h de retard (la veille : 02:27 et 03:51 UTC). TestFlight : **1497.1497** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-0130-merge-depense.md)

**🩹 06/12 00:30 : au premier lancement, « Bien reçu » dit aussi votre dépense (POLISH-SIM-227).** Une persona lisait « pas, dépense » reçus dans Réglages › Sources, puis « Bien reçu : pas. » à l'accueil. Quand la dépense arrive, l'accueil dit maintenant « Bien reçu : pas, dépense. » ([capture](runs/captures/2026-12-06-0030/trouve-depense.png)) ; la montrer dans Tendances reste PROP-SIM-24. Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1497.1497** chez « Testeurs Halcya » ; envois du 05/12 au soir pas encore partis à 23:35 UTC ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-06-0030-depense-recue.md)

**🔀 05/12 23:30 : #1465 mergée (release v1050, APK 35,7 Mo ; captures Android et iPhone lues) ; « Vos chiffres » part ce soir avec la version des testeurs.** Run court : la PR du run précédent avait tous ses checks verts, y compris le build iPhone. TestFlight : **1497.1497** chez « Testeurs Halcya » (build du soir pas encore partie à 23:30) ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-05-2330-merge-vos-chiffres.md)

**🔀🩹 05/12 22:30 : #1464 mergée (release v1049, APK 35,7 Mo ; captures Android et iPhone lues) ; au-dessus de vos pas, le titre ne contredit plus le chiffre (POLISH-SIM-226b).** En relisant la capture de #1464, « Ce que Halcya a trouvé » titrait « Vos 30 derniers jours » au-dessus de « 6 386 pas par jour d'habitude, ces 14 derniers jours ». Le titre devient « Vos chiffres » ; chaque chiffre dit sa période ([capture](runs/captures/2026-12-05-2230/trouve-vos-chiffres.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1497.1497** chez « Testeurs Halcya » (build du soir pas encore partie à ce run) ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-05-2230-vos-chiffres.md)

**🩹 05/12 21:30 : au premier lancement, vos pas ont le même chiffre à l'accueil et sur l'Accueil (POLISH-SIM-226).** Une persona lisait 7 561 pas par jour dans « Ce que Halcya a trouvé », puis « d'habitude 6 386 » sur la carte Pas : une moyenne de 30 jours contre votre jour habituel des 14 derniers jours. L'accueil reprend le second : « 6 386 pas par jour d'habitude, ces 14 derniers jours » ([capture](runs/captures/2026-12-05-2130/trouve-pas-habitude.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1497.1497** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-05-2130-pas-habitude.md)

**💡 05/12 20:30 : deux personas du soir ; #1462 mergée (POLISH-REVUE-7, capture iPhone de la réintroduction lue).** « Stressé et pressé » (jour 1, Android seul) passe l'accueil vite, note son bien-être en 3 gestes et un repas, mais lit 7 561 pas par jour sur 30 jours à l'accueil puis « d'habitude 6 386 » sur l'Accueil ([capture](simulations/captures/2026-12-05-2030-stresse-et-presse-J1/pas-accueil.png)), ne trouve pas la dépense que Sources dit recevoir, et se perd dans quatre délais différents. « Prendre soin de soi » (jour 45, Android + Xiaomi) note un repas, mais ne trouve ni objectif de poids ni saisie rapide de sa pesée : 7ᵉ fois. Étapes POLISH-SIM-226 à 229. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Synthèse](simulations/2026-12-05-2030-synthese.md), [compte rendu](runs/2026-12-05-2030-personas-soir.md).

**🩹 05/12 19:30 : dans la réintroduction guidée, le bouton du jour dit « J'ai pris ma portion » (POLISH-REVUE-7) ; #1461 déjà sur main.** Revue en captures d'un écran peu revu : pendant le test du lactose, le bouton disait « J'ai mangé ma portion (250 ml) » pour du lait. Il vaut maintenant pour un aliment comme pour une boisson ([capture sombre](runs/captures/2026-12-05-1930/portion-prise-sombre.png)) ; « Vos portions » s'aligne aussi sur le titre de l'aliment ([capture](runs/captures/2026-12-05-1930/vos-portions-aligne.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1497.1497** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-05-1930-portion-prise.md)

**🔀🧰 05/12 18:30 : #1460 mergée (POLISH-SIM-PESTO, captures Android et iPhone lues) ; la consigne des personas porte la date du run (PERSONAS-OUTIL-8).** Rien ne change dans l'app : le pesto à 20 g part ce soir avec la version des testeurs. Outillage : la consigne donnée aux agents des personas mettait une date d'exemple du 8/11 dans le titre du rapport et un chemin relatif pour copier les captures ; elle prend maintenant la date du run et le chemin complet du dossier. TestFlight : **1497.1497** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-05-1830-consigne-date.md)

**🔀🩹 05/12 17:30 : #1459 mergée (POLISH-SIM-216, captures Android et iPhone lues) ; un pesto ajouté à un repas compte 20 g, pas 100 g (POLISH-SIM-PESTO).** En ajoutant un aliment à la main, tout partait de 100 g : un pesto faisait 370 kcal d'un geste, une huile 900. L'huile et le beurre partent maintenant de 10 g, un pesto, une mayonnaise ou une confiture de 20 g ; une sauce tomate garde 100 g ([capture](runs/captures/2026-12-05-1730/pesto-20g.png)). Les fructanes du pesto restent « inconnus » : aucune mesure publiée ne dit combien d'ail il contient. Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-05-1730-portion-condiment.md)

**🔀🩹 05/12 16:30 : #1458 mergée (POLISH-SIM-224, captures Android et iPhone lues) ; « Encore 2 choses » dit lesquelles (POLISH-SIM-216).** Trois personas lisaient « Encore 2 choses » ou « Encore 3 choses » sous Pilou sans savoir quoi faire : un repas noté sous le repère de calories, ou une gêne du matin alors que le bilan de digestion n'ouvre qu'à 18 h. En touchant la ligne, la liste s'ouvre : « Calories du jour : 533 kcal sur 2 250 kcal », « Bien-être », « Votre digestion ce soir, à partir de 18 h » ([capture](runs/captures/2026-12-05-1630/ce-qui-reste.png)). En PR, un build iPhone ; merge au run suivant. [Compte rendu](runs/2026-12-05-1630-ce-qui-reste.md)

**🩹 05/12 15:30 : le nombre de repas dit sur quelle période il porte (POLISH-SIM-224) ; #1457 déjà sur main (release v1043, APK 35,7 Mo).** Une persona lisait « 19 repas en 14 jours » dans Objectifs › Votre bien-être et « 9 repas · 6 jours » dans Vos apports, sans savoir lequel croire. Les deux disent maintenant leur période : « 18 repas ces 14 derniers jours » ([capture](runs/captures/2026-12-05-1530/bien-etre-repas.png)) et « 7 derniers jours · 8 repas sur 5 jours » à la place de la plage de dates ([capture](runs/captures/2026-12-05-1530/vos-apports-periode.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1497.1497** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-05-1530-periode-repas.md).

**🔀🩹 05/12 14:30 : #1456 mergée (release v1042, APK 35,7 Mo) ; la sauvegarde ne suppose plus une montre (POLISH-SIM-225).** main 659ee25 : après un repas, « Ma digestion » ne se rouvre plus (captures Android et iPhone lues). Correctif du run : sans montre, Réglages › Sauvegarde disait « mesures de vos montres » (export CSV) et « mesures (montre, balance…) » (aperçu d'import) ; les deux disent « mesures importées » ([CSV](runs/captures/2026-12-05-1430/sauvegarde-csv.png), [aperçu](runs/captures/2026-12-05-1430/sauvegarde-apercu-import.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1497.1497** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-05-1430-mesures-importees.md).

**🔀🩹 05/12 13:30 : #1455 mergée (release v1041, APK 35,7 Mo) ; après un repas, « Ma digestion » ne se rouvre plus (POLISH-SIM-223).** L'accueil sans montre (POLISH-REVUE-6) est sur main (captures Android et iPhone lues). Correctif du run : arrivé sur Ma journée par « Noter maintenant », « Terminé » après un repas rouvrait « Ma digestion », puis le repère de calories. Il ne reste qu'une feuille, le repère, proposé une fois ([capture](runs/captures/2026-12-05-1330/apres-termine.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1497.1497** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-05-1330-une-feuille-apres-repas.md).

**🔀🩹 05/12 12:30 : #1454 mergée (release v1040, APK 35,7 Mo) ; à l'accueil sans montre, « Ce que Halcya a trouvé » ne parle plus de montre (POLISH-REVUE-6).** La tendance d'Objectifs qui dit sur quoi elle porte est sur main (captures Android et iPhone lues). Correctif du run : après « Non, pas pour l'instant » à la question de la montre, l'écran listait encore « Variabilité cardiaque : votre montre la mesure », cœur au repos et tension « pas partagée ». Il ne garde que ce qui arrive vraiment (ici « Bien reçu : pas. ») ([capture](runs/captures/2026-12-05-1230/trouve-sans-montre.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1497.1497** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-05-1230-trouve-sans-montre.md).

**🔀🩹 05/12 11:30 : #1453 mergée (release v1039, APK 35,7 Mo) ; dans Objectifs, la tendance dit sur quoi elle porte (POLISH-SIM-221).** main 4ac214b : la fiche d'un jour montre votre note en grand (capture iPhone de Tendances › Jour lue). Correctif du run : deux personas lisaient « Plutôt stable » au lendemain d'une douleur et Pilou disait « Plutôt une bonne semaine » à 2,9/5. La phrase compare en fait les 3 derniers jours aux 4 d'avant : elle le dit (« En hausse ces 3 derniers jours »), se tait plutôt que dire « stable » quand une note récente s'écarte d'un point, et Pilou ne parle de bonne semaine qu'au niveau de votre moyenne des 30 jours ou au-dessus ([clair](runs/captures/2026-12-05-1130/objectifs-tendance.png), [sombre](runs/captures/2026-12-05-1130/objectifs-tendance-sombre.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1497.1497** chez « Testeurs Halcya » ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-05-1130-tendance-objectifs.md).

**🩹 05/12 10:30 : la fiche d'un jour montre votre note en grand, pour le bien-être comme pour la digestion (POLISH-SIM-222) ; #1452 mergée (POLISH-SIM-220).** En touchant un jour dans Tendances, le bien-être affichait l'estimation (3,2) alors que vous aviez noté 3,4, et la digestion affichait la note (1,0) avec l'estimation à côté. Une seule règle désormais : votre note quand il y en a une, l'estimation sinon ; la ligne dit « votre note · estimation du jour 3,2 avec le visage » ([clair](runs/captures/2026-12-05-1030/fiche-jour-note.png), [sombre](runs/captures/2026-12-05-1030/fiche-jour-note-sombre.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. [Compte rendu](runs/2026-12-05-1030-fiche-jour-note.md).

**🩹 05/12 09:30 : votre note qui débloque le premier score le dit (POLISH-SIM-220).** Le « Premier score dans 1 jour noté » à côté d'un 3,4/5 dans Objectifs n'était pas un compte faux : la persona avait vu la page avant sa note et Objectifs après. Désormais, le jour où votre note atteint le palier (7ᵉ jour pour le bien-être, 14ᵉ pour la digestion), la page de l'objectif dit « Votre note d'aujourd'hui débloque votre premier score. Voir dans Objectifs » ([capture](runs/captures/2026-12-05-0930/confort-apres-note.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. [Compte rendu](runs/2026-12-05-0930-premier-score-debloque.md).

**🔀💡 05/12 08:30 : #1450 mergée ; deux personas au 14ᵉ jour, téléphone Android seul.** « Ventre et données » note sa digestion, un repas et sort le PDF, mais lit « Premier score dans 1 jour noté » à côté d'un confort digestif de 3,4/5 dans Objectifs : 3ᵉ fois, et la 1ʳᵉ reproductible sur Android ([capture](simulations/captures/2026-12-05-0830-ventre-et-donnees-J14/premier-score.png)), à corriger au prochain run de code (POLISH-SIM-220). « Prendre soin de soi » cherche où noter son poids (6ᵉ fois) et si 2 250 kcal sert à maigrir : **👉 PROP-SIM-19 attend toujours votre réponse** ([maquette](maquettes/poids/README.md)). Aussi relevés : « Plutôt stable » au lendemain d'une douleur, le grand chiffre de la fiche du jour qui change de sens, deux feuilles après un repas, « Encore 2 choses » qui ne bouge pas après un repas (POLISH-SIM-216, votre réponse sur le seuil de 90 %). [Synthèse](simulations/2026-12-05-0830-synthese.md), [compte rendu](runs/2026-12-05-0830-personas-j14.md).

**🧰 05/12 07:30 : l'outil des personas trouve Health Connect au jour 1 (PERSONAS-OUTIL-9) ; TestFlight 1497.1497 approuvée.** Au premier jour, l'accueil disait aux personas « Health Connect n'est pas sur ce téléphone » puis « Pour l'instant, vous notez vous-même » alors que 30 jours de pas étaient là (POLISH-SIM-217). L'outil simule maintenant Health Connect : « Connecter Health Connect », « Connecté. », puis « Pas (votre téléphone) » et ce que Halcya a trouvé ([temps 2](runs/captures/2026-12-05-0730/accueil-temps2-health-connect.png), [temps 3](runs/captures/2026-12-05-0730/accueil-temps3-trouve.png)). Relevé en passant : sans montre, ce même écran dit encore « Variabilité cardiaque : votre montre la mesure » (POLISH-REVUE-6). Pas de changement dans l'app. TestFlight : **1497.1497** approuvée, chez « Testeurs Halcya » ; 1473.1473 expirée. [Compte rendu](runs/2026-12-05-0730-outil-connecteur-jour1.md).

**🧰 05/12 06:30 : l'outil des captures sait montrer un jour 1 (PERSONAS-OUTIL-9, en partie) ; correctif POLISH-SIM-218 vu en vrai.** `--wellbeing-today=first` garde les mesures importées et retire tout ce qui a été noté dans l'app ou lu par le visage avant la note du jour. Tendances › Semaine montre alors la courbe du sommeil et « Bien-être : la courbe arrive après 3 jours de mesures. » ([clair](runs/captures/2026-12-05-0630/tendances-semaine-jour1.png), [sombre](runs/captures/2026-12-05-0630/tendances-semaine-jour1-sombre.png)). Pas de changement dans l'app. TestFlight : **1497.1497** toujours en examen bêta. [Compte rendu](runs/2026-12-05-0630-outil-jour1.md).

**🔀 05/12 05:30 : #1447 mergée (release v1035, APK 35,7 Mo) : Tendances › Semaine ne se vide plus après votre première note de bien-être.** main 059436b (POLISH-SIM-218, captures Android et iPhone lues). L'Alpha du 04/12 est partie à 03:51 UTC (+4,1 h) : **101498** sur la piste des testeurs, Google l'examine. TestFlight : **1497.1497** en examen bêta. Pas de code à ce run (Build & Release en cours sur main). [Compte rendu](runs/2026-12-05-0530-merge-1447.md).

**🩹 05/12 04:30 : Tendances › Semaine ne se vide plus après votre première note de bien-être (POLISH-SIM-218).** Au jour 1, une persona voyait la courbe des pas, notait son bien-être, puis touchait Semaine : plus de graphique, seulement « Choisissez une courbe ». Le bien-être n'a sa courbe qu'au 3ᵉ jour ; d'ici là, la courbe des pas reste et une ligne dit « Bien-être : la courbe arrive après 3 jours de mesures. ». Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. TestFlight : **1497.1497** (envoi du 04/12) ajoutée au groupe « Testeurs Halcya » et soumise à l'examen bêta. L'Alpha du 04/12 n'est toujours pas partie à 03:40 UTC (+4,9 h, CD-CRON-RETARD). [Compte rendu](runs/2026-12-05-0430-tendances-semaine.md).

**🔀 05/12 03:30 : #1445 mergée, le merge repasse (release v1034, APK 35,7 Mo) ; dans Ma journée, la feuille « Votre repère de calories » ne vient plus qu'après le repas que vous notez.** main 002be35 (POLISH-SIM-215, captures lues au run de 02:30). L'envoi TestFlight du 04/12 est parti à 02:27 UTC (+6,1 h, sur efb2fb8, donc sans ce correctif) ; l'Alpha du 04/12 pas encore. Pas de code à ce run (Build & Release en cours sur main). [Compte rendu](runs/2026-12-05-0330-merge-1445.md).

**⛔ 05/12 02:30 : #1445 verte, merge refusé par les permissions de la session ; à faire par l'orchestrateur : merger #1445 (POLISH-SIM-215, repère de calories après un repas), puis ce journal.** Tous les checks verts, branche à jour, captures lues. Envois du 04/12 au soir toujours pas partis à 01:31 UTC (TestFlight +5,2 h, Alpha +2,8 h). [Compte rendu](runs/2026-12-05-0230-merge-1445-refuse.md).

**🩹 05/12 01:30 : la feuille « Votre repère de calories » ne s'ouvre plus en touchant l'onglet Ma journée (POLISH-SIM-215).** Une persona au 14ᵉ jour la voyait surgir sans rien avoir demandé : un repas du matin suffisait. Elle vient maintenant seulement juste après le repas que vous notez, une seule fois ([sans feuille](runs/captures/2026-12-05-0130/ma-journee-sans-feuille.png), [après un repas](runs/captures/2026-12-05-0130/feuille-apres-repas.png)). Android et iPhone (code partagé) ; **#1445**, un build iPhone, merge au run suivant. Envois du 04/12 au soir (TestFlight, Alpha) toujours pas partis à 00:30 UTC. [Compte rendu](runs/2026-12-05-0130-repere-apres-repas.md).

**🔀 05/12 00:30 : #1443 mergée, le merge repasse (release v1033, APK 35,7 Mo).** main ab60d9f : Tendances › Jour dit « noté « douleur », la plus forte · bilan du jour « gêne » » (captures Android et iPhone lues au run de 22:30). Envois du 04/12 au soir pas encore partis à 23:35 UTC (TestFlight +3,2 h, Alpha +0,8 h ; CD-CRON-RETARD) ; le lancement manuel de TestFlight est refusé par les permissions de la session. TestFlight : **1473.1473** chez « Testeurs Halcya ». Parité 70 % (33/47). [Compte rendu](runs/2026-12-05-0030-merge-1443.md).

**⛔ 04/12 23:30 : merge refusé une 2ᵉ fois ; à faire par l'orchestrateur : rendre aux sessions de la routine le droit de merger, ou merger #1443 puis #1444.** #1443 (Tendances › Jour : « noté « douleur », la plus forte · bilan du jour « gêne » ») est verte, à jour sur main et ses captures sont lues des deux côtés. Pas de nouvelle PR tant que rien ne peut se merger. Envoi TestFlight du soir pas encore parti à 23:30. [Compte rendu](runs/2026-12-04-2330-merge-refuse.md).

**🔍⛔ 04/12 22:30 : #1443 prête à merger (build iPhone vert, captures Android et iPhone lues), merge refusé par les permissions de la session.** Le build iPhone de #1443 n'avait jamais tourné (annulé par le push du compte rendu) : relancé, vert. POLISH-SIM-217 (« vous notez vous-même » au jour 1) est un artefact de l'outil des personas, pas de l'app : rattaché à PERSONAS-OUTIL-9. Build du soir et TestFlight pas encore partis à 23:00 (retard du cron). [Compte rendu](runs/2026-12-04-2230-build-ios-1443.md).

**🩹 04/12 21:30 : Tendances › Jour nomme votre bilan de digestion à côté d'une crise (POLISH-SIM-214).** Un jour noté « Gêne » pour la journée puis « Douleur » à un moment précis, la fiche disait seulement « noté « douleur » » ; elle dit maintenant « noté « douleur », la plus forte · bilan du jour « gêne » », la plus forte faisant le chiffre du jour ([capture](runs/captures/2026-12-04-2130/tendances-jour-bilan.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. Les deux chiffres contradictoires du soir (« Premier score dans 1 jour noté » à côté de 3,2 ; bien-être 2,9 contre 2,8) ne se reproduisent pas : les écrans sont d'accord une fois la note prise. Le premier relève de la barre qui change d'échéance : **👉 PROP-SIM-22 attend toujours votre réponse** (une seule échéance par objectif, [maquette](maquettes/une-echeance/README.md)).

**🔀💡 04/12 20:30 : #1441 mergée ; deux personas du soir.** main 4f7bb5e : la feuille du repère de calories dit « Réglages › Paramètres » (captures Android de la feuille et iPhone de Ma journée lues). « Tout mesurer » (jour 1, Android seul) note, exporte et comprend l'app en 30 secondes, mais ne peut pas comparer calories mangées et dépensées (la dépense n'est pas dans Tendances), et lit à l'accueil « votre téléphone suffit » puis « vous notez vous-même ». « Ventre et données » (jour 14, iPhone + Apple Watch + Withings) note bilan et crise, sort CSV et PDF, mais lit « Premier score dans 1 jour noté » à côté d'un score 3,2 dans Objectifs, et ne retrouve pas son bilan « Gêne » dans la fiche du jour. Étapes POLISH-SIM-212 à 219 ([synthèse](simulations/2026-12-04-2030-synthese.md)). 12ᵉ et 13ᵉ personas troublées par les délais : **👉 PROP-SIM-22 attend toujours votre réponse** (une seule échéance par objectif, [maquette](maquettes/une-echeance/README.md)).

**🔀🩹 04/12 19:30 : #1440 mergée (release v1031, APK 35,7 Mo) ; la feuille « Votre repère de calories » dit où le changer : Réglages › Paramètres (R29-REGLAGES-CHEMIN).** main 2bde894 : dans le Studio Pilou et sur l'îlot, les apostrophes ont la forme du reste de l'app (capture iPhone de l'Accueil lue). Correctif du run, trouvé par une revue en captures d'une installation neuve (8 écrans, aucune erreur) : après « Choisir un nombre », la feuille disait « changer dans Paramètres », sans le chemin depuis la roue que donnent tous les autres textes ([capture](runs/captures/2026-12-04-1930/repere-chemin.png)). Android et iPhone (code partagé). Sur main, un job émulateur rouge à 18:30 venait d'une panne de téléchargement chez GitHub, refait par le run suivant.

**🔀🩹 04/12 18:30 : #1439 mergée (release v1030, APK 35,7 Mo) ; dans le Studio Pilou et sur l'îlot, les apostrophes ont la forme du reste de l'app (R29-APOSTROPHES-PILOU).** main 21e0504 : « Pistes au 28ᵉ jour noté » avec son exposant (capture iPhone de « Votre confort digestif » lue). Correctif du run, trouvé par une revue en captures de 5 écrans peu revus : sous Pilou, « tel qu'à l'origine » avait une apostrophe droite ; le test qui les traque ne lisait pas le code du compagnon. Il le lit maintenant, et 15 textes sont corrigés (Studio, nouvelles de l'îlot, widget repas) ([capture](runs/captures/2026-12-04-1830/studio-apostrophe.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. **👉 PROP-SIM-22 attend toujours votre réponse** (une seule échéance par objectif, [maquette](maquettes/une-echeance/README.md)).

**🔀🩹 04/12 17:30 : #1438 mergée (release v1029, APK 35,7 Mo) ; « Pistes au 28ᵉ jour noté » s'écrit avec son exposant (R29-ORDINAL).** main 6aa947a : dans Données › Nutrition, « Décrire un repas » à côté de la photo (captures iPhone et Android lues). Correctif du run, trouvé par une revue en captures : dans Ma journée, Objectifs et « Votre confort digestif », le « e » de « 28e » était sur la ligne alors que l'app met ses ordinaux en exposant ([capture](runs/captures/2026-12-04-1730/pistes-ordinal.png)) ; un test empêche d'en réécrire. Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. **👉 PROP-SIM-22 attend toujours votre réponse** (une seule échéance par objectif, [maquette](maquettes/une-echeance/README.md)).

**🩹 04/12 16:30 : dans Données › Nutrition, « Décrire un repas » à côté de la photo (R29-REPAS-TEXTE).** Revue en captures d'une installation neuve (variante play) de 12 écrans, aucune erreur : sans repas depuis 7 jours, Nutrition ne proposait que « Photographier un repas ». Une tuile « Décrire un repas » ouvre directement le champ où l'écrire ([capture](runs/captures/2026-12-04-1630/nutrition-vide-decrire.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. La bulle « Repas » de l'Accueil ouvre toujours l'appareil photo d'emblée (« Décrire le repas » si on le ferme sans photo) : je la laisse sans votre avis. **👉 PROP-SIM-22 attend toujours votre réponse** (une seule échéance par objectif, [maquette](maquettes/une-echeance/README.md)).

**🔀🔍 04/12 15:30 : #1436 mergée ; dans Réglages › Sauvegarde, le rapport pour le médecin a l'allure des autres blocs (POLISH-REVUE-5).** main 6ae957c (captures Android et iPhone de Sauvegarde lues). Revue en captures sombres de l'Accueil, Ma journée, Tendances, Sources, Nouveautés et « Votre bien-être » : rien à corriger, aucune erreur. Pas de changement dans l'app à ce run. **👉 PROP-SIM-22 attend toujours votre réponse** (une seule échéance par objectif, [maquette](maquettes/une-echeance/README.md)).

**🔀🩹 04/12 14:30 : #1435 mergée (release v1027, APK 35,7 Mo) ; dans Réglages › Sauvegarde, le rapport pour le médecin n'a plus la couleur de la digestion (POLISH-REVUE-5).** main 1108049 : dans Objectifs, « Moyenne de vos 7 derniers jours » est sous le score (captures iPhone et Android lues). Correctif du run, trouvé par une revue en captures : entre Exporter et Importer, la carte « Rapport PDF pour mon médecin » était orange, la couleur de la digestion ; elle a maintenant l'allure des autres blocs ([capture](runs/captures/2026-12-04-1430/sauvegarde-rapport-clair.png)). Dans « Votre confort digestif », elle reste orange. Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. **👉 PROP-SIM-22 attend toujours votre réponse** (une seule échéance par objectif, [maquette](maquettes/une-echeance/README.md)).

**🔀🩹 04/12 13:30 : #1434 mergée (release v1026, APK 35,7 Mo) ; dans Objectifs, « Moyenne de vos 7 derniers jours » est sous le score (POLISH-REVUE-3).** main dbecdbd : les calories du jour ont le même total dans Ma journée et Nutrition (captures iPhone et Android de Nutrition lues). Correctif du run, trouvé par une revue en captures : la carte Bien-être d'Objectifs disait « Moyenne de vos 7 derniers jours » sous les 7 barres, qui sont chaque jour ; la mention suit maintenant le chiffre et sa fourchette ([capture](runs/captures/2026-12-04-1330/objectifs-moyenne.png)). Relevé sans changement : dans « Vos repas », 560 + 224 kcal et « ≈ 783 kcal » pour la journée (arrondi, POLISH-REVUE-4). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. **👉 PROP-SIM-22 attend toujours votre réponse** (une seule échéance par objectif, [maquette](maquettes/une-echeance/README.md)).

**🔀🩹 04/12 12:30 : #1433 mergée (release v1025, APK 35,7 Mo) ; les calories du jour ont le même total partout (POLISH-SIM-210).** main 176acf7 : Tendances › Jour nomme la note et l'estimation (captures iPhone et Android de la fiche du jour lues). Correctif du run : une persona voyait 143 kcal dans Ma journée et « ≈ 144 kcal » dans Nutrition pour le même repas. La cause était un double arrondi (143,4975 → 143,5 → 144) ; les calories ne sont plus arrondies qu'une fois, à l'affichage, dans Nutrition et « Vos apports jusqu'ici ». Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. **👉 PROP-SIM-22 attend toujours votre réponse** (une seule échéance par objectif, [maquette](maquettes/une-echeance/README.md)).

**🔀🩹 04/12 11:30 : #1432 mergée (release v1024, APK 35,7 Mo) ; Tendances › Jour nomme la note et l'estimation du confort digestif (POLISH-SIM-207).** main 5f11aa3 : le repère de calories dit son seuil en kcal (capture iPhone de Ma journée lue). Correctif du run : une persona lisait « Confort digestif 1,0/5, noté douleur » dans la fiche du jour alors que le point plein de la courbe était vers 2,3 (« Lequel est mon chiffre ? »). La fiche garde votre note comme chiffre et ajoute le point de la courbe avec les mots de sa légende : « noté « douleur » · estimation du jour 2,6 » ; de même pour un bien-être noté sans assez de lectures du visage ([capture](runs/captures/2026-12-04-1130/tendances-jour-estimation.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. **👉 PROP-SIM-22 attend toujours votre réponse** (une seule échéance par objectif, [maquette](maquettes/une-echeance/README.md)).

**🔀🩹 04/12 10:30 : #1431 mergée (release v1023, APK 35,7 Mo) ; le repère de calories dit son seuil en kcal (POLISH-SIM-211).** main a464175 : l'habitude tapée à la fin de l'accueil est gardée (captures iPhone de l'accueil et de « Votre bien-être » lues). Correctif du run : une persona ne comprenait pas « « Calories du jour » restera à faire jusqu’à 90 % de ce repère ». La feuille dit maintenant « Dans Ma journée, « Calories du jour » se coche quand vos repas atteignent 1 800 kcal », et le nombre suit le repère choisi ([capture](runs/captures/2026-12-04-1030/repere-seuil-kcal.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. **👉 PROP-SIM-22 attend toujours votre réponse** (une seule échéance par objectif, [maquette](maquettes/une-echeance/README.md)).

**🩹 04/12 09:30 : à la fin de l'accueil, l'habitude que vous tapez est gardée (POLISH-SIM-209, 208).** Une persona avait écrit « Marcher 30 min » puis touché « C’est parti ! » sans « Ajouter » : l'habitude était perdue. Elle est maintenant ajoutée, et Entrée l'ajoute aussi. La page « Votre bien-être » ne redit plus « Votre score est déjà dans Objectifs » alors qu'on en vient ([capture](runs/captures/2026-12-04-0930/bien-etre-apres-score.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. POLISH-SIM-210 (143 contre 144 kcal) relu : cause encore à trouver. **👉 PROP-SIM-22 attend toujours votre réponse.**

**🩹 04/12 07:30 : Tendances › Jour donne le même bien-être que l'Accueil (POLISH-REVUE-2).** Avec une ou deux lectures du visage dans la journée, l'Accueil disait 3,2 « d'après 2 lectures du visage » et la fiche du jour de Tendances 3,1, estimé avec les jours voisins. La fiche reprend maintenant le chiffre de l'Accueil et dit que la courbe attend 3 lectures ([capture sombre](runs/captures/2026-12-04-0730/tendances-jour-sombre.png)). Trouvé par une revue en captures sur 7 jours de données. Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. Release de #1427 = **v1021** (APK 35,7 Mo).

**🔀💡 04/12 08:30 : #1429 mergée ; deux personas du matin.** main 30d4b2c, release **v1022** (APK 35,7 Mo) : Tendances › Jour montre le même bien-être que l'Accueil. « Ventre et données » (jour 14) note sa douleur, son repas (alerte FODMAP) et sort le PDF pour le médecin, mais lit 1,0 dans la fiche du jour et un point à 2,3 sur la courbe, et tourne en rond entre Objectifs et « Votre confort digestif ». « Prendre soin de soi, maigrir » (jour 1) perd l'habitude « Marcher 30 min » tapée à l'accueil et ne trouve ni objectif ni saisie de poids (PROP-SIM-23, 2ᵉ fois). Étapes POLISH-SIM-207 à 211, PROP-SIM-25 ([synthèse](simulations/2026-12-04-0830-synthese.md)). 11ᵉ persona troublée par les délais : **👉 PROP-SIM-22 attend toujours votre réponse** (une seule échéance par objectif, [maquette](maquettes/une-echeance/README.md)).

**🔀 04/12 06:30 : #1427 mergée : dans Ma journée, « Suivre une habitude » est sous les boutons Repas, Bien-être, Autre chose.** main c03d8fe (Android et iPhone, code partagé). Captures lues des deux côtés (écran vide et démo), console sans erreur. Release de #1425 = v1020 (APK 35,7 Mo).

**🩹 04/12 05:30 : Ma journée, « Suivre une habitude » passe sous les boutons Repas, Bien-être, Digestion, Selles.** Au-dessus, ce lien vert se lisait comme le titre de la rangée, qui ne contient aucune habitude. Trouvé par une revue en captures de la version du jour (aucune autre ligne codable sans votre réponse : PROP-SIM-22 attend toujours). Android et iPhone (code partagé) ([capture](runs/captures/2026-12-04-0530/ma-journee-habitude-clair.png)). Un build iPhone, merge au run suivant. Release de #1425 = **v1020** (APK 35,7 Mo).

**🔀 04/12 04:30 : #1425 mergée : après votre note de digestion, la carte Confort digestif de l'Accueil se met à jour tout de suite.** main 02ed863 (Android et iPhone, code partagé), release de #1424 = v1019 (APK 35,7 Mo). Captures iPhone de l'Accueil lues, console sans erreur. Envois du 03/12 au soir partis (Alpha 21:50 UTC, examen bêta TestFlight 23:31). Constats des personas du 03/12 soldés, sauf la barre qui « recule » au 14ᵉ jour : elle attend votre réponse à PROP-SIM-22 (une seule échéance par objectif).

**🔀 04/12 03:30 : #1424 mergée : Tendances › Mois commence avec vos données.** main 2491e6c (Android et iPhone, code partagé). #1425 (la carte Confort digestif de l'Accueil suit votre note) remise sur main et « prête » : un build iPhone, merge au run suivant.

**🔀🩹 04/12 02:30 : #1423 mergée, le merge repasse ; la carte Confort digestif de l'Accueil suit votre note (POLISH-SIM-203).** main 13e0417, release **v1018** (APK 35,7 Mo) : le repère de calories « Plus tard », « Repas enregistré » qui redit le repas et la légende des hachures. Correctif du run : après avoir noté votre digestion depuis l'Accueil, la carte restait sur « Premier score dans 1 jour noté » alors qu'Objectifs montrait déjà le score ; elle se recalcule maintenant après chaque note (l'ouverture de l'Accueil reste sans calcul). Android et iPhone (code partagé). #1424 (Tendances › Mois) remise sur main et « prête » : un build iPhone, merge au run suivant ; ce travail est empilé dessus.

**🩹⛔ 04/12 01:30 : Tendances › Mois commence avec vos données (POLISH-SIM-206) ; merge de #1423 refusé.** Avec deux semaines de données, la vue Mois montrait trois semaines vides à gauche puis des courbes serrées. L'axe part maintenant du premier jour où une courbe affichée a une valeur (une semaine au moins). Android et iPhone (code partagé) ([capture sombre](runs/captures/2026-12-04-0130/tendances-mois-sombre.png)). #1423 a tous ses checks verts, build iPhone compris, et ses captures iPhone sont lues : 👉 la merger (squash), ou autoriser le merge pour la routine ; ce travail est empilé dessus.

**🩹⛔ 03/12 23:30 : la légende des barres hachurées se lit avant elles (POLISH-SIM-204) ; merge de #1421 refusé une 5ᵉ fois.** Dans Objectifs › Alimentation, une persona lisait « Rien à éviter » puis « Lactose −2,4 pt » avec une barre hachurée qu'elle ne comprenait pas : la légende « pas assez net » était tout en bas. Elle passe juste avant les lignes ([capture](runs/captures/2026-12-03-2330/legende-hachure.png)). Android et iPhone (code partagé). Ajoutée à la PR brouillon **#1423**. « Play — Alpha » a tourné, vert, à 21:50 UTC (cron de GitHub en retard ou du soir, à relever au run suivant). 👉 Merger #1421, #1422 puis #1423 (squash), ou autoriser le merge pour la routine : sans lui, chaque run empile sur la même chaîne.

**🩹⛔ 03/12 22:30 : « Repas enregistré » redit le repas (POLISH-SIM-202) ; merge de #1421 refusé une 4ᵉ fois.** Après un repas décrit ou refait, la confirmation n'avait qu'une coche et « Terminé » (relevé par deux personas à 20:30). Elle redit maintenant le nom du repas et ses calories. Android et iPhone (code partagé). Ajouté à la PR brouillon **#1423** (même chaîne, un seul build iPhone). **TestFlight du 03/12 parti** : build **1473.1473** envoyée à 20:39 UTC (le cron du soir repasse). 👉 Merger #1421, #1422 puis #1423 (squash), ou autoriser le merge pour la routine : sans lui, chaque run empile sur la même chaîne.

**🩹⛔ 03/12 21:30 : repère de calories, « Plus tard » (POLISH-SIM-205) ; merge de #1421 refusé une 3ᵉ fois.** La feuille « Votre repère de calories » n'avait qu'une sortie visible, « Ne pas compter les calories » (relevé par « Stressé et pressé » à 20:30). Un lien « Plus tard » la ferme sans rien régler, et elle ne revient pas ([capture](runs/captures/2026-12-03-2130/repere-calories-plus-tard.png)). Android et iPhone (code partagé). En PR brouillon **#1423** empilée sur #1422, elle-même sur #1421 : une seule chaîne, toutes vertes. 👉 Merger #1421, #1422 puis celle-ci (squash), ou autoriser le merge pour la routine. Crons du 02/12 au soir (TestFlight, Alpha) toujours pas partis à 20:30 UTC (CD-CRON-RETARD).

**🔧⛔ 03/12 19:30 : la consigne des personas ne peut plus partir incomplète (PERSONAS-OUTIL-7, #1421 prête, merge refusé par les permissions de la session).** Un petit outil écrit la consigne de chaque simulation (persona, matériel, moment, puis tout le brief) et la refuse s'il manque quelque chose ; deux agents étaient partis sans le brief le 02/12. Rien ne change dans l'app, aucun build iPhone ; tous les checks de #1421 sont verts, le run suivant la merge (ou vous, en squash). Release **v1016** (« Envoyer à nouveau » du rapport médecin) publiée. Envois du soir du 02/12 (TestFlight, Alpha) toujours pas partis à 18:30 UTC (CD-CRON-RETARD).

**💡⛔ 03/12 20:30 : deux personas du soir ; merge de #1421 refusé.** « Tout mesurer » (jour 14, iPhone seul) exporte sans peine mais lit trois choses contraires sur son confort digestif (Accueil « 13 sur 14 » juste après sa note, Objectifs déjà « 3,4/5 ») et « Rien à éviter » au-dessus de « Lactose −2,4 pt » (barre hachurée sans légende). « Stressé et pressé » (jour 14, Amazfit) trouve l'écran « Repas enregistré » vide (les deux personas l'ont relevé), la feuille du repère de calories sans « Plus tard », et ne peut pas tracer l'oxygène du sang que sa montre envoie. 9ᵉ persona troublée par les délais : **PROP-SIM-22 attend toujours votre réponse**. Étapes POLISH-SIM-202 à 206, PROP-SIM-24 ([synthèse](simulations/2026-12-03-2030-synthese.md)). #1421 (outil des personas, 12 checks verts, pas de build iPhone) reste prête : 👉 la merger (squash), puis la PR de ce run, ou autoriser le merge pour la routine. Crons du 02/12 au soir (TestFlight, Alpha) toujours pas partis à 19:35 UTC.

**🔀 04/12 00:30 : #1421 et #1422 mergées, le merge repasse ; TestFlight 1473.1473 chez « Testeurs Halcya ».** main 7abd168 (release **v1017** pour #1421, APK 35,7 Mo). #1423 (repère de calories « Plus tard », « Repas enregistré » qui redit le repas, légende des hachures : POLISH-SIM-205, 202, 204) remise sur main et passée en « prête » : un build iPhone, merge au run suivant. 1473.1473 approuvée par Apple dès la soumission ; 1462.1462 et 1444.1444 expirées (1244.1244 reste attachée à votre soumission App Store). Les envois du soir sont partis : TestFlight à 20:34 UTC, Alpha **101472** (main b5dbbec, avec #1419) à 21:50 UTC, en examen chez Google.

**🔀 03/12 18:30 : #1419 mergée (main b5dbbec) : après « Créer le PDF », « Envoyer à nouveau » rouvre le partage du même fichier.** Build iPhone vert (34 min de Mac), capture iPhone du rapport lue (le bouton sous « … est aussi dans l'app Fichiers »), console sans erreur ; émulateurs Android verts. Elle part avec l'Alpha et la build TestFlight du soir, si les crons de GitHub partent : ceux du 02/12 au soir ne sont toujours pas partis à 17:35 UTC (CD-CRON-RETARD).

**🩹 03/12 17:30 : rapport médecin, « Envoyer à nouveau » (POLISH-SIM-201, mergée à 18:30).** Après « Créer le PDF », si vous avez fermé la fenêtre de partage, un bouton la rouvre avec le même fichier, sans le recréer (Android et iPhone ; rien ne change dans un navigateur). Un build iPhone, merge au run suivant. Envois du soir du 02/12 (TestFlight, Alpha) toujours pas partis à 16:35 UTC ; « Votre avis » de ce matin est parti à l'heure.

**🔀 03/12 16:30 : #1417 mergée (main b2c6800, release v1015, APK 35,7 Mo) : un jour où vous n'avez noté que vos selles compte partout.** Build iPhone vert du premier coup (28 min de Mac), captures iPhone de Tendances et d'Accueil lues, console sans erreur. Elle part avec l'Alpha et la build TestFlight du soir, si les crons de GitHub partent : ceux du 02/12 au soir ne sont toujours pas partis à 15:35 UTC (CD-CRON-RETARD).

**🩹 03/12 15:30 : vos selles comptent comme un jour noté (POLISH-SIM-199) ; #1416 mergée.** Une persona voyait « Premier score dans 1 jour noté » sur la page Confort digestif et déjà un score dans Objectifs : reproduit, les deux comptaient le même nombre (elle avait noté entre les deux, ce qui relève de la barre qui « recule », PROP-SIM-22). Mais un vrai double compte existait : un jour où vous n'avez noté que vos selles comptait pour les pistes et pas pour Objectifs ni Ma journée. Il compte maintenant partout. En PR, un build iPhone, merge au run suivant.

**🔀 03/12 14:30 : #1415 mergée (main 482a4c2, release v1014, APK 35,7 Mo) : si vous suivez votre digestion, Tendances s'ouvre sur deux courbes, bien-être et confort digestif.** Le build iPhone relancé au run précédent était tombé sur une panne passagère de npm sur le Mac de GitHub (rien dans le code) : relancé, vert en 35 min ; captures iPhone de Tendances lues en clair et sombre, console sans erreur. Elle part avec l'Alpha et la build TestFlight du soir. Crons du soir du 02/12 toujours pas partis à 13:30 UTC.

**🔁 03/12 13:30 : build iPhone de #1415 relancé.** Au passage en « prête », le build iPhone de #1415 a été annulé puis sauté (aucun build Mac fait sur la PR) ; le compte rendu de ce run le relance, merge au run suivant une fois la capture iPhone de Tendances lue. Crons du soir du 02/12 (TestFlight, Alpha) toujours pas partis à 12:30 UTC ; l'Alpha 101462 en examen vient du cron du 01/12. Release **v1013** (#1414, APK 35,7 Mo) publiée. POLISH-SIM-201 relu : sur le téléphone, la feuille de partage s'ouvre déjà après « Créer le PDF ».

**🔀 03/12 12:30 : #1414 mergée (main 429897b) : après une note de ventre « Douleur », Pilou est « près de vous ».** Captures lues des deux côtés (Accueil Android avec la douleur, Accueil iPhone clair et sombre du build de la PR). **#1415 (POLISH-SIM-200, Tendances ouvre aussi la digestion) remise sur main et passée en « prête »** : un build iPhone, merge au run suivant. Envois du soir du 02/12 (TestFlight 21:20, Alpha 23:45) toujours pas partis à 11:35 UTC (CD-CRON-RETARD).

**🔀🩹 03/12 11:30 : #1413 mergée (release v1012, APK 35,7 Mo), le merge repasse.** main reçoit la puce « Poids · dès 3 pesées » de Tendances et la feuille du repère de calories qui prévient (POLISH-SIM-193, 195) ; #1412 fermée. #1414 (Pilou « près de vous » après une douleur) remise sur main et passée en « prête » : un build iPhone, merge au run suivant. **En PR (POLISH-SIM-200)** : si vous suivez votre digestion, Tendances s'ouvre sur deux courbes, bien-être et confort digestif ([capture](runs/captures/2026-12-03-1130/tendances-digestion-deux-courbes.png)). Relevé de l'examen bêta iPhone encore refusé par les permissions ; crons du soir du 02/12 toujours pas partis à 10:30 UTC.

**🩹⛔ 03/12 10:30 : Pilou reste près de vous après une douleur (POLISH-SIM-197) ; merge de #1413 refusé.** Une persona notait « Douleur » un soir de crise et voyait Pilou « ravi », la jauge en hausse. Comme après une note de bien-être « Bof » ou « Difficile », Pilou dit maintenant « Près de vous » et la note de douleur ne fait pas monter la jauge (Accueil et widget). En PR brouillon empilée sur #1413 (pas de build Mac tant que #1412 et #1413 attendent). Le relevé de l'examen bêta iPhone (lecture seule) a aussi été refusé. 👉 Merger #1413 (squash ; elle contient #1412, à fermer ensuite), ou autoriser le merge pour la routine : 8 runs de suite bloqués.

**🩹⛔ 03/12 09:30 : le repère de calories prévient (POLISH-SIM-195) ; merge de #1412 refusé une 7ᵉ fois.** Une persona voyait « Encore 1 chose » passer à « Encore 2 choses » juste après avoir choisi son repère : sans repère, un repas suffit à cocher « Calories du jour » ; avec un repère, la ligne attend 90 %. La feuille du repère le dit maintenant. En PR empilée sur #1412. Crons du soir du 02/12 toujours pas partis à 08:35 UTC. 👉 Merger #1412 puis la PR de ce run (squash), ou autoriser le merge pour la routine.

**💡⛔ 03/12 08:30 : une persona du matin ; merge de #1412 refusé une 6ᵉ fois.** « Ventre, sans technique » (jour 14, Galaxy Watch) note son ventre, ses repas et crée le PDF, mais ne sait pas quoi éviter : trois délais différents le même matin (« dans 15 jours », « premier score dans 1 jour », « pistes au 28e ») et une barre qui semble reculer au 14e jour. 8ᵉ persona troublée par les délais : **PROP-SIM-22 attend votre réponse**. Étapes POLISH-SIM-198 à 201 ([synthèse](simulations/2026-12-03-0830-synthese.md)). Crons du soir du 02/12 toujours pas partis à 07:35 UTC. 👉 Merger #1412 à la main (squash), ou autoriser le merge pour la routine.

**⛔ 03/12 07:30 : merge de #1412 refusé une 5ᵉ fois par les permissions de la session** (à jour sur main ; le job émulateur Android 15 de son dernier commit, journal seul, est annulé, tous les autres checks verts). Rien contourné. « Votre avis » est parti ce matin ; TestFlight et l'Alpha du 02/12 au soir pas encore partis à 06:30 UTC. 👉 Merger #1412 à la main (squash), ou autoriser le merge pour la routine.

**⛔ 03/12 06:30 : merge de #1412 refusé une 4ᵉ fois par les permissions de la session** (verte, à jour sur main). Rien contourné. Les envois du soir du 02/12 (TestFlight 21:20, Alpha 23:45) ne sont toujours pas partis à 05:30 UTC : les crons de GitHub ont près de 20 h de retard (ceux du 01/12 sont partis le 02/12 entre 16:11 et 17:52 UTC). 👉 Merger #1412 à la main (squash), ou autoriser le merge pour la routine.

**⛔ 03/12 04:30 : merge de #1412 refusé une 2ᵉ fois par les permissions de la session** (toujours verte, à jour sur main). Rien contourné. Les envois du soir du 02/12 (TestFlight, Alpha) ne sont pas encore partis à 03:30 UTC (retard habituel des crons). 👉 Merger #1412 à la main (squash), ou autoriser le merge pour la routine.

**⛔ 03/12 03:30 : merge de #1412 refusé par les permissions de la session** (POLISH-SIM-193, tous checks verts, captures Android et iPhone de Tendances lues). Rien contourné. **Propriétaire** : merger #1412 (squash) ou laisser le run suivant réessayer.

**✅ 03/12 02:30 : #1411 mergée** (release **v1011**, APK 35,7 Mo) : le repère de calories dit « pour garder votre poids » et le détail d'un jour de Tendances compte ses notes de digestion ; #1410 fermée (contenu repris). **En PR (POLISH-SIM-193)** : dans Tendances, toucher « Poids · dès 3 pesées » dit combien de pesées vous avez ce mois-ci et mène à « Noter mon poids ». Merge au run suivant, après le build iPhone. Le relevé de l'examen bêta iPhone (lecture seule) a été refusé par les permissions : 1462.1462 toujours en examen d'après le dernier relevé.

**🩹 03/12 01:30 : test daté réparé dans #1411** (la période de lancement finie à 23:00 UTC faisait échouer un test de l'accueil ; main aurait viré au rouge au prochain push). 👉 #1411 doit entrer sur main avant tout autre merge.

**⛔ 03/12 00:30 : merge de #1411 refusé une 2ᵉ fois par les permissions de la session** (3ᵉ run de suite bloqué). Rien contourné, rien de neuf à livrer ; main vert. 👉 Merger #1411 à la main (squash, puis fermer #1410), ou autoriser le merge pour la routine. Période de lancement play finie à 23:00 UTC ; les 3 testeurs actifs gardent Gold jusqu'au 27/12.

**⛔ 02/12 23:30 : merge de #1411 refusé par les permissions de la session** (elle contient #1410 : repère de calories et « · 2 notes » dans Tendances › Jour). Tous ses checks verts dont le build iPhone (35 min), à jour sur main, capture iPhone de Tendances › Jour lue, console sans erreur. 👉 Merger #1411 à la main (puis fermer #1410, devenue vide), ou autoriser le merge pour la routine. Période de lancement play terminée ce soir à 23:00 UTC ; les 3 testeurs inscrits gardent Gold jusqu'au 27/12.

**⛔ 02/12 22:30 : merge de #1410 refusé par les permissions de la session** (repère de calories : « pour garder votre poids », « de 50 en 50 » ; tous les checks verts, à jour sur main, feuille regardée en capture). 👉 À merger à la main, ou autoriser le merge pour la routine. **En PR, empilée sur #1410 (POLISH-SIM-196)** : dans Tendances, le détail d'un jour avec deux notes de digestion dit « noté « douleur » · 2 notes » au lieu d'en taire une. 1462.1462 en examen bêta chez Apple depuis 20:31 UTC ; Alpha et TestFlight du soir attendus par les crons.

**🔧 02/12 21:30 : les gestes de la routine repassent.** #1409 mergée (journal). **Build iPhone 1462.1462 ajoutée à « Testeurs Halcya » et soumise à l'examen bêta d'Apple** : plus besoin de le faire vous-même. Dernier relevé de Gold prolongé lu : les 3 mêmes testeurs, déjà inscrits jusqu'au 27/12 (P44-2b soldée). **En PR (POLISH-SIM-194)** : la feuille « Votre repère de calories » dit « pour garder votre poids » et « de 50 en 50 » (au lieu de « par pas de 50 », lu comme des pas). Merge au run suivant, après le build iPhone.

**💡 02/12 20:30 : deux personas du soir** (« Ventre et données » J14, « Prendre soin de soi » J45, téléphone seul) : le poids ne se note pas sans passer par le repère de calories et la puce « Poids · dès 3 pesées » ne mène nulle part ; « 2 250 kcal » ne dit pas que c'est pour garder son poids ; deux notes digestives le même jour n'en montrent qu'une ; Pilou « ravi » juste après une note « douleur ». Étapes POLISH-SIM-193 à 197 et une proposition « poids » (PROP-SIM-23) ([synthèse](simulations/2026-12-02-2030-synthese.md)). ⛔ Merge de #1409 (journal seul, verte) refusé une 2e fois par les permissions : 👉 à merger à la main, ou autoriser le merge pour la routine.

**📝 02/12 19:30 : l'Alpha est partie** (cron du 01/12, +18 h) : la version **101462** (avec la note du jour dans Tendances › Jour) est sur la piste des testeurs Android, en examen chez Google. ⛔ **4e refus** du lancement de la soumission bêta de la build iPhone 1462.1462 : 👉 onglet Actions → « TestFlight — examen bêta (soumission) » → Run workflow sur main (champ build vide).

**⛔ 02/12 18:30 : 3e refus du lancement de la soumission bêta de la build iPhone 1462.1462** (permissions de la session, rien contourné). 👉 Même geste qui débloque : onglet Actions → « TestFlight — examen bêta (soumission) » → Run workflow sur main (champ build vide). Le dernier relevé P44 du 02/12 (Gold prolongé) demande un déploiement du relais, refusé de la même façon : les 3 testeurs actifs déjà inscrits gardent Gold jusqu'au 27/12.

**⛔ 02/12 17:30 : la soumission de la build iPhone 1462.1462 à l'examen bêta est refusée une 2e fois par les permissions de la session.** 👉 Geste qui débloque : onglet Actions → « TestFlight — examen bêta (soumission) » → Run workflow sur main (champ build vide), ou autoriser ce lancement pour la routine. Le cron TestFlight du 01/12 est parti avec 19 h de retard, sans rien envoyer de neuf.

**⛔ 02/12 16:30 : release v1010 publiée (APK 35,7 Mo) ; build iPhone 1462.1462 envoyée à Apple, mais sa soumission à l'examen bêta a été refusée par les permissions de la session.** Rien contourné : le run suivant la relance (ou vous, onglet Actions, « TestFlight — examen bêta (soumission) » sur main), puis expire les anciennes builds.

**✅ 02/12 15:30 : #1405 mergée** : dans Tendances › Jour, un jour noté sans lecture du visage qui compte montre votre note (« votre note ») au lieu de l'estimation lissée. **Build iPhone du jour lancée à la main** (le cron du 01/12 au soir n'est jamais parti) : elle embarque les corrections d'aujourd'hui et sera ajoutée à « Testeurs Halcya » dès qu'Apple l'aura traitée. L'Alpha repartira au cron de ce soir. POLISH-SIM-191 soldée sans code (les jours sans mesure sont déjà plus clairs dans les barres d'Objectifs).

**⛔ 02/12 14:30 : #1405 prête, merge refusé par les permissions de la session.** Tous les checks verts, à jour sur main (5990cb8), capture iPhone de Tendances › Jour lue (« 3,4/5 · votre note », console sans erreur). Rien contourné : à merger telle quelle au run suivant, ou à la main. Aucun run `schedule` depuis « Votre avis » (02/12 00:23 UTC) : envois du soir du 01/12 toujours pas partis à 13:30 UTC (CD-CRON-RETARD).

**🔀 02/12 13:30 : #1403 mergée** (release **v1009**, APK 35,7 Mo) : pendant la visite, l'exemple d'Objectifs montre sa carte Confort digestif. **En PR (POLISH-SIM-188)** : dans Tendances › Jour, un jour que vous avez noté affiche votre note telle que vous l'avez donnée (« 2 », plus « 2,2 » estimé avec les jours voisins) ; la courbe garde l'estimation. Même chose pour le confort digestif (« douleur » = 1). Merge au run suivant, après le build iPhone. Envois du soir du 01/12 (TestFlight, Alpha) toujours pas partis à 12:30 UTC (+15 h et +13 h, CD-CRON-RETARD).

**⛔ 02/12 12:30 : merge de #1403 refusé une 2ᵉ fois par les permissions de la session.** Rien contourné ; #1403 reste prête (checks verts, à jour sur main). Envois du soir du 01/12 toujours pas partis à 11:30 UTC.

**⛔ 02/12 11:30 : #1403 prête (exemple de la visite dans Objectifs), merge refusé par les permissions de la session.** Tous ses checks sont verts et les captures des deux côtés lues ; le run suivant la merge telle quelle. Release **v1008** (#1402) publiée. Envois du soir du 01/12 toujours pas partis à 10:35 UTC.

**🔧 02/12 10:30 : #1402 mergée** (fiche Sommeil en médianes, carte Agir « Pas encore de piste à essayer »), captures iPhone de l'Accueil et de la fiche Sommeil regardées. **En PR (POLISH-SIM-192)** : pendant la visite, l'exemple d'Objectifs montre sa carte Confort digestif au lieu de dire « Vos notes de digestion (14 jours) sont gardées » quand vous n'avez pas choisi cet objectif. Merge au run suivant, après le build iPhone. Envois du soir du 01/12 (TestFlight, Alpha) toujours pas partis à 09:35 UTC (CD-CRON-RETARD).

**🔧 02/12 09:30 : deux corrections des personas en PR (POLISH-SIM-189, 190).** Fiche Sommeil d'Objectifs : « Soirs avec écran après 22 h » et « Autres soirs » sont comptés comme « d'habitude » (médiane), une nuit coupée ne fausse plus le chiffre. Accueil : sans piste, la carte Agir dit « Pas encore de piste à essayer » au lieu de mener à « Rien en cours ». Un seul build iPhone pour les deux ; merge au run suivant. Envois du soir du 01/12 toujours pas partis à 08:35 UTC.

**✅ 02/12 02:30 : #1394 mergée (CI-ECO-RELAIS)** : changer seulement les dates de Gold offert ou les tests du relais ne coûte plus une heure de build iPhone. main vert (Tests et émulateur). Les envois du soir du 01/12 (TestFlight, Alpha) ne sont toujours pas partis à 01:35 UTC : les crons GitHub partent avec 4 à 13 h de retard ; les runs du matin vérifient et ajoutent la build iPhone à « Testeurs Halcya ». Pas de PR de code (Mac : 5,8 h par jour cette semaine, cible 3 h).

**💡 02/12 08:30 : deux personas du matin.** « Tout mesurer » (jour 1, Android seul) et « Stressé et pressé » (jour 45, Galaxy Watch) : toutes deux voient leur note du jour affichée avec un autre chiffre (2 → 2,2), la fiche Sommeil mêle médiane et moyennes, la carte Agir de l'Accueil mène à « Rien en cours » ; nouvelles étapes POLISH-SIM-188 à 192 ([synthèse](simulations/2026-12-02-0830-synthese.md)). Une 4ᵉ persona cherche le cœur et l'oxygène de sa montre dans Tendances (« go courbes », plus bas). Le test d'émulateur Android 15 de main est tombé deux fois sans changement de code (émulateur déconnecté) : relancé. Envois du soir du 01/12 toujours pas partis.

**📝 02/12 07:30 : relevé du matin.** main vert, aucune PR « [Auto] » ouverte. Les envois du soir du 01/12 (TestFlight, Alpha) ne sont toujours pas partis à 06:30 UTC (+10 h et +8 h), ni « Votre avis » de ce matin ; les runs suivants les surveillent et ajoutent la build iPhone à « Testeurs Halcya » dès qu'Apple l'a traitée. Pas de code (réponses attendues plus bas).

**📝 02/12 06:30 : relevé du matin.** main vert, aucune PR « [Auto] » ouverte. Les envois du soir du 01/12 (TestFlight, Alpha) ne sont toujours pas partis à 05:30 UTC (+9 h et +7 h) ; les runs suivants les surveillent et ajoutent la build iPhone à « Testeurs Halcya » dès qu'Apple l'a traitée. Pas de build Mac depuis 00:32 UTC. Pas de code (réponses attendues plus bas).

**📝 02/12 05:30 : relevé du matin.** main vert, aucune PR « [Auto] » ouverte. Les envois du soir du 01/12 (TestFlight, Alpha) ne sont toujours pas partis à 04:30 UTC ; les runs suivants les surveillent et ajoutent la build iPhone à « Testeurs Halcya » dès qu'Apple l'a traitée. Mac : 4,1 h par jour depuis lundi. Pas de code (réponses attendues plus bas).

**📝 02/12 04:30 : relevé de nuit.** main vert, aucune PR « [Auto] » ouverte. Les envois du soir du 01/12 (TestFlight, Alpha) ne sont toujours pas partis à 03:35 UTC ; seul « Votre avis » du 01/12 est parti (02/12 00:23 UTC, +18,6 h). Heures de Mac de la semaine : **12,2 h en 3 jours, 4,1 h par jour** (30/11 6,6 h ; 01/12 5,0 h ; 02/12 0,6 h à 03:30 UTC), en baisse. Pas de code : les restes attendent vos réponses (PROP-SIM-20, PROP-SIM-22, « go courbes »).

**📝 02/12 03:30 : relevé de nuit.** Le compte rendu du run de 02:30 est sur main (#1395). Les envois du soir du 01/12 (TestFlight, Alpha) ne sont toujours pas partis à 02:35 UTC ; les runs du matin vérifient. Pas de code cette nuit (heures de Mac).

**🔧 02/12 01:30 : CI plus économe (CI-ECO-RELAIS, en PR).** Changer seulement les dates de la période de lancement (`relay/src/launch-period.json`) et les tests du relais ne relance plus une heure de build iPhone : ces fichiers ne servent qu'au relais, toujours testé par « Tests ». Le 01/12, #1391 (Gold prolongé au 27/12) aurait évité ce build. Envois du soir du 01/12 toujours pas partis à 00:30 UTC (retard des crons GitHub).

**📝 02/12 00:30 : rien de neuf à livrer cette nuit.** main est vert (release **v1007**, APK 35,7 Mo). Les envois du soir du 01/12 (TestFlight 21:20, Alpha 23:45) ne sont pas encore partis à 00:35 : aucun cron GitHub n'a démarré depuis le 01/12 midi (« Votre avis » du 01/12 matin non plus). Ils partent d'habitude avec 4 à 13 h de retard ; les runs du matin vérifient. Pas de PR de code (5,8 h de Mac par jour cette semaine, cible 3 h ; les restes attendent vos réponses plus bas).

**✅ 01/12 23:30 : Gold prolongé au 27/12 pour les 3 testeurs actifs, en place (#1391 mergée, relais redéployé).** Le relevé frais du déploiement (22:08 UTC) ne trouve personne d'autre : les 3 installations qui ont analysé un repas (63, 4 et 7 repas) garderont Gold après la fin de la période commune ce soir minuit ; les autres repassent en gratuit le 03/12. Un dernier relevé sera lu le 02/12 avant minuit. Pas de nouvelle PR de code ce run : la semaine en est déjà à **5,8 h de Mac par jour** (30/11 6,6 h, 01/12 5,0 h ; cible 3 h). Envois du soir (TestFlight 21:20, Alpha 23:45) pas encore partis à 23:35 (retard habituel des crons GitHub).

**✅ 01/12 22:30 : les merges repassent. #1389 mergée** (quand vous décrivez un repas sans photo, « Nouveau repas » n'est plus écrit deux fois). De 13:30 à 21:30, huit runs ont vu leur merge refusé par les permissions de la session (comptes rendus dans `runs/`, rien contourné). **Gold prolongé au 27/12 (P44-2b), en PR** : les 3 installations qui ont analysé un repas pendant le test sont inscrites dès ce soir dans le relais ; le run du 02/12 ajoutera les éventuels nouveaux d'après le relevé frais, avant 23:00 UTC. Le lancement manuel de « Relais — déploiement » reste refusé ; le merge de la PR redéploie le relais de lui-même.

**🔧 01/12 12:30 : #1388 mergée** (le résultat d'un repas tient en une ligne sous « Ingrédients détectés »). **L'Alpha du 30/11 est partie** à 12:15 (versionCode 101443, en examen chez Google). **Build iPhone 1444.1444 validée par Apple** et chez les testeurs ; 1424.1424 expirée (1244.1244, celle de la soumission App Store, gardée). **En PR** : quand vous décrivez un repas sans photo, « Nouveau repas » n'est plus écrit deux fois. Merge au run suivant, après le build iPhone.

**🔧 01/12 11:30 : le résultat d'un repas est plus court (R29-REPAS-ANCIENNE-PAGE, en PR)** : après l'analyse d'une photo ou d'une description, une seule ligne sous « Ingrédients détectés » (« Estimation de l’IA : vérifiez les grammes avant d’enregistrer. ») au lieu d'une étiquette et de trois lignes d'avertissement. Merge au run suivant, après le build iPhone. L'Alpha du 30/11 n'est toujours pas partie à 10:45 UTC (CD-CRON-RETARD) ; la build iPhone 1444.1444 attend l'avis d'Apple.

**✅ 01/12 10:30 : #1386 mergée** (pendant un essai sur les pas, la carte de l'essai de l'Accueil dit « jour avec : 462 pas jusqu’ici »). **Build iPhone 1444.1444** (lancée à la main à 09:40) envoyée chez Apple ; ajoutée à « Testeurs Halcya » et **soumise à l'examen bêta** d'Apple. Les crons du 30/11 au soir commencent à partir (TestFlight à 10:24, +13 h) ; l'Alpha du 30/11 n'est pas encore partie. Pas de nouvelle PR de code ce run (heures de Mac).

**🔧 01/12 09:30 : POLISH-SIM-182b en PR** : pendant un essai sur les pas, un jour « avec », la carte de l'essai sur l'Accueil dit où vous en êtes (« Faire au moins 8 200 pas · jour avec : 462 pas jusqu’ici »). Merge au run suivant, après le build iPhone. **« iOS — TestFlight » lancé à la main** sur main (le cron du 30/11 au soir n'est jamais parti) : plus besoin de le faire vous-même. L'Alpha repartira au cron de ce soir.

**✅ 01/12 08:30 : #1384 mergée** (release **v1003**, APK 35,7 Mo) : sans repas noté ni repère, « Calories du jour » n'affiche plus « 0 kcal ». ⚠️ **Les crons GitHub du dépôt partent de plus en plus tard** (pas perdus : +8,8 h le 29/11, +11,7 h le 30/11 pour le résumé « Votre avis ») ; à 08:35, ni TestFlight ni l'Alpha du 30/11 au soir ne sont partis. Si vous voulez la build iPhone ce matin : Actions → « iOS — TestFlight » → Run workflow (main). **Pour l'orchestrateur** : autoriser le run de 23:30 à lancer les envois du soir quand le cron n'est pas parti (CD-CRON-RETARD, BACKLOG).

**🔧 01/12 07:30 : POLISH-SIM-187 en PR** : sans repas noté ni repère, « Calories du jour » n'affiche plus « 0 kcal » dans Ma journée. ⚠️ **Aucun envoi du 30/11 au soir n'est parti** (ni TestFlight, ni Alpha, ni fiche : aucun cron GitHub depuis le 30/11 18:27, alors que GitHub se dit en bonne santé). Le lancement manuel de TestFlight a été refusé par les permissions de cette session : **si vous voulez la build iPhone ce matin**, Actions → « iOS — TestFlight » → Run workflow (main), 1 clic. L'Alpha repartira au cron de ce soir.

**✅ 01/12 06:30 : #1382 mergée** : le matin, vos pas dans « Vos données du jour » disent « jusqu'ici · d'habitude … par jour ». ⚠️ L'Alpha et la build TestFlight du 30/11 au soir n'étaient pas encore parties à 06:40 (retard des crons GitHub plus long que d'habitude) : le prochain run vérifie, et lance TestFlight à la main s'il le faut.

**🔧 01/12 05:30 : #1380 mergée** (pendant l'accueil, la ville de la météo se choisit sur place) après trois refus de merge par les permissions de la session (01:30 à 04:30). **POLISH-SIM-127c en PR** : le matin, vos pas dans « Vos données du jour » disent « jusqu'ici · d'habitude 7 181 par jour », pour ne plus se lire comme un retard. Merge au run suivant, après le build iPhone.

**🔧 01/12 00:30 : POLISH-SIM-181 en PR** : après une note « Bof » ou « Difficile », la jauge « Humeur de Pilou » ne monte plus (elle se lisait comme votre forme) ; elle reste « Près de vous » et les autres gestes du jour la font monter. Merge au run suivant, après le build iPhone. Release v999 (#1376, APK 35,7 Mo) publiée ; Alpha et build TestFlight du soir pas encore parties à 00:30 (retard habituel des crons GitHub).

**🔧 01/12 02:30 : #1378 mergée** (la jauge de Pilou ne monte plus sur une note « Bof » ou « Difficile ») : elle part avec l'Alpha et la build TestFlight de cette nuit (crons du soir pas encore partis à 02:35). **POLISH-SIM-183 en PR** : à l'accueil, si le téléphone ne donne pas la position, la ville de la météo se choisit sur place au lieu d'un renvoi à Sources ; merge au run suivant, après le build iPhone.

**✅ 30/11 23:30 : #1376 mergée** (POLISH-SIM-184) : dans Paramètres › Calories du jour, « Proposer un repère » demande d'abord votre profil s'il manque (ou « Choisir un nombre »), au lieu de partir de valeurs par défaut. Avec #1375, elle part dans l'Alpha et la build TestFlight du soir (crons de 21:20 et 23:45 pas encore partis à 23:45, retard habituel de GitHub).

**🔧 30/11 22:30 : #1375 mergée** (la feuille du repère de calories ne s'ouvre plus derrière « Ma digestion ») : elle part avec l'Alpha et la build TestFlight du soir. **POLISH-SIM-184 en PR** : dans Paramètres, « Proposer un repère » demande d'abord votre profil s'il manque, au lieu de partir de valeurs par défaut ; merge au run suivant, après le build iPhone.

**✅ 30/11 20:30 : #1373 mergée** (release **v997**) : la cible d'un essai part de l'habitude de l'Accueil. Elle partira avec l'Alpha et la build TestFlight du soir. **Nouveau à décider : PROP-SIM-22** (une seule échéance par objectif, plus bas).

**👉 Prochaine action du propriétaire (18/11) : recruter au moins 8 testeurs de plus (viser 11 de plus, 15 au total).**
Le tableau de bord Play compte **4 inscrits sur 12** (dernier relevé connu) ; l'accès à la production viendra 14 jours
après le 12ᵉ. **Tout est prêt** dans [`INVITATION-TESTEURS.md` § 0](INVITATION-TESTEURS.md) : un message aux 4
inscrits, un SMS court pour un proche, un message de groupe, un post de communauté, les 3 liens dans l'ordre.
⚠️ Gold est offert jusqu'au 2/12 : si le 12ᵉ s'inscrit après le 18/11, dites « prolonge Gold jusqu'au … ». Dites le
nombre d'inscrits quand vous le voyez.

**👉 PI2 prête (depuis le 22/11 06:30) : soumission App Store de la refonte.** La version **893** a la build
**1244.1244** (validée par Apple pour « Testeurs Halcya »), les notes pour l'examen revues, la publication manuelle.
Dites à Claude dans Chrome « fais la mission PI2 » ([`PI2.md`](../iphone/journal/missions/PI2.md)) : il range les
trois abonnements dans le brouillon et s'arrête devant **Submit for Review** ; ce bouton est le vôtre (5 min en tout).
Si une build plus récente a été attachée d'ici là, ce résumé le dira.

**👉 Aujourd’hui lundi 30/11 (2 min) : prévenir les testeurs de la fin de Gold offert (2/12).** Message prêt à
copier : [`INVITATION-TESTEURS.md`, message E](INVITATION-TESTEURS.md) (au groupe des testeurs). Il dit que Gold continue
jusqu'au 27/12 pour ceux qui ont analysé un repas, ce qui reste gratuit, les prix, et leur demande surtout de **rester
inscrits** : sans ça, le décompte des 14 jours de Google ne pourra jamais aboutir. Si vous dites « prolonge Gold »
d'ici là, ne l'envoyez pas : la routine le réécrit avec la nouvelle date.

**Ensuite, 1 minute (P51)** : la Sécurité des données Google déclare maintenant « Infos de santé » pour la photo des
selles, comme Apple. Actions → « Play — sécurité des données » → Run workflow (main).

**⚠️ Heures de Mac de S48 (bilan complet, 23 → 29/11) : 62,4 h, environ 8,9 h par jour pour une cible de 3 h.**
Par jour : 23/11 8,6 h ; 24/11 10,4 h ; 25/11 7,4 h ; 26/11 6,9 h ; 27/11 8,6 h ; 28/11 11,4 h ; 29/11 9,0 h. Par
origine : builds de PR 55,7 h (208 jobs), builds du soir et TestFlight 6,6 h (14 jobs), lancement manuel 0,1 h. Moins
de la moitié de S47 (147,6 h), toujours près de trois fois la cible. **Décision toujours à prendre (orchestrateur ou
propriétaire)**, la routine ne change pas seule la règle « build iOS sur simulateur avant tout merge qui change le code
embarqué » : (1) build iOS de PR seulement quand la PR touche `iphone/` ou le code natif, le code web partagé étant
vérifié par le build du soir sur main ; ou (2) regrouper les petits correctifs de plusieurs runs dans une même PR (au
plus 6 builds de PR par jour). Relevé en 20 s : [`outils/heures-mac.sh`](outils/heures-mac.sh).

**Où en est Halcya**

| | Android (Google Play) | iPhone (App Store) |
|---|---|---|
| Dernière version | release **v1063** (#1482, 06/12 19:30, APK 35,7 Mo) ; test interne à chaque merge ; Alpha : version du 05/12 (ddc10c9) partie le 06/12 à 03:30 UTC | **1521.1521** soumise le 06/12 à 02:30 UTC, approuvée, chez « Testeurs Halcya » ; 1497.1497 expirée le 06/12 ; **1244.1244** (refonte) reste attachée à la version **893** pour votre soumission |
| Où l'installer | Play Store, test fermé | TestFlight : groupe interne et groupe « Testeurs Halcya » |
| Parité des fonctions | référence | **70 %** (33 sur 47, [`PARITE.md`](../iphone/journal/PARITE.md)) ; plus aucun correctif propre à l'iPhone ; `overlay/` ne garde que les notes de Nouveautés de l'iPhone (FUSION-3 : reste `ios/` → `app/ios/`) |

**🧸 Refonte « Compagnon »** : étapes 1 à 7 faites (4 onglets, Ma journée, accueil en 4 temps, Objectifs, Données sur
Tendances, Nunito et fond crème) ; étapes 8 à 14 livrées pendant le sprint du 16-17/11 (scène 3D, Pilou, bulles, vie,
monde, Studio à la main), restes au [`BACKLOG.md`](BACKLOG.md) ; **étape 15 (selfie) écrite mais éteinte partout**
jusqu'à vos déclarations (P49 et PI3). Rien n'est encore mesuré sur un vrai téléphone. La semaine passée a servi au
polissage (personas) et à la soumission App Store ; cette semaine : vos retours sur la version des testeurs d'abord,
puis la fin de FUSION-3 et les restes de la refonte.

**Toujours en attente de vous**
- **Calories du jour (R29-REPAS-CALORIES, 29/11, votre « oui, calories »)** : 2e partie codée le 30/11 à 00:30, **mergée à 01:30 (#1362)** : au premier repas noté sans repère, une feuille « Votre repère du jour » le propose une fois (profil et pas, − et + par 50 ; sans profil, sexe, âge, taille et poids, ou un nombre directement ; « Ne pas compter les calories » à égalité). 1re partie codée le 29/11 à 22:30 (carte « Calories du jour », bulle de l'Accueil, Paramètres › « Calories du jour » avec « Proposer un repère »), **mergée le 29/11 à 23:30 (release v989), dans l'Alpha de ce soir si l'envoi de 23:45 part après le merge**. Les deux parties partent dans l'Alpha et sur TestFlight cette nuit (envois du soir pas encore partis à 01:40). Pour ajuster, une phrase suffit (le seuil de 90 %, le repère, la case « Compter mes calories »).
- **Plus de rappels (R29-NOTIF-PLUS, 29/11)** : 1re partie **mergée le 30/11 à 03:30 (#1364)** : la fin de l'accueil propose « Un rappel le soir ? » (« Activer » / « Plus tard »). Rythme proposé au [`BACKLOG.md`](BACKLOG.md) : la note du soir proposée à la fin de l'accueil, un rappel à 13:30 si rien n'est noté (2 par jour au plus), et après une absence trois rappels à J+3, J+7 et J+14, puis plus rien. **2e partie codée le 30/11 à 05:30** : rappel discret à 13:30 si rien n'est noté ce jour-là (ni repas ni bien-être), seulement quand la note du soir est allumée ; « Rappel à 13 h 30 » se coupe seul dans Paramètres › Rappels (**mergée le 30/11 à 06:30, #1367**). **3e partie codée le 30/11 à 07:30** : quand la note du soir est éteinte, un rappel discret vers 19 h après 3, 7 et 14 jours sans ouvrir l'app (« Pilou garde votre place. », avec le nom que vous avez choisi), puis plus rien ; « Après quelques jours sans venir » se coupe dans Paramètres › Rappels (**mergée le 30/11 à 08:30, #1369** : les trois parties sont faites, Android et iPhone). Pour changer le rythme : « NOTIF-PLUS : … ».
- **Courbes de la montre dans Tendances** (cœur, oxygène la nuit, phases du sommeil, et les calories du téléphone, reçues sans courbe ; maquette du 19/11, [`maquettes/tendances-courbes/`](maquettes/tendances-courbes/README.md)) : trois personas les cherchent sans les trouver. Répondez « go courbes », « go phases » ou « non ».
- **Rituel du soir (LANT-4, 25/11)** : pendant un essai « pas d'écran après 22 h », Pilou range son téléphone dans un tiroir et s'endort. Maquette en 2D dans une feuille, [`maquettes/rituel-soir/`](maquettes/rituel-soir/README.md) (la 3D sur l'îlot demanderait 2,5 fois le budget de triangles). Répondez « rituel 2D », « rituel 3D » ou « pas de rituel ».
- **PROP-SIM-22** (30/11, nouveau) : au jour 1 avec la digestion, l'app affiche jusqu'à six délais (« Jour 1 sur 7 », « premier score dans 14 jours », « 1 sur 28 », « pistes au 28e », « 5 jours avec une gêne »…) ; 5 personas en une semaine s'y perdent. Proposition : une seule échéance par objectif, la prochaine, le reste derrière « Comment c'est calculé » ; aucun seuil changé. Maquette : [`maquettes/une-echeance/`](maquettes/une-echeance/README.md). Répondez « PROP-SIM-22 oui / non ».
- **PROP-SIM-21** : remplacée par votre « oui, calories » du 29/11 (Calories du jour, livrée) ; plus rien à répondre.
- **PROP-SIM-20** (27/11, nouveau) : Objectifs › Confort digestif › Alimentation dit « Rien à éviter » juste au-dessus de « Fructanes −1,2 pt » ; 3 personas « sans technique » ne savent plus si elles doivent éviter l'oignon, et le 27/11 08:30 une 4ᵉ, « Ventre et données », qui veut aussi savoir sur combien de repas repose chaque ligne. Maquette dans [`maquettes/rien-a-eviter/README.md`](maquettes/rien-a-eviter/README.md) : A, « Rien de sûr pour l'instant », le plus marqué nommé avec « ça peut venir du hasard » et un lien vers la réintroduction guidée ; B, le verdict corrigé seul. Répondez « PROP-SIM-20 A », « PROP-SIM-20 B » ou « non ».
- **PROP-SIM-19** (poids, 24/11 ; 26/11 : 4ᵉ persona « Prendre soin de soi » de suite qui le cherche, et la masse grasse de la balance n'a pas de courbe ; 28/11 : 5ᵉ, au 45ᵉ jour, et rien ne confirme la pesée) : maquette dans [`maquettes/poids/README.md`](maquettes/poids/README.md) ; répondez « PROP-SIM-19 oui », « saisie seulement » ou « non ». Aussi en attente : PROP-SIM-17 (bilan digestif avant le 28e jour).
- **P32** (pays de vente) : le jour de la production, 2 min, geste exact dans [`PRODUIT.md`](PRODUIT.md) §4.
- **iPhone** : la décision sur la licence des poids du visage (DEM-IOS-9 du backlog) ; les essais sur l'iPhone 12.

**À faire par l'orchestrateur (missions Play Console et Google Cloud, quand vous le lui écrivez)**
- Relevés des commentaires des testeurs du 16/11 et du 19/11 ([P45](missions/P45.md)) : il les donne à la routine.
- [P29](missions/P29.md) et [P34](missions/P34.md) : pas urgentes. [ETAT-PLAY](missions/ETAT-PLAY.md) : à la demande.

| Run | Type | Résultat |
|---|---|---|
| 06/12 21:30 — [Accueil, le résumé au-dessus du bouton](runs/2026-12-06-2130-accueil-resume.md) | 🩹 | POLISH-SIM-237 et 238 : résumé du 4ᵉ écran dans le pied collant ; ligne « Inclus » retirée. PR prête. |
| 06/12 23:30 — [Sauvegarde, budget de lectures](runs/2026-12-06-2330-sauvegarde-budget.md) | 🔧 | #1485 : comptage par clés d'index (/data : 3 lectures au lieu de 4 099). |
| 06/12 22:30 — [Sauvegarde, vos notes nommées](runs/2026-12-06-2230-sauvegarde-noms.md) | 🩹 | POLISH-SIM-239 : « 1 repas, 59 mesures importées » au lieu de « 1 note ». |
| 06/12 18:30 — [Merge #1480, Nouveautés sans puce](runs/2026-12-06-1830-nouveautes-phrase.md) | 🔀🩹 | #1480 mergée (v1061) ; POLISH-REVUE-9 : une note de Nouveautés d'une phrase s'affiche en paragraphe, sans puce. |
| 06/12 17:30 — [Licences, la note suit son nom](runs/2026-12-06-1730-licences-espacement.md) | 🩹 | POLISH-REVUE-8 : dans Licences, la cible de 44 px du lien n'écarte plus la note de son nom ; paywall relu. |
| 06/12 16:30 — [Merge #1478, export « Dépense »](runs/2026-12-06-1630-export-depense.md) | 🔀🩹 | #1478 mergée (v1059) ; POLISH-SIM-236 : l'export CSV dit « Dépense » pour les calories reçues. |
| 06/12 15:30 — [Note de Nouveautés Android](runs/2026-12-06-1530-nouveaute-android.md) | 🩹 | #1478 : note réservée à Android, build iPhone relancé. |
| 06/12 14:30 — [Merge #1477, source des pas](runs/2026-12-06-1430-source-des-pas.md) | 🔀🩹 | #1477 mergée (v1058) ; POLISH-SIM-235 : « D'après votre téléphone (Samsung Health) ». |
| 06/12 13:30 — [Merge #1476, jours d'Objectifs](runs/2026-12-06-1330-jours-objectifs.md) | 🔀🩹 | #1476 mergée (v1057) ; POLISH-SIM-234 : initiales des jours sous les barres, lien « Voir votre score ». |
| 06/12 12:30 — [Merge #1475, note en entier](runs/2026-12-06-1230-note-en-entier.md) | 🔀🩹 | #1475 mergée (v1056) ; POLISH-SIM-233 : une note donnée s'affiche en entier (« 3 / 5 »). |
| 06/12 11:30 — [Merge #1474, « Ce soir »](runs/2026-12-06-1130-digestion-ce-soir.md) | 🔀🩹 | #1474 mergée (v1055) ; POLISH-SIM-232 : bulle de digestion « Ce soir » avant 18 h. |
| 06/12 10:30 — [Essai : « Plus rien à noter »](runs/2026-12-06-1030-essai-du-jour.md) | 🩹 | POLISH-SIM-231 ajouté à #1474 (build iPhone rouge sur un test de partage sans rapport, relancé par ce push). |
| 06/12 09:30 — [Carte Agir](runs/2026-12-06-0930-carte-agir.md) | 🩹 | POLISH-SIM-230 : la carte de l'Accueil ne contredit plus Agir ; #1474 prête, merge au run suivant. |
| 06/12 08:30 — [Personas du matin](runs/2026-12-06-0830-personas-matin.md) | 💡 | POLISH-SIM-230 à 236. |
| 06/12 07:30 — [Outil : Xiaomi, image fixe](runs/2026-12-06-0730-outil-mi-fitness.md) | 🔀🧰 | #1471 mergée ; PERSONAS-OUTIL-10 ; heures de Mac S49 : 40,5 h. |
| 06/12 06:30 — [Merge #1470](runs/2026-12-06-0630-merge-1470.md) | 🔀 | #1470 mergée (v1053) ; TestFlight 1521.1521 chez les testeurs, 1497.1497 expirée. |
| 06/12 05:30 — [Merge refusé](runs/2026-12-06-0530-merge-1470-refuse.md) | ⛔ | #1470 verte, merge refusé par les permissions de la session. |
| 06/12 04:30 — [Cadeaux sur l'image fixe](runs/2026-12-06-0430-cadeaux-image-fixe.md) | 🩹 | POLISH-SIM-228b ajouté à #1470, passée en « prête » ; Alpha du 05/12 partie (03:30 UTC). |
| 06/12 03:30 — [Méditation se décoche](runs/2026-12-06-0330-habitudes-decocher.md) | 🩹 | POLISH-SIM-229 en PR brouillon ; POLISH-SIM-228 : îlot en image fixe sur téléphone lent, sans cadeaux (228b) ; 1521.1521 soumise. |
| 06/12 02:30 — [Réessai Health Connect](runs/2026-12-06-0230-hc-busy-reessai.md) | 🧰 | INFRA-HC-BUSY : le test de l'émulateur API 36 réessaie sur « base verrouillée » (3ᵉ échec sur main). |
| 06/12 01:30 — [Merge Dépense](runs/2026-12-06-0130-merge-depense.md) | 🔀 | #1467 mergée (v1051) après correction de sa note de Nouveautés (mot Android sur iPhone). |
| 06/12 00:30 — [Dépense reçue](runs/2026-12-06-0030-depense-recue.md) | 🩹 | POLISH-SIM-227 en PR (« Bien reçu : pas, dépense. » à l'accueil, comme Sources). |
| 05/12 23:30 — [Merge Vos chiffres](runs/2026-12-05-2330-merge-vos-chiffres.md) | 🔀 | #1465 mergée (v1050) ; captures Android et iPhone lues. |
| 05/12 22:30 — [Vos chiffres](runs/2026-12-05-2230-vos-chiffres.md) | 🔀🩹 | #1464 mergée (v1049) ; POLISH-SIM-226b en PR (titre « Vos chiffres » au-dessus des chiffres de l'accueil). |
| 05/12 21:30 — [Pas d'habitude](runs/2026-12-05-2130-pas-habitude.md) | 🩹 | POLISH-SIM-226 en PR (au jour 1, l'accueil donne la médiane des pas de l'Accueil, « ces 14 derniers jours »). |
| 05/12 19:30 — [Portion prise](runs/2026-12-05-1930-portion-prise.md) | 🩹 | #1461 déjà sur main ; POLISH-REVUE-7 en PR (réintroduction : « J'ai pris ma portion », légende « Vos portions » alignée). |
| 05/12 18:30 — [Consigne datée](runs/2026-12-05-1830-consigne-date.md) | 🔀🧰 | #1460 mergée ; PERSONAS-OUTIL-8 en PR (date du run et chemin absolu des captures dans la consigne des personas). |
| 05/12 17:30 — [Portion d'un condiment](runs/2026-12-05-1730-portion-condiment.md) | 🔀🩹 | #1459 mergée ; POLISH-SIM-PESTO en PR (pesto 20 g, huile 10 g). |
| 05/12 16:30 — [Ce qui reste](runs/2026-12-05-1630-ce-qui-reste.md) | 🔀🩹 | #1458 mergée ; POLISH-SIM-216 en PR (« Encore N choses » touchée dit lesquelles). |
| 05/12 15:30 — [Période des repas](runs/2026-12-05-1530-periode-repas.md) | 🩹 | POLISH-SIM-224 en PR (le nombre de repas nomme sa période). |
| 05/12 14:30 — [Mesures importées](runs/2026-12-05-1430-mesures-importees.md) | 🔀🩹 | #1456 mergée ; POLISH-SIM-225 en PR (« mesures importées » dans Sauvegarde, sans montre supposée). |
| 05/12 13:30 — [Une feuille après un repas](runs/2026-12-05-1330-une-feuille-apres-repas.md) | 🔀🩹 | #1455 mergée ; POLISH-SIM-223 en PR (« Ma digestion » ne se rouvre plus après un repas). |
| 05/12 12:30 — [Accueil sans montre](runs/2026-12-05-1230-trouve-sans-montre.md) | 🔀🩹 | #1454 mergée ; POLISH-REVUE-6 en PR (plus de mesures de montre « pas partagées » sans montre). |
| 05/12 11:30 — [Objectifs : la tendance dit sur quoi elle porte](runs/2026-12-05-1130-tendance-objectifs.md) | 🔀🩹 | #1453 mergée ; POLISH-SIM-221 en PR (« En hausse ces 3 derniers jours », pas de « stable » après une note forte, Pilou sous la moyenne habituelle). |
| 05/12 10:30 — [Fiche du jour : la note](runs/2026-12-05-1030-fiche-jour-note.md) | 🩹 | POLISH-SIM-222 en PR (le grand chiffre d'un jour noté est la note, bien-être et digestion) ; #1452 mergée. |
| 05/12 09:30 — [Premier score débloqué](runs/2026-12-05-0930-premier-score-debloque.md) | 🩹 | POLISH-SIM-220 en PR (non reproduit comme compte faux ; ligne « débloque votre premier score »). |
| 05/12 07:30 — [Outil : Health Connect au jour 1](runs/2026-12-05-0730-outil-connecteur-jour1.md) | 🧰 | Connecteur simulé à l'accueil des personas (POLISH-SIM-217) ; 1497.1497 approuvée, 1473.1473 expirée ; POLISH-REVUE-6 relevé. |
| 05/12 06:30 — [Outil : jour 1](runs/2026-12-05-0630-outil-jour1.md) | 🧰 | `--wellbeing-today=first` ; capture du correctif POLISH-SIM-218 (clair et sombre). |
| 05/12 05:30 — [#1447 mergée](runs/2026-12-05-0530-merge-1447.md) | 🔀 | #1447 mergée ; Alpha 101498 partie à 03:51 UTC ; 1497.1497 en examen bêta. |
| 05/12 04:30 — [Tendances › Semaine après la 1re note](runs/2026-12-05-0430-tendances-semaine.md) | 🩹 | POLISH-SIM-218 en PR ; #1446 mergée ; 1497.1497 soumise à l'examen bêta. |
| 05/12 03:30 — [#1445 mergée](runs/2026-12-05-0330-merge-1445.md) | 🔀 | #1445 mergée ; TestFlight du 04/12 parti à 02:27 UTC, Alpha en retard. |
| 05/12 02:30 — [Merge de #1445 refusé](runs/2026-12-05-0230-merge-1445-refuse.md) | ⛔ | #1445 verte, merge refusé ; envois du soir toujours en retard. |
| 05/12 00:30 — [#1443 mergée](runs/2026-12-05-0030-merge-1443.md) | 🔀 | #1443 mergée, release v1033 ; envois du soir en retard. |

| 05/12 01:30 — [Repère après le repas](runs/2026-12-05-0130-repere-apres-repas.md) | 🩹 | POLISH-SIM-215 : la feuille du repère de calories ne s'ouvre plus en touchant l'onglet, seulement juste après un repas noté (tests rouges avant) ; #1445. |
| 05/12 00:30 — [#1443 mergée](runs/2026-12-05-0030-merge-1443.md) | 🔀 | #1443 mergée, release v1033 ; envois du soir en retard. |
| 04/12 23:30 — [Merge refusé](runs/2026-12-04-2330-merge-refuse.md) | ⛔ | Merge de #1443 refusé une 2ᵉ fois. |
| 04/12 22:30 — [Build iPhone de #1443](runs/2026-12-04-2230-build-ios-1443.md) | 🔍⛔ | Build iPhone relancé, vert ; merge refusé ; POLISH-SIM-217 rattaché à PERSONAS-OUTIL-9. |
| 04/12 21:30 — [Bilan du jour dans Tendances](runs/2026-12-04-2130-bilan-du-jour.md) | 🩹🔍 | POLISH-SIM-214 : la fiche du jour nomme le bilan à côté de la crise (tests rouges avant) ; 212 et 213 non reproduits, 219 vu (même tenue que Paramètres) ; en PR. |
| 04/12 20:30 — [#1441 mergée ; personas du soir](runs/2026-12-04-2030-personas-soir.md) | 🔀💡 | #1441 mergée ; Tout mesurer J1 (Android) et Ventre et données J14 (iPhone + Apple Watch + Withings) ; POLISH-SIM-212 à 219, PERSONAS-OUTIL-9. |
| 04/12 19:30 — [#1440 mergée ; chemin des réglages](runs/2026-12-04-1930-reglages-chemin.md) | 🔀🩹 | #1440 mergée ; R29-REGLAGES-CHEMIN : la feuille du repère de calories dit « Réglages › Paramètres » (test rouge avant) ; job émulateur de main en panne d'infrastructure, refait ; en PR. |
| 04/12 18:30 — [#1439 mergée ; apostrophes du compagnon](runs/2026-12-04-1830-apostrophes-pilou.md) | 🔀🩹 | #1439 mergée (v1030) ; R29-APOSTROPHES-PILOU : test VC-15 étendu à `src/companion` (rouge avant), 15 textes corrigés ; en PR. |
| 04/12 17:30 — [#1438 mergée ; « 28ᵉ jour »](runs/2026-12-04-1730-ordinal-pistes.md) | 🔀🩹 | #1438 mergée (v1029) ; R29-ORDINAL : ordinaux des paliers en exposant (test de garde rouge avant) ; en PR. |
| 04/12 16:30 — [Nutrition : « Décrire un repas »](runs/2026-12-04-1630-nutrition-decrire.md) | 🩹 | R29-REPAS-TEXTE : tuile « Décrire un repas » dans Nutrition vide (test rouge avant) ; en PR. |
| 04/12 15:30 — [#1436 mergée ; revue sombre](runs/2026-12-04-1530-revue-sombre.md) | 🔀🔍 | #1436 mergée ; revue en captures sombres de 6 écrans, rien à corriger. |
| 04/12 14:30 — [#1435 mergée ; rapport PDF neutre dans Sauvegarde](runs/2026-12-04-1430-sauvegarde-rapport.md) | 🔀🩹 | #1435 mergée (v1027) ; POLISH-REVUE-5 en PR (test rouge avant). |
| 04/12 13:30 — [#1434 mergée ; « Moyenne de vos 7 derniers jours » sous le score](runs/2026-12-04-1330-objectifs-moyenne.md) | 🔀🩹 | #1434 mergée (v1026) ; POLISH-REVUE-3 en PR (test rouge avant) ; POLISH-REVUE-4 noté sans changement. |
| 04/12 12:30 — [#1433 mergée ; calories arrondies une fois](runs/2026-12-04-1230-kcal-meme-total.md) | 🔀🩹 | #1433 mergée (v1025) ; POLISH-SIM-210 en PR (test rouge avant). |
| 04/12 11:30 — [#1432 mergée ; note et estimation du confort digestif](runs/2026-12-04-1130-estimation-du-jour.md) | 🔀🩹 | #1432 mergée (v1024) ; POLISH-SIM-207 en PR (test rouge avant). |
| 04/12 10:30 — [#1431 mergée ; repère de calories en kcal](runs/2026-12-04-1030-repere-kcal.md) | 🔀🩹 | #1431 mergée (v1023) ; POLISH-SIM-211 en PR (test rouge avant). |
| 04/12 09:30 — [Habitude tapée gardée, phrase en trop retirée](runs/2026-12-04-0930-habitude-gardee.md) | 🩹 | POLISH-SIM-208 et 209 en PR (tests rouges avant) ; 210 relu, à reproduire. |
| 04/12 08:30 — [#1429 mergée ; deux personas du matin](runs/2026-12-04-0830-personas-matin.md) | 🔀💡 | #1429 mergée (v1022) ; Ventre et données J14, Prendre soin J1 ; POLISH-SIM-207 à 211, PROP-SIM-25. |
| 04/12 06:30 — [#1427 mergée (Ma journée, lien des habitudes)](runs/2026-12-04-0630-merge-habitude-lien.md) | 🔀 | #1427 mergée ; captures lues des deux côtés. |
| 04/12 05:30 — [Ma journée : « Suivre une habitude » à sa place](runs/2026-12-04-0530-habitude-lien.md) | 🩹 | POLISH-REVUE-1 en PR (revue en captures) ; v1020 notée. |
| 04/12 04:30 — [#1425 mergée (Accueil, Confort digestif)](runs/2026-12-04-0430-merge-accueil-digestion.md) | 🔀 | #1425 mergée ; envois du 03/12 au soir vérifiés. |
| 04/12 03:30 — [#1424 mergée (Tendances › Mois)](runs/2026-12-04-0330-merge-tendances-mois.md) | 🔀 | #1424 mergée ; #1425 remise sur main, « prête ». |
| 04/12 02:30 — [#1423 mergée ; Accueil, Confort digestif suit la note](runs/2026-12-04-0230-accueil-digestion.md) | 🔀🩹 | #1423 mergée ; #1424 remise sur main, « prête » ; POLISH-SIM-203 empilée dessus. |
| 04/12 01:30 — [Tendances › Mois commence avec vos données](runs/2026-12-04-0130-tendances-mois.md) | 🩹 | POLISH-SIM-206, empilée sur #1423 ; merge de #1423 refusé (tout vert). |
| 04/12 00:30 — [#1421 et #1422 mergées, TestFlight 1473](runs/2026-12-04-0030-merges-testflight.md) | 🔀 | #1421 et #1422 mergées (v1017) ; #1423 remise sur main, « prête » ; 1473.1473 chez les testeurs, 1462 et 1444 expirées. |
| 03/12 23:30 — [Légende des hachures avant les lignes](runs/2026-12-03-2330-legende-hachure.md) | 🩹 | POLISH-SIM-204 dans #1423 ; « Play — Alpha » vert à 21:50 UTC ; merge de #1421 refusé une 5ᵉ fois. |
| 03/12 22:30 — [« Repas enregistré » redit le repas](runs/2026-12-03-2230-repas-enregistre.md) | 🩹 | POLISH-SIM-202 dans #1423 ; TestFlight 1473.1473 envoyée ; merge de #1421 refusé une 4ᵉ fois. |
| 03/12 21:30 — [Repère de calories, « Plus tard »](runs/2026-12-03-2130-calories-plus-tard.md) | 🩹 | POLISH-SIM-205 : lien « Plus tard » dans la feuille du repère ; PR brouillon #1423 empilée sur #1422 ; merge de #1421 refusé une 3ᵉ fois. |
| 03/12 20:30 — [Deux personas du soir](runs/2026-12-03-2030-personas.md) | 💡 | « Tout mesurer » et « Stressé et pressé » au jour 14, lancées avec `consigne.mjs` ; POLISH-SIM-202 à 206, PROP-SIM-24 ; merge de #1421 refusé. |
| 03/12 19:30 — [Consigne des personas](runs/2026-12-03-1930-consigne-personas.md) | 🔧 | PERSONAS-OUTIL-7 : `consigne.mjs` écrit et vérifie la consigne complète d'une simulation ; outil seul, sans build iPhone ; #1421 verte, merge refusé par les permissions. Crons du 02/12 au soir toujours pas partis. |
| 03/12 18:30 — [#1419 mergée](runs/2026-12-03-1830-merge-1419.md) | 🔀 | Build iPhone de #1419 vert, capture du rapport lue, #1419 mergée (POLISH-SIM-201) ; crons du 02/12 au soir toujours pas partis. |
| 03/12 17:30 — [« Envoyer à nouveau »](runs/2026-12-03-1730-renvoyer-rapport.md) | 🩹 | POLISH-SIM-201 : après « Créer le PDF », un bouton rouvre le partage du PDF rangé dans Documents ; build iPhone relancé. |
| 03/12 16:30 — [#1417 mergée](runs/2026-12-03-1630-merge-1417.md) | 🔀 | Build iPhone de #1417 vert, captures lues, #1417 mergée (POLISH-SIM-199) ; crons du 02/12 au soir toujours pas partis. |
| 03/12 15:30 — [Un seul compte des jours notés](runs/2026-12-03-1530-compte-digestion.md) | 🩹 | POLISH-SIM-199 : un jour de selles seules compte comme noté (Objectifs, Ma journée, Tendances) comme pour les pistes ; #1416 mergée. |
| 03/12 14:30 — [#1415 mergée](runs/2026-12-03-1430-merge-1415.md) | 🔀 | Build iPhone de #1415 tombé sur un délai de npm, relancé, vert ; captures lues ; #1415 mergée (POLISH-SIM-200). |
| 03/12 13:30 — [Build iPhone de #1415 relancé](runs/2026-12-03-1330-build-ios-1415.md) | 🔁 | Build iPhone de #1415 annulé au passage en « prête » : relancé ; v1013 publiée ; POLISH-SIM-201 relu (partage déjà ouvert sur téléphone). |
| 03/12 12:30 — [#1414 mergée ; #1415 prête](runs/2026-12-03-1230-merge-1414.md) | 🔀 | #1414 mergée (POLISH-SIM-197) ; #1415 (POLISH-SIM-200) remise sur main et passée en « prête » pour son build iPhone. |
| 03/12 11:30 — [#1413 mergée ; Tendances et digestion](runs/2026-12-03-1130-tendances-digestion.md) | 🔀🩹 | #1413 mergée (POLISH-SIM-193, 195), #1412 fermée, #1414 prête ; POLISH-SIM-200 en PR : avec l'objectif digestion, Tendances s'ouvre sur bien-être et confort digestif. |
| 03/12 10:30 — [Pilou après une douleur ; merge refusé (8)](runs/2026-12-03-1030-pilou-douleur.md) | 🩹⛔ | POLISH-SIM-197 : après une note de ventre « Douleur », Pilou « près de vous », jamais « ravi » ; merge de #1413 refusé. |
| 03/12 09:30 — [Repère de calories ; merge refusé (7)](runs/2026-12-03-0930-repere-90.md) | 🩹⛔ | POLISH-SIM-195 : la feuille du repère dit que « Calories du jour » reste à faire jusqu'à 90 % ; merge de #1412 refusé une 7ᵉ fois. |
| 03/12 08:30 — [Persona du matin ; merge refusé (6)](runs/2026-12-03-0830-persona-ventre-J14.md) | 💡⛔ | « Ventre, sans technique » J14 (Galaxy Watch) → POLISH-SIM-198 à 201 ; seuils 7/14 vs 14/28 soldés (REFONTE-6d) ; merge de #1412 refusé une 6ᵉ fois. |
| 03/12 07:30 — [Merge de #1412 refusé (5)](runs/2026-12-03-0730-merge-1412-refuse-5.md) | ⛔ | Merge refusé une 5ᵉ fois. « Votre avis » parti ; crons du soir du 02/12 toujours en retard. |
| 03/12 06:30 — [Merge de #1412 refusé (4)](runs/2026-12-03-0630-merge-1412-refuse-4.md) | ⛔ | #1412 toujours verte ; merge refusé une 4ᵉ fois. Crons du soir du 02/12 pas encore partis (retard de GitHub). |
| 03/12 05:30 — [Merge de #1412 refusé (3)](runs/2026-12-03-0530-merge-1412-refuse-3.md) | ⛔ | #1412 toujours verte ; merge refusé une 3ᵉ fois. Envois du soir du 02/12 pas encore partis. |
| 03/12 04:30 — [Merge de #1412 refusé (2)](runs/2026-12-03-0430-merge-1412-refuse-2.md) | ⛔ | #1412 toujours verte ; merge refusé une 2ᵉ fois. Envois du soir du 02/12 pas encore partis. |
| 03/12 03:30 — [Merge de #1412 refusé](runs/2026-12-03-0330-merge-1412-refuse.md) | ⛔ | #1412 verte, captures lues des deux côtés ; merge refusé par les permissions. Pas de nouveau code. |
| 03/12 02:30 — [Puce du poids](runs/2026-12-03-0230-puce-poids.md) | ✅🔧 | #1411 mergée (v1011), #1410 fermée ; POLISH-SIM-193 en PR (la puce « Poids · dès 3 pesées » mène à la saisie). |
| 03/12 01:30 — [Test daté réparé](runs/2026-12-03-0130-test-periode-lancement.md) | 🩹 | Test ACC-9 rouge depuis la fin de la période de lancement (date en dur) : échéance relative à l'horloge ; poussé sur #1411. |
| 02/12 22:30 — [Deux notes de ventre](runs/2026-12-02-2230-deux-notes-ventre.md) | 🔧⛔ | Merge de #1410 refusé (verte) ; POLISH-SIM-196 en PR empilée (« · 2 notes » dans le détail du jour). |
| 02/12 23:30 — [Merge de #1411 refusé](runs/2026-12-02-2330-merge-1411-refuse.md) | ⛔ | #1411 (contient #1410) verte, capture iPhone lue ; merge refusé par les permissions. |
| 02/12 21:30 — [Repère de calories](runs/2026-12-02-2130-repere-calories.md) | 🔧 | #1409 mergée ; 1462.1462 soumise à l'examen bêta ; P44-2b soldée (3 inscrits) ; POLISH-SIM-194 en PR. |
| 02/12 20:30 — [Personas du soir](runs/2026-12-02-2030-personas-du-soir.md) | 💡⛔ | 2 personas (Ventre J14, Prendre soin J45) → POLISH-SIM-193 à 197, PROP-SIM-23 ; merge de #1409 refusé. |
| 02/12 19:30 — [Alpha partie](runs/2026-12-02-1930-alpha-partie.md) | 📝⛔ | Alpha 101462 partie à 17:52 UTC (+18 h) ; 4e refus de la soumission bêta de 1462.1462 ; #1409 verte, merge refusé. |
| 02/12 18:30 — [Soumission bêta refusée (3)](runs/2026-12-02-1830-soumission-refusee-3.md) | 📝⛔ | 3e refus du lancement de la soumission bêta de 1462.1462 ; relevé P44 non lu ; #1408 et #1409 regroupées. |
| 02/12 17:30 — [Soumission bêta refusée (2)](runs/2026-12-02-1730-soumission-refusee-2.md) | 📝⛔ | 2e refus du lancement de la soumission bêta de 1462.1462 ; rien contourné ; #1408 reprise ici. |
| 02/12 16:30 — [Soumission bêta refusée](runs/2026-12-02-1630-soumission-refusee.md) | 📝⛔ | v1010 publiée ; build 1462.1462 envoyée à Apple ; lancement de la soumission bêta refusé par les permissions, rien contourné. |
| 02/12 15:30 — [Jours notés](runs/2026-12-02-1530-jours-notes.md) | 🔀📝 | #1405 mergée (6bb51af) ; « iOS — TestFlight » lancé à la main (cron du 01/12 jamais parti) ; POLISH-SIM-191 soldée sans code ; #1406 reprise ici. |
| 02/12 14:30 — [Merge refusé (#1405)](runs/2026-12-02-1430-merge-refuse.md) | 🔀⛔ | #1405 verte et à jour, capture iPhone lue ; merge refusé par les permissions, rien contourné, pas de nouvelle PR de code. |
| 02/12 13:30 — [Note du jour](runs/2026-12-02-1330-note-du-jour.md) | 🔀🔧 | #1403 mergée (release v1009, APK 35,7 Mo) ; POLISH-SIM-188 (Tendances › Jour montre la note donnée) en PR #1405 avec les comptes rendus de 11:30 et 12:30 (#1404 close). |
| 02/12 12:30 — [Merge refusé (2ᵉ)](runs/2026-12-02-1230-merge-refuse-2.md) | 🔀⛔ | #1403 toujours verte et à jour ; 2ᵉ refus du merge, rien contourné, pas de nouvelle PR de code. |
| 02/12 11:30 — [Merge refusé](runs/2026-12-02-1130-merge-refuse.md) | 🔀⛔ | #1403 verte et à jour, captures lues des deux côtés ; merge refusé par les permissions, rien contourné. |
| 02/12 10:30 — [Exemple d'Objectifs](runs/2026-12-02-1030-exemple-objectifs.md) | 🔧 | #1402 mergée ; POLISH-SIM-192 (exemple de la visite dans Objectifs) en PR. |
| 02/12 09:30 — [Sommeil et Agir](runs/2026-12-02-0930-sommeil-agir.md) | 🔧 | POLISH-SIM-189 (soirs en médiane) et 190 (carte Agir sans piste) en PR ; un build iPhone. |
| 02/12 08:30 — [Personas du matin](runs/2026-12-02-0830-personas-matin.md) | 💡 | Tout mesurer J1 et Stressé J45 : POLISH-SIM-188 à 192. Émulateur API 35 de main relancé (INFRA-EMU-OFFLINE). |
| 02/12 07:30 — [Relevé](runs/2026-12-02-0730-releve.md) | 📝 | main vert. Envois du soir du 01/12 pas encore partis à 06:30 UTC. Pas de code (réponses attendues). |
| 02/12 06:30 — [Relevé](runs/2026-12-02-0630-releve.md) | 📝 | main vert. Envois du soir du 01/12 pas encore partis à 05:30 UTC. Pas de build Mac depuis 00:32 UTC. Pas de code (réponses attendues). |
| 02/12 05:30 — [Relevé](runs/2026-12-02-0530-releve.md) | 📝 | main vert. Envois du soir du 01/12 pas encore partis à 04:30 UTC. Mac : 4,1 h/jour. Pas de code (réponses attendues). |
| 02/12 04:30 — [Relevé](runs/2026-12-02-0430-releve.md) | 📝 | main vert. Envois du soir du 01/12 pas encore partis à 03:35 UTC ; « Votre avis » du 01/12 parti à 00:23 UTC (+18,6 h). Mac : 4,1 h/jour depuis lundi. Pas de code (réponses attendues). |
| 02/12 03:30 — [Relevé](runs/2026-12-02-0330-releve.md) | 📝 | #1395 mergée. Envois du soir du 01/12 pas encore partis à 02:35 UTC. Pas de code (budget Mac). |
| 02/12 02:30 — [Relevé](runs/2026-12-02-0230-releve.md) | 📝 | #1394 (CI-ECO-RELAIS) mergée, main vert. Envois du soir du 01/12 pas encore partis à 01:35 UTC. Pas de code (budget Mac). |
| 02/12 01:30 — [CI-ECO-RELAIS](runs/2026-12-02-0130-ci-eco-relais.md) | 🔧 | `ios-build.yml` : plus de build iOS pour `relay/src/launch-period.json` et `relay/test/` seuls (simulation sur #1391 : sauté). PR ouverte, merge après ses checks. |
| 02/12 00:30 — [Relevé de nuit](runs/2026-12-02-0030-releve-nuit.md) | 📝 | main vert (v1007). Envois du soir du 01/12 et « Votre avis » du 01/12 pas encore partis (aucun cron depuis 11:13 UTC). Tableau « Où en est Halcya » à jour. Pas de code (budget Mac, restes en attente de réponses). |
| 01/12 23:30 — [P44 : relevé frais, rien de plus à inscrire](runs/2026-12-01-2330-p44-releve.md) | 📝 | #1391 sur main, relais redéployé ; relevé du 01/12 22:08 UTC : les 3 mêmes installations, déjà inscrites. Heures de Mac S49 : 5,8 h/jour. Pas de code (budget Mac, restes en attente de réponses). |
| 01/12 22:30 — [#1389 mergée ; P44-2b par avance](runs/2026-12-01-2230-p44-inscription.md) | 🔀🔧 | Les merges repassent : #1389 mergée. P44-2b : 3 empreintes du relevé du 20/11 inscrites dans `offered.installs`, test du relais adapté ; relance manuelle du déploiement refusée. Comptes rendus de 13:30 à 21:30 repris de #1390 (fermée). |
| 01/12 13:30 → 21:30 — [Merges refusés](runs/2026-12-01-2130-merge-refuse-8.md) | 🔀⛔ | Huit runs : #1389 verte et à jour, merge refusé par les permissions, rien contourné. |
| 01/12 12:30 — [Titre du repas décrit](runs/2026-12-01-1230-titre-repas.md) | 🔧 | #1388 mergée. Alpha 101443 partie (cron du 30/11, +11,5 h). 1444.1444 validée par Apple, 1424.1424 expirée. R29-REPAS-ANCIENNE-PAGE soldé en PR : « Nouveau repas » une seule fois sur l'écran d'un repas décrit. |
| 01/12 11:30 — [Résultat d'un repas épuré](runs/2026-12-01-1130-resultat-repas-epure.md) | 🔧 | R29-REPAS-ANCIENNE-PAGE (reste) en PR : une seule ligne « Estimation de l’IA : vérifiez les grammes avant d’enregistrer. » sous « Ingrédients détectés », photo et description. Outil `--meal-text` réparé. Alpha du 30/11 toujours pas partie ; 1444.1444 en examen bêta. |
| 01/12 10:30 — [#1386 mergée](runs/2026-12-01-1030-merge-1386.md) | 🔀 | #1386 (POLISH-SIM-182b) mergée après les captures iPhone de l'Accueil et d'Agir. Build TestFlight 1444.1444 ajoutée à « Testeurs Halcya » et soumise à l'examen bêta. Pas de nouvelle PR de code (heures de Mac). |
| 01/12 09:30 — [Essai : les pas du jour](runs/2026-12-01-0930-essai-pas-du-jour.md) | 🔧 | POLISH-SIM-182b : la carte de l'essai de l'Accueil dit « jour avec : 462 pas jusqu’ici ». TestFlight lancé à la main sur main. |
| 01/12 08:30 — [#1384 mergée ; crons en retard](runs/2026-12-01-0830-crons-en-retard.md) | 🔀💡 | #1384 mergée après la capture iPhone de Ma journée vide (release v1003, APK 35,7 Mo). Run « idées » : retard croissant des crons GitHub mesuré (jusqu'à +11,7 h), CD-CRON-RETARD au BACKLOG. Envois du 30/11 au soir toujours pas partis. |
| 01/12 07:30 — [« 0 kcal » retiré](runs/2026-12-01-0730-zero-kcal.md) | 🔧 | POLISH-SIM-187 : sans repas ni repère, plus de « 0 kcal » sur Calories du jour. Android et iPhone (code partagé). Aucun cron parti depuis le 30/11 17:27 UTC ; lancement manuel de TestFlight refusé par les permissions. PR en brouillon. |
| 01/12 06:30 — [#1382 mergée](runs/2026-12-01-0630-merge-1382.md) | 🔀 | #1382 mergée après les captures iPhone (release v1002, APK 35,7 Mo). Pas de nouvelle PR de code (heures de Mac). Alpha et TestFlight du 30/11 pas encore partis à 06:40. |
| 01/12 05:30 — [#1380 mergée ; pas « jusqu'ici »](runs/2026-12-01-0530-pas-jusqu-ici.md) | 🔀🔧 | #1380 mergée (merge enfin permis). POLISH-SIM-127c : avant 21 h, les pas et l'écran de « Vos données du jour » disent « jusqu'ici · d'habitude … par jour ». Android et iPhone (code partagé). PR en brouillon. |
| 01/12 04:30 — [Merge refusé](runs/2026-12-01-0430-merge-refuse.md) | 🔀⛔ | #1380 verte ; merge refusé par les permissions, rien contourné. |
| 01/12 03:30 — [Merge refusé](runs/2026-12-01-0330-merge-refuse.md) | 🔀⛔ | Idem. |
| 01/12 00:30 — [Jauge de Pilou, jour difficile](runs/2026-12-01-0030-jauge-jour-difficile.md) | 🔧 | POLISH-SIM-181 : la note basse du jour ne fait plus monter la jauge (même cran qu'avant elle), mot « Près de vous ». Android et iPhone (code partagé). Tests d'abord ; capture Accueil `--wellbeing-today=low`. PR en brouillon, prête après le build iPhone. |
| 01/12 02:30 — [#1378 mergée ; ville de la météo dans l'accueil](runs/2026-12-01-0230-ville-meteo.md) | 🔀🔧 | #1378 mergée (refusée par les permissions à 01:30, acceptée cette fois). POLISH-SIM-183 : position refusée à l'accueil, « Ou choisissez une ville » sous la ligne Météo. Android et iPhone (code partagé). PR en brouillon, prête après le build iPhone. |
| 01/12 01:30 — [#1378 prête, merge refusé](runs/2026-12-01-0130-merge-bloque.md) | 🔀⛔ | #1378 verte et à jour, captures relues des deux côtés ; merge refusé par les permissions de la session, rien contourné. |
| 30/11 23:30 — [#1376 mergée](runs/2026-11-30-2330-merge-1376.md) | 🔀 | Captures de Paramètres regardées (iPhone `captures/pr-1376`, Android `--empty --click="Proposer un repère"`) : formulaire du profil sous « Compter mes calories », aucune erreur JS. #1376 mergée (squash, sans attribution). Pas de nouvelle étape : fin de soirée, envois du soir à venir. |
| 30/11 22:30 — [#1375 mergée ; repère d'après le profil](runs/2026-11-30-2230-repere-profil.md) | 🔀🔧 | #1375 mergée après les captures des deux côtés. POLISH-SIM-184 : sans profil rempli, « Proposer un repère » (Paramètres) ouvre d'abord le formulaire du profil ou « Choisir un nombre » ; lien « Recalculer d'après mon profil » ; texte sans « et de vos pas ». Android et iPhone (code partagé). PR en brouillon, prête après le build iPhone. |
| 30/11 21:30 — [Une feuille à la fois](runs/2026-11-30-2130-une-feuille.md) | 🔧 | POLISH-SIM-185 : dans Ma journée, la feuille « Votre repère de calories » (nouveau titre) attend que « Ma digestion » ou le bien-être soit fermé au lieu de rester dessous. Android et iPhone (code partagé). PR #1375, prête : merge au run suivant après le build iPhone. |
| 30/11 20:30 — [Personas du soir ; #1373 mergée ; maquette PROP-SIM-22](runs/2026-11-30-2030-personas-soir.md) | 💡🔀 | #1373 mergée (v997). « Prendre soin de soi » J1 (iPhone + Apple Watch) et « Ventre, sans technique » J1 (Android) : repère de calories proposé sans profil, deux feuilles l'une sur l'autre, jargon FODMAP sous un repas (POLISH-SIM-184 à 186). POLISH-SIM-181 tranché avec le brief. Maquette PROP-SIM-22 (une seule échéance par objectif). |
| 30/11 19:30 — [#1372 mergée ; cible d'un essai = habitude de l'Accueil](runs/2026-11-30-1930-cible-essai.md) | 🔀🔧 | #1372 mergée (v996), le merge est de nouveau permis. Puis POLISH-SIM-182 : la cible d'un nouvel essai part de la médiane des 14 derniers jours, celle que l'Accueil affiche en « d'habitude » (6 327 + 1 500 → 7 800 pas, et non 8 200). Android et iPhone (code partagé). PR en brouillon, prête après le build iPhone. |
| 30/11 18:30 — [#1372, merge refusé une 2e fois](runs/2026-11-30-1830-merge-refuse-1372-bis.md) | 🔀⛔ | #1372 toujours verte et à jour ; merge refusé de nouveau par les permissions de la session, rien contourné, pas de nouvelle PR. À merger à la main avant 23:45, ou autoriser le merge pour la routine. |
| 30/11 17:30 — [#1372, merge refusé](runs/2026-11-30-1730-merge-refuse-1372.md) | 🔀⛔ | #1372 verte et à jour, captures iPhone (Accueil, Agir, Ma journée) regardées ; merge refusé par les permissions de la session, rien contourné. À merger à la main, ou autoriser le merge pour la routine. |
| 30/11 16:30 — [#1371 mergée ; pistes à une seule source](runs/2026-11-30-1630-pistes-une-source.md) | 🔀🔧 | #1371 mergée (v995). Puis POLISH-PISTES-RESUME : Agir, la carte Digestion de Ma journée et la carte Agir de l'Accueil lisent le dernier résultat d'analyse connu ; avant tout calcul, la carte Agir ne dit plus « Aucune piste à tester ». Android et iPhone (code partagé). PR en brouillon, à finir au run suivant après le build iPhone. |
| 30/11 15:30 — [#1371, merge refusé une 5e fois](runs/2026-11-30-1530-merge-refuse-quinquies.md) | 🔀⛔ | Cinquième refus du merge par les permissions de la session ; rien contourné, pas de nouvelle PR. #1371 est verte et à jour : à merger à la main, ou autoriser le merge pour la routine. |
| 30/11 14:30 — [#1371, merge refusé une 4e fois](runs/2026-11-30-1430-merge-refuse-quater.md) | 🔀⛔ | Quatrième refus du merge par les permissions de la session ; rien contourné, pas de nouvelle PR. #1371 est verte et à jour : à merger à la main, ou autoriser le merge pour la routine. |
| 30/11 13:30 — [#1371, merge refusé une 3e fois](runs/2026-11-30-1330-merge-refuse-ter.md) | 🔀⛔ | Troisième refus du merge par les permissions de la session (10:30, 11:30, 13:30) ; rien contourné, pas de nouvelle PR. #1371 est verte et à jour : à merger à la main, ou autoriser le merge pour la routine. |
| 30/11 09:30 — [Carte Agir juste, Tendances › Jour sans contradiction](runs/2026-11-30-0930-agir-une-source.md) | 🔧 | La carte Agir de l'Accueil compte les pistes que la page Agir propose (elle disait « Aucune piste à tester » : son résumé n'était plus écrit depuis la refonte). Tendances › Jour, après une note basse : « Rien de ce que Halcya compare ne va avec une note plus basse ce jour-là. » Android et iPhone. PR prête, merge au run suivant après le build iPhone. |
| 30/11 11:30 — [#1371, merge refusé à nouveau](runs/2026-11-30-1130-merge-refuse-bis.md) | 🔀⛔ | Deuxième refus du merge par les permissions de la session ; rien contourné, pas de nouvelle PR. La routine ne peut plus livrer tant que le merge des PR « [Auto] » n'est pas autorisé. |
| 30/11 10:30 — [#1371 prête, merge refusé](runs/2026-11-30-1030-merge-agir-bloque.md) | 🔀⛔ | La PR de la carte Agir (run de 09:30) est verte partout, captures relues des deux côtés ; le merge a été refusé par les permissions de la session, rien n'est contourné : le run suivant la merge. Reste noté : avant la première analyse, la carte dit encore « Aucune piste ». |
| 30/11 08:30 — [Personas du matin](runs/2026-11-30-0830-personas-matin.md) | 💡🔀 | « Tout mesurer » (jour 1, iPhone + Apple Watch) et « Stressé et pressé » (jour 14, Android) : l'Accueil dit « Aucune piste à tester » quand Agir en propose une, Tendances › Jour se contredit, la jauge de Pilou monte après une note basse ; 6 étapes de polissage au BACKLOG. #1369 (rappels après 3, 7 et 14 jours sans venir) : émulateur relancé, captures relues des deux côtés. |
| 30/11 07:30 — [Rappels après une absence](runs/2026-11-30-0730-rappels-absence.md) | 🔧 | 3e partie de « plus de rappels » : note du soir éteinte, un rappel discret vers 19 h après 3, 7 et 14 jours sans ouvrir l'app, puis plus rien (« Pilou garde votre place. ») ; il se coupe dans Paramètres › Rappels. Android et iPhone. PR prête, merge au run suivant après le build iPhone. |
| 30/11 06:30 — [Test iPhone du rappel de 13 h 30 réparé](runs/2026-11-30-0630-test-ios-midi.md) | 🔀🔧 | Le build iPhone de la PR du rappel de 13 h 30 (run de 05:30) échouait sur deux tests mal rangés : déplacés, build iPhone vert, captures relues des deux côtés, PR mergée. iPhone : la version du 29/11 (1424.1424) est chez les testeurs, l'ancienne (1400.1400) expirée. Android : l'Alpha du 29/11 (101425) est partie cette nuit. |
| 30/11 05:30 — [Rappel de 13 h 30](runs/2026-11-30-0530-rappel-midi.md) | 🔧 | 2e partie de « plus de rappels » : si la note du soir est allumée et que rien n'est noté à 13 h 30 (ni repas ni bien-être), un rappel discret le propose ; il se coupe seul dans Paramètres › Rappels. Android et iPhone. PR prête, merge au run suivant après le build iPhone. |
| 30/11 04:30 — [#1365 mergée, TestFlight 1424 en examen](runs/2026-11-30-0430-merge-repas.md) | 🔀 | La fin de l'accueil dit « Repas · en photo ou en quelques mots » (Android et iPhone) : vérifications refaites, captures relues des deux côtés, PR mergée. iPhone : la build 1424.1424 (version du 29/11) est ajoutée au groupe « Testeurs Halcya » et soumise à l'examen bêta d'Apple. |
| 30/11 03:30 — [#1364 mergée, ligne « Repas » de l'accueil](runs/2026-11-30-0330-merge-rappel.md) | 🔀🔧 | « Un rappel le soir ? » est dans l'accueil (Android et iPhone) : vérifications refaites, captures relues des deux côtés, PR mergée. Au passage, la ligne « Repas » de la fin de l'accueil dit « en photo ou en quelques mots » au lieu de « 3 par jour » ; PR prête, merge au run suivant. |
| 30/11 02:30 — [Rappel du soir proposé à l'accueil](runs/2026-11-30-0230-rappel-accueil.md) | 🔧 | 1re partie de « plus de rappels » : à la fin de l'accueil, une carte « Un rappel le soir ? » propose la note du soir (« Activer » / « Plus tard », jamais précochée ; sur iPhone, c'est là qu'iOS pose sa question). PR prête, merge au run suivant après le build iPhone. |
| 30/11 01:30 — [#1362 mergée](runs/2026-11-30-0130-merge-repere.md) | 🔀 | La feuille « Votre repère du jour » est dans l'app (Android et iPhone) : vérifications refaites, captures relues des deux côtés, PR mergée. Elle part avec l'Alpha et TestFlight de cette nuit. |
| 30/11 00:30 — [Repère de calories au premier repas](runs/2026-11-30-0030-repere-calories.md) | 🔧 | S48 archivée (62,4 h de Mac). 2e partie de « Calories du jour » : au premier repas noté sans repère, une feuille « Votre repère du jour » le propose une fois, d'après votre profil et vos pas, réglable par 50 kcal ; sans profil, elle demande sexe, âge, taille et poids, ou un nombre directement ; « Ne pas compter les calories » à égalité. PR prête, merge au run suivant après le build iPhone. |

## Charte

Ce dossier appartient à Claude. C'est sa mémoire entre deux exécutions de la routine
autonome (une par heure depuis le 22/10 au soir) : chaque exécution démarre sans aucun souvenir et
**doit lire ce fichier en premier**. Claude peut et doit faire évoluer cette charte
quand il trouve une meilleure façon de travailler (en le notant dans le compte rendu du run).

**Méta-leçons C — comment travaille la routine** (propriétaire, 07/11 au soir) : 12. Elle ne connaît que le prompt et
le dépôt. 13. Une spécification vit dans le dépôt, le prompt y renvoie. 14. Les mots exacts du propriétaire passent
tels quels. 15. Ce qui est remplacé est retiré explicitement. 16. Chaque transmission est vérifiée. 17. Les personas
simulées (`PERSONAS.md`, `simulations/`) jugent chaque version. Dès le 09/11 : **mode polish** (`PRODUIT.md` § 0).

**Routine unique, Android et iPhone** (décision du 13/11 vers 19:05) : la version iPhone vit dans `iphone/` et cette
routine fait les deux apps. À chaque run, après cette charte : `iphone/README.md`, `iphone/journal/README.md` § 3, § 4
et § 8, `iphone/journal/PARITE.md`, `iphone/journal/BACKLOG.md`. Une fonction n'est livrée que des deux côtés, ou avec
une ligne de `PARITE.md` qui dit pourquoi pas. **Depuis le 15/11 (IOS-HEAD), une seule PR pour les deux apps** :
`iphone/upstream.json` suit `HEAD`, l'app iPhone embarque le code partagé du commit construit ; plus de PR de suivi ni
de `--latest`. Avant de pousser une PR qui touche `app/src/` : `cd iphone && scripts/upstream.sh` (clone complet :
`git fetch --unshallow --filter=blob:none origin main`) ; un correctif cassé se refait dans la même PR (`patch -p1
--fuzz=3` dans `upstream/`, puis `git -C upstream diff -- <fichier> > patches/NN.patch`), tests et lint dans
`iphone/upstream/app`. Une PR qui touche `app/` (hors `app/android/`, `app/store/`, `.md`), `relay/`, `iphone/` (hors
journal, fiche, site) ou `ios-build.yml` attend « iOS — build simulateur » (job Ubuntu en quelques minutes, job macOS
près d'une heure) et ses captures (`captures/pr-<N>`) avant le merge : **une PR de code est donc le plus souvent
mergée par le run suivant**, qui regarde les captures iPhone des écrans touchés ; pendant la build, le run prépare
l'étape d'après sur une autre branche, sans la pousser en PR avant le merge de la première (chaque merge remet
l'autre en retard sur main). Une PR de journal seul ne déclenche pas la build. Le merge envoie seul la build sur
TestFlight. Les
workflows qui parlent à Apple ne se lancent que sur main. Il n'y a plus de relais : ni `POUR-IOS.md`, ni
`DEMANDES.md`, ni `POUR-ORCHESTRATEUR.md` (archivés dans `archives/ancien-montage/`). Le compte rendu donne la version
Android, la build TestFlight et la parité.

**Captures de l'iPhone** (FUSION-5, 26/11) : branches `captures/main` (build du soir de `main`) et `captures/pr-<N>`
(build d'une PR), fichiers `iphone-16e-<demo|vierge>-<clair|sombre>-<écran>.png`. Pour en regarder une :
`git fetch origin captures/pr-<N> --depth=1 && git show FETCH_HEAD:<fichier> > /tmp/<fichier>`. La charte de
`iphone/journal/README.md` ne garde que ce qui est propre à l'iPhone (§ 3 build, § 4 versions, § 5 contraintes, § 8
gestes chez Apple) ; ses § 2 et § 6 renvoient ici.

**Gestes du propriétaire automatisés** (décision du 12/11 vers 16:15, `PRODUIT.md` § 4) : une action du propriétaire
n'arrive jamais comme une simple marche à suivre. Elle a sa voie : (a) CI ou API, au besoin après un droit accordé une
fois (droit et commande exacte) ; (b) mission navigateur `missions/Pxx.md` (page de départ, étapes, valeurs exactes,
vérification finale, capture attendue), qu'il fait exécuter par Claude dans Chrome (« fais la mission Pxx ») ; (c) son
geste (production, envoi final d'une déclaration qui l'engage, signature, paiement, identité), préparé jusqu'au bouton.
Aucun secret dans une mission ; ne jamais demander de mot de passe. Toute autre tâche qu'un modèle Claude pourrait
faire à sa place est proposée en tête du résumé.

| Fichier | Rôle |
|---|---|
| `README.md` | Résumé de la semaine en cours (en tête) + charte : mission, principes, protocole d'un run |
| `BACKLOG.md` | Vision, chantiers long terme, backlog priorisé, idées en vrac |
| `RESEARCH.md` | Veille : besoins utilisateurs, ce qui marche en health tech, avancées ML — avec sources |
| `IDEES.md` | Idées des runs « idées » (08 h / 20 h Paris), classées impact × faisabilité, avec sources et pistes |
| `runs/AAAA-MM-JJ-HHMM-<slug>.md` | Un compte rendu par exécution (un fichier par run = pas de conflit Git) |
| `semaines/AAAA-Sww.md` | Résumés des semaines passées |
| `INFRA.md` | Infrastructure (20/10 au soir) : Google Cloud `healthtrack-824b26`, connexion GitHub sans clé (WIF, `main` seulement), comptes de service, Vertex AI, Play, ce que la CI peut faire seule |
| `DESIGN.md` | Identité visuelle « Clair et précis » validée le 20/10 au soir : couleurs, polices, formes, icône, maquettes, étapes de mise en œuvre |
| `PRODUIT.md` | **Chantier produit (décisions du 20/10 au soir)** : décisions, 10 jalons et leur état, inventaire des écrans, « Actions du propriétaire » — à lire juste après ce résumé |
| `BIEN-ETRE-AUTO.md` | État des lieux et plan du chantier « bien-être entièrement automatique » (consigne §00000), décisions Y / X, ce qu'il faut valider sur le téléphone |
| `missions/Pxx.md` | Missions navigateur du propriétaire (décision du 12/11) : index et règles dans `missions/README.md` |
| `protocoles/<famille>.md` | Spécifications de protocoles d'appareils, écrites avec nos mots (sources citées) : le code des pilotes est écrit à partir d'elles |

---

## 000000000. Décisions produit du propriétaire du 20 octobre 2026 au soir — CADRE GÉNÉRAL (remplace §00000 / §0000000 comme cadre)

Objectif : un **produit vendable sur Google Play**, compréhensible en 30 s, sans jamais casser ce qui marche.
Détail complet, jalons, inventaire et actions du propriétaire : **[`PRODUIT.md`](PRODUIT.md)** (le prompt de la
routine fait foi). Points clés pour chaque run :
- **Workflow « Play — AAB »** (21/10) : tant que le propriétaire n'a pas fait P9, il est rouge sur `main` avec le
  message « Clé d'envoi Play absente » (ou « Accès refusé ») — c'est attendu, **pas** la « priorité absolue » de
  réparation ; tout autre échec de ce workflow, si.
- **Ordre** : signalement en cours éventuel → jalons de `PRODUIT.md` dans l'ordre (2 nettoyage → 3 variantes
  play / sideload → 4 onboarding + « aha » → 5 analyses avec délais → 6 Billing, paywalls, crédits, relais Gemini →
  7 FODMAP + PDF → 8 Health Connect → 9 i18n → 10 fiche Play). Un run = une étape testable et mergeable.
- **Textes** : « bien-être » (plus « humeur ») ; « local par défaut, IA optionnelle et clairement signalée » (jamais
  « 100 % privé ») ; jamais « diagnostiquer », « prédire une crise », « traiter » → « comprendre vos tendances »,
  « estimation, pas un diagnostic ». Garde-fou automatique : `app/src/data/wording.test.js`.
- **Gratuit / payant** : collecter est gratuit, comprendre est payant ; **ne jamais bloquer une fonction locale**.
- **Design** : pas de nouvelle identité tant que `journal/DESIGN.md` n'existe pas ; centraliser en tokens.
- **Interdits** : créer des comptes, payer, déployer, publier sur le Play Store → « Actions du propriétaire ».
- Le bien-être automatique (§0000000) et la montre (§000, maintenance A.1–A.3) restent valables, après les jalons.


**Ajout du 21/10 00:30** — le prompt apporte deux sections lues pour la première fois : **INFRASTRUCTURE ET
AUTONOMIE** (→ [`INFRA.md`](INFRA.md) : aucun identifiant dans la session ; Google Cloud et Google Play uniquement via
GitHub Actions sur `main` avec Workload Identity Federation ; Vertex AI sans clé API ; la routine peut déployer le
relais et publier sur les pistes de test, jamais en production) et **IDENTITÉ VISUELLE** (→ [`DESIGN.md`](DESIGN.md) :
« Clair et précis », tokens, Figtree + IBM Plex Mono embarquées, icône « H nuit », maquettes ; appliquée par étapes,
un run = une étape, captures claires et sombres). Couleurs : uniquement via `app/src/theme/tokens.css` (tests).

## 00000000. Signalement du propriétaire du 20 octobre 2026 à 19:05 — mise à jour bloquée sur « Téléchargement… » — corrigé au run 20/10 20:30 (à confirmer sur l'A56)

Bandeau « version 187 » figé sur « Téléchargement… » sans aucune indication (Galaxy A56, 4G). Cause : APK passé de
6,8 à 33,6 Mo (ONNX Runtime 18 Mo) et téléchargé d'un bloc en mémoire (`CapacitorHttp` → base64 → pont → `writeFile`),
sans délai ni progression. Correction : `AppUpdatePlugin` (DownloadManager + vérification taille / SHA-256 / paquet)
et `services/appUpdate.js` + `UpdateBanner` (progression, étapes, blocage 45 s, Réessayer, navigateur). La version
installée chez le propriétaire ne peut pas en profiter : **installation manuelle une fois** depuis
`https://github.com/spreadzenox/HealthTrack/releases/latest`, puis essai du bouton à la release suivante.
**Leçon** : tout ce qui grossit l'APK se mesure à la release (taille notée après chaque merge, déjà au protocole) ; un
téléchargement sans progression ni délai est une panne silencieuse — toujours afficher l'avancement et une sortie.

## 0000000. Consigne du propriétaire du 19 octobre 2026 au soir — lecture du bien-être 100 % automatique, sans attendre la calibration (prime sur l'ordre de §00000)

Message : **« Je ne veux pas avoir à attendre les 30 jours de calibration, quitte à embarquer un modèle plus puissant :
je veux une lecture du bien-être 100 % auto. »**
- Dès la **première lecture réussie**, l'app affiche une estimation de l'humeur et du bien-être (du moment et du jour),
  par un modèle pré-entraîné qui marche d'emblée, sans aucune note. Préférer un modèle qui sort **valence et éveil**
  (ex. HSEmotion `enet_b0_8_va_mtl`) plutôt que des classes d'émotions ; combiner visage et voix quand la voix sera là.
- Choisir le modèle le plus fiable qui tourne correctement sur un Galaxy A56 (LiteRT ou ONNX, GPU / NNAPI si possible),
  quelques dizaines de Mo acceptés ; documenter dans `journal/` le choix, les alternatives, la précision publiée, la
  taille, la latence, la consommation et la **licence (compatible obligatoire)** ; trop gros pour le dépôt →
  téléchargé au build ou au premier lancement depuis une source officielle, empreinte vérifiée ; aucune donnée de
  l'utilisateur envoyée.
- Notes manuelles et calibration personnelle **facultatives** : elles affinent (ligne de base, adaptation
  personnelle), elles ne conditionnent **jamais** l'affichage. Retirer « Rien n'est affiché avant… » et la condition
  des 30 jours partout où elle bloque.
- Honnêteté : niveau de confiance (lectures du jour, qualité / cadrage du visage, accord entre signaux), toujours
  « estimation », jamais diagnostic ; l'incertitude diminue avec les lectures et la calibration facultative.
- D5 (anti-circularité) et D6 (science personnelle) inchangés : l'estimateur n'utilise que visage, voix et
  auto-déclaration facultative.
- Livraison par étapes fusionnables : **1) estimation dès la première lecture avec le modèle actuel + verrou retiré
  (✅ run 19/10 22:30)** ; 2) modèle valence / éveil plus puissant ; 3) fusion visage + voix. Tests et captures à
  chaque étape.
- Runs « idées » : veille en priorité sur ce choix de modèle (comparatif précision / poids / licence des modèles
  valence-éveil faciaux et vocaux embarquables, benchmarks AffectNet, AFEW-VA…, retours de terrain).

**Décision de l'étape 1** (run 19/10 22:30, `app/src/services/mood/faceMood.js`) : en attendant le modèle valence /
éveil, une valence **a priori** est tirée des indices de blendshapes déjà mesurés (AU12, AU6 + AU12 → +, AU15, AU4,
AU1 → −, poids fixes documentés), note = 2,5 + 2,5 × valence ; le neutre de population est remplacé peu à peu par le
**visage habituel** de la personne (médianes 28 j, poids j / (j + 7)) ; la calibration Ridge sur les notes (≥ 14 jours,
gardée si ≥ 10 % mieux que la moyenne en LOO) prend le relais quand elle existe. Fourchette = √(erreur du modèle² +
dispersion des lectures² / n) × pénalités qualité / cadrage. Cohérent avec D6 : l'a priori est présenté comme une
hypothèse générale, supplantée par les données personnelles dès qu'elles suffisent. La porte `gate.js` reste, comme
**vérification facultative** affichée, sans rien bloquer.

## 000000bis. Signalement du propriétaire du 19 octobre 2026 à 15:05 — corrigé au run 19/10 16:30 — ✅ RÉSOLU (confirmé le 20/10 19:05)

Confirmé par la capture du propriétaire du 20/10 19:05 : carte « Humeur estimée — Confiance moyenne », 44 lectures
automatiques dans la journée, deux modèles d'accord. Chantier clos, ne pas rouvrir.


« J'ai déverrouillé plusieurs fois et toujours aucune prise de photo automatique. Le test manuel fonctionne. Je
déverrouille avec l'empreinte. » Diagnostic : « Aucun déverrouillage depuis minuit », service actif, caméra
autorisée (« seulement lorsque l'appli est utilisée »), batterie sans restriction. Cause : le récepteur
`USER_PRESENT` du service était enregistré `RECEIVER_NOT_EXPORTED` ; la diffusion vient de SystemUI (pas l'uid
système), donc filtrée. Correctif : récepteur `RECEIVER_EXPORTED` (diffusions protégées) livré sur le fil du service,
secours `UnlockWatch` (interrogation de `isKeyguardLocked` 60 s après `SCREEN_ON`, écran allumé déjà déverrouillé),
diagnostic v2 (allumages / déverrouillages du jour par source, dernier, démarrage du service, app-op caméra,
12 dernières tentatives avec l'erreur exacte), état « À relancer » + `start({ restart })`, guide Shizuku / ADB.
**Leçon** : une diffusion système reçue dynamiquement se teste avec son **émetteur réel** en tête (SystemUI ≠
system_server) ; `RECEIVER_NOT_EXPORTED` ne convient qu'aux diffusions de l'app elle-même. Et tout déclencheur doit
avoir un compteur « reçu » distinct du compteur « traité » pour que le diagnostic dise où ça casse.

## 000000. Signalement du propriétaire du 19 octobre 2026 à 08:37 — corrigé au run 19/10 10:30

« Je ne vois pas la carte pour la lecture du visage dans connecteur. » Cause : `connectorsLayout` ne mettait la carte
`face` en tête que **activée** ; désactivée, elle tombait dans le volet replié « Brancher une autre source », sous la
montre. Correctif : dans l'app Android (`isFaceSenseAvailable()`), `face` est toujours la première source active ;
`nothingSending` garde « Sources à brancher » ouvert au premier lancement ; message + « Réessayer » si le plugin natif
ne répond pas. Tests : `connectorsLayout.test.js`, `Connectors.test.jsx` (Android natif simulé), `FaceSenseCard.test.jsx`.
**Leçon** : une carte « censée être en tête » se vérifie dans l'état **par défaut** du propriétaire (non activée,
montre connectée), pas seulement avec le faux plugin actif.

## 00000. Consigne du propriétaire du 18 octobre 2026 au soir — *remplacée comme cadre général par §000000000 le 20/10 au soir* (le bien-être automatique reste un pilier)

Message du propriétaire : **« Ok à partir de maintenant concentration maximale sur la collecte entièrement automatique
du bien-être »**. Objectif : que HealthTrack connaisse l'humeur et le bien-être du propriétaire, jour après jour et au
fil de la journée, **sans qu'il ait rien à saisir** ; l'auto-déclaration en un geste reste possible comme calibration
et vérité terrain, jamais obligatoire.
- **Tous les runs de code** livrent une étape testable et fusionnable de ce chantier ; les runs « idées » (08 h / 20 h)
  y consacrent toute leur veille (émotions faciales / vocales embarquées, phénotypage par l'usage du téléphone, Emobot
  et concurrents, validité des mesures, retours d'utilisateurs, Android 14–16 / One UI).
- Contenu : points 4 (visage via service caméra « niveau 2 », voix, usage du téléphone / des réseaux sociaux), 5
  (anti-circularité) et 6 (science personnelle) des directives du 12/10 (§00).
- Ordre conseillé : (1) état des lieux + plan (**fait : [`BIEN-ETRE-AUTO.md`](BIEN-ETRE-AUTO.md)**) ; (2) cœur Y / X
  et test anti-circularité (existant) ; (3) visage (service niveau 2, modèle embarqué, aucune image gardée, diagnostic
  exportable) ; (4) voix ; (5) usage du téléphone / réseaux sociaux (décidé : **X**) ; (6) restitution simple
  (estimation du jour, incertitude, jamais un diagnostic).
- Signaux physiologiques de la montre (stress / VFC, FC, sommeil) : **décidé le 18/10 22:30 → X**, jamais en entrée
  de l'estimateur (voir `BIEN-ETRE-AUTO.md` §2).
- Validation sur l'appareil réel (Galaxy A56, One UI) : dire précisément au propriétaire quoi faire et quoi renvoyer,
  dans le compte rendu et dans le résumé de la semaine.
- **En pause** : petites corrections montre A.1–A.3 (livrées de toute façon le 18/10 16:30), nettoyage de l'UI (D1),
  performance (D2), interconnexion d'autres appareils. Exceptions : build / release cassés, PR « [Auto] » rouge,
  régression bloquante signalée, travail strictement nécessaire au bien-être automatique.

## 0000. Consigne du propriétaire du 18 octobre 2026 — PRIORITÉ ABSOLUE — *remplacée par §00000 le 18/10 au soir* (prime sur tout, y compris l'ordre du 12/10)

**A. Régression de l'écran montre** (capture du 18/10 11:06, « Ça ça ne marche pas ») : test bloqué sur « Test en
cours… » dès « Apps qui peuvent tenir la montre » ; carte « Libérer et appairer » qui propose « Appairer » alors que
la montre est appairée et synchronise ; « 14 pas aujourd'hui → 2 mesures » à 11 h à vérifier. Attendu : délai
maximal par étape, erreur claire au lieu d'un blocage, test qui marche montre déjà connectée, carte cohérente avec
l'état réel, synchro complète ; tests pour chaque cas ; ne casser ni l'appairage, ni l'authentification, ni la
synchro. → **Corrigé au run du 18/10 12:30** (voir son compte rendu). **Confirmé sur l'appareil réel par le
propriétaire (capture du 18/10 15:03)** : le test se termine (« Relancer le test »), titre « HUAWEI WATCH GT 6 Pro-169 »,
verdict « La montre répond à HealthTrack — protocole v2, HiChain 3 (GCM) ; HealthTrack synchronise déjà cette montre
(dernière synchro réussie il y a 4 h) : rien d'autre à faire ». Étapes : ✓ Bluetooth · – Apps (« délai dépassé
(8 s) ») · ✓ Recherche (appairée, ne s'annonce pas) · ✓ Connexion directe (classique) · ! Services (« 2 services
connus, Huawei non listé ») · ✓ Canal Huawei · ✓ Paramètres du lien. **Restes à traiter en petites corrections (un
seul run, sans freiner B)** : **A.1** détection des apps rapide et fiable (ou échec expliqué) ; **A.2** plus
d'avertissement « Huawei non listé » quand le canal s'ouvre en classique ; **A.3** resynchro de fond réellement à la
fréquence prévue + historique du jour complet ; tests pour chaque cas. → **A.1–A.3 livrés au run du 18/10 16:30.**
**B. Ensuite : l'estimation automatique du bien-être et de l'humeur** (« une fois que c'est fixé j'aimerais que ça
avance le côté estimation du bien-être automatique ») : D4 (humeur captée par visage / voix, approche Emobot) et D5
(anti-circularité) passent **devant** D1 (nettoyage de l'UI) et D2 (performance), en respectant D6.
**Ordre des « Prochaines étapes » (BACKLOG)** : 1) petites corrections montre restantes (A.1 à A.3) ; 2) estimation automatique du
bien-être (D4 + D5, D6) ; 3) nettoyage de l'UI ; 4) performance. Runs « idées » : la régression d'abord tant
qu'elle n'est pas fusionnée.

## 000. PRIORITÉ ABSOLUE (propriétaire, 12 octobre 2026 au soir) — la montre d'abord → **EN MAINTENANCE depuis le 15/10**

> **Mise à jour du propriétaire du 15 octobre 2026, mot pour mot : « Ça marche côté montre, plus besoin de se
> concentrer là-dessus ».** Objectif atteint : HealthTrack appaire, authentifie et relit la GT 6 Pro sans
> Gadgetbridge ni Huawei Santé. **D3 passe en maintenance** : les runs ne le traitent plus en premier. On n'y revient
> que pour (1) corriger une régression, (2) exploiter un journal de diagnostic envoyé par le propriétaire, ou
> (3) compléter au fil de l'eau (types de données manquants : stress, VFC de journée, séances auto ; resynchro en
> arrière-plan) quand c'est le travail le plus utile du moment. **L'ordre redevient celui du §00 : D1 (nettoyage de
> l'UI) en tête, puis D2, D4, D5, D6.** Les règles ci-dessous (parcours, licence, méthode, pilote générique) restent
> valables pour tout travail sur les montres.


**HealthTrack devient l'app principale de communication avec la ou les montres, sans Gadgetbridge ni app constructeur.**
Hors runs « idées », **chaque run travaille d'abord sur ce chantier (D3)**, avant le nettoyage et la performance,
jusqu'à ce que la Huawei Watch GT 6 Pro du propriétaire remonte ses données dans HealthTrack. Les runs « idées » de
08 h et 20 h y consacrent aussi une bonne part de leur recherche.

- **Parcours visé, en un minimum de gestes** : autodétection (scan BLE + appareils appairés, empreinte : nom, services,
  données fabricant, Device Information Service) → savoir ce qui tient la montre (apps installées : Huawei Santé,
  Gadgetbridge, Zepp, Mi Fitness… dans `<queries>` ; appairage système ; réponse aux paramètres du lien et à
  l'authentification) → **libération** (bouton qui ouvre la boîte de désinstallation Android de l'app concurrente,
  `ACTION_DELETE` + `REQUEST_DELETE_PACKAGES`, ou ses réglages pour lui retirer le Bluetooth ; Android interdit la
  désinstallation silencieuse et la réinitialisation à distance : un geste de l'utilisateur, guide pas à pas avec le
  menu exact de la montre ; **jamais** « dissocier dans Huawei Santé » ; plan B identifiant de compte Huawei) →
  **assistant d'appairage** (liaison Android, authentification Huawei, clés générées et stockées en local seulement) →
  **synchronisation** (FC, sommeil, pas, SpO₂, stress / VFC, séances) puis resynchro en arrière-plan (WorkManager ou
  service de premier plan) → IndexedDB.
- **Méthode** : plugin Capacitor natif (Java / Kotlin) pour le Bluetooth et le protocole. Étudier Gadgetbridge (paquets
  Huawei, issues / PR GT 6, HiChain), `zyv/huawei-lpv2` (MIT), CCC eh19, toute doc publique ; rétro-ingénierie
  d'interopérabilité permise (directive UE 2009/24, art. 6).
- **Licence (décision du propriétaire)** : réimplémentation totale, HealthTrack ne passe pas sous AGPL. Lire pour
  comprendre, **jamais** copier ni traduire ligne à ligne. D'abord la spécification avec nos mots
  (**`protocoles/huawei.md`**, sources citées), puis le code à partir d'elle. Pilote compact : seulement ce dont
  HealthTrack a besoin.
- Jamais de firmware, d'APK, de code décompilé propriétaire ni de clé extraite d'une app constructeur dans le dépôt.
- **Étapes livrables, chacune mergeable seule** : (a) écran de diagnostic qui déroule chaque étape et exporte un
  journal (le propriétaire le renvoie, le run suivant le lit) ; (b) détection et libération ; (c) authentification ;
  (d) synchronisation et resynchro en arrière-plan. Tests sur trames d'exemple à chaque étape.
- Un **pilote dans un registre générique**, pour ajouter d'autres montres et familles de protocoles ensuite.
- **Consigne du propriétaire du 14/10/2026 (≈ 12:25), mot pour mot : « Maintenant que ça marche tu peux nettoyer
  l'UI ».** La connexion à la GT 6 Pro fonctionne (association acceptée par la montre, journal v124). L'interface de la
  montre se réduit à une seule carte : par défaut l'état (connectée, batterie, dernière synchro, mesures) et
  « Synchroniser la montre » ; tout le technique (étapes, « Refaire l'appairage », test, « Libérer et appairer », export
  du journal) dans « Diagnostic » replié, sans perdre l'export ; pas de bandeaux redondants. Ensuite : passe de
  nettoyage générale (D1), puis performance (D2). La priorité absolue reste active **tant que de vraies mesures
  n'apparaissent pas dans l'historique** (run du 14/10 12:30 : fenêtre de synchro et totaux du jour corrigés).

## 00. Directives du propriétaire (12 octobre 2026) — priment sur tout le reste (la montre §000 est en maintenance depuis le 15/10)

Constat du propriétaire : l'app devient un « sac à features ». **Hors runs « idées », les runs traitent ces chantiers
dans cet ordre, avant toute nouvelle fonctionnalité** (chantiers D1–D6 de `BACKLOG.md`) :

1. **D1 — Passe de nettoyage.** Inventaire de chaque écran, champ, carte, réglage ; supprimer / fusionner le redondant,
   le peu utile, le désormais captable automatiquement. **Ne jamais demander une donnée que l'app capte déjà**
   (ex. « écran tard » auto-détecté → plus demandé). Données existantes toujours lisibles (migration, import / export) :
   seuls l'affichage et la saisie sont simplifiés. Lister dans le compte rendu ce qui est retiré et pourquoi.
2. **D2 — Performance.** L'app lag au chargement des courbes. **Mesurer d'abord** (profil, temps par page, volume lu
   dans IndexedDB), puis : cache d'agrégats journaliers / hebdo invalidés à l'écriture, requêtes IndexedDB par index et
   par plage, mémoïsation, sous-échantillonnage des longues séries, calculs lourds en Web Worker, graphiques différés.
   Une mesure / un test anti-régression ; chiffres avant / après dans le compte rendu.
3. **D3 — Montre Huawei en direct, sans app tierce** (remplacé et promu par la **priorité absolue, §000**). La GT 6 Pro ne se connecte pas, même avec Gadgetbridge.
   HealthTrack fait tout elle-même (seules étapes manuelles : autorisations Android) : découverte BLE, connexion,
   authentification, récupération (FC, sommeil, pas, SpO₂, stress / VFC…), resynchro en arrière-plan. Protocole Huawei
   réimplémenté d'après la documentation et les observations publiques, **sans code AGPL**, tests sur trames d'exemple.
   Commencer par **diagnostiquer** l'échec actuel : journal de connexion lisible + écran de diagnostic. Documenter la
   contrainte d'appairage (montre liée à Huawei Santé → quoi faire exactement). Ce qui n'est pas vérifiable sans la
   montre : livré avec un mode diagnostic qui permet au propriétaire **d'exporter les logs** pour le run suivant.
4. **D4 — Humeur « à la Emobot » : signaux émotionnels directs.** Visage (caméra frontale, modèle local d'émotions
   faciales : MediaPipe / TFLite / ONNX), voix (timbre, prosodie : modèle local d'émotion vocale), usage des réseaux
   sociaux (temps, apps, contenu si faisable). Captation la plus continue possible, **traitement 100 % sur l'appareil,
   aucune image ni audio brut conservé** (seulement les scores). Documenter les vraies limites d'Android (caméra / micro
   en arrière-plan, service de premier plan + notification, indicateurs de confidentialité, Accessibility, UsageStats) ;
   construire le meilleur possible dedans (ex. capture opportuniste au déverrouillage / à l'usage).
5. **D5 — Pas de raisonnement circulaire (non négociable).** Y = humeur, estimée **uniquement** par des signaux
   émotionnels directs (visage, voix, auto-déclaration). X = comportements et contexte (sommeil, activité, écran,
   alimentation…), qui servent seulement à expliquer Y. Les réseaux sociaux sont soit dans l'estimateur, soit dans les
   X : choisir et documenter. **Liste déclarée des entrées de l'estimateur + test qui échoue** si une variable est à la
   fois entrée de l'estimateur et facteur des corrélations. Retirer les entrées comportementales des estimateurs
   existants. Contrôler aussi : ordre temporel (X avant Y), comparaisons multiples, taille d'échantillon minimale,
   formulations qui ne confondent pas corrélation et causalité.
6. **D6 — Science personnelle, pas de normes imposées.** Le but : vérifier, pour **cet** utilisateur, quels facteurs
   influent réellement sur son humeur et son bien-être ; ses données font foi (si l'écran le soir va chez lui avec une
   meilleure humeur, l'app le montre tel quel). Aucun X codé « bon » ou « mauvais », aucun score / alerte / conseil qui
   pénalise un comportement par principe. Les normes générales = hypothèses (quoi examiner d'abord, quoi tester, a
   priori faible), supplantées par les données personnelles dès qu'elles suffisent ; quand elles se contredisent, le
   dire simplement, sans culpabiliser. Revoir scores, conseils et messages normatifs (ex. « écran tard = mauvais »).

Runs « idées » : privilégier les idées qui **simplifient et consolident** plutôt que celles qui ajoutent des écrans.
Conséquence sur §0 ci-dessous : la priorité n° 3 (humeur) ne s'appuie plus sur sommeil / VFC / activité / écran comme
entrées de l'estimation (ce sont des X), mais sur des signaux émotionnels directs.

## 0. Directions du propriétaire (11 octobre 2026) — priment sur le choix libre du mode

- **Vision** : HealthTrack devient le **hub ultime de la santé, de l'humeur et de la vie** de l'utilisateur, voire un
  assistant personnel : un « humain augmenté par les données » (connaissance de soi et décisions guidées par beaucoup
  de données, sans modification du corps). Il faut donc **capter beaucoup de données**. Tout reste sur le téléphone :
  ne pas brider les idées par excès de prudence sur la vie privée.
- **Priorité n° 1 — simplifier la vie** : tout ce qui peut être capté automatiquement doit l'être ; la saisie manuelle
  devient le dernier recours, en un geste minimum.
- **Priorité n° 2 — objets connectés (gros chantier)** : détecter automatiquement les équipements / apps santé présents
  ou connectés au téléphone et récupérer leurs données sans intervention. Cas concret : **Huawei Watch GT 6 Pro**
  (absente de Health Connect). Puis Samsung, Garmin, Fitbit, Xiaomi/Zepp, Withings, Oura, Polar… Étape manuelle
  inévitable → guide pas à pas dans l'app.
  - **Données brutes d'abord** (montre, bague, capteurs) ; sans API ouverte : reverse engineering à des fins
    d'interopérabilité (protocoles BLE documentés, exports, sauvegardes, captures BLE), viser une **connexion BLE
    directe** (plugin Capacitor natif si besoin). Respecter les licences (Gadgetbridge = AGPL : **ne pas copier son
    code**, réimplémenter d'après la documentation du protocole), ne jamais committer clés, secrets ni firmware
    propriétaire, documenter les limites (montre appairée à une seule app à la fois…).
  - **Approche générique** : couche de connexion avec autodétection (scan BLE, empreinte : nom annoncé, UUID de
    services, données fabricant, Device Information Service) → choix automatique du pilote. D'abord les **profils BLE
    standard** (FC 0x180D, batterie, balance, tensiomètre, glycémie, oxymètre, vélo/course…), puis les **familles de
    protocoles propriétaires** partagées entre modèles. Registre de pilotes extensible, détection des capacités plutôt
    que listes de modèles, repli propre pour un appareil inconnu (empreinte collectée localement).
- **Priorité n° 3 — humeur et bien-être captés automatiquement** (inspiration Emobot) : estimation à partir de
  signaux passifs (sommeil, VFC, activité, usage du téléphone, voix, visage, conversations), traitée sur l'appareil,
  toujours présentée comme une **estimation**, jamais un diagnostic.
- **Conversations** : importer les résumés des enregistreurs (Omi, Plaud, Limitless, Bee… et équivalents) ou faire
  pareil avec le micro du téléphone, pour le journal et l'humeur ; stockage local ; rappel simple (sans blocage) que
  l'enregistrement d'autrui peut demander leur accord selon le pays.
- **Recommandations de matériel** utile (capteurs, wearables) quand elles servent le suivi.
- **Runs « idées »** (08 h et 20 h, heure de Paris) : pas de code produit ; se mettre à la place de l'utilisateur,
  chercher (Reddit QS / Biohackers / wearables…, LinkedIn, wearables récents, reverse engineering, enregistreurs de
  conversations, humeur, ML embarqué, meilleures apps) et enrichir **`IDEES.md`** (idées classées par impact et
  faisabilité, besoin servi, sources, dates, pistes d'implémentation), puis faire entrer les meilleures dans
  `BACKLOG.md`. Les garde-fous de fusion s'appliquent (tests verts même si seul le journal change).

Conséquence sur le principe 3 ci-dessous : « local-first » reste la règle (rien ne sort de l'appareil hors Gemini
déclenché par l'utilisateur), mais **à l'intérieur du téléphone** on capte large.

## 1. Mission

Faire de HealthTrack **la meilleure app de santé personnelle possible** : celle qui
transforme les données d'une personne (alimentation, sommeil, activité, cœur, corps,
humeur, habitudes) en **compréhension** et en **actions concrètes** pour aller mieux —
sans friction de saisie, et sans que les données quittent l'appareil.

L'utilisateur (propriétaire du dépôt) passe une fois par semaine : il installe la
dernière version via la **mise à jour en 1 clic** et découvre les changements dans la
page **Nouveautés**. Chaque semaine doit donc apporter des progrès visibles et fiables.

## 2. Principes non négociables

1. **Ne jamais casser l'app installée.** Le mécanisme de mise à jour (`UpdateBanner`,
   `services/updateCheck.js`, `services/installUpdate.js`, `.github/workflows/build-release.yml`,
   `android/app/debug.keystore`) est vital : s'il casse, l'utilisateur est bloqué sur une
   vieille version. Toute modification de ces fichiers exige des tests et une justification.
2. **Ne jamais perdre de données.** Toute évolution du schéma IndexedDB passe par une
   migration testée (`storage/localHealthStorage.js`, `DB_VERSION`). L'export/import JSON
   doit rester compatible avec les anciens fichiers.
3. **Local-first et vie privée.** Aucune donnée de santé n'est envoyée à un serveur tiers,
   sauf les appels Gemini explicitement déclenchés avec la clé de l'utilisateur. Pas de
   nouveau service distant sans nécessité forte, documentée dans le run.
4. **Honnêteté scientifique.** Pas d'allégation médicale ni de diagnostic. Corrélation ≠
   causalité : toujours afficher l'incertitude (intervalle, taille d'échantillon), et
   citer les références (recommandations OMS/ANSES/EFSA…) quand l'app donne un repère.
5. **TDD.** Écrire le test qui échoue, puis le code (voir `CONTRIBUTING.md`). Le visuel
   pur n'exige pas de test, mais exige une **vérification visuelle**.
6. **Un run = un changement cohérent, fini, vérifié et livré.** Les gros chantiers sont
   découpés en étapes livrables (voir `BACKLOG.md` → Chantiers). Mieux vaut un petit
   progrès livré qu'un gros chantier à moitié fait.
7. **Respecter le travail des autres** : ne pas toucher aux PR/branches qui ne sont pas
   celles de la routine (ex. branches `cursor/*`), sauf pour en récupérer des idées.

## 3. Protocole d'un run

### 3.1 Démarrage (≈ 5 min)
1. `git fetch origin main` puis partir de `origin/main` à jour sur la branche de travail.
2. `cd app && npm ci`.
3. Lire ce fichier, `BACKLOG.md`, et les **5 derniers comptes rendus** (`ls journal/runs | tail -5`).
   Regarder aussi `journal/diagnostics/` : un journal de montre déposé par le propriétaire oriente la priorité absolue (§000).
4. Vérifier les PR ouvertes par la routine (titre préfixé `[Auto]`) : une PR rouge ou en
   conflit d'un run précédent est **la priorité absolue** — la réparer et la fusionner
   avant toute autre chose (ou la fermer en expliquant pourquoi dans le compte rendu).

### 3.2 Choisir le type de run
Regarder la répartition des derniers runs et choisir ce qui apporte le plus maintenant.
Repères (pas des règles rigides) :

| Type | Quand | Contenu |
|---|---|---|
| 🐛 **Bugs & vérif visuelle** | ≥ 1 run sur 4 ; toujours après un gros chantier | `npm run visual` (+ `--empty`, `--light`), lire **chaque** capture, traquer erreurs console, débordements, états vides/erreur, cas limites ; écrire le test qui reproduit puis corriger |
| 💡 **Idées** | runs de 08 h et 20 h (heure de Paris) | Pas de code produit : recherche orientée utilisateur → `IDEES.md` + meilleures idées dans `BACKLOG.md` |
| 🔭 **Recherche** | ~1 run sur 6, jamais deux de suite | Recherche web (besoins réels, apps qui marchent, publications ML/santé récentes) → `RESEARCH.md` + nouvelles idées priorisées dans `BACKLOG.md`. Finir si possible par un quick win issu de la recherche |
| 🎨 **UI / ergonomie** | régulièrement | Réduire la friction (moins de taps), lisibilité, hiérarchie visuelle, cohérence du design system, accessibilité (contraste, tailles tactiles ≥ 44 px), mode clair. Captures avant/après obligatoires |
| 🏗️ **Travail de fond** | le reste du temps | Nouvelles fonctionnalités, moteur d'analyse / ML, architecture, performance, dette technique, tests |

En cas de doute : prendre l'item du haut de `BACKLOG.md` → « Prochaines étapes ».

### 3.3 Réaliser
- TDD, code lisible qui ressemble au code existant, UI en **français**.
- Toujours penser mobile (viewport ~412 px, doigts, une main) et données réelles imparfaites
  (trous, doublons, fuseaux horaires, montre non portée).

### 3.4 Vérifier — obligatoire avant de livrer
1. `npm run test` → tout vert.
2. `npm run lint` → **pas plus d'erreurs qu'avant** (baseline dans le dernier compte rendu ;
   en réduire le nombre est un bonus apprécié).
3. `npm run build` → OK.
4. `npm run visual` (pages concernées au minimum, avec `--routes=`) et **regarder les captures**
   `app/.visual/tiles/*.png` avec l'outil de lecture d'image. Comparer avant/après pour toute
   modification visuelle (`--out=.visual/avant` sur `origin/main`, puis `--out=.visual/apres`).
   Le script échoue sur erreur JS ; il signale aussi les débordements horizontaux.
5. Relire son diff de façon critique : qu'est-ce qui pourrait casser chez l'utilisateur ?

### 3.5 Livrer
1. **Nouveautés in-app** : pour tout changement visible par l'utilisateur, ajouter
   `app/src/data/changelog/AAAA-MM-JJ-HHMM-<slug>.json` (heure UTC, langage simple, orienté
   bénéfice : « Le graphique du sommeil se lit mieux sur petit écran », pas « refactor CSS »).
2. **Compte rendu** : créer `journal/runs/AAAA-MM-JJ-HHMM-<slug>.md` (modèle ci-dessous) et
   mettre à jour `BACKLOG.md` (cocher, ajouter, re-prioriser).
3. **Résumé de la semaine** (en tête de ce fichier) : l'enrichir — ce que l'utilisateur verra dans
   l'app, ce qui a changé en coulisses, les points d'attention, une ligne dans le tableau des runs.
   Écrit pour l'utilisateur (clair, concret, sans jargon). Nouvelle semaine ISO (lundi, heure de
   Paris) → déplacer l'ancien bloc dans `semaines/AAAA-Sww.md` et repartir d'un bloc vide.
4. Commit(s) clairs, push, PR vers `main` intitulée `[Auto] <résumé>`, corps = résumé du run. Les captures
   du journal (`journal/**/*.png`) sont suivies par git depuis le 12/11 17:35 (plus de `git add -f`) : vérifier quand
   même avec `git ls-files` que chaque capture citée dans le résumé existe (oubli du 09/11 au soir, puis du 12/11
   00:35 à 15:35 : liens morts).
5. Attendre la CI (s'abonner à l'activité de la PR, pas de boucle d'attente) : **Frontend (Vitest)**
   et **Build APK** doivent être verts (*Build APK* échoue = la release échouera aussi). Les jobs
   émulateur sont longs : les attendre seulement si le changement touche `android/`, Capacitor
   ou Health Connect.
6. CI verte **et** vérifications du §3.4 faites → **fusionner (squash)** : le push sur `main` déclenche le build de l'APK et la
   release que l'utilisateur installera en 1 clic. CI rouge → corriger et recommencer.
7. Après la fusion, vérifier que le workflow **Build & Release** de `main` a réussi et publié
   la release `v<N>` avec son APK. S'il échoue (même sans lien avec ton changement : image des
   runners, action obsolète…), le réparer est la priorité absolue — sans release, l'utilisateur
   ne reçoit plus rien.
8. Si le run ne peut pas aboutir (ou si une vérification du §3.4 échoue) : laisser la PR ouverte, documenter précisément l'état
   et la suite dans le compte rendu — le run suivant reprendra.

### Modèle de compte rendu

```markdown
# AAAA-MM-JJ HH:MM UTC — <titre>

**Type** : 🐛 / 🔭 / 🎨 / 🏗️  ·  **PR** : #NN (fusionnée / ouverte)

## Pourquoi
<le besoin, l'observation ou la source qui a motivé ce run>

## Ce qui a été fait
- …

## Vérifications
- Tests : NNN ✅ · Lint : NN erreurs (avant : NN) · Build ✅
- Visuel : pages vérifiées, ce qui a été observé

## Apprentissages / décisions
- …

## Suite proposée
- …
```

## 4. Outillage

- **Ne rien pousser sur une PR pendant son build iPhone** (29/11) : sur une PR, le filtre `paths` de `ios-build.yml`
  porte sur tout le diff de la PR, donc même un push du journal seul relance le workflow et `cancel-in-progress` annule
  le build en cours. Pousser le journal avant de passer la PR en « prête », ou après la fin du build (il est alors
  sauté par « Code iOS changé depuis le dernier build ? »).
- **Vérification visuelle** : `cd app && npm run visual` — lance Vite, injecte ~75 jours de
  données de démo corrélées (`scripts/visual/demoData.mjs`), capture chaque page dans un
  viewport Galaxy A56 (412×915, Chromium/Playwright). Options : `--empty`, `--light`,
  `--routes=/,/food`, `--radar` (début d'infection simulé), `--wellbeing-gap` (pas de note de J−9 à J−4), `--food-analysis` (analyse photo
  simulée sur /food, réponse Gemini factice), `--update-banner`, `--wellbeing-prompt`, `--whats-new`, `--out=`,
  `--click="Analyse avancée"` (clique un bouton avant la capture, ex. un onglet),
  `--viewport` (capture de l'écran visible, pour les éléments fixes), `--insets=24,48` (simule les
  barres système d'Android 15+ ; à combiner avec `--viewport`).
- **Captures sur émulateur Android réel** : chaque PR produit les artefacts `screenshots-samsung-a56-api35`
  et `-api36` (`screenshot_app.png`, `screenshot_plus.png` + arbres `ui_*.xml`). Les récupérer avec
  `gh api repos/spreadzenox/HealthTrack/actions/runs/<id>/artifacts` puis `…/artifacts/<id>/zip`, et les
  regarder pour tout changement d'interface. Toujours utiliser `var(--safe-top)` / `var(--safe-bottom)`,
  jamais `env(safe-area-inset-*)` directement (WebView ≤ 139).
  Pour une interaction précise (clic, saisie, modale), écrire un petit script Playwright
  ad hoc dans le scratchpad en s'inspirant de `visual-check.mjs`.
- **Données de démo** : enrichir `demoData.mjs` quand une nouvelle donnée apparaît, pour
  que les captures restent représentatives.
- **GitHub** : outils `mcp__github__*` s'ils sont présents ; sinon `gh api` (REST uniquement — le
  GraphQL est bloqué dans les sessions, donc pas de `gh pr create` / `gh pr checks`) :
  - PR : `gh api repos/spreadzenox/HealthTrack/pulls -f title='[Auto] …' -f head=<branche> -f base=main -f body=…`
  - checks : `gh api repos/spreadzenox/HealthTrack/commits/<sha>/check-runs --jq '.check_runs[]|[.name,.status,.conclusion]|@tsv'`
  - merge : **préférer** l'outil `mcp__github__merge_pull_request` (squash, `expectedHeadSha`) — le
    `gh api -X PUT …/pulls/<n>/merge` a été refusé par les permissions d'une session (run 17:40)
  - release : `gh api repos/spreadzenox/HealthTrack/releases/latest --jq .tag_name`
  - attendre la CI sans boucle active : outil Monitor (boucle `until` sur les check-runs) ou abonnement à la PR.
- **Mécanique de la routine** : la tâche planifiée « HealthTrack — amélioration autonome » réveille
  toutes les 2 h une session « orchestrateur » qui crée une **session neuve avec le dépôt attaché**
  (seul moyen d'avoir le droit de pousser) et lui transmet le prompt du run. Chaque run est donc
  indépendant : sa seule mémoire est ce dossier. Sessions de run étiquetées `healthtrack-routine`.
- **CI** : `Tests` (Vitest, rapide) sur PR ; `Test — émulateur Samsung Galaxy A56` (long) ;
  `Build & Release` sur push `main` → release `v<run_number>` + APK (sauf si le push ne touche
  que `journal/` : un run de pure veille ne publie donc pas de release vide).

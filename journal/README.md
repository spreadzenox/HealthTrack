# Journal de bord de Claude — HealthTrack

## 📅 Semaine en cours — S50 (lundi 7 → dimanche 13 décembre 2026)

> Résumé tenu à jour à chaque run : **c'est ce que lit le propriétaire chaque semaine.**
> Le premier run d'une nouvelle semaine archive ce bloc dans `semaines/AAAA-Sww.md` et en ouvre un neuf.
> Semaine précédente : [`semaines/2026-S49.md`](semaines/2026-S49.md) (polissage d'après les personas et revues en
> captures : « Encore N choses » qui dit lesquelles, pesto à 20 g, une note de bien-être en entier, jours sous les
> barres d'Objectifs, Sauvegarde et export CSV qui nomment vos données, cadeaux de la première semaine sur l'îlot en
> image fixe ; TestFlight 1521.1521 chez les testeurs ; 48,3 h de Mac).

**🧭 11/12 : décisions du propriétaire (routine en pause depuis le 08/12, par lui).** App Store : version 893 avec la
build **1552.1552** soumise à l'examen par le propriétaire, avec les 3 abonnements (prix de départ refaits avec la France
pour référence, mêmes montants ; Copyright « 2026 Halcya »). Gold offert aux testeurs Android prolongé jusqu'au 31/01
inclus (#1503, relais redéployé). Sécurité des données Google envoyée avec « Infos de santé » (P51 fait). Tendances ›
Jour reste gratuit (POLISH-REVUE-16). Heures de Mac : option 1, le build iOS d'une PR seulement si elle touche
`iphone/` ou le code natif (#1504). Propositions produit tranchées (voir « Toujours en attente de vous »).

**🩹 08/12 09:30 : Votre bien-être, « 0,0 pt » et « encore 7 jours » (POLISH-SIM-247, 248).** Dans « Ce qui va avec », un lien qui s'arrondit à zéro s'écrit « 0,0 pt » (même règle dans le détail d'un jour de Tendances). Le compte à rebours dit « encore 7 jours ». Correctifs partagés entre Android et iPhone. Ce jour-là, Apple avait approuvé la build **1552.1552** pour « Testeurs Halcya » et la build 1540.1540 avait expiré. [Compte rendu](runs/2026-12-08-0930-bien-etre-chiffres.md)

**💡 08/12 08:30 : deux personas du matin, six petits défauts ; la version d'hier soir est sur TestFlight.** « Tout mesurer » (iPhone seul, premier jour) et « Stressé et pressé » (Samsung + Galaxy Watch, 45ᵉ jour). Relevés : à l'accueil, la carte Météo dépasse à droite de l'écran ([capture](simulations/captures/2026-12-08-0830-tout-mesurer-J1/meteo-debord.png)) ; l'accueil dit « Les 6 derniers mois sont importés » puis la visite « Vos 30 derniers jours arrivent » ; sur iPhone, « Ce que Halcya suit » ne cite pas le sommeil que Santé envoie ; « −0,0 pt » et « encore 7 » dans Votre bien-être ([capture](simulations/captures/2026-12-08-0830-stresse-et-presse-J45/liens-techniques.png)) ; Agir promet vos essais dans le rapport médecin, Sauvegarde dit qu'il attend un repas. **POLISH-SIM-244 à 249**, aux prochains runs de code. Encore une persona qui cherche le cœur et la dépense de sa montre dans Données (« go courbes ») et une perdue dans les délais (PROP-SIM-22). Le cron de TestFlight du 07/12 au soir est parti ce matin à 06:45 UTC : **1552.1552** est chez « Testeurs Halcya » et en examen bêta chez Apple ; plus besoin du bouton « Run workflow ». L'Alpha du 07/12 au soir n'est pas partie ; le rattrapage de cette nuit est le premier. Journal seul, aucun build iPhone. [Synthèse](simulations/2026-12-08-0830-synthese.md) · [Compte rendu](runs/2026-12-08-0830-personas-matin.md)

**🔧 08/12 07:30 : les envois du soir ont maintenant un rattrapage quand le cron de GitHub saute (CD-RATTRAPAGE, mergée #1500 à 06:48 UTC).** Le cron de GitHub est parti jusqu'à 19 h en retard cette semaine, a sauté TestFlight le 03/12 et rien n'est parti du 07/12 au soir (ni Alpha, ni TestFlight). « Play — Alpha » et « iOS — TestFlight » ont chacun deux heures de rattrapage dans la nuit ; seule la première exécution du créneau décide, les suivantes ne font rien : pas d'examen de Google annulé par un envoi en double, pas une minute de Mac de plus. Rien ne change dans l'app ; aucun build iPhone. Limite : si GitHub ne lance plus aucun cron, les rattrapages non plus. ⚠️ Ce matin, toujours rien du 07/12 au soir : bouton « Run workflow » de « iOS — TestFlight » sur main si vous voulez la version d'hier sur TestFlight avant ce soir. [Compte rendu](runs/2026-12-08-0730-rattrapage-envois.md)

**🧰 08/12 06:30 : l'outil des personas donne des sources fidèles (PERSONAS-OUTIL-9 soldée).** Une persona « téléphone sans Health Connect » ne reçoit plus de mesures « Samsung Health », et « tout mesurer » sur iPhone voit son Apple Watch et sa balance Withings chacune à sa place ([capture](runs/captures/2026-12-08-0630/outil-full-iphone-sources.png)). Rien ne change dans l'app ; aucun build iPhone. Revue en captures (Réintroduction, Confort digestif, Sauvegarde, Nouveautés) sans défaut. « Votre avis » : 6 avis sur les 7 derniers jours, dont 5 compliments ([`AVIS.md`](AVIS.md), remis à jour). ⚠️ Toujours aucun envoi du 07/12 au soir (TestFlight, Alpha) à 06:30 ; le lancement manuel de TestFlight reste refusé à cette session : si rien n'est parti ce soir, bouton « Run workflow » de « iOS — TestFlight » sur main. [Compte rendu](runs/2026-12-08-0630-outil-sources.md)

**🚚 08/12 05:30 : #1497 mergée (POLISH-SIM-243, « Vos apports jusqu'ici » sans kcal).** Captures Android et iPhone regardées avant le merge ; release **v1073** (35,8 Mo). ⚠️ Les envois du 07/12 au soir (TestFlight, cron 21:20 ; Alpha, cron 23:45) n'étaient toujours pas partis à 05:35 à Paris, plus tard que tous les retards déjà vus du cron de GitHub ; le lancement manuel de TestFlight a été refusé par les permissions de cette session. Si rien n'est parti d'ici ce soir : bouton « Run workflow » de « iOS — TestFlight » sur main. [Compte rendu](runs/2026-12-08-0530-merge-243.md)

**🩹 08/12 03:30 : Tendances, l'estimation à côté de votre note dit d'où elle vient (POLISH-SIM-242).** Dans le détail d'un jour, « noté « douleur » · estimation du jour 2,4 » faisait croire à une persona que l'app ne la croyait pas. Ce 2,4 est le point de la courbe, lissée avec les jours voisins : la ligne dit maintenant « estimation du jour 2,6 avec les jours voisins », votre note reste le chiffre du jour ([capture](runs/captures/2026-12-08-0330/tendances-jour-jours-voisins.png), [sombre](runs/captures/2026-12-08-0330/tendances-jour-jours-voisins-sombre.png)). Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. #1495 (POLISH-SIM-240, 241) mergée le 07/12 à 10:30 ; aucun run ensuite jusqu'à celui-ci. Envois Alpha et TestFlight du 07/12 au soir pas encore partis à 02:30 UTC (retard habituel du cron de GitHub). [Compte rendu](runs/2026-12-08-0330-estimation-jours-voisins.md)

**🩹 08/12 04:30 : Ma journée, vos apports sans kcal si vous ne comptez pas les calories (POLISH-SIM-243).** Après « Ne pas compter les calories », la ligne « Vos apports jusqu'ici » du bloc digestif montrait encore le total de kcal ; elle ne garde plus que protéines, glucides, lipides et fibres ([capture](runs/captures/2026-12-08-0430/ma-journee-apports-sans-kcal.png), [sombre](runs/captures/2026-12-08-0430/ma-journee-apports-sans-kcal-sombre.png)). En reproduisant, un second défaut : cette ligne n'apparaissait qu'après une visite de Nutrition ou d'un repas (table des aliments pas encore chargée) ; elle se montre maintenant dès l'ouverture. Nutrition et le détail d'un repas gardent les kcal (pages qu'on ouvre exprès). **#1496** (« avec les jours voisins » dans Tendances › Jour) mergée, release **v1072** (35,8 Mo), après captures Android et iPhone regardées. Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. Envois Alpha et TestFlight du 07/12 au soir pas encore partis à 03:45 UTC. [Compte rendu](runs/2026-12-08-0430-apports-sans-kcal.md)

**🩹 07/12 09:30 : deux défauts des personas du matin corrigés (POLISH-SIM-240, 241).** À l'import de vos données, l'accueil disait « Halcya les comparera à votre digestion et à votre bien-être » même sans l'objectif digestion : il ne nomme plus que le bien-être dans ce cas ([capture](runs/captures/2026-12-07-0930/accueil-import-sans-digestion.png)). Une gêne notée le matin faisait dire à Pilou « Digestion · noté », comme si le bilan du soir était fait : il dit maintenant « Gêne notée à 10:30 » ([capture](runs/captures/2026-12-07-0930/ma-journee-gene-notee.png)). Android et iPhone (code partagé) ; #1494 (journal des personas) sur main ; un build iPhone, merge au run suivant. 242 et 243 restent à reproduire. [Compte rendu](runs/2026-12-07-0930-digestion-mots-justes.md)

**💡 07/12 08:30 : deux personas du matin, quatre petits défauts.** « Prendre soin de soi, maigrir » (bague Galaxy Ring, premier jour) et « Ventre, sans technique » (téléphone seul, 14ᵉ jour). Relevés : l'accueil dit « Halcya les comparera à votre digestion » même sans l'objectif digestion ([capture](simulations/captures/2026-12-07-0830-prendre-soin-de-soi-J1/trouve.png)) ; une gêne notée le matin affiche « Digestion · noté » sans faire bouger « Encore 3 choses » ; Tendances écrit « noté « douleur » · estimation du jour 2,4 » ; et peut-être des kcal encore montrées après « Ne pas compter les calories ». **POLISH-SIM-240 à 243**, à corriger aux prochains runs. Encore une fois : pas de pesée en un geste ni d'objectif poids (PROP-SIM-19, 8ᵉ persona), et la feuille du repère de calories qui s'ouvre d'elle-même au premier repas (3ᵉ persona en deux jours, avec PROP-SIM-23). Journal seul, aucun build iPhone. [Synthèse](simulations/2026-12-07-0830-synthese.md) · [Compte rendu](runs/2026-12-07-0830-personas-matin.md)

**🔎 07/12 07:30 : #1492 sur main ; un point à trancher sur Tendances › Jour (POLISH-REVUE-16).** La correction d'Agir (pistes floutées sans abonnement) est sur main, release v1070, après captures Android et iPhone regardées. En cherchant d'autres résultats payants visibles en gratuit, un seul cas : le détail d'un jour dans Tendances montre « Ce qui a pu jouer ce jour-là » (« Nuit plus longue que d'habitude +0,40 pt »…) sans abonnement ([capture](runs/captures/2026-12-07-0730/tendances-jour-gratuit-ce-qui-a-pu-jouer.png)). **👉 À vous : (a) le garder gratuit (ma recommandation : un jour à la fois, un avant-goût) ou (b) le flouter avec « Débloquer » comme les pistes.** Journal seul, aucun build iPhone. [Compte rendu](runs/2026-12-07-0730-tendances-jour-a-trancher.md)

**🔒 07/12 06:30 : sans abonnement, Agir ne dévoile plus la piste que « Votre bien-être » floute (POLISH-REVUE-15).** Sur la version Play gratuite, la page de l'objectif disait « 1 piste repérée » floutée avec « Débloquer », mais Agir montrait la même piste en clair (« Dormir au moins 8 h 15 · +0,5 point… ») avec « Commencer ». Agir la montre maintenant floutée, avec « Débloquer » ([capture](runs/captures/2026-12-07-0630/agir-pistes-verrou-clair-sombre.png)) ; vos essais en cours ne changent pas. Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. #1491 (« 1 séance sur 7 j ») sur main, release v1069. [Compte rendu](runs/2026-12-07-0630-agir-pistes-premium.md)

**🩹 07/12 05:30 : Données de la montre, « 1 séance sur 7 j » (POLISH-REVUE-14) ; Alpha 101539 partie.** Revue en captures sombres (Vos repas, Données de la montre, Votre confort digestif, Vos sources, Premium) : un seul défaut, la ligne « Séances » comptait « 1 mesure sur 7 j » ; elle dit maintenant « 1 séance sur 7 j ». Android seulement (l'écran de la montre n'existe pas sur iPhone). La version du 06/12 au soir (**101539**) est sur l'Alpha depuis 03:50 UTC, en examen chez Google. [Compte rendu](runs/2026-12-07-0530-montre-seances.md)

**🩹 07/12 04:30 : Tendances, la croix d'une mesure se touche mieux (POLISH-REVUE-13) ; 1540.1540 chez les testeurs.** Revue en captures (Premium, Objectifs, Confort digestif en version gratuite, Sauvegarde, Plus, Tendances en clair et en sombre) : un seul défaut, la croix « Retirer » de chaque mesure de Tendances ne se touchait que sur 24 × 24 px ; elle répond maintenant sur 44 × 44 px, sans changer d'apparence. Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. Apple a **approuvé 1540.1540** : elle est chez « Testeurs Halcya », 1521.1521 expirée. [Compte rendu](runs/2026-12-07-0430-tendances-croix.md)

**🚚 07/12 03:30 : #1488 mergée ; la build iPhone 1540.1540 soumise à l'examen bêta.** La correction de la nuit (« Pilou dort. » seul tant que le cadeau du jour attend) est sur main, release v1067, après captures Android et iPhone regardées. La build du soir **1540.1540** est dans « Testeurs Halcya » et en examen chez Apple ; les anciennes seront expirées une fois qu'elle est acceptée. Alpha du 06/12 au soir pas encore partie à 02:30 UTC. Aucun nouveau build iPhone de PR. [Compte rendu](runs/2026-12-07-0330-merge-1488-beta.md)

**🩹 07/12 02:30 : la nuit, le cadeau du jour n'est plus renvoyé à demain (POLISH-REVUE-12).** Installée entre minuit et 5 h, l'Accueil du jour 1 disait « Pilou dort. Le reste peut attendre demain. » juste au-dessus de « Cadeau du jour : touchez la bulle dorée · Ouvrir ». Tant que le cadeau attend, la phrase s'arrête à « Pilou dort. » ([capture](runs/captures/2026-12-07-0230/accueil-nuit-cadeau.png)) ; l'heure du cadeau ne change pas. Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. [Compte rendu](runs/2026-12-07-0230-nuit-cadeau.md)

**🔎 07/12 01:30 : revue en captures, rien à corriger tout de suite ; un point à trancher (POLISH-REVUE-12).** Dix écrans relus en clair, en sombre et sur une installation neuve (Nutrition, Vos repas, Nouveau repas, Ma journée, Réglages, Confort digestif, Bien-être, Données de la montre, Bienvenue, Tendances vide). Un seul relevé : installée entre minuit et 5 h, l'Accueil du jour 1 dit « Pilou dort. Le reste peut attendre demain. » juste au-dessus de « Cadeau du jour : touchez la bulle dorée · Ouvrir » ([capture](runs/captures/2026-12-07-0130/accueil-nuit-jour1.png)) ; deux pistes au [`BACKLOG.md`](BACKLOG.md), à choisir avant de coder. Journal seul : aucun build iPhone. #1486 sur main ; envois Alpha et TestFlight du 06/12 au soir pas encore partis à 00:30 UTC. [Compte rendu](runs/2026-12-07-0130-revue-12.md)

**🩹 07/12 00:30 : S49 archivée ; « Proposer un repère » ne touche plus sa case (POLISH-REVUE-11).** Dans Paramètres › Calories du jour, le bouton suivait la case « Compter mes calories » à 4 px ; il s'en écarte maintenant comme le réglage du repère ([capture](runs/captures/2026-12-07-0030/calories-repere-sombre.png)). Sources et Agir relus sans défaut. Android et iPhone (code partagé) ; un build iPhone, merge au run suivant. #1485 (Sauvegarde) sur main. TestFlight : **1521.1521** chez « Testeurs Halcya » ; envois du 06/12 au soir pas encore partis à 23:30 UTC ; parité 70 %. **👉 PROP-SIM-22 et PROP-SIM-19 attendent toujours votre réponse.** [Compte rendu](runs/2026-12-07-0030-semaine-s50.md)

**👉 Prochaine action du propriétaire (18/11) : recruter au moins 8 testeurs de plus (viser 11 de plus, 15 au total).**
Le tableau de bord Play compte **4 inscrits sur 12** (dernier relevé connu) ; l'accès à la production viendra 14 jours
après le 12ᵉ. **Tout est prêt** dans [`INVITATION-TESTEURS.md` § 0](INVITATION-TESTEURS.md) : un message aux 4
inscrits, un SMS court pour un proche, un message de groupe, un post de communauté, les 3 liens dans l'ordre.
⚠️ Gold offert a pris fin le 2/12 (il continue jusqu'au 27/12 pour ceux qui ont analysé un repas) : pour l'offrir
de nouveau aux testeurs, dites « prolonge Gold jusqu'au … ». Dites le nombre d'inscrits quand vous le voyez.

**👉 PI2 prête (depuis le 22/11 06:30) : soumission App Store de la refonte.** La version **893** a la build
**1244.1244** (validée par Apple pour « Testeurs Halcya »), les notes pour l'examen revues, la publication manuelle.
Dites à Claude dans Chrome « fais la mission PI2 » ([`PI2.md`](../iphone/journal/missions/PI2.md)) : il range les
trois abonnements dans le brouillon et s'arrête devant **Submit for Review** ; ce bouton est le vôtre (5 min en tout).
Si une build plus récente a été attachée d'ici là, ce résumé le dira.

**👉 Si ce n'est pas fait : prévenir les testeurs que Gold offert a pris fin le 2/12 (2 min).** Message prêt à
copier : [`INVITATION-TESTEURS.md`, message E](INVITATION-TESTEURS.md). Gold continue jusqu'au 27/12 pour ceux qui ont
analysé un repas ; le message leur demande surtout de **rester inscrits** au test fermé.

**Ensuite, 1 minute (P51)** : la Sécurité des données Google déclare maintenant « Infos de santé » pour la photo des
selles, comme Apple. Actions → « Play — sécurité des données » → Run workflow (main).

**⚠️ Heures de Mac de S49 (bilan complet, 30/11 → 06/12) : 48,3 h, environ 6,9 h par jour pour une cible de 3 h.**
Par jour : 30/11 6,6 h ; 01/12 5,0 h ; 02/12 4,5 h ; 03/12 5,2 h ; 04/12 9,0 h ; 05/12 7,8 h ; 06/12 10,2 h. Par
origine : builds de PR 41,7 h (168 jobs), builds du soir et TestFlight 6,1 h (12 jobs), lancements manuels 0,5 h.
En baisse depuis S48 (62,4 h), toujours plus de deux fois la cible. **Décision toujours à prendre (orchestrateur ou
propriétaire)**, la routine ne change pas seule la règle « build iOS sur simulateur avant tout merge qui change le code
embarqué » : (1) build iOS de PR seulement quand la PR touche `iphone/` ou le code natif, le code web partagé étant
vérifié par le build du soir sur main ; ou (2) regrouper les petits correctifs de plusieurs runs dans une même PR (au
plus 6 builds de PR par jour). Relevé en 20 s : [`outils/heures-mac.sh`](outils/heures-mac.sh).

**Où en est Halcya**

| | Android (Google Play) | iPhone (App Store) |
|---|---|---|
| Dernière version | release de #1500 (08/12 06:48 UTC, main 9820f33) ; test interne à chaque merge ; Alpha : **101539** (version du 06/12 au soir, partie le 07/12 à 03:50 UTC) ; rien du 07/12 au soir | **1552.1552** (07/12 au soir) chez « Testeurs Halcya », en examen bêta depuis le 08/12 07:31 UTC ; 1540.1540 approuvée le 07/12 ; **1244.1244** (refonte) reste attachée à la version **893** pour votre soumission |
| Où l'installer | Play Store, test fermé | TestFlight : groupe interne et groupe « Testeurs Halcya » |
| Parité des fonctions | référence | **70 %** (33 sur 47, [`PARITE.md`](../iphone/journal/PARITE.md)) ; plus aucun correctif propre à l'iPhone ; `overlay/` ne garde que les notes de Nouveautés de l'iPhone (FUSION-3 : reste `ios/` → `app/ios/`) |

**🧸 Refonte « Compagnon »** : étapes 1 à 7 faites (4 onglets, Ma journée, accueil en 4 temps, Objectifs, Données sur
Tendances, Nunito et fond crème) ; étapes 8 à 14 livrées pendant le sprint du 16-17/11 (scène 3D, Pilou, bulles, vie,
monde, Studio à la main), restes au [`BACKLOG.md`](BACKLOG.md) ; **étape 15 (selfie) écrite mais éteinte partout**
jusqu'à vos déclarations (P49 et PI3). Rien n'est encore mesuré sur un vrai téléphone. La semaine passée a servi au
polissage (personas, revues en captures) ; cette semaine : vos réponses aux propositions d'abord, puis la fin de
FUSION-3 et les restes de la refonte.

**Toujours en attente de vous**
- **Calories du jour (R29-REPAS-CALORIES, 29/11, votre « oui, calories »)** : 2e partie codée le 30/11 à 00:30, **mergée à 01:30 (#1362)** : au premier repas noté sans repère, une feuille « Votre repère du jour » le propose une fois (profil et pas, − et + par 50 ; sans profil, sexe, âge, taille et poids, ou un nombre directement ; « Ne pas compter les calories » à égalité). 1re partie codée le 29/11 à 22:30 (carte « Calories du jour », bulle de l'Accueil, Paramètres › « Calories du jour » avec « Proposer un repère »), **mergée le 29/11 à 23:30 (release v989), dans l'Alpha de ce soir si l'envoi de 23:45 part après le merge**. Les deux parties partent dans l'Alpha et sur TestFlight cette nuit (envois du soir pas encore partis à 01:40). Pour ajuster, une phrase suffit (le seuil de 90 %, le repère, la case « Compter mes calories »).
- **Plus de rappels (R29-NOTIF-PLUS, 29/11)** : 1re partie **mergée le 30/11 à 03:30 (#1364)** : la fin de l'accueil propose « Un rappel le soir ? » (« Activer » / « Plus tard »). Rythme proposé au [`BACKLOG.md`](BACKLOG.md) : la note du soir proposée à la fin de l'accueil, un rappel à 13:30 si rien n'est noté (2 par jour au plus), et après une absence trois rappels à J+3, J+7 et J+14, puis plus rien. **2e partie codée le 30/11 à 05:30** : rappel discret à 13:30 si rien n'est noté ce jour-là (ni repas ni bien-être), seulement quand la note du soir est allumée ; « Rappel à 13 h 30 » se coupe seul dans Paramètres › Rappels (**mergée le 30/11 à 06:30, #1367**). **3e partie codée le 30/11 à 07:30** : quand la note du soir est éteinte, un rappel discret vers 19 h après 3, 7 et 14 jours sans ouvrir l'app (« Pilou garde votre place. », avec le nom que vous avez choisi), puis plus rien ; « Après quelques jours sans venir » se coupe dans Paramètres › Rappels (**mergée le 30/11 à 08:30, #1369** : les trois parties sont faites, Android et iPhone). Pour changer le rythme : « NOTIF-PLUS : … ».
- **✅ 11/12 : « go courbes »** — **Courbes de la montre dans Tendances** (cœur, oxygène la nuit, phases du sommeil, et les calories du téléphone, reçues sans courbe ; maquette du 19/11, [`maquettes/tendances-courbes/`](maquettes/tendances-courbes/README.md)) : trois personas les cherchent sans les trouver. Répondez « go courbes », « go phases » ou « non ».
- **✅ 11/12 : « pas de rituel »** — **Rituel du soir (LANT-4, 25/11)** : pendant un essai « pas d'écran après 22 h », Pilou range son téléphone dans un tiroir et s'endort. Maquette en 2D dans une feuille, [`maquettes/rituel-soir/`](maquettes/rituel-soir/README.md) (la 3D sur l'îlot demanderait 2,5 fois le budget de triangles). Répondez « rituel 2D », « rituel 3D » ou « pas de rituel ».
- **✅ 11/12 : « PROP-SIM-22 oui »** — **PROP-SIM-22** (30/11) : au jour 1 avec la digestion, l'app affiche jusqu'à six délais (« Jour 1 sur 7 », « premier score dans 14 jours », « 1 sur 28 », « pistes au 28e », « 5 jours avec une gêne »…) ; 5 personas en une semaine s'y perdent. Proposition : une seule échéance par objectif, la prochaine, le reste derrière « Comment c'est calculé » ; aucun seuil changé. Maquette : [`maquettes/une-echeance/`](maquettes/une-echeance/README.md). Répondez « PROP-SIM-22 oui / non ».
- **PROP-SIM-21** : remplacée par votre « oui, calories » du 29/11 (Calories du jour, livrée) ; plus rien à répondre.
- **✅ 11/12 : « PROP-SIM-20 B »** — **PROP-SIM-20** (27/11) : Objectifs › Confort digestif › Alimentation dit « Rien à éviter » juste au-dessus de « Fructanes −1,2 pt » ; 3 personas « sans technique » ne savent plus si elles doivent éviter l'oignon, et le 27/11 08:30 une 4ᵉ, « Ventre et données », qui veut aussi savoir sur combien de repas repose chaque ligne. Maquette dans [`maquettes/rien-a-eviter/README.md`](maquettes/rien-a-eviter/README.md) : A, « Rien de sûr pour l'instant », le plus marqué nommé avec « ça peut venir du hasard » et un lien vers la réintroduction guidée ; B, le verdict corrigé seul. Répondez « PROP-SIM-20 A », « PROP-SIM-20 B » ou « non ».
- **✅ 11/12 : « saisie seulement »** — **PROP-SIM-19** (poids, 24/11 ; 26/11 : 4ᵉ persona « Prendre soin de soi » de suite qui le cherche, et la masse grasse de la balance n'a pas de courbe ; 28/11 : 5ᵉ, au 45ᵉ jour, et rien ne confirme la pesée) : maquette dans [`maquettes/poids/README.md`](maquettes/poids/README.md) ; répondez « PROP-SIM-19 oui », « saisie seulement » ou « non ». Aussi en attente : PROP-SIM-17 (bilan digestif avant le 28e jour).
- **P32** (pays de vente) : le jour de la production, 2 min, geste exact dans [`PRODUIT.md`](PRODUIT.md) §4.
- **iPhone** : ✅ 11/12, licence des poids du visage (DEM-IOS-9) : **modèle maison** sans AffectNet (blendshapes MediaPipe, données synthétiques FACS / Russell), confié à une session, PR à venir ; plus de lectures sans réglage (BACKLOG iPhone) ; les essais sur l'iPhone 12.

**À faire par l'orchestrateur (missions Play Console et Google Cloud, quand vous le lui écrivez)**
- Relevés des commentaires des testeurs du 16/11 et du 19/11 ([P45](missions/P45.md)) : il les donne à la routine.
- [P29](missions/P29.md) et [P34](missions/P34.md) : pas urgentes. [ETAT-PLAY](missions/ETAT-PLAY.md) : à la demande.

| Run | Type | Résultat |
|---|---|---|
| 07/12 00:30 — [S49 archivée, repère espacé](runs/2026-12-07-0030-semaine-s50.md) | 🩹 | Archive S49 (48,3 h de Mac) ; POLISH-REVUE-11 : « Proposer un repère » à 12 px de sa case. |
| 07/12 01:30 — [Revue en captures](runs/2026-12-07-0130-revue-12.md) | 🔎 | Dix écrans relus ; POLISH-REVUE-12 relevé (Accueil la nuit au jour 1), décision avant code ; 0 h de Mac. |
| 07/12 02:30 — [La nuit, le cadeau reste à ouvrir](runs/2026-12-07-0230-nuit-cadeau.md) | 🩹 | POLISH-REVUE-12 : « Pilou dort. » seul tant que le cadeau du jour attend ; un build iPhone. |
| 07/12 03:30 — [#1488 mergée, examen bêta](runs/2026-12-07-0330-merge-1488-beta.md) | 🚚 | #1488 sur main (v1067) ; 1540.1540 soumise à l'examen bêta ; 0 build de PR. |
| 07/12 04:30 — [Tendances, croix de 44 px](runs/2026-12-07-0430-tendances-croix.md) | 🩹 | POLISH-REVUE-13 ; 1540.1540 approuvée, 1521.1521 expirée ; 1 build de PR. |
| 07/12 05:30 — [Montre, « 1 séance »](runs/2026-12-07-0530-montre-seances.md) | 🩹 | POLISH-REVUE-14 ; Alpha 101539 partie ; 1 build de PR. |
| 07/12 06:30 — [Agir, pistes floutées sans abonnement](runs/2026-12-07-0630-agir-pistes-premium.md) | 🔒 | #1491 mergée (v1069) ; POLISH-REVUE-15 ; 1 build de PR. |
| 07/12 07:30 — [Tendances › Jour, à trancher](runs/2026-12-07-0730-tendances-jour-a-trancher.md) | 🔎 | #1492 mergée (v1070) ; POLISH-REVUE-16 à trancher ; 0 build de PR. |
| 07/12 08:30 — [Deux personas du matin](runs/2026-12-07-0830-personas-matin.md) | 💡 | Prendre soin de soi J1, Ventre sans technique J14 ; POLISH-SIM-240 à 243 ; 0 build de PR. |
| 07/12 09:30 — [Digestion, des mots justes](runs/2026-12-07-0930-digestion-mots-justes.md) | 🩹 | #1494 mergée ; POLISH-SIM-240, 241 ; 1 build de PR. |
| 08/12 03:30 — [Estimation « avec les jours voisins »](runs/2026-12-08-0330-estimation-jours-voisins.md) | 🩹 | POLISH-SIM-242 ; #1495 mergée la veille à 10:30 ; 1 build de PR. |
| 08/12 04:30 — [Apports sans kcal](runs/2026-12-08-0430-apports-sans-kcal.md) | 🩹 | POLISH-SIM-243 (+ 243b : apports chargés dès l'ouverture) ; #1496 mergée (v1072) ; 1 build de PR. |
| 08/12 05:30 — [#1497 mergée](runs/2026-12-08-0530-merge-243.md) | 🚚 | #1497 sur main (v1073) ; envois du 07/12 au soir absents à 04:35 UTC, relance manuelle refusée ; 0 build de PR. |
| 08/12 06:30 — [Outil des personas, sources fidèles](runs/2026-12-08-0630-outil-sources.md) | 🧰 | PERSONAS-OUTIL-9 soldée (#1499) ; 0 build de PR. |
| 08/12 07:30 — [Rattrapage des envois du soir](runs/2026-12-08-0730-rattrapage-envois.md) | 🔧 | CD-RATTRAPAGE (#1500, mergée 06:48 UTC) ; 0 build de PR. |
| 08/12 08:30 — [Deux personas du matin](runs/2026-12-08-0830-personas-matin.md) | 💡 | Tout mesurer J1 (iPhone), Stressé et pressé J45 ; POLISH-SIM-244 à 249 ; 1552.1552 en examen bêta ; 0 build de PR. |
| 08/12 09:30 — [« 0,0 pt » et « encore 7 jours »](runs/2026-12-08-0930-bien-etre-chiffres.md) | 🩹 | POLISH-SIM-247, 248 (Votre bien-être ; même règle dans Tendances › Jour) ; 1 build de PR. |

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

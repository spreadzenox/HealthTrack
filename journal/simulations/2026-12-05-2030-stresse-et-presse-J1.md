# Simulation — Stressé et pressé — J1 — 2026-12-05 20:30

- **Persona** : n° 7 « Stressé et pressé » — veut se sentir mieux, ne notera presque rien
- **Configuration** : n° 1 Samsung Galaxy A-series (Android seul, pas et calories via Samsung Health / Health Connect, pas de montre, poids 33 %) — reçu : pas (7 561/j en moyenne sur 30 j à l'accueil, 2 687 aujourd'hui) ; « dépense » annoncée reçue dans Sources mais affichée nulle part ; pas de sommeil (normal sans montre)
- **Moment** : jour 1 — premier lancement : bienvenue, nom de Pilou, 4 étapes, offre Gold, puis Accueil vide sauf les pas

## Tâches
1. Comprendre en 30 s ce que fait l'app et passer l'accueil vite — réussie (≈ 12 gestes : Commencer, nom, Valider+Continuer, 4 étapes, Gold, visite passée ; « Vous n'avez rien à faire » rassure)
2. Noter comment je me sens — réussie (bulle Bien-être sur l'îlot → 2/5 + puce « Stress » → Enregistrer, 3 gestes)
3. Noter mon dîner sans photo — réussie (bulle Repas → « Aucune photo prise » → Décrire le repas → texte → IA → accepter → Enregistrer ; le coca a disparu de l'estimation)
4. Savoir quoi faire pour aller mieux — ratée (Agir : « rien en cours », et trois délais différents : 7 jours, 6 jours notés, 13 jours, 14e jour)
5. Vérifier que mon téléphone envoie bien mes pas / calories — à moitié (pas visibles à l'accueil ; calories absentes ; Sources contradictoire)
6. Savoir si je peux sortir mes données — réussie (Réglages › Sauvegarde : JSON, CSV, PDF médecin)

## Compris
- L'écran « Ce que Halcya suit pour vous, sans rien faire » + la bulle « Tout ça, je m'en occupe » : exactement ce que je veux entendre — capture : `captures/2026-12-05-2030-stresse-et-presse-J1/sans-rien-faire.png`
- La note de bien-être en 1 tap + puce « Stress » : rapide, pas de texte obligatoire — capture : `captures/2026-12-05-2030-stresse-et-presse-J1/bien-etre.png`
- L'accueil : îlot avec deux bulles (Repas, Bien-être), « Encore 2 choses aujourd'hui » puis « Plus rien à faire aujourd'hui » : je sais quand j'ai fini — capture : `captures/2026-12-05-2030-stresse-et-presse-J1/accueil.png`
- Réglages › Sauvegarde : trois boutons clairs, dont le rapport PDF pour le médecin

## Pas compris
- « Dans combien de temps j'ai un résultat ? » L'accueil dit « Jour 1 sur 7 avant vos premiers résultats », Agir dit « Vos premières analyses dans 13 jours », Objectifs dit « Premier score dans 6 jours notés » et « Pistes au 14e jour noté ». Je ne sais plus quoi croire — captures : `captures/2026-12-05-2030-stresse-et-presse-J1/agir-13-jours.png`, `captures/2026-12-05-2030-stresse-et-presse-J1/bien-etre-6-jours.png`
- « Mes pas, c'est 7 561 ou 6 386 d'habitude ? » L'accueil de bienvenue annonce 7 561 pas/jour en moyenne sur 30 jours, la carte Pas de l'accueil dit « d'habitude 6 386 par jour » — capture : `captures/2026-12-05-2030-stresse-et-presse-J1/pas-accueil.png`
- « On m'a dit plus rien à faire, et là un formulaire ? » En ouvrant Ma journée, une fenêtre « Votre repère de calories » demande sexe, année, taille, poids, activité — alors que l'accueil venait de dire « Plus rien à faire aujourd'hui » et que l'intro promettait « environ 1 minute » — capture : `captures/2026-12-05-2030-stresse-et-presse-J1/popup-calories.png`
- « C'est connecté ou pas ? » L'intro affichait « Connecté. » pour Health Connect, Sources dit Samsung Health « Reçu » mais Health Connect « Non disponible / Non demandé », avec un pavé technique (Android 14, One UI 8, Play Store…) et une ligne en anglais — capture : `captures/2026-12-05-2030-stresse-et-presse-J1/sources.png`
- « Ma dépense de calories, elle est où ? » Sources dit recevoir « pas, dépense », l'intro dit « Bien reçu : pas. », et l'accueil ne montre que les pas
- « Un arbuste pour l'îlot ! » : je ne vois aucun arbuste apparaître sur l'îlot
- La confidentialité de l'IA m'est expliquée trois fois (bienvenue, sous le champ du repas, puis une feuille entière à accepter) : trop long quand on est pressé — capture : `captures/2026-12-05-2030-stresse-et-presse-J1/consentement-ia.png`
- « Inclus : le bien-être + 1 objectif » sur l'écran des objectifs : je ne sais pas si c'est une limite ou une offre — capture : `captures/2026-12-05-2030-stresse-et-presse-J1/objectif.png`
- Depuis Agir, « Où en sont vos analyses » m'envoie dans l'onglet Objectifs, avec un retour « ← Objectifs » : je ne sais plus d'où je viens

## Constats → étapes POLISH au BACKLOG
- [ ] Délai avant résultats : unifier le compte entre Accueil (« Jour 1 sur 7 »), Agir (« dans 13 jours ») et Objectifs (« 6 jours notés », « 14e jour noté ») ; une seule formule partout, par ex. « Premier score dans 6 notes, premières pistes dans 13 »
- [ ] Moyenne de pas : l'écran d'intro (7 561/j sur 30 j) et la carte Pas de l'accueil (« d'habitude 6 386 ») doivent utiliser la même moyenne, ou préciser la période (« d'habitude à cette heure-ci »)
- [ ] Ma journée : ne pas ouvrir d'office la fenêtre « Votre repère de calories » le jour 1 quand l'accueil vient d'afficher « Plus rien à faire » ; la proposer en carte discrète, ou après quelques jours
- [ ] Sources (Android sans montre) : si Samsung Health est « Reçu », ne pas afficher Health Connect « Non disponible / Non demandé » ni le pavé de mise à jour Android ; masquer la ligne « Détail » en anglais
- [ ] Dépense de calories reçue de Samsung Health : la nommer dans l'intro (« Bien reçu : pas, dépense ») et l'afficher à côté des pas dans « Vos données du jour », ou ne pas l'annoncer dans Sources
- [ ] Cadeau du jour « Un arbuste pour l'îlot » : faire apparaître visiblement l'arbuste sur l'îlot (ou l'indiquer d'une flèche) au moment de l'ouverture
- [ ] Consentement IA repas : quand la feuille « Avant d'analyser un repas avec l'IA » va s'ouvrir, raccourcir ou retirer le paragraphe sous le champ (« Seul ce texte part… ») pour ne pas répéter trois fois la même info
- [ ] Prénom de Pilou : fusionner « Valider » et « Continuer » quand le nom proposé est gardé tel quel (un seul tap)
- [ ] Écran des habitudes : le pied « environ 1 minute » ne change pas en décochant Méditation ; et Méditation pré-cochée pour quelqu'un qui veut ne rien noter → ne rien pré-cocher

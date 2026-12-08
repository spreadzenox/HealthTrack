# Simulation — Stressé et pressé — J45 — 2026-12-08 08:30

- **Persona** : n° 7, « Stressé et pressé » — veut se sentir mieux, ne notera presque rien (objectif bien-être seul, une note un jour sur trois, aucun repas).
- **Configuration** : n° 4, Samsung + Galaxy Watch (Galaxy Watch 7 et 8, Watch FE, Galaxy Fit3, poids 8 %) — reçu via Samsung Health : cœur, oxygène du sang, sommeil, pas, dépense, séances ; absent : cœur au repos, variabilité cardiaque (expliqué dans Sources).
- **Moment** : jour 45 — sommeil 6 h 30 cette nuit (habitude 7 h 34), 162 pas à 8 h 30 (habitude 7 181), courbe de bien-être sur la semaine avec 3 notes et des « estimations », 16 notes de bien-être et 539 mesures dans la sauvegarde.

## Tâches
1. Comprendre l'accueil en 30 secondes — réussie : Pilou, deux bulles Repas / Bien-être, sommeil et pas du jour, c'est clair et court.
2. Noter mon bien-être vite fait — réussie : bulle Bien-être → 2/5 → « Stress » → Enregistrer, 3 touches, la carte affiche « 2/5, votre note de 08:33 ».
3. Savoir quoi faire pour me sentir mieux (Agir) — ratée : « Rien en cours pour l'instant », puis une page de barres hachurées et de « pt » sans conseil concret.
4. Comprendre pourquoi je suis à 2 aujourd'hui (Données › détail du jour) — ratée : j'ai dormi une heure de moins et coché « Stress », l'app dit « Rien de ce que Halcya compare ne va avec une note plus basse ce jour-là ».
5. Voir les données de ma montre (cœur, dépense) — abandonnée : Sources dit recevoir « cœur, oxygène, dépense », mais Données ne propose que Sommeil, Pas, Écran.
6. Exporter un résumé pour mon médecin — ratée : le rapport PDF « se remplit dès votre première note digestive ou votre premier repas », rien pour le bien-être seul.

## Compris
- L'accueil est court et calme ; noter son bien-être en 3 touches, c'est exactement ce qu'il me faut — capture : `captures/2026-12-08-0830-stresse-et-presse-J45/accueil.png`
- La fenêtre de note : échelle 1-5 expliquée, Pilou répond « Bof, merci de me le dire », étiquettes facultatives (Stress, Café après 14 h…) — capture : `captures/2026-12-08-0830-stresse-et-presse-J45/note-bien-etre.png`
- La courbe Données : mes notes (losanges) et une estimation pour les autres jours, avec « attendu » pour la suite ; « Touchez un jour pour son détail » — capture : `captures/2026-12-08-0830-stresse-et-presse-J45/tendances.png`
- Sources explique franchement ce que la montre n'envoie pas (cœur au repos, variabilité) — capture : `captures/2026-12-08-0830-stresse-et-presse-J45/sources.png`

## Pas compris
- « J'ai coché Stress et dormi 6 h 30 au lieu de 7 h 34, et l'appli me dit que rien n'explique ma mauvaise note ? À quoi sert de cocher Stress alors ? » — capture : `captures/2026-12-08-0830-stresse-et-presse-J45/detail-jour-stress.png`
- « −0,0 pt, barres hachurées, chiffres en gris, court terme / moyen terme… Je voulais juste savoir quoi faire. Et “écran tard le soir” donne +0,2 : donc les écrans le soir me font du bien ? Les pas, c'est +0,3 puis −0,3 ? » — capture : `captures/2026-12-08-0830-stresse-et-presse-J45/liens-techniques.png`
- « 35 jours sur 42 avec votre bien-être noté ou lu » alors que je n'ai noté qu'un jour sur trois et que la Sauvegarde parle de 16 notes ; et « encore 7 » quoi ? — capture : `captures/2026-12-08-0830-stresse-et-presse-J45/votre-bien-etre.png`
- « Objectifs » : il n'y a aucun objectif, juste une moyenne 3,2/5 dont les barres mélangent mes vraies notes et des estimations sans le dire — capture : `captures/2026-12-08-0830-stresse-et-presse-J45/objectifs.png`
- Ma montre envoie le cœur et la dépense (Sources), mais je ne les trouve nulle part dans Données — capture : `captures/2026-12-08-0830-stresse-et-presse-J45/tendances-ajout.png`
- Agir dit « Tous vos essais figurent dans votre rapport médecin », mais Sauvegarde dit que le rapport ne se remplit qu'avec un repas ou une note digestive — capture : `captures/2026-12-08-0830-stresse-et-presse-J45/sauvegarde.png`
- Après ma note, « Humeur de Pilou » passe de « Tranquille » à « Près de vous » sans que la barre bouge : je ne sais pas si c'est mieux ou moins bien — capture : `captures/2026-12-08-0830-stresse-et-presse-J45/apres-note.png`

## Constats → étapes POLISH au BACKLOG
- [ ] Détail du jour (Données) : les étiquettes cochées (« Stress ») et un sommeil nettement sous l'habitude (−1 h) n'apparaissent pas dans « Ce qui a pu jouer » ; afficher au moins « Vous avez noté : Stress » et « Sommeil 1 h sous votre habitude » au lieu de « Rien… ne va avec une note plus basse ».
- [ ] Agir vide pour un profil bien-être seul : proposer un petit essai par défaut (ex. coucher 30 min plus tôt pendant 7 jours) plutôt que « Rien en cours pour l'instant ».
- [ ] « Votre bien-être » › « Ce qui va avec » : vocabulaire trop technique (pt, hachuré, −0,0, court/moyen terme) ; masquer les lignes « pas assez net » derrière un dépliant et remplacer « −0,0 pt » par « aucun effet visible ».
- [ ] « 35 jours sur 42 avec votre bien-être noté ou lu, encore 7 » incohérent avec 16 notes (Sauvegarde) pour quelqu'un qui note un jour sur trois ; vérifier le compte et écrire « encore 7 jours notés ».
- [ ] Objectifs : la moyenne 7 jours et ses barres mélangent notes et estimations sans les distinguer ; griser ou marquer les jours estimés, et proposer de fixer un objectif simple (ex. dormir 7 h 30).
- [ ] Données › « + » : Sources annonce cœur, oxygène et dépense reçus de la montre, mais seuls Sommeil, Pas, Écran sont proposés ; ajouter la fréquence cardiaque / dépense ou dire pourquoi elles n'y sont pas.
- [ ] Rapport médecin : Agir le cite alors qu'il reste vide sans repas ni digestion ; l'ouvrir aussi au bien-être seul (courbe, sommeil, pas) ou retirer la mention dans Agir.
- [ ] « Humeur de Pilou » : le libellé change (« Tranquille » → « Près de vous ») sans que la barre bouge ; expliquer en une ligne ce que mesure cette barre.
- [ ] Ma journée : « Calories du jour » occupe le premier bloc alors que l'objectif choisi est le bien-être seul ; mettre le bien-être en premier pour ce profil.
- [ ] Lien retour de « Votre bien-être » affiche « ← Objectifs » et l'onglet Objectifs s'allume alors qu'on vient d'Accueil › Agir ; revenir à la page d'origine.

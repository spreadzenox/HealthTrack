# R29-REPAS-CALORIES — les calories du jour à la place de « Repas 0 sur 3 »

> **Décision du propriétaire du 29/11** (mot pour mot, vers 14:40) : « si les gens veulent mnger + ou - de trois repas
> par jour c'est embêttant je pense que le mieux ce serait de mettre un nombre de calorie en daily quest 🙂 » ; vers
> 15:35 : « oui, calories à la place de PROP-SIM-21 ». Maquette statique sur données synthétiques : `maquette.html`
> (`?state=jour|repere|fait|reglages`, `?theme=dark`), captures par
> `node journal/maquettes/calories-du-jour/render.mjs`. Run « idées » du 29/11 20:30. Rien n'est codé.

| 0. Aujourd'hui | 1. Calories du jour | 1. Sombre | 2. Le repère (une fois) | 3. Repère atteint | 4. Paramètres |
|---|---|---|---|---|---|
| ![](0-avant.png) | ![](1-jour.jpg) | ![](1-jour-sombre.jpg) | ![](2-repere.jpg) | ![](3-fait.jpg) | ![](4-reglages.jpg) |

## Ce qui change
1. **La carte Repas devient « Calories du jour »** (capture 1) : le total du jour en grand, une barre vers le repère,
   la liste des repas notés avec leurs kcal, « Photographier » et « Décrire » (R29-REPAS-TEXTE) côte à côte. Plus de
   cercles Matin / Midi / Soir : on mange autant de fois qu'on veut. Un repas dont les kcal manquent (aliment hors
   de la table, grammes inconnus, `mealUncounted`) dit « grammes à préciser » et ouvre son édition.
2. **Le repère, une fois** (capture 2) : au premier repas noté après la mise à jour, une feuille propose un repère
   calculé par ce que l'app sait déjà faire (`computeDailyEnergyKcal` : profil corporel de Données, activité estimée
   par les pas). Sans profil : on demande sexe, âge, taille et poids dans la même feuille (ou un nombre directement).
   « − » et « + » par 50 kcal. « Ne pas compter les calories » est à égalité de vue.
3. **La quête est faite** quand le total atteint **90 % du repère** (capture 3) : la carte part comme les autres lignes
   faites, le total reste dans « Déjà noté ». Au-delà du repère, rien ne change de couleur : pas de rouge, pas de
   « trop », Pilou ne commente jamais le chiffre (brief, ligne 84 : il réagit au fait de noter, jamais au contenu).
4. **« Encore N choses »** : la carte compte pour **une** chose (au lieu de trois cercles). Même règle pour la bulle de
   l'île (« 1 240 kcal ») et le widget Android.
5. **Paramètres › Ma journée › « Compter mes calories »** (capture 4) : le repère se règle là. Décoché : la carte
   montre les repas du jour sans calories ni barre, et **ne compte plus** dans ce qui reste à faire (c'est la
   variante B de PROP-SIM-21, pour qui ne veut pas de chiffre).

## Points d'attention
- **Brief § 5 et specs/journee.SPEC.md** disaient « aucune calorie ici » : la décision du 29/11 les remplace pour Ma
  journée seulement. L'analyse d'un repas (pastilles, FODMAP) ne juge toujours pas l'aliment, et Objectifs ne
  devient pas un suivi de régime.
- **Règle 6** (pas de norme imposée) : le repère est présenté comme le sien, réglable, jamais comme une
  recommandation ; aucun message de restriction. Les troubles alimentaires sont une vraie inquiétude pour un
  compteur de calories : la case qui coupe tout, et rien d'affiché au-delà du repère, sont là pour ça.
- **Coût IA** : les kcal viennent de la table Ciqual locale. Une photo ou une description passent par l'IA (crédits
  gratuits limités), mais la recherche d'aliments et « Refaire » restent locales et gratuites : la quête se tient
  sans crédit. À dire dans la feuille si les crédits sont à zéro.
- **Avec « Confort digestif »** : rien de plus, les repas restent le cœur des pistes digestives ; l'heure de chaque
  repas (fenêtres de 2 à 48 h) est gardée comme avant, seuls les cercles disparaissent de l'écran.
- **Données** : aucune migration ; repère et case dans les réglages locaux, inclus dans l'export et l'import. Rien
  ne quitte le téléphone : ni la Sécurité des données Google ni la fiche Apple ne changent.

## Le run de code qui suit
Code partagé, donc iPhone dans le même run : `dayChecklist` (tâche `calories` à la place de `meals`, seuil 90 %,
compte pour une), `DayChecklist.jsx` (carte, feuille du repère), bulles et `widgetSync.js`, `PilouWidgetRule.java`,
Paramètres ; tests d'abord (somme des kcal du jour avec repas incomplets, seuil, case décochée, objectif digestif),
captures clair et sombre sur les deux téléphones, puis une persona « Prendre soin de soi, maigrir » J14.
Ajustements possibles en une phrase : le seuil (90 %), la place de la feuille (premier repas ou accueil), l'absence de
repère par défaut.

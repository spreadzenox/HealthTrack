# 05/12 17:30 — Un pesto ajouté compte 20 g, pas 100 g (POLISH-SIM-PESTO)

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main au départ **3463194**
(#1458), puis **54d19e3** (#1459 mergée) · **TestFlight** : inchangé depuis le run précédent (1497.1497 chez « Testeurs
Halcya ») · **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
#1459 (POLISH-SIM-216, run de 16:30) était ouverte : tous les checks verts (Vitest, Build APK, 5 émulateurs, build
iOS simulateur), branche à jour sur main. Captures lues : Android (Ma journée, « Ce qui reste » ouvert) et iPhone
(Accueil et Ma journée, ligne repliée par défaut). Mergée en squash.
Plus aucune étape POLISH-SIM ouverte ; restait au BACKLOG « À vérifier encore en run de code : pesto à 100 g et sans
fructanes » (persona Ventre et données J14, 29/11).

## Ce qui a été fait
- `mealEditing.js` : `defaultGrams(name)` : 10 g pour huile et beurre, 20 g pour un condiment (pesto, mayonnaise,
  ketchup, moutarde, sauces froides, soja, confiture, miel, beurre de cacahuète), 100 g sinon. Une sauce de plat
  (tomate, carbonara) garde 100 g.
- `MealEditor.jsx` : l'aliment ajouté par la recherche prend cette portion (constante `DEFAULT_G` retirée).
- Fructanes du pesto : laissés inconnus. Ni mesure publiée ni part d'ail documentée pour la sauce Ciqual 11179 :
  une analogie depuis l'ail cru supposerait une recette inventée.
- Outil : `npm run visual -- --search-pick="<aliment>"` ajoute l'aliment cherché par `--search` et montre sa ligne.
- Nouveautés : `2026-12-05-1730-portion-condiment.json`.

## Vérifications
- Tests `mealEditing.test.js` (rouge avant le code) et `MealEditor.test.jsx` ; `npm run test`, `npm run build` ;
  lint des fichiers touchés sans erreur.
- `npm run visual -- --routes=/repas/nouveau --meal-text --search=pesto --search-pick="Sauce pesto, préemballée"` :
  « Sauce pesto, préemballée · 20 g · 74 kcal » ([capture](captures/2026-12-05-1730/pesto-20g.png)). Contrastes
  signalés (− et + à 4,09:1, « à vérifier ») : déjà là avant, non touchés.
- iPhone : code partagé, aucun correctif dans `iphone/patches/` ; la PR attend « iOS — build simulateur ».

## Apprentissages / décisions
- Une portion par défaut unique (100 g) ne va pas aux matières grasses et condiments : 370 à 900 kcal d'un geste.
- Une analogie FODMAP ne vaut que si la composition est documentée ; sinon « inconnu » reste la réponse honnête.

## Suite proposée
1. Build iPhone de la PR, lire la capture iPhone si l'écran Nouveau repas y figure, merger.
2. Propositions en attente du propriétaire (PROP-SIM-22, PROP-SIM-19) ; sinon revue en captures d'écrans peu revus.

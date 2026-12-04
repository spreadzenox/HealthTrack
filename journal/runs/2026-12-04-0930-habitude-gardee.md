# 04/12 09:30 — Habitude tapée gardée, phrase en trop retirée (POLISH-SIM-209, 208)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **101ebe1** (#1430) ;
release **v1022** (inchangée) · **TestFlight** : **1473.1473** chez « Testeurs Halcya » (inchangé) · **Parité** : 70 %
(33/47, inchangée : code partagé)

## Pourquoi
main vert (Tests, émulateurs, Build & Release), aucune PR « [Auto] » ouverte, aucune décision nouvelle du
propriétaire. Suite du backlog proposée par le run de 08:30 : POLISH-SIM-208 (petit), puis 209.

## Ce qui a été fait
- **POLISH-SIM-208** (`Recommendations.jsx`) : après le premier score, la carte du compte à rebours ne dit plus
  « Votre score est déjà dans Objectifs. » (la page s'ouvre depuis Objectifs, lien « ← Objectifs »). Avant le score,
  « Pistes au 14e jour noté. » reste.
- **POLISH-SIM-209** (`Onboarding.jsx`) : reproduit par un test (rouge avant). Le texte du champ « Ajouter une
  habitude… » vit dans l'écran d'accueil ; « C’est parti ! » l'ajoute comme habitude libre s'il n'y en a pas déjà
  une ; Entrée dans le champ ajoute comme « Ajouter » ; espaces seuls ignorés.
- **POLISH-SIM-210** relu sans code : Ma journée et Nutrition arrondissent chacune une somme exacte une seule fois ;
  l'écart de 1 kcal vient d'ailleurs. Note au BACKLOG : reproduire avec le repas de la persona.
- Nouveautés : `2026-12-04-0930-habitude-gardee.json`.

## Vérifications
- `npm run test` : 4 907 tests verts (3 nouveaux dans `Onboarding.test.jsx`, 1 changé dans
  `Recommendations.test.jsx`) ; `npm run lint` sans erreur, comme avant ; `npm run build` vert.
- `npm run visual -- --routes=/recommendations/bien-etre --history-days=10 --onboarding=gut` : capture lue
  ([bien-etre-apres-score.png](captures/2026-12-04-0930/bien-etre-apres-score.png)), plus de phrase sous la barre.
  L'écran d'accueil ne change pas à l'œil (seul le comportement change).

## Suite proposée
1. Merger cette PR après le build iPhone (captures iPhone du compte à rebours si présentes).
2. POLISH-SIM-210 (reproduire), 207, 211.
3. PROP-SIM-22 toujours en tête du résumé.

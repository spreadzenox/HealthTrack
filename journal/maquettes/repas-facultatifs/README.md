# Proposition PROP-SIM-21 — dire une fois « je ne note pas mes repas »

> **Proposition au propriétaire, rien n'est codé.** Mode polish (décision A du 07/11) : un changement de ce que
> Ma journée demande (brief § 4) attend son accord. Maquette statique sur données synthétiques : `maquette.html`
> (`?state=question|apres|reglages|objectifs`, `?theme=dark`), captures par
> `node journal/maquettes/repas-facultatifs/render.mjs`. Run « idées » du 29/11 08:30.

| 0. Aujourd'hui | 1. La question | 1. Sombre | 2. Après « Ne plus les demander » | 3. Paramètres | 4. Objectifs › Mon bien-être |
|---|---|---|---|---|---|
| ![](0-avant.png) | ![](1-question.jpg) | ![](1-question-sombre.jpg) | ![](2-apres.jpg) | ![](3-reglages.jpg) | ![](4-objectifs.jpg) |

## Le problème
- Les repas sont demandés à tout le monde, chaque jour : la ligne « Repas 0 sur 3 » de Ma journée, la bulle
  « Repas 0/3 » autour de Pilou, et 3 des « Encore N choses aujourd'hui » du bandeau et du widget. Vérifié dans le
  code le 29/11 : `dayChecklist` (`services/dayChecklist.js`) ajoute toujours la ligne `meals`, avec ou sans
  l'objectif « Confort digestif » ; `homeBubbles` en fait une bulle. Seul le ventre dépend de l'objectif.
- Objectifs › Mon bien-être › Alimentation dit en plus « Notez vos repas au moins un jour sur deux. »
  (`services/influenceFamilies.js`, famille toujours affichée).
- « Stressé et pressé » J14, le 28/11 : bien-être seul, jamais un repas noté. « Je ne noterai jamais mes repas. Je
  ne peux pas le dire une fois pour toutes ? » Pour elle, le compteur ne descend jamais sous 3 : la journée n'est
  jamais « finie », ce qui va contre la méta-leçon A6 (un rappel rare, jamais de culpabilisation).

## Ce que la maquette propose
1. **Une question, une fois** (capture 1) : seulement **sans l'objectif « Confort digestif »** et après **7 jours sans
   un seul repas noté** depuis l'accueil, une ligne au bas de la carte Repas : « Vous ne notez pas vos repas ? Vous
   pouvez ne plus les voir ici. Le bouton Repas reste en bas. » « Ne plus les demander » ou « Garder ». « Garder »
   la fait partir pour de bon.
2. **Après « Ne plus les demander »** (capture 2) : la carte Repas quitte Ma journée, la bulle quitte l'île, les
   repas ne comptent plus dans « Encore N choses » (bandeau, île, widget). Il n'existe pas de rappel de repas
   aujourd'hui : rien à éteindre. Un bandeau « Annuler » pendant quelques secondes. **Le bouton Repas du bas reste** : un repas se note
   toujours en un geste, il est gardé et analysé comme avant, et il nourrit Pilou comme avant.
3. **Paramètres › Ma journée › « Me demander mes repas »** (capture 3) : le même choix, dans les deux sens, pour
   qui veut revenir en arrière ou le décider sans attendre la question.
4. **Objectifs › Mon bien-être › Alimentation** (capture 4) : « Vous ne suivez pas vos repas. Les suivre » au lieu de
   « Notez vos repas au moins un jour sur deux. ».

## Ce que ce n'est pas
- **Rien ne change avec l'objectif « Confort digestif »** : les repas sont le cœur des pistes digestives, la
  question n'y est jamais posée et la case de Paramètres y reste cochée et grisée.
- Aucune donnée effacée ni cachée : les repas déjà notés restent dans Données › Nutrition, l'export et les analyses.
- Rien ne quitte le téléphone : ni la Sécurité des données Google ni la fiche Apple ne changent. Rien à déclarer.
- Pas de question à l'accueil (il a 4 temps, brief § 3.4) : elle viendrait trop tôt, avant que la personne sache
  si elle notera ses repas.

## Variante B (plus simple, sans question)
Sans l'objectif « Confort digestif », la carte Repas reste mais **ne compte plus** dans « Encore N choses » et la
bulle ne s'affiche qu'une fois un repas noté ce jour-là. Pas de réglage, pas de question ; mais la carte « 0 sur 3 »
reste chaque jour sous les yeux de qui ne note jamais.

## Si vous dites oui
Un run de code, iPhone dans le même run (code partagé) : une préférence locale (`mealsAsked`, absente = oui, rien à
migrer, incluse dans l'export et l'import), lue par `dayChecklist` et `influenceFamilies` ; la ligne de question ;
la case de Paramètres ; le widget Android natif (`PilouWidgetRule.java`) aligné ; tests d'abord (checklist,
bulles, famille Alimentation, objectif digestif qui l'emporte), captures clair et sombre sur les deux téléphones,
puis une persona « Stressé et pressé » J14 pour vérifier.

Réponse attendue : **« PROP-SIM-21 A »** (la maquette), **« PROP-SIM-21 B »** (la variante) ou **« non »**.

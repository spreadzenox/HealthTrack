# 07/12 09:30 — #1494 mergée ; la digestion nommée seulement si elle est choisie (POLISH-SIM-240, 241)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **4d2cc31** vert
(Tests, émulateurs ; v1070 publiée), puis #1494 mergée (main **a7774c7**, journal seul) · **TestFlight** :
**1540.1540** chez « Testeurs Halcya » (inchangé) · **Parité** : 70 % (33/47, inchangée)

## Pourquoi
Priorité (b) : #1494 (run « idées » de 08:30, journal seul) avait tous ses checks verts et était à jour sur main :
mergée en squash. Puis (e) : POLISH-SIM-240 et 241, petits et sans décision du propriétaire à attendre. Pas un run
« idées » (09:30).

## Ce qui a été fait
- **POLISH-SIM-240** (`pages/Onboarding.jsx`) : `FoundStep` reçoit `gut` ; la phrase sous « Vos chiffres » dit
  « Halcya les comparera à votre bien-être. » sans l'objectif digestion, et « … à votre digestion et à votre
  bien-être. » avec. Test `Onboarding.sources.test.jsx` rouge avant, vert après.
- **POLISH-SIM-241** (`companion/life/lines.js`, `gutMomentLine`) : une note de digestion d'un moment fait dire à
  Pilou « Gêne notée à 10:30 », « Douleur notée à … » ou « Digestion calme notée à … » (heure de la saisie), au
  lieu de « Digestion · noté ». Aucun compteur ni seuil changé : le bilan du soir reste la seule chose qui compte.
  Premier essai « Ventre calme noté » refusé par le test AUJ-7 (« ventre » banni des textes) : remplacé.
- Note de Nouveautés commune : `2026-12-07-0930-digestion-nommee-si-choisie.json`.

## Vérifications
- `npm run test` : 4 970 verts, 1 rouge (AUJ-7, corrigé, fichiers concernés relancés : verts) ; `npm run lint`
  sans erreur ; `npm run build` vert.
- `npm run visual -- --routes=/bienvenue --onboarding=auto-found` : « Halcya les comparera à votre bien-être. »
  ([capture](captures/2026-12-07-0930/accueil-import-sans-digestion.png)).
- `npm run visual -- --routes=/ma-journee --onboarding=gut --now=10:30 --click="Digestion > Gêne"` : bulle
  « Merci de me l'avoir dit. · Gêne notée à 10:30 · Encore 3 choses aujourd'hui »
  ([capture](captures/2026-12-07-0930/ma-journee-gene-notee.png)). Changement de texte seul : pas de capture sombre.
- POLISH-SIM-243, essai de reproduction : après « Ne pas compter les calories » au premier repas, Ma journée ne
  montre aucun kcal, ni dans la carte Repas ni dans « Déjà noté » ([capture](captures/2026-12-07-0930/ma-journee-sans-calories.png)).
  Reste ouvert : détail du repas et Nutrition à regarder.

## Mac
Code embarqué changé : un build iOS de PR (PR ouverte en brouillon, passée « prête » une fois les checks Linux verts).

## Suite proposée
1. Merger cette PR quand ses checks sont verts (build iOS compris).
2. POLISH-SIM-242 (comprendre l'« estimation du jour » à côté d'une note) et 243 (pas reproduit sur Ma journée ; détail du
   repas et Nutrition à regarder).
3. Réponses du propriétaire attendues : POLISH-REVUE-16, PROP-SIM-22, PROP-SIM-19, PROP-SIM-23.

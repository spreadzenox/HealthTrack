# 04/12 02:30 — #1423 mergée ; la carte Confort digestif de l'Accueil suit la note (POLISH-SIM-203)

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **13e0417** (#1423) ;
Alpha **101472** en examen chez Google · **TestFlight** : **1473.1473** chez « Testeurs Halcya » · **Parité** : 70 %
(33/47, inchangée : code partagé, rien de propre à l'iPhone)

## Pourquoi
Priorité (b) : #1423 était prête, à jour sur main, tous ses checks verts (build iPhone compris, captures iPhone lues au
run de 01:30). Puis #1424, empilée dessus. Puis le backlog : POLISH-SIM-203 (« Tout mesurer » J14, 03/12 20:30).

## Ce qui a été fait
- **#1423 mergée** (squash, titre et texte écrits à la main, sans ligne d'attribution) : le merge repasse ce run.
  « Build & Release » vert : release **v1018**, APK 35 716 469 octets ; « Play — AAB » et « Tests » verts.
- **#1424** (POLISH-SIM-206) remise sur main par cherry-pick de son seul commit, sans conflit, poussée et passée en
  « prête ». Le passage en « prête » a croisé le push (comme le 03/12 à 11:37) : build iPhone sauté ; repassée en
  brouillon puis « prête » à 01:38 UTC, le build iPhone part (un seul). Merge au run suivant, captures lues.
- **POLISH-SIM-203** : `HomeGutObjective` ne lisait que le dernier résultat gardé (`peekAnalysis`, puis `lastAnalysis`),
  périmé dès qu'une note change les données : l'Accueil restait sur « Premier score dans 1 jour noté » pendant
  qu'Objectifs (qui recalcule) montrait 3,4/5. Après `health-entries-updated` (une écriture de la personne), la carte
  relance `getAnalysis('dayStates')` (Worker). L'ouverture de l'Accueil ne calcule toujours rien (budget de lectures ;
  test existant gardé). « Encore 14 jours notés avant vos pistes digestives » (Ma journée) est juste : les pistes
  attendent 28 jours notés, le score 14.
- Note de Nouveautés commune (Android et iPhone).

## Vérifications
- Test d'abord rouge puis vert (`HomeGutObjective.test.jsx`, 6 tests). `npm run test` : 4 899 tests verts (une note de
  Nouveautés au type « correction » refusée par `WhatsNew.test.jsx`, corrigée en « correctif ») ; `npm run lint` sans erreur.
- `npm run visual -- --routes=/ --onboarding=gut --now=14:00` : Accueil sans erreur JS (la carte n'apparaît qu'une fois
  l'analyse calculée, comme avant).
- Aucun correctif iPhone ne touche `HomeGutObjective.jsx`.

## Suite proposée
1. Merger #1424 (build iPhone, captures de Tendances › Mois), puis la PR de ce run (remise sur main, un build iPhone).
2. Polish : constats restants des personas du 03/12 (BACKLOG), PROP-SIM-22 attend le propriétaire.

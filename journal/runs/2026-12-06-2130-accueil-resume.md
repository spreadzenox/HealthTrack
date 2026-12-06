# 06/12 21:30 — Accueil : le résumé au-dessus de « C'est parti ! » (POLISH-SIM-237 et 238)

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **ab6150a** (#1483,
Tests et émulateurs verts) · **Alpha** : prochain envoi ce soir à 23:45 · **TestFlight** : **1521.1521** chez
« Testeurs Halcya » (build du soir à venir) · **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Main vert, aucune PR « [Auto] » ouverte, `upstream.json` suit HEAD (rien à avancer côté iPhone, aucun correctif dans
`iphone/patches/`). Run de code : les constats des personas de 20:30, dans l'ordre (POLISH-SIM-237, puis 238).

## Ce qui a été fait
- **POLISH-SIM-237** : au 4ᵉ écran de l'accueil, la ligne « Repas, bien-être et N habitudes · environ 1 minute »
  vivait en bas du contenu et passait sous le pied collant tant qu'on n'avait pas fini de défiler. Elle entre dans le
  pied, juste au-dessus de « C'est parti ! » : toujours lisible, elle suit chaque case cochée
  ([clair](captures/2026-12-06-2130/resume-clair.png), [sombre](captures/2026-12-06-2130/resume-sombre.png)).
  La marge de défilement du champ « Ajouter une habitude… » (POLISH-SIM-175) grandit d'autant.
- **POLISH-SIM-238** : au 1ᵉʳ écran, « Inclus : le bien-être + 1 objectif. » se lisait comme une limite d'offre.
  Ligne retirée : les badges « Toujours suivi » et « Ajouté » le disent déjà. La ligne suivante nomme ce qui change :
  « Vous pourrez changer vos objectifs dans Réglages › Paramètres » ([capture](captures/2026-12-06-2130/objectifs-clair.png)).
- Tests rouges d'abord (`Onboarding.test.jsx` : résumé dans le même pied que le bouton, juste avant lui ; plus de
  ligne « Inclus »). Nouveautés : `2026-12-06-2130-accueil-resume.json` (les deux plateformes).
- **POLISH-SIM-239** (aperçu de la sauvegarde « 1 note » contre « Repas 1 » du CSV) laissé au run suivant : il faut
  compter vos saisies par type dans le stockage, un morceau à part.

## Vérifications
- `npm run test`, `npm run lint`, `npm run build` ; `npm run visual -- --empty --play --routes=/bienvenue
  --onboarding=notes` (clair, `--dark`) et `--onboarding=goal`, captures lues.
- PR ouverte « prête » (travail fini, un seul build iPhone) ; merge au run suivant après la capture iPhone de
  l'accueil.

## Apprentissages / décisions
- Ce qui résume un choix fait au-dessus d'un bouton collant va dans le pied avec lui, pas en bas du contenu.

## Suite proposée
1. Merger la PR de ce run dès son build iPhone vert, après la capture iPhone de l'accueil (écran 4 sur 4).
2. POLISH-SIM-239 (aperçu de la sauvegarde avec les noms du CSV).
3. Soir du 06/12 : build iOS et TestFlight, puis Alpha de 23:45. Lundi 07/12 : archiver S49.
4. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19 (et PROP-SIM-23).

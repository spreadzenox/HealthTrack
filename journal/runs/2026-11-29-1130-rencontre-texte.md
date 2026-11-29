# Run 29/11 11:30 — La rencontre de Pilou a son texte dès la première image (POLISH-RENCONTRE-VIDE)

**Type** : 🔧 (fin de PR + petit correctif, code partagé) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main 44d5a01 (#1349) au départ · **TestFlight** : 1400.1400 chez « Testeurs Halcya » (rien de nouveau
avant la build du soir) ; 1244.1244 gardée pour la version 893 · **Parité** : 70 % (33/47), inchangée (code partagé)

## État de départ
- #1350 (POLISH-DIGESTION-AVANT-SOIR, run de 10:30) en brouillon, déjà à jour sur main, Frontend (Vitest), Relais,
  Protocole montre verts ; Build APK et tests Android avec correctifs iOS en cours. #1334 attend l'orchestrateur,
  #51 (`cursor/*`) pas touchée. Pas de nouvelle réponse du propriétaire.
- 11:30, heure de Paris : run de code. Priorité (b) : finir #1350.

## Fait
- **#1350** passée en « prête » : un seul build iPhone (environ 26 min), émulateurs et tests verts. Captures
  iPhone de Ma journée relues (`captures/pr-1350`, iPhone 16e) : en démo, « Noter un moment » sous « Votre digestion
  ce soir · À partir de 18 h », comme sur Android ; sans données, la ligne n'apparaît pas (objectif digestion non
  choisi), rien de cassé. Branche à jour sur main : **mergée en squash** (db07bb3). Build & Release et l'APK publié
  sont à vérifier au run suivant.
- **POLISH-RENCONTRE-VIDE** (branche `claude/rencontre-texte`, PR en brouillon pour ne pas lancer un 2ᵉ build Mac
  avant la fin de #1350) : la persona « Ventre, sans technique » (J1, 29/11 08:30, 2ᵉ relevé après le 28/11) voyait
  après « Commencer » Pilou seul sans texte pendant l'éclosion (la bulle « Bonjour ! » n'arrive qu'à 3,6 s), puis
  « Passer » disparaître à 4,6 s.
  - `MeetPilou.jsx` : pendant l'éclosion, une carte sous le ciel, visible dès la première image : « Quelqu’un arrive
    sur l’îlot » (titre, remplace le titre invisible) et « Dans un instant, vous choisirez son nom. » ; « Passer » y
    est le bouton du bas, à la place du futur « Valider ». Le bouton flottant du ciel est retiré.
  - `MeetPilou.css` : `.meet-arrive` sans entrée animée ; `.meet-skip` retiré.
  - Premier libellé « Votre compagnon arrive » refusé par la règle SLOP (« votre compagnon » = mot creux) :
    remplacé.
  - Test vu rouge puis vert (`MeetPilou.test.jsx`) ; `src/companion` et `src/pages` 926 verts ; suite complète et
    build : voir ci-dessous ; lint des fichiers touchés propre.
  - Captures `--routes=/ --meet --play` claire et sombre, prises avec l'éclosion figée (HATCH_MS allongé le temps de
    la capture, non commité), relues : [clair](captures/2026-11-29-1130/arrive-clair.png),
    [sombre](captures/2026-11-29-1130/arrive-sombre.png). L'écran du nom qui suit est inchangé.
  - Nouveautés : `2026-11-29-1130-rencontre-texte.json` (play, sideload) et sa jumelle iPhone (appstore).
    PARITE.md : ligne ajoutée au merge (évite un conflit avec #1350).

## Suite proposée
1. Run suivant : vérifier Build & Release de db07bb3 (APK) ; passer **#1351** (rencontre, déjà à jour sur main) en
   « prête », build iPhone, capture iPhone de la rencontre si elle y est, merge ; ligne PARITE.md.
2. Puis l'une des vérifications du BACKLOG relevées par les personas (note « Douleur (1) » contre 2,4 sur la courbe
   de Tendances, digestion absente de Données au jour 1).
3. Run « idées » de 20:30 : PROP-SIM-22, deux personas. Lundi 30/11 : archiver S48 (`heures-mac.sh`). 02/12 : P44-2b.

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; aujourd'hui ou lundi, le message E.

# Run 29/11 10:30 — Sauvegarde mergée, « Noter un moment » avant le soir (POLISH-DIGESTION-AVANT-SOIR)

**Type** : 🔧 (fin de PR + petit correctif, code partagé) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main 405f311 (#1348) vert au départ (Tests, émulateur A56, Build & Release, Play — AAB) ·
**TestFlight** : 1400.1400 chez « Testeurs Halcya » (rien de nouveau avant la build du soir) ; 1244.1244 gardée pour
la version 893 · **Parité** : 70 % (33/47), inchangée (code partagé, aucun correctif iPhone)

## État de départ
- PR #1349 (POLISH-SAUVEGARDE-COMPTE, run de 09:30) en brouillon, à jour sur main, checks verts (Tests, émulateurs,
  Build APK). #1334 attend l'orchestrateur, #51 (`cursor/*`) pas touchée. Pas de nouvelle réponse du propriétaire.
- 10:30, heure de Paris : run de code. Priorité (b) : finir #1349.

## Fait
- **#1349** : code relu (`countUserNotes` cohérent avec le total, qui retire les entrées `context` de source
  `app_context`), tests ciblés et build refaits, capture de Sauvegarde relue ; passée en « prête » : un seul build
  iPhone (run 46247838262) ; merge en squash une fois vert (voir « Merge » ci-dessous).
- **POLISH-DIGESTION-AVANT-SOIR** (PR brouillon **#1350**, branche à part pour ne pas relancer le build de #1349) :
  avant 18 h, sous « Votre digestion ce soir · À partir de 18 h », un lien « Noter un moment » ouvre la feuille
  « Ma digestion », qui propose à cette heure la note d'un moment (`TodayCards.jsx`, `showMoment`). La ligne reste
  grisée comme le veut `journee.SPEC.md` § 1 ; le lien s'ajoute dessous.
  - `DayChecklist.jsx` : `NoteLine` reçoit `onMoment` (même `onGut`), seulement quand la ligne attend.
  - `DayChecklist.css` : `.day-line-moment`, souligné, couleur du texte du thème (comme « Vos repas »), `--tap-min`.
  - Test vu rouge puis vert ; suite complète 4 814 verts ; build ; lint des fichiers touchés propre ; SLOP vert.
  - Captures `/ma-journee --onboarding=gut --now=10:00 --play`, claire et sombre, relues :
    [clair](captures/2026-11-29-1030/digestion-moment-clair.png).
  - Nouveautés : `2026-11-29-1030-digestion-avant-soir.json` (play, sideload) et sa jumelle iPhone (appstore).
    PARITE.md : ligne ajoutée sur #1350 après le merge de #1349.

## Merge
- Build iPhone de #1349 (run 46247838262) vert en 32 min ; capture iPhone de Sauvegarde relue
  (`captures/pr-1349`, `iphone-16e-demo-clair-data.png` : « 396 notes, 853 mesures importées et votre profil »).
- Push du journal seul ensuite : Tests, émulateurs et Build APK verts, build iPhone sauté (CI-ECO-JOURNAL).
- **#1349 mergée** en squash (44d5a01), titre et texte écrits sans ligne d'attribution.
- #1350 remise à jour sur main (44d5a01), test ciblé vert ; reste brouillon.
- Build & Release sur 44d5a01 : vert, release **v980** publiée (APK 35,7 Mo) ; Tests, émulateur A56 et Play — AAB (test interne) encore en cours à la fin du run, à vérifier au run suivant.

## Suite proposée
1. Run suivant : #1350 à jour sur main, passée en « prête », build iPhone, capture iPhone de Ma journée avant 18 h si
   elle y est, merge.
2. Puis POLISH-RENCONTRE-VIDE (une phrase dès l'affichage de la rencontre, « Passer » stable).
3. Run « idées » de 20:30 : PROP-SIM-22, deux personas. Lundi 30/11 : archiver S48 (`heures-mac.sh`). 02/12 : P44-2b.

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; aujourd'hui ou lundi, le message E.

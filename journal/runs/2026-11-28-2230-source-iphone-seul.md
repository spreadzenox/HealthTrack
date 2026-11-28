# Run 28/11 22:30 — Sources de l'iPhone seul (POLISH-SOURCE-IPHONE-SEUL, POLISH-ANALYSER-LIBELLE)

**Type** : 🔧 (code) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 2ef3324 (#1338)
vert (Tests, Build & Release, Play — AAB, émulateur A56) · **TestFlight** : 1381.1381 chez « Testeurs Halcya »
(inchangé ; la build du soir et l'envoi TestFlight n'avaient pas encore démarré à 22:30, le cron part en retard) ·
**Parité** : 70 % (33/47), inchangée

## État de départ
- Main vert. PR ouvertes : #51 (`cursor/*`, pas touchée) et #1334 (INFRA-XCODE27, journal seul, à l'orchestrateur).
  Aucune PR de la routine à finir. Pas de nouvelle réponse du propriétaire.

## Fait
- **POLISH-SOURCE-IPHONE-SEUL** (personas du soir, « Stressé et pressé » J14 sur iPhone seul) : `measureTiles`
  marque `inBedOnly` une nuit faite seulement de plages « au lit » ; `todayBySource` range en Téléphone une nuit
  estimée, `inBedOnly`, ou venue seulement d'un iPhone ; l'Apple Watch reste une montre ; les pas suivent la nuit.
  2 tests vus rouges puis verts.
- **POLISH-ANALYSER-LIBELLE**, première moitié : Réglages › Analyse des repas dit « Quand vous lancez l’analyse d’un
  repas » (aucun bouton ne s'appelle « Analyser »). Test vu rouge puis vert.
- **Écarté** : passer l'étape 4 de l'accueil à « Déjà coché : décochez ce qui ne vous parle pas. ». POLISH-SIM-140
  (22/11) l'a remplacé exprès : une seule habitude sur quatre est cochée d'office ; un test l'interdit.
- Vitest 462 fichiers verts (4 804 tests), build OK, lint sans erreur, `npm run visual` (Accueil, Réglages, sideload
  et Play) sans erreur JS.
- Captures relues : [Accueil iPhone seul J14](captures/2026-11-28-2230/accueil-iphone-seul.png) (outil des personas,
  `--store=appstore --equipment=phone`) : Sommeil 7 h 35 et Pas sous « D’après votre téléphone. », puis « Ajouter un
  appareil » ; [Réglages Play](captures/2026-11-28-2230/reglages-analyse-play.png).
- Note de Nouveautés `2026-11-28-2230-source-iphone-seul.json` (commune aux deux magasins).
- PR prête (non brouillon) : un seul build iOS pour les deux correctifs (CI économe).

## Suite proposée
1. Run suivant : finir la PR (checks, captures iPhone de `captures/pr-<N>` de l'Accueil), merger.
2. Soumission bêta de la build du soir au premier run qui la voit traitée par Apple, puis expiration des anciennes ;
   Alpha à 23:45.

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; le 29 ou le 30/11, le message E.

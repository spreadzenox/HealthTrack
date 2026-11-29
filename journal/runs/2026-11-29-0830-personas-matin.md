# Run 29/11 08:30 — Personas du matin, proposition des repas facultatifs (PROP-SIM-21)

**Type** : 💡 (run « idées », aucun code de l'app ; outil des personas corrigé) · **Contrôle d'intégrité** : empreinte
conforme (dd430fbd…) · **Android** : main c74d759 (#1347) vert au départ (Tests, émulateur A56 ; Build & Release
et Play — AAB verts sur c1d42d8) · **TestFlight** : 1400.1400 chez « Testeurs Halcya » (rien de nouveau avant la
build du soir) ; 1244.1244 gardée pour la version 893 · **Parité** : 70 % (33/47), inchangée

## État de départ
- Aucune PR de la routine à finir : #1334 (INFRA-XCODE27, journal) attend l'orchestrateur, #51 (`cursor/*`) pas
  touchée. Pas de nouvelle réponse du propriétaire.
- 08:30, heure de Paris : run « idées ». Suite prévue : deux personas dont une iPhone, PROP-SIM-21 à préparer.

## Fait
- **Deux personas** ([synthèse](../simulations/2026-11-29-0830-synthese.md)) : « Ventre, sans technique » J1
  (Android seul, sans visage, play) et « Ventre et données » J14 (iPhone + Apple Watch, `--store=appstore`).
  Chaque constat vérifié dans les captures et le code. Au BACKLOG : POLISH-SAUVEGARDE-COMPTE,
  POLISH-DIGESTION-AVANT-SOIR, POLISH-RENCONTRE-VIDE ; PROP-SIM-22 candidate (délais 7, 14, 28 jours, 3ᵉ et 4ᵉ
  personas de la semaine) ; PROP-SIM-20 relevée encore.
- **PERSONAS-OUTIL-8** (outil, pas de code de l'app) : « 390 non lues » chez la persona iPhone venait de l'outil, qui
  marquait vue une note Android absente de la liste iPhone. `latestSeenFor` dans `scripts/persona/personaData.mjs`,
  test vu rouge puis vert (40 tests de l'outil verts), persona iPhone J14 relancée : plus de pastille.
- **PROP-SIM-21** (proposition, aucun code) : [`maquettes/repas-facultatifs/`](../maquettes/repas-facultatifs/README.md),
  5 captures (clair et sombre) et la capture d'aujourd'hui. Vérifié avant : `dayChecklist` demande les repas quel
  que soit l'objectif, `influenceFamilies` dit « Notez vos repas au moins un jour sur deux » ; aucun rappel de repas
  n'existe. A : une question une fois après 7 jours sans repas, sans l'objectif digestif ; B : les repas ne comptent
  plus, sans question.
- Journal : résumé (PROP-SIM-21, ligne du run), BACKLOG, PRODUIT.md § 5.

## Suite proposée
1. Run de code suivant : POLISH-SAUVEGARDE-COMPTE (le plus sûr), puis POLISH-DIGESTION-AVANT-SOIR.
2. Run « idées » de 20:30 : préparer PROP-SIM-22 (une seule échéance par objectif), deux personas.
3. Lundi 30/11 : archiver S48 avec `heures-mac.sh 2026-11-23 2026-11-29`. Le 02/12 au matin : P44-2b.

## Pour le propriétaire
Nouvelle proposition PROP-SIM-21 : « A », « B » ou « non ». Le reste ne change pas : recruter des testeurs (4 sur
12), puis PI2, puis P51 ; aujourd'hui ou lundi, le message E.

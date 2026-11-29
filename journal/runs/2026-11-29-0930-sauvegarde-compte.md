# Run 29/11 09:30 — Sauvegarde : notes et mesures comptées à part (POLISH-SAUVEGARDE-COMPTE)

**Type** : 🔧 (petit correctif, code partagé) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main 405f311 (#1348) vert au départ (Tests, émulateur A56, Build & Release, Play — AAB) ·
**TestFlight** : 1400.1400 chez « Testeurs Halcya » (rien de nouveau avant la build du soir) ; 1244.1244 gardée pour
la version 893 · **Parité** : 70 % (33/47), inchangée (code partagé, aucun correctif iPhone)

## État de départ
- Aucune PR de la routine à finir (#1334 attend l'orchestrateur, #51 `cursor/*` pas touchée). Pas de nouvelle
  réponse du propriétaire. Suite prévue par le run de 08:30 : POLISH-SAUVEGARDE-COMPTE.

## Fait
- **POLISH-SAUVEGARDE-COMPTE** : Réglages › Sauvegarde disait « 61 entrées et votre profil » après deux saisies au
  1er jour (persona « Ventre, sans technique » du matin) ; il dit « 2 notes, 59 mesures importées et votre profil »
  (« 1 note et votre profil », « 40 mesures importées et votre profil » quand l'un manque).
  - `localHealthStorage.js` : `isUserNoteSource` et `countUserNotes` (compte par l'index `source`, rien de lu ni
    de désérialisé : `app`, `app_*` sauf le fuseau `app_context`, `manual`, `note`, `food_photo`, `cigarette_app`).
  - `Data.jsx` : la ligne `data-count` sépare notes et mesures ; si le compte des notes échoue, elle garde
    « N entrées ».
  - Tests vus rouges puis verts (2 dans `localHealthStorage.test.js`, 1 dans `Data.test.jsx`) ; suite complète
    4 816 verts ; build et lint des fichiers touchés propres.
  - Captures `--play` claire et sombre relues (démo : « 396 notes, 1 453 mesures importées et votre profil », sur
    une ligne) : [clair](captures/2026-11-29-0930/sauvegarde-clair.png).
- Notes de Nouveautés : `2026-11-29-0930-sauvegarde-compte.json` (play, sideload) et sa jumelle iPhone (appstore).
- PR en brouillon (CI économe) : le build iPhone ne part qu'au passage en « prête ».

## Suite proposée
1. Run suivant : passer la PR en « prête », attendre Tests, émulateur et build iPhone, regarder la capture iPhone de
   Sauvegarde si elle y est, merger ; y joindre si possible POLISH-DIGESTION-AVANT-SOIR (même build iPhone).
2. Run « idées » de 20:30 : PROP-SIM-22, deux personas.
3. Lundi 30/11 : archiver S48 avec `heures-mac.sh 2026-11-23 2026-11-29`. Le 02/12 au matin : P44-2b.

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; aujourd'hui ou lundi, le message E.

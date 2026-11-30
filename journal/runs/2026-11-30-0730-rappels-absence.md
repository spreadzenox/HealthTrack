# Run 30/11 07:30 — R29-NOTIF-PLUS (3) : rappels après une absence

**Type** : 🔧 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main verte au départ (6ac3969, #1367 : Tests, Build & Release v993 et Play — AAB verts ; émulateur A56
en cours) ; Alpha : 101425 (version du 29/11) en examen chez Google · **TestFlight** : 1424.1424 chez « Testeurs
Halcya » ; 1244.1244 gardée pour la version 893 · **Parité** : 70 % (33/47), inchangée

## État de départ
- Aucune PR « [Auto] » ouverte ; #51 `cursor/*` pas touchée. Rien en cours sur main hors émulateur de #1367.

## Fait
- R29-NOTIF-PLUS (3), rythme du BACKLOG : rappels locaux à J+3, J+7 et J+14 de la dernière ouverture, à 19:00, puis
  plus rien ; reprogrammés à chaque ouverture. Choix du run : **seulement quand la note du soir est éteinte** (elle
  rappelle déjà chaque soir ; on reste à 2 rappels par jour au plus) et **allumés par défaut**, sans demander
  l'autorisation des notifications (muets sans elle). Titre « <nom du compagnon> garde votre place. », texte
  « Une note de 10 secondes ? », aucun compteur de jours manqués (méta-leçon A6).
  - Android : `mood/EveningNote` (`absencePlan`, `nextAbsenceAt`, `decideAbsence`, `absenceTitle` ; JUnit lancés à
    la main avec junit 4.13 : 17 verts), alarme `ACTION_ABSENCE` dans `EveningNoteNotice` (canal discret, même
    identifiant de notification), `configure` garde l'heure d'ouverture, `absence` et `companion` ; reprogrammée au
    redémarrage et à la mise à jour même note du soir éteinte.
  - App : `syncEveningNote` transmet le nom du compagnon ; `setEveningAbsenceEnabled` ; ligne « Après quelques jours
    sans venir » dans Paramètres › Rappels quand la note du soir est éteinte ; diagnostic `absence*`.
  - iPhone : `EveningRule.absencePlan` / `absenceTitle`, `EveningStore.absence` / `companion` (XCTest ajoutés, joués
    par la CI macOS) ; programmés d'avance dans `EveningPlugins.swift` avec le même préfixe que les soirs.
  - Nouveautés Android et iPhone ; ligne de `PARITE.md`. Aucun correctif iPhone (`patches/` est vide).
- Vérifications locales : suite Vitest complète (469 fichiers, 4 863 tests verts), lint des fichiers touchés, build ;
  capture `--routes=/settings --evening-note` relue (interrupteur allumé, aide sur une ligne après raccourci).
- Aucune donnée ne sort : rappels programmés sur le téléphone ; Sécurité des données inchangée.

## Suite proposée
1. Finir la PR (build iOS sur simulateur, XCTest, captures) puis merge.
2. 02/12 : P44-2b (fin de Gold offert).
3. Restes de la refonte et FUSION-3 (`ios/` → `app/ios/`).

## Pour le propriétaire
Rien de nouveau. Toujours en tête : recruter des testeurs (4 sur 12), PI2, message E aujourd'hui, P51.
À essayer quand la version arrivera : note du soir éteinte, ne pas ouvrir l'app pendant 3 jours ; un rappel vers 19 h.

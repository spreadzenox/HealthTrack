# Run 29/11 18:30 — Avis « Reprendre » après une mise à jour, en play (R29-BG-MAJ)

**Type** : 🔧 (retours du propriétaire du 29/11, natif Android) · **Contrôle d'intégrité** : empreinte conforme
(dd430fbd…) · **Android** : main verte (e57c040, release v985 du run précédent, #1356 mergée avec son build iPhone) ·
**TestFlight** : 1400.1400 chez « Testeurs Halcya » ; 1244.1244 gardée pour la version 893 · **Parité** : 70 % (33/47),
inchangée (fonction propre à Android : l'iPhone n'a pas de lecture au déverrouillage)

## État de départ
- Aucune PR de la routine ouverte ; #51 `cursor/*` pas touchée. Tous les workflows de main verts.

## Fait
- **R29-BG-MAJ** (« lors de la mise à jour automatique de l'app la lecture en arrière plan au déverouillage se
  desactive sur android c'est chiant parceque ça génère pas de notification ») : Android coupe le service caméra à
  chaque mise à jour et interdit de le relancer depuis l'arrière-plan. La sideload prévenait déjà ; la play retirait
  le récepteur. Désormais :
  - `playFaceUnlock/AndroidManifest.xml` garde `FaceResumeReceiver` (mise à jour, redémarrage) ;
  - le récepteur suit l'interrupteur de la variante (`FaceSenseService.runPref()`, « unlock » en play), ne démarre
    aucun service et ne programme la vérification horaire qu'en sideload (`FACE_KEEPALIVE`) ;
  - l'avis dit la cause : « Arrêtée par la mise à jour. Touchez « Reprendre » pour la relancer. » (ou redémarrage,
    ou pause d'Android) ; « Reprendre » rouvre l'app, qui relance le service ;
  - « Arrêter » de l'avis, et l'arrêt dans l'app, retirent l'avis aussi en play.
- Garde-fous mis à jour : `distribution.android.test.js` (seule différence ajoutée entre les manifestes play, récepteur
  sans démarrage de service), `check-play-manifest.sh` (aperçu et AAB « déverrouillage » : récepteur présent,
  `FaceResumeJob` toujours absent), test Java `FaceResumeTest` (textes par cause, 7 tests verts en local).
  PLAY-CONFORMITE § 1 bis complété (c'est la « notification de reprise » prévue au point 4).
- Nouveautés : `2026-11-29-1830-reprise-apres-maj.json` (play seulement).

## Suite proposée
1. #1357 : tous les checks verts (5 émulateurs, Build APK, Vitest, iOS sans changement de code), mergée en fin de run.
   Run suivant : vérifier Build & Release, Play — AAB (contrôle `--face-unlock-play` du manifeste) et l'émulateur sur main.
2. Reste de R29-REPAS-ANCIENNE-PAGE (cartes de résultat de l'analyse), R29-NOTIF-IOS, R29-NOTIF-PLUS ;
   R29-REPAS-CALORIES avec maquette (run « idées » de 20:00).
3. Lundi 30/11 : archiver S48 (`heures-mac.sh`). 02/12 : P44-2b.

## Pour le propriétaire
À la prochaine mise à jour de l'Alpha, une notification « Lecture du visage arrêtée » doit apparaître ; « Reprendre »
rouvre Halcya et relance la lecture. Sinon, rien de nouveau : recruter des testeurs (4 sur 12), PI2, P51, message E.

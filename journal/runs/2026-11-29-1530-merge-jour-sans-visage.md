# Run 29/11 15:30 — Merge de la vue Jour sans visage (#1353)

**Type** : 🔀 (fin de PR, pas de code nouveau) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main 7044326 (#1334, mergée par l'orchestrateur, journal seul) ; Tests et émulateurs en cours au départ,
main f9f91c4 (#1352) verte (release **v983**) · **TestFlight** : 1400.1400 chez « Testeurs Halcya » (rien de nouveau
avant la build du soir) ; 1244.1244 gardée pour la version 893 · **Parité** : 70 % (33/47), inchangée

## État de départ
- #1353 (run de 14:30) prête : Vitest, Build APK, build iOS sur simulateur et 4 émulateurs verts, mais le job
  « API 36 / Android 16 » **annulé à 30 min** (délai dépassé dans « Lancer l'émulateur », même famille que le verrou
  Health Connect de l'émulateur API 36 vu à 12:30). Sans lien avec le changement (deux textes de Tendances › Jour).
- #1354 ouverte par l'orchestrateur à 15:27 : retours du propriétaire du 29/11 (R29-REPAS-CALORIES, R29-NOTIF-IOS,
  R29-NOTIF-PLUS, R29-BG-MAJ, R29-REPAS-TEXTE, R29-REPAS-ANCIENNE-PAGE). Laissée à l'orchestrateur ; ce seront les
  prochains runs de code une fois mergée.

## Fait
- Captures iPhone de la PR relues (`captures/pr-1353`) : Tendances › Jour de la veille en démo (losange « votre note »,
  « estimé avec les jours voisins ») et Tendances vide (« Vos courbes apparaîtront après 3 jours de mesures ») : propres.
- Branche mise à jour sur main (journal seul, donc pas de nouveau build Mac) avec ce compte rendu, pour relancer les
  émulateurs ; merge en squash si tout est vert.

## Suite proposée
1. Retours du propriétaire du 29/11 (#1354) dans l'ordre du BACKLOG, en commençant par R29-REPAS-ANCIENNE-PAGE et
   R29-REPAS-TEXTE (bugs de parcours), puis R29-BG-MAJ ; R29-REPAS-CALORIES demande une maquette d'abord.
   **Diagnostic de R29-BG-MAJ (fait pendant l'attente, sans code)** : après une mise à jour, Android arrête toujours
   le service caméra et interdit de le relancer depuis l'arrière-plan. La variante sideload prévient aussitôt
   (`FaceResumeReceiver` sur `MY_PACKAGE_REPLACED` → `FaceResumeNotice`), mais `src/playFaceUnlock/AndroidManifest.xml`
   **retire ce récepteur** (avec `FaceResumeJob`) : en play, rien ne prévient, d'où « pas de notification ». Piste :
   garder dans play un récepteur limité à `MY_PACKAGE_REPLACED` et `BOOT_COMPLETED` qui ne fait que poster la
   notification « Touchez pour reprendre la lecture » (aucun service démarré, aucune tâche horaire), mettre à jour
   `distribution.android.test.js` et `journal/PLAY-CONFORMITE.md` § 1 bis, test sur émulateur (mise à jour d'APK).
2. Si le job API 36 expire encore : réessai sur `SQLITE_BUSY` dans `HealthConnectTest` (piste du run de 12:30).
3. Lundi 30/11 : archiver S48 (`heures-mac.sh`). 02/12 : P44-2b.

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; aujourd'hui ou lundi, le message E.

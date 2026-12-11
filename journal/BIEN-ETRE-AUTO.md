# Collecte entièrement automatique du bien-être — état des lieux et plan

Consigne du propriétaire du **18/10/2026 au soir** (charte §00000) : « concentration maximale sur la collecte
entièrement automatique du bien-être ». Ce fichier est écrit **une fois** (run du 18/10 22:30) puis tenu à jour : la
case « Fait » de chaque étape, et les décisions. Le détail des idées est dans `IDEES.md`, les spécifications dans
`protocoles/visage.md`, le suivi fin dans `BACKLOG.md`.

## 1. État des lieux (18/10/2026 22:30, v167)

| Brique | Où | État |
|---|---|---|
| Entrées déclarées de l'estimateur (Y) | `app/src/services/mood/estimatorInputs.js` (`ESTIMATOR_INPUTS` : auto-déclaration, `face_*`, `voice_*`) | ✅ depuis le 16/10 (I92) |
| Test anti-circularité (Y ∉ X) | `app/src/services/mood/antiCircularity.test.js` | ✅ échoue si une entrée Y apparaît dans les facteurs, liens décalés ou tags |
| Ordre temporel (X avant Y) | analyses simple et avancée | ✅ 16/10 22:30 |
| Calibration personnelle (≥ 14 jours de notes) | `services/mood/calibration.js` | ✅ générique, sans entrée comportementale |
| Saisie bien-être | modale + Accueil, « Repéré sans vous » | ✅ allégée (17/10) ; jamais obligatoire ; pas de rappel |
| Visage : post-traitement Java | `face/FaceGeometry`, `FaceIndices`, `FacePipeline` | ✅ 18/10 14:30, vecteurs figés |
| Visage : modèles LiteRT dans l'APK | `FaceModels`, `LiteRtModel`, tâche Gradle `faceModels` | ✅ 18/10 18:30, testé sur émulateur |
| Visage : service « niveau 2 » + diagnostic | `FaceSenseService`, `FaceCamera`, `FaceSensePlugin`, carte `FaceSenseCard` | ✅ **18/10 22:30** (à valider sur l'A56) |
| Visage : import des rafales dans l'historique | `services/faceBursts.js`, entrée `face_burst` | ✅ **19/10 00:30** (I90) |
| Porte de calibration (affichage seulement si le visage suit les notes) | `services/mood/gate.js` | ✅ **19/10 02:30** (I112) ; carte « Calibration : N jours sur 30 » |
| Voix (prosodie maison, aucun audio gardé) | — | ⬜ I91 |
| Usage du téléphone / réseaux sociaux | `PhoneUsagePlugin` (écran allumé / éteint / déverrouillé, apps au premier plan) | ✅ écran ; ✅ temps par catégorie d'app (I116, 19/10 12:30, entrées `phone_apps`, facteurs X) |
| Restitution « estimation du jour » | — | ⬜ après la porte |

## 2. Décisions Y / X (règle D5 : une variable est l'un ou l'autre, jamais les deux)

- **Y (entrées de l'estimateur)** : expressions du visage (`face_*`), voix (`voice_*`), auto-déclaration (note de
  bien-être, tag « Stress » ressenti).
- **X (facteurs examinés par les Analyses)** : sommeil, activité, écran, alimentation, météo, contexte…, et :
  - **usage des réseaux sociaux / du téléphone = X** (décidé le 15/10, I73) : il peut expliquer l'humeur, il ne
    sert pas à l'estimer ;
  - **signaux physiologiques de la montre = X** (stress / VFC, fréquence cardiaque, sommeil) : ce sont des états du
    corps, pas des signaux émotionnels directs, et ils sont déjà des facteurs des Analyses ; les mettre en Y rendrait
    « VFC basse → humeur basse » tautologique. Une « émotion » calculée par une montre serait aussi un X.
- **Capture** (I114) : seules les rafales **du déverrouillage** comptent pour l'humeur. Une rafale déclenchée par
  l'ouverture d'une app ferait dépendre les images vues de l'usage du téléphone (un X) : biais de composition,
  simulé à r ≈ 0,1–0,2 sans aucun vrai lien. `FaceSchedule` refuse tout autre déclencheur que `unlock` et `manual`
  (test seulement) ; les rafales portent leur `trigger`, et `moodFaceBursts` (I90) ne garde en Y que `unlock`.

## 3. Plan (une étape testable et fusionnable par run)

1. ✅ État des lieux + plan (ce fichier).
2. ✅ Cœur Y / X et test anti-circularité (existant, vérifié ci-dessus).
3. 🟨 **Visage** : ✅ service caméra « niveau 2 » + diagnostic exportable (18/10 22:30) → ⬜ retour du diagnostic
   de l'A56 → ✅ **I90** import des rafales `face_burst` (19/10 00:30 ; scores seuls, `trigger`, test « composition ») →
   ✅ notification « Reprendre » si le service est tué (19/10 04:30 : tâche horaire + redémarrage / mise à
   jour) → ⬜ guide Shizuku / ADB (`appops set com.healthtrack.app CAMERA allow`) et détection du privilège (I89).
4. ⬜ **Voix** : prosodie (énergie, débit, hauteur, pauses) par un modèle local, aucun audio gardé ; service
   `microphone` sur le même modèle (I91). **Précisé le 19/10 08:30 (I117, I119)** : d'abord la dictée du soir, une
   seule prise de son lue deux fois (prosodie en direct + reconnaissance fr-FR sur le même flux, rien sur disque),
   texte → note et tags proposés par deux lexiques disjoints (ressenti = Y, contexte = X). Voix de fond en continu
   écartée pour l'instant (npj Digit. Med. 2026 : texte R² 0,34, audio 0,06, intra-personne ≈ hasard).
5. ✅ (19/10 12:30, I116) **Usage du téléphone** : temps au premier plan par app (`UsageStatsManager`), réseaux sociaux regroupés,
   comme **X** (voir §2) ; guide « paramètres restreints » d'Android 15+ (déjà dans `PhoneUsageCard`). **Spécifié le
   19/10 08:30 (I116)** : `ACTIVITY_RESUMED / PAUSED / STOPPED` dans `queryEvents`, catégories
   `ApplicationInfo.category`, entrée `phone_apps` par jour et par heure ; prochain run de code conseillé.
   Rafales : viser ≥ 12 rafales valides par jour (I118, simulé).
6. 🟨 **Porte et restitution** : ✅ `gate.js` (I112, 19/10 02:30), puis une ligne « estimation du jour » avec fourchette, jamais un
   diagnostic ; le visage complète les jours sans note (I115). ✅ Estimation du jour (19/10 22:30) ; ✅ **facteurs X
   comparés à l'humeur estimée** dans Analyses, sans aucune note (`mood/faceMoodDays.js`, 20/10 04:30).
7. ✅ Calibration optionnelle : note du soir d'un geste depuis une notification (I113, 19/10 06:30), jamais
   obligatoire ; interrupteur dans la saisie bien-être, heure = médiane des notes du soir, file native → historique.

## 4. À valider sur le Galaxy A56 (One UI) du propriétaire

Après la mise à jour qui contient la « Lecture du visage » :
1. Plus → Connecteurs → **Lecture du visage → « Activer la lecture du visage »**, accepter l'accès à l'appareil photo.
2. Toucher **« Sans restriction »** et accepter la boîte d'Android.
3. Utiliser le téléphone normalement quelques heures (le point vert doit s'allumer ~1 s après chaque déverrouillage,
   une notification « Lecture du visage active » reste dans le volet).
4. (Facultatif, accélère la calibration) Dans « Comment vous sentez-vous ? », toucher **« 🔔 Me la demander le
   soir »** et autoriser les notifications ; le soir, noter d'un geste depuis la notification.
5. Revenir sur la carte → **Diagnostic → « Enregistrer le diagnostic »** et renvoyer le fichier
   `Documents/healthtrack-visage-….json` (ni image ni score dedans), et dire si le point vert apparaît bien.

Ce que le diagnostic dira : la lecture tient-elle en arrière-plan sur One UI, combien de déverrouillages donnent un
visage, pourquoi les autres sont écartés (trop sombre, tête tournée…), le temps caméra / analyse, et la batterie.

## 5. Ce qui marche selon les versions d'Android (connu / à confirmer)

- Android 11+ : un service de premier plan de type `camera` **démarré app ouverte** garde l'accès à la caméra en
  arrière-plan ; il ne peut **pas** être démarré depuis l'arrière-plan (d'où « Relancer » dans l'app, et
  `START_NOT_STICKY`).
- Android 14+ : `FOREGROUND_SERVICE_CAMERA` obligatoire, permission caméra accordée avant le démarrage.
- One UI : « Applis en veille » / optimisation de batterie peuvent tuer le service → « Sans restriction » ; à
  confirmer par le diagnostic (`stoppedAt`, `startedAt`).

## Mise à jour du 19/10/2026 22:30 — consigne « 100 % auto, sans attendre la calibration »

La porte de calibration (I112) **ne conditionne plus l'affichage**. L'humeur estimée s'affiche dès la première
lecture du déverrouillage (`app/src/services/mood/faceMood.js`) : a priori général sur les blendshapes → visage
habituel de la personne → calibration facultative sur les notes. Restitution : carte « Humeur estimée » sur l'accueil
et dans « Lecture du visage », fourchette 0–5 et confiance. Prochaine étape : modèle valence / éveil embarqué (voir
`BACKLOG.md`, consigne du 19/10 au soir). Y / X inchangés.

## Modèle valence / éveil (20/10/2026 02:30, consigne du 19/10 au soir, étape 2)

> **HUMEUR-MAISON (11/12/2026) — HSEmotion n'est plus la source de valence / éveil.** Ses poids sont appris sur
> AffectNet (licence de recherche non commerciale) : impossibles dans une app payante. Remplacé par un **modèle maison**
> appris sans aucune image ; voir « Modèle maison » en fin de section. Le tableau ci-dessous reste comme historique.

> **POL-2 (24/10/2026 19:30) — ce que sortent réellement les deux modèles.** `enet_b0_8_va_mtl` et `mbf_va_mtl` rendent
> chacun **10 nombres** : 8 scores d'expression (logits, ordre AffectNet : colère, mépris, dégoût, peur, joie, neutre,
> tristesse, surprise) puis valence et éveil. Jusqu'ici seuls valence et éveil étaient gardés. Depuis POL-2, la rafale
> garde aussi les **probabilités des 8 expressions** (softmax par image, moyenne du duo, puis moyenne sur les images de
> la rafale ; clés `exAnger` … `exSurprise`, FaceAffect.EXPRESSIONS). Ce sont des entrées Y (préfixe `face_` du type),
> affichées seulement dans l'« Historique du bien-être » comme estimations de l'expression, jamais comme un état ;
> elles ne servent pas (encore) à l'estimateur. Pas de migration : les valeurs d'une rafale sont libres
> (`payload.values`), l'export et l'import les portent déjà.


**Choix : HSEmotion `enet_b0_8_va_mtl` (ONNX), téléchargé par le téléphone, exécuté par ONNX Runtime 1.22.**

| Modèle | Sorties | Précision publiée | Taille | Latence publiée | Licence | Verdict |
|---|---|---|---|---|---|---|
| **HSEmotion `enet_b0_8_va_mtl`** | 8 émotions + **valence + éveil** | AffectNet (validation) : 8 classes 61,9 %, **CCC valence 0,594, éveil 0,549** [T arXiv 2403.11590, famille MT-EmotiEffNet-B0 ; 61,93 % = la ligne `va_mtl` du README] | 16 Mo | 60 ± 32 ms / image, Snapdragon 888 CPU [V README EmotiEffLib] | Code Apache-2.0, README : « no limitation for both academic and commercial usage » ; pas de licence propre aux poids ; appris sur AffectNet (licence de recherche) | ✅ retenu, **pas dans l'APK** |
| HSEmotion `enet_b2_8` | 8 émotions | 63,0 % (8 classes) | 30 Mo | 191 ms | idem | ❌ pas de valence / éveil |
| HSEmotion-B0 LiteRT (`litert-community`) | 8 émotions | ≈ 61 % | 8 Mo | — | Apache-2.0 | ❌ pas de valence / éveil |
| EmoNet (Toisoul et al., Nat. Mach. Intell. 2021) | valence + éveil + 5/8 émotions | meilleure CCC sur AffectNet que B0 [H, chiffres à revérifier] | ≈ 50 Mo [H] | — | CC BY-NC-ND [H, à revérifier] : interdiction des œuvres dérivées (conversion) | ❌ licence |
| Blendshapes MediaPipe + a priori FACS (étape 1) | sourire, froncement… | aucune mesure de valence publiée | déjà embarqué | ≈ 40 ms | Apache-2.0 | ↩︎ repli si le modèle manque |

- **Licence et prudence** : les poids viennent d'un dépôt Apache-2.0 dont le README lève toute limite d'usage, mais
  ils ont été appris sur AffectNet, dont l'accord réserve les **images** à la recherche non commerciale. HealthTrack
  est gratuit et personnel ; par prudence, les poids ne sont **jamais redistribués** par nous (ni dans le dépôt, ni dans
  l'APK publié) : le téléphone les télécharge lui-même depuis la source officielle (`raw.githubusercontent.com`, dépôt
  actuel puis ancien), une fois, **SHA-256 vérifié** (`c43e056a…`), comme le fait la bibliothèque Python des auteurs.
  Aucune donnée de l'utilisateur dans la requête.
- **Moteur** : ONNX Runtime Android 1.22.0 (≈ 18 Mo arm64). Versions ≥ 1.27 écartées : leur AAR ajoute un
  `TelemetryInitializer` (client HTTP 1DS de Microsoft, infos de l'appareil) — interdit (rien ne sort du téléphone).
  Conversion en LiteRT écartée : elle produirait des poids dérivés qu'il faudrait héberger.
- **Consommation** : 3 images × ≈ 60–100 ms CPU de plus par lecture (≤ 0,3 s, ≤ 150 lectures / jour → ≤ 45 s de
  CPU / jour) ; à mesurer sur l'A56 : `timing.inferenceMsAvg` et `affect.loadMs` du diagnostic exporté. GPU / NNAPI :
  pas encore (NNAPI est déprécié depuis Android 15 ; XNNPACK à essayer si la latence déçoit).
- **Usage dans l'estimateur** (`mood/faceMood.js`) : la valence du modèle remplace l'a priori FACS quand la lecture en
  porte une ; on retire **la moitié** de la valence habituelle de la personne (28 jours) — hypothèse : un « air »
  constant tient pour moitié au visage, pour moitié à l'humeur qui dure ; erreur type 1,1 → 0,9 (contre 1,3 → 1,0 pour
  l'a priori), prudente parce que la CCC publiée compare des photos de personnes différentes, pas les jours d'une même
  personne (MoodCam / FacePsy : AUC 0,58–0,64 intra-personne). L'éveil est affiché (« plutôt calme / modéré / plutôt
  animé ») mais n'entre pas dans la note de bien-être. Les deux restent des entrées **Y** (signal émotionnel direct, D5).
- **Suite** : mesurer sur l'A56 (latence, chargement, taux d'échec) ; comparer valence du modèle et notes du soir
  quand il y aura des jours notés (la porte `gate.js` lit encore les indices blendshapes : y ajouter la valence) ;
  étape 3, fusion avec la voix.

### Révision du comparatif (run idées du 20/10/2026 08:30)

- HSEmotion publie aussi **`mbf_va_mtl.onnx`** (MobileFaceNet, 8,3 Mo, 112 px) et `mobilevit_va_mtl.onnx` (39 Mo).
  Sur des vidéos réelles sans réentraînement (Aff-Wild2), B0, MobileFaceNet, MobileViT et DDAMFN se valent
  (CCC valence ≈ 0,40–0,41) ; l'avance de DDAMFN sur AffectNet ne se transfère pas ; le lissage temporel apporte plus.
  Latence mesurée (x86, 1 fil) : 20 / 22 / 73 ms. **Décision** : garder B0, ajouter MobileFaceNet en duo (I126), leur
  désaccord alimentant la confiance ; MobileViT écarté.
- EmoNet : CC BY-NC-ND 4.0 **confirmé** sur le dépôt officiel → écarté.
- Voix : aucun modèle valence / éveil à la fois léger et sous licence permissive (I128) → l'étape 3 commence par la
  phrase du soir et la dictée. Détail et sources : `IDEES.md` (20/10 08:30).

### Duo livré (20/10/2026 10:30, I126)
- Chaque image valide passe dans `enet_b0_8_va_mtl` (224 px, normalisation ImageNet) **et** `mbf_va_mtl`
  (MobileFaceNet, 112 px, `(x − 0,5) / 0,5` — normalisation lue dans `emotiefflib/facial_analysis.py`, différente du
  B0). Même recadrage aligné sur les yeux. Vecteurs Python ↔ Java : `affect-vectors-mbf.json` (64 échantillons à
  1e-4 ; valence 0,350 / 0,289 sur les deux portraits, contre 0,327 / 0,279 pour le B0).
- Rafale : `valence` / `arousal` = médiane des moyennes du duo ; `affectGap` = médiane de |V_B0 − V_MBF| ;
  `affectModels` = 2. Si un seul modèle répond, il sert seul (pas d'écart).
- `faceMood` : erreur type du duo 1,0 (→ 0,85 avec la ligne de base) au lieu de 1,1 (→ 0,9) ; le désaccord ajoute
  2,5 × écart en quadrature à la demi-largeur (non divisé par le nombre de lectures : il tient aux modèles) ; il ne
  déplace jamais la note. Accord ≤ 0,15, désaccord > 0,3 (à recaler sur l'A56).
- Coût : +8 Mo téléchargés une fois ; +~20 ms / image mesurés sur x86 (A56 à mesurer via le diagnostic).

### Modèle maison (11/12/2026, HUMEUR-MAISON, consigne du propriétaire du 11/12)

« On va partir directement sur un modèle fait maison, je veux pas perdre la feature. » La lecture du visage reste
**éteinte partout** (P49, PI3) : rien n'est allumé par ce travail.

**Ce qui est livré (PR 1).**
- `app/src/services/mood/affectModel.js` + `affectModel.json` (2 Ko) : MLP **8 → 10 tanh → 2 tanh** (112 poids) qui
  lit les **8 indices déjà stockés** dans chaque rafale (`smile`, `duchenne`, `browDown`, `browInnerUp`,
  `mouthFrown`, `eyeOpen`, `jawOpen`, `asymmetry` ; FaceIndices.java / .swift) et rend valence et éveil dans [−1, 1].
  Pas besoin de toucher au natif : les 52 blendshapes ne sont pas stockés, seuls ces indices le sont.
- Branché dans `moodFaceBursts` (faceBursts.js) : à la lecture, toute rafale qui compte pour le bien-être porte la
  valence / l'éveil maison ; une rafale qui porte une trace de HSEmotion (`affectFrames`, que le natif écrit toujours
  avec sa valence, `affectGap`, `affectModels`) est relue par le modèle maison et ces traces sont retirées. Les
  entrées stockées ne changent pas (export inchangé). L'estimateur (faceMood.js), la porte (gate.js), l'historique
  et les tendances suivent sans autre changement ; la **calibration sur les notes du soir** (recalage de départ,
  modèle personnel Ridge) s'applique ensuite comme avant.
- Le duo B0 + MobileFaceNet n'existe plus côté estimateur (plus d'`affectGap`) : son code est retiré de faceMood.js.
  Marge d'erreur du modèle maison = **celle de l'a priori** (1,3 → 1,0) tant qu'il n'est pas mesuré sur de vrais
  visages. Textes : « Modèle valence / éveil fait maison, appris sans aucune photo… » ; nom technique (sideload
  seulement) « Halcya VA 1 ».
- Données et apprentissage : `app/scripts/mood/affectSynth.mjs` (générateur, sources dans l'en-tête),
  `affectTrain.mjs` (MLP + Adam en JS pur), `train-affect.mjs` (≈ 6 s sur CPU, graines fixes, reproductible).
- **PR 2 (après merge de celle-ci)** : retrait du téléchargement HSEmotion côté Java / Swift (≈ 18 Mo d'ONNX
  Runtime + 16 + 8 Mo de poids), des probabilités d'expression `ex…` (autre sortie de HSEmotion, encore lues par
  l'« Historique du bien-être » et le détail d'un jour ; plus aucune n'est produite tant que le chemin photo est
  éteint), des lignes de diagnostic « téléchargement du modèle » et de la mention dans `thirdPartyLicenses.js`.

**Données synthétiques (sans image).** Pour chaque rafale : un visage au repos tiré au hasard (52 blendshapes, calé
sur les deux portraits NASA du dépôt, écart entre personnes compris), un prototype d'expression EMFACS (joie 6+12,
tristesse 1+4+15, surprise 1+2+5+26, peur 1+2+4+5+7+20+26, colère 4+5+7+23, dégoût 9+15+16, mépris R12+R14 et
variantes ; plus « fatigue » AU43, « calme », « contentement », « enthousiasme », hypothèses hors EMFACS), intensité
0,25–1, mélange de deux prototypes dans 30 % des cas, gains AU → blendshapes [T26, ARKit] avec quelques fuites
(hypothèses), 3 images bruitées (σ 0,03), rejet bouche ouverte > 0,5 comme le natif, médiane. Étiquettes : angle du
mot de Russell 1980 × intensité, + bruit σ 0,08. Aucun jeu de données d'images d'émotions, aucune sortie HSEmotion.
Les angles de Russell sont **à revérifier sur l'article** (repris de mémoire de la littérature secondaire) ; dégoût
et mépris n'y figurent pas (placés par hypothèse près d'« annoyed » / « distressed »).

**Mesures (jeu synthétique tenu à part, 5 000 rafales, graine 202 ; « décalé » = bruit ×2, visages au repos ×1,5,
50 % de mélanges, graine 303).**

| Modèle | Valence MAE | Valence CCC | Éveil MAE | Éveil CCC | Décalé : valence CCC | Décalé : éveil CCC |
|---|---|---|---|---|---|---|
| **MLP maison** | **0,090** | **0,935** | **0,104** | **0,896** | **0,898** | **0,825** |
| Régression linéaire (mêmes indices) | 0,101 | 0,915 | 0,165 | 0,686 | 0,866 | 0,611 |
| A priori FACE_PRIOR (valence seule) | 0,249 | 0,770 | — | — | 0,735 | — |

Ces chiffres disent seulement que le petit réseau **apprend bien la chaîne du générateur** (l'éveil a besoin du non
linéaire : sourcils levés + yeux grands ouverts, paupières tombantes) ; ils ne disent **rien** de la précision sur de
vrais visages. Les comparer aux CCC de HSEmotion (0,59 / 0,55 sur AffectNet) n'aurait aucun sens.

**Cohérence sur les visages du dépôt.** `face-frontal.png` / `face-tilted.png` (portrait officiel NASA de Neil
Armstrong, 1969, **domaine public**, vérifié dans `app/android/app/src/test/resources/face/README.md`) : valence
−0,05 / −0,05, éveil +0,14 / +0,03 — un visage posé, lu « neutre », ce qu'il est (HSEmotion y lisait 0,33 / 0,28 de
valence, un « sourire en coin » ; simple point de comparaison, rien n'en est appris). Prototypes purs sur le visage
au repos moyen : joie 0,76 / 0,15 (cible 0,89 / 0,12), tristesse −0,66 / −0,37 (−0,75 / −0,39), peur −0,39 / 0,69,
colère −0,19 / 0,75, fatigue −0,02 / −0,64, neutre −0,03 / 0,03.

**Limites connues.**
1. Rien n'est mesuré sur de vrais visages. Les gains AU → blendshapes, les fuites et le visage au repos sont des
   hypothèses ; MediaPipe répond de façon non linéaire et inégale selon les visages.
2. **Huit indices seulement** : ce qui ne touche ni sourire, ni sourcils, ni coins de la bouche, ni paupières est
   invisible. « Dégoût (lèvre levée) » (AU10 + 17) est lu neutre (−0,03 / 0,03) ; la colère est sous-lue en valence
   (−0,19) ; l'éveil de la colère ne repose que sur le froncement. Garder plus de blendshapes (noseSneer,
   mouthUpperUp, eyeWide, browOuterUp, mouthPress) demanderait un changement natif Java / Swift : piste, avec un
   nouvel apprentissage (le générateur produit déjà les 52).
3. Expressions posées et prototypiques ; au déverrouillage, les visages sont surtout neutres, et l'humeur du jour
   tient peu à l'expression d'un instant. La ligne de base personnelle (moitié de la valence habituelle retirée) et
   la calibration sur les notes restent indispensables.
4. Le circomplexe place des **mots**, pas des visages : la chaîne « expression → mot → coordonnées » est une
   convention de la littérature, pas une mesure de ce que ressent la personne.
5. Le lacet, la lumière et la parole ne sont pas simulés au-delà du rejet bouche ouverte.

**Comment le vrai test se fera (notes des testeurs).** Dès que le chemin photo sera rallumé (P49 / PI3) :
- Par testeur, jours qui ont une note du soir et ≥ 1 lecture : `notesAgreement` (faceMood.js) donne déjà l'écart
  moyen note ↔ visage en validation « un jour de côté », en points sur 5 ; la porte `gate.js` donne z (lien visage ↔
  notes, robuste aux dérives). À relever chaque semaine dans le diagnostic exporté, **sans aucune valeur brute**.
- Critère : l'écart du modèle maison doit battre celui de la **note moyenne du testeur** (prédire chaque soir par
  la moyenne des autres soirs) et celui de l'a priori FACE_PRIOR recalculé sur les mêmes jours ; viser ≥ 10 % de
  mieux sur ≥ 3 testeurs × 30 jours notés avant de resserrer la marge (1,3 → 1,1 ?).
- Corrélation intra-personne (Spearman) entre valence maison moyenne du jour et note du soir, par testeur, avec
  blocs de ±7 jours (blockCv.js) ; la littérature intra-personne (MoodCam / FacePsy, AUC 0,58–0,64) dit d'attendre
  un lien faible.
- Si les notes le permettent un jour (consentement explicite des testeurs, scores seulement), réapprendre les poids
  sur les indices + notes : ce serait la 2e version, encore sans image.

**Pistes non faites.** Visages générés par un modèle d'images sous Apache-2.0 puis passés dans MediaPipe : pas
tenté ici (pas de GPU gratuit dans la session ; à chiffrer : quelques milliers d'images sur CPU, et vérifier que
le modèle d'images n'a pas lui-même été appris sur un jeu de visages à licence restreinte).

**PR 2 — retrait de HSEmotion (11/12/2026, après le merge de #1506).**
- Android : `FaceAffectModel.java` (téléchargement des poids, SHA-256), `OnnxModel.java`, `face/FaceAffect.java`, leurs
  tests et vecteurs, la dépendance `onnxruntime-android` (≈ 18 Mo d'APK) et ses règles R8 retirés ; `FacePipeline`
  ne fait plus que détection → blendshapes → indices → lumière ; `prepareAffect` et l'état du téléchargement
  disparaissent du plugin. Au démarrage, le plugin efface une fois les poids déjà téléchargés (jusqu'à 24 Mo, hors
  sauvegarde) et les compteurs du diagnostic de l'ancien modèle.
- iPhone : HSEmotion n'y a jamais tourné ; les réponses factices (`prepareAffect`, `affectModel: false`) sont retirées
  du Swift. Valence et éveil sont désormais les mêmes sur les deux, lus par le code partagé.
- App : plus de téléchargement demandé par la carte « Lecture du visage », ni de lignes « Modèle valence / éveil :
  prêt (HSEmotion…) » / « Second modèle (MobileFaceNet) » au diagnostic (export en **version 6**, sans `affect` ni
  `estimate.agreement`) ; l'étoile « Expressions du visage » de Tendances › Jour (8 expressions d'AffectNet) et leur
  habitude sont retirées ; les `ex…` d'anciennes lectures ne sont jamais lus. Page « Licences » : la détection du
  visage seule (plus de HSEmotion ni d'ONNX Runtime), la même sur Android et iPhone.
- `journal/protocoles/visage-va-vecteurs.py` (script des vecteurs HSEmotion) retiré ; l'historique reste dans ce
  journal et dans `protocoles/visage.md` §9.


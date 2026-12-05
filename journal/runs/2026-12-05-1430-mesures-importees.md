# 05/12 14:30 — La sauvegarde ne suppose plus une montre (POLISH-SIM-225)

**Type** : 🔀🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main au départ **3f0ea34**
(#1455), tous les workflows verts · **TestFlight** : **1497.1497** chez « Testeurs Halcya » (inchangé) ·
**Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
PR #1456 du run précédent (POLISH-SIM-223) ouverte, tous ses checks verts dont « Build iOS (simulateur) et
captures ». Priorité (b) : la finir. Puis l'étape de polish suivante : POLISH-SIM-225 (synthèse du 05/12 08:30).

## Ce qui a été fait
- **#1456 mergée** (squash, branche à jour sur main, message sans attribution) après lecture des captures : Android
  (`apres-termine.png` : une seule feuille, le repère de calories) et iPhone (`captures/pr-1456`,
  `iphone-16e-demo-clair-ma-journee.png`, Ma journée rendue sans feuille). Build & Release : **v1042**, APK 35,7 Mo.
- POLISH-SIM-225 : « mesures importées » est juste avec ou sans montre ; pas besoin de détecter la montre.
  `CsvExportCard.jsx` (« repas, digestion, bien-être et mesures importées ») et `Data.jsx` `describeBackupContent`
  (« 1 402 mesures importées » au lieu de « mesures (montre, balance…) »), cohérent avec la ligne de l'export
  (« 59 mesures importées et votre profil », POLISH-SAUVEGARDE-COMPTE).
- Tests `CsvExportCard.test.jsx` (le texte ne dit plus « montre ») et `Data.test.jsx` (aperçu « 1 repas · 2 mesures
  importées »), rouges avant le code.
- Nouveautés : `2026-12-05-1430-mesures-importees.json`.

## Vérifications
- `npm run test` vert (4 927 tests) ; `npm run build` vert ; lint des fichiers touchés sans erreur.
- `npm run visual -- --routes=/data --import` : [CSV](captures/2026-12-05-1430/sauvegarde-csv.png),
  [aperçu d'import](captures/2026-12-05-1430/sauvegarde-apercu-import.png), aucune erreur.
- iPhone : `iphone/upstream.json` suit HEAD, aucun correctif dans `iphone/patches/` ; la PR attend « iOS — build
  simulateur ».

## Apprentissages / décisions
- Un mot juste dans tous les cas vaut mieux qu'une détection : « importées » couvre téléphone, montre et balance.
- Laissé tel quel : « vos connexions (montre, Health Connect) » dans Supprimer, qui liste ce qui reste, pas ce qu'on a.

## Suite proposée
1. Build iPhone de la PR, lire la capture iPhone de Sauvegarde, merger.
2. POLISH-SIM-224 (« 19 repas en 14 jours » contre « 9 repas · 6 jours »).

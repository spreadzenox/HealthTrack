# Run 29/11 01:30 — PR #1341 finie et mergée (POLISH-PILOU-JOUR-DIFFICILE)

**Type** : 🔧 (fin de PR) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 027a7ba
(#1340) vert (Tests, émulateur A56, Build & Release, Play — AAB) · **TestFlight** : 1381.1381 chez « Testeurs Halcya »
(inchangé ; la build du soir part de main vers 02:45 UTC) · **Parité** : 70 % (33/47), inchangée

## État de départ
- #1341 (run de 00:30) prête, à jour sur origin/main, tous ses checks verts : Vitest, Build APK, émulateurs A56
  API 35 et 36, API 28, 32 et 34, build iOS sur simulateur et captures (24 min). Priorité (b) : la finir.
- #1334 (INFRA-XCODE27, journal, à l'orchestrateur) et #51 (`cursor/*`) pas touchées. Pas de nouvelle réponse du
  propriétaire.

## Fait
- Garde-fous refaits sur la branche : `npm ci`, tests ciblés `companion/bubbles` (9 fichiers, 57 verts), build OK ;
  la suite complète (4 808 tests), le lint et `npm run visual` avaient été passés par le run de 00:30 sur le même code.
- Captures relues : Android [Accueil jour difficile](captures/2026-11-29-0030/accueil-jour-difficile.png)
  (« Humeur de Pilou · Près de vous », « Pilou est près de vous · Encore 3 choses aujourd'hui », Pilou au calme) ;
  iPhone `captures/pr-1341` Accueil (scène de nuit à 23:51, « Tranquille », rendu propre, aucune erreur dans la
  console).
- Merge en squash de #1341 : part dans la build iPhone et TestFlight de cette nuit et dans l'Alpha suivante.

## Constat CI (heures de Mac)
- Le commit de ce compte rendu, journal seul, a relancé un build iOS complet sur la PR : le job « Code iOS changé
  depuis le dernier build ? » répond `changed=oui` pour tout événement autre que le cron. Chaque run « fin de PR »
  qui pousse son compte rendu sur la branche coûte donc un build Mac de plus (~25 min). Piste **CI-ECO-JOURNAL** au
  BACKLOG : sur une PR, sauter le build iOS quand seuls `journal/` (et les captures du journal) ont changé depuis le
  dernier build vert de la même PR. En attendant, un run « fin de PR » peut garder son compte rendu pour la PR suivante.

## Suite proposée
1. Soumission bêta de la build de cette nuit dès qu'Apple l'a traitée, puis expiration des anciennes.
2. Widget Android natif (`PilouWidgetRule.java`) : vérifier au prochain passage des personas qu'il ne dit pas
   « De bonne humeur » un jour difficile.
3. Premier run de lundi : archiver S48, heures de Mac de la semaine.

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; aujourd'hui ou lundi, le message E.

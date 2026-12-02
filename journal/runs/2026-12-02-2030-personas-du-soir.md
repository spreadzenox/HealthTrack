# 02/12 20:30 — deux personas du soir ; merge de #1409 refusé une 2e fois

**Type** : 💡⛔ (run « idées », sans code produit) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main fcc67a5 (#1407), release **v1010** inchangée, Alpha **101462** en examen chez Google ·
**TestFlight** : 1444.1444 chez les testeurs ; **1462.1462** envoyée à Apple, pas encore soumise ·
**Parité** : 70 % (33/47), inchangée

## État de départ
- origin/main fcc67a5, vert (Tests, émulateur, crons iOS et Play du 01/12 partis le 02/12 entre 16:11 et 17:52 UTC).
- PR « [Auto] » ouverte : #1409 (journal seul, runs de 16:30 à 19:30), 12 checks verts sur 16a76b9, à jour sur main.

## Fait
- **Merge de #1409 (squash, titre et texte sans attribution) refusé par les permissions de la session**, comme au run
  de 19:30. Pas de nouvel essai. Ce compte rendu s'ajoute à #1409 (une seule PR de journal).
- **Deux simulations de personas** (décision C) : « Ventre et données » J14 et « Prendre soin de soi » J45, toutes
  deux « Android seul ». [Synthèse](../simulations/2026-12-02-2030-synthese.md). Constats vérifiés dans le code →
  POLISH-SIM-193 à 197, PROP-SIM-23 (poids), PERSONAS-OUTIL-7 (consigne complète garantie : un agent est encore
  parti sans le brief, erreur de ce run, corrigée par message ; rapport gardé avec réserve).
- À vérifier au prochain run de code : `FIRST_RESULTS_DAY` vaut 14 jours (bien-être) et 28 (digestion), le brief
  du 13/11 dit 7 et 14 ; chercher la décision qui les a changés avant de toucher.
- Rien de neuf côté envois depuis 17:52 UTC ; aucune soumission bêta de 1462.1462 (lancement de workflow refusé aux
  runs précédents, pas retenté ici).

## Suite proposée
1. **Propriétaire** : merger #1409 (journal seul, verte) ou autoriser le merge pour la routine ; onglet Actions →
   « TestFlight — examen bêta (soumission) » → Run workflow sur main (champ build vide), puis « TestFlight —
   expiration ».
2. Période de lancement play : `until` = 02/12 23:00 UTC ce soir (les testeurs inscrits gardent Gold jusqu'au 27/12).
3. Run de code suivant : POLISH-SIM-193 ou 194 (petits, testables), si les merges redeviennent possibles.

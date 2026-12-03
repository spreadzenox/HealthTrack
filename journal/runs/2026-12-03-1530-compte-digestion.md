# 03/12 15:30 — un seul compte des jours notés de digestion

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **e00d60d** (#1416) ;
release **v1014** (APK 35 715 897 octets) ; Alpha **101462** en examen chez Google · **TestFlight** : 1444.1444 chez
les testeurs ; 1462.1462 en examen bêta depuis le 02/12 20:31 UTC (pas de nouveau relevé) · **Parité** : 70 % (33/47)

## Pourquoi
Priorité (b) : #1416 (journal du run de 14:30) attendait ses checks. Puis la suite du polish : POLISH-SIM-199
(« reproduire d'abord »).

## Ce qui a été fait
- #1416 mergée en squash (main e00d60d) : tous ses checks verts, à jour sur main.
- POLISH-SIM-199 reproduit sur les données de la persona (`personaEntries`, J14, montre, objectif ventre) : Objectifs
  (`notedDays` sur `dayStates`), la page Confort digestif (`daysHave` d'`analysisResults`) et la carte digestion
  (`gutNotesProgress`) disent tous 13 le matin et 14 après la note du jour. La persona a comparé la page d'avant sa note
  (capture 13 sur 14) à Objectifs d'après (score) : même cause que la barre qui « recule » (POLISH-SIM-198, PROP-SIM-22).
- Écart réel trouvé en cherchant : un jour avec **seulement des selles** notées comptait pour le modèle des pistes
  (ventre ou selles) mais pas pour l'estimation du jour (`stateSpace.js`, `observed.digestion` = ventre seul). Ce jour
  manquait donc à Objectifs, à Ma journée et aux points pleins de Tendances. Correctif d'une ligne : ventre **ou**
  selles, comme le modèle (qui observe déjà les selles, avec leur bruit plus grand).
- La barre des pistes repas → ventre (`gutNotesProgress`, 28 jours) reste en notes du ventre : ces pistes en ont besoin.
- Note de Nouveautés commune ; PARITE.md (code partagé, aucun correctif iPhone touché).

## Vérifications
- Test rouge d'abord (`objectivesOverview.test.js` : 13 contre 14), puis vert ; `npm run test` : 468 fichiers verts ;
  `npm run build` vert ; `npm run lint` sans erreur.
- `npm run visual -- --routes=/objectifs,/objectifs/digestion,/tendances --onboarding=gut` : aucune erreur JS ;
  Tendances › Semaine lue (deux courbes, points et losanges inchangés sur la démo, qui n'a pas de jour de selles seules).

## Suite proposée
1. Merger la PR de ce run une fois le build iPhone vert et une capture iPhone d'Objectifs ou de Tendances lue.
2. Ce soir : départ de TestFlight (21:20) et de l'Alpha (23:45), ajout de la build à « Testeurs Halcya », expiration
   des anciennes.
3. Polish suivant : POLISH-SIM-201 (« Envoyer à nouveau ») à joindre à une PR qui a déjà son build iPhone ; 198 avec
   PROP-SIM-22 (réponse attendue).

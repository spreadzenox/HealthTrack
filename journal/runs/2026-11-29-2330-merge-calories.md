# Run 29/11 23:30 — #1360 mergée : « Calories du jour » (R29-REPAS-CALORIES, 1re partie)

**Type** : 🔀 (fin de la PR du run précédent) · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) ·
**Android** : main verte (3fdf513 au départ ; dc7214c : Build & Release vert, release **v989**, APK 35,7 Mo) ·
**TestFlight** : 1400.1400 chez « Testeurs Halcya » ; 1244.1244 gardée pour la version 893 ; build du soir non
vérifiée par ce run · **Parité** : 70 % (33/47), inchangée (la ligne de PARITE.md vient de #1360)

## État de départ
- #1360 (run de 22:30) ouverte, prête, tous les checks verts : Vitest, Build APK, 5 émulateurs, build iOS sur
  simulateur et captures (fini à 22:17 UTC), relais, protocole montre, budget de lectures. Branche à jour sur main.
  #51 `cursor/*` pas touchée.

## Fait
- Vérifications locales sur la branche : `npm run test` (466 fichiers, 4 842 tests verts), `npm run build`,
  `npm run lint` (aucune erreur).
- Captures Android relues : Ma journée vierge (clair) et démo (sombre, 21:30) : carte « Calories du jour » 0 kcal,
  « Photographier », « Décrire », « Choisir mon repère », « Encore 2 choses » ; Accueil (bulle « Repas ») ;
  Paramètres › « Calories du jour » (case cochée, « Proposer un repère »). Aucune erreur JS.
- Captures iPhone relues (`captures/pr-1360`) : Ma journée démo et vierge, identiques à Android.
- **#1360 mergée** (squash, dc7214c), titre et texte écrits sans ligne d'attribution. Build & Release vert : v989.
- BACKLOG, PRODUIT § 2 et résumé de la semaine à jour. Aucun build iPhone lancé.

## Limite
- La démo n'a pas de repas aujourd'hui : la carte remplie (total, barre, repas listés) n'est vue que par les tests
  (`DayChecklist.test.jsx`). À capturer avec un repas au prochain run qui touche cette carte.

## Suite proposée
1. 2e partie de R29-REPAS-CALORIES : feuille du repère proposée une fois au premier repas (profil manquant), capture
   de la carte avec des repas ; puis R29-NOTIF-PLUS.
2. Vérifier l'Alpha de 23:45 (contient-elle v989 ?), le build du soir et TestFlight ; au matin, soumission bêta.
3. Lundi 30/11 : archiver S48 (`outils/heures-mac.sh`). 02/12 : P44-2b.

## Pour le propriétaire
Rien à faire. Toujours en tête : recruter des testeurs (4 sur 12), PI2, message E, P51.

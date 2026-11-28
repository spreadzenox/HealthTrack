# Run 28/11 14:30 — Objectifs : les galets du cairn aux couleurs de la SPEC (REFONTE-6e-2, POLISH-CAIRN-TEINTE)

**Type** : 🔧 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main 1dfa7f3 (#1331) vert
(Tests, Build & Release, Play — AAB ; émulateur A56 en cours au départ) · **TestFlight** : 1381.1381 chez « Testeurs
Halcya » (inchangé ; build du soir à 21:20) · **Parité** : 70 % (33/47), inchangée (code partagé seulement)

## État de départ
- #1331 mergée, main vert. Aucune PR de la routine ouverte (seule #51, `cursor/*`, pas touchée).
- Pas de nouvelle réponse du propriétaire.

## Fait
- **REFONTE-6e-2, capture de « À tester d'après vos analyses »** : avec `--gut-links=lactose`, le lien lactose reste
  « pas encore net » (−0,5 pt, fourchette qui touche 0) et la ligne n'apparaît pas. Ajout au banc visuel de
  `--gut-links=lactose-net` (gêne 95 % des jours de lait ou yaourt, 3 % sinon ; données synthétiques, outillage seul).
  Capture faite : famille Alimentation « Lactose · Lien fort », piste « Lactose », et la carte « Réintroduction
  guidée · À tester d'après vos analyses : le lactose » ; clair et sombre. Conforme.
- **POLISH-CAIRN-TEINTE (défaut vu à cette capture, test d'abord)** : le cairn des familles peignait les galets avec
  `--<teinte>-label`, la couleur du texte : en clair, le gros galet de l'Alimentation était une tache brun foncé
  (`#8a3a12`). La SPEC comprendre (accessoires) donne des galets vifs : pêche `#FF9C66`, bleu nuit `#5D78D6`, lilas
  `#9D8BF7`. Nouveaux tokens `--<teinte>-pebble` (ces trois, plus miel `#f2b84b` et gris `#a3aca8`), les mêmes en
  sombre ; `Cairn.jsx` les utilise, les galets sans lien gardent le rail pâle.
- Tests : 2 dans `tokens.test.js` (couleurs de la SPEC, distinctes de l'étiquette, ≥ 1,5:1 sur le fond, clair et
  sombre) et 1 dans `Ceremony7.test.jsx` (remplissage d'un galet net et d'un galet sans lien), vus rouges puis verts.

## Vérifications
- Suite complète : 4 791 tests verts ; build OK ; lint propre sur les fichiers touchés. Premier passage CI rouge : la note de Nouveautés, ajoutée après la suite locale, portait le type « correction » au lieu de « correctif » ; corrigé, test relancé.
- Captures relues : confort digestif (`--onboarding=gut --gut-links=lactose-net`) clair et sombre, bien-être
  (`--habits=history`, galet miel) clair.
- iPhone : code partagé seulement ; build iOS sur simulateur quand la PR passe en « prête ».

## Reste de REFONTE-6e-2
320 px et la version Play sans abonnement de la ligne ; retirer les tests FODMAP d'Agir quand Agir rejoint l'Accueil.

## Pour le propriétaire
Rien de nouveau : recruter des testeurs (4 sur 12), puis PI2, puis P51 ; le 29 ou le 30/11, le message E.

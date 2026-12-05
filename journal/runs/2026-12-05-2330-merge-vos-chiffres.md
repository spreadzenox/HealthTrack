# 05/12 23:30 — #1465 mergée (POLISH-SIM-226b)

**Type** : 🔀 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main au départ **5fc0dde**,
puis **e4b1d19** après le merge de #1465 (Build & Release vert, release **v1050**, APK 35 721 273 octets) · **TestFlight** : 1497.1497 chez « Testeurs Halcya » ; build iOS du soir
pas encore lancée à 23:30 · **Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
Priorité (b) : la PR #1465 du run de 22:30 attendait son build iPhone. Tous ses checks étaient verts (Tests,
émulateurs Android, « iOS — build simulateur » fini à 23:17), branche à jour sur origin/main, `js-errors.txt` vide.

## Ce qui a été fait
- Captures relues : Android, « Ce que Halcya a trouvé » titre bien « VOS CHIFFRES » au-dessus de « 6 386 pas par
  jour d'habitude, ces 14 derniers jours » ; iPhone, l'écran précédent de l'accueil (« Non, pas pour l'instant »,
  carte Santé) est intact (l'écran « trouvé » n'a pas de capture iPhone : il lui faut des mesures de Santé).
- #1465 mergée en squash (e4b1d19), titre et texte écrits à la main, sans ligne d'attribution.
- Le correctif part avec la version Alpha de 23:45.

## Vérifications
- Checks de la PR verts ; « Build & Release » de e4b1d19 vert : release v1050, APK 35 721 273 octets.

## Suite proposée
1. Vérifier la release de e4b1d19 et l'envoi Alpha du soir ; la build TestFlight du soir et sa soumission au groupe
   externe dès qu'Apple l'a traitée.
2. POLISH-SIM-227 (dépense annoncée par Sources, jamais montrée), 228, 229.
3. Réponses du propriétaire attendues : PROP-SIM-22, PROP-SIM-19.

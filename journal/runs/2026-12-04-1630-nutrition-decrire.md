# 04/12 16:30 — Nutrition vide : « Décrire un repas » à côté de la photo

**Type** : 🩹 · **Contrôle d'intégrité** : empreinte conforme (dd430fbd…) · **Android** : main **61885d7** (#1437) ;
release **v1028** (APK 35 718 061 octets) · **TestFlight** : **1473.1473** chez « Testeurs Halcya » (inchangé) ·
**Parité** : 70 % (33/47, inchangée : code partagé)

## Pourquoi
main vert, aucune PR de la routine ouverte. Les étapes restantes du backlog attendent une réponse (POLISH-SIM-186 →
PROP-SIM-20, POLISH-SIM-198 → PROP-SIM-22). Revue en captures d'une installation neuve, variante play, sur des écrans
pas encore revus aujourd'hui : /food, /repas/nouveau, /nutrition, /data, /settings, /plus, /premium, /bien-etre,
/reintroduction, /agir, /recommendations, /recommendations/ventre. Aucune erreur JS.

## Constat corrigé (R29-REPAS-TEXTE)
Données › Nutrition sans repas depuis 7 jours n'offrait que « Photographier un repas ». Le propriétaire avait relevé
le 29/11 que la description d'un repas était difficile à trouver ; Ma journée propose déjà « Photographier » et
« Décrire ». Nutrition ajoute la tuile « Décrire un repas » (pêche, icône crayon), qui mène à `/repas/nouveau` avec
`describeMeal` et l'onglet d'origine : le champ « Décrivez votre repas » s'ouvre directement, l'onglet Données reste
allumé.

- `app/src/pages/Nutrition.jsx` : `emptyTiles(tab)` au lieu de `EMPTY_TILES`.
- `app/src/pages/Nutrition.test.jsx` : la tuile existe, mène à `/repas/nouveau`, pêche (rouge avant le code).
- Nouveautés : `2026-12-04-1630-nutrition-decrire.json`.

Captures : `runs/captures/2026-12-04-1630/nutrition-vide-decrire.png` (clair ; sombre lu aussi) et
`nutrition-decrire-formulaire.png` (après le toucher).

Vu et laissé : la bulle « Repas » de l'Accueil ouvre l'appareil photo d'emblée (« Décrire le repas » si on le ferme
sans photo) ; la changer retire un geste à la photo, à décider par le propriétaire. Les délais d'Agir (« dans 14
jours ») et de « Votre confort digestif » (« 14 jours notés », « 28e ») relèvent de PROP-SIM-22.

## Vérifications
- `npm run test` : 469 fichiers, 4 910 tests verts. `npm run build` vert. ESLint sans erreur sur les fichiers touchés.
- `npm run visual -- --empty --play` (12 pages), puis `/nutrition` en clair, en sombre et avec `--click="Décrire un
  repas"` : aucune erreur JS.

## Suite proposée
1. Build iPhone de la PR (passée « prête »), lire la capture iPhone de Nutrition, merger au run suivant.
2. PROP-SIM-22 toujours en tête du résumé. Ce soir : TestFlight et Alpha du soir (relever l'heure de départ).

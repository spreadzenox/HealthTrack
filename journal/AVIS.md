# « Votre avis » — résumés anonymes

Tenu par la routine à partir du workflow « Votre avis — résumé » (`.github/workflows/feedback-digest.yml`, chaque jour
à 05:47 UTC). Le relais ne renvoie que des comptes (jour, variante, version, thèmes repérés par mots-clés) : aucun
texte d'avis, aucun nom, aucune adresse, aucune donnée de santé n'entre dans ce dépôt. Une ligne par bilan lu, la plus
récente en haut. Ce qu'un thème appelle (correction, question, réponse dans l'app) va dans `BACKLOG.md`.

Depuis le 05/11 17:35 (AVIS-PLAY-1), le même workflow publie aussi un bilan des **avis du Play Store** des 7 derniers
jours (étoiles, versions, thèmes, avis ≤ 3 étoiles sans réponse ; jamais le texte ni le nom). Répondre à un avis est le
geste du propriétaire (Play Console → Qualité → Avis). Aucun avis public avant la production.

| Bilan lu | Période | Avis | Thèmes | Suite donnée |
|---|---|---|---|---|
| 07/12 17:33 (cron) | 7 derniers jours | 6 « Votre avis » ; 0 Play Store | Compliment 5, sans thème 1 | Aucune : rien à corriger ; relevé repris par le run du 08/12 06:30 (bilans du 02 au 07/12 : 10, 8, 7, 5, 5, 6 avis, compliments majoritaires) |
| 06/12 14:41 (cron) | 7 derniers jours | 5 | Compliment 5 | Aucune |
| 05/12 14:42 (cron) | 7 derniers jours | 5 | Compliment 4, sans thème 1 | Aucune |
| 04/12 06:21 (cron) | 7 derniers jours | 7 | Compliment 5, sans thème 2 | Aucune |
| 03/12 05:36 (cron) | 7 derniers jours | 8 | Compliment 6, sans thème 2 | Aucune |
| 02/12 00:23 (cron) | 7 derniers jours | 10 | Compliment 8, sans thème 2 | Aucune |
| 05/11 17:58 (lancement à la main, Play Store) | 7 derniers jours | 0 | — | Aucune : lecture `reviews.list` acceptée par Google |
| 05/11 00:55 (lancement à la main) | 05/10 → 04/11 | 0 | — | Aucune : chaîne vérifiée de bout en bout |

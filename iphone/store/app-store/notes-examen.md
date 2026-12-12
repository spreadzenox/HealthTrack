# Notes pour l'examen d'Apple (App Review Information → Notes)

**Révision du 12/12/2026.** Après le rejet automatique 2.5.1 sur iOS 893 (1552.1552), ajout du paragraphe
Screen Time (Family Controls / DeviceActivity) et retrait de la mention de lecture faciale désactivée.
Le texte anglais après le trait est destiné à App Store Connect (4 000 caractères maximum).

---

Halcya is a personal gut-and-wellbeing journal for adults (18+). It is not a medical device. It shows trends and never gives a diagnosis.
Pilou, a companion drawn on the device, reflects the day's entries.

No account, no sign-in. The four tabs are Accueil, Ma journée, Objectifs, Données. The gear icon at the top right
opens « Réglages ». For charts, add notes in « Ma journée » or allow Apple Health in Réglages → « Sources ».

Data stays on the device (local database) except for:
- AI meal analysis: after one-time consent, tapping « Analyser les ingrédients » sends a resized photo without
  metadata or a description to our relay (Google Cloud, EU) for analysis on Vertex AI in the EU. We do not store
  the input. A random install ID counts analyses only. The app has no API key.
- Stool form estimate (« Ma journée » → « Ajouter » → « Selles », goal « Ma digestion »): after one-time consent,
  tapping « Selles : estimer la forme avec une photo » sends a photo via the same process. It is deleted immediately
  after analysis. It returns only a Bristol type (1-7), which the user can correct. Shape only, never colour, blood or health.
  Declared as "Health" in App Privacy.
- Feedback (Réglages → « Paramètres » → « Votre avis »): « Envoyer » sends text and app version, kept up to 90 days.
- Weather: Open-Meteo receives an approximate location (about 10 km) or a chosen city.

Apple Health (HealthKit): read-only. Halcya displays steps, distance, active energy, workouts, sleep, heart rate,
resting heart rate, HRV, blood oxygen, respiratory rate, body temperature, blood pressure, blood glucose, weight
and body fat alongside notes on the device. HealthKit data is never shared, sent to servers or used for advertising.

Screen Time (Family Controls / DeviceActivity): the single app binary (fr.jpesquet.sante, no extensions) includes
both entitlements: com.apple.developer.family-controls and com.apple.developer.family-controls.app-and-website-usage.
On iOS 26.4+ in the EU, Halcya calls AuthorizationCenter.shared.requestAuthorization(for: .individual) only when
the user follows this path: gear icon (top right, « Réglages ») → « Sources » → « Temps d’écran et sommeil » → « Activer ».
With permission, Halcya reads hourly usage locally via DeviceActivityData.activityData to correlate evening use
with sleep and wellbeing. It never blocks apps, applies ManagedSettings restrictions, manages other devices or
sends Screen Time data to a server.

Camera: meal photos and photos for the optional Bristol stool form estimate.

Bluetooth: optional local recording from Bluetooth Low Energy sensors (heart rate, blood pressure, scale,
thermometer, oximeter).

Notifications: optional local reminders (evening note, gut check, portion reminder during FODMAP reintroduction).

Backup copy: a folder in Documents (visible in Files) protects entries if the system clears the web database.
It is excluded from iCloud backup (isExcludedFromBackup, guideline 5.1.3(ii)). To switch iPhones, export and
import a file.

Purchases: gear icon (top right) → « Paramètres » → « Découvrir le premium ». « Restaurer un achat » is on the
same screen. Three auto-renewable subscriptions in one App Store group (« Halcya »): Silver yearly (29.99 EUR,
2-week free trial), Silver monthly (4.99 EUR) and Gold monthly (9.99 EUR). They include 10 or 20 daily AI meal
analyses, meal-to-gut insights, guided FODMAP reintroduction and a PDF report. Gold improves portion estimates.
Everything else is free. No Halcya account required.

Privacy policy: https://spreadzenox.github.io/HealthTrack/iphone/confidentialite/
Terms of use: https://spreadzenox.github.io/HealthTrack/iphone/conditions/
Support: https://spreadzenox.github.io/HealthTrack/iphone/assistance/

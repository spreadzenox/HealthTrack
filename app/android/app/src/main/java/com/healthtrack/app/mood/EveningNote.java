package com.healthtrack.app.mood;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;

/**
 * « Note du soir d'un geste » (journal/IDEES.md I113) : une notification à l'heure habituelle des notes de
 * bien-être, avec les 5 notes de l'échelle (1 à 5, 3 au milieu ; TESTEUR-2c) en boutons, sans ouvrir l'app. La note attend dans une boîte
 * native et entre dans l'historique à l'ouverture suivante (src/services/eveningNote.js), comme une note saisie.
 * C'est de l'auto-déclaration (Y, vérité terrain de la porte du visage) : jamais obligatoire, jamais deux fois
 * par jour, jamais si une note existe déjà. Règle pure : le natif lui passe l'état, elle rend null (on demande)
 * ou la raison de se taire, gardée dans le diagnostic.
 */
public final class EveningNote {

    /** 21 h quand aucune note du soir ne donne d'heure habituelle. */
    public static final int DEFAULT_MINUTE = 21 * 60;
    /** L'heure apprise reste dans la soirée. */
    public static final int EARLIEST_MINUTE = 18 * 60;
    public static final int LATEST_MINUTE = 23 * 60;
    /** Une alarme retardée (Doze) de plus de 2 h ne demande plus rien ce soir-là. */
    public static final int LATE_AFTER_MIN = 120;

    /** Note affichée (1 à 5) ; l'app la convertit dans son échelle interne (mood/wellbeingScale.js). */
    public static final int MIN_SCORE = 1;
    public static final int MAX_SCORE = 5;
    /** Légende de la notification repliée : la même échelle que ses boutons (DEM-IOS-17). */
    public static final String SCALE_LEGEND = MIN_SCORE + " = très bas, " + MAX_SCORE + " = très bien";
    /** v2 : « choice » 1 à 5 (v1 gardait « score » 0 à 5, toujours lu par l'app). */
    public static final int RECORD_VERSION = 2;

    public static final String QUIET_DISABLED = "disabled";
    public static final String QUIET_NOTED = "noted_today";
    public static final String QUIET_ASKED = "asked_today";
    public static final String QUIET_LATE = "late";

    /**
     * Rappel de midi (R29-NOTIF-PLUS 2) : à 13:30, seulement les jours où la note du soir est allumée et si rien n'est
     * noté ce jour-là (repas ou bien-être). Au plus deux rappels par jour avec celui du soir ; jamais un reproche.
     */
    public static final int MIDDAY_MINUTE = 13 * 60 + 30;
    public static final String QUIET_MIDDAY_OFF = "midday_off";

    private EveningNote() {}

    /** Minute du jour ramenée dans la soirée ; valeur absurde → 21 h. */
    public static int clampMinute(int minuteOfDay) {
        if (minuteOfDay < 0 || minuteOfDay >= 24 * 60) return DEFAULT_MINUTE;
        return Math.max(EARLIEST_MINUTE, Math.min(LATEST_MINUTE, minuteOfDay));
    }

    /**
     * @param enabled     l'utilisateur a demandé la note du soir
     * @param noteDay     jour (AAAA-MM-JJ, heure locale) de la dernière note connue, saisie ou par notification
     * @param askedDay    jour de la dernière notification postée
     * @param today       jour local de maintenant
     * @param nowMinute   minute du jour de maintenant
     * @param minuteOfDay heure prévue (minute du jour)
     */
    public static String decide(boolean enabled, String noteDay, String askedDay, String today, int nowMinute,
                                int minuteOfDay) {
        if (!enabled) return QUIET_DISABLED;
        if (today.equals(noteDay)) return QUIET_NOTED;
        if (today.equals(askedDay)) return QUIET_ASKED;
        if (nowMinute - clampMinute(minuteOfDay) > LATE_AFTER_MIN) return QUIET_LATE;
        return null;
    }

    /**
     * Rappel de midi : null (on rappelle) ou la raison de se taire.
     *
     * @param enabled        la note du soir est allumée
     * @param midday         le rappel de midi n'a pas été coupé
     * @param entryDay       jour de la dernière saisie connue (repas ou bien-être)
     * @param middayAskedDay jour du dernier rappel de midi posté
     */
    public static String decideMidday(boolean enabled, boolean midday, String entryDay, String middayAskedDay,
                                      String today, int nowMinute) {
        if (!enabled) return QUIET_DISABLED;
        if (!midday) return QUIET_MIDDAY_OFF;
        if (today.equals(entryDay)) return QUIET_NOTED;
        if (today.equals(middayAskedDay)) return QUIET_ASKED;
        if (nowMinute - MIDDAY_MINUTE > LATE_AFTER_MIN) return QUIET_LATE;
        return null;
    }

    /** Prochain rappel de midi (ms), 13:30 heure locale. */
    public static long nextMiddayAt(long nowMs, ZoneId zone) {
        return nextAtMinute(nowMs, zone, MIDDAY_MINUTE);
    }

    /** Prochaine échéance (ms) : aujourd'hui à l'heure prévue si elle est encore à venir, sinon demain. */
    public static long nextAt(long nowMs, ZoneId zone, int minuteOfDay) {
        return nextAtMinute(nowMs, zone, clampMinute(minuteOfDay));
    }

    private static long nextAtMinute(long nowMs, ZoneId zone, int m) {
        ZonedDateTime now = Instant.ofEpochMilli(nowMs).atZone(zone);
        LocalTime time = LocalTime.of(m / 60, m % 60);
        // heure locale (pas « minuit + n heures ») : 21 h reste 21 h le jour du changement d'heure
        ZonedDateTime at = now.toLocalDate().atTime(time).atZone(zone);
        if (!at.isAfter(now.plusSeconds(30))) at = now.toLocalDate().plusDays(1).atTime(time).atZone(zone);
        return at.toInstant().toEpochMilli();
    }

    /** Jour local AAAA-MM-JJ (même forme que localDateKey côté JS). */
    public static String dayKey(long ms, ZoneId zone) {
        LocalDate d = Instant.ofEpochMilli(ms).atZone(zone).toLocalDate();
        return d.toString();
    }

    public static int minuteOfDay(long ms, ZoneId zone) {
        ZonedDateTime t = Instant.ofEpochMilli(ms).atZone(zone);
        return t.getHour() * 60 + t.getMinute();
    }

    public static boolean validScore(int score) {
        return score >= MIN_SCORE && score <= MAX_SCORE;
    }

    /** Ce que la boîte garde d'une note : la note et l'heure du geste, rien d'autre. */
    public static String record(int score, long atMs) {
        if (!validScore(score)) throw new IllegalArgumentException("note hors échelle : " + score);
        return "{\"v\":" + RECORD_VERSION + ",\"choice\":" + score + ",\"at\":" + atMs + "}";
    }
}

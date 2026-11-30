package com.healthtrack.app.mood;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import java.time.ZoneId;
import java.time.ZonedDateTime;

import org.junit.Test;

/** Quand HealthTrack demande la note du soir, quand il se tait, et ce qu'il garde du geste. */
public class EveningNoteTest {

    private static final ZoneId PARIS = ZoneId.of("Europe/Paris");
    private static final String TODAY = "2026-10-19";
    private static final int AT_21 = 21 * 60;

    private static long paris(int y, int mo, int d, int h, int mi) {
        return ZonedDateTime.of(y, mo, d, h, mi, 0, 0, PARIS).toInstant().toEpochMilli();
    }

    @Test
    public void soireeSansNote_onDemande() {
        assertNull(EveningNote.decide(true, "2026-10-18", "2026-10-18", TODAY, AT_21, AT_21));
        assertNull(EveningNote.decide(true, null, null, TODAY, AT_21 + 15, AT_21));
    }

    @Test
    public void jamaisSiDesactiveeOuDejaNoteeOuDejaDemandee() {
        assertEquals(EveningNote.QUIET_DISABLED, EveningNote.decide(false, null, null, TODAY, AT_21, AT_21));
        assertEquals(EveningNote.QUIET_NOTED, EveningNote.decide(true, TODAY, null, TODAY, AT_21, AT_21));
        assertEquals(EveningNote.QUIET_ASKED, EveningNote.decide(true, null, TODAY, TODAY, AT_21, AT_21));
    }

    @Test
    public void alarmeTresRetardee_rienCeSoir() {
        assertEquals(EveningNote.QUIET_LATE, EveningNote.decide(true, null, null, TODAY, AT_21 + 121, AT_21));
        assertNull(EveningNote.decide(true, null, null, TODAY, AT_21 + 120, AT_21));
    }

    @Test
    public void heureRameneeDansLaSoiree() {
        assertEquals(18 * 60, EveningNote.clampMinute(8 * 60));
        assertEquals(23 * 60, EveningNote.clampMinute(23 * 60 + 50));
        assertEquals(21 * 60 + 10, EveningNote.clampMinute(21 * 60 + 10));
        assertEquals(EveningNote.DEFAULT_MINUTE, EveningNote.clampMinute(-1));
        assertEquals(EveningNote.DEFAULT_MINUTE, EveningNote.clampMinute(24 * 60));
    }

    @Test
    public void prochaineEcheance_ceSoirOuDemain() {
        assertEquals(paris(2026, 10, 19, 21, 0), EveningNote.nextAt(paris(2026, 10, 19, 6, 30), PARIS, AT_21));
        assertEquals(paris(2026, 10, 20, 21, 0), EveningNote.nextAt(paris(2026, 10, 19, 21, 0), PARIS, AT_21));
        assertEquals(paris(2026, 10, 20, 21, 0), EveningNote.nextAt(paris(2026, 10, 19, 22, 0), PARIS, AT_21));
    }

    @Test
    public void changementDHeure_resteA21hLocale() {
        // nuit du 24 au 25 octobre 2026 : passage à l'heure d'hiver
        assertEquals(paris(2026, 10, 25, 21, 0), EveningNote.nextAt(paris(2026, 10, 24, 22, 0), PARIS, AT_21));
    }

    @Test
    public void jourEtMinuteLocaux() {
        long t = paris(2026, 10, 19, 0, 30); // 22:30 UTC la veille
        assertEquals(TODAY, EveningNote.dayKey(t, PARIS));
        assertEquals(30, EveningNote.minuteOfDay(t, PARIS));
    }

    @Test
    public void laBoiteNeGardeQueLaNoteEtLHeure() {
        assertEquals("{\"v\":2,\"choice\":4,\"at\":1760900000000}", EveningNote.record(4, 1_760_900_000_000L));
        assertFalse(EveningNote.validScore(0));
        assertTrue(EveningNote.validScore(1));
        assertTrue(EveningNote.validScore(5));
        assertFalse(EveningNote.validScore(6));
        assertFalse(EveningNote.validScore(-1));
    }

    @Test(expected = IllegalArgumentException.class)
    public void noteHorsEchelle_refusee() {
        EveningNote.record(7, 0);
    }

    /** DEM-IOS-17 : la notification repliée dit la même échelle que ses boutons (1 à 5), pas « 0 = très bas ». */
    @Test
    public void legendeDeLEchelle_commeLesBoutons() {
        assertEquals("1 = très bas, 5 = très bien", EveningNote.SCALE_LEGEND);
        assertTrue(EveningNote.SCALE_LEGEND.startsWith(EveningNote.MIN_SCORE + " = "));
        assertTrue(EveningNote.SCALE_LEGEND.contains(EveningNote.MAX_SCORE + " = très bien"));
    }

    private static final int AT_1330 = 13 * 60 + 30;

    @Test
    public void midi_rienNote_onRappelle() {
        assertNull(EveningNote.decideMidday(true, true, "2026-10-18", "2026-10-18", TODAY, AT_1330));
        assertNull(EveningNote.decideMidday(true, true, null, null, TODAY, AT_1330 + 120));
    }

    @Test
    public void midi_seulementAvecLaNoteDuSoirEtJamaisSiDejaNote() {
        assertEquals(EveningNote.QUIET_DISABLED, EveningNote.decideMidday(false, true, null, null, TODAY, AT_1330));
        assertEquals(EveningNote.QUIET_MIDDAY_OFF, EveningNote.decideMidday(true, false, null, null, TODAY, AT_1330));
        assertEquals(EveningNote.QUIET_NOTED, EveningNote.decideMidday(true, true, TODAY, null, TODAY, AT_1330));
        assertEquals(EveningNote.QUIET_ASKED, EveningNote.decideMidday(true, true, null, TODAY, TODAY, AT_1330));
        assertEquals(EveningNote.QUIET_LATE, EveningNote.decideMidday(true, true, null, null, TODAY, AT_1330 + 121));
    }

    @Test
    public void midi_prochaineEcheance_a13h30Locale() {
        assertEquals(paris(2026, 10, 19, 13, 30), EveningNote.nextMiddayAt(paris(2026, 10, 19, 8, 0), PARIS));
        assertEquals(paris(2026, 10, 20, 13, 30), EveningNote.nextMiddayAt(paris(2026, 10, 19, 13, 30), PARIS));
        // pas ramenée dans la soirée comme l'heure de la note du soir
        assertEquals(paris(2026, 10, 25, 13, 30), EveningNote.nextMiddayAt(paris(2026, 10, 24, 20, 0), PARIS));
    }

    @Test
    public void absence_a3_7_14JoursA19hLocale() {
        long opened = paris(2026, 10, 20, 22, 40);
        long[] plan = EveningNote.absencePlan(opened, PARIS);
        assertEquals(paris(2026, 10, 23, 19, 0), plan[0]);
        assertEquals(paris(2026, 10, 27, 19, 0), plan[1]); // après le changement d'heure du 25/10 : toujours 19:00
        assertEquals(paris(2026, 11, 3, 19, 0), plan[2]);
        assertEquals(3, plan.length);
    }

    @Test
    public void absence_prochaineEcheancePuisPlusRien() {
        long opened = paris(2026, 10, 20, 9, 0);
        assertEquals(paris(2026, 10, 23, 19, 0), EveningNote.nextAbsenceAt(opened, paris(2026, 10, 20, 9, 0), PARIS));
        assertEquals(paris(2026, 10, 27, 19, 0), EveningNote.nextAbsenceAt(opened, paris(2026, 10, 23, 19, 0), PARIS));
        assertEquals(paris(2026, 11, 3, 19, 0), EveningNote.nextAbsenceAt(opened, paris(2026, 10, 28, 8, 0), PARIS));
        assertEquals(0, EveningNote.nextAbsenceAt(opened, paris(2026, 11, 3, 19, 0), PARIS));
        assertEquals(0, EveningNote.nextAbsenceAt(0, paris(2026, 11, 3, 19, 0), PARIS));
    }

    @Test
    public void absence_leJourPrevuSeulementEtNoteDuSoirEteinte() {
        long opened = paris(2026, 10, 20, 9, 0);
        assertNull(EveningNote.decideAbsence(false, true, opened, paris(2026, 10, 23, 19, 2), PARIS));
        assertNull(EveningNote.decideAbsence(false, true, opened, paris(2026, 11, 3, 21, 0), PARIS));
        assertEquals(EveningNote.QUIET_EVENING_ON,
                EveningNote.decideAbsence(true, true, opened, paris(2026, 10, 23, 19, 0), PARIS));
        assertEquals(EveningNote.QUIET_ABSENCE_OFF,
                EveningNote.decideAbsence(false, false, opened, paris(2026, 10, 23, 19, 0), PARIS));
        assertEquals(EveningNote.QUIET_NOT_DUE,
                EveningNote.decideAbsence(false, true, opened, paris(2026, 10, 24, 19, 0), PARIS));
        assertEquals(EveningNote.QUIET_NOT_DUE,
                EveningNote.decideAbsence(false, true, 0, paris(2026, 10, 23, 19, 0), PARIS));
        assertEquals(EveningNote.QUIET_LATE,
                EveningNote.decideAbsence(false, true, opened, paris(2026, 10, 23, 21, 1), PARIS));
    }

    @Test
    public void absence_titreAvecLeNomDuCompagnon() {
        assertEquals("Pilou garde votre place.", EveningNote.absenceTitle(null));
        assertEquals("Pilou garde votre place.", EveningNote.absenceTitle("   "));
        assertEquals("Noisette garde votre place.", EveningNote.absenceTitle(" Noisette "));
        assertEquals(EveningNote.NAME_MAX + " garde votre place.".length(),
                EveningNote.absenceTitle("x".repeat(40)).length());
    }
}

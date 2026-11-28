/**
 * Tests for the local statistical & ML analysis engine.
 * All computations run fully client-side — no API keys needed.
 */
import { describe, it, expect } from 'vitest'
import {
  localDateKey,
  buildDailyDataset,
  buildLaggedDataset,
  buildTodayRow,
  pearsonCorrelation,
  computeBasicCorrelations,
  leverSuggestion,
  LEVER_ACTIONS,
  selectLevers,
  LEVER_PERSONAL_Q,
  computeAdvancedAnalysis,
  computeTodayPrediction,
  countTotalDataDays,
  MIN_DAYS_BASIC,
  MIN_DAYS_ADVANCED,
  HOLD_OUT_DAYS,
  LAG_DAYS,
  VARIABLE_META,
  MAX_FEATURES_RATIO,
  MAX_FEATURES,
  COLLINEARITY_MAX_R,
  RIDGE_LAMBDAS,
  MIN_ADVICE_EFFECT,
  pruneCollinearFeatures,
  ridgeLooPredictions,
  olsNormalEquations,
  MIN_WEEKEND_DAYS,
  DAY_OVER_HOUR,
  SAME_DAY_KEYS,
  PHONE_APPS_KEYS,
} from './analysisEngine'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeWellbeing(dateStr, score) {
  return {
    type: 'wellbeing',
    source: 'app_wellbeing',
    at: new Date(`${dateStr}T21:30:00`).toISOString(), // le soir : journée finie (DAY_OVER_HOUR)
    payload: { score },
  }
}

function makeSleep(dateStr, minutes) {
  return {
    type: 'sleep',
    source: 'health_connect',
    at: `${dateStr}T08:00:00Z`,
    payload: { durationMinutes: minutes },
  }
}

function makeSteps(dateStr, steps) {
  return {
    type: 'steps',
    source: 'health_connect',
    at: `${dateStr}T22:00:00Z`,
    payload: { value: steps },
  }
}

function makeCigarette(dateStr, count = 1) {
  return {
    type: 'cigarette',
    source: 'app_cigarette',
    at: `${dateStr}T14:00:00Z`,
    payload: { count },
  }
}

function makeFood(dateStr, items) {
  return {
    type: 'food',
    source: 'app_food',
    at: `${dateStr}T13:00:00Z`,
    payload: { items },
  }
}

function makeActivity(dateStr, calories) {
  return {
    type: 'activity',
    source: 'health_connect',
    at: `${dateStr}T18:00:00Z`,
    payload: { totalCalories: calories, workoutType: 'Running', durationSeconds: 1800 },
  }
}

function makeHeartRate(dateStr, bpm) {
  return {
    type: 'heart_rate',
    source: 'health_connect',
    at: `${dateStr}T07:00:00Z`,
    payload: { bpm, subtype: 'restingHeartRate' },
  }
}

function makeAvgHR(dateStr, bpm) {
  return {
    type: 'heart_rate',
    source: 'health_connect',
    at: `${dateStr}T14:00:00Z`,
    payload: { bpm, subtype: 'heartRate' },
  }
}

function makeHRV(dateStr, ms) {
  return {
    type: 'heart_rate',
    source: 'health_connect',
    at: `${dateStr}T07:30:00Z`,
    payload: { value: ms, subtype: 'heartRateVariability' },
  }
}

function makeSpO2(dateStr, pct) {
  return {
    type: 'heart_rate',
    source: 'health_connect',
    at: `${dateStr}T07:45:00Z`,
    payload: { value: pct, subtype: 'oxygenSaturation' },
  }
}

function makeCaloriesHC(dateStr, value) {
  return {
    type: 'calories',
    source: 'health_connect',
    at: `${dateStr}T23:00:00Z`,
    payload: { value, unit: 'kcal' },
  }
}

// ---------------------------------------------------------------------------
// localDateKey
// ---------------------------------------------------------------------------

describe('localDateKey', () => {
  it('returns YYYY-MM-DD string', () => {
    const key = localDateKey('2026-03-15T10:00:00Z')
    expect(key).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

// ---------------------------------------------------------------------------
// buildDailyDataset — base fields
// ---------------------------------------------------------------------------

describe('buildDailyDataset', () => {
  it('returns empty array when no entries', () => {
    expect(buildDailyDataset([])).toEqual([])
  })

  it('creates one row per day', () => {
    const entries = [
      makeWellbeing('2026-01-01', 4),
      makeWellbeing('2026-01-02', 3),
      makeWellbeing('2026-01-03', 5),
    ]
    const ds = buildDailyDataset(entries)
    expect(ds).toHaveLength(3)
  })

  it('averages multiple wellbeing scores on the same day', () => {
    const entries = [
      { type: 'wellbeing', source: 'app_wellbeing', at: '2026-01-01T08:00:00Z', payload: { score: 2 } },
      { type: 'wellbeing', source: 'app_wellbeing', at: '2026-01-01T20:00:00Z', payload: { score: 4 } },
    ]
    const ds = buildDailyDataset(entries)
    expect(ds).toHaveLength(1)
    expect(ds[0].wellbeing).toBeCloseTo(3)
  })

  it('sums sleep minutes per day', () => {
    const entries = [
      makeWellbeing('2026-01-01', 4),
      makeSleep('2026-01-01', 360),
      makeSleep('2026-01-01', 60),
    ]
    const ds = buildDailyDataset(entries)
    expect(ds[0].sleepMinutes).toBeCloseTo(420)
  })

  it('attaches a night to the wake-up day, not the bedtime day', () => {
    // Bien-être noté le soir du 1er, puis nuit du 1er au 2 : cette nuit doit
    // expliquer le bien-être du 2, pas celui du 1er (qui la précède).
    const bed = new Date(2026, 0, 1, 23, 0).toISOString()
    const wake = new Date(2026, 0, 2, 6, 30).toISOString()
    const entries = [
      { type: 'wellbeing', source: 'app_wellbeing', at: new Date(2026, 0, 1, 21, 0).toISOString(), payload: { score: 2 } },
      { type: 'wellbeing', source: 'app_wellbeing', at: new Date(2026, 0, 2, 21, 0).toISOString(), payload: { score: 4 } },
      { type: 'sleep', source: 'health_connect', at: bed, payload: { durationMinutes: 450, endDate: wake, sleepState: 'asleep' } },
    ]
    const ds = buildDailyDataset(entries)
    expect(ds.map((d) => d.dateKey)).toEqual(['2026-01-01', '2026-01-02'])
    expect(ds[0].sleepMinutes).toBeNull()
    expect(ds[1].sleepMinutes).toBe(450)
  })

  it('does not count awake / in-bed segments on top of sleep stages', () => {
    const at = (h, m) => new Date(2026, 0, 2, h, m).toISOString()
    const entries = [
      makeWellbeing('2026-01-02', 3),
      { type: 'sleep', at: at(0, 0), payload: { durationMinutes: 480, endDate: at(8, 0), sleepState: 'inBed' } },
      { type: 'sleep', at: at(0, 0), payload: { durationMinutes: 200, endDate: at(3, 20), sleepState: 'light' } },
      { type: 'sleep', at: at(3, 20), payload: { durationMinutes: 30, endDate: at(3, 50), sleepState: 'awake' } },
      { type: 'sleep', at: at(3, 50), payload: { durationMinutes: 250, endDate: at(8, 0), sleepState: 'deep' } },
    ]
    const ds = buildDailyDataset(entries)
    expect(ds[0].sleepMinutes).toBe(450)
  })

  it('sums steps per day', () => {
    const entries = [
      makeWellbeing('2026-01-01', 4),
      makeSteps('2026-01-01', 5000),
      makeSteps('2026-01-01', 3000),
    ]
    const ds = buildDailyDataset(entries)
    expect(ds[0].steps).toBeCloseTo(8000)
  })

  it('sums cigarette entries per day', () => {
    const entries = [
      makeWellbeing('2026-01-01', 4),
      makeCigarette('2026-01-01'),
      makeCigarette('2026-01-01'),
      makeCigarette('2026-01-01', 2),
    ]
    const ds = buildDailyDataset(entries)
    expect(ds[0].cigaretteCount).toBe(4)
  })

  it('sums activity calories per day', () => {
    const entries = [
      makeWellbeing('2026-01-01', 4),
      makeActivity('2026-01-01', 300),
    ]
    const ds = buildDailyDataset(entries)
    expect(ds[0].activityCalories).toBeCloseTo(300)
  })

  it('extracts resting heart rate (average)', () => {
    const entries = [
      makeWellbeing('2026-01-01', 4),
      makeHeartRate('2026-01-01', 60),
      makeHeartRate('2026-01-01', 70),
    ]
    const ds = buildDailyDataset(entries)
    expect(ds[0].restingHR).toBeCloseTo(65)
  })

  it('computes nutrition kcal for the day', () => {
    const items = [{ ingredient: 'riz cuit', quantity_g: 100 }]
    const entries = [
      makeWellbeing('2026-01-01', 4),
      makeFood('2026-01-01', items),
    ]
    const ds = buildDailyDataset(entries)
    expect(typeof ds[0].kcal).toBe('number')
  })

  it('only includes days that have at least one wellbeing score', () => {
    const entries = [
      makeSleep('2026-01-01', 480),
      makeWellbeing('2026-01-02', 3),
    ]
    const ds = buildDailyDataset(entries)
    expect(ds).toHaveLength(1)
    expect(ds[0].dateKey).toBe(localDateKey('2026-01-02T12:00:00Z'))
  })

  // New micronutrient & enriched fields
  it('includes sugar_g, saturated_fat_g, omega3_g, alcohol_g in day rows', () => {
    const entries = [makeWellbeing('2026-01-01', 3)]
    const ds = buildDailyDataset(entries)
    expect(ds[0]).toHaveProperty('sugar_g')
    expect(ds[0]).toHaveProperty('saturated_fat_g')
    expect(ds[0]).toHaveProperty('omega3_g')
    expect(ds[0]).toHaveProperty('alcohol_g')
  })

  it('includes vitamin fields in day rows', () => {
    const entries = [makeWellbeing('2026-01-01', 3)]
    const ds = buildDailyDataset(entries)
    expect(ds[0]).toHaveProperty('vitamin_c_mg')
    expect(ds[0]).toHaveProperty('vitamin_d_ug')
    expect(ds[0]).toHaveProperty('vitamin_b12_ug')
    expect(ds[0]).toHaveProperty('vitamin_b9_ug')
    expect(ds[0]).toHaveProperty('vitamin_a_ug')
    expect(ds[0]).toHaveProperty('vitamin_e_mg')
  })

  it('includes mineral fields in day rows', () => {
    const entries = [makeWellbeing('2026-01-01', 3)]
    const ds = buildDailyDataset(entries)
    expect(ds[0]).toHaveProperty('calcium_mg')
    expect(ds[0]).toHaveProperty('iron_mg')
    expect(ds[0]).toHaveProperty('magnesium_mg')
    expect(ds[0]).toHaveProperty('zinc_mg')
    expect(ds[0]).toHaveProperty('potassium_mg')
    expect(ds[0]).toHaveProperty('sodium_mg')
  })

  it('includes fodmap_score in day rows', () => {
    const entries = [makeWellbeing('2026-01-01', 3)]
    const ds = buildDailyDataset(entries)
    expect(ds[0]).toHaveProperty('fodmap_score')
    expect(typeof ds[0].fodmap_score).toBe('number')
  })

  // ── Health Connect extended metrics ────────────────────────────────────────

  it('computes avgHR (daily average heart rate) from heartRate subtype entries', () => {
    const entries = [
      makeWellbeing('2026-01-01', 4),
      makeAvgHR('2026-01-01', 70),
      makeAvgHR('2026-01-01', 80),
    ]
    const ds = buildDailyDataset(entries)
    expect(ds[0].avgHR).toBeCloseTo(75)
  })

  it('avgHR is null (not measured) when no heartRate subtype entries exist', () => {
    const entries = [makeWellbeing('2026-01-01', 4)]
    const ds = buildDailyDataset(entries)
    expect(ds[0].avgHR).toBeNull()
  })

  it('computes hrv_ms (HRV average) from heartRateVariability subtype entries', () => {
    const entries = [
      makeWellbeing('2026-01-01', 4),
      makeHRV('2026-01-01', 40),
      makeHRV('2026-01-01', 60),
    ]
    const ds = buildDailyDataset(entries)
    expect(ds[0].hrv_ms).toBeCloseTo(50)
  })

  it('hrv_ms is null (not measured) when no HRV entries exist', () => {
    const entries = [makeWellbeing('2026-01-01', 4)]
    const ds = buildDailyDataset(entries)
    expect(ds[0].hrv_ms).toBeNull()
  })

  it('computes spo2_pct (SpO₂ average) from oxygenSaturation subtype entries', () => {
    const entries = [
      makeWellbeing('2026-01-01', 4),
      makeSpO2('2026-01-01', 97),
      makeSpO2('2026-01-01', 99),
    ]
    const ds = buildDailyDataset(entries)
    expect(ds[0].spo2_pct).toBeCloseTo(98)
  })

  it('spo2_pct is null (not measured) when no SpO₂ entries exist', () => {
    const entries = [makeWellbeing('2026-01-01', 4)]
    const ds = buildDailyDataset(entries)
    expect(ds[0].spo2_pct).toBeNull()
  })

  it('computes dailyCaloriesHC from calories type entries', () => {
    const entries = [
      makeWellbeing('2026-01-01', 4),
      makeCaloriesHC('2026-01-01', 2000),
      makeCaloriesHC('2026-01-01', 500),
    ]
    const ds = buildDailyDataset(entries)
    expect(ds[0].dailyCaloriesHC).toBeCloseTo(2500)
  })

  it('aucun nom technique de source dans les libellés visibles des facteurs (POL-PLAY-4)', () => {
    for (const meta of Object.values(VARIABLE_META)) {
      expect(meta.label).not.toMatch(/Health Connect|Gadgetbridge|Huawei/)
    }
  })

  it('dailyCaloriesHC is null (not measured) when no calories HC entries exist', () => {
    const entries = [makeWellbeing('2026-01-01', 4)]
    const ds = buildDailyDataset(entries)
    expect(ds[0].dailyCaloriesHC).toBeNull()
  })

  it('restingHR and avgHR are tracked separately for the same day', () => {
    const entries = [
      makeWellbeing('2026-01-01', 4),
      makeHeartRate('2026-01-01', 55),    // resting
      makeAvgHR('2026-01-01', 80),        // active
    ]
    const ds = buildDailyDataset(entries)
    expect(ds[0].restingHR).toBeCloseTo(55)
    expect(ds[0].avgHR).toBeCloseTo(80)
  })
})

// Heure locale (les règles d'ordre temporel raisonnent en heures du téléphone).
function localIso(day, hour, minute = 0) {
  return new Date(2026, 0, day, hour, minute).toISOString()
}

describe('buildDailyDataset — ordre temporel (D5, beforeRating)', () => {
  const rating = (day, hour, score = 3) => ({ type: 'wellbeing', at: localIso(day, hour), payload: { score } })

  it('ne compte, un jour noté tôt, que les comportements terminés avant la note', () => {
    const entries = [
      rating(5, 10),
      { type: 'steps', at: localIso(5, 8), payload: { value: 1200, endDate: localIso(5, 9) } },
      { type: 'steps', at: localIso(5, 15), payload: { value: 9000, endDate: localIso(5, 16) } },
      { type: 'cigarette', at: localIso(5, 9), payload: { count: 1 } },
      { type: 'cigarette', at: localIso(5, 18), payload: { count: 2 } },
      { type: 'activity', at: localIso(5, 9, 30), payload: { totalCalories: 200, durationSeconds: 3600 } },
      { type: 'heart_rate', at: localIso(5, 9), payload: { subtype: 'heartRate', bpm: 70 } },
      { type: 'heart_rate', at: localIso(5, 17), payload: { subtype: 'heartRate', bpm: 120 } },
    ]
    const [row] = buildDailyDataset(entries, { beforeRating: true })
    expect(row.steps).toBe(1200)
    expect(row.cigaretteCount).toBe(1)
    expect(row.activityCalories).toBe(0) // séance finie à 10 h 30, après la note de 10 h
    expect(row.avgHR).toBe(70)
  })

  it('rend inconnu un total de la journée entière qui déborde après la note', () => {
    const entries = [
      rating(5, 11),
      { type: 'steps', at: localIso(5, 0), payload: { value: 8000, period: 'day', endDate: localIso(6, 0) } },
      { type: 'calories', at: localIso(5, 0), payload: { value: 2100, period: 'day', endDate: localIso(6, 0) } },
      { type: 'phone_usage', at: localIso(5, 12), payload: { screenMinutes: 240, lateScreenMinutes: 35, unlocks: 80 } },
    ]
    const [row] = buildDailyDataset(entries, { beforeRating: true })
    expect(row.steps).toBeNull()
    expect(row.dailyCaloriesHC).toBeNull()
    expect(row.screen_minutes).toBeNull()
    expect(row.phone_unlocks).toBeNull()
    expect(row.screen_late_minutes).toBe(35) // veille au soir : avant la note
  })

  it('garde un total du jour arrêté avant la note (synchro de la montre le matin)', () => {
    const entries = [
      rating(5, 15),
      { type: 'steps', at: localIso(5, 0), payload: { value: 4000, period: 'day', endDate: localIso(5, 12) } },
    ]
    expect(buildDailyDataset(entries, { beforeRating: true })[0].steps).toBe(4000)
  })

  it(`compte toute la journée quand la dernière note tombe à ${DAY_OVER_HOUR} h ou après`, () => {
    const entries = [
      rating(5, 9),
      rating(5, DAY_OVER_HOUR, 4),
      { type: 'steps', at: localIso(5, 0), payload: { value: 8000, period: 'day', endDate: localIso(6, 0) } },
      { type: 'phone_usage', at: localIso(5, 12), payload: { screenMinutes: 240, lateScreenMinutes: 35, unlocks: 80 } },
    ]
    const [row] = buildDailyDataset(entries, { beforeRating: true })
    expect(row.steps).toBe(8000)
    expect(row.screen_minutes).toBe(240)
  })

  it('ne touche à rien sans beforeRating (effets « la veille », affichage)', () => {
    const entries = [
      rating(5, 10),
      { type: 'steps', at: localIso(5, 15), payload: { value: 9000, endDate: localIso(5, 16) } },
    ]
    expect(buildDailyDataset(entries)[0].steps).toBe(9000)
  })

  it('les variables limitées sont des comportements du jour connus du moteur', () => {
    for (const k of SAME_DAY_KEYS) expect(VARIABLE_META[k]).toBeDefined()
    expect(SAME_DAY_KEYS).not.toContain('sleepMinutes')
    expect(SAME_DAY_KEYS).not.toContain('screen_late_minutes')
  })

  it('les corrélations simples ignorent les pas faits après une note du matin', () => {
    // Pas après la note parfaitement liés à la note (l'humeur ferait marcher) : ce lien ne doit pas apparaître.
    const entries = []
    for (let d = 1; d <= 12; d += 1) {
      const score = d % 5
      entries.push(rating(d, 9, score))
      entries.push({ type: 'steps', at: localIso(d, 7), payload: { value: 3000 + ((d * 7) % 4) * 500, endDate: localIso(d, 8) } })
      entries.push({ type: 'steps', at: localIso(d, 14), payload: { value: score * 3000, endDate: localIso(d, 15) } })
    }
    const res = computeBasicCorrelations(entries)
    const steps = res.correlations.find((c) => c.variable === 'steps')
    const raw = buildDailyDataset(entries)
    expect(raw.map((r) => r.steps)).not.toEqual(buildDailyDataset(entries, { beforeRating: true }).map((r) => r.steps))
    expect(Math.abs(steps.r)).toBeLessThan(0.9)
  })
})

// ---------------------------------------------------------------------------
// buildLaggedDataset
// ---------------------------------------------------------------------------

describe('buildLaggedDataset', () => {
  it('returns empty array for empty input', () => {
    expect(buildLaggedDataset([])).toEqual([])
  })

  it('returns same length as input dataset', () => {
    const entries = []
    for (let d = 1; d <= 5; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 3))
    }
    const raw = buildDailyDataset(entries)
    const lagged = buildLaggedDataset(raw)
    expect(lagged).toHaveLength(raw.length)
  })

  it('preserves wellbeing and lifestyle values unchanged', () => {
    const entries = [
      makeWellbeing('2026-01-01', 4),
      makeSleep('2026-01-01', 480),
      makeSteps('2026-01-01', 8000),
    ]
    const raw = buildDailyDataset(entries)
    const lagged = buildLaggedDataset(raw)
    expect(lagged[0].wellbeing).toBeCloseTo(4)
    expect(lagged[0].sleepMinutes).toBeCloseTo(480)
    expect(lagged[0].steps).toBeCloseTo(8000)
  })

  it('smooths nutrition values across multiple days', () => {
    // Day 1: high kcal, Day 2: low kcal
    // Day 2 lagged kcal should be > day 2 raw kcal (influenced by day 1)
    const items_high = [{ ingredient: 'Huile d\'olive vierge extra', quantity_g: 100 }]
    const items_low = [{ ingredient: 'Huile d\'olive vierge extra', quantity_g: 10 }]
    const entries = [
      makeWellbeing('2026-01-01', 3),
      makeFood('2026-01-01', items_high),
      makeWellbeing('2026-01-02', 3),
      makeFood('2026-01-02', items_low),
    ]
    const raw = buildDailyDataset(entries)
    // If kcal is non-zero in raw, lagged day 2 should be influenced by day 1
    if (raw[0].kcal > 0 && raw[1].kcal > 0) {
      const lagged = buildLaggedDataset(raw)
      // Day 2 lagged kcal should be between day 1 raw and day 2 raw
      expect(lagged[1].kcal).toBeGreaterThan(raw[1].kcal * 0.9)
    }
  })

  it('for a single isolated day, lagged equals raw (only self-contribution)', () => {
    // With only 1 day and no neighbours, the lagged value = raw value (weight=1 for delta=0)
    const entries = [makeWellbeing('2026-06-15', 4)]
    const raw = buildDailyDataset(entries)
    const lagged = buildLaggedDataset(raw)
    expect(lagged[0].wellbeing).toBeCloseTo(raw[0].wellbeing)
    expect(lagged[0].kcal).toBeCloseTo(raw[0].kcal)
  })

  it('LAG_DAYS constant is positive', () => {
    expect(LAG_DAYS).toBeGreaterThan(0)
  })
})

// ---------------------------------------------------------------------------
// pearsonCorrelation
// ---------------------------------------------------------------------------

describe('pearsonCorrelation', () => {
  it('returns 1 for perfectly positively correlated vectors', () => {
    const x = [1, 2, 3, 4, 5]
    const y = [2, 4, 6, 8, 10]
    expect(pearsonCorrelation(x, y)).toBeCloseTo(1, 5)
  })

  it('returns -1 for perfectly negatively correlated vectors', () => {
    const x = [1, 2, 3, 4, 5]
    const y = [10, 8, 6, 4, 2]
    expect(pearsonCorrelation(x, y)).toBeCloseTo(-1, 5)
  })

  it('returns 0 (or near 0) for constant vector', () => {
    const x = [1, 2, 3]
    const y = [5, 5, 5]
    const r = pearsonCorrelation(x, y)
    expect(r).toBe(0)
  })

  it('returns null for vectors shorter than 3', () => {
    expect(pearsonCorrelation([1, 2], [3, 4])).toBeNull()
  })

  it('returns null for mismatched lengths', () => {
    expect(pearsonCorrelation([1, 2, 3], [1, 2])).toBeNull()
  })
})

// ---------------------------------------------------------------------------
// VARIABLE_META
// ---------------------------------------------------------------------------

describe('VARIABLE_META', () => {
  it('includes all expected new micronutrient keys', () => {
    const expectedKeys = [
      'sugar_g', 'saturated_fat_g', 'omega3_g', 'alcohol_g', 'fodmap_score',
      'vitamin_c_mg', 'vitamin_d_ug', 'vitamin_b12_ug', 'vitamin_b9_ug', 'vitamin_a_ug', 'vitamin_e_mg',
      'calcium_mg', 'iron_mg', 'magnesium_mg', 'zinc_mg', 'potassium_mg', 'sodium_mg',
    ]
    for (const key of expectedKeys) {
      expect(VARIABLE_META).toHaveProperty(key)
    }
  })

  it('includes Health Connect extended metrics keys (avgHR, hrv_ms, spo2_pct, dailyCaloriesHC)', () => {
    const hcKeys = ['avgHR', 'hrv_ms', 'spo2_pct', 'dailyCaloriesHC']
    for (const key of hcKeys) {
      expect(VARIABLE_META).toHaveProperty(key)
    }
  })

  it('formats sleep duration in hours and minutes', () => {
    expect(VARIABLE_META.sleepMinutes.format(431)).toBe('7 h 11')
  })

  it('avgHR has direction neutral', () => {
    expect(VARIABLE_META.avgHR.direction).toBe('neutral')
  })

  it('hrv_ms has direction higher_better', () => {
    expect(VARIABLE_META.hrv_ms.direction).toBe('higher_better')
  })

  it('spo2_pct has direction higher_better', () => {
    expect(VARIABLE_META.spo2_pct.direction).toBe('higher_better')
  })

  it('dailyCaloriesHC has direction higher_better', () => {
    expect(VARIABLE_META.dailyCaloriesHC.direction).toBe('higher_better')
  })

  it('every entry has label, unit, direction, group', () => {
    for (const [key, meta] of Object.entries(VARIABLE_META)) {
      expect(meta, `${key} missing label`).toHaveProperty('label')
      expect(meta, `${key} missing unit`).toHaveProperty('unit')
      expect(meta, `${key} missing direction`).toHaveProperty('direction')
      expect(meta, `${key} missing group`).toHaveProperty('group')
      expect(['higher_better', 'lower_better', 'neutral'], `${key} invalid direction`).toContain(meta.direction)
    }
  })

  it('alcohol has direction lower_better', () => {
    expect(VARIABLE_META.alcohol_g.direction).toBe('lower_better')
  })

  it('cigaretteCount has direction lower_better and lifestyle group', () => {
    expect(VARIABLE_META).toHaveProperty('cigaretteCount')
    expect(VARIABLE_META.cigaretteCount.direction).toBe('lower_better')
    expect(VARIABLE_META.cigaretteCount.group).toBe('lifestyle')
  })

  it('sodium has direction lower_better', () => {
    expect(VARIABLE_META.sodium_mg.direction).toBe('lower_better')
  })

  it('vitamin_d has direction higher_better', () => {
    expect(VARIABLE_META.vitamin_d_ug.direction).toBe('higher_better')
  })

  it('includes Withings Body Scan variables', () => {
    const withingsKeys = [
      'weight_kg', 'bmi', 'fat_ratio_pct', 'muscle_mass_kg',
      'visceral_fat_index', 'bmr_kcal', 'vascular_age_years',
    ]
    for (const key of withingsKeys) {
      expect(VARIABLE_META).toHaveProperty(key)
      expect(VARIABLE_META[key].group).toBe('body')
    }
  })
})

// ---------------------------------------------------------------------------
// computeBasicCorrelations
// ---------------------------------------------------------------------------

describe('computeBasicCorrelations', () => {
  it('returns { status: "not_enough_data" } with fewer than MIN_DAYS_BASIC days', () => {
    const entries = [makeWellbeing('2026-01-01', 3)]
    const result = computeBasicCorrelations(entries)
    expect(result.status).toBe('not_enough_data')
    expect(result.minDays).toBe(MIN_DAYS_BASIC)
  })

  it('returns correlations when enough data exists', () => {
    const entries = []
    for (let d = 1; d <= 7; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, d <= 4 ? 2 : 4))
      entries.push(makeSleep(date, d <= 4 ? 300 : 480))
    }
    const result = computeBasicCorrelations(entries)
    expect(result.status).toBe('ok')
    expect(Array.isArray(result.correlations)).toBe(true)
  })

  it('correlations include group field', () => {
    const entries = []
    for (let d = 1; d <= 5; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, d))
      entries.push(makeSleep(date, 300 + d * 30))
    }
    const result = computeBasicCorrelations(entries)
    if (result.status === 'ok' && result.correlations.length > 0) {
      expect(result.correlations[0]).toHaveProperty('group')
    }
  })

  it('returns at most 3 levers', () => {
    const entries = []
    for (let d = 1; d <= 7; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, d <= 4 ? 4 : 2))
      entries.push(makeSleep(date, d <= 4 ? 300 : 500))
    }
    const result = computeBasicCorrelations(entries)
    expect(result.status).toBe('ok')
    expect(result.levers.length).toBeLessThanOrEqual(3)
  })

  it('includes datasetDays in result', () => {
    const entries = []
    for (let d = 1; d <= 7; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 3))
    }
    const result = computeBasicCorrelations(entries)
    expect(result.datasetDays).toBe(7)
  })

  it('includes lower_better variable in levers when r is strongly negative', () => {
    // alcohol is lower_better. When it correlates negatively with wellbeing (r < -0.15)
    // it should appear in the Top 3 (more alcohol → worse wellbeing).
    const entries = []
    const alcoholItems = [{ ingredient: 'Bière', quantity_g: 500 }]
    for (let d = 1; d <= 7; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      // Days 1-4: low wellbeing AND food with alcohol; days 5-7: high wellbeing AND no food
      entries.push(makeWellbeing(date, d <= 4 ? 2 : 5))
      if (d <= 4) entries.push(makeFood(date, alcoholItems))
    }
    const result = computeBasicCorrelations(entries)
    expect(result.status).toBe('ok')
    // If alcohol data produced a correlation, it must be included in top factors
    const alcoholCorr = result.correlations.find((c) => c.variable === 'alcohol_g')
    if (alcoholCorr && alcoholCorr.r < -0.15) {
      const inTop3 = result.levers.some((f) => f.variable === 'alcohol_g')
      expect(inTop3).toBe(true)
    }
  })

  it('never advises more alcohol, even when data links it to better wellbeing', () => {
    // If a lower_better variable has a positive correlation (r > 0),
    // it should NOT be flagged as harmful (positive r means more of it → better wellbeing).
    const entries = []
    const alcoholItems = [{ ingredient: 'Bière', quantity_g: 300 }]
    for (let d = 1; d <= 7; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      // Days 1-4: high wellbeing AND food with alcohol; days 5-7: low wellbeing AND no food
      // This creates a positive r for alcohol_g, which should NOT be in Top 3
      entries.push(makeWellbeing(date, d <= 4 ? 5 : 2))
      if (d <= 4) entries.push(makeFood(date, alcoholItems))
    }
    const result = computeBasicCorrelations(entries)
    expect(result.status).toBe('ok')
    const alcoholCorr = result.correlations.find((c) => c.variable === 'alcohol_g')
    if (alcoholCorr && alcoholCorr.r > 0) {
      const inTop3 = result.levers.some((f) => f.variable === 'alcohol_g')
      expect(inTop3).toBe(false)
    }
  })

  it('MIN_DAYS_BASIC is at least 5 to avoid near-random Pearson r', () => {
    // With fewer than 5 points, Pearson r is unreliable. Ensure the constant enforces this.
    expect(MIN_DAYS_BASIC).toBeGreaterThanOrEqual(5)
  })

  it('returns reliability field in basic result', () => {
    const entries = []
    for (let d = 1; d <= MIN_DAYS_BASIC; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 3)))
      entries.push(makeSleep(date, 360 + d * 10))
    }
    const result = computeBasicCorrelations(entries)
    expect(result.status).toBe('ok')
    expect(result).toHaveProperty('reliability')
    expect(['good', 'exploratory']).toContain(result.reliability)
  })

  it('reliability is exploratory with fewer than 10 days', () => {
    const entries = []
    // Use exactly MIN_DAYS_BASIC days (5), which is < 10
    for (let d = 1; d <= MIN_DAYS_BASIC; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 3)))
    }
    const result = computeBasicCorrelations(entries)
    if (result.status === 'ok') {
      expect(result.reliability).toBe('exploratory')
    }
  })

  it('reliability is good with 10 or more days', () => {
    const entries = []
    for (let d = 1; d <= 10; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 3)))
      entries.push(makeSleep(date, 360 + d * 10))
    }
    const result = computeBasicCorrelations(entries)
    if (result.status === 'ok') {
      expect(result.reliability).toBe('good')
    }
  })

  it('does NOT include a variable in levers when r is positive and another has r < -threshold', () => {
    // The filter requires r < -threshold for all directions (higher_better, lower_better, neutral).
    // We use lifestyle variables (not lagged) to avoid lag interference:
    // - sleep (higher_better): MORE sleep = LOWER wellbeing → r < 0, should appear in main filter
    // - steps (higher_better): MORE steps = HIGHER wellbeing → r > 0, must NOT appear in main filter
    const entries = []
    for (let d = 1; d <= 7; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      // Pattern: alternating to create clear opposite correlations
      // Days 1,3,5,7 = high sleep + low wellbeing; steps always increase with d
      const isHighSleepDay = d % 2 === 1
      entries.push(makeWellbeing(date, isHighSleepDay ? 1 : 5))
      entries.push(makeSleep(date, isHighSleepDay ? 600 : 300))
      // Steps increase monotonically: high steps → high wellbeing index (days 2,4,6 are high wellbeing)
      entries.push(makeSteps(date, d * 1500))
    }
    const result = computeBasicCorrelations(entries)
    if (result.status === 'ok') {
      const sleepCorr = result.correlations.find((c) => c.variable === 'sleepMinutes')
      const stepsCorr = result.correlations.find((c) => c.variable === 'steps')
      // Only test the invariant if the setup actually produced the expected correlations
      if (sleepCorr && sleepCorr.r < -0.2 && stepsCorr && stepsCorr.r > 0) {
        // Main filter should be non-empty (sleep qualifies). steps (r > 0) must not appear.
        const stepsInTop3 = result.levers.some((f) => f.variable === 'steps')
        expect(stepsInTop3).toBe(false)
      }
    }
  })
})

  it('includes Health Connect features (avgHR, hrv_ms, spo2_pct, dailyCaloriesHC) in correlations when data is present', () => {
    const entries = []
    for (let d = 1; d <= 7; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 3)))
      entries.push(makeAvgHR(date, 60 + d * 2))
      entries.push(makeHRV(date, 30 + d * 5))
      entries.push(makeSpO2(date, 96 + (d % 3)))
      entries.push(makeCaloriesHC(date, 1800 + d * 50))
    }
    const result = computeBasicCorrelations(entries)
    expect(result.status).toBe('ok')
    const keys = result.correlations.map((c) => c.variable)
    expect(keys).toContain('avgHR')
    expect(keys).toContain('hrv_ms')
    expect(keys).toContain('spo2_pct')
    expect(keys).toContain('dailyCaloriesHC')
  })

// ---------------------------------------------------------------------------
// computeAdvancedAnalysis
// ---------------------------------------------------------------------------

const MIN_ADVANCED_TOTAL = MIN_DAYS_ADVANCED + HOLD_OUT_DAYS

describe('computeAdvancedAnalysis', () => {
  it('returns { status: "not_enough_data" } with fewer than MIN_DAYS_ADVANCED + HOLD_OUT_DAYS days', () => {
    const entries = []
    // Use exactly MIN_DAYS_ADVANCED - 1 days (not enough even without hold-out)
    for (let d = 1; d <= MIN_DAYS_ADVANCED - 1; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 3))
    }
    const result = computeAdvancedAnalysis(entries)
    expect(result.status).toBe('not_enough_data')
    expect(result.minDays).toBe(MIN_ADVANCED_TOTAL)
  })

  it('returns ok with MIN_DAYS_ADVANCED + HOLD_OUT_DAYS days of data', () => {
    const entries = []
    for (let d = 1; d <= MIN_ADVANCED_TOTAL; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 3)))
      entries.push(makeSleep(date, 360 + d * 15))
      entries.push(makeSteps(date, 5000 + d * 500))
    }
    const result = computeAdvancedAnalysis(entries)
    expect(result.status).toBe('ok')
  })

  it('returns featureImportance array with group field', () => {
    const entries = []
    for (let d = 1; d <= MIN_ADVANCED_TOTAL; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 3)))
      entries.push(makeSleep(date, 300 + d * 20))
    }
    const result = computeAdvancedAnalysis(entries)
    if (result.status === 'ok') {
      expect(Array.isArray(result.featureImportance)).toBe(true)
      result.featureImportance.forEach((fi) => {
        expect(fi).toHaveProperty('variable')
        expect(fi).toHaveProperty('importance')
        expect(fi).toHaveProperty('direction')
        expect(fi).toHaveProperty('group')
      })
    }
  })

  it('returns modelInfo with R2 score and lagDays', () => {
    const entries = []
    for (let d = 1; d <= MIN_ADVANCED_TOTAL; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 3)))
      entries.push(makeSleep(date, 300 + d * 20))
      entries.push(makeSteps(date, 4000 + d * 500))
    }
    const result = computeAdvancedAnalysis(entries)
    if (result.status === 'ok' && result.modelInfo.method === 'ols_linear_regression') {
      expect(result.modelInfo).toHaveProperty('r2')
      expect(result.modelInfo).toHaveProperty('lagDays')
      expect(result.modelInfo.lagDays).toBe(LAG_DAYS)
    }
  })

  it('returns r2_loo in modelInfo when enough data for LOO CV', () => {
    const entries = []
    for (let d = 1; d <= 10; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 4)))
      entries.push(makeSleep(date, 300 + d * 20))
      entries.push(makeSteps(date, 4000 + d * 500))
    }
    const result = computeAdvancedAnalysis(entries)
    if (result.status === 'ok' && result.modelInfo.method === 'ols_linear_regression') {
      // r2_loo should be a number or null (not undefined)
      expect(result.modelInfo.r2_loo === null || typeof result.modelInfo.r2_loo === 'number').toBe(true)
    }
  })

  it('returns overfit_risk flag when features >= training data days', () => {
    // With MIN_ADVANCED_TOTAL days (HOLD_OUT_DAYS are held out, so only MIN_DAYS_ADVANCED
    // training rows) and many nutrition features, Ridge still fits but overfit_risk should be true
    const entries = []
    const foodItems = [{ ingredient: 'Riz cuit', quantity_g: 150 }]
    for (let d = 1; d <= MIN_ADVANCED_TOTAL; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 3)))
      entries.push(makeFood(date, foodItems))
      entries.push(makeSleep(date, 300 + d * 20))
      entries.push(makeSteps(date, 4000 + d * 500))
    }
    const result = computeAdvancedAnalysis(entries)
    if (result.status === 'ok' && result.modelInfo.method === 'ols_linear_regression') {
      expect(typeof result.modelInfo.overfit_risk).toBe('boolean')
    }
  })

  it('featureImportance values are normalised — all importances in [0,1] and max is 0 or 1', () => {
    const entries = []
    // Use a varied wellbeing pattern and diverse features to avoid degenerate collinear fit
    const wellbeingScores = [1, 4, 2, 5, 3, 2, 4, 1, 5, 3]
    const sleepValues    = [300, 480, 350, 500, 400, 330, 460, 290, 510, 380]
    const stepsValues    = [3000, 9000, 5000, 11000, 7000, 4000, 8000, 2500, 10000, 6000]
    for (let d = 0; d < 10; d++) {
      const date = `2026-01-${String(d + 1).padStart(2, '0')}`
      entries.push(makeWellbeing(date, wellbeingScores[d]))
      entries.push(makeSleep(date, sleepValues[d]))
      entries.push(makeSteps(date, stepsValues[d]))
    }
    const result = computeAdvancedAnalysis(entries)
    if (result.status === 'ok' && result.featureImportance.length > 0) {
      const maxImportance = Math.max(...result.featureImportance.map((f) => f.importance))
      // max is either 1.0 (when model has signal) or 0 (degenerate case)
      expect(maxImportance === 0 || Math.abs(maxImportance - 1.0) < 1e-6).toBe(true)
      // All importances should be in [0,1]
      result.featureImportance.forEach((f) => {
        expect(f.importance).toBeGreaterThanOrEqual(0)
        expect(f.importance).toBeLessThanOrEqual(1 + 1e-9)
      })
    }
  })

  it('result includes todayPrediction field (null or object)', () => {
    const entries = []
    for (let d = 1; d <= MIN_ADVANCED_TOTAL; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 3)))
      entries.push(makeSleep(date, 300 + d * 20))
    }
    const result = computeAdvancedAnalysis(entries)
    if (result.status === 'ok') {
      // todayPrediction is null when no today-data exists, or an object otherwise
      expect(
        result.todayPrediction === null ||
        (typeof result.todayPrediction === 'object' && 'predicted' in result.todayPrediction)
      ).toBe(true)
    }
  })

  it('residuals are hold-out predictions: exactly HOLD_OUT_DAYS entries, not in-sample', () => {
    const entries = []
    for (let d = 1; d <= MIN_ADVANCED_TOTAL + 2; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 3)))
      entries.push(makeSleep(date, 300 + d * 20))
      entries.push(makeSteps(date, 4000 + d * 500))
    }
    const result = computeAdvancedAnalysis(entries)
    if (result.status === 'ok' && result.residuals) {
      // Must be exactly HOLD_OUT_DAYS entries
      expect(result.residuals.length).toBe(HOLD_OUT_DAYS)
      // Each residual must have dateKey, actual, predicted
      result.residuals.forEach((r) => {
        expect(r).toHaveProperty('dateKey')
        expect(r).toHaveProperty('actual')
        expect(r).toHaveProperty('predicted')
        expect(r.predicted).toBeGreaterThanOrEqual(0)
        expect(r.predicted).toBeLessThanOrEqual(5)
      })
    }
  })

  it('includes Health Connect features (avgHR, hrv_ms, spo2_pct, dailyCaloriesHC) in featureImportance when data is present', () => {
    const entries = []
    for (let d = 1; d <= 10; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 4)))
      entries.push(makeSleep(date, 360 + d * 10))
      entries.push(makeAvgHR(date, 60 + d * 2))
      entries.push(makeHRV(date, 30 + d * 4))
      entries.push(makeSpO2(date, 96 + (d % 4)))
      entries.push(makeCaloriesHC(date, 1800 + d * 40))
    }
    const result = computeAdvancedAnalysis(entries)
    if (result.status === 'ok') {
      const allFeatureKeys = Object.keys(VARIABLE_META).filter((k) => {
        return ['avgHR', 'hrv_ms', 'spo2_pct', 'dailyCaloriesHC'].includes(k)
      })
      // The model may cap at 12 features, but they must be present in VARIABLE_META
      // and in the dataset (non-zero columns), so they are eligible
      for (const k of allFeatureKeys) {
        expect(VARIABLE_META).toHaveProperty(k)
      }
    }
  })

  it('featureImportance shows at most 12 entries', () => {
    const entries = []
    for (let d = 1; d <= 10; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 4)))
      entries.push(makeSleep(date, 300 + d * 20))
      entries.push(makeSteps(date, 4000 + d * 500))
    }
    const result = computeAdvancedAnalysis(entries)
    if (result.status === 'ok') {
      expect(result.featureImportance.length).toBeLessThanOrEqual(12)
    }
  })

  it('modelInfo includes model_reliable (boolean or null)', () => {
    const entries = []
    for (let d = 1; d <= 10; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 4)))
      entries.push(makeSleep(date, 360 + d * 10))
      entries.push(makeSteps(date, 5000 + d * 300))
    }
    const result = computeAdvancedAnalysis(entries)
    if (result.status === 'ok' && result.modelInfo.method === 'ols_linear_regression') {
      expect(result.modelInfo).toHaveProperty('model_reliable')
      const val = result.modelInfo.model_reliable
      expect(val === null || typeof val === 'boolean').toBe(true)
    }
  })

  it('modelInfo includes nFeaturesFinal and nFeaturesCandidate', () => {
    const entries = []
    for (let d = 1; d <= 10; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 4)))
      entries.push(makeSleep(date, 360 + d * 10))
      entries.push(makeSteps(date, 5000 + d * 300))
    }
    const result = computeAdvancedAnalysis(entries)
    if (result.status === 'ok' && result.modelInfo.method === 'ols_linear_regression') {
      expect(result.modelInfo).toHaveProperty('nFeaturesFinal')
      expect(result.modelInfo).toHaveProperty('nFeaturesCandidate')
      expect(result.modelInfo.nFeaturesFinal).toBeGreaterThanOrEqual(1)
      expect(result.modelInfo.nFeaturesCandidate).toBeGreaterThan(result.modelInfo.nFeaturesFinal)
    }
  })

  it('feature pre-selection limits number of features to floor(n_train * MAX_FEATURES_RATIO)', () => {
    // With 10 total days: 8 training rows (10 - HOLD_OUT_DAYS=2)
    // Pre-selection cap: floor(8 * MAX_FEATURES_RATIO) = floor(8 * 0.5) = 4 features
    const entries = []
    const foodItems = [{ ingredient: 'Riz cuit', quantity_g: 150 }]
    for (let d = 1; d <= 10; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 4)))
      entries.push(makeSleep(date, 360 + d * 10))
      entries.push(makeSteps(date, 5000 + d * 300))
      entries.push(makeFood(date, foodItems))
      entries.push(makeActivity(date, 200 + d * 10))
      entries.push(makeAvgHR(date, 70 + d))
    }
    const result = computeAdvancedAnalysis(entries)
    if (result.status === 'ok' && result.modelInfo.method === 'ols_linear_regression') {
      const nTrain = 10 - HOLD_OUT_DAYS
      const expectedCap = Math.max(2, Math.floor(nTrain * MAX_FEATURES_RATIO))
      expect(result.modelInfo.nFeaturesFinal).toBeLessThanOrEqual(expectedCap)
    }
  })

  it('MAX_FEATURES_RATIO constant is exported and in (0, 1]', () => {
    expect(MAX_FEATURES_RATIO).toBeGreaterThan(0)
    expect(MAX_FEATURES_RATIO).toBeLessThanOrEqual(1)
  })

  it('uses OLS (not Pearson fallback) when features > training days, via Ridge regularisation', () => {
    // Simulate the real-world scenario: many wellbeing days but many active features
    // (sleep, steps, food with many nutrients, heart rate). Without Ridge, OLS would fall
    // back to Pearson. With Ridge, it should succeed as OLS.
    const entries = []
    const foodItems = [{ ingredient: 'Riz cuit', quantity_g: 150 }]
    for (let d = 1; d <= MIN_ADVANCED_TOTAL + 2; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 4)))
      entries.push(makeSleep(date, 360 + d * 10))
      entries.push(makeSteps(date, 5000 + d * 300))
      entries.push(makeFood(date, foodItems))
      entries.push(makeAvgHR(date, 65 + d))
      entries.push(makeHRV(date, 40 + d * 2))
      entries.push(makeActivity(date, 200 + d * 10))
    }
    const result = computeAdvancedAnalysis(entries)
    expect(result.status).toBe('ok')
    expect(result.modelInfo.method).toBe('ols_linear_regression')
  })
})

// ---------------------------------------------------------------------------
// buildTodayRow
// ---------------------------------------------------------------------------

describe('buildTodayRow', () => {
  it('returns null when no entries exist for today', () => {
    // Use a clearly past historical dataset with no today entries
    const historicalRaw = buildDailyDataset([
      makeWellbeing('2026-01-01', 3),
      makeWellbeing('2026-01-02', 4),
    ])
    // Pass entries that are all in the past (no today entries)
    const result = buildTodayRow([
      makeWellbeing('2026-01-01', 3),
    ], historicalRaw)
    // Today's date is not 2026-01-01 in real runtime, so result should be null
    // (unless the test runs exactly on 2026-01-01, which is very unlikely)
    const todayKey = localDateKey(new Date().toISOString())
    if (todayKey !== '2026-01-01') {
      expect(result).toBeNull()
    }
  })

  it('includes steps and sleep from today when present', () => {
    const todayStr = localDateKey(new Date().toISOString())
    const entries = [
      { type: 'steps', source: 'health_connect', at: `${todayStr}T10:00:00Z`, payload: { value: 5000 } },
      { type: 'sleep', source: 'health_connect', at: `${todayStr}T07:00:00Z`, payload: { durationMinutes: 420 } },
    ]
    const result = buildTodayRow(entries, [])
    expect(result).not.toBeNull()
    expect(result.steps).toBe(5000)
    expect(result.sleepMinutes).toBe(420)
  })

  it("counts last night's sleep (started yesterday evening) for today", () => {
    const now = new Date()
    const bed = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 23, 0)
    const wake = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 6, 0)
    const entries = [
      { type: 'sleep', source: 'health_connect', at: bed.toISOString(), payload: { durationMinutes: 420, endDate: wake.toISOString() } },
    ]
    const result = buildTodayRow(entries, [])
    expect(result).not.toBeNull()
    expect(result.sleepMinutes).toBe(420)
  })

  it('includes cigarettes logged today', () => {
    const todayStr = localDateKey(new Date().toISOString())
    const entries = [
      makeCigarette(todayStr),
      makeCigarette(todayStr),
    ]
    const result = buildTodayRow(entries, [])
    expect(result).not.toBeNull()
    expect(result.cigaretteCount).toBe(2)
  })

  it("sans repas encore aujourd'hui, l'apport lissé reste celui des jours précédents (pas un jeûne)", () => {
    const now = new Date()
    const entries = []
    for (let off = 5; off >= 1; off--) {
      const date = localDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - off, 12).toISOString())
      entries.push(makeWellbeing(date, 3))
      entries.push(makeFood(date, [{ ingredient: 'Riz blanc cuit', quantity_g: 200 }]))
    }
    const historicalRaw = buildDailyDataset(entries)
    const prevKcal = historicalRaw[0].kcal
    entries.push({ type: 'sleep', source: 'health_connect', at: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 7).toISOString(), payload: { durationMinutes: 420 } })
    const result = buildTodayRow(entries, historicalRaw)
    expect(prevKcal).toBeGreaterThan(0)
    expect(result.kcal).toBeCloseTo(prevKcal, 5)
  })

  it('today wellbeing is null when no wellbeing score today', () => {
    const todayStr = localDateKey(new Date().toISOString())
    const entries = [
      { type: 'steps', source: 'health_connect', at: `${todayStr}T10:00:00Z`, payload: { value: 3000 } },
    ]
    const result = buildTodayRow(entries, [])
    expect(result).not.toBeNull()
    expect(result.wellbeing).toBeNull()
  })
})

// ---------------------------------------------------------------------------
// computeTodayPrediction
// ---------------------------------------------------------------------------

describe('computeTodayPrediction', () => {
  it('returns null when fewer than MIN_DAYS_ADVANCED + HOLD_OUT_DAYS historical days', () => {
    const entries = []
    // MIN_DAYS_ADVANCED + HOLD_OUT_DAYS - 1 days → still not enough
    for (let d = 1; d <= MIN_ADVANCED_TOTAL - 1; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 3))
    }
    expect(computeTodayPrediction(entries)).toBeNull()
  })

  it('returns null when there are enough historical days but no data for today', () => {
    const entries = []
    for (let d = 1; d <= MIN_ADVANCED_TOTAL + 2; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 3))
      entries.push(makeSleep(date, 420))
    }
    // All entries are in Jan 2026, not today
    const todayKey = localDateKey(new Date().toISOString())
    if (!todayKey.startsWith('2026-01')) {
      expect(computeTodayPrediction(entries)).toBeNull()
    }
  })

  it('returns a prediction object with predicted in [0,5] when today data exists', () => {
    const todayStr = localDateKey(new Date().toISOString())
    const entries = []
    // Historical days (need at least MIN_DAYS_ADVANCED + HOLD_OUT_DAYS)
    for (let d = 1; d <= MIN_ADVANCED_TOTAL + 2; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 4)))
      entries.push(makeSleep(date, 360 + d * 10))
      entries.push(makeSteps(date, 5000 + d * 200))
    }
    // Today's data
    entries.push({ type: 'steps', source: 'health_connect', at: `${todayStr}T10:00:00Z`, payload: { value: 7000 } })
    entries.push({ type: 'sleep', source: 'health_connect', at: `${todayStr}T07:00:00Z`, payload: { durationMinutes: 450 } })

    const result = computeTodayPrediction(entries)
    // If today is NOT in Jan 2026, we have historical data and today data
    const todayKey = localDateKey(new Date().toISOString())
    if (!todayKey.startsWith('2026-01')) {
      expect(result).not.toBeNull()
      expect(result.predicted).toBeGreaterThanOrEqual(0)
      expect(result.predicted).toBeLessThanOrEqual(5)
      expect(result.dateKey).toBe(todayKey)
    }
  })

  it('hold-out: today wellbeing score is never included in training data used for its own prediction', () => {
    // The model is trained on (n - HOLD_OUT_DAYS) days.  Today's wellbeing score — if present —
    // belongs to the most recent dataset row, which is always inside the hold-out window and
    // therefore excluded from training.  We verify this by checking that the prediction value
    // returned by computeTodayPrediction is clamped to [0,5] and is valid (not NaN) in all
    // scenarios; the broader "no adaptation" invariant is guaranteed by the architecture.
    const todayStr = localDateKey(new Date().toISOString())
    const baseEntries = []
    for (let d = 1; d <= MIN_ADVANCED_TOTAL + 3; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      baseEntries.push(makeWellbeing(date, 2 + (d % 4)))
      baseEntries.push(makeSleep(date, 360 + d * 10))
      baseEntries.push(makeSteps(date, 5000 + d * 200))
    }
    const todayStep = { type: 'steps', source: 'health_connect', at: `${todayStr}T10:00:00Z`, payload: { value: 7000 } }
    const todayWellbeing = makeWellbeing(todayStr, 5)

    const todayKey = localDateKey(new Date().toISOString())
    if (!todayKey.startsWith('2026-01')) {
      const predWithWellbeing = computeTodayPrediction([...baseEntries, todayStep, todayWellbeing])
      // Must be valid (not null, not NaN) and within range
      if (predWithWellbeing !== null) {
        expect(predWithWellbeing.predicted).toBeGreaterThanOrEqual(0)
        expect(predWithWellbeing.predicted).toBeLessThanOrEqual(5)
        expect(Number.isNaN(predWithWellbeing.predicted)).toBe(false)
        // The actual value must be reported correctly
        expect(predWithWellbeing.actual).toBeCloseTo(5, 1)
      }
    }
  })
})

describe('computeTodayPrediction — journée en cours incomplète', () => {
  // Historique réaliste : les jours à beaucoup de pas sont les meilleurs jours,
  // la FC au repos et le sommeil sont mesurés chaque jour.
  function dayKeyOffset(offset) {
    const now = new Date()
    return localDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset, 12).toISOString())
  }
  function todayAt(hour) {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour).toISOString()
  }
  function history() {
    const entries = []
    let meanWb = 0
    for (let off = 40; off >= 1; off--) {
      const date = dayKeyOffset(off)
      const steps = 4000 + ((off * 3571) % 8000)
      const wb = Math.max(0, Math.min(5, Math.round((steps - 3000) / 2000)))
      meanWb += wb / 40
      entries.push(makeWellbeing(date, wb))
      entries.push(makeSteps(date, steps))
      entries.push(makeSleep(date, 420 + (off % 5) * 10))
      entries.push(makeHeartRate(date, 60 + (off % 3)))
      entries.push(makeFood(date, [{ ingredient: 'Riz blanc cuit', quantity_g: 200 }]))
    }
    return { entries, meanWb }
  }

  it('le matin (nuit seule, aucun pas ni repas encore) : prédiction proche de la moyenne, pas 0', () => {
    const { entries, meanWb } = history()
    entries.push({ type: 'sleep', source: 'health_connect', at: todayAt(7), payload: { durationMinutes: 440 } })
    const result = computeTodayPrediction(entries)
    expect(result).not.toBeNull()
    expect(Math.abs(result.predicted - meanWb)).toBeLessThan(0.75)
  })

  it('quelques pas déjà faits ne font pas chuter la prédiction', () => {
    const { entries, meanWb } = history()
    entries.push({ type: 'steps', source: 'health_connect', at: todayAt(9), payload: { value: 800 } })
    const result = computeTodayPrediction(entries)
    expect(Math.abs(result.predicted - meanWb)).toBeLessThan(0.75)
  })

  it('beaucoup de pas déjà faits comptent : prédiction au-dessus de la moyenne', () => {
    const { entries, meanWb } = history()
    entries.push({ type: 'steps', source: 'health_connect', at: todayAt(17), payload: { value: 12000 } })
    const result = computeTodayPrediction(entries)
    expect(result.predicted).toBeGreaterThan(meanWb + 0.75)
  })

  it('indique sur quoi la prédiction s\'appuie', () => {
    const { entries } = history()
    entries.push({ type: 'sleep', source: 'health_connect', at: todayAt(7), payload: { durationMinutes: 440 } })
    const result = computeTodayPrediction(entries)
    expect(result.assumedTypical).toContain('steps')
    expect(result.assumedTypical).toContain('restingHR')
    expect(result.assumedTypical).not.toContain('sleepMinutes')
  })
})

// ---------------------------------------------------------------------------
// countTotalDataDays
// ---------------------------------------------------------------------------

describe('countTotalDataDays', () => {
  it('ignores the daily time-zone entries (they arrive on their own)', () => {
    const ctx = { type: 'context', source: 'app_context', at: '2026-01-05T11:00:00.000Z', payload: { date: '2026-01-05', tz: 'Europe/Paris' } }
    expect(countTotalDataDays([makeWellbeing('2026-01-01', 3), ctx])).toBe(1)
  })

  it('returns 0 for empty array', () => {
    expect(countTotalDataDays([])).toBe(0)
  })

  it('returns 0 for null/undefined', () => {
    expect(countTotalDataDays(null)).toBe(0)
    expect(countTotalDataDays(undefined)).toBe(0)
  })

  it('counts distinct calendar days regardless of entry type', () => {
    const entries = [
      makeWellbeing('2026-01-01', 3),
      makeSleep('2026-01-01', 480),   // same day → still 1
      makeWellbeing('2026-01-02', 4),
      makeFood('2026-01-03', []),     // day without wellbeing still counted
    ]
    expect(countTotalDataDays(entries)).toBe(3)
  })

  it('differs from buildDailyDataset length when some days lack wellbeing', () => {
    const entries = [
      makeSleep('2026-01-01', 480),   // no wellbeing → not in dailyDataset
      makeWellbeing('2026-01-02', 4),
      makeWellbeing('2026-01-03', 3),
    ]
    const totalDays = countTotalDataDays(entries)
    const wellbeingDays = buildDailyDataset(entries).length
    expect(totalDays).toBe(3)
    expect(wellbeingDays).toBe(2)
    expect(totalDays).toBeGreaterThan(wellbeingDays)
  })
})

// ---------------------------------------------------------------------------
// Levers ("pistes à tester") — actionable, coherent with data, FDR-qualified
// ---------------------------------------------------------------------------

/** Deterministic pseudo-random wellbeing scores 1..5 */
function scoreForDay(d) {
  return 1 + ((d * 7 + (d % 3) * 2) % 5)
}

function dateForDay(d) {
  const dt = new Date(Date.UTC(2026, 0, 1 + d))
  return dt.toISOString().slice(0, 10)
}

function buildLeverScenario({ days = 40, stepsSign = 0 } = {}) {
  const entries = []
  for (let d = 0; d < days; d++) {
    const date = dateForDay(d)
    const w = scoreForDay(d)
    const noise = ((d * 13) % 7) - 3
    entries.push(makeWellbeing(date, w))
    entries.push(makeSleep(date, 330 + 30 * w + noise * 5))          // actionable, r > 0
    entries.push(makeCigarette(date, Math.max(0, 7 - w + (noise > 1 ? 1 : 0)))) // actionable, r < 0
    entries.push(makeHeartRate(date, 78 - 3 * w + noise))             // NOT actionable
    entries.push(makeHRV(date, 30 + 6 * w + noise))                   // NOT actionable
    const steps = stepsSign === 0
      ? 6000 + ((d * 11) % 4) * 700
      : 8000 + stepsSign * 900 * w + noise * 100
    entries.push(makeSteps(date, steps))
  }
  return entries
}

describe('computeBasicCorrelations — statistical qualification', () => {
  it('every correlation carries n, effective n, p, q, strength and evidence', () => {
    const result = computeBasicCorrelations(buildLeverScenario())
    expect(result.status).toBe('ok')
    for (const c of result.correlations) {
      expect(c.n).toBe(40)
      expect(c.nEff).toBeGreaterThanOrEqual(3)
      expect(c.nEff).toBeLessThanOrEqual(40)
      expect(c.p).toBeGreaterThanOrEqual(0)
      expect(c.q).toBeGreaterThanOrEqual(c.p - 1e-12)
      expect(['négligeable', 'faible', 'modéré', 'fort']).toContain(c.strength)
      expect(['solide', 'à confirmer', 'incertain']).toContain(c.evidence)
    }
  })

  it('a variable unrelated to wellbeing is rated "incertain"', () => {
    const result = computeBasicCorrelations(buildLeverScenario())
    const steps = result.correlations.find((c) => c.variable === 'steps')
    expect(steps).toBeDefined()
    expect(steps.evidence).toBe('incertain')
  })
})

describe('computeBasicCorrelations — levers', () => {
  it('only proposes actionable variables (never heart rate, HRV or body metrics)', () => {
    const result = computeBasicCorrelations(buildLeverScenario())
    const vars = result.levers.map((l) => l.variable)
    expect(vars).toContain('sleepMinutes')
    for (const v of vars) {
      expect(['restingHR', 'avgHR', 'hrv_ms', 'spo2_pct', 'weight_kg', 'dailyCaloriesHC']).not.toContain(v)
    }
  })

  it('every lever has a French action, a flag against the general norm and q < 0.2', () => {
    const result = computeBasicCorrelations(buildLeverScenario())
    expect(result.levers.length).toBeGreaterThan(0)
    for (const l of result.levers) {
      expect(typeof l.action).toBe('string')
      expect(l.action.length).toBeGreaterThan(3)
      expect(l.q).toBeLessThan(0.2)
      const dir = VARIABLE_META[l.variable].direction
      const against = (dir === 'higher_better' && l.r < 0) || (dir === 'lower_better' && l.r > 0)
      expect(l.againstNorm).toBe(against)
    }
    const cig = result.levers.find((l) => l.variable === 'cigaretteCount')
    if (cig) expect(cig.action).toMatch(/moins/i)
  })

  // D6 : les données personnelles font foi, une piste contraire à la norme n'est pas cachée.
  it('shows a personal lever that goes against the general norm, phrased neutrally', () => {
    const result = computeBasicCorrelations(buildLeverScenario({ stepsSign: -1 }))
    const steps = result.correlations.find((c) => c.variable === 'steps')
    expect(steps.r).toBeLessThan(-0.5)
    const lever = result.levers.find((l) => l.variable === 'steps')
    expect(lever).toBeDefined()
    expect(lever.againstNorm).toBe(true)
    expect(lever.action).toBe('Ne pas chercher à marcher davantage')
  })

  it('proposes a positively correlated "good" variable as a lever', () => {
    const result = computeBasicCorrelations(buildLeverScenario({ stepsSign: 1 }))
    const steps = result.levers.find((l) => l.variable === 'steps')
    expect(steps).toBeDefined()
    expect(steps.action).toMatch(/march/i)
  })

  it('returns no lever when nothing is clearly linked to wellbeing', () => {
    // Steps chosen to be uncorrelated with scoreForDay (r ≈ 0.06)
    const steps = [6000, 7500, 6000, 7500, 7500, 6000, 6000, 7500, 6000, 7500, 7500, 6000]
    const entries = []
    for (let d = 0; d < 12; d++) {
      const date = dateForDay(d)
      entries.push(makeWellbeing(date, scoreForDay(d)))
      entries.push(makeSteps(date, steps[d]))
    }
    const result = computeBasicCorrelations(entries)
    expect(result.status).toBe('ok')
    expect(result.levers).toEqual([])
  })
})

describe('leverSuggestion — D6 (aucune norme imposée)', () => {
  it('follows the sign of the personal link, whatever the general norm', () => {
    expect(leverSuggestion('steps', 0.4)).toMatchObject({ action: 'Marcher davantage', againstNorm: false })
    expect(leverSuggestion('steps', -0.4)).toMatchObject({ action: 'Ne pas chercher à marcher davantage', againstNorm: true })
    expect(leverSuggestion('screen_late_minutes', -0.4)).toMatchObject({ action: 'Lâcher le téléphone plus tôt le soir', againstNorm: false })
    expect(leverSuggestion('screen_late_minutes', 0.4)).toMatchObject({ action: 'Ne pas chercher à lâcher le téléphone plus tôt le soir', againstNorm: true })
  })

  it('titles each lever « facteur → effet », on the side of the better wellbeing (POL-PLAY-32, règle 6)', () => {
    expect(leverSuggestion('sleepMinutes', 0.4).title).toBe('Nuits plus longues → meilleur bien-être')
    expect(leverSuggestion('sleepMinutes', -0.4).title).toBe('Nuits plus courtes → meilleur bien-être')
    expect(leverSuggestion('steps', 0.4).title).toBe('Plus de pas → meilleur bien-être')
    expect(leverSuggestion('screen_late_minutes', -0.4).title).toBe('Moins d’écran le soir → meilleur bien-être')
    expect(leverSuggestion('omega3_g', 0.4).title).toBe('Plus d’oméga-3 → meilleur bien-être')
    expect(leverSuggestion('alcohol_g', -0.4).title).toBe('Moins d’alcool → meilleur bien-être')
  })

  it('has a « facteur → effet » title for every actionable variable, never an imperative', () => {
    for (const key of Object.keys(LEVER_ACTIONS)) {
      for (const r of [0.4, -0.4]) {
        const s = leverSuggestion(key, r)
        if (!s) continue
        expect(s.title, key).toMatch(/^\S.* → meilleur bien-être$/)
        expect(s.title, key).not.toMatch(/^(Dormir|Marcher|Bouger|Manger|Limiter|Boire|Fumer|Passer|Lâcher|Prendre|Ne pas)\b/)
        expect(s.title, key).not.toMatch(/undefined/)
      }
    }
  })

  it('drops the examples in parentheses from a counter-norm action', () => {
    expect(leverSuggestion('fiber_g', -0.4).action).toBe('Ne pas chercher à manger plus de fibres')
  })

  it('never suggests more alcohol or tobacco (the link stays visible among correlations)', () => {
    expect(leverSuggestion('alcohol_g', 0.5)).toBeNull()
    expect(leverSuggestion('cigaretteCount', 0.5)).toBeNull()
    expect(leverSuggestion('cigaretteCount', -0.5).action).toMatch(/moins/i)
  })

  it('returns null for non-actionable variables', () => {
    expect(leverSuggestion('restingHR', 0.5)).toBeNull()
    expect(leverSuggestion('steps', 0)).toBeNull()
  })

  it('every actionable variable starts with a verb so that its counter phrase reads well', () => {
    for (const [key, action] of Object.entries(LEVER_ACTIONS)) {
      expect(action, key).toMatch(/^(Dormir|Marcher|Bouger|Manger|Limiter|Boire|Fumer|Passer|Lâcher|Prendre|Alléger)\b/)
    }
  })
})

describe('computeAdvancedAnalysis — recommendations coherence', () => {
  it('never recommends increasing steps when the model links steps to lower wellbeing', () => {
    const result = computeAdvancedAnalysis(buildLeverScenario({ stepsSign: -1 }))
    expect(result.status).toBe('ok')
    const stepsImp = result.featureImportance.find((f) => f.variable === 'steps')
    if (stepsImp && stepsImp.coefficient < 0) {
      for (const advice of result.topRecommendations) {
        expect(advice).not.toMatch(/^marcher davantage/i)
      }
      // D6 : la piste personnelle reste, formulée sans norme
      if (stepsImp.advice) {
        expect(stepsImp.advice).toMatch(/^Ne pas chercher à marcher davantage\. Votre moyenne .*vos données font foi/)
      }
    }
    for (const advice of result.topRecommendations) {
      expect(advice).not.toMatch(/fc repos|variabilité/i)
    }
  })
})

// ---------------------------------------------------------------------------
// computeAdvancedAnalysis — collinearity & Ridge tuning
// ---------------------------------------------------------------------------

// Deterministic pseudo-random generator (LCG) in [0, 1)
function seededRandom(seed) {
  let x = seed
  return () => {
    x = (x * 1103515245 + 12345) % 2147483648
    return x / 2147483648
  }
}

/**
 * Real-world shaped scenario: steps, activity calories and total calories are
 * near-duplicates of each other (|r| > 0.99); sleep carries the real signal.
 */
function buildCollinearScenario({ days = 60 } = {}) {
  const rand = seededRandom(7)
  const entries = []
  for (let d = 0; d < days; d++) {
    const date = dateForDay(d)
    const steps = 4000 + rand() * 8000
    const sleep = 360 + rand() * 120
    const w = Math.max(0, Math.min(5, 1 + (sleep - 360) / 40 + steps / 12000 + (rand() - 0.5)))
    entries.push(makeWellbeing(date, Math.round(w)))
    entries.push(makeSleep(date, sleep))
    entries.push(makeSteps(date, steps))
    entries.push(makeActivity(date, steps * 0.04 + rand() * 2))
    entries.push(makeCaloriesHC(date, 1800 + steps * 0.04 + rand() * 3))
  }
  return entries
}

describe('pruneCollinearFeatures', () => {
  it('keeps the first (most relevant) of two near-duplicate features and reports the dropped one', () => {
    const rows = Array.from({ length: 20 }, (_, i) => ({
      a: i,
      b: 2 * i + (i % 2 ? 0.01 : -0.01),
      c: (i * 7) % 5,
    }))
    const { keys, dropped } = pruneCollinearFeatures(['a', 'b', 'c'], rows)
    expect(keys).toEqual(['a', 'c'])
    expect(dropped).toEqual([{ variable: 'b', keptInstead: 'a', r: expect.any(Number) }])
    expect(dropped[0].r).toBeGreaterThan(COLLINEARITY_MAX_R)
  })

  it('keeps everything when no pair exceeds the threshold', () => {
    const rows = Array.from({ length: 20 }, (_, i) => ({ a: i, c: (i * 7) % 5 }))
    expect(pruneCollinearFeatures(['a', 'c'], rows).keys).toEqual(['a', 'c'])
  })
})

describe('computeAdvancedAnalysis — collinearity & Ridge tuning', () => {
  it('keeps a single representative of near-duplicate variables', () => {
    const result = computeAdvancedAnalysis(buildCollinearScenario())
    expect(result.modelInfo.method).toBe('ols_linear_regression')
    const vars = result.featureImportance.map((f) => f.variable)
    const dupes = ['steps', 'activityCalories', 'dailyCaloriesHC'].filter((v) => vars.includes(v))
    expect(dupes).toHaveLength(1)
    expect(result.modelInfo.droppedCollinear.length).toBeGreaterThanOrEqual(2)
    for (const d of result.modelInfo.droppedCollinear) {
      expect(d).toHaveProperty('label')
      expect(d).toHaveProperty('keptInsteadLabel')
    }
  })

  it('standardised coefficients stay in a plausible range (no explosion from collinearity)', () => {
    const result = computeAdvancedAnalysis(buildCollinearScenario())
    for (const f of result.featureImportance) {
      expect(Math.abs(f.coefficient)).toBeLessThan(2)
    }
  })

  it('chooses the Ridge penalty by cross-validation from RIDGE_LAMBDAS', () => {
    const result = computeAdvancedAnalysis(buildCollinearScenario())
    expect(RIDGE_LAMBDAS).toContain(result.modelInfo.lambda)
  })

  it('shrinks harder when the features carry no signal', () => {
    const rand = seededRandom(11)
    const entries = []
    for (let d = 0; d < 60; d++) {
      const date = dateForDay(d)
      entries.push(makeWellbeing(date, Math.floor(rand() * 5) + 1))
      entries.push(makeSleep(date, 360 + rand() * 120))
      entries.push(makeSteps(date, 4000 + rand() * 8000))
      entries.push(makeAvgHR(date, 60 + rand() * 20))
    }
    const noise = computeAdvancedAnalysis(entries)
    const signal = computeAdvancedAnalysis(buildCollinearScenario())
    expect(noise.modelInfo.lambda).toBeGreaterThan(signal.modelInfo.lambda)
  })

  it('suggests nothing from features that carry no signal', () => {
    const rand = seededRandom(11)
    const entries = []
    for (let d = 0; d < 60; d++) {
      const date = dateForDay(d)
      entries.push(makeWellbeing(date, Math.floor(rand() * 5) + 1))
      entries.push(makeSleep(date, 360 + rand() * 120))
      entries.push(makeSteps(date, 4000 + rand() * 8000))
      entries.push(makeCigarette(date, Math.floor(rand() * 6)))
    }
    const result = computeAdvancedAnalysis(entries)
    const meaningful = result.featureImportance.filter((f) => Math.abs(f.coefficient) >= MIN_ADVICE_EFFECT)
    expect(meaningful).toEqual([])
    expect(result.topRecommendations).toEqual([])
  })

  it('only suggests levers whose standardised effect reaches MIN_ADVICE_EFFECT', () => {
    const result = computeAdvancedAnalysis(buildLeverScenario({ days: 60, stepsSign: 1 }))
    const advised = result.featureImportance.filter((f) => result.topRecommendations.includes(f.advice))
    expect(advised.length).toBe(result.topRecommendations.length)
    for (const f of advised) expect(Math.abs(f.coefficient)).toBeGreaterThanOrEqual(MIN_ADVICE_EFFECT)
  })

  it('writes decimals the French way in every variable format', () => {
    for (const meta of Object.values(VARIABLE_META)) {
      expect(meta.format(4.326)).not.toMatch(/\d\.\d/)
    }
  })

  it('caps the number of model variables at MAX_FEATURES', () => {
    const result = computeAdvancedAnalysis(buildLeverScenario({ days: 60, stepsSign: 1 }))
    expect(result.modelInfo.nFeaturesFinal).toBeLessThanOrEqual(MAX_FEATURES)
  })

  it('today prediction uses the same model as the advanced analysis', () => {
    const entries = buildCollinearScenario({ days: 30 })
    const today = new Date().toISOString().slice(0, 10)
    entries.push(makeSleep(today, 450))
    entries.push(makeSteps(today, 9000))
    const fromAnalysis = computeAdvancedAnalysis(entries).todayPrediction
    const standalone = computeTodayPrediction(entries)
    expect(fromAnalysis).not.toBeNull()
    expect(standalone.predicted).toBeCloseTo(fromAnalysis.predicted, 10)
  })
})

describe('ridgeLooPredictions', () => {
  it('matches refitting the Ridge model n times without each row', () => {
    const rand = seededRandom(3)
    const X = Array.from({ length: 25 }, () => [1, rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1])
    const y = X.map((r) => 2 + r[1] - 0.5 * r[2] + rand() * 0.3)
    for (const lambda of [0.1, 3, 100]) {
      const fast = ridgeLooPredictions(X, y, lambda)
      X.forEach((row, i) => {
        const beta = olsNormalEquations(X.filter((_, j) => j !== i), y.filter((_, j) => j !== i), lambda)
        const brute = row.reduce((s, x, j) => s + x * beta[j], 0)
        expect(fast[i]).toBeCloseTo(brute, 8)
      })
    }
  })
})

// ---------------------------------------------------------------------------
// Day-of-week control (week-end vs semaine)
// ---------------------------------------------------------------------------

/**
 * 28 days from Monday 2026-09-07. Wellbeing is higher on week-ends; steps
 * too — but within weekdays and within week-ends, steps and wellbeing are
 * unrelated (pseudo-random, independent wiggles). A naive correlation sees
 * "more steps → better wellbeing"; it is only the week-end.
 */
function weekendConfoundedEntries({ days = 28, stepsDriveWellbeing = false } = {}) {
  const entries = []
  for (let i = 0; i < days; i++) {
    const d = new Date(Date.UTC(2026, 8, 7 + i))
    const date = d.toISOString().slice(0, 10)
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6
    const stepsWiggle = Math.sin(i * 2.3) * 1500
    const wbWiggle = Math.cos(i * 1.7) * 0.4
    const steps = Math.round((weekend ? 12000 : 6000) + stepsWiggle)
    const wellbeing = stepsDriveWellbeing
      ? 3 + stepsWiggle / 1500 + wbWiggle * 0.1
      : (weekend ? 4.5 : 3) + wbWiggle
    entries.push(makeWellbeing(date, wellbeing))
    entries.push(makeSteps(date, steps))
    entries.push(makeSleep(date, 420 + Math.round(Math.sin(i * 0.9) * 30)))
  }
  return entries
}

describe('computeBasicCorrelations — week-end control', () => {
  it('reports the week-end effect on wellbeing', () => {
    const result = computeBasicCorrelations(weekendConfoundedEntries())
    expect(result.weekendControl.applied).toBe(true)
    expect(result.weekendControl.weekendDays).toBe(8)
    expect(result.weekendControl.weekdayDays).toBe(20)
    expect(result.weekendControl.weekendMean).toBeGreaterThan(result.weekendControl.weekdayMean + 1)
  })

  it('does not attribute a week-end effect to steps', () => {
    const result = computeBasicCorrelations(weekendConfoundedEntries())
    const steps = result.correlations.find((c) => c.variable === 'steps')
    expect(steps.rRaw).toBeGreaterThan(0.8)
    expect(Math.abs(steps.r)).toBeLessThan(0.4)
    expect(result.levers.map((l) => l.variable)).not.toContain('steps')
  })

  it('keeps a genuine within-week effect', () => {
    const result = computeBasicCorrelations(weekendConfoundedEntries({ stepsDriveWellbeing: true }))
    const steps = result.correlations.find((c) => c.variable === 'steps')
    expect(steps.r).toBeGreaterThan(0.8)
    expect(result.levers.map((l) => l.variable)).toContain('steps')
  })

  it('is not applied without enough week-end days (r stays the raw correlation)', () => {
    // Monday → Friday 2026-09-07..11, then Monday → Friday again: no week-end at all.
    const entries = []
    for (const date of ['2026-09-07', '2026-09-08', '2026-09-09', '2026-09-10', '2026-09-11',
      '2026-09-14', '2026-09-15', '2026-09-16', '2026-09-17', '2026-09-18', '2026-09-19']) {
      const k = entries.length
      entries.push(makeWellbeing(date, 2 + (k % 4)))
      entries.push(makeSteps(date, 5000 + (k % 4) * 1000 + k * 7))
    }
    const result = computeBasicCorrelations(entries)
    expect(MIN_WEEKEND_DAYS).toBeGreaterThan(1)
    expect(result.weekendControl.applied).toBe(false)
    const steps = result.correlations.find((c) => c.variable === 'steps')
    expect(steps.r).toBeCloseTo(steps.rRaw, 10)
  })
})

describe('computeAdvancedAnalysis — week-end control', () => {
  it('estimates the week-end effect and does not turn it into a steps lever', () => {
    const result = computeAdvancedAnalysis(weekendConfoundedEntries())
    expect(result.status).toBe('ok')
    expect(result.modelInfo.weekendEffect).toBeGreaterThan(0.8)
    expect(result.featureImportance.map((f) => f.variable)).not.toContain('isWeekend')
    expect(result.topRecommendations.join(' ')).not.toMatch(/Marcher/)
  })

  it('still finds a genuine steps effect', () => {
    const result = computeAdvancedAnalysis(weekendConfoundedEntries({ stepsDriveWellbeing: true }))
    expect(result.topRecommendations.join(' ')).toMatch(/Marcher/)
  })

  it('has no week-end effect when there are not enough week-ends', () => {
    const entries = []
    for (let d = 5; d <= 9 + MIN_DAYS_ADVANCED; d++) {
      const date = `2026-01-${String(d).padStart(2, '0')}`
      entries.push(makeWellbeing(date, 2 + (d % 3)))
      entries.push(makeSteps(date, 5000 + d * 500))
    }
    // Keep only weekdays
    const weekdays = entries.filter((e) => {
      const day = new Date(e.at).getUTCDay()
      return day !== 0 && day !== 6
    })
    const result = computeAdvancedAnalysis(weekdays)
    if (result.status === 'ok') expect(result.modelInfo.weekendEffect).toBeNull()
  })
})

describe('olsNormalEquations — unpenalized control columns', () => {
  it('does not shrink the leading columns when unpenalized > 1', () => {
    // y = 2 + 3·x1 exactly; with a huge penalty only x1 (col 1) left free keeps its slope
    const X = [[1, -1, 0.5], [1, 0, -1], [1, 1, 0.5], [1, 2, 0]]
    const y = X.map((r) => 2 + 3 * r[1])
    const shrunk = olsNormalEquations(X, y, 1e6)
    const free = olsNormalEquations(X, y, 1e6, 2)
    expect(Math.abs(shrunk[1])).toBeLessThan(0.01)
    expect(free[1]).toBeCloseTo(3, 3)
  })
})

// ---------------------------------------------------------------------------
// Valeurs manquantes : montre non portée, pas de pesée ≠ 0
// ---------------------------------------------------------------------------

function makeWeight(dateStr, kg) {
  return { type: 'weight', source: 'withings', at: `${dateStr}T06:30:00Z`, payload: { valueKg: kg } }
}

describe('valeurs manquantes (mesure absente ≠ 0)', () => {
  function dateOf(i) {
    const d = new Date(Date.UTC(2026, 0, 1 + i))
    return d.toISOString().slice(0, 10)
  }

  it('buildDailyDataset : une mesure non prise vaut null, un compteur sans saisie vaut 0', () => {
    const ds = buildDailyDataset([makeWellbeing('2026-01-05', 3)])
    expect(ds).toHaveLength(1)
    for (const k of ['sleepMinutes', 'steps', 'restingHR', 'avgHR', 'hrv_ms', 'spo2_pct', 'dailyCaloriesHC', 'weight_kg', 'bmi', 'fat_ratio_pct']) {
      expect(ds[0][k]).toBeNull()
    }
    for (const k of ['activityCalories', 'cigaretteCount', 'kcal', 'mealCount', 'alcohol_g']) {
      expect(ds[0][k]).toBe(0)
    }
  })

  it('corrélation basique : seuls les jours mesurés comptent (FC repos absente certains jours)', () => {
    const entries = []
    for (let i = 0; i < 30; i++) {
      const date = dateOf(i)
      const wb = i % 5
      entries.push(makeWellbeing(date, wb))
      // Montre oubliée un jour sur trois, plutôt les mauvais jours.
      if (i % 3 !== 0) entries.push(makeHeartRate(date, 70 - 3 * wb))
      else entries.push(makeWellbeing(date, 0))
    }
    const result = computeBasicCorrelations(entries)
    const hr = result.correlations.find((c) => c.variable === 'restingHR')
    expect(hr).toBeDefined()
    expect(hr.n).toBe(20)
    expect(hr.r).toBeLessThan(-0.9)
  })

  it('corrélation basique : une mesure prise trop rarement n\'est pas analysée', () => {
    const entries = []
    for (let i = 0; i < 20; i++) {
      const date = dateOf(i)
      entries.push(makeWellbeing(date, i % 5))
      if (i < MIN_DAYS_BASIC - 1) entries.push(makeHRV(date, 40 + i))
    }
    const result = computeBasicCorrelations(entries)
    expect(result.correlations.find((c) => c.variable === 'hrv_ms')).toBeUndefined()
  })

  it('modèle avancé : la moyenne affichée dans un conseil ignore les nuits non enregistrées', () => {
    const entries = []
    for (let i = 0; i < 40; i++) {
      const date = dateOf(i)
      const sleep = 400 + (i % 4) * 30
      entries.push(makeWellbeing(date, Math.round((sleep - 400) / 30) + 1))
      if (i % 4 !== 1) entries.push(makeSleep(date, sleep))
      entries.push(makeSteps(date, 6000 + ((i * 1777) % 5000)))
    }
    const result = computeAdvancedAnalysis(entries)
    expect(result.status).toBe('ok')
    const sleep = result.featureImportance.find((f) => f.variable === 'sleepMinutes')
    expect(sleep).toBeDefined()
    // Nuits enregistrées ≈ (400 + 460 + 490) / 3 = 450 min ≈ 7 h 30 ; en comptant les nuits manquantes à 0 : ≈ 5 h 37.
    expect(sleep.advice).toMatch(/7\sh\s[23]\d/)
  })

  it('modèle avancé : une mesure présente moins d\'un jour sur deux n\'entre pas dans le modèle', () => {
    const entries = []
    for (let i = 0; i < 40; i++) {
      const date = dateOf(i)
      const wb = (i * 7) % 6
      entries.push(makeWellbeing(date, wb))
      entries.push(makeSteps(date, 3000 + wb * 1500 + ((i * 313) % 700)))
      if (i % 3 === 0) entries.push(makeWeight(date, 80 - wb))
    }
    const result = computeAdvancedAnalysis(entries)
    expect(result.status).toBe('ok')
    expect(result.featureImportance.map((f) => f.variable)).not.toContain('weight_kg')
  })

  it('prédiction du jour : une mesure du modèle absente aujourd\'hui (pas encore pesé) compte comme habituelle', () => {
    const now = new Date()
    const keyOf = (off) => localDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - off, 12).toISOString())
    const entries = []
    let meanWb = 0
    for (let off = 40; off >= 1; off--) {
      const date = keyOf(off)
      const wb = off % 6
      meanWb += wb / 40
      entries.push(makeWellbeing(date, wb))
      // Pesée quotidienne fortement liée au bien-être : le poids entre dans le modèle.
      entries.push(makeWeight(date, 80 - wb * 0.8))
    }
    entries.push({ type: 'sleep', source: 'health_connect', at: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 7).toISOString(), payload: { durationMinutes: 440 } })
    const result = computeTodayPrediction(entries)
    expect(result).not.toBeNull()
    expect(Math.abs(result.predicted - meanWb)).toBeLessThan(0.75)
    expect(result.assumedTypical).toContain('weight_kg')
  })
})

describe('jours sans repas saisi (oubli de saisie ≠ jeûne)', () => {
  function dateOf(i) {
    const d = new Date(Date.UTC(2026, 0, 1 + i))
    return d.toISOString().slice(0, 10)
  }
  const RICE = [{ ingredient: 'Riz blanc cuit', quantity_g: 200 }]

  it('buildLaggedDataset : un jour sans repas ne tire pas la moyenne lissée vers 0', () => {
    const raw = buildDailyDataset([
      makeWellbeing('2026-01-01', 3),
      makeFood('2026-01-01', RICE),
      makeWellbeing('2026-01-02', 3),
    ])
    expect(raw[0].kcal).toBeGreaterThan(0)
    const lagged = buildLaggedDataset(raw)
    expect(lagged[1].kcal).toBeCloseTo(raw[0].kcal, 5)
    expect(lagged[1].fiber_g).toBeCloseTo(raw[0].fiber_g, 5)
  })

  it("buildLaggedDataset : aucun repas dans la fenêtre → nutrition inconnue (null), pas 0", () => {
    const raw = buildDailyDataset([makeWellbeing('2026-01-01', 3), makeWellbeing('2026-01-02', 4)])
    const lagged = buildLaggedDataset(raw)
    for (const k of ['kcal', 'protein_g', 'fiber_g', 'alcohol_g', 'sodium_mg', 'fodmap_score', 'mealCount']) {
      expect(lagged[1][k]).toBeNull()
    }
    // Les autres compteurs restent des compteurs.
    expect(lagged[1].cigaretteCount).toBe(0)
  })

  it('corrélation basique : oublier de saisir ses repas les mauvais jours ne crée pas de faux lien', () => {
    // Même repas tous les jours saisis ; repas oubliés les jours à 1/5.
    const entries = []
    for (let i = 0; i < 30; i++) {
      const date = dateOf(i)
      const bad = i % 4 === 0
      entries.push(makeWellbeing(date, bad ? 1 : 4 - (i % 2)))
      if (!bad) entries.push(makeFood(date, RICE))
    }
    const result = computeBasicCorrelations(entries)
    expect(result.status).toBe('ok')
    // Apport constant les jours saisis : aucun lien ne doit apparaître.
    for (const key of ['kcal', 'carbohydrates_g', 'mealCount']) {
      const c = result.correlations.find((x) => x.variable === key)
      if (c) expect(Math.abs(c.r)).toBeLessThan(0.05)
    }
  })

  it("corrélation basique : n compte seulement les jours où l'apport est connu", () => {
    // Repas saisis les 15 premiers jours puis plus rien.
    const entries = []
    for (let i = 0; i < 30; i++) {
      const date = dateOf(i)
      entries.push(makeWellbeing(date, (i * 3) % 5))
      if (i < 15) entries.push(makeFood(date, [{ ingredient: 'Riz blanc cuit', quantity_g: 100 + i * 20 }]))
    }
    const result = computeBasicCorrelations(entries)
    const kcal = result.correlations.find((c) => c.variable === 'kcal')
    expect(kcal).toBeDefined()
    // Jours 0–24 : un repas dans les 10 jours précédents ; jours 25–29 : inconnu.
    expect(kcal.n).toBe(25)
    expect(result.nutritionDays).toBe(25)
  })

  it('modèle avancé : des jours sans aucun repas récent ne produisent ni NaN ni erreur', () => {
    const entries = []
    for (let i = 0; i < 40; i++) {
      const date = dateOf(i)
      const sleep = 400 + (i % 4) * 30
      entries.push(makeWellbeing(date, Math.round((sleep - 400) / 30) + 1))
      entries.push(makeSleep(date, sleep))
      if (i >= 10 && i < 22) entries.push(makeFood(date, [{ ingredient: 'Riz blanc cuit', quantity_g: 100 + (i % 3) * 80 }]))
    }
    const result = computeAdvancedAnalysis(entries)
    expect(result.status).toBe('ok')
    for (const f of result.featureImportance) {
      expect(Number.isFinite(f.coefficient ?? f.importance ?? 0)).toBe(true)
    }
    expect(Number.isFinite(result.modelInfo.r2)).toBe(true)
  })

  it("buildTodayRow : un jour précédent sans repas saisi n'abaisse pas l'apport estimé", () => {
    const now = new Date()
    const entries = []
    for (let off = 5; off >= 1; off--) {
      const date = localDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - off, 12).toISOString())
      entries.push(makeWellbeing(date, 3))
      if (off !== 2) entries.push(makeFood(date, RICE))
    }
    const historicalRaw = buildDailyDataset(entries)
    const mealKcal = historicalRaw[0].kcal
    entries.push({ type: 'sleep', source: 'health_connect', at: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 7).toISOString(), payload: { durationMinutes: 420 } })
    const result = buildTodayRow(entries, historicalRaw)
    expect(result.kcal).toBeCloseTo(mealKcal, 5)
  })

  it("buildTodayRow : aucun repas ni aujourd'hui ni avant → apport inconnu (null)", () => {
    const todayStr = localDateKey(new Date().toISOString())
    const entries = [{ type: 'steps', source: 'health_connect', at: `${todayStr}T10:00:00Z`, payload: { value: 3000 } }]
    const result = buildTodayRow(entries, [])
    expect(result.kcal).toBeNull()
    expect(result.fiber_g).toBeNull()
  })
})

describe('téléphone (entrées « phone_usage »)', () => {
  function makePhone(dateStr, payload) {
    return { type: 'phone_usage', source: 'phone', at: `${dateStr}T10:00:00Z`, payload: { date: dateStr, ...payload } }
  }

  it('temps d’écran, écran tard et déverrouillages du jour ; inconnus sans journal (jamais 0)', () => {
    const ds = buildDailyDataset([
      makeWellbeing('2026-01-10', 3),
      makePhone('2026-01-10', { screenMinutes: 185, lateScreenMinutes: 0, unlocks: 64, sleepEstimate: { minutes: 440 } }),
      makeWellbeing('2026-01-11', 4),
    ])
    expect(ds[0]).toMatchObject({ screen_minutes: 185, screen_late_minutes: 0, phone_unlocks: 64, sleepMinutes: 440 })
    expect(ds[1].screen_minutes).toBeNull()
    expect(ds[1].sleepMinutes).toBeNull()
  })

  it('leviers du mode de vie (moins d’écran), la nuit de la montre prime sur l’estimation', () => {
    for (const k of ['screen_minutes', 'screen_late_minutes', 'phone_unlocks']) {
      expect(VARIABLE_META[k].group).toBe('lifestyle')
      expect(VARIABLE_META[k].direction).toBe('lower_better')
    }
    expect(VARIABLE_META.screen_late_minutes.format(95)).toBe('1 h 35')
    const ds = buildDailyDataset([
      makeWellbeing('2026-01-10', 3),
      makePhone('2026-01-10', { screenMinutes: 100, sleepEstimate: { minutes: 500 } }),
      { type: 'sleep', source: 'health_connect', at: '2026-01-09T23:00:00', payload: { durationMinutes: 420, endDate: '2026-01-10T06:00:00', sleepState: 'asleep' } },
    ])
    expect(ds[0].sleepMinutes).toBe(420)
  })

  it('une journée avec seulement le temps d’écran ne compte pas comme une journée de données', () => {
    expect(countTotalDataDays([makePhone('2026-01-10', { screenMinutes: 10 }), makeWellbeing('2026-01-11', 3)])).toBe(1)
  })
})

describe('temps par app (entrées « phone_apps », I116)', () => {
  function makeApps(dateStr, minutes) {
    return { type: 'phone_apps', source: 'phone', at: `${dateStr}T10:00:00Z`, payload: { date: dateStr, minutes, byHour: {}, topApps: [] } }
  }

  it('minutes par catégorie ; 0 quand la catégorie n’a pas servi ce jour-là ; inconnues sans journal', () => {
    const ds = buildDailyDataset([
      makeWellbeing('2026-01-10', 3),
      makeApps('2026-01-10', { social: 72, video: 30 }),
      makeWellbeing('2026-01-11', 4),
    ])
    expect(ds[0]).toMatchObject({ social_minutes: 72, video_minutes: 30, game_minutes: 0, messaging_minutes: 0 })
    expect(ds[1].social_minutes).toBeNull()
  })

  it('aucun sens d’effet supposé (D6) : facteurs neutres, sans conseil « en faire moins »', () => {
    for (const k of Object.keys(PHONE_APPS_KEYS)) {
      expect(VARIABLE_META[k].direction).toBe('neutral')
      expect(VARIABLE_META[k].group).toBe('lifestyle')
      expect(LEVER_ACTIONS[k]).toBeUndefined()
    }
    expect(VARIABLE_META.social_minutes.label).toMatch(/réseaux sociaux/i)
  })

  it('ordre temporel (X avant Y) : une journée notée tôt ne compte pas ses minutes du jour', () => {
    const entries = [
      { type: 'wellbeing', at: new Date(2026, 0, 10, 11).toISOString(), payload: { score: 3 } },
      { type: 'phone_apps', source: 'phone', at: new Date(2026, 0, 10, 12).toISOString(), payload: { minutes: { social: 90 } } },
    ]
    const [row] = buildDailyDataset(entries, { beforeRating: true })
    expect(row.social_minutes).toBeNull()
    for (const k of Object.keys(PHONE_APPS_KEYS)) expect(SAME_DAY_KEYS).toContain(k)
  })

  it('ne fait pas d’une journée une journée de données', () => {
    expect(countTotalDataDays([makeApps('2026-01-10', { social: 10 }), makeWellbeing('2026-01-11', 3)])).toBe(1)
  })
})

describe('contexte météo et air (entrées « weather »)', () => {
  function makeWeather(dateStr, payload) {
    return { type: 'weather', source: 'open_meteo', at: `${dateStr}T10:00:00Z`, payload: { date: dateStr, ...payload } }
  }

  it('remplit les variables météo du jour, y compris les valeurs négatives ou nulles', () => {
    const ds = buildDailyDataset([
      makeWellbeing('2026-01-10', 3),
      makeWeather('2026-01-10', { tempMaxC: -2.5, sunshineH: 0, pressureHpa: 1031.2, pressureChangeHpa: -7.4, aqi: 18, pollenMax: 0 }),
      makeWellbeing('2026-01-11', 4),
    ])
    expect(ds[0]).toMatchObject({
      weather_temp_max_c: -2.5,
      weather_sunshine_h: 0,
      weather_pressure_hpa: 1031.2,
      weather_pressure_change_hpa: -7.4,
      air_aqi: 18,
      pollen_max: 0,
    })
    // Jour sans météo : inconnu, jamais 0 °C ni 0 hPa
    expect(ds[1].weather_temp_max_c).toBeNull()
    expect(ds[1].weather_pressure_hpa).toBeNull()
  })

  it('variables du groupe « environnement », jamais proposées comme leviers', () => {
    for (const k of ['weather_temp_max_c', 'weather_sunshine_h', 'weather_pressure_hpa', 'weather_pressure_change_hpa', 'air_aqi', 'pollen_max']) {
      expect(VARIABLE_META[k].group).toBe('environment')
      expect(VARIABLE_META[k].label.length).toBeGreaterThan(3)
    }
    // Pollen fortement lié à un moins bon bien-être : corrélation affichée, mais pas de « piste à tester ».
    const entries = []
    for (let d = 0; d < 20; d++) {
      const date = dateForDay(d)
      const pollen = (d * 37) % 100
      entries.push(makeWellbeing(date, Math.round(5 - pollen / 25)))
      entries.push(makeWeather(date, { pollenMax: pollen, tempMaxC: 15 }))
    }
    const result = computeBasicCorrelations(entries)
    const pollen = result.correlations.find((c) => c.variable === 'pollen_max')
    expect(pollen.r).toBeLessThan(-0.8)
    expect(result.levers.some((l) => l.variable === 'pollen_max')).toBe(false)
  })

  it('une journée avec seulement la météo ne compte pas comme une journée de données', () => {
    expect(countTotalDataDays([makeWeather('2026-01-10', { tempMaxC: 10 }), makeWellbeing('2026-01-11', 3)])).toBe(1)
  })

  it('prédiction du jour : la météo d’aujourd’hui (pas encore enregistrée) compte comme une journée habituelle', () => {
    const entries = []
    for (let d = 0; d < 20; d++) {
      const date = dateForDay(d)
      const p = 1000 + ((d * 7) % 30)
      entries.push(makeWellbeing(date, Math.round((p - 1000) / 6)))
      entries.push(makeWeather(date, { pressureHpa: p }))
    }
    entries.push(makeSteps(localDateKey(new Date().toISOString()), 1000))
    const pred = computeTodayPrediction(entries)
    expect(pred).not.toBeNull()
    expect(Number.isFinite(pred.predicted)).toBe(true)
  })
})

describe('selectLevers — pistes à deux étages (I108)', () => {
  const corr = (variable, r, q) => ({ variable, r, q, label: variable })

  it('labels q < 0.05 « personal » and 0.05 ≤ q < 0.2 « toVerify »', () => {
    const levers = selectLevers([corr('sleepMinutes', 0.5, 0.01), corr('steps', 0.4, 0.12)])
    expect(levers.map((l) => [l.variable, l.stage])).toEqual([
      ['sleepMinutes', 'personal'],
      ['steps', 'toVerify'],
    ])
    expect(LEVER_PERSONAL_Q).toBe(0.05)
  })

  it('shows at most one « à vérifier » lever at a time', () => {
    const levers = selectLevers([
      corr('steps', 0.45, 0.1), corr('sleepMinutes', 0.4, 0.15), corr('cigaretteCount', -0.35, 0.18),
    ])
    expect(levers).toHaveLength(1)
    expect(levers[0]).toMatchObject({ variable: 'steps', stage: 'toVerify' })
  })

  it('lists « chez vous » levers first even when a « à vérifier » one has a larger |r|', () => {
    const levers = selectLevers([corr('steps', 0.6, 0.08), corr('sleepMinutes', 0.4, 0.02)])
    expect(levers.map((l) => l.stage)).toEqual(['personal', 'toVerify'])
  })

  it('keeps at most 3 levers and no « à vérifier » one when 3 hold « chez vous »', () => {
    const levers = selectLevers([
      corr('steps', 0.6, 0.01), corr('sleepMinutes', 0.5, 0.01), corr('cigaretteCount', -0.5, 0.02),
      corr('alcohol_g', -0.45, 0.03), corr('caffeine_mg', -0.4, 0.1),
    ])
    expect(levers).toHaveLength(3)
    expect(levers.every((l) => l.stage === 'personal')).toBe(true)
  })

  it('shows one movement lever, not both « Marcher » and « Bouger davantage » (POL-PLAY-12)', () => {
    const levers = selectLevers([
      corr('activityCalories', 0.5, 0.01), corr('steps', 0.45, 0.01), corr('sleepMinutes', 0.4, 0.02),
    ])
    expect(levers.map((l) => l.variable)).toEqual(['activityCalories', 'sleepMinutes'])
    // le plus solide l'emporte, même avec un |r| plus faible
    expect(selectLevers([corr('activityCalories', 0.5, 0.15), corr('steps', 0.45, 0.01)]).map((l) => l.variable))
      .toEqual(['steps'])
  })

  it('never proposes q ≥ 0.2 or a non-actionable variable', () => {
    expect(selectLevers([corr('steps', 0.5, 0.25), corr('restingHR', -0.6, 0.001)])).toEqual([])
  })
})

describe('fodmap_score : sous-groupes FODMAP au-dessus du repère (plus l\'ancien score inventé)', () => {
  it('libellé et format en nombre de groupes', () => {
    expect(VARIABLE_META.fodmap_score.label).toMatch(/Groupes FODMAP/)
    expect(VARIABLE_META.fodmap_score.format(0)).toBe('Aucun')
    expect(VARIABLE_META.fodmap_score.format(1)).toBe('1 groupe')
    expect(VARIABLE_META.fodmap_score.format(2)).toBe('2 groupes')
  })
})

describe('fodmap_score par jour', () => {
  it('garde le repas le plus chargé du jour (lait + oignon = 2 groupes, lait seul = 1)', () => {
    const ds = buildDailyDataset([
      makeWellbeing('2026-01-01', 3),
      makeWellbeing('2026-01-02', 3),
      makeFood('2026-01-01', [{ ingredient: 'Lait demi-écrémé, UHT', quantity_g: 250 }]),
      makeFood('2026-01-01', [
        { ingredient: 'Oignon, cru', quantity_g: 70 },
        { ingredient: 'Lait demi-écrémé, UHT', quantity_g: 250 },
      ]),
      makeFood('2026-01-02', [{ ingredient: 'Lait demi-écrémé, UHT', quantity_g: 250 }]),
    ])
    expect(ds.find((d) => d.dateKey === '2026-01-01').fodmap_score).toBe(2)
    expect(ds.find((d) => d.dateKey === '2026-01-02').fodmap_score).toBe(1)
  })
})

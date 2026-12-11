import { describe, it, expect } from 'vitest'
import { buildTrendSeries, monthStart, periodDates, canAdd, unitsOf, detailSource, detailValue, trendMeasure } from './trendsData'
import { toDisplay } from './mood/wellbeingScale'

const NOW = new Date(2026, 10, 7, 20)
const band = (mean) => ({ mean, low: mean - 0.5, high: mean + 0.5, sd: 0.4 })
const state = (date, { future = false, observed = false } = {}) => ({
  date, future, observed: { wellbeing: observed, digestion: false },
  wellbeing: band(3), digestion: band(3.5), digestionOwn: band(3.6),
})

describe('Tendances (ORG-3)', () => {
  it('Semaine : 7 jours jusqu’à aujourd’hui et 3 jours à venir ; Mois : 30 et 7', () => {
    const w = periodDates('week', NOW)
    expect(w.dates).toHaveLength(10)
    expect(w.dates[6]).toBe('2026-11-07')
    expect(periodDates('month', NOW).dates).toHaveLength(37)
  })

  it('bien-être : chaque jour sa fourchette, plein seulement les jours notés ; l’attendu seulement dans le futur', () => {
    const states = { showDigestiveCurve: false, days: [state('2026-11-05'), state('2026-11-06', { observed: true }), state('2026-11-07'), state('2026-11-08', { future: true })] }
    const r = buildTrendSeries({ states, period: 'week', now: NOW })
    const wb = r.series.wellbeing
    expect(wb.map((p) => p.date)).toEqual(['2026-11-05', '2026-11-06', '2026-11-07', '2026-11-08'])
    expect(wb.map((p) => p.observed)).toEqual([false, true, false, false])
    expect(wb.filter((p) => p.future).map((p) => p.date)).toEqual(['2026-11-08'])
    expect(wb[0].low).toBeLessThan(wb[0].value)
    expect(r.available).toContain('wellbeing')
  })

  it('POLISH-SIM-147 : dit si un état a déjà été observé (une note ou une lecture), sinon pas de chiffre du jour', () => {
    const none = { showDigestiveCurve: true, days: [state('2026-11-06'), state('2026-11-07')] }
    expect(buildTrendSeries({ states: none, period: 'week', now: NOW }).observedAny).toEqual({ wellbeing: false, digestion: false })
    const one = { showDigestiveCurve: true, days: [state('2026-11-06', { observed: true }), state('2026-11-07')] }
    expect(buildTrendSeries({ states: one, period: 'week', now: NOW }).observedAny.wellbeing).toBe(true)
    expect(buildTrendSeries({ period: 'week', now: NOW }).observedAny).toEqual({ wellbeing: false, digestion: false })
  })

  it('confort digestif : sans courbe validée, seulement les jours notés (information digestive seule)', () => {
    const days = [state('2026-11-06'), { ...state('2026-11-07'), observed: { wellbeing: false, digestion: true } }]
    const r = buildTrendSeries({ states: { showDigestiveCurve: false, days }, period: 'week', now: NOW })
    expect(r.series.digestion.map((p) => p.date)).toEqual(['2026-11-07'])
  })

  it('POLISH-NOTE-LOSANGE : la note du jour, telle que donnée, même quand l’estimation s’en écarte', () => {
    const pain = { ...state('2026-11-06'), observed: { wellbeing: true, digestion: true },
      noted: { wellbeing: 3.75, digestion: 'pain' }, wellbeing: band(3.8), digestionOwn: band(1.9) }
    const calm = { ...state('2026-11-07'), observed: { wellbeing: false, digestion: true },
      noted: { wellbeing: null, digestion: 'calm' }, digestionOwn: band(5) }
    const r = buildTrendSeries({ states: { showDigestiveCurve: false, days: [state('2026-11-05'), pain, calm] }, period: 'week', now: NOW })
    const gut = r.series.digestion
    expect(gut.map((p) => p.date)).toEqual(['2026-11-06', '2026-11-07'])
    // douleur = 1 (même échelle que « vous avez noté « douleur » (1) »), l'estimation reste la ligne
    expect(gut[0].note).toBe(1)
    expect(gut[0].value).toBeGreaterThan(2)
    // POLISH-NOTE-TOUJOURS (persona J14 du 29/11) : calme = 5 et l'estimation y est, la note se voit quand même
    expect(gut[1].note).toBe(5)
    expect(r.series.wellbeing.find((p) => p.date === '2026-11-06').note).toBe(toDisplay(3.75))
    // un jour sans note n'a pas de losange
    expect(r.series.wellbeing.find((p) => p.date === '2026-11-05').note).toBeUndefined()
  })

  it('POLISH-NOTE-LOSANGE : une note de bien-être loin de l’estimation (visage) a son point', () => {
    const d = { ...state('2026-11-06'), observed: { wellbeing: true, digestion: false },
      noted: { wellbeing: 5, digestion: null }, wellbeing: band(3) }
    const r = buildTrendSeries({ states: { showDigestiveCurve: false, days: [d] }, period: 'week', now: NOW })
    expect(r.series.wellbeing[0].note).toBe(5)
  })

  it('une mesure n’est proposée qu’à partir de 3 points', () => {
    const days = [5, 6, 7].map((d) => ({ dateKey: `2026-11-0${d}`, summary: { sleepMinutes: 420, steps: d === 7 ? 5000 : null } }))
    const r = buildTrendSeries({ days, period: 'week', now: NOW })
    expect(r.series.sleep.map((p) => p.value)).toEqual([7, 7, 7])
    expect(r.available).toEqual(['sleep'])
  })

  it('POLISH-SIM-127 : pas et écran d’aujourd’hui absents des courbes tant que la journée n’est pas finie', () => {
    const days = [4, 5, 6, 7].map((d) => ({ dateKey: `2026-11-0${d}`, summary: { steps: d === 7 ? 163 : 6700, screenMinutes: d === 7 ? 12 : 200, sleepMinutes: 420 } }))
    for (const period of ['week', 'month']) {
      const r = buildTrendSeries({ days, period, now: NOW })
      expect(r.series.steps.map((p) => p.date)).toEqual(['2026-11-04', '2026-11-05', '2026-11-06'])
      expect(r.series.screen.map((p) => p.date)).toEqual(['2026-11-04', '2026-11-05', '2026-11-06'])
      // une mesure de la nuit est finie : aujourd'hui reste
      expect(r.series.sleep.map((p) => p.date)).toContain('2026-11-07')
    }
  })

  it('POLISH-SIM-47 : le poids a sa courbe (kg) dès 3 pesées sur la période', () => {
    const days = [5, 6, 7].map((d) => ({ dateKey: `2026-11-0${d}`, summary: { weightKg: 80 - d / 10 } }))
    const r = buildTrendSeries({ days, period: 'week', now: NOW })
    expect(r.series.weight.map((p) => p.value)).toEqual([79.5, 79.4, 79.3])
    expect(r.available).toEqual(['weight'])
    expect(trendMeasure('weight')).toMatchObject({ label: 'Poids', unit: 'kg', tone: 'rose' })
    expect(trendMeasure('weight').fmt(79.3)).toMatch(/^79,3\s?kg$/)
  })

  it('POLISH-SIM-118 : une pesée tous les 3 jours a sa courbe en Semaine (3 pesées sur le Mois, les points de la semaine)', () => {
    const at = (k, kg) => ({ dateKey: k, summary: { weightKg: kg } })
    const days = [at('2026-10-27', 80), at('2026-10-30', 79.8), at('2026-11-02', 79.6), at('2026-11-05', 79.4)]
    const r = buildTrendSeries({ days, period: 'week', now: NOW })
    expect(r.series.weight.map((p) => p.date)).toEqual(['2026-11-02', '2026-11-05'])
    expect(r.available).toEqual(['weight'])
    // Deux pesées en tout : pas encore de courbe, ni en Semaine ni en Mois
    const two = buildTrendSeries({ days: days.slice(2), period: 'week', now: NOW })
    expect(two.available).toEqual([])
    expect(buildTrendSeries({ days: days.slice(2), period: 'month', now: NOW }).available).toEqual([])
    // Aucune pesée cette semaine : rien à tracer en Semaine (la puce grisée ramène au Mois, POLISH-SIM-81b)
    const old = buildTrendSeries({ days: days.slice(0, 2).concat(at('2026-10-24', 80.2)), period: 'week', now: NOW })
    expect(old.available).toEqual([])
    // Les mesures quotidiennes gardent la règle des 3 points sur la période
    const sleep = [10, 20, 30].map((d) => ({ dateKey: `2026-10-${d}`, summary: { sleepMinutes: 420 } }))
      .concat({ dateKey: '2026-11-06', summary: { sleepMinutes: 400 } })
    expect(buildTrendSeries({ days: sleep, period: 'week', now: NOW }).available).toEqual([])
  })

  it('un axe par unité, deux au plus', () => {
    expect(unitsOf(['wellbeing', 'digestion'])).toEqual(['/5'])
    expect(canAdd(['wellbeing'], 'sleep')).toBe(true)
    expect(canAdd(['wellbeing', 'sleep'], 'screen')).toBe(true)
    expect(canAdd(['wellbeing', 'sleep'], 'steps')).toBe(false)
  })
})

describe('Vue par défaut de Tendances (correction T1 du 07/11)', () => {
  it('le bien-être d’abord : Semaine s’il a 3 jours, sinon Jour s’il a des lectures ou des notes', async () => {
    const { defaultTrendsView } = await import('./trendsData')
    expect(defaultTrendsView({ available: ['wellbeing', 'steps'], hasWellbeing: true })).toEqual({ period: 'week', keys: ['wellbeing'] })
    expect(defaultTrendsView({ available: ['steps'], hasWellbeing: true })).toEqual({ period: 'day', keys: ['wellbeing'] })
  })
  it('sans bien-être, la première mesure qui a une courbe ; rien : Semaine et aucune mesure', async () => {
    const { defaultTrendsView } = await import('./trendsData')
    expect(defaultTrendsView({ available: ['sleep', 'steps'], hasWellbeing: false })).toEqual({ period: 'week', keys: ['sleep'] })
    expect(defaultTrendsView({ available: [], hasWellbeing: false })).toEqual({ period: 'week', keys: [] })
  })
  it('POLISH-SIM-200 : avec l\'objectif digestion, le confort digestif s\'ouvre avec le bien-être', async () => {
    const { defaultTrendsView } = await import('./trendsData')
    expect(defaultTrendsView({ available: ['wellbeing', 'digestion', 'steps'], hasWellbeing: true, gut: true }))
      .toEqual({ period: 'week', keys: ['wellbeing', 'digestion'] })
    // Sans l'objectif : inchangé (T1)
    expect(defaultTrendsView({ available: ['wellbeing', 'digestion'], hasWellbeing: true }))
      .toEqual({ period: 'week', keys: ['wellbeing'] })
    // Pas encore de courbe digestive : le bien-être seul
    expect(defaultTrendsView({ available: ['wellbeing', 'steps'], hasWellbeing: true, gut: true }))
      .toEqual({ period: 'week', keys: ['wellbeing'] })
    // Sans bien-être du tout : la digestion avant les autres mesures
    expect(defaultTrendsView({ available: ['sleep', 'digestion'], hasWellbeing: false, gut: true }))
      .toEqual({ period: 'week', keys: ['digestion'] })
  })
  it('une demande explicite (?mesure, ?vue=jour) prime', async () => {
    const { defaultTrendsView } = await import('./trendsData')
    expect(defaultTrendsView({ asked: 'digestion', available: ['wellbeing'], hasWellbeing: true })).toEqual({ period: 'week', keys: ['digestion'] })
    expect(defaultTrendsView({ askedDay: true, available: ['wellbeing'], hasWellbeing: true })).toEqual({ period: 'day', keys: ['wellbeing'] })
  })
})

describe('detailSource (POLISH-SIM-4) : d’où vient le chiffre d’un jour passé', () => {
  it('bien-être égal à la note arrondie : « votre note », sans second chiffre', () => {
    expect(detailSource('wellbeing', { value: 3.42, note: 3.4, readings: 2 })).toBe('votre note')
  })
  it('POLISH-SIM-222 : bien-être noté avec le visage, le chiffre est la note ; l’estimation se dit à côté, avec le visage', () => {
    expect(detailSource('wellbeing', { value: 3.2, note: 3, readings: 3 })).toBe('votre note · estimation du jour 3,2 avec le visage')
    expect(detailSource('wellbeing', { value: 3.9, note: 4, readings: 4 })).toBe('votre note · estimation du jour 3,9 avec le visage')
    expect(detailSource('wellbeing', { value: 3.2, note: 4, readings: 5 })).toBe('votre note · estimation du jour 3,2 avec le visage')
    expect(detailSource('wellbeing', { value: 4.04, note: 4, readings: 5 })).toBe('votre note')
  })
  it('bien-être sans note : lu sur le visage, ou estimé', () => {
    expect(detailSource('wellbeing', { value: 3.2, note: null, readings: 3 })).toBe('d’après le visage')
    expect(detailSource('wellbeing', { value: 3.2, note: null, readings: 0, observed: false })).toBe('estimé')
  })
  it('POLISH-VISAGE-1 : moins de 3 lectures du visage ne comptent pas encore, le chiffre vient des jours voisins', () => {
    // Tendances › Jour, 2 lectures ce matin : 2,7 « d’après le visage », alors que les lectures disent 3,1 et 2,7 et que
    // le modèle n'observe pas le jour (FACE_MOOD_MIN_READINGS) : le chiffre vient des jours voisins.
    expect(detailSource('wellbeing', { value: 2.7, note: null, readings: 2, observed: false }))
      .toBe('estimé avec les jours voisins (il faut 3 lectures)')
    expect(detailSource('wellbeing', { value: 2.7, note: null, readings: 1, observed: false }))
      .toBe('estimé avec les jours voisins (il faut 3 lectures)')
    // avec une note, 2 lectures ne se mêlent pas au chiffre : le chiffre du jour est la note (POLISH-SIM-188) ;
    // le point plein de la courbe, lui, est dit à côté quand il s'en écarte (POLISH-SIM-207)
    expect(detailSource('wellbeing', { value: 3.2, note: 3, readings: 2 })).toBe('votre note · estimation du jour 3,2 avec les jours voisins')
  })
  it('POLISH-REVUE-2 : 1 ou 2 lectures sans note, le chiffre des lectures du jour, comme l’Accueil', () => {
    expect(detailSource('wellbeing', { value: 3.1, note: null, readings: 2, faceNote: 3.2, observed: false }))
      .toBe('d’après 2 lectures du visage (la courbe en attend 3)')
    expect(detailSource('wellbeing', { value: 3.1, note: null, readings: 1, faceNote: 3.4, observed: false }))
      .toBe('d’après 1 lecture du visage (la courbe en attend 3)')
    // une note passe avant les lectures (POLISH-SIM-188)
    expect(detailSource('wellbeing', { value: 3.2, note: 3, readings: 2, faceNote: 3.4 })).toBe('votre note · estimation du jour 3,2 avec les jours voisins')
  })
  it('confort digestif : noté ou estimé, l’échelle est dite sous la courbe (POLISH-SIM-54)', () => {
    expect(detailSource('digestion', { value: 2, gut: 'Gêné', observed: true })).toBe('noté « Gêné »')
    expect(detailSource('digestion', { value: 2, observed: false })).toBe('estimé')
  })
  it('POLISH-SIM-71 : un chiffre qui s’écarte de la note du jour se dit estimé, avec la note', () => {
    // POLISH-SIM-188 : un jour noté montre la note (detailValue) ; POLISH-SIM-207 : le point plein de la courbe, s'il
    // s'en écarte, est dit à côté avec les mots de la légende (« l'estimation du jour »), comme pour le bien-être
    expect(detailSource('digestion', { value: 2, gut: 'douleur', gutScore: 1, observed: true })).toBe('noté « douleur » · estimation du jour 2,0 avec les jours voisins')
    expect(detailSource('digestion', { value: 1.04, gut: 'douleur', gutScore: 1, observed: true })).toBe('noté « douleur »')
    expect(detailSource('digestion', { value: 3, gut: 'gêne', gutScore: 3, observed: true })).toBe('noté « gêne »')
  })
  it('POLISH-SIM-196 : plusieurs notes digestives le même jour se comptent à côté de la plus marquée', () => {
    expect(detailSource('digestion', { value: 1, gut: 'douleur', gutScore: 1, gutNotes: 2, observed: true })).toBe('noté « douleur » · 2 notes')
    expect(detailSource('digestion', { value: 2.3, gut: 'douleur', gutScore: 1, gutNotes: 2, observed: true })).toBe('noté « douleur » · 2 notes · estimation du jour 2,3 avec les jours voisins')
    expect(detailSource('digestion', { value: 3, gut: 'gêne', gutScore: 3, gutNotes: 1, observed: true })).toBe('noté « gêne »')
  })
  it('POLISH-SIM-242 : l’estimation à côté d’une note dit d’où elle vient, pour ne pas sembler contredire la note', () => {
    // persona « Ventre, sans technique » J14 (07/12) : « noté « douleur » · estimation du jour 2,4 » lu comme « l'app
    // ne me croit pas ». Le point plein est la courbe lissée avec les jours voisins (stateSpace) : la ligne le dit.
    expect(detailSource('digestion', { value: 2.4, gut: 'douleur', gutScore: 1, observed: true }))
      .toBe('noté « douleur » · estimation du jour 2,4 avec les jours voisins')
    expect(detailSource('wellbeing', { value: 3.3, note: 3, readings: 0 })).toBe('votre note · estimation du jour 3,3 avec les jours voisins')
    // avec assez de lectures, le visage reste la source nommée
    expect(detailSource('wellbeing', { value: 3.3, note: 3, readings: 5 })).toBe('votre note · estimation du jour 3,3 avec le visage')
  })
  it('POLISH-SIM-214 : le bilan du jour se nomme à côté de la crise, qui fait le chiffre', () => {
    expect(detailSource('digestion', { value: 1, gut: 'douleur', gutScore: 1, gutNotes: 2, gutDay: 'gêne', observed: true }))
      .toBe('noté « douleur », la plus forte · bilan du jour « gêne »')
    expect(detailSource('digestion', { value: 2.1, gut: 'douleur', gutScore: 1, gutNotes: 2, gutDay: 'gêne', observed: true }))
      .toBe('noté « douleur », la plus forte · bilan du jour « gêne » · estimation du jour 2,1 avec les jours voisins')
  })
})

describe('detailValue (POLISH-SIM-188) : un jour noté montre la note, la courbe garde l’estimation lissée', () => {
  it('bien-être noté sans lecture du visage qui compte : le chiffre est la note', () => {
    expect(detailValue('wellbeing', { value: 2.2, note: 2, readings: 0 })).toBe(2)
    expect(detailValue('wellbeing', { value: 4.0, note: 4.2, readings: 2 })).toBe(4.2)
    expect(detailSource('wellbeing', { value: 2.2, note: 2, readings: 0 })).toBe('votre note · estimation du jour 2,2 avec les jours voisins')
    expect(detailSource('wellbeing', { value: 2.04, note: 2, readings: 0 })).toBe('votre note')
  })
  it('POLISH-SIM-222 : bien-être noté avec assez de lectures du visage, le chiffre est aussi la note (comme la digestion)', () => {
    // fiche du 04/12 (Ventre et données J14) : bien-être 3,2 (l'estimation) quand la note était 3,4, confort digestif
    // 1,0 (la note) avec l'estimation 2,4 à côté. Une seule règle : la note quand il y en a une.
    expect(detailValue('wellbeing', { value: 3.9, note: 4, readings: 4 })).toBe(4)
    expect(detailValue('wellbeing', { value: 3.2, note: 3.4, readings: 5 })).toBe(3.4)
  })
  it('POLISH-REVUE-2 : 1 ou 2 lectures sans note, le chiffre des lectures du jour', () => {
    expect(detailValue('wellbeing', { value: 3.1, note: null, readings: 2, faceNote: 3.2 })).toBe(3.2)
    expect(detailValue('wellbeing', { value: 3.1, note: 3, readings: 2, faceNote: 3.2 })).toBe(3)
    expect(detailValue('wellbeing', { value: 3.1, note: null, readings: 3, faceNote: 3.2 })).toBe(3.1)
  })
  it('sans note, le chiffre reste l’estimation', () => {
    expect(detailValue('wellbeing', { value: 3.2, note: null, readings: 0 })).toBe(3.2)
    expect(detailValue('digestion', { value: 2.4, gut: null, gutScore: null })).toBe(2.4)
  })
  it('confort digestif noté : le chiffre est la note de l’échelle', () => {
    expect(detailValue('digestion', { value: 2, gut: 'douleur', gutScore: 1 })).toBe(1)
  })
  it('autres mesures : inchangées', () => {
    expect(detailValue('steps', { value: 8123 })).toBe(8123)
  })
})

describe('monthStart (POLISH-SIM-206) : Mois commence au premier jour avec une donnée', () => {
  const dates = periodDates('month', NOW).dates
  const today = '2026-11-07'
  it('coupe les jours vides du début, sans descendre sous une semaine', () => {
    const series = { sleep: [{ date: '2026-10-25', value: 7, future: false }, { date: '2026-11-01', value: 7, future: false }] }
    const out = monthStart(dates, today, series, ['sleep'])
    expect(out[0]).toBe('2026-10-25')
    expect(out[out.length - 1]).toBe(dates[dates.length - 1])
    const late = { sleep: [{ date: '2026-11-05', value: 7, future: false }] }
    expect(monthStart(dates, today, late, ['sleep'])[0]).toBe('2026-11-01')
  })
  it('la première donnée parmi les courbes affichées seulement ; rien à couper sans donnée', () => {
    const series = { sleep: [{ date: '2026-10-20', value: 7, future: false }], steps: [{ date: '2026-10-09', value: 5000, future: false }] }
    expect(monthStart(dates, today, series, ['sleep'])[0]).toBe('2026-10-20')
    expect(monthStart(dates, today, series, ['sleep', 'steps'])).toEqual(dates)
    expect(monthStart(dates, today, { sleep: [] }, ['sleep'])).toEqual(dates)
  })
})

it.each(['week', 'month'])('les courbes de la montre en %s gardent leurs unités et leurs jours mesurés', (period) => {
  const days = [4, 5, 6, 7].map((n) => ({ dateKey: `2026-11-0${n}`,
    summary: { deepMinutes: 90, meanHeartRate: 71, nightOxygen: 96, burnedKcal: 450 } }))
  const { available, series } = buildTrendSeries({ days, period, now: NOW })
  expect(available).toEqual(expect.arrayContaining(['deepSleep', 'heartRate', 'nightOxygen', 'burnedKcal']))
  expect(series.deepSleep[0].value).toBe(1.5)
  expect(series.heartRate[0].value).toBe(71)
  expect(series.nightOxygen).toHaveLength(4)
  expect(series.nightOxygen[0]).toMatchObject({ value: 96, observed: true, future: false })
  expect(series.burnedKcal).toHaveLength(3)
  expect(canAdd(['sleep', 'heartRate'], 'deepSleep')).toBe(true)
  expect(canAdd(['sleep', 'heartRate'], 'nightOxygen')).toBe(false)
})

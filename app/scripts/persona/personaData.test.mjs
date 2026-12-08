import { describe, it, expect } from 'vitest'
import { personaEntries, keepForEquipment, freshOnboarding, fakeHealthStore, HEALTH } from './personaData.mjs'
import { migrateGoals } from '../../src/settings/onboarding.js'
import { generateDemoEntries } from '../visual/demoData.mjs'
import { buildDailyJournal } from '../../src/services/dailyJournal.js'
import { summarizeHealthConnectSources, missingWatchMetrics } from '../../src/devices/healthApps.js'

const now = new Date('2026-11-08T15:00:00')
const demo = generateDemoEntries({ now })
const types = (list) => new Set(list.map((e) => e.type))

describe('personaEntries', () => {
  it('jour 14 : rien de plus ancien que 14 jours, rien dans le futur', () => {
    const list = personaEntries(demo, { day: 14, equipment: 'full', now })
    const from = new Date('2026-10-26T00:00:00')
    expect(list.length).toBeGreaterThan(0)
    expect(list.every((e) => new Date(e.at) >= from && new Date(e.at) <= now)).toBe(true)
  })

  it('jour 1 : aucune saisie dans l\'app, mais l\'historique de la montre (30 jours)', () => {
    const list = personaEntries(demo, { day: 1, equipment: 'watch', now })
    expect([...types(list)].some((t) => ['food', 'gut', 'wellbeing', 'face_burst', 'stool'].includes(t))).toBe(false)
    expect(types(list).has('sleep')).toBe(true)
    expect(list.some((e) => new Date(e.at) < new Date('2026-10-20'))).toBe(true)
  })

  it('jour 1 : ni météo ni temps d\'écran, que l\'app ne lit qu\'une fois la source activée (POLISH-SIM-45)', () => {
    const list = personaEntries(demo, { day: 1, equipment: 'watch', now })
    expect(types(list).has('weather')).toBe(false)
    expect(types(list).has('phone_usage')).toBe(false)
  })

  it('jour 14 : météo et temps d\'écran, activés à l\'accueil', () => {
    const list = personaEntries(demo, { day: 14, equipment: 'watch', now })
    expect(types(list).has('weather')).toBe(true)
    expect(types(list).has('phone_usage')).toBe(true)
  })

  it('téléphone seul : pas et calories seulement côté import', () => {
    const list = personaEntries(demo, { day: 14, equipment: 'phone', now })
    expect(types(list).has('sleep')).toBe(false)
    expect(types(list).has('heart_rate')).toBe(false)
    expect(types(list).has('steps')).toBe(true)
    expect(types(list).has('food')).toBe(true)
  })

  it('téléphone seul au jour 1 : les pas de la journée en cours, comme Health Connect les donne (POLISH-SIM-40)', () => {
    const list = personaEntries(demo, { day: 1, equipment: 'phone', now })
    const today = list.filter((e) => e.type === 'steps' && new Date(e.at).toDateString() === now.toDateString())
    expect(today).toHaveLength(1)
    expect(today[0].payload.value).toBeGreaterThan(0)
    expect(new Date(today[0].payload.endDate).getTime()).toBeLessThanOrEqual(now.getTime())
  })

  it('montre sans VFC : ni VFC, ni montre Huawei, ni poids', () => {
    const list = personaEntries(demo, { day: 45, equipment: 'watch', now })
    expect(list.some((e) => e.payload?.subtype === 'heartRateVariability')).toBe(false)
    expect(list.some((e) => e.source === 'huawei_watch')).toBe(false)
    expect(types(list).has('weight')).toBe(false)
    expect(types(list).has('sleep')).toBe(true)
  })

  it('montre Samsung (watch) : ni FC au repos, ni température, ni respiration (Samsung ne les écrit pas)', () => {
    const list = personaEntries(demo, { day: 45, equipment: 'watch', now })
    expect(list.some((e) => e.payload?.subtype === 'restingHeartRate')).toBe(false)
    expect(types(list).has('body_temperature')).toBe(false)
    expect(types(list).has('respiratory_rate')).toBe(false)
    expect(list.some((e) => e.payload?.subtype === 'heartRate')).toBe(true)
  })

  it('nom de source réaliste selon le matériel, jamais « Gadgetbridge »', () => {
    const names = (equipment) => new Set(personaEntries(demo, { day: 14, equipment, now })
      .filter((e) => e.source === 'health_connect').map((e) => e.payload?.sourceName))
    expect([...names('watch')]).toEqual(['Samsung Health'])
    expect([...names('phone')]).toEqual(['Samsung Health'])
    expect([...names('watch-hrv')]).toEqual(['Fitbit'])
    expect(demo.some((e) => e.payload?.sourceName === 'Gadgetbridge')).toBe(true)
  })

  it('POLISH-SIM-35 : la Galaxy Watch envoie l’oxygène du sang chaque nuit ; ni Fitbit (config. 13) ni téléphone seul', () => {
    const spo2 = (equipment, day = 14) => personaEntries(demo, { day, equipment, now })
      .filter((e) => e.type === 'heart_rate' && e.payload?.subtype === 'oxygenSaturation')
    for (const eq of ['watch', 'full']) {
      const list = spo2(eq)
      expect(list.length).toBeGreaterThanOrEqual(13)
      expect(list.every((e) => e.source === 'health_connect' && e.payload.value >= 90 && e.payload.value <= 100 && e.payload.unit === 'percent')).toBe(true)
    }
    expect(spo2('watch', 1).some((e) => new Date(e.at) < new Date('2026-10-20'))).toBe(true) // historique importé
    expect(spo2('huawei').every((e) => e.source === 'huawei_watch')).toBe(true)
    expect(spo2('huawei').length).toBeGreaterThan(0)
    expect(spo2('phone')).toHaveLength(0)
    expect(spo2('watch-hrv')).toHaveLength(0)
    const [watch] = summarizeHealthConnectSources(personaEntries(demo, { day: 14, equipment: 'watch', now }), now)
    expect(missingWatchMetrics(watch.metrics)).not.toContain('oxygène du sang')
  })

  it('PERSONAS-OUTIL-10 : Xiaomi (Mi Fitness, config. 6) mesure l’oxygène du sang mais ne l’envoie pas', () => {
    const spo2 = (sourceName) => personaEntries(demo, { day: 14, equipment: 'watch', sourceName, now })
      .filter((e) => e.payload?.subtype === 'oxygenSaturation')
    expect(spo2('Mi Fitness')).toHaveLength(0)
    expect(spo2('Zepp').length).toBeGreaterThanOrEqual(13)
    expect(personaEntries(demo, { day: 14, equipment: 'watch', sourceName: 'Mi Fitness', now })
      .some((e) => e.type === 'steps' && e.payload?.sourceName === 'Mi Fitness')).toBe(true)
  })

  it('PERSONAS-OUTIL-3 : sur iPhone (--store=appstore), les mesures viennent de Santé, jamais de Samsung Health', () => {
    const names = (equipment, extra = {}) => new Set(personaEntries(demo, { day: 14, equipment, now, store: 'appstore', ...extra })
      .filter((e) => e.source === 'health_connect').map((e) => e.payload?.sourceName))
    expect([...names('phone')]).toEqual(['iPhone'])
    expect([...names('phone-scale')]).toEqual(['iPhone', 'Withings'])
    expect([...names('apple-watch')]).toEqual(['Apple Watch'])
    expect([...names('watch')]).toEqual(['Apple Watch'])
    // --source garde la main sur les mesures ; les horaires de coucher restent ceux de l'iPhone (PERSONAS-OUTIL-5)
    expect([...names('phone', { sourceName: 'Garmin Connect' })].sort()).toEqual(['Garmin Connect', 'iPhone'])
    for (const eq of ['phone', 'watch', 'huawei', 'phone-scale']) expect(names(eq).has('Samsung Health')).toBe(false)
    expect(() => personaEntries(demo, { day: 14, equipment: 'phone', now, store: 'nokia' })).toThrow(/Magasin inconnu/)
  })

  // PERSONAS-OUTIL-5 (synthèse des personas du 28/11 08:30, « Prendre soin de soi » J45, iPhone seul : « Il faut vos
  // nuits au moins un jour sur deux ») : PERSONAS.md config. 2, « Sommeil : horaires de coucher de l'iPhone seulement ».
  // L'iPhone écrit dans Santé des plages « au lit » (HKCategoryValueSleepAnalysis.inBed), sans phases ; l'outil n'en
  // fabriquait aucune. Android seul n'écrit toujours aucune nuit dans Health Connect.
  it('PERSONAS-OUTIL-5 : iPhone seul, des nuits « au lit » de l’iPhone, sans phases ; Android seul, aucune nuit', () => {
    for (const equipment of ['phone', 'phone-scale']) {
      const nights = personaEntries(demo, { day: 45, equipment, now, store: 'appstore' }).filter((e) => e.type === 'sleep')
      expect(nights.length).toBeGreaterThan(30)
      expect(new Set(nights.map((e) => e.payload.sleepState))).toEqual(new Set(['inBed']))
      expect(new Set(nights.map((e) => e.payload.sourceName))).toEqual(new Set(['iPhone']))
      expect(nights.every((e) => e.payload.durationMinutes > 0 && new Date(e.payload.endDate) > new Date(e.at))).toBe(true)
    }
    expect(personaEntries(demo, { day: 45, equipment: 'phone', now }).some((e) => e.type === 'sleep')).toBe(false)
    expect(personaEntries(demo, { day: 1, equipment: 'phone', now, store: 'appstore' }).some((e) => e.type === 'sleep')).toBe(true)
  })

  it('PERSONAS-OUTIL-5 : l’app compte ces nuits comme du sommeil mesuré (« au lit » à défaut de phases), pas estimé', () => {
    const list = personaEntries(demo, { day: 14, equipment: 'phone', now, store: 'appstore' })
    const days = buildDailyJournal(list).filter((d) => d.summary.sleepMinutes != null)
    expect(days.length).toBeGreaterThan(8)
    expect(days.every((d) => !d.summary.sleepEstimated)).toBe(true)
  })

  it('--source : l’app qui écrit dans Health Connect suit le téléphone tiré (Pixel → Google Fit, Amazfit → Zepp)', () => {
    const names = new Set(personaEntries(demo, { day: 14, equipment: 'phone', now, sourceName: 'Google Fit' })
      .filter((e) => e.source === 'health_connect').map((e) => e.payload?.sourceName))
    expect([...names]).toEqual(['Google Fit'])
  })

  it('saisie « peu » (persona pressée) : ni repas ni ventre, quelques notes de bien-être, visage gardé', () => {
    const all = personaEntries(demo, { day: 45, equipment: 'watch', now })
    const few = personaEntries(demo, { day: 45, equipment: 'watch', now, notes: 'few' })
    expect([...types(few)].some((t) => ['food', 'gut', 'stool', 'cigarette', 'fodmap_challenge'].includes(t))).toBe(false)
    const notes = (list) => new Set(list.filter((e) => e.type === 'wellbeing').map((e) => e.at.slice(0, 10))).size
    expect(notes(few)).toBeGreaterThan(0)
    expect(notes(few)).toBeLessThanOrEqual(Math.ceil(notes(all) / 3))
    expect(few.filter((e) => e.type === 'face_burst').length).toBe(all.filter((e) => e.type === 'face_burst').length)
    expect(types(few).has('sleep')).toBe(true)
  })

  it('POLISH-SIM-65 : visage coupé (« jamais activé la caméra ») : aucune lecture du visage, le reste gardé', () => {
    const on = personaEntries(demo, { day: 45, equipment: 'phone', now })
    const off = personaEntries(demo, { day: 45, equipment: 'phone', now, face: 'off' })
    expect(on.some((e) => e.type === 'face_burst')).toBe(true)
    expect(off.some((e) => e.type === 'face_burst')).toBe(false)
    expect(off.length).toBe(on.filter((e) => e.type !== 'face_burst').length)
    expect(() => personaEntries(demo, { day: 45, equipment: 'phone', now, face: 'peut-être' })).toThrow(/visage/i)
  })

  it('objectif « cycle » (jour > 1) : des règles notées tous les 28 jours environ, avec symptômes', () => {
    const list = personaEntries(demo, { day: 45, equipment: 'phone', now, goals: ['cycle', 'gut'] })
    const periods = list.filter((e) => e.type === 'cycle' && e.payload.subtype === 'period')
    const starts = new Set(periods.map((e) => e.at.slice(0, 10)))
    expect(starts.size).toBeGreaterThanOrEqual(8) // deux règles de 4 à 5 jours en 45 jours
    expect(list.some((e) => e.type === 'cycle' && e.payload.subtype === 'symptom')).toBe(true)
    expect(list.every((e) => e.type !== 'cycle' || e.source === 'app_cycle')).toBe(true)
    expect(list.every((e) => new Date(e.at) <= now)).toBe(true)
  })

  it('sans objectif « cycle », ou au jour 1, aucune donnée de cycle', () => {
    expect(personaEntries(demo, { day: 45, equipment: 'phone', now, goals: ['gut'] }).some((e) => e.type === 'cycle')).toBe(false)
    expect(personaEntries(demo, { day: 1, equipment: 'phone', now, goals: ['cycle'] }).some((e) => e.type === 'cycle')).toBe(false)
  })

  it('POLISH-SIM-32 : objectif ventre, profil complet : une note digestive chaque jour, pas seulement les 10 derniers', () => {
    const list = personaEntries(demo, { day: 45, equipment: 'phone', now, goals: ['gut'] })
    const gut = list.filter((e) => e.type === 'gut')
    const days = new Set(gut.map((e) => { const d = new Date(e.at); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` }))
    expect(days.size).toBeGreaterThanOrEqual(44) // la note du soir d'aujourd'hui peut ne pas être encore là
    expect(gut.filter((e) => e.payload.level !== 'calm').length).toBeGreaterThanOrEqual(5)
    expect(gut.every((e) => new Date(e.at) <= now)).toBe(true)
    // sans l'objectif ventre, ou avec le profil « few », rien n'est ajouté
    const noGoal = personaEntries(demo, { day: 45, equipment: 'phone', now, goals: [] }).filter((e) => e.type === 'gut')
    expect(noGoal.length).toBeLessThan(gut.length)
    expect(personaEntries(demo, { day: 45, equipment: 'phone', now, goals: ['gut'], notes: 'few' }).some((e) => e.type === 'gut')).toBe(false)
  })

  it('POLISH-SIM-63 : aucune cigarette, aucune persona n\'a activé ce compteur', () => {
    expect(types(demo).has('cigarette')).toBe(true)
    for (const equipment of ['phone', 'watch', 'full']) {
      expect(types(personaEntries(demo, { day: 45, equipment, now })).has('cigarette')).toBe(false)
    }
  })

  it('POLISH-SIM-66 : sans balance, ni pesée ni composition corporelle ; avec (full), les deux', () => {
    expect(types(demo).has('body_composition')).toBe(true)
    for (const equipment of ['phone', 'watch', 'watch-hrv', 'huawei']) {
      const t = types(personaEntries(demo, { day: 45, equipment, now }))
      expect(t.has('weight')).toBe(false)
      expect(t.has('body_composition')).toBe(false)
    }
    expect(types(personaEntries(demo, { day: 45, equipment: 'full', now })).has('body_composition')).toBe(true)
  })

  it('POLISH-SIM-79 : Apple Watch (config. 3) : VFC et oxygène du sang, source « Apple Watch », pas de balance', () => {
    const list = personaEntries(demo, { day: 14, equipment: 'apple-watch', now })
    expect(list.some((e) => e.payload?.subtype === 'heartRateVariability')).toBe(true)
    expect(list.filter((e) => e.payload?.subtype === 'oxygenSaturation').length).toBeGreaterThanOrEqual(13)
    expect(list.some((e) => e.source === 'huawei_watch')).toBe(false)
    expect(types(list).has('weight')).toBe(false)
    expect(list.filter((e) => e.source === 'health_connect' && e.payload?.sourceName).every((e) => e.payload.sourceName === 'Apple Watch')).toBe(true)
  })

  it('téléphone + balance (config. 5) : pas, calories et pesées ; ni sommeil ni cœur', () => {
    const list = personaEntries(demo, { day: 45, equipment: 'phone-scale', now })
    const t = types(list)
    expect(t.has('steps')).toBe(true)
    expect(t.has('weight') || t.has('body_composition')).toBe(true)
    expect(t.has('sleep')).toBe(false)
    expect(t.has('heart_rate')).toBe(false)
    const day1 = types(personaEntries(demo, { day: 1, equipment: 'phone-scale', now }))
    expect(day1.has('weight') || day1.has('body_composition')).toBe(true) // historique importé de la balance
  })

  it('les pesées arrivent par Health Connect au nom de « Withings » (PERSONAS-OUTIL-2 : la variante play n’a pas de connexion Withings directe)', () => {
    for (const equipment of ['phone-scale', 'full']) {
      const weighIns = personaEntries(demo, { day: 45, equipment, now }).filter((e) => ['weight', 'body_composition'].includes(e.type))
      expect(weighIns.length).toBeGreaterThan(0)
      expect(weighIns.every((e) => e.source === 'health_connect' && e.payload.sourceName === 'Withings')).toBe(true)
    }
  })

  it('PERSONAS-OUTIL-9 : montre + balance (full) : la montre et la balance ont chacune leur app (Apple Watch sur iPhone)', () => {
    const names = (store) => new Set(personaEntries(demo, { day: 14, equipment: 'full', store, now })
      .filter((e) => e.source === 'health_connect').map((e) => e.payload?.sourceName))
    expect([...names('play')].sort()).toEqual(['Fitbit', 'Withings'])
    expect([...names('appstore')].sort()).toEqual(['Apple Watch', 'Withings'])
    const steps = personaEntries(demo, { day: 14, equipment: 'full', store: 'appstore', now }).filter((e) => e.type === 'steps')
    expect(steps.length).toBeGreaterThan(0)
    expect(steps.every((e) => e.payload.sourceName === 'Apple Watch')).toBe(true)
  })

  it('PERSONAS-OUTIL-9 : --health=none, rien n\'arrive par Health Connect (ni pas, ni sommeil, ni pesée), au jour 1 comme après', () => {
    for (const day of [1, 14]) {
      for (const equipment of ['phone', 'watch', 'full', 'phone-scale']) {
        const list = personaEntries(demo, { day, equipment, health: 'none', now })
        expect(list.some((e) => e.source === 'health_connect' || e.source === 'withings')).toBe(false)
      }
    }
    const t = types(personaEntries(demo, { day: 14, equipment: 'watch', health: 'none', now }))
    expect(t.has('wellbeing')).toBe(true) // ce qui est noté dans l'app reste
    expect(t.has('weather')).toBe(true)
    // la montre Huawei en direct ne passe pas par Health Connect : elle reste
    const huawei = personaEntries(demo, { day: 14, equipment: 'huawei', health: 'none', now })
    expect(huawei.some((e) => e.source === 'huawei_watch')).toBe(true)
    expect(huawei.some((e) => e.source === 'health_connect')).toBe(false)
  })

  it('refuse un profil de saisie inconnu', () => {
    expect(() => personaEntries(demo, { day: 14, equipment: 'phone', now, notes: 'jamais' })).toThrow(/inconnu/)
  })

  it('refuse un matériel inconnu', () => {
    expect(() => keepForEquipment({ type: 'sleep' }, 'tablette')).toThrow(/inconnu/)
  })
})

describe('legacy (mise à jour depuis la version des testeurs d\'avant la refonte)', () => {
  it('un essai de 10 jours en cours, commencé il y a 4 jours, au format de l\'app', async () => {
    const { legacyTrial } = await import('./personaData.mjs')
    const t = legacyTrial({ now })
    expect(t.type).toBe('trial')
    expect(t.source).toBe('app_trial')
    expect(t.payload.schedule).toHaveLength(10)
    expect(t.payload.schedule.filter((d) => d.with)).toHaveLength(5)
    expect(t.payload.schedule[0].date).toBe('2026-11-05')
    expect(t.payload.endedAt).toBeNull()
    expect(Object.keys(t.payload.answers).length).toBeGreaterThan(0)
  })

  it('les Nouveautés vues sont celles d\'avant la refonte (15/11 04:35)', async () => {
    const { legacyLastSeen } = await import('./personaData.mjs')
    expect(legacyLastSeen(['2026-11-14-2335-a', '2026-11-15-0435-refonte-navigation', '2026-11-16-1230-b'])).toBe('2026-11-14-2335-a')
  })

  it('PERSONAS-OUTIL-8 : la dernière note vue est la dernière de la variante jouée (iPhone : pas une note Android)', async () => {
    const { latestSeenFor } = await import('./personaData.mjs')
    const notes = [
      { id: '2026-11-28-2230-commune' },
      { id: '2026-11-29-0100-iphone', variants: ['appstore'] },
      { id: '2026-11-29-0630-android', variants: ['play'] },
    ]
    expect(latestSeenFor(notes, 'appstore')).toBe('2026-11-29-0100-iphone')
    expect(latestSeenFor(notes, 'play')).toBe('2026-11-29-0630-android')
    expect(latestSeenFor(notes, 'sideload')).toBe('2026-11-28-2230-commune')
  })

  it('l\'accueil d\'avant : objectifs « sport » et « cycle », sans version d\'objectifs', async () => {
    const { legacyOnboarding } = await import('./personaData.mjs')
    const s = legacyOnboarding({ goals: ['sport', 'cycle'], doneAt: '2026-11-01T10:00:00.000Z' })
    expect(s.done).toBe(true)
    expect(s.goals).toEqual(['sport', 'cycle'])
    expect(s.goalsVersion).toBeUndefined()
  })
})

describe('freshOnboarding (PERSONAS-OUTIL-1)', () => {
  const doneAt = '2026-11-01T09:00:00.000Z'
  it('installation neuve après la refonte : objectifs de la refonte, version 2, que la migration laisse tels quels', () => {
    for (const [goals, want] of [[['all'], ['wellbeing', 'gut']], [['gut'], ['wellbeing', 'gut']], [['care'], ['wellbeing']], [['stress'], ['wellbeing']], [[], ['wellbeing']]]) {
      const o = freshOnboarding({ goals, doneAt })
      expect(o.goals).toEqual(want)
      expect(o.goalsVersion).toBe(2)
      expect(o.done).toBe(true)
      expect(migrateGoals(o).goals).toEqual(want)
    }
  })
  it('« Tout mesurer » note aussi son ventre (objectif Confort digestif)', () => {
    const o = freshOnboarding({ goals: ['all'], doneAt })
    const gut = (goals) => personaEntries(demo, { day: 14, equipment: 'full', goals, now }).filter((e) => e.type === 'gut').length
    expect(gut(o.goals)).toBeGreaterThan(gut(['wellbeing']))
  })
})

describe('fakeHealthStore (PERSONAS-OUTIL-9, POLISH-SIM-217)', () => {
  it('jour 1 : Health Connect (ou Santé) est sur le téléphone, accès à donner à l\'accueil', () => {
    expect(fakeHealthStore({ day: 1 })).toBe(true)
    expect(fakeHealthStore({ day: 1, health: 'on' })).toBe(true)
  })

  it('--health=none : téléphone sans Health Connect (l\'accueil dit « pas sur ce téléphone »)', () => {
    expect(fakeHealthStore({ day: 1, health: 'none' })).toBe(false)
  })

  it('après le jour 1, l\'accueil est fait : rien à simuler', () => {
    expect(fakeHealthStore({ day: 14 })).toBe(false)
  })

  it('refuse une valeur inconnue', () => {
    expect(HEALTH).toEqual(['on', 'none'])
    expect(() => fakeHealthStore({ day: 1, health: 'off' })).toThrow(/Health Connect inconnu/)
  })
})

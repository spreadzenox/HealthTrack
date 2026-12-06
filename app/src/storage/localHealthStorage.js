/**
 * Local-only health data storage (IndexedDB).
 * All user data (food, future watch/scale, wearables) is stored on the device only.
 * Survives app updates. Use Export/Import to survive reinstallation.
 *
 * Schema v2: added compound index 'source_at' for efficient connector sync queries.
 * Schema v3: added compound index 'type_at' — listEntries reads a type / source / date range through
 * the indexes instead of loading the whole store (perf D2).
 * Schema v4: added compound index 'type_subtype_at' ([type, payload.subtype, at]) — the Home cards that need
 * one daily value (resting HR, HRV) no longer read every 10-min heart-rate / SpO₂ slot (perf D2).
 * Schema v5: added store 'daily_aggregates' (hourly sums per day of steps, calories, HR and SpO₂ slots, see
 * dailyAggregates.js) — built from the entries on first analysis, entries untouched (perf D2).
 */
import { getBodySettings, setBodySettings, sanitizeBodySettings } from '../settings/bodySettings'
import { getHiddenLinks, setHiddenLinks, sanitizeHiddenLinks } from '../settings/hiddenLinks'
import { getHabits, setHabits, sanitizeHabits } from '../settings/habits'
import { storedCalorieGoal, setCalorieGoal, sanitizeCalorieGoal } from '../settings/calorieGoal'
import { companionBackup, restoreCompanion, sanitizeCompanionBackup } from '../companion/life/companionState'
import { bumpDataRevision } from './dataRevision'
import { exampleEntries, isExampleMode, readExample, waitForRealData } from './exampleMode'
import { AGG_STORE, DENSE_SERIES, markDirty, readAggregatedEntries } from './dailyAggregates'
import { APP_NAME } from '../config/brand'
import { loadFiche, saveFiche } from '../companion/studio/fiche'
import { sanitizeFiche } from '../companion/studio/traits'

const DB_NAME = 'HealthTrack'
const STORE_NAME = 'health_entries'
const DB_VERSION = 5

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
    req.onupgradeneeded = (e) => {
      const db = e.target.result
      const oldVersion = e.oldVersion

      let store
      if (oldVersion < 1) {
        store = db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true })
        store.createIndex('at', 'at', { unique: false })
        store.createIndex('type', 'type', { unique: false })
        store.createIndex('source', 'source', { unique: false })
      } else {
        store = e.target.transaction.objectStore(STORE_NAME)
      }

      // v2: compound index to quickly find entries by source within a date range
      if (oldVersion < 2 && !store.indexNames.contains('source_at')) {
        store.createIndex('source_at', ['source', 'at'], { unique: false })
      }
      // v3: same for a type within a date range (index only, entries untouched)
      if (oldVersion < 3 && !store.indexNames.contains('type_at')) {
        store.createIndex('type_at', ['type', 'at'], { unique: false })
      }
      // v4: by sub-type within a type and date range (entries without payload.subtype are simply not indexed)
      if (oldVersion < 4 && !store.indexNames.contains('type_subtype_at')) {
        store.createIndex('type_subtype_at', ['type', 'payload.subtype', 'at'], { unique: false })
      }
      // v5: agrégats des séries denses (vides : construits à la première analyse)
      if (oldVersion < 5 && !db.objectStoreNames.contains(AGG_STORE)) {
        db.createObjectStore(AGG_STORE, { keyPath: 'key' })
      }
    }
  })
}

/**
 * `subtypes` (avec `type`) : seules les entrées dont `payload.subtype` est dans la liste sont lues, par l'index
 * [type, sous-type, at].
 * @param {{ type?: string, subtypes?: string[], source?: string, since?: string, until?: string, limit?: number }} [opts]
 * @returns {Promise<Array<{ id: number, type: string, source: string, at: string, payload: object, created_at: string }>>}
 */
export async function listEntries(opts = {}) {
  if (isExampleMode()) return readExample(opts)
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const limited = (opts.limit ?? 100) <= CURSOR_MAX && !opts.subtypes && !(opts.type && opts.source)
    const reqs = opts.type && opts.subtypes
      ? opts.subtypes.map((subtype) => subtypeRead(store, { ...opts, subtype }))
      : [limited ? newestRead(store, opts, opts.limit ?? 100) : indexedRead(store, opts)]
    tx.onerror = () => reject(tx.error)
    tx.oncomplete = () => {
      let entries = reqs.flatMap((r) => r.result || [])
      // Les filtres restent appliqués : l'index ne fait que réduire ce qui est lu
      if (opts.type) entries = entries.filter((e) => e.type === opts.type)
      if (opts.subtypes) entries = entries.filter((e) => opts.subtypes.includes(e.payload?.subtype))
      if (opts.source) entries = entries.filter((e) => e.source === opts.source)
      if (opts.since) entries = entries.filter((e) => e.at >= opts.since)
      if (opts.until) entries = entries.filter((e) => e.at <= opts.until)
      entries.sort((a, b) => (b.at < a.at ? -1 : 1))
      const limit = opts.limit ?? 100
      resolve(entries.slice(0, limit))
    }
  })
}

// Borne haute d'une date ISO (aucune date réelle ne la dépasse)
const AT_MAX = '\uffff'

function subtypeRead(store, { type, subtype, since, until }) {
  return store.index('type_subtype_at').getAll(IDBKeyRange.bound([type, subtype, since ?? ''], [type, subtype, until ?? AT_MAX]))
}

// Au-delà, un getAll suivi d'un tri reste plus rapide qu'un curseur (un événement par enregistrement)
const CURSOR_MAX = 1000

/**
 * Les `limit` plus récents par un curseur à rebours sur l'index [type, at], [source, at] ou at : rien
 * au-delà n'est désérialisé (perf D2 : Repas lisait tous les repas pour en montrer 100). Seulement
 * quand un index couvre tous les filtres ; même forme `{ result }` qu'une requête getAll.
 */
function newestRead(store, { type, source, since, until }, limit) {
  const from = since ?? ''
  const to = until ?? AT_MAX
  const [index, range] = type
    ? ['type_at', IDBKeyRange.bound([type, from], [type, to])]
    : source
      ? ['source_at', IDBKeyRange.bound([source, from], [source, to])]
      : ['at', IDBKeyRange.bound(from, to)]
  const out = { result: [] }
  if (limit <= 0) return out
  const req = store.index(index).openCursor(range, 'prev')
  req.onsuccess = () => {
    const cursor = req.result
    if (!cursor) return
    out.result.push(cursor.value)
    if (out.result.length < limit) cursor.continue()
  }
  return out
}

/** Plus petite lecture couvrant les filtres : index [type, at], [source, at], at ou type ; sinon tout. */
function indexedRead(store, { type, source, since, until }) {
  const from = since ?? ''
  const to = until ?? AT_MAX
  if (type && (since || until)) return store.index('type_at').getAll(IDBKeyRange.bound([type, from], [type, to]))
  if (source && (since || until)) return store.index('source_at').getAll(IDBKeyRange.bound([source, from], [source, to]))
  if (type) return store.index('type').getAll(IDBKeyRange.only(type))
  if (source) return store.index('source').getAll(IDBKeyRange.only(source))
  if (since || until) return store.index('at').getAll(IDBKeyRange.bound(from, to))
  return store.getAll()
}

/**
 * Get the most recent 'at' timestamp for a given source (used to determine
 * the last successful sync point for connector incremental updates).
 * Returns null if no entries exist for that source.
 * @param {string} source
 * @returns {Promise<string|null>}
 */
export async function getLatestEntryAt(source) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const range = IDBKeyRange.bound([source, ''], [source, AT_MAX])
    const req = tx.objectStore(STORE_NAME).index('source_at').openCursor(range, 'prev')
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result?.value.at ?? null)
  })
}

/**
 * Jours (date locale `AAAA-MM-JJ`) où chacune de ces sources a au moins une entrée, du plus récent au plus ancien,
 * `max` jours au plus par source. Lecture par sauts : une seule entrée lue par jour et par source (curseur à rebours
 * sur [source, at] qui saute au jour d'avant), jamais toutes les notes. Sert à compter les jours d'usage de l'îlot.
 * @param {{ sources: string[], max?: number }} opts
 * @returns {Promise<string[]>} jours distincts, toutes sources confondues
 */
export async function listEntryDays({ sources = [], max = Infinity } = {}) {
  const dayOf = (at) => {
    const d = new Date(at)
    if (Number.isNaN(d.getTime())) return null
    const p = (n) => String(n).padStart(2, '0')
    return { key: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, start: new Date(d.getFullYear(), d.getMonth(), d.getDate()) }
  }
  const days = new Set()
  if (isExampleMode()) {
    for (const source of sources) {
      const own = new Set()
      for (const e of readExample({ source, limit: Infinity })) {
        const k = dayOf(e.at)?.key
        if (k && own.size < max) own.add(k)
      }
      own.forEach((k) => days.add(k))
    }
    return [...days].sort().reverse()
  }
  const db = await openDB()
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const index = tx.objectStore(STORE_NAME).index('source_at')
    tx.onerror = () => reject(tx.error)
    tx.oncomplete = () => resolve()
    for (const source of sources) {
      let found = 0
      const req = index.openCursor(IDBKeyRange.bound([source, ''], [source, AT_MAX]), 'prev')
      req.onsuccess = () => {
        const cursor = req.result
        if (!cursor) return
        const at = cursor.key[1]
        const day = dayOf(at)
        if (day) {
          days.add(day.key)
          found++
        }
        if (found >= max) return
        // Sauter au jour d'avant : la clé juste avant minuit (heure locale) du jour lu
        const before = day ? new Date(day.start.getTime() - 1).toISOString() : null
        if (before && before < at) cursor.continue([source, before])
        else cursor.continue()
      }
    }
  })
  return [...days].sort().reverse()
}

/**
 * Plus ancienne date `at` d'un type (index [type, at], une seule entrée lue), ou null. Sert à borner la période
 * proposée par le rapport médecin aux jours d'usage (POLISH-SIM-12).
 * @param {string} type
 * @returns {Promise<string|null>}
 */
export async function getFirstEntryAt(type) {
  if (isExampleMode()) return readExample({ type, limit: Infinity }).at(-1)?.at ?? null
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const range = IDBKeyRange.bound([type, ''], [type, AT_MAX])
    const req = tx.objectStore(STORE_NAME).index('type_at').openCursor(range, 'next')
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result?.value.at ?? null)
  })
}

const dedupKey = (e) => `${e.source}|${e.at}|${e.type}`

/**
 * Clés « source|at|type » déjà en base qui peuvent entrer en collision avec le lot : pour chaque source
 * du lot, seule la plage [premier at, dernier at] est lue par l'index [source, at] (perf D2 : une
 * synchro ne relit plus toute la base). Repli sur la lecture complète si une source ou une date n'est
 * pas une chaîne (clé d'index impossible).
 */
function existingDedupKeys(db, entries, now) {
  const ranges = new Map()
  let indexable = true
  for (const e of entries) {
    const at = e.at || now
    if (typeof e.source !== 'string' || typeof at !== 'string') {
      indexable = false
      break
    }
    const r = ranges.get(e.source)
    if (!r) ranges.set(e.source, { from: at, to: at })
    else {
      if (at < r.from) r.from = at
      if (at > r.to) r.to = at
    }
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const keys = new Set()
    const reads = indexable
      ? [...ranges].map(([source, { from, to }]) => store.index('source_at').getAll(IDBKeyRange.bound([source, from], [source, to])))
      : [store.getAll()]
    for (const req of reads) req.onsuccess = () => (req.result || []).forEach((e) => keys.add(dedupKey(e)))
    tx.oncomplete = () => resolve(keys)
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}

/**
 * Bulk insert entries, skipping duplicates based on (source, at, type).
 * Returns the count of actually inserted entries.
 * @param {Array<{ type: string, source: string, payload: object, at?: string }>} newEntries
 * @returns {Promise<{ inserted: number, skipped: number }>}
 */
export async function upsertEntries(newEntries) {
  await waitForRealData()
  if (!newEntries || newEntries.length === 0) return { inserted: 0, skipped: 0 }

  const db = await openDB()

  const now = new Date().toISOString()
  const existingKeys = await existingDedupKeys(db, newEntries, now)

  let inserted = 0
  let skipped = 0

  await new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAME, AGG_STORE], 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const added = []

    for (const entry of newEntries) {
      const at = entry.at || now
      const key = dedupKey({ ...entry, at })
      if (existingKeys.has(key)) {
        skipped++
        continue
      }
      const row = {
        type: entry.type,
        source: entry.source,
        payload: entry.payload || {},
        at,
        created_at: now,
      }
      store.add(row)
      added.push(row)
      existingKeys.add(key)
      inserted++
    }
    markDirty(tx.objectStore(AGG_STORE), added)

    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })

  if (inserted > 0) bumpDataRevision()
  return { inserted, skipped }
}

/**
 * Réécrit en une seule transaction (tout ou rien) les entrées d'une source : `rewrite(entries)` reçoit les
 * entrées de la source (lues par l'index [source, at]) et rend { remove: ids[], add: entrées[] }. Les entrées
 * ajoutées dont la clé (source, at, type) existe déjà, hors entrées retirées, sont ignorées.
 * @returns {Promise<{ removed: number, added: number }>}
 */
export async function rewriteSourceEntries(source, rewrite) {
  await waitForRealData()
  const db = await openDB()
  const now = new Date().toISOString()
  let removed = 0
  let added = 0
  await new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAME, AGG_STORE], 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const req = store.index('source_at').getAll(IDBKeyRange.bound([source, ''], [source, AT_MAX]))
    req.onsuccess = () => {
      const entries = req.result || []
      const { remove = [], add = [] } = rewrite(entries) || {}
      const gone = new Set(remove)
      const keys = new Set(entries.filter((e) => !gone.has(e.id)).map(dedupKey))
      // Identifiants consécutifs supprimés par plage (≈ 4× plus rapide qu'un delete par entrée)
      const ids = [...gone].sort((a, b) => a - b)
      for (let from = 0, i = 1; i <= ids.length; i++) {
        if (i < ids.length && ids[i] === ids[i - 1] + 1) continue
        store.delete(IDBKeyRange.bound(ids[from], ids[i - 1]))
        from = i
      }
      removed = ids.length
      const touched = entries.filter((e) => gone.has(e.id))
      for (const e of add) {
        const row = { type: e.type, source, payload: e.payload || {}, at: e.at || now, created_at: now }
        if (keys.has(dedupKey(row))) continue
        keys.add(dedupKey(row))
        store.add(row)
        touched.push(row)
        added++
      }
      markDirty(tx.objectStore(AGG_STORE), touched)
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
  if (removed || added) bumpDataRevision()
  return { removed, added }
}

/**
 * @param {{ type: string, source: string, payload: object, at?: string }} entry
 * @returns {Promise<number>} id
 */
export async function createEntry(entry) {
  await waitForRealData()
  const db = await openDB()
  const now = new Date().toISOString()
  const at = entry.at || now
  const row = {
    type: entry.type,
    source: entry.source,
    payload: entry.payload,
    at,
    created_at: now,
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAME, AGG_STORE], 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const req = store.add(row)
    markDirty(tx.objectStore(AGG_STORE), [row])
    req.onerror = () => reject(req.error)
    req.onsuccess = () => {
      bumpDataRevision()
      resolve(req.result)
    }
  })
}

/**
 * Count total entries in the DB (lightweight — does not load payloads via getAll;
 * uses IDBObjectStore.count() which is O(1) in most IndexedDB engines).
 * @returns {Promise<number>}
 */
export async function countAllEntries() {
  if (isExampleMode()) return exampleEntries().length
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const req = store.count()
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
  })
}

/**
 * Nombre d'entrées dont `at` est dans [since, until] (bornes incluses), par l'index `at` (ou [type, at]
 * avec `type`) : rien n'est désérialisé (perf D2 : savoir s'il reste des jours plus anciens sans les lire).
 * @param {{ type?: string, since?: string, until?: string }} [opts]
 * @returns {Promise<number>}
 */
export async function countEntries({ type, since, until } = {}) {
  if (isExampleMode()) return readExample({ type, since, until, limit: Infinity }).length
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const req = type
      ? store.index('type_at').count(IDBKeyRange.bound([type, since ?? ''], [type, until ?? AT_MAX]))
      : store.index('at').count(IDBKeyRange.bound(since ?? '', until ?? AT_MAX))
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
  })
}

/** Sources des saisies de la personne hors préfixe `app` (le fuseau horaire `app_context` est noté seul par l'app). */
const NOTE_SOURCES = ['manual', 'note', 'food_photo', 'cigarette_app']

/**
 * Vrai pour une entrée notée par la personne (repas, bien-être, ventre, poids saisi…), faux pour une mesure reçue
 * (Health Connect ou Santé, montre, téléphone, lecture du visage, météo) et pour le fuseau horaire (POLISH-SAUVEGARDE-COMPTE).
 * @param {string | undefined} source
 */
export function isUserNoteSource(source) {
  if (typeof source !== 'string' || source === 'app_context') return false
  return source === 'app' || source.startsWith('app_') || NOTE_SOURCES.includes(source)
}

/**
 * Vos notes par type (`{ food: 12, wellbeing: 30, other: 2 }`) pour les types demandés, le reste de vos notes dans
 * `other` ; jamais les mesures reçues ni le fuseau horaire (POLISH-SIM-239 : l'aperçu de la sauvegarde nomme ce qu'il
 * compte). Lu par les clés des index `source` et `type`, sans désérialiser une seule entrée (budget de lectures).
 * @param {string[]} types
 * @returns {Promise<Record<string, number>>}
 */
export async function countUserNotesByType(types = []) {
  const counts = {}
  const add = (key, n) => { if (n > 0) counts[key] = (counts[key] || 0) + n }
  if (isExampleMode()) {
    for (const e of exampleEntries()) if (isUserNoteSource(e.source)) add(types.includes(e.type) ? e.type : 'other', 1)
    return counts
  }
  const db = await openDB()
  const store = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME)
  const keys = (index, range) => new Promise((resolve, reject) => {
    const req = store.index(index).getAllKeys(range)
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
  })
  const ranges = [IDBKeyRange.only('app'), IDBKeyRange.bound('app_', 'app_\uffff'), ...NOTE_SOURCES.map((s) => IDBKeyRange.only(s))]
  const [contextKeys, ...noteKeys] = await Promise.all([keys('source', IDBKeyRange.only('app_context')), ...ranges.map((r) => keys('source', r))])
  const notes = new Set(noteKeys.flat())
  for (const k of contextKeys) notes.delete(k)
  let named = 0
  const byType = await Promise.all(types.map((t) => keys('type', IDBKeyRange.only(t))))
  types.forEach((t, i) => {
    const n = byType[i].reduce((acc, k) => acc + (notes.has(k) ? 1 : 0), 0)
    add(t, n)
    named += n
  })
  add('other', notes.size - named)
  return counts
}

/** Séries lues dans les agrégats : « type » (toutes ses entrées) ou « type:sous-type ». */
const AGGREGATED = new Set(DENSE_SERIES.map((s) => s.key))

/** Limites de `listEntriesForAnalysis` (les N plus récentes par type, ou par sous-type). */
export const ANALYSIS_LIMITS = {
  types: {
    wellbeing: 2000,
    food: 2000,
    sleep: 500,
    activity: 500,
    cigarette: 2000,
    // Lecture du visage : ≈ 50 rafales par jour, l'humeur estimée jour par jour (mood/faceMoodDays.js) en lit ~6 mois.
    face_burst: 10000,
    // Habitudes : une réponse par habitude et par jour (5 habitudes sur un an et demi).
    habit: 3000,
  },
  subtypes: {
    heart_rate: { '*': 1000 },
  },
  default: 1000,
}

/**
 * Load all entries for analysis/ML, loading each type independently so that
 * high-frequency types (e.g. heart_rate) cannot crowd out lower-frequency
 * types (e.g. wellbeing, sleep, food) due to a shared entry cap.
 *
 * Séries denses (pas, calories, FC instantanée, SpO₂ : `DENSE_SERIES`) : tout l'historique, en sommes
 * horaires lues dans les agrégats journaliers (dailyAggregates.js), plus jamais en entrées brutes.
 *
 * Per-type limits for the rest (most-recent N entries of that type, `ANALYSIS_LIMITS`):
 *   - heart_rate: per sub-type (index [type, sous-type, at]) — 1000 (FC au repos, VFC : une par jour) ;
 *                 les entrées sans sous-type (absentes de l'index) ne sont pas lues : le moteur d'analyse
 *                 ne s'en sert pas
 *   - wellbeing:  2000
 *   - food:       2000
 *   - sleep:      500
 *   - activity:   500
 *   - calories:   500
 *   - cigarette:  2000
 *   - default:    1000  (any future types)
 *
 * @returns {Promise<Array<{ id: number, type: string, source: string, at: string, payload: object, created_at: string }>>}
 */
export async function listEntriesForAnalysis() {
  if (isExampleMode()) return readExample({ limit: Infinity })
  const { types: TYPE_LIMITS, subtypes: SUBTYPE_LIMITS, default: DEFAULT_LIMIT } = ANALYSIS_LIMITS

  const db = await openDB()
  const store = () => db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME)
  const request = (req) =>
    new Promise((resolve, reject) => {
      req.onerror = () => reject(req.error)
      req.onsuccess = () => resolve(req.result)
    })

  // Types présents : clés uniques de l'index 'type', sans lire les entrées
  const types = await new Promise((resolve, reject) => {
    const found = []
    const req = store().index('type').openKeyCursor(null, 'nextunique')
    req.onerror = () => reject(req.error)
    req.onsuccess = () => {
      const cursor = req.result
      if (!cursor) return resolve(found)
      found.push(cursor.key)
      cursor.continue()
    }
  })

  /**
   * Les `limit` plus récentes d'une plage de l'index `indexName` (clés [..., at]) : tout si la plage est
   * assez petite, sinon date de la N-ième (clés seules) puis lecture de cette date à la fin de la plage.
   */
  const newest = async (indexName, lower, upper, limit) => {
    const range = IDBKeyRange.bound(lower, upper)
    const count = await request(store().index(indexName).count(range))
    if (count === 0) return []
    if (count <= limit) return request(store().index(indexName).getAll(range))
    const nth = await new Promise((resolve, reject) => {
      const req = store().index(indexName).openKeyCursor(range, 'prev')
      let skipped = false
      req.onerror = () => reject(req.error)
      req.onsuccess = () => {
        const cursor = req.result
        if (!cursor) return resolve(null)
        if (!skipped && limit > 1) {
          skipped = true
          return cursor.advance(limit - 1)
        }
        resolve(cursor.key)
      }
    })
    if (!nth) return request(store().index(indexName).getAll(range))
    return request(store().index(indexName).getAll(IDBKeyRange.bound(nth, upper)))
  }
  const keepNewest = (entries, limit) => {
    entries.sort((a, b) => (b.at < a.at ? -1 : 1))
    return entries.slice(0, limit)
  }

  // Sous-types présents d'un type : un saut de curseur par sous-type (clés seules)
  const subtypesOf = (type) =>
    new Promise((resolve, reject) => {
      const found = []
      const req = store().index('type_subtype_at').openKeyCursor(IDBKeyRange.bound([type], [type, []]))
      req.onerror = () => reject(req.error)
      req.onsuccess = () => {
        const cursor = req.result
        if (!cursor) return resolve(found)
        const sub = cursor.key[1]
        found.push(sub)
        cursor.continue([type, sub, []])
      }
    })

  const bySubtype = async (type, limits) => {
    const subs = (await subtypesOf(type)).filter((sub) => !AGGREGATED.has(`${type}:${sub}`))
    const parts = await Promise.all(subs.map(async (sub) => {
      const limit = Object.hasOwn(limits, sub) ? limits[sub] : limits['*']
      return keepNewest(await newest('type_subtype_at', [type, sub, ''], [type, sub, AT_MAX], limit), limit)
    }))
    return parts.flat()
  }

  const perType = await Promise.all(types.map(async (type) => {
    if (AGGREGATED.has(type)) return []
    if (SUBTYPE_LIMITS[type]) return bySubtype(type, SUBTYPE_LIMITS[type])
    const limit = TYPE_LIMITS[type] ?? DEFAULT_LIMIT
    return keepNewest(await newest('type_at', [type, ''], [type, AT_MAX], limit), limit)
  }))
  return perType.flat().concat(await readAggregatedEntries(db, STORE_NAME))
}

/**
 * Delete one entry by id (no-op if it does not exist).
 * @param {number} id
 * @returns {Promise<void>}
 */
export async function deleteEntry(id) {
  await waitForRealData()
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAME, AGG_STORE], 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.get(id).onsuccess = (e) => {
      if (e.target.result) markDirty(tx.objectStore(AGG_STORE), [e.target.result])
      store.delete(id)
    }
    tx.oncomplete = () => {
      bumpDataRevision()
      resolve()
    }
    tx.onerror = () => reject(tx.error)
  })
}

/**
 * Efface toutes les entrées et les agrégats (« Supprimer toutes mes données », VC-10). La base et ses index
 * restent en place : l'app continue de fonctionner, vide.
 * @returns {Promise<number>} nombre d'entrées effacées
 */
export async function deleteAllEntries() {
  await waitForRealData()
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAME, AGG_STORE], 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    let count = 0
    store.count().onsuccess = (e) => {
      count = e.target.result
      store.clear()
      tx.objectStore(AGG_STORE).clear()
    }
    tx.oncomplete = () => {
      bumpDataRevision()
      resolve(count)
    }
    tx.onerror = () => reject(tx.error)
  })
}

/**
 * Modify an app entry in place: only `payload` and `at` can change (type, source, id and
 * created_at are kept). Stamps `updated_at`. Rejects if the entry does not exist.
 * @param {number} id
 * @param {{ payload?: object, at?: string }} changes
 * @returns {Promise<void>}
 */
export async function updateEntry(id, changes = {}) {
  await waitForRealData()
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAME, AGG_STORE], 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    let missing = false
    const req = store.get(id)
    req.onsuccess = () => {
      const row = req.result
      if (!row) {
        missing = true
        return
      }
      const before = { ...row }
      if (changes.payload !== undefined) row.payload = changes.payload
      if (changes.at) row.at = changes.at
      row.updated_at = new Date().toISOString()
      store.put(row)
      markDirty(tx.objectStore(AGG_STORE), [before, row])
    }
    tx.oncomplete = () => {
      if (missing) return reject(new Error('Entrée introuvable'))
      bumpDataRevision()
      resolve()
    }
    tx.onerror = () => reject(tx.error)
  })
}

/**
 * Export ALL entries as JSON string (for download / backup).
 * No per-type limit here: a backup must never silently drop old data.
 * Le profil saisi dans l'app (sexe, année, taille, activité) est joint s'il existe.
 * @returns {Promise<string>}
 */
export async function exportToJson() {
  const db = await openDB()
  const entries = await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const req = tx.objectStore(STORE_NAME).getAll()
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result || [])
  })
  entries.sort((a, b) => (b.at < a.at ? -1 : 1))
  const backup = { version: 1, exportedAt: new Date().toISOString(), entries }
  const profile = getBodySettings()
  if (Object.keys(profile).length > 0) backup.profile = profile
  const hiddenLinks = getHiddenLinks()
  if (hiddenLinks.length > 0) backup.hiddenLinks = hiddenLinks
  const habits = getHabits()
  if (habits.length > 0) backup.habits = habits
  // R29-REPAS-CALORIES : compter ou non, et le repère (absent tant que rien n'est choisi)
  const calorieGoal = storedCalorieGoal()
  if (calorieGoal) backup.calorieGoal = calorieGoal
  // Lot VIE : le nom du compagnon et les moments déjà vécus (rencontre, jour 7), pour ne pas les rejouer
  const companion = companionBackup()
  if (companion) backup.companion = companion
  // Fiche de style de Pilou (double numérique, étape 14) : absente pour le Pilou d'origine
  const pilou = await loadFiche()
  if (pilou) backup.pilou = pilou
  return JSON.stringify(backup, null, 2)
}

const NOT_A_BACKUP = `Ce fichier n'est pas une sauvegarde ${APP_NAME} (aucune entrée reconnue).`

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim() !== ''
}

/** Normalise une entrée de sauvegarde ; renvoie null si elle est illisible. */
function normalizeBackupEntry(e, now) {
  if (!e || typeof e !== 'object' || Array.isArray(e)) return null
  if (!isNonEmptyString(e.type) || !isNonEmptyString(e.source)) return null
  // Sans date fiable, l'entrée fausserait les analyses (elle tomberait « aujourd'hui »).
  if (!isNonEmptyString(e.at) || Number.isNaN(new Date(e.at).getTime())) return null
  let payload = e.payload
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload)
    } catch {
      payload = {}
    }
  }
  if (!payload || typeof payload !== 'object') payload = {}
  const row = {
    type: e.type,
    source: e.source,
    payload,
    at: e.at,
    created_at: isNonEmptyString(e.created_at) ? e.created_at : now,
  }
  if (e.updated_at) row.updated_at = e.updated_at
  return row
}

/**
 * Lit et vérifie un fichier de sauvegarde, sans rien écrire (aperçu avant import).
 * Accepte le format actuel `{ version, exportedAt, entries, profile? }` et l'ancien tableau nu.
 * @param {string} json
 * @returns {{ entries: object[], invalid: number, exportedAt: string|null, firstAt: string|null, lastAt: string|null,
 *   byType: Record<string, number>, profile: object|null, hiddenLinks: string[] }}
 * @throws si le JSON est illisible ou ne ressemble pas à une sauvegarde HealthTrack
 */
export function parseBackup(json) {
  let data
  try {
    data = JSON.parse(json)
  } catch {
    throw new Error('Fichier JSON invalide')
  }
  const raw = Array.isArray(data) ? data : data && typeof data === 'object' ? data.entries : undefined
  if (!Array.isArray(raw)) throw new Error(NOT_A_BACKUP)

  const now = new Date().toISOString()
  const entries = []
  const byType = {}
  let firstAt = null
  let lastAt = null
  let firstMs = Infinity
  let lastMs = -Infinity
  for (const e of raw) {
    const row = normalizeBackupEntry(e, now)
    if (!row) continue
    entries.push(row)
    byType[row.type] = (byType[row.type] || 0) + 1
    const ms = new Date(row.at).getTime()
    if (ms < firstMs) {
      firstMs = ms
      firstAt = row.at
    }
    if (ms > lastMs) {
      lastMs = ms
      lastAt = row.at
    }
  }
  if (raw.length > 0 && entries.length === 0) throw new Error(NOT_A_BACKUP)

  const exportedAt = !Array.isArray(data) && isNonEmptyString(data.exportedAt) ? data.exportedAt : null
  const cleanProfile = Array.isArray(data) ? {} : sanitizeBodySettings(data.profile)
  const profile = Object.keys(cleanProfile).length > 0 ? cleanProfile : null
  const hiddenLinks = Array.isArray(data) ? [] : sanitizeHiddenLinks(data.hiddenLinks)
  const habits = Array.isArray(data) ? [] : sanitizeHabits(data.habits)
  const calorieGoal = !Array.isArray(data) && data.calorieGoal && typeof data.calorieGoal === 'object' ? data.calorieGoal : null
  const companion = Array.isArray(data) ? null : sanitizeCompanionBackup(data.companion)
  const pilou = Array.isArray(data) ? null : sanitizeFiche(data.pilou)
  return { entries, invalid: raw.length - entries.length, exportedAt, firstAt, lastAt, byType, profile, hiddenLinks, habits, calorieGoal, companion, pilou }
}

/**
 * Restaure le profil d'une sauvegarde. Remplacer : le profil du fichier remplace l'actuel.
 * Ajouter : il ne complète que les champs vides (ce qui est saisi sur l'appareil prime).
 * @returns {boolean} true si le profil a changé
 */
function restoreProfile(profile, merge) {
  if (!profile) return false
  try {
    const current = getBodySettings()
    const next = merge ? { ...profile, ...current } : profile
    if (JSON.stringify(sanitizeBodySettings(next)) === JSON.stringify(current)) return false
    setBodySettings(next)
    return true
  } catch {
    return false
  }
}

/** Restaure la fiche de Pilou d'une sauvegarde ; un ancien fichier sans fiche ne change rien. */
async function restorePilou(pilou, merge) {
  if (!pilou) return
  try {
    if (merge && (await loadFiche())) return
    await saveFiche(pilou)
  } catch { /* la fiche n'empêche jamais l'import des saisies */ }
}

/**
 * Import entries from a previously exported JSON.
 * Le fichier est vérifié avant toute écriture : un mauvais fichier ou une sauvegarde vide
 * n'efface jamais les données existantes.
 * @param {string} json
 * @param {{ merge?: boolean }} [opts] - merge=true : ajoute seulement les entrées absentes
 *   (même source, date et type) ; sinon remplace tout
 * @returns {Promise<{ imported: number, skipped: number, invalid: number, profileRestored: boolean }>}
 */
export async function importFromJson(json, opts = {}) {
  await waitForRealData()
  const { entries, invalid, profile, hiddenLinks, habits, calorieGoal, companion, pilou } = parseBackup(json)
  if (entries.length === 0) return { imported: 0, skipped: 0, invalid, profileRestored: false }

  const db = await openDB()
  const existingKeys = opts.merge
    ? await new Promise((resolve, reject) => {
        const req = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll()
        req.onerror = () => reject(req.error)
        req.onsuccess = () => resolve(new Set((req.result || []).map((e) => `${e.source}|${e.at}|${e.type}`)))
      })
    : null

  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAME, AGG_STORE], 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const agg = tx.objectStore(AGG_STORE)
    // Tout remplacer : agrégats effacés (avec leur état), reconstruits à la prochaine analyse
    if (!opts.merge) {
      store.clear()
      agg.clear()
    }
    const added = []
    let imported = 0
    let skipped = 0
    for (const row of entries) {
      if (existingKeys?.has(`${row.source}|${row.at}|${row.type}`)) {
        skipped++
        continue
      }
      store.add(row)
      if (opts.merge) added.push(row)
      imported++
    }
    markDirty(agg, added)
    tx.oncomplete = () => {
      if (imported > 0 || !opts.merge) bumpDataRevision()
      // I86 : liens masqués du fichier (remplacer : ceux du fichier ; ajouter : réunis) ; ancien fichier : rien ne change
      if (hiddenLinks.length > 0) setHiddenLinks(opts.merge ? [...getHiddenLinks(), ...hiddenLinks] : hiddenLinks)
      // Habitudes suivies (refonte étape 4), même règle ; l'habitude libre de l'appareil prime à l'ajout
      if (habits.length > 0) setHabits(opts.merge ? [...getHabits(), ...habits] : habits)
      // Calories du jour : remplacer → le réglage du fichier ; ajouter → celui de l'appareil prime s'il existe
      if (calorieGoal && (!opts.merge || !storedCalorieGoal())) setCalorieGoal(sanitizeCalorieGoal(calorieGoal))
      // Compagnon (lot VIE) : ce qui est vécu sur ce téléphone prime ; ancien fichier : rien ne change
      restoreCompanion(companion)
      const profileRestored = restoreProfile(profile, opts.merge)
      // Fiche de Pilou (étape 14), même règle : remplacer → celle du fichier ; ajouter → celle de l'appareil prime
      restorePilou(pilou, opts.merge).then(() => resolve({ imported, skipped, invalid, profileRestored }))
    }
    tx.onerror = () => reject(tx.error)
  })
}

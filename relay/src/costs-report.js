/**
 * Synthèse des coûts du relais sur les journaux Cloud Logging : aucun accès réseau, seulement des comptes.
 * Entrées : événements `analyze`, `bench` et `pilou_style` (les requêtes), `usage` (les jetons facturés de chaque
 * appel au modèle), `gold_fallback` et `integrity` (l’origine de chaque installation). Sortie : totaux par période,
 * par origine regroupée et par modèle, coût par jour, derniers secours Gold et 250 requêtes récentes.
 * Vie privée : l’empreinte d’installation complète sert uniquement à compter les installations distinctes ; seuls
 * ses six premiers caractères sortent, et aucun champ libre (message, adresse, texte) n’est repris.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const DAY_MS = 86_400_000
const DEFAULT_LIMITS = { goldMonthlyEur: 15, stopMonthlyEur: 19, gcpCreditMonthlyEur: 9.11 }

const num = (v) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}
const tokenCount = (v) => Math.max(0, Math.round(num(v)))
const round5 = (v) => Number(v.toFixed(5))
const round4 = (v) => Number(v.toFixed(4))
const round1 = (v) => Number(v.toFixed(1))

function nowMs(value) {
  if (value === undefined || value === null) return Date.now()
  if (typeof value === 'function') return nowMs(value())
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? parsed : Date.now()
}

function positiveInt(value, fallback) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : fallback
}

function limitValue(value, fallback) {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

function tokensOf(p) {
  return {
    input: tokenCount(p?.input),
    cached: tokenCount(p?.cached),
    thinking: tokenCount(p?.thinking),
    output: tokenCount(p?.output),
  }
}

function mappedOrigin(origin) {
  return origin === 'android' || origin === 'ios' ? 'phone' : origin
}

function periodReport(rows, startMs) {
  const inPeriod = rows.filter((r) => r.ts >= startMs)
  let eurRaw = 0
  const byModelMap = new Map()
  const byOriginMap = new Map()
  const originSums = {
    phone: { eur: 0, calls: 0 },
    testlab: { eur: 0, calls: 0 },
    ci: { eur: 0, calls: 0 },
    bench: { eur: 0, calls: 0 },
  }

  for (const row of inPeriod) {
    eurRaw += row.eur
    const origin = mappedOrigin(row.origin)
    if (originSums[origin]) {
      originSums[origin].eur += row.eur
      originSums[origin].calls += 1
    }
    if (!byOriginMap.has(origin)) byOriginMap.set(origin, { origin, calls: 0, eurRaw: 0, installs: new Set() })
    const originRow = byOriginMap.get(origin)
    originRow.calls += 1
    originRow.eurRaw += row.eur
    if (row.fullInstall) originRow.installs.add(row.fullInstall)

    if (!byModelMap.has(row.model)) {
      byModelMap.set(row.model, {
        model: row.model,
        calls: 0,
        eurRaw: 0,
        tokens: { input: 0, cached: 0, thinking: 0, output: 0 },
      })
    }
    const modelRow = byModelMap.get(row.model)
    modelRow.calls += 1
    modelRow.eurRaw += row.eur
    modelRow.tokens.input += row.tokens.input
    modelRow.tokens.cached += row.tokens.cached
    modelRow.tokens.thinking += row.tokens.thinking
    modelRow.tokens.output += row.tokens.output
  }

  const byModel = [...byModelMap.values()]
    .sort((a, b) => b.eurRaw - a.eurRaw || (a.model < b.model ? -1 : a.model > b.model ? 1 : 0))
    .map((row) => ({
      model: row.model,
      calls: row.calls,
      eur: round5(row.eurRaw),
      avgEur: row.calls > 0 ? round4(row.eurRaw / row.calls) : 0,
      tokens: row.tokens,
      cacheHitPct: row.tokens.input > 0 ? round1((row.tokens.cached * 100) / row.tokens.input) : 0,
    }))

  const byOrigin = [...byOriginMap.values()]
    .filter((row) => row.calls > 0)
    .sort((a, b) => b.eurRaw - a.eurRaw || (a.origin < b.origin ? -1 : a.origin > b.origin ? 1 : 0))
    .map((row) => ({
      origin: row.origin,
      calls: row.calls,
      eur: round5(row.eurRaw),
      sharePct: eurRaw > 0 ? round1((row.eurRaw * 100) / eurRaw) : 0,
      uniqueInstalls: row.origin === 'bench' ? 0 : row.installs.size,
    }))

  return {
    eur: round5(eurRaw),
    calls: inPeriod.length,
    phoneEur: round5(originSums.phone.eur),
    phoneCalls: originSums.phone.calls,
    testlabEur: round5(originSums.testlab.eur),
    testlabCalls: originSums.testlab.calls,
    ciEur: round5(originSums.ci.eur),
    ciCalls: originSums.ci.calls,
    benchEur: round5(originSums.bench.eur),
    benchCalls: originSums.bench.calls,
    byModel,
    byOrigin,
  }
}

function fallbacksReport(fallbacks, startMs) {
  const inPeriod = fallbacks.filter((f) => f.ts >= startMs)
  const groups = new Map()
  let timeouts = 0
  for (const f of inPeriod) {
    if (f.reason === 'timeout') timeouts += 1
    const key = JSON.stringify([f.reason, f.status])
    if (!groups.has(key)) groups.set(key, { reason: f.reason, status: f.status, count: 0 })
    groups.get(key).count += 1
  }
  const byReason = [...groups.values()].sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count
    const ra = String(a.reason ?? '')
    const rb = String(b.reason ?? '')
    if (ra !== rb) return ra < rb ? -1 : 1
    const sa = String(a.status ?? '')
    const sb = String(b.status ?? '')
    return sa < sb ? -1 : sa > sb ? 1 : 0
  })
  return { total: inPeriod.length, timeouts, byReason }
}

/**
 * Totaux de coût sur une fenêtre glissante et le mois civil.
 * @param {Array<object>} entries lignes de `gcloud logging read --format=json`, ou objets plats équivalents
 * @param {{ now?: number | Date | string, windowDays?: number, retentionDays?: number,
 *   limits?: { goldMonthlyEur?: number, stopMonthlyEur?: number, gcpCreditMonthlyEur?: number } }} [options]
 */
export function buildCostsReport(entries, options = {}) {
  const now = nowMs(options.now)
  const windowDays = positiveInt(options.windowDays ?? 30, 30)
  const retentionDays = (() => {
    const n = Number(options.retentionDays ?? 30)
    return Number.isFinite(n) && n >= 0 ? Math.trunc(n) : 30
  })()
  const limitsIn = options.limits ?? {}
  const limits = {
    goldMonthlyEur: limitValue(limitsIn.goldMonthlyEur, DEFAULT_LIMITS.goldMonthlyEur),
    stopMonthlyEur: limitValue(limitsIn.stopMonthlyEur, DEFAULT_LIMITS.stopMonthlyEur),
    gcpCreditMonthlyEur: limitValue(limitsIn.gcpCreditMonthlyEur, DEFAULT_LIMITS.gcpCreditMonthlyEur),
  }

  const list = Array.isArray(entries) ? entries : []
  const parsed = []
  for (const entry of list) {
    if (!entry || typeof entry !== 'object') continue
    const ts = typeof entry.timestamp === 'number' ? entry.timestamp : Date.parse(entry.timestamp)
    if (!Number.isFinite(ts)) continue
    const p = entry.jsonPayload ?? entry
    if (!p || typeof p !== 'object') continue
    parsed.push({ ts, p })
  }

  // Origine par empreinte complète, d’après tous les événements d’intégrité de la fenêtre lue.
  const integrity = new Map()
  for (const { p } of parsed) {
    if (p.event !== 'integrity' || !p.install) continue
    const key = String(p.install)
    if (!integrity.has(key)) integrity.set(key, { ci: false, testlab: false, ios: false })
    const flags = integrity.get(key)
    if (p.ci === true) flags.ci = true
    if (p.testlab === true || p.testnet === true) flags.testlab = true
    if (p.platform === 'ios' || p.status === 'not_android' || String(p.status ?? '').startsWith('attest_')) flags.ios = true
  }

  const requests = []
  for (const { ts, p } of parsed) {
    const isBench = p.event === 'bench'
    const isPilou = p.event === 'pilou_style'
    const isAnalyze = p.event === 'analyze' && p.unreadable !== true
    if (!isBench && !isPilou && !isAnalyze) continue
    const installFlags = p.install ? integrity.get(String(p.install)) : undefined
    let origin
    if (isBench) origin = 'bench'
    else if (p.ci === true || installFlags?.ci) origin = 'ci'
    else if (installFlags?.testlab) origin = 'testlab'
    else if (installFlags?.ios) origin = 'ios'
    else origin = 'android'
    requests.push({
      ts,
      origin,
      kind: isPilou ? 'pilou' : String(p.kind ?? 'photo'),
      tier: isPilou ? 'free' : String(p.tier ?? 'free'),
      served: isPilou ? 'lite' : String(p.served ?? 'lite'),
      model: String(p.model ?? 'inconnu'),
      location: String(p.location ?? '—'),
      eur: num(p.eur),
      ms: num(p.ms),
      installShort: p.install ? String(p.install).slice(0, 6) : null,
      fullInstall: p.install ? String(p.install) : null,
      tokens: { input: 0, cached: 0, thinking: 0, output: 0 },
      usageEur: undefined,
      hasUsage: false,
    })
  }
  requests.sort((a, b) => a.ts - b.ts)

  const usages = parsed
    .filter(({ p }) => p.event === 'usage')
    .map(({ ts, p }) => ({
      ts,
      model: String(p.model ?? 'inconnu'),
      tokens: tokensOf(p),
      eur: p.eur !== undefined ? num(p.eur) : undefined,
      consumed: false,
    }))
    .sort((a, b) => a.ts - b.ts)

  // Chaque requête prend l’usage non consommé du même modèle le plus proche dans [requête − 5 s, requête + 1 s].
  let usageStart = 0
  for (const req of requests) {
    while (usageStart < usages.length && usages[usageStart].ts < req.ts - 5000) usageStart += 1
    let best = null
    for (let i = usageStart; i < usages.length && usages[i].ts <= req.ts + 1000; i += 1) {
      const usage = usages[i]
      if (usage.consumed || usage.model !== req.model) continue
      const diff = Math.abs(usage.ts - req.ts)
      if (!best || diff < best.diff || (diff === best.diff && usage.ts < best.usage.ts)) best = { usage, diff }
    }
    if (best) {
      best.usage.consumed = true
      req.hasUsage = true
      req.tokens = best.usage.tokens
      if (best.usage.eur !== undefined) req.usageEur = best.usage.eur
    }
  }

  // Coût compté d’une requête : celui de son usage apparié s’il est journalisé, sinon son propre coût journalisé.
  const requestRows = requests.map((req) => ({
    ts: req.ts,
    origin: req.origin,
    model: req.model,
    eur: req.usageEur !== undefined ? req.usageEur : req.eur,
    tokens: req.tokens,
    fullInstall: req.fullInstall,
  }))

  // Usages facturés restants (par exemple Gold payé puis repli sur Lite) : ils comptent aussi dans les totaux.
  const orphanRows = []
  for (const usage of usages) {
    if (usage.consumed) continue
    const following = requests.find((r) => r.ts >= usage.ts && r.ts <= usage.ts + 35_000)
    orphanRows.push({
      ts: usage.ts,
      origin: following?.origin ?? 'android',
      model: usage.model,
      eur: usage.eur !== undefined ? usage.eur : 0,
      tokens: usage.tokens,
      fullInstall: null,
    })
  }

  const rows = [...requestRows, ...orphanRows]

  const nowDate = new Date(now)
  const todayStart = Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth(), nowDate.getUTCDate())
  const monthStart = Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth(), 1)
  const last7Start = now - 7 * DAY_MS
  const last30Start = now - windowDays * DAY_MS

  const periods = {
    today: periodReport(rows, todayStart),
    last7d: periodReport(rows, last7Start),
    month: periodReport(rows, monthStart),
    last30d: periodReport(rows, last30Start),
  }

  const dayMap = new Map()
  for (const row of rows) {
    if (row.ts < last30Start) continue
    const day = new Date(row.ts).toISOString().slice(0, 10)
    if (!dayMap.has(day)) {
      dayMap.set(day, {
        day,
        eurRaw: 0,
        phoneEurRaw: 0,
        testlabEurRaw: 0,
        ciEurRaw: 0,
        benchEurRaw: 0,
        calls: 0,
        byModelRaw: new Map(),
      })
    }
    const entry = dayMap.get(day)
    entry.eurRaw += row.eur
    entry.calls += 1
    const origin = mappedOrigin(row.origin)
    if (origin === 'phone') entry.phoneEurRaw += row.eur
    else if (origin === 'testlab') entry.testlabEurRaw += row.eur
    else if (origin === 'ci') entry.ciEurRaw += row.eur
    else if (origin === 'bench') entry.benchEurRaw += row.eur
    entry.byModelRaw.set(row.model, (entry.byModelRaw.get(row.model) ?? 0) + row.eur)
  }
  const byDay = [...dayMap.values()]
    .sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0))
    .map((entry) => {
      const byModel = {}
      const models = [...entry.byModelRaw.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
      for (const [model, eur] of models) byModel[model] = round5(eur)
      return {
        day: entry.day,
        eur: round5(entry.eurRaw),
        phoneEur: round5(entry.phoneEurRaw),
        testlabEur: round5(entry.testlabEurRaw),
        ciEur: round5(entry.ciEurRaw),
        benchEur: round5(entry.benchEurRaw),
        calls: entry.calls,
        byModel,
      }
    })

  const fallbacksAll = parsed
    .filter(({ p }) => p.event === 'gold_fallback')
    .map(({ ts, p }) => ({
      ts,
      reason: p.reason === undefined || p.reason === null ? null : String(p.reason),
      status: p.status ?? null,
    }))

  const recentRequests = [...requests]
    .filter((req) => req.ts >= last30Start)
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 250)
    .map((req) => ({
      ts: new Date(req.ts).toISOString(),
      origin: req.origin,
      kind: req.kind,
      tier: req.tier,
      served: req.served,
      model: req.model,
      location: req.location,
      eur: round5(req.eur),
      ms: req.ms,
      install: req.installShort,
      tokens: req.tokens,
    }))

  return {
    generatedAt: new Date(now).toISOString(),
    windowDays,
    retentionDays,
    monthKey: new Date(now).toISOString().slice(0, 7),
    limits,
    periods,
    byDay,
    fallbacks: {
      month: fallbacksReport(fallbacksAll, monthStart),
      last30d: fallbacksReport(fallbacksAll, last30Start),
    },
    requests: recentRequests,
  }
}

function parseArgs(argv) {
  const args = {}
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (!arg.startsWith('--')) continue
    const eq = arg.indexOf('=')
    if (eq > 2) {
      args[arg.slice(2, eq)] = arg.slice(eq + 1)
    } else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
      args[arg.slice(2)] = argv[i + 1]
      i += 1
    } else {
      args[arg.slice(2)] = true
    }
  }
  return args
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = parseArgs(process.argv.slice(2))
  if (!args.in || !args.out) {
    console.error('Usage : node costs-report.js --in <logs.json> --out <costs-report.json> [--days <jours>] [--retention <jours>]')
    process.exitCode = 1
  } else {
    const raw = readFileSync(String(args.in), 'utf8')
    const entries = raw.trim() ? JSON.parse(raw) : []
    const retention = Number(args.retention ?? 30)
    const report = buildCostsReport(entries, {
      windowDays: positiveInt(args.days ?? 30, 30),
      retentionDays: Number.isFinite(retention) && retention >= 0 ? Math.trunc(retention) : 30,
    })
    writeFileSync(String(args.out), `${JSON.stringify(report, null, 2)}\n`)
  }
}

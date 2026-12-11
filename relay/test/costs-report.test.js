import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildCostsReport } from '../src/costs-report.js'

const NOW = Date.UTC(2026, 11, 11, 21, 30, 0)
const iso = (ms) => new Date(ms).toISOString()
const wrapped = (timestamp, payload) => ({ timestamp, jsonPayload: payload })
const flat = (timestamp, payload) => ({ timestamp, ...payload })

test('origines : android, ios, testlab (testnet ou testlab), ci, bench, et regroupement phone', () => {
  const at = (min) => iso(Date.UTC(2026, 11, 11, 8, min))
  const entries = [
    wrapped(at(0), { event: 'integrity', install: 'a11111111111', status: 'passed' }),
    wrapped(at(0), { event: 'integrity', install: 'b22222222222', status: 'not_android', platform: 'ios' }),
    wrapped(at(0), { event: 'integrity', install: 'b33333333333', status: 'attest_passed' }),
    wrapped(at(0), { event: 'integrity', install: 'c44444444444', status: 'passed', testnet: true }),
    wrapped(at(0), { event: 'integrity', install: 'c55555555555', status: 'passed', testlab: true }),
    wrapped(at(0), { event: 'integrity', install: 'd66666666666', status: 'missing', ci: true }),
    wrapped(at(1), { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', tier: 'free', served: 'lite', location: 'eu', eur: 0.01, ms: 100, install: 'a11111111111' }),
    wrapped(at(2), { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', tier: 'free', served: 'lite', location: 'eu', eur: 0.02, ms: 100, install: 'b22222222222' }),
    wrapped(at(3), { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', tier: 'free', served: 'lite', location: 'eu', eur: 0.03, ms: 100, install: 'b33333333333' }),
    wrapped(at(4), { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', tier: 'free', served: 'lite', location: 'eu', eur: 0.04, ms: 100, install: 'c44444444444' }),
    wrapped(at(5), { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', tier: 'free', served: 'lite', location: 'eu', eur: 0.05, ms: 100, install: 'c55555555555' }),
    wrapped(at(6), { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', tier: 'free', served: 'lite', location: 'eu', eur: 0.06, ms: 100, install: 'd66666666666' }),
    wrapped(at(7), { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', tier: 'free', served: 'lite', location: 'eu', eur: 0.07, ms: 100, install: 'e77777777777', ci: true }),
    wrapped(at(8), { event: 'bench', kind: 'photo', model: 'gemini-4-hydrogen', tier: 'gold', served: 'gold', location: 'eu', eur: 0.08, ms: 100 }),
    wrapped(at(9), { event: 'pilou_style', model: 'gemini-3.5-flash-lite', location: 'eu', eur: 0.09, ms: 100 }),
    wrapped(at(10), { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', eur: 99, unreadable: true, install: 'a11111111111' }),
  ]
  const report = buildCostsReport(entries, { now: NOW })
  const originByInstall = Object.fromEntries(report.requests.map((r) => [r.install ?? 'sans-install', r]))
  assert.equal(originByInstall.a11111.origin, 'android')
  assert.equal(originByInstall.b22222.origin, 'ios')
  assert.equal(originByInstall.b33333.origin, 'ios')
  assert.equal(originByInstall.c44444.origin, 'testlab')
  assert.equal(originByInstall.c55555.origin, 'testlab')
  assert.equal(originByInstall.d66666.origin, 'ci')
  assert.equal(originByInstall.e77777.origin, 'ci')
  assert.equal(report.requests.filter((r) => r.origin === 'bench').length, 1)
  const pilou = report.requests.find((r) => r.kind === 'pilou')
  assert.equal(pilou.origin, 'android')
  assert.equal(pilou.tier, 'free')
  assert.equal(pilou.served, 'lite')
  assert.equal(report.requests.length, 9)

  const today = report.periods.today
  assert.equal(today.eur, 0.45)
  assert.equal(today.calls, 9)
  assert.equal(today.phoneEur, 0.15)
  assert.equal(today.phoneCalls, 4)
  assert.equal(today.testlabEur, 0.09)
  assert.equal(today.testlabCalls, 2)
  assert.equal(today.ciEur, 0.13)
  assert.equal(today.ciCalls, 2)
  assert.equal(today.benchEur, 0.08)
  assert.equal(today.benchCalls, 1)
  assert.deepEqual(today.byOrigin, [
    { origin: 'phone', calls: 4, eur: 0.15, sharePct: 33.3, uniqueInstalls: 3 },
    { origin: 'ci', calls: 2, eur: 0.13, sharePct: 28.9, uniqueInstalls: 2 },
    { origin: 'testlab', calls: 2, eur: 0.09, sharePct: 20, uniqueInstalls: 2 },
    { origin: 'bench', calls: 1, eur: 0.08, sharePct: 17.8, uniqueInstalls: 0 },
  ])
})

test('appariement usage et usage orphelin facturé avant un repli Gold vers Lite', () => {
  const entries = [
    wrapped('2026-12-11T10:00:10.000Z', { event: 'usage', model: 'gemini-4-hydrogen', eur: 0.03, input: 1000, cached: 500, thinking: 100, output: 10 }),
    wrapped('2026-12-11T10:00:19.900Z', { event: 'usage', model: 'gemini-3.5-flash-lite', eur: 0.01, input: 2000, cached: 1000, thinking: 20, output: 30 }),
    wrapped('2026-12-11T10:00:20.000Z', { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', tier: 'gold', served: 'lite', location: 'eu', eur: 0.01, ms: 10000, install: 'aaaaaaaaaaaa' }),
    wrapped('2026-12-11T11:00:00.000Z', { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', tier: 'free', served: 'lite', location: 'eu', eur: 0.02, ms: 100, install: 'aaaaaaaaaaaa' }),
  ]
  const report = buildCostsReport(entries, { now: NOW })
  assert.equal(report.requests.length, 2)
  const liteRequest = report.requests.find((r) => r.ms === 10000)
  assert.deepEqual(liteRequest.tokens, { input: 2000, cached: 1000, thinking: 20, output: 30 })
  const soloRequest = report.requests.find((r) => r.ms === 100)
  assert.deepEqual(soloRequest.tokens, { input: 0, cached: 0, thinking: 0, output: 0 })

  const today = report.periods.today
  assert.equal(today.eur, 0.06)
  assert.equal(today.calls, 3)
  assert.equal(today.phoneEur, 0.06)
  assert.equal(today.phoneCalls, 3)
  const gold = today.byModel.find((m) => m.model === 'gemini-4-hydrogen')
  assert.deepEqual(gold, {
    model: 'gemini-4-hydrogen',
    calls: 1,
    eur: 0.03,
    avgEur: 0.03,
    tokens: { input: 1000, cached: 500, thinking: 100, output: 10 },
    cacheHitPct: 50,
  })
  const lite = today.byModel.find((m) => m.model === 'gemini-3.5-flash-lite')
  assert.equal(lite.calls, 2)
  assert.equal(lite.eur, 0.03)
  assert.deepEqual(lite.tokens, { input: 2000, cached: 1000, thinking: 20, output: 30 })
  assert.deepEqual(report.byDay, [
    {
      day: '2026-12-11',
      eur: 0.06,
      phoneEur: 0.06,
      testlabEur: 0,
      ciEur: 0,
      benchEur: 0,
      calls: 3,
      byModel: { 'gemini-3.5-flash-lite': 0.03, 'gemini-4-hydrogen': 0.03 },
    },
  ])
})

test('périodes today, last7d, month et last30d, byModel, byDay et fallbacks', () => {
  const entries = [
    wrapped('2026-12-11T07:00:00.000Z', { event: 'integrity', install: 'aaaaaaaaaaaa', status: 'passed' }),
    wrapped('2026-12-11T07:00:00.000Z', { event: 'integrity', install: 'bbbbbbbbbbbb', status: 'not_android', platform: 'ios' }),
    wrapped('2026-12-11T07:00:00.000Z', { event: 'integrity', install: 'cccccccccccc', status: 'passed', testnet: true }),
    wrapped('2026-12-11T07:59:59.900Z', { event: 'usage', model: 'gemini-4-hydrogen', eur: 0.04, input: 42000, cached: 0, thinking: 1200, output: 280 }),
    wrapped('2026-12-11T08:00:00.000Z', { event: 'analyze', kind: 'photo', model: 'gemini-4-hydrogen', tier: 'gold', served: 'gold', location: 'eu', eur: 0.04, ms: 4120, install: 'aaaaaaaaaaaa' }),
    flat('2026-12-11T09:00:00.000Z', { event: 'analyze', kind: 'text', model: 'gemini-3.5-flash-lite', tier: 'free', served: 'lite', location: 'eu', eur: 0.06, ms: 900, install: 'bbbbbbbbbbbb' }),
    wrapped('2026-12-11T10:00:00.000Z', { event: 'bench', kind: 'photo', model: 'gemini-4-hydrogen', tier: 'gold', served: 'gold', location: 'eu', eur: 0.03, ms: 3000 }),
    wrapped('2026-12-11T11:00:00.000Z', { event: 'pilou_style', model: 'gemini-3.5-flash-lite', location: 'eu', eur: 0.005, ms: 700 }),
    wrapped('2026-12-05T07:59:59.900Z', { event: 'usage', model: 'gemini-3.5-flash-lite', eur: 0.015, input: 10000, cached: 9000, thinking: 100, output: 200 }),
    wrapped('2026-12-05T08:00:00.000Z', { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', tier: 'free', served: 'lite', location: 'eu', eur: 0.02, ms: 800, install: 'aaaaaaaaaaaa' }),
    wrapped('2026-12-02T08:00:00.000Z', { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', tier: 'free', served: 'lite', location: 'eu', eur: 0.02, ms: 800, install: 'cccccccccccc' }),
    wrapped('2026-11-20T08:00:00.000Z', { event: 'analyze', kind: 'photo', model: 'gemini-4-hydrogen', tier: 'gold', served: 'gold', location: 'eu', eur: 0.01, ms: 800, install: 'dddddddddddd', ci: true }),
    wrapped('2026-11-10T08:00:00.000Z', { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', eur: 0.99, install: 'aaaaaaaaaaaa' }),
    wrapped('2026-12-11T12:00:00.000Z', { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', eur: 7, unreadable: true, install: 'aaaaaaaaaaaa' }),
    { timestamp: 'pas-une-date', jsonPayload: { event: 'analyze', model: 'gemini-3.5-flash-lite', eur: 5 } },
    wrapped('2026-12-05T09:00:00.000Z', { event: 'gold_fallback', reason: 'timeout', status: null }),
    wrapped('2026-12-06T09:00:00.000Z', { event: 'gold_fallback', reason: 'timeout', status: 503 }),
    wrapped('2026-12-11T13:00:00.000Z', { event: 'gold_fallback', reason: 'month_budget' }),
    wrapped('2026-11-20T09:00:00.000Z', { event: 'gold_fallback', reason: 'error', status: 503 }),
    wrapped('2026-10-20T09:00:00.000Z', { event: 'gold_fallback', reason: 'timeout', status: null }),
  ]
  const report = buildCostsReport(entries, { now: NOW })
  assert.equal(report.generatedAt, '2026-12-11T21:30:00.000Z')
  assert.equal(report.windowDays, 30)
  assert.equal(report.retentionDays, 30)
  assert.equal(report.monthKey, '2026-12')
  assert.deepEqual(report.limits, { goldMonthlyEur: 15, stopMonthlyEur: 19, gcpCreditMonthlyEur: 9.11 })

  const { today, last7d, month, last30d } = report.periods
  assert.deepEqual(
    { eur: today.eur, calls: today.calls, phoneEur: today.phoneEur, phoneCalls: today.phoneCalls, testlabEur: today.testlabEur, testlabCalls: today.testlabCalls, ciEur: today.ciEur, ciCalls: today.ciCalls, benchEur: today.benchEur, benchCalls: today.benchCalls },
    { eur: 0.135, calls: 4, phoneEur: 0.105, phoneCalls: 3, testlabEur: 0, testlabCalls: 0, ciEur: 0, ciCalls: 0, benchEur: 0.03, benchCalls: 1 },
  )
  assert.deepEqual(today.byModel, [
    { model: 'gemini-4-hydrogen', calls: 2, eur: 0.07, avgEur: 0.035, tokens: { input: 42000, cached: 0, thinking: 1200, output: 280 }, cacheHitPct: 0 },
    { model: 'gemini-3.5-flash-lite', calls: 2, eur: 0.065, avgEur: 0.0325, tokens: { input: 0, cached: 0, thinking: 0, output: 0 }, cacheHitPct: 0 },
  ])
  assert.deepEqual(today.byOrigin, [
    { origin: 'phone', calls: 3, eur: 0.105, sharePct: 77.8, uniqueInstalls: 2 },
    { origin: 'bench', calls: 1, eur: 0.03, sharePct: 22.2, uniqueInstalls: 0 },
  ])

  assert.equal(last7d.eur, 0.15)
  assert.equal(last7d.calls, 5)
  assert.equal(last7d.phoneEur, 0.12)
  assert.equal(last7d.phoneCalls, 4)
  assert.deepEqual(last7d.byModel[0], { model: 'gemini-3.5-flash-lite', calls: 3, eur: 0.08, avgEur: 0.0267, tokens: { input: 10000, cached: 9000, thinking: 100, output: 200 }, cacheHitPct: 90 })
  assert.deepEqual(last7d.byOrigin, [
    { origin: 'phone', calls: 4, eur: 0.12, sharePct: 80, uniqueInstalls: 2 },
    { origin: 'bench', calls: 1, eur: 0.03, sharePct: 20, uniqueInstalls: 0 },
  ])

  assert.equal(month.eur, 0.17)
  assert.equal(month.calls, 6)
  assert.equal(month.testlabEur, 0.02)
  assert.equal(month.testlabCalls, 1)
  assert.deepEqual(month.byOrigin, [
    { origin: 'phone', calls: 4, eur: 0.12, sharePct: 70.6, uniqueInstalls: 2 },
    { origin: 'bench', calls: 1, eur: 0.03, sharePct: 17.6, uniqueInstalls: 0 },
    { origin: 'testlab', calls: 1, eur: 0.02, sharePct: 11.8, uniqueInstalls: 1 },
  ])

  assert.equal(last30d.eur, 0.18)
  assert.equal(last30d.calls, 7)
  assert.equal(last30d.ciEur, 0.01)
  assert.equal(last30d.ciCalls, 1)
  assert.deepEqual(last30d.byModel.find((m) => m.model === 'gemini-4-hydrogen'), { model: 'gemini-4-hydrogen', calls: 3, eur: 0.08, avgEur: 0.0267, tokens: { input: 42000, cached: 0, thinking: 1200, output: 280 }, cacheHitPct: 0 })
  assert.deepEqual(last30d.byOrigin, [
    { origin: 'phone', calls: 4, eur: 0.12, sharePct: 66.7, uniqueInstalls: 2 },
    { origin: 'bench', calls: 1, eur: 0.03, sharePct: 16.7, uniqueInstalls: 0 },
    { origin: 'testlab', calls: 1, eur: 0.02, sharePct: 11.1, uniqueInstalls: 1 },
    { origin: 'ci', calls: 1, eur: 0.01, sharePct: 5.6, uniqueInstalls: 1 },
  ])

  assert.deepEqual(report.byDay, [
    { day: '2026-11-20', eur: 0.01, phoneEur: 0, testlabEur: 0, ciEur: 0.01, benchEur: 0, calls: 1, byModel: { 'gemini-4-hydrogen': 0.01 } },
    { day: '2026-12-02', eur: 0.02, phoneEur: 0, testlabEur: 0.02, ciEur: 0, benchEur: 0, calls: 1, byModel: { 'gemini-3.5-flash-lite': 0.02 } },
    { day: '2026-12-05', eur: 0.015, phoneEur: 0.015, testlabEur: 0, ciEur: 0, benchEur: 0, calls: 1, byModel: { 'gemini-3.5-flash-lite': 0.015 } },
    { day: '2026-12-11', eur: 0.135, phoneEur: 0.105, testlabEur: 0, ciEur: 0, benchEur: 0.03, calls: 4, byModel: { 'gemini-4-hydrogen': 0.07, 'gemini-3.5-flash-lite': 0.065 } },
  ])

  assert.deepEqual(report.fallbacks.month, {
    total: 3,
    timeouts: 2,
    byReason: [
      { reason: 'month_budget', status: null, count: 1 },
      { reason: 'timeout', status: null, count: 1 },
      { reason: 'timeout', status: 503, count: 1 },
    ],
  })
  assert.deepEqual(report.fallbacks.last30d, {
    total: 4,
    timeouts: 2,
    byReason: [
      { reason: 'error', status: 503, count: 1 },
      { reason: 'month_budget', status: null, count: 1 },
      { reason: 'timeout', status: null, count: 1 },
      { reason: 'timeout', status: 503, count: 1 },
    ],
  })

  assert.equal(report.requests.length, 7)
  assert.equal(report.requests[0].kind, 'pilou')
  assert.equal(report.requests[0].ts, '2026-12-11T11:00:00.000Z')
  const dec5 = report.requests.find((r) => r.ts.startsWith('2026-12-05'))
  assert.equal(dec5.eur, 0.02)
  assert.deepEqual(dec5.tokens, { input: 10000, cached: 9000, thinking: 100, output: 200 })
})

test('250 requêtes récentes au plus, empreinte tronquée et aucun champ libre sensible', () => {
  const base = Date.UTC(2026, 11, 10, 0, 0, 0)
  const entries = Array.from({ length: 260 }, (_, i) => {
    const payload = {
      event: 'analyze',
      kind: 'photo',
      model: 'gemini-3.5-flash-lite',
      tier: 'free',
      served: 'lite',
      location: 'eu',
      eur: 0.001,
      ms: i,
      install: `abcdef${String(i).padStart(6, '0')}`,
      message: 'MESSAGESECRET',
      ip: '203.0.113.9',
      text: 'TEXTESECRET',
    }
    return i % 2 ? flat(iso(base + i * 60_000), payload) : wrapped(iso(base + i * 60_000), payload)
  })
  const report = buildCostsReport(entries, { now: NOW })
  assert.equal(report.periods.last30d.calls, 260)
  assert.equal(report.periods.last30d.eur, 0.26)
  assert.equal(report.requests.length, 250)
  assert.equal(report.requests[0].ts, iso(base + 259 * 60_000))
  assert.equal(report.requests.at(-1).ts, iso(base + 10 * 60_000))
  for (const req of report.requests) assert.ok(req.install.length <= 6)
  const serialized = JSON.stringify(report)
  assert.ok(!serialized.includes('abcdef000259'))
  assert.ok(!serialized.includes('MESSAGESECRET'))
  assert.ok(!serialized.includes('203.0.113.9'))
  assert.ok(!serialized.includes('TEXTESECRET'))
  assert.ok(!serialized.includes('fullInstall'))
})

test('CLI --in / --out / --days / --retention sur fichiers temporaires', () => {
  const dir = mkdtempSync(join(tmpdir(), 'costs-report-'))
  const inPath = join(dir, 'logs.json')
  const outPath = join(dir, 'costs-report.json')
  const ts = new Date().toISOString()
  writeFileSync(inPath, JSON.stringify([
    wrapped(ts, { event: 'integrity', install: '123456abcdef', status: 'passed' }),
    flat(ts, { event: 'analyze', kind: 'photo', model: 'gemini-3.5-flash-lite', tier: 'free', served: 'lite', location: 'eu', eur: 0.02, ms: 123, install: '123456abcdef' }),
  ]))
  const script = new URL('../src/costs-report.js', import.meta.url).pathname
  execFileSync(process.execPath, [script, '--in', inPath, '--out', outPath, '--days', '30', '--retention', '14'], { encoding: 'utf8' })
  const raw = readFileSync(outPath, 'utf8')
  const report = JSON.parse(raw)
  assert.equal(report.windowDays, 30)
  assert.equal(report.retentionDays, 14)
  assert.equal(report.monthKey, report.generatedAt.slice(0, 7))
  assert.equal(report.periods.last30d.eur, 0.02)
  assert.equal(report.periods.last30d.calls, 1)
  assert.equal(report.periods.last30d.phoneCalls, 1)
  assert.equal(report.requests[0].install, '123456')
  assert.ok(!raw.includes('123456abcdef'))
})

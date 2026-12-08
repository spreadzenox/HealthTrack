// Tests du créneau du soir (node:test, sans réseau) : node --test .github/scripts/nightly-slot/slot.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { slotStart, slotServed } from './slot.mjs'

const at = (iso) => Date.parse(iso)
const run = (id, created_at, conclusion = 'success', event = 'schedule', status = 'completed') => ({ id, created_at, conclusion, event, status })

test('le créneau commence au dernier passage de l’heure prévue (UTC)', () => {
  assert.equal(slotStart(at('2026-12-08T01:17:00Z'), '22:45').toISOString(), '2026-12-07T22:45:00.000Z')
  assert.equal(slotStart(at('2026-12-07T22:45:00Z'), '22:45').toISOString(), '2026-12-07T22:45:00.000Z')
  assert.equal(slotStart(at('2026-12-07T23:00:00Z'), '22:45').toISOString(), '2026-12-07T22:45:00.000Z')
  // cron du soir parti 19 h en retard (02/12) : toujours le créneau de la veille
  assert.equal(slotStart(at('2026-12-03T17:52:00Z'), '22:45').toISOString(), '2026-12-02T22:45:00.000Z')
  assert.equal(slotStart(at('2026-12-08T03:50:00Z'), '20:20').toISOString(), '2026-12-07T20:20:00.000Z')
})

test('aucune exécution du créneau : on envoie', () => {
  const d = slotServed({ runs: [run(1, '2026-12-07T03:49:03Z')], now: at('2026-12-08T01:17:00Z'), slot: '22:45', currentRunId: 9 })
  assert.equal(d.served, false)
  assert.match(d.reason, /07\/12/)
})

test('le cron du soir est passé : le rattrapage ne refait rien', () => {
  const d = slotServed({ runs: [run(1, '2026-12-08T00:10:00Z')], now: at('2026-12-08T05:17:00Z'), slot: '22:45', currentRunId: 9 })
  assert.equal(d.served, true)
  assert.match(d.reason, /#1/)
})

test('le rattrapage a servi le créneau : le cron du soir arrivé très en retard ne renvoie rien', () => {
  const d = slotServed({ runs: [run(2, '2026-12-08T01:20:00Z')], now: at('2026-12-08T17:52:00Z'), slot: '22:45', currentRunId: 9 })
  assert.equal(d.served, true)
})

test('l’exécution en cours ne compte pas pour elle-même', () => {
  const d = slotServed({ runs: [run(9, '2026-12-08T01:17:00Z', null, 'schedule', 'in_progress')], now: at('2026-12-08T01:18:00Z'), slot: '22:45', currentRunId: 9 })
  assert.equal(d.served, false)
})

test('un échec compte comme servi (pas de relance en boucle) ; une exécution annulée ou sautée non', () => {
  const now = at('2026-12-08T05:17:00Z')
  assert.equal(slotServed({ runs: [run(1, '2026-12-08T01:00:00Z', 'failure')], now, slot: '22:45', currentRunId: 9 }).served, true)
  assert.equal(slotServed({ runs: [run(1, '2026-12-08T01:00:00Z', 'cancelled')], now, slot: '22:45', currentRunId: 9 }).served, false)
  assert.equal(slotServed({ runs: [run(1, '2026-12-08T01:00:00Z', 'skipped')], now, slot: '22:45', currentRunId: 9 }).served, false)
  assert.equal(slotServed({ runs: [run(1, '2026-12-08T01:00:00Z', null, 'schedule', 'in_progress')], now, slot: '22:45', currentRunId: 9 }).served, false)
})

test('un lancement manuel dans le créneau compte ; une exécution de PR ou de push non', () => {
  const now = at('2026-12-08T05:17:00Z')
  assert.equal(slotServed({ runs: [run(1, '2026-12-07T23:30:00Z', 'success', 'workflow_dispatch')], now, slot: '22:45', currentRunId: 9 }).served, true)
  assert.equal(slotServed({ runs: [run(1, '2026-12-07T23:30:00Z', 'success', 'push')], now, slot: '22:45', currentRunId: 9 }).served, false)
})

test('une exécution d’avant le créneau ne compte pas', () => {
  const d = slotServed({ runs: [run(1, '2026-12-07T22:44:59Z')], now: at('2026-12-08T01:17:00Z'), slot: '22:45', currentRunId: 9 })
  assert.equal(d.served, false)
})

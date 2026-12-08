#!/usr/bin/env node
/**
 * Garde du créneau du soir (slot.mjs) : `node .github/scripts/nightly-slot/cli.mjs <workflow.yml> <HH:MM UTC>`.
 * Écrit « served=oui|non » dans $GITHUB_OUTPUT et la raison dans le résumé. Un lancement manuel (workflow_dispatch)
 * passe toujours. Variables : GITHUB_TOKEN (actions: read), GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_EVENT_NAME.
 * Si l'API de GitHub ne répond pas, la garde laisse passer (« non ») : chaque workflow garde ses propres
 * vérifications (version déjà sur l'alpha, code inchangé depuis le dernier envoi).
 */
import { appendFileSync } from 'node:fs'
import { slotServed } from './slot.mjs'

const [workflow, slot] = process.argv.slice(2)
const { GITHUB_TOKEN: token, GITHUB_REPOSITORY: repo, GITHUB_RUN_ID: runId, GITHUB_EVENT_NAME: event, GITHUB_OUTPUT: output, GITHUB_STEP_SUMMARY: summaryFile } = process.env

const finish = (served, reason) => {
  const line = `Créneau du soir (${workflow}, ${slot} UTC) : ${served ? 'déjà servi, rien à faire' : 'à servir'} — ${reason}`
  console.log(line)
  if (output) appendFileSync(output, `served=${served ? 'oui' : 'non'}\n`)
  if (summaryFile) appendFileSync(summaryFile, `- ${line}\n`)
  process.exit(0)
}

if (!workflow || !/^\d{2}:\d{2}$/.test(slot ?? '')) {
  console.error('Usage : cli.mjs <workflow.yml> <HH:MM UTC>')
  process.exit(2)
}
if (event === 'workflow_dispatch') finish(false, 'lancement manuel')

try {
  const url = `https://api.github.com/repos/${repo}/actions/workflows/${workflow}/runs?branch=main&per_page=30`
  const r = await fetch(url, { headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) } })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  const runs = (await r.json()).workflow_runs ?? []
  const d = slotServed({ runs, now: Date.now(), slot, currentRunId: runId })
  finish(d.served, d.reason)
} catch (err) {
  console.log(`::warning::Garde du créneau sans réponse de GitHub (${err.message}) : l'exécution continue`)
  finish(false, `API de GitHub indisponible (${err.message})`)
}

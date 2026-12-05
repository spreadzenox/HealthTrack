#!/usr/bin/env node
/**
 * Consigne complète d'une simulation de persona (PERSONAS-OUTIL-7, 03/12).
 * Deux fois le 02/12, un agent est parti sans le texte du brief : la consigne est désormais écrite dans un fichier,
 * substituée (port, rapport, dossier des captures) et vérifiée, puis collée telle quelle dans le message de lancement.
 *
 *   node scripts/persona/consigne.mjs --persona=2 --equipment="Samsung + Galaxy Watch (config 4, poids 9 %)" \
 *     --day=14 --port=7811 --simid=2026-12-03-0830-ventre-sans-technique-J14 --out=/tmp/sim-1/consigne.txt \
 *     [--notes="Health Connect, le sommeil estimé et la lecture du visage n'existent pas dans cette version web."]
 *
 * Le titre du rapport prend la date du simid et les captures un chemin absolu (PERSONAS-OUTIL-8, 05/12).
 * Sort en erreur (code 1) si un marqueur reste, si le port n'est pas le bon ou si la consigne est plus courte que le
 * brief. Personas : journal/PERSONAS.md (4 et 5 retirées le 13/11, brief de la refonte § 3.1).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const PERSONAS = {
  1: { name: 'Ventre et données', description: 'SII, mal au ventre souvent, veut comprendre avec des chiffres.' },
  2: { name: 'Ventre, sans technique', description: 'SII, peu à l’aise avec les applis, veut savoir quoi éviter.' },
  3: { name: 'Tout mesurer', description: 'Veut tout centraliser, comparer et exporter.' },
  6: { name: 'Prendre soin de soi, maigrir', description: 'Poids, repas, activité, motivation.' },
  7: { name: 'Stressé et pressé', description: 'Veut se sentir mieux, ne notera presque rien.' },
}

const MARKERS = /__PORT__|__DATE__|__CAPDIR__|\bOUTFILE\b|\bSIMID\b/g

/** « 2026-12-03-1930-… » → « 2026-12-03 19:30 » (PERSONAS-OUTIL-8 : le titre du rapport porte la date du run). */
export function simidDate(simid) {
  const m = /^(\d{4}-\d{2}-\d{2})-(\d{2})(\d{2})-/.exec(simid || '')
  return m ? `${m[1]} ${m[2]}:${m[3]}` : null
}

export function buildConsigne({ brief, persona, equipment, day, port, simid, outfile, capdir, notes }) {
  const p = PERSONAS[persona]
  if (!p) throw new Error(`persona inconnue ou retirée : ${persona} (choix : ${Object.keys(PERSONAS).join(', ')})`)
  if (!brief || !equipment || !day || !port || !simid) throw new Error('brief, equipment, day, port et simid sont requis')
  const date = simidDate(simid)
  if (!date) throw new Error(`simid sans date AAAA-MM-JJ-HHMM- en tête : ${simid}`)
  const report = outfile || `journal/simulations/${simid}.md`
  const captures = capdir || `journal/simulations/captures/${simid}`
  const body = brief
    .replaceAll('__PORT__', String(port))
    .replaceAll('__DATE__', date)
    .replaceAll('__CAPDIR__', captures)
    .replace(/\bOUTFILE\b/g, report)
    .replace(/\bSIMID\b/g, simid)
  const moment = Number(day) === 1
    ? 'jour 1 : tu viens d’installer l’app et tu l’ouvres pour la première fois'
    : `jour ${day} : tu utilises l’app depuis ${day} jours`
  const head = [
    `TA PERSONA : n° ${persona}, « ${p.name} » — ${p.description}`,
    `TON MATÉRIEL : ${equipment}`,
    `TON MOMENT : ${moment}.`,
    ...(notes ? [`À SAVOIR : ${notes}`] : []),
  ].join('\n')
  return `${head}\n\n${body.trimEnd()}\n`
}

export function checkConsigne(text, { port, briefLength }) {
  const problems = []
  const left = [...new Set(text.match(MARKERS) || [])]
  if (left.length) problems.push(`marqueur resté : ${left.join(', ')}`)
  if (!text.includes(`127.0.0.1:${port}/`)) problems.push(`port ${port} absent des gestes`)
  if (briefLength && text.length < briefLength) problems.push(`consigne trop courte (${text.length} < ${briefLength}) : brief tronqué ?`)
  if (!/RÈGLES STRICTES/.test(text) || !/RAPPORT :/.test(text)) problems.push('brief tronqué : RÈGLES STRICTES ou RAPPORT manquant')
  return problems
}

function args(argv) {
  return Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => {
    const [k, ...v] = a.slice(2).split('=')
    return [k, v.join('=')]
  }))
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const o = args(process.argv.slice(2))
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
  const brief = readFileSync(resolve(root, 'journal/simulations/brief.md'), 'utf8')
  try {
    const text = buildConsigne({
      brief, persona: Number(o.persona), equipment: o.equipment, day: Number(o.day), port: Number(o.port),
      simid: o.simid, notes: o.notes, outfile: o.simid && resolve(root, `journal/simulations/${o.simid}.md`),
      capdir: o.simid && resolve(root, `journal/simulations/captures/${o.simid}`),
    })
    const problems = checkConsigne(text, { port: Number(o.port), briefLength: brief.length })
    if (problems.length) throw new Error(problems.join(' ; '))
    if (!o.out) throw new Error('--out=<fichier> requis')
    mkdirSync(dirname(resolve(o.out)), { recursive: true })
    writeFileSync(resolve(o.out), text)
    console.log(JSON.stringify({ out: resolve(o.out), length: text.length, port: Number(o.port), ok: true }))
  } catch (e) {
    console.error(`consigne refusée : ${e.message}`)
    process.exit(1)
  }
}

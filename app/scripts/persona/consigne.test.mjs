import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { buildConsigne, checkConsigne, PERSONAS } from './consigne.mjs'

const brief = readFileSync(resolve(process.cwd(), '../journal/simulations/brief.md'), 'utf8')

const base = {
  brief,
  persona: 2,
  equipment: 'Samsung + Galaxy Watch (config 4, poids 9 %)',
  day: 14,
  port: 7811,
  simid: '2026-12-03-1930-ventre-sans-technique-J14',
}

describe('buildConsigne (PERSONAS-OUTIL-7)', () => {
  it('remplace le port, le fichier du rapport et le dossier des captures partout', () => {
    const text = buildConsigne(base)
    expect(text).not.toMatch(/__PORT__|OUTFILE|SIMID/)
    expect(text).toContain('127.0.0.1:7811/start')
    expect(text).toContain('journal/simulations/2026-12-03-1930-ventre-sans-technique-J14.md')
    expect(text).toContain('journal/simulations/captures/2026-12-03-1930-ventre-sans-technique-J14/<nom-court>.png')
  })

  it('date le titre du rapport avec la date du run, tirée du simid (PERSONAS-OUTIL-8)', () => {
    const text = buildConsigne(base)
    expect(text).toContain('— J<n> — 2026-12-03 19:30')
    expect(text).not.toContain('2026-11-08 03:40')
    expect(text).not.toMatch(/__DATE__/)
  })

  it('donne aux captures un chemin absolu quand il est fourni (PERSONAS-OUTIL-8)', () => {
    const text = buildConsigne({ ...base, capdir: '/home/user/HealthTrack/journal/simulations/captures/2026-12-03-1930-ventre-sans-technique-J14' })
    expect(text).toContain('cp <shot> /home/user/HealthTrack/journal/simulations/captures/2026-12-03-1930-ventre-sans-technique-J14/<nom-court>.png')
    expect(text).toContain('mkdir -p /home/user/HealthTrack/journal/simulations/captures/2026-12-03-1930-ventre-sans-technique-J14')
    expect(text).not.toMatch(/__CAPDIR__/)
    expect(text).toContain('`captures/2026-12-03-1930-ventre-sans-technique-J14/<nom>.png`')
  })

  it('refuse un simid sans date', () => {
    expect(() => buildConsigne({ ...base, simid: 'ventre-J14' })).toThrow(/simid/)
  })

  it('ne casse pas les mots qui contiennent PORT (RAPPORT)', () => {
    expect(buildConsigne(base)).toContain('RAPPORT :')
  })

  it('reprend le brief en entier et y ajoute la persona, le matériel et le moment', () => {
    const text = buildConsigne(base)
    expect(text.length).toBeGreaterThan(brief.length)
    expect(text).toContain('RÈGLES STRICTES')
    expect(text).toContain('Ventre, sans technique')
    expect(text).toContain('veut savoir quoi éviter')
    expect(text).toContain('Samsung + Galaxy Watch')
    expect(text).toMatch(/jour 14/)
  })

  it('accepte une note propre à la simulation (version web, outil)', () => {
    const text = buildConsigne({ ...base, notes: 'Health Connect n’existe pas dans cette version web.' })
    expect(text).toContain('Health Connect n’existe pas dans cette version web.')
  })

  it('refuse une persona retirée ou inconnue', () => {
    expect(() => buildConsigne({ ...base, persona: 4 })).toThrow(/persona/)
    expect(() => buildConsigne({ ...base, persona: 9 })).toThrow(/persona/)
    expect(PERSONAS[5]).toBeUndefined()
  })
})

describe('checkConsigne', () => {
  it('passe sur une consigne complète', () => {
    expect(checkConsigne(buildConsigne(base), { port: 7811, briefLength: brief.length })).toEqual([])
  })

  it('PERSONAS-OUTIL-10 : le brief dit que l’îlot est une image fixe (palier « bas », sans GPU) et que l’état de Health Connect dans Sources est simulé', () => {
    expect(buildConsigne(base)).toMatch(/îlot de Pilou y est une image fixe/)
    expect(buildConsigne(base)).toMatch(/étiquette d'état de Health Connect/)
  })

  it('signale un marqueur resté, un autre port ou un brief tronqué', () => {
    const text = buildConsigne(base)
    expect(checkConsigne(text.replace('7811/start', '__PORT__/start'), { port: 7811, briefLength: brief.length }).join())
      .toMatch(/__PORT__/)
    expect(checkConsigne(text.replace('2026-12-03 19:30', '__DATE__'), { port: 7811, briefLength: brief.length }).join())
      .toMatch(/__DATE__/)
    expect(checkConsigne(text, { port: 7812, briefLength: brief.length }).join()).toMatch(/7812/)
    expect(checkConsigne(text.slice(0, 800), { port: 7811, briefLength: brief.length }).join()).toMatch(/courte|tronqu/)
  })
})

// Calques des cadeaux de la première semaine sur les images fixes (POLISH-SIM-228b, palier bas) : pour chaque image
// fixe de l'îlot nu (étape 0, les 4 saisons), du soir et de la nuit, et pour chaque cadeau (gifts.js), la scène est
// rendue avec et sans ce cadeau, au cadrage exact de render-scene-stills.mjs ; le calque garde les seuls pixels qui
// changent (le cadeau, son ombre, l'écharpe sur Pilou), fond transparent. Écrits en WebP dans
// src/companion/scene/stills/cadeaux/<image>--<cadeau>.webp ; la scène les superpose dans l'ordre des jours.
// Au-delà de 30 jours (îlot plus large), pas de calques : l'image fixe reste sans cadeaux.
//
// Usage (depuis app/) : node scripts/companion/render-gift-stills.mjs [image…] (sans nom : toutes ; ex. « nuit »)
// Demande ImageMagick (`convert`) et le Chromium de Playwright.
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { STILL_SEASONS, stillName } from '../../src/companion/scene/stills.js'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const OUT = path.join(APP, 'src/companion/scene/stills/cadeaux')
// la liste des cadeaux, lue dans gifts.js (qui importe three : pas chargeable dans Node)
const GIFT_ITEMS = JSON.parse(readFileSync(path.join(APP, 'src/companion/scene/gifts.js'), 'utf8')
  .match(/export const GIFT_ITEMS = (\[[^\]]*\])/)[1].replace(/'/g, '"'))

const server = await createServer({ root: APP, logLevel: 'error', server: { port: 0, host: '127.0.0.1' } })
await server.listen()
const { port } = server.httpServer.address()
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 360, height: 320 }, deviceScaleFactor: 2 })
const diffPage = await browser.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e))
const work = mkdtempSync(path.join(tmpdir(), 'gift-stills-'))
mkdirSync(OUT, { recursive: true })
const only = process.argv.slice(2)

async function shoot(query, file) {
  await page.goto(`http://127.0.0.1:${port}/src/companion/scene/banc.html?w=360&h=320&${query}`)
  await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 })
  if (errors.length) throw errors[0]
  await page.locator('#c').screenshot({ path: file, omitBackground: true })
}

// les pixels du rendu « avec » qui diffèrent du rendu « sans » (écart de plus de 6 sur 255 sur un canal)
async function diff(baseFile, withFile, outFile) {
  const b64 = await diffPage.evaluate(async ([a, b]) => {
    const load = (src) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src })
    const [ia, ib] = await Promise.all([load(a), load(b)])
    const c = document.createElement('canvas')
    c.width = ib.width
    c.height = ib.height
    const g = c.getContext('2d', { willReadFrequently: true })
    g.drawImage(ia, 0, 0)
    const da = g.getImageData(0, 0, c.width, c.height).data
    g.clearRect(0, 0, c.width, c.height)
    g.drawImage(ib, 0, 0)
    const img = g.getImageData(0, 0, c.width, c.height)
    const db = img.data
    let kept = 0
    for (let i = 0; i < db.length; i += 4) {
      const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2]), Math.abs(da[i + 3] - db[i + 3]))
      if (d <= 6) db[i + 3] = 0
      else kept++
    }
    g.putImageData(img, 0, 0)
    return [c.toDataURL('image/png').split(',')[1], kept]
  }, [`data:image/png;base64,${readFileSync(baseFile).toString('base64')}`, `data:image/png;base64,${readFileSync(withFile).toString('base64')}`])
  const raw = `${outFile}.png`
  writeFileSync(raw, Buffer.from(b64[0], 'base64'))
  return { raw, kept: b64[1] }
}

const BASES = [
  ...STILL_SEASONS.map((season) => [`jours=0&saison=${season}`, stillName(0, season)]),
  ['jours=0&heure=21:00&t=4000', 'soir'],
  ['jours=0&heure=02:00&t=4000', 'nuit'],
]

for (const [query, name] of BASES) {
  if (only.length && !only.includes(name)) continue
  const base = path.join(work, `${name}.png`)
  await shoot(query, base)
  for (const item of GIFT_ITEMS) {
    const withFile = path.join(work, `${name}--${item}-avec.png`)
    await shoot(`${query}&cadeaux=${item}`, withFile)
    const { raw, kept } = await diff(base, withFile, path.join(work, `${name}--${item}`))
    if (!kept) { console.log(`${name}--${item} : rien ne change, pas de calque`); continue }
    execFileSync('convert', [raw, '-quality', '82', '-define', 'webp:method=6', '-define', 'webp:alpha-quality=90', path.join(OUT, `${name}--${item}.webp`)])
    console.log(`${name}--${item} (${kept} px)`)
  }
}
await browser.close()
await server.close()

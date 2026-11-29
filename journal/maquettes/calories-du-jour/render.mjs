// Rendu des captures de la maquette « noter son calories-du-jour » (R29-REPAS-CALORIES). Depuis la racine du dépôt :
//   node journal/maquettes/calories-du-jour/render.mjs
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(path.resolve('app/package.json'))
const { chromium } = require('playwright')
const dir = path.dirname(fileURLToPath(import.meta.url))
const url = pathToFileURL(path.join(dir, 'maquette.html')).href
const shots = [
  ['1-jour', 'state=jour'], ['1-jour-sombre', 'state=jour&theme=dark'], ['2-repere', 'state=repere'],
  ['3-fait', 'state=fait'], ['4-reglages', 'state=reglages'],
]
const browser = await chromium.launch()
for (const [name, qs] of shots) {
  const page = await browser.newPage({ viewport: { width: 412, height: 851 }, deviceScaleFactor: 2 })
  await page.goto(`${url}?${qs}`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: path.join(dir, `${name}.jpg`), type: 'jpeg', quality: 80 })
  await page.close()
}
await browser.close()

// Rendu des captures de la maquette « noter son repas-facultatifs » (PROP-SIM-21). Depuis la racine du dépôt :
//   node journal/maquettes/repas-facultatifs/render.mjs
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
const require = createRequire(path.resolve('app/package.json'))
const { chromium } = require('playwright')
const dir = path.dirname(fileURLToPath(import.meta.url))
const url = pathToFileURL(path.join(dir, 'maquette.html')).href
const shots = [
  ['1-question', 'state=question'], ['1-question-sombre', 'state=question&theme=dark'], ['2-apres', 'state=apres'],
  ['3-reglages', 'state=reglages'], ['4-objectifs', 'state=objectifs'],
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

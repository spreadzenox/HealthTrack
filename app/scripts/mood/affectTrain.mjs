/**
 * Apprentissage du modèle valence / éveil maison (HUMEUR-MAISON) : un MLP minuscule (8 indices → couche cachée tanh
 * → 2 sorties tanh), Adam sur CPU, en JavaScript pur. Même calcul que `forward` à l'exécution
 * (app/src/services/mood/affectModel.js). Données : affectSynth.mjs uniquement (aucune image).
 */
import { INDEX_NAMES, rng } from './affectSynth.mjs'

const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

function standardizer(samples) {
  const mean = INDEX_NAMES.map((k) => samples.reduce((s, x) => s + x.x[k], 0) / samples.length)
  const sd = INDEX_NAMES.map((k, j) => {
    const v = samples.reduce((s, x) => s + (x.x[k] - mean[j]) ** 2, 0) / samples.length
    return Math.max(Math.sqrt(v), 1e-3)
  })
  return { mean, sd }
}

/** Vecteur d'entrée standardisé ; un indice absent prend la moyenne d'apprentissage (z = 0). */
export function inputVector(model, x) {
  return model.inputs.map((k, j) => (isNum(x?.[k]) ? (x[k] - model.mean[j]) / model.sd[j] : 0))
}

/** Passe avant : [valence, éveil] dans [−1, 1]. */
export function forward(model, x) {
  let h = inputVector(model, x)
  for (const { W, b } of model.layers) h = W.map((row, i) => Math.tanh(row.reduce((s, w, j) => s + w * h[j], b[i])))
  return h
}

/**
 * MLP 8 → hidden → 2, tanh partout, erreur quadratique, Adam (lr 0,01 puis décroissance), mini-lots de 128.
 * @returns modèle au format de affectModel.json (sans `meta`)
 */
export function fitAffectModel(samples, { hidden = 10, epochs = 40, seed = 1, lr = 0.01, batch = 128, l2 = 1e-4 } = {}) {
  const r = rng(seed)
  const { mean, sd } = standardizer(samples)
  const nIn = INDEX_NAMES.length
  const init = (rows, cols) => Array.from({ length: rows }, () => Array.from({ length: cols }, () => r.normal() / Math.sqrt(cols)))
  const params = [init(hidden, nIn), new Array(hidden).fill(0), init(2, hidden), new Array(2).fill(0)]
  const flat = () => params.flatMap((p) => (Array.isArray(p[0]) ? p.flat() : p))
  const nP = flat().length
  const m = new Float64Array(nP)
  const v = new Float64Array(nP)
  const X = samples.map((s) => INDEX_NAMES.map((k, j) => (s.x[k] - mean[j]) / sd[j]))
  const Y = samples.map((s) => s.y)
  const order = samples.map((_, i) => i)
  let t = 0
  for (let ep = 0; ep < epochs; ep++) {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(r.uniform() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    const rate = lr * (ep < epochs / 2 ? 1 : 0.3)
    for (let start = 0; start < order.length; start += batch) {
      const idx = order.slice(start, start + batch)
      const [W1, b1, W2, b2] = params
      const gW1 = W1.map((row) => row.map(() => 0))
      const gb1 = b1.map(() => 0)
      const gW2 = W2.map((row) => row.map(() => 0))
      const gb2 = b2.map(() => 0)
      for (const n of idx) {
        const x = X[n]
        const h = W1.map((row, i) => Math.tanh(row.reduce((s, w, j) => s + w * x[j], b1[i])))
        const o = W2.map((row, i) => Math.tanh(row.reduce((s, w, j) => s + w * h[j], b2[i])))
        const dO = o.map((oi, i) => (2 * (oi - Y[n][i]) * (1 - oi * oi)) / idx.length)
        const dH = h.map((hj, j) => dO.reduce((s, d, i) => s + d * W2[i][j], 0) * (1 - hj * hj))
        dO.forEach((d, i) => {
          gb2[i] += d
          h.forEach((hj, j) => { gW2[i][j] += d * hj })
        })
        dH.forEach((d, i) => {
          gb1[i] += d
          x.forEach((xj, j) => { gW1[i][j] += d * xj })
        })
      }
      const grads = [gW1, gb1, gW2, gb2]
      t += 1
      let k = 0
      params.forEach((p, pi) => {
        const g = grads[pi]
        const step = (val, grad, isW) => {
          const gr = grad + (isW ? l2 * val : 0)
          m[k] = 0.9 * m[k] + 0.1 * gr
          v[k] = 0.999 * v[k] + 0.001 * gr * gr
          const mh = m[k] / (1 - 0.9 ** t)
          const vh = v[k] / (1 - 0.999 ** t)
          k += 1
          return val - (rate * mh) / (Math.sqrt(vh) + 1e-8)
        }
        if (Array.isArray(p[0])) p.forEach((row, i) => row.forEach((val, j) => { row[j] = step(val, g[i][j], true) }))
        else p.forEach((val, i) => { p[i] = step(val, g[i], false) })
      })
    }
  }
  const [W1, b1, W2, b2] = params
  return { inputs: [...INDEX_NAMES], mean, sd, layers: [{ W: W1, b: b1 }, { W: W2, b: b2 }] }
}

/** Référence linéaire : moindres carrés (petite pénalité ridge) sur les indices standardisés, une sortie à la fois. */
export function ridgeFit(samples, lambda = 1) {
  const { mean, sd } = standardizer(samples)
  const rows = samples.map((s) => [1, ...INDEX_NAMES.map((k, j) => (s.x[k] - mean[j]) / sd[j])])
  const p = rows[0].length
  const solve = (y) => {
    const A = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => rows.reduce((s, r) => s + r[i] * r[j], 0) + (i === j && i > 0 ? lambda : 0)))
    const b = Array.from({ length: p }, (_, i) => rows.reduce((s, r, n) => s + r[i] * y[n], 0))
    for (let c = 0; c < p; c++) {
      let piv = c
      for (let r = c + 1; r < p; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r
      ;[A[c], A[piv]] = [A[piv], A[c]]
      ;[b[c], b[piv]] = [b[piv], b[c]]
      for (let r = 0; r < p; r++) {
        if (r === c) continue
        const f = A[r][c] / A[c][c]
        for (let k = c; k < p; k++) A[r][k] -= f * A[c][k]
        b[r] -= f * b[c]
      }
    }
    return b.map((bi, i) => bi / A[i][i])
  }
  const betas = [0, 1].map((o) => solve(samples.map((s) => s.y[o])))
  const predict = (x) => {
    const z = [1, ...INDEX_NAMES.map((k, j) => (isNum(x[k]) ? (x[k] - mean[j]) / sd[j] : 0))]
    return betas.map((beta) => Math.max(-1, Math.min(1, z.reduce((s, zi, i) => s + zi * beta[i], 0))))
  }
  return { predict, betas }
}

/** Erreur absolue moyenne, erreur quadratique, corrélation et CCC (Lin) de chaque sortie. */
export function metrics(pred, truth) {
  const one = (o) => {
    const p = pred.map((q) => q[o])
    const y = truth.map((q) => q[o])
    const n = p.length
    const mp = p.reduce((s, v) => s + v, 0) / n
    const my = y.reduce((s, v) => s + v, 0) / n
    let sp = 0, sy = 0, cov = 0, ae = 0, se = 0
    for (let i = 0; i < n; i++) {
      sp += (p[i] - mp) ** 2
      sy += (y[i] - my) ** 2
      cov += (p[i] - mp) * (y[i] - my)
      ae += Math.abs(p[i] - y[i])
      se += (p[i] - y[i]) ** 2
    }
    sp /= n; sy /= n; cov /= n
    return {
      mae: ae / n,
      rmse: Math.sqrt(se / n),
      r: sp > 0 && sy > 0 ? cov / Math.sqrt(sp * sy) : 0,
      ccc: (2 * cov) / (sp + sy + (mp - my) ** 2),
    }
  }
  return { valence: one(0), arousal: one(1) }
}

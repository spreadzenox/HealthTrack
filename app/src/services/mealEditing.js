/**
 * Édition d'un repas avant enregistrement : noms d'ingrédients rapprochés de la base Ciqual,
 * recherche d'ingrédients, grammes modifiables et kcal estimées.
 * La base est chargée à la demande (`data/nutritionTable`) : tant qu'elle ne l'est pas, les kcal
 * valent null / 0 ; le rapprochement et la recherche, eux, exigent qu'elle le soit.
 */
import { getNutritionTable } from '../data/nutritionTable'

const MAX_GRAMS = 5000
const CONFIDENCES = new Set(['high', 'medium', 'low'])

/** Minuscules, sans accents ni ligatures (œ → oe), virgules ou apostrophes, espaces simplifiés. */
export function normalizeName(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[’',;]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

let indexes = null

/** Index des noms canoniques, construits une fois la base chargée. */
function nameIndexes() {
  const table = getNutritionTable()
  if (!table) throw new Error('Table nutritionnelle non chargée (loadNutritionTable)')
  if (indexes?.table !== table) {
    const names = Object.keys(table)
    const byNormalized = new Map()
    for (const name of names) {
      const key = normalizeName(name)
      if (!byNormalized.has(key)) byNormalized.set(key, name)
    }
    indexes = {
      table,
      names: new Set(names),
      byNormalized,
      search: names.map((name) => ({ name, norm: normalizeName(name) })),
    }
  }
  return indexes
}

/** Noms canoniques de la base, dans son ordre (prompt Gemini). Base chargée requise. */
export function ingredientNames() {
  return [...nameIndexes().names]
}

/**
 * Nom canonique de la base correspondant à `name` (casse, accents et espaces ignorés), sinon null.
 */
export function matchIngredientName(name) {
  if (name == null) return null
  const exact = String(name).trim()
  if (!exact) return null
  const { names, byNormalized } = nameIndexes()
  if (names.has(exact)) return exact
  return byNormalized.get(normalizeName(exact)) ?? null
}

/**
 * Ingrédients de la base dont un mot commence par chacun des mots de la requête (au moins
 * 2 caractères) ; en secours, s'il n'y en a aucun, ceux qui les contiennent n'importe où.
 * Ordre : noms qui commencent par la requête en mot entier (« Lait entier »), puis par la requête
 * (« Laitue »), puis par son premier mot ; à rang égal, mots entiers d'abord, puis les plus courts
 * (les plus génériques). Un même aliment Ciqual (anciens noms gardés) n'est proposé qu'une fois.
 */
export function searchIngredients(query, limit = 8) {
  const q = normalizeName(query)
  if (q.length < 2) return []
  const words = q.split(' ')
  const { search, table } = nameIndexes()
  const tokensOf = (norm) => norm.split(/[^a-z0-9%]+/).filter(Boolean)
  let hits = search.filter(({ norm }) => {
    const tokens = tokensOf(norm)
    return words.every((w) => tokens.some((t) => t.startsWith(w)))
  })
  if (hits.length === 0) hits = search.filter(({ norm }) => words.every((w) => norm.includes(w)))
  const rank = ({ norm }) => {
    if (norm.startsWith(q) && !/^[a-z0-9%]/.test(norm.slice(q.length))) return 0
    if (norm.startsWith(q)) return 1
    if (norm.startsWith(words[0])) return 2
    return 3
  }
  const whole = ({ norm }) => {
    const tokens = tokensOf(norm)
    return words.every((w) => tokens.includes(w)) ? 0 : 1
  }
  const seen = new Set()
  return hits
    .map((h) => ({ ...h, r: rank(h), w: whole(h) }))
    .sort((a, b) => a.r - b.r || a.w - b.w || a.name.length - b.name.length || a.name.localeCompare(b.name, 'fr'))
    .filter(({ name }) => {
      const key = table[name]?.ciqual_code ?? name
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, limit)
    .map(({ name }) => name)
}

function parseGrams(value) {
  if (value == null || value === '') return undefined
  const n = typeof value === 'number' ? value : Number(String(value).replace(',', '.').trim())
  if (!Number.isFinite(n)) return undefined
  return Math.min(MAX_GRAMS, Math.max(0, Math.round(n)))
}

const DRINK_START = /^(eau|bière|vin|cidre|champagne|jus|nectar|smoothie|boisson|café|thé|tisane|chicorée|chocolat chaud|cola|limonade|tonic|diabolo|citronnade|kombucha|kéfir|lait|panaché|pétillant|sangria|kir|cocktail|pastis|rhum|gin|vodka|whisky|liqueur|saké|apéritif|marsala|crème de cassis)(?!\p{L})/iu
const NOT_DRINK = /poudre|feuille|moulu|concentré|cuisiné|gélifié|emprésuré|type yaourt|lait de coco|^chicorée (rouge|verte)/i

/**
 * POLISH-BOISSON-ML : boisson prête à boire, d'après son nom (Ciqual ne range pas les boissons par code net).
 * Sirops et boissons « à diluer » restent en grammes, sauf la boisson déjà préparée.
 */
export function isDrink(name) {
  const n = String(name ?? '').trim()
  if (!DRINK_START.test(n) || NOT_DRINK.test(n)) return false
  return !/à diluer/i.test(n) || /^boisson préparée/i.test(n)
}

const FAT_START = /^(huile|beurre|margarine|matière grasse)(?!\p{L})/iu
const CONDIMENT_START = /^(mayonnaise|ketchup|moutarde|vinaigrette|confiture|miel|pâte à tartiner|sauce (pesto|soja|crudités|aïoli|algérienne|andalouse|barbecue|burger|cocktail|samouraï|tartare|béarnaise|hollandaise|kebab|pommes frites|teriyaki|d'huître|nuoc))(?!\p{L})/iu

/**
 * POLISH-SIM-PESTO : portion proposée pour un ingrédient ajouté à la main. 100 g d'un pesto ou d'une huile faisait
 * 370 à 900 kcal d'un coup : une cuillère (10 g) pour l'huile et le beurre, 20 g pour un condiment ou une pâte à
 * tartiner. Une sauce de plat (tomate, carbonara…) garde 100 g. La personne corrige avec − / +.
 */
export function defaultGrams(name) {
  const n = String(name ?? '').trim().replace(/’/g, "'")
  if (/^beurre de |pâte d'arachide/i.test(n)) return 20
  if (FAT_START.test(n)) return 10
  if (CONDIMENT_START.test(n)) return 20
  return 100
}

/** Unité affichée : « ml » pour une boisson (1 ml ≈ 1 g, la valeur stockée reste `quantity_g`), sinon « g ». */
export function quantityUnit(name) {
  return isDrink(name) ? 'ml' : 'g'
}

/** Quantité à afficher d'un élément enregistré : un ancien « 250 g » d'une boisson se lit « 250 ml » (rien n'est réécrit). */
export function displayQuantity(item) {
  const q = item?.quantity
  if (!q || !isDrink(item?.ingredient)) return q
  return String(q).replace(/^(\s*\d+(?:[.,]\d+)?)\s*g\s*$/i, '$1 ml')
}

function quantityLabel(grams, name) {
  return grams != null ? `${grams} ${quantityUnit(name)}` : 'portion non précisée'
}

/**
 * Élément de repas propre : nom canonique si trouvé (sinon `unknown: true`), grammes entiers,
 * libellé de quantité, confiance high/medium/low si fournie.
 */
export function normalizeMealItem(raw) {
  const original = String(raw?.ingredient ?? '').trim()
  const matched = matchIngredientName(original)
  const grams = parseGrams(raw?.quantity_g)
  const item = {
    ingredient: matched ?? original,
    quantity: quantityLabel(grams, matched ?? original),
    quantity_g: grams,
  }
  if (CONFIDENCES.has(raw?.confidence)) item.confidence = raw.confidence
  if (!matched) item.unknown = true
  return item
}

/** Nouvelles grammes saisies par l'utilisateur (chaîne ou nombre). */
export function setItemGrams(item, value) {
  const grams = parseGrams(value)
  return { ...item, quantity_g: grams, quantity: quantityLabel(grams, item?.ingredient) }
}

/** Ce qui est enregistré pour chaque ingrédient (le signalement « absent de la base » reste à l'écran). */
export function itemForStorage(item) {
  const stored = { ...item }
  delete stored.unknown
  return stored
}

/** kcal estimées d'un élément, ou null si inconnu ou sans grammes. */
export function itemKcal(item) {
  const exact = itemKcalExact(item)
  return exact == null ? null : Math.round(exact)
}

/** kcal non arrondies d'un élément : les totaux additionnent celles-ci et n'arrondissent qu'une fois. */
function itemKcalExact(item) {
  const p100 = getNutritionTable()?.[item?.ingredient]
  const grams = Number(item?.quantity_g)
  if (!p100 || !Number.isFinite(grams) || item?.quantity_g == null) return null
  return ((p100.energy_kcal || 0) * grams) / 100
}

/** Ce que l'on montre d'un repas : le plat, sinon ses aliments, sinon « Repas ». */
export function mealTitle(e) {
  const p = e?.payload || {}
  if (p.dish) return p.dish
  const names = (p.items || []).map((i) => i?.name || i?.ingredient).filter(Boolean)
  if (names.length) return names.slice(0, 3).join(', ') + (names.length > 3 ? '…' : '')
  return p.description || 'Repas'
}

/** Total des kcal connues du repas : somme exacte arrondie une fois, comme Nutrition (POLISH-KCAL-ARRONDI). */
export function mealKcal(items) {
  return Math.round(mealKcalExact(items))
}

/** Total non arrondi, pour additionner plusieurs repas sans cumuler les arrondis. */
export function mealKcalExact(items) {
  return (items || []).reduce((sum, it) => sum + (itemKcalExact(it) ?? 0), 0)
}

/** Aliments que `mealKcal` ne compte pas (absents de la base ou sans grammes), POLISH-SIM-48. */
export function mealUncounted(items) {
  return (items || []).filter((it) => it && itemKcal(it) == null).map((it) => it.ingredient)
}

/** Grammes lisibles dans un ancien libellé texte (« 150g », « 12,5 g »), sinon undefined. */
function gramsFromLabel(label) {
  const m = /^\s*(\d+(?:[.,]\d+)?)\s*(?:g|ml)\s*$/i.exec(String(label ?? ''))
  return m ? parseGrams(m[1]) : undefined
}

/**
 * Ingrédients d'un repas déjà enregistré, prêts pour `MealEditor` : grammes retrouvés (y compris
 * dans les anciens libellés texte), aliments absents de la base signalés. Une quantité textuelle
 * non convertible (« 1 bol ») est conservée telle quelle, sans grammes inventés.
 */
export function itemsForEditing(items) {
  return (items || [])
    .filter((raw) => raw && String(raw.ingredient ?? '').trim())
    .map((raw) => {
      const grams = raw.quantity_g ?? gramsFromLabel(raw.quantity)
      const item = normalizeMealItem({ ...raw, quantity_g: grams })
      if (item.quantity_g == null && raw.quantity) item.quantity = raw.quantity
      return item
    })
}

const pad = (n) => String(n).padStart(2, '0')

/** Date ISO → valeur d'un champ `datetime-local` (heure locale, à la minute), '' si invalide. */
export function atToLocalInput(at) {
  const d = new Date(at)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Valeur d'un champ `datetime-local` (heure locale) → date ISO, null si invalide. */
export function localInputToAt(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(String(value ?? ''))) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

/** Nom du repas à enregistrer (POLISH-SIM-49) : espaces retirés, null si vide. */
export function dishToSave(name) {
  const trimmed = typeof name === 'string' ? name.trim() : ''
  return trimmed || null
}

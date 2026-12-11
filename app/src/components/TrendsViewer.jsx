/**
 * Visualiseur de Journal › Tendances (ORG-3, ORG-3c, revue design du 07/11). Dans une seule carte : les mesures
 * choisies (puces avec leur point de couleur, « + » pour en ajouter), un sélecteur compact Jour / Semaine / Mois, la
 * courbe. Chaque jour : une ligne et sa fourchette, un point plein seulement les jours notés, repère « auj. » ;
 * l'attendu d'après vos habitudes ne prolonge que le futur, en pointillés (le pointillé ne sert qu'à ça). Toucher un
 * jour ouvre son détail ; un jour futur montre l'attendu et sa fourchette, jamais un « attendu » sur le passé.
 */
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { TREND_MEASURES, buildTrendSeries, canAdd, monthStart, changeMarks, detailSource, detailValue, trendMeasure, unitsOf } from '../services/trendsData'
import { appLocale } from '../i18n/locale.js'
import { trendDomain } from '../services/trendsAxis'
import { watchDayKeys } from '../services/trendsDay'
import { SleepPhases, HeartHours } from './WatchDayChart'
import LineIcon from './LineIcon'
import TrendsDayDetail from './TrendsDayDetail'
import DayEntries from './DayEntries'
import { monoDigits } from '../utils/monoDigits'

const W = 340
const H = 190
const PAD = { l: 30, r: 30, t: 14, b: 26 }
// POLISH-SIM-151 : quand arrive la courbe d'une mesure espacée (trendsData, SPARSE_MEASURES : 3 points sur le Mois)
const SPARSE_WAIT = { weight: 'à 3 pesées' }
const waitText = (k) => SPARSE_WAIT[k] ?? 'après 3 jours de mesures'
// POLISH-SIM-94 : une mesure qui a déjà des valeurs mais pas encore sa courbe reste visible, grisée, dans « + »
const pendingChip = (k) => (k === 'weight' ? 'dès 3 pesées' : 'dès 3 jours')

// pick : sous « Choisissez une courbe », à la taille des puces de choix ; sinon à celle des puces de « + ».
// POLISH-SIM-193 : la toucher ouvre (ou referme) la ligne qui dit où en est la mesure (PendingHint)
function PendingChip({ k, pick = false, open = false, onToggle }) {
  const m = trendMeasure(k)
  return (
    <li>
      <button type="button" className={`trends-chip is-pending${pick ? ' trends-pick-chip' : ''}`} aria-expanded={open}
        aria-label={`${m.label}, la courbe arrive ${waitText(k)}`} onClick={() => onToggle(k)}>
        <span className="trends-chip-dot" aria-hidden="true" />{m.label} · {pendingChip(k)}
      </button>
    </li>
  )
}

// « Poids : 1 pesée sur 3 ce mois-ci. Noter mon poids » ; le poids se note dans Nutrition (BodyProfileCard)
function PendingHint({ k, count }) {
  const unit = k === 'weight' ? 'pesée' : 'jour'
  return (
    <p className="trends-pending-hint" role="status">
      {trendMeasure(k).label} : {count} {unit}{count > 1 ? 's' : ''} sur 3 ce mois-ci.
      {k === 'weight' && <> <Link to="/nutrition">Noter mon poids</Link></>}
    </p>
  )
}

const shortDay = (k) => {
  const d = new Date(`${k}T12:00:00`)
  return d.toLocaleDateString(appLocale(), { day: 'numeric', month: 'numeric' })
}
const longDay = (k) => new Date(`${k}T12:00:00`).toLocaleDateString(appLocale(), { weekday: 'long', day: 'numeric', month: 'long' })

function Chart({ data, keys, selected, onSelect, marks = [] }) {
  const { dates, today, series } = data
  const units = unitsOf(keys)
  const x = (date) => PAD.l + (dates.indexOf(date) / Math.max(1, dates.length - 1)) * (W - PAD.l - PAD.r)
  const yOf = {}
  for (const u of units) {
    const vals = keys.filter((k) => trendMeasure(k).unit === u).flatMap((k) => series[k].flatMap((p) => [p.value, p.low, p.high])).filter(Number.isFinite)
    const { lo, hi, ticks } = trendDomain(u, vals)
    yOf[u] = { lo, hi, ticks, y: (v) => PAD.t + (1 - (v - lo) / (hi - lo || 1)) * (H - PAD.t - PAD.b) }
  }
  const step = dates.length > 14 ? 7 : 1
  const colW = (W - PAD.l - PAD.r) / Math.max(1, dates.length - 1)
  // POLISH-NOTE-TOUJOURS : un losange par jour noté ; en Mois, plus petit pour que deux jours voisins ne se touchent pas
  const noteSize = Math.min(8, Math.round(colW * 0.5 * 10) / 10)
  const fmtAxis = (v) => v.toLocaleString(appLocale(), { maximumFractionDigits: 2 })
  // POLISH-SIM-3 : avec deux axes, chacun prend la couleur de sa courbe (si une seule couleur porte cette unité).
  const axisTone = (u) => {
    if (units.length < 2) return undefined
    const tones = [...new Set(keys.filter((k) => trendMeasure(k).unit === u).map((k) => trendMeasure(k).tone))]
    return tones.length === 1 ? tones[0] : undefined
  }
  return (
    <svg className="trends-chart" viewBox={`0 0 ${W} ${H}`} role="img"
      aria-label={`Courbe de ${keys.map((k) => trendMeasure(k).label).join(', ')}`}>
      {units.map((u, i) => {
        const s = yOf[u]
        const { ticks } = s
        const ax = i === 0 ? PAD.l - 6 : W - PAD.r + 6
        const anchor = i === 0 ? 'end' : 'start'
        const tone = axisTone(u)
        return [
          <text key={`${u}-unit`} className="trends-axis trends-axis-unit" data-tone={tone} x={ax} y={PAD.t - 6}
            textAnchor={anchor}>{u}</text>,
          ...ticks.map((t) => (
            <text key={`${u}-${t}`} className="trends-axis mono" data-tone={tone} x={ax} y={s.y(t) + 3}
              textAnchor={anchor}>{fmtAxis(t)}</text>
          )),
        ]
      })}
      {/* POLISH-SIM-28 : une ligne de grille par graduation (comme la vue Jour) ; seule au milieu, elle se lisait
          comme une « habitude ». */}
      {units.length > 0 && yOf[units[0]].ticks.map((t) => (
        <line key={`grid-${t}`} className="trends-grid" x1={PAD.l} x2={W - PAD.r} y1={yOf[units[0]].y(t)} y2={yOf[units[0]].y(t)} />
      ))}
      {dates.includes(today) && (
        <g className="trends-today">
          <line x1={x(today)} x2={x(today)} y1={PAD.t - 4} y2={H - PAD.b} />
          <text x={x(today)} y={H - 6} textAnchor="middle">auj.</text>
        </g>
      )}
      {/* POLISH-SIM-13 : la partie pointillée dit ce qu'elle est, une fois, au-dessus du futur (seulement s'il est tracé). */}
      {dates.includes(today) && keys.some((k) => series[k].some((p) => p.date > today)) && (
        <text className="trends-future-label" x={(x(today) + x(dates[dates.length - 1])) / 2} y={PAD.t - 6}
          textAnchor="middle">attendu</text>
      )}
      {dates.map((d, i) => (i % step === 0 && Math.abs(i - dates.indexOf(today)) >= Math.max(1, Math.ceil(step / 2)) ? (
        <text key={d} className="trends-axis mono" x={x(d)} y={H - 6} textAnchor="middle">{shortDay(d)}</text>
      ) : null))}
      {keys.map((k) => {
        const m = trendMeasure(k)
        const y = yOf[m.unit].y
        const pts = series[k]
        const past = pts.filter((p) => !p.future)
        const future = pts.filter((p) => p.future)
        const banded = pts.filter((p) => Number.isFinite(p.low) && Number.isFinite(p.high))
        const area = (list) => (list.length > 1
          ? `M${list.map((p) => `${x(p.date).toFixed(1)},${y(p.high).toFixed(1)}`).join('L')}L${[...list].reverse().map((p) => `${x(p.date).toFixed(1)},${y(p.low).toFixed(1)}`).join('L')}Z`
          : null)
        const line = (list) => (list.length > 1 ? `M${list.map((p) => `${x(p.date).toFixed(1)},${y(p.value).toFixed(1)}`).join('L')}` : null)
        const lastPast = past[past.length - 1]
        const futureLine = future.length ? line([lastPast, ...future].filter(Boolean)) : null
        const futureBand = future.length ? area([lastPast, ...future].filter((p) => p && Number.isFinite(p.low))) : null
        return (
          <g key={k} className="trends-series" data-tone={m.tone}>
            {area(banded.filter((p) => !p.future)) && <path className="trends-band" d={area(banded.filter((p) => !p.future))} />}
            {futureBand && <path className="trends-band is-future" d={futureBand} />}
            {line(past) && <path className="trends-line" d={line(past)} />}
            {futureLine && <path className="trends-line is-future" d={futureLine} />}
            {past.map((p) => (
              <circle key={p.date} className={`trends-dot${p.observed ? ' is-full' : ''}`} cx={x(p.date)} cy={y(p.value)}
                r={selected === p.date ? 5 : 3.2} />
            ))}
            {/* POLISH-NOTE-LOSANGE : la note telle que donnée, en losange (comme dans la vue Jour), quand l'estimation
                s'en écarte ; la ligne reste l'estimation */}
            {past.filter((p) => Number.isFinite(p.note)).map((p) => (
              <rect key={`note-${p.date}`} className={`trends-note${noteSize < 8 ? ' is-small' : ''}`} x={x(p.date) - noteSize / 2}
                y={y(p.note) - noteSize / 2} width={noteSize} height={noteSize} transform={`rotate(45 ${x(p.date)} ${y(p.note)})`} />
            ))}
          </g>
        )
      })}
      {marks.map((c) => (
        <g key={`${c.key}-${c.date}`} className="trends-change" data-tone={c.tone}>
          <line x1={x(c.date)} x2={x(c.date)} y1={PAD.t} y2={H - PAD.b} />
          <path d={`M${x(c.date) - 5},${PAD.t - 8}h10l-5,7z`} />
        </g>
      ))}
      {selected && <line className="trends-selected" x1={x(selected)} x2={x(selected)} y1={PAD.t - 4} y2={H - PAD.b} />}
      {/* Colonnes jointives sur toute la hauteur : une seule bande touchable, le jour le plus proche du doigt
          (data-scrub : la vérification visuelle ne compte que leur hauteur). */}
      {dates.map((d) => (
        <rect key={d} className="trends-hit" data-scrub="" x={x(d) - colW / 2} y={0} width={colW} height={H}
          role="button" tabIndex={-1} aria-label={longDay(d)} onClick={() => onSelect(selected === d ? null : d)} />
      ))}
    </svg>
  )
}

/**
 * Vue Jour (correction T2, maquette « Agir et Tendances ») : le bien-être seul, chaque lecture du visage en point à son
 * heure, reliées par un trait fin ; la note en losange ; aujourd'hui, l'après « maintenant » grisé. Ni moyenne, ni
 * fourchette par lecture, ni attendu (le pointillé ne sert qu'au futur).
 */
function DayChart({ date, view, faceOn = true }) {
  const { readings, note, nowHour } = view
  const first = Math.min(6, ...readings.map((r) => Math.floor(r.hour)), note ? Math.floor(note.hour) : 6)
  const x = (h) => PAD.l + ((h - first) / (24 - first)) * (W - PAD.l - PAD.r)
  const y = (v) => PAD.t + (1 - (v - 1) / 4) * (H - PAD.t - PAD.b)
  const ticks = [first, 12, 18, 24].filter((h, i, a) => a.indexOf(h) === i && (h === first || h - first >= 3))
  const line = readings.length > 1 ? `M${readings.map((r) => `${x(r.hour).toFixed(1)},${y(r.value).toFixed(1)}`).join('L')}` : null
  return (
    <>
      <svg className="trends-chart trends-daychart" viewBox={`0 0 ${W} ${H}`} role="img" data-tone="mint"
        aria-label={`Bien-être du ${longDay(date)}, heure par heure`}>
        {[1, 2, 3, 4, 5].map((v) => (
          <g key={v}>
            <line className="trends-grid" x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} />
            <text className="trends-axis mono" x={PAD.l - 6} y={y(v) + 3} textAnchor="end">{v}</text>
          </g>
        ))}
        {ticks.map((h) => (
          <text key={h} className="trends-axis" x={x(h)} y={H - 6} textAnchor="middle">{`${h} h`}</text>
        ))}
        {nowHour != null && nowHour > first && nowHour < 24 && (
          <g className="trends-after-now">
            <rect x={x(Math.max(first, nowHour))} y={PAD.t} width={x(24) - x(Math.max(first, nowHour))} height={H - PAD.t - PAD.b} />
            <text x={x(Math.max(first, nowHour)) + 4} y={PAD.t + 10}>maintenant</text>
          </g>
        )}
        <g className="trends-series" data-tone="mint">
          {line && <path className="trends-reading-line" d={line} />}
          {readings.map((r) => <circle key={r.at} className="trends-reading" cx={x(r.hour)} cy={y(r.value)} r={4} />)}
          {note && (
            <rect className="trends-note" x={x(note.hour) - 5} y={y(note.value) - 5} width={10} height={10}
              transform={`rotate(45 ${x(note.hour)} ${y(note.value)})`} />
          )}
        </g>
        {!readings.length && !note && (
          <text className="trends-day-none" x={(PAD.l + W - PAD.r) / 2} y={H / 2} textAnchor="middle">
            {/* POLISH-JOUR-SANS-VISAGE : qui n'a jamais activé la lecture du visage n'en entend pas parler ici */}
            {faceOn ? 'Aucune lecture du visage ce jour-là' : 'Pas de note de bien-être ce jour-là'}
          </text>
        )}
      </svg>
      {(readings.length > 0 || note) && (
        <ul className="trends-legend" aria-label="Légende" data-tone="mint">
          {readings.length > 0 && <li><span className="trends-legend-dot" aria-hidden="true" />une lecture du visage</li>}
          {note && <li><span className="trends-legend-note" aria-hidden="true" />votre note</li>}
        </ul>
      )}
    </>
  )
}

const capFirst = (t) => t.charAt(0).toUpperCase() + t.slice(1)
const prevDay = (k) => { const d = new Date(`${k}T12:00:00`); d.setDate(d.getDate() - 1); return keyOfDate(d) }
const nextDay = (k) => { const d = new Date(`${k}T12:00:00`); d.setDate(d.getDate() + 1); return keyOfDate(d) }
function keyOfDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function DayDetail({ summary, data, keys, date, onClose = null, extra = null, marks = [], titled = true, readEntries = undefined }) {
  const future = date > data.today
  const face = !future ? extra?.face ?? null : null
  return (
    <div className="trends-detail" role="group" aria-label={`Détail du ${longDay(date)}`}>
      {titled && <div className="trends-detail-head">
        <p className="trends-detail-title">{longDay(date)}</p>
        {onClose && (
          <button type="button" className="trends-detail-close" aria-label="Fermer" onClick={onClose}>
            <LineIcon name="close" size={18} />
          </button>
        )}
      </div>}
      {future && <p className="trends-detail-note">D’après vos habitudes</p>}
      {/* POLISH-SIM-34 : les lectures du visage disent le bien-être, pas le sommeil ni les pas */}
      {face && face.readings > 0 && keys.includes('wellbeing') && (
        <p className="trends-detail-note">
          {face.readings > 0 && `${face.readings} ${face.readings > 1 ? 'lectures' : 'lecture'} du visage`}
        </p>
      )}
      <ul className="trends-detail-list">
        {keys.map((k) => {
          const m = trendMeasure(k)
          const p = data.series[k].find((q) => q.date === date)
          if (!p) return null
          // POLISH-SIM-147 : un état jamais observé (ni note ni lecture) n'a pas encore de chiffre à donner
          if (!future && m.state && data.observedAny?.[k] === false) {
            return (
              <li key={k} data-tone={m.tone}>
                <span className="trends-chip-dot" aria-hidden="true" />
                <span className="trends-detail-label">{m.label}</span>
                <span className="trends-detail-range">Pas encore de note</span>
              </li>
            )
          }
          // POLISH-SIM-188 : un jour noté montre la note ; la courbe garde l'estimation lissée
          const shown = future || !m.state ? p.value : detailValue(k, { value: p.value, note: face?.note ?? null, readings: face?.readings ?? 0, gutScore: face?.gutScore ?? null, faceNote: face?.faceNote ?? null })
          return (
            <li key={k} data-tone={m.tone}>
              <span className="trends-chip-dot" aria-hidden="true" />
              <span className="trends-detail-label">{m.label}</span>
              {m.unit === '/5' ? (
                // T3-c : le chiffre en mono, « /5 » en petit texte normal (pas de grand espace de la police mono)
                <span className="trends-detail-value"><span>{monoDigits(m.fmt(shown).replace(/\s\/5$/, ''))}</span><span className="trends-detail-unit">/5</span></span>
              ) : <span className="trends-detail-value">{monoDigits(m.fmt(shown))}</span>}
              {summary && k === 'nightOxygen' && <span className="trends-detail-range">{m.gloss}</span>}
              {summary && k === 'heartRate' && <span className="trends-detail-range">moyenne du jour</span>}
              {summary?.heartHours?.length > 0 && k === 'heartRate' && <HeartHours hours={summary.heartHours} />}
              {summary?.sleepPhases?.length > 0 && (k === 'sleep' || (k === 'deepSleep' && !keys.includes('sleep'))) &&
                <SleepPhases phases={summary.sleepPhases} deepMinutes={k === 'sleep' && !keys.includes('deepSleep') ? summary.deepMinutes : null} />}
              {future && Number.isFinite(p.low) && (
                <span className="trends-detail-range">{monoDigits(`${m.fmt(p.low)} à ${m.fmt(p.high)}`)}</span>
              )}
              {!future && m.state && (
                <span className="trends-detail-range">
                  {/* T3, POLISH-SIM-4 : la note dit son chiffre ici seulement, avec ce qui s'y mêle */}
                  {detailSource(k, { value: p.value, note: face?.note ?? null, readings: face?.readings ?? 0, gut: face?.gut ?? null, gutScore: face?.gutScore ?? null, gutNotes: face?.gutNotes ?? 0, gutDay: face?.gutDay ?? null, observed: p.observed, faceNote: face?.faceNote ?? null })}
                </span>
              )}
            </li>
          )
        })}
      </ul>
      {marks.filter((c) => c.date === date).map((c) => (
        <div key={c.key} className="trends-change-detail" data-tone={c.tone}>
          <p className="trends-detail-title">Changement durable : {c.label.toLowerCase()}</p>
          <p className="trends-detail-note">Niveau avant {monoDigits(c.before)}, après {monoDigits(c.after)}</p>
          {c.sameTime.length > 0 && <p className="trends-detail-note">Au même moment : {c.sameTime.join(', ').toLowerCase()}</p>}
        </div>
      ))}
      {!future && extra && (
        <TrendsDayDetail face={keys.includes('wellbeing') ? face : null}
          weighs={(extra.weighs ?? []).map((w) => ({ ...w, value: data.series[w.outcome]?.find((q) => q.date === date)?.value ?? null }))} />
      )}
      {/* Refonte, étape 7a : ce qui ne se faisait que dans le Journal (modifier ou supprimer une saisie passée, les
          règles, les habitudes) vit ici, sous les mesures du jour */}
      {!future && <DayEntries dateKey={date} read={readEntries} />}
    </div>
  )
}

/**
 * @param {{ states: object | null, days: object[], now?: Date, initialKeys?: string[],
 *   period: 'day'|'week'|'month', onPeriod: (p: string) => void }} props
 * `dayExtra(date, keys)` : ce qu'on sait d'un jour passé au-delà des courbes (visage, contributions), ou null.
 * `dayReadings(date)` : les lectures et la note du jour pour la vue Jour (dayReadingsView).
 * `initialDay` : jour ouvert par défaut en vue Jour (latestReadingDay).
 * `readDayEntries` : lecture des saisies d'un jour pour « Vos saisies » (DayEntries ; par défaut le stockage).
 * `faceOn` : la lecture du visage a déjà servi (sinon la vue Jour vide parle de la note, pas du visage).
 * `onKeys(keys)` : appelé quand la personne change les mesures affichées (POLISH-SIM-130 : gardées pour la session).
 */
export default function TrendsViewer({
  states, days, now, initialKeys = ['wellbeing'], period, onPeriod, dayReadings = null, dayExtra = null, changes = null,
  initialDay = null, readDayEntries = undefined, onKeys = null, faceOn = true,
}) {
  const [keys, setKeysState] = useState(initialKeys)
  const setKeys = (next) => {
    setKeysState(next)
    onKeys?.(next)
  }
  const [adding, setAdding] = useState(false)
  const [selected, setSelected] = useState(null)
  const [dayDate, setDayDate] = useState(null)
  const [hint, setHint] = useState(null)
  // Vue Jour : la fiche du jour reprend les valeurs du mois (on peut remonter jusqu'à 30 jours)
  const data = useMemo(
    () => buildTrendSeries({ states, days, period: period === 'day' ? 'month' : period, now: now || new Date() }),
    [states, days, period, now],
  )
  const month = useMemo(
    () => buildTrendSeries({ states, days, period: 'month', now: now || new Date() }),
    [states, days, now],
  )
  const chosen = keys.filter((k) => data.available.includes(k))
  // POLISH-SIM-218 : au jour 1, la première note de bien-être ouvre Jour ; en Semaine ou Mois, le bien-être n'a pas
  // encore sa courbe (3 jours). Plutôt que « Choisissez une courbe » sur un graphique vide, la première courbe qui
  // existe (les pas) reste affichée, et le bien-être dit quand la sienne arrive.
  const filled = period !== 'day' && !chosen.length && keys.length > 0 && keys.every((k) => k === 'wellbeing')
    && !month.available.includes('wellbeing') && data.available.length > 0
  const shown = filled ? data.available.slice(0, 1) : chosen
  const addable = data.available.filter((k) => canAdd(shown, k))
  // POLISH-SIM-158 : une mesure d'une troisième unité ne disparaît plus de « + » : grisée, avec la raison
  const blocked = data.available.filter((k) => !shown.includes(k) && !canAdd(shown, k))
  const isDay = period === 'day'
  // Jour affiché : celui touché en Semaine ou Mois s'il n'est pas futur, sinon le dernier jour qui a une lecture ou
  // une note (aujourd'hui dès sa première lecture ; T3), sinon aujourd'hui
  const watchDay = days?.filter((d) => d.dateKey <= data.today && watchDayKeys(d.summary).some((k) => keys.includes(k)))
    .map((d) => d.dateKey).sort().at(-1)
  const day = dayDate ?? watchDay ?? (initialDay && initialDay <= data.today ? initialDay : data.today)
  // Les courbes horaires restent consultables dès le premier jour de relevés.
  const summary = days?.find((d) => d.dateKey === day)?.summary
  const hourlyKeys = watchDayKeys(summary)
  const dayChoices = keys.filter((k) => month.available.includes(k) || hourlyKeys.includes(k) ||
    (watchDay && ['sleep', 'deepSleep', 'heartRate'].includes(k)))
  const dayKeys = dayChoices.length ? dayChoices : ['wellbeing']
  const dayHourly = dayKeys.includes('wellbeing')
  const dayAddable = [...new Set([...data.available, ...hourlyKeys])].filter((k) => !dayKeys.includes(k))
  // POLISH-SIM-81 : une mesure touchée en Jour s'ouvre là où elle a une courbe, la Semaine d'abord, sinon le Mois
  // (trois pesées espacées n'ont de courbe qu'en Mois : en Semaine la mesure choisie disparaissait)
  const weekAvailable = useMemo(
    () => (isDay ? buildTrendSeries({ states, days, period: 'week', now: now || new Date() }).available : []),
    [isDay, states, days, now],
  )
  const dailyPeriod = (k) => (weekAvailable.includes(k) ? 'week' : 'month')
  // POLISH-SIM-81b : en Semaine, une mesure choisie qui n'a de courbe qu'en Mois reste dans les puces, grisée ;
  // la toucher ramène au Mois (elle disparaissait sans un mot, jusqu'à « Choisissez une courbe »)
  const absent = period === 'week' ? keys.filter((k) => !data.available.includes(k)) : []
  const monthOnly = absent.filter((k) => month.available.includes(k))
  // POLISH-SIM-94 : mesures relevées (au moins une valeur ce mois-ci) qui n'ont pas encore leurs 3 points
  const pending = TREND_MEASURES.filter((m) => !m.state && !month.available.includes(m.key)
    && month.series[m.key].some((p) => !p.future)).map((m) => m.key)
  const choosePeriod = (id) => {
    if (id === 'day') setDayDate(selected && selected <= data.today ? selected : null)
    onPeriod(id)
    setSelected(null)
    setAdding(false)
  }
  // POLISH-SIM-61 : les jours futurs ne s'affichent que si une courbe choisie y trace son attendu (bien-être,
  // confort digestif estimé) ; sinon la période s'arrête à aujourd'hui, sans jours vides
  const hasFuture = shown.some((k) => data.series[k].some((p) => p.future))
  // TS-2 : repères « changement » en vue Mois
  const marks = period === 'month' ? changeMarks(changes, shown, data.dates) : []
  const upToToday = hasFuture ? data.dates : data.dates.filter((d) => d <= data.today)
  // POLISH-SIM-206 : le Mois commence au premier jour avec une donnée des courbes affichées (ou un repère)
  const chartDates = period === 'month'
    ? monthStart(upToToday, data.today, { ...data.series, marks }, [...shown, 'marks']) : upToToday
  const chartData = chartDates === data.dates ? data : { ...data, dates: chartDates }
  // POLISH-NOTE-LOSANGE : la légende du losange, seulement si la courbe en montre un (couleur de sa mesure)
  const noteKey = shown.find((k) => data.series[k].some((p) => !p.future && Number.isFinite(p.note)))
  const noteTone = noteKey ? trendMeasure(noteKey).tone : null
  // Un jour futur touché ne reste pas ouvert quand la courbe qui portait son attendu est retirée
  const sel = selected && chartData.dates.includes(selected) ? selected : null
  // POLISH-SIM-151 : une mesure demandée (« Poids » de l'Accueil) qui n'a de courbe ni en Semaine ni en Mois dit quand
  // elle en aura une, au lieu de disparaître sans un mot
  const requested = keys.filter((k) => trendMeasure(k) && !month.available.includes(k))
  // Aucune courbe du tout : les mesures en attente disent aussi quand elles arrivent (une seule pesée, POLISH-SIM-94)
  const waiting = data.available.length ? requested : [...new Set([...requested, ...pending])]
  const waitingNote = !isDay && (!shown.length || filled) && waiting.length ? (
    <ul className="trends-waiting">
      {waiting.map((k) => (
        <li key={k}>{trendMeasure(k).label} : la courbe arrive {waitText(k)}.</li>
      ))}
    </ul>
  ) : null
  const pendingChips = pending.filter((k) => !shown.includes(k) && !(waitingNote && waiting.includes(k)))
  const hintKey = pendingChips.includes(hint) ? hint : null
  const toggleHint = (k) => setHint((h) => (h === k ? null : k))
  const unavailable = TREND_MEASURES.filter((m) => m.device &&
    !(isDay ? [...dayKeys, ...dayAddable] : data.available).includes(m.key) &&
    (isDay || !pendingChips.includes(m.key)))
  const unavailableRows = unavailable.map((m) => {
    const hasData = days?.some((d) => Number.isFinite(d.summary?.[m.field]))
    const reason = !hasData ? 'aucune donnée reçue' : month.available.includes(m.key) ? 'visible en Mois' : 'dès 3 jours'
    return <li key={m.key}><button type="button" className="trends-chip is-pending" disabled>
      {m.label} · {reason}
    </button></li>
  })
  const pendingHint = hintKey ? (
    <PendingHint k={hintKey} count={month.series[hintKey].filter((p) => !p.future && Number.isFinite(p.value)).length} />
  ) : null
  // Revue du 09/11 : historique vierge (aucune courbe, aucune lecture ni note) → le message seul, sans Jour / Semaine /
  // Mois qui ne montreraient rien
  if (!data.available.length && !initialDay && !watchDay) {
    return (
      <article className="today-card trends-card">
        {waitingNote ?? <p className="trends-empty">Vos courbes apparaîtront après 3 jours de mesures.</p>}
      </article>
    )
  }
  return (
    <article className="today-card trends-card">
      <div className="trends-controls">
        <ul className="trends-chips" aria-label="Mesures affichées">
          {(isDay ? dayKeys : shown).map((k) => {
            const m = trendMeasure(k)
            return (
              <li key={k} className="trends-chip" data-tone={m.tone}>
                <span className="trends-chip-dot" aria-hidden="true" />
                {m.label}
                {(isDay ? dayKeys : shown).length > 1 && (
                  <button type="button" className="trends-chip-remove" aria-label={`Retirer ${m.label}`}
                    onClick={() => setKeys(keys.filter((x) => x !== k))}>
                    <LineIcon name="close" size={12} />
                  </button>
                )}
              </li>
            )
          })}
          {monthOnly.map((k) => (
            <li key={k}>
              <button type="button" className="trends-chip is-daily" aria-label={`${trendMeasure(k).label}, en Mois`}
                onClick={() => choosePeriod('month')}>
                <span className="trends-chip-dot" aria-hidden="true" />{trendMeasure(k).label} · en Mois
              </button>
            </li>
          ))}
          {(isDay ? dayAddable.length + unavailable.length > 0 : (unavailable.length > 0 || addable.length > 0 || blocked.length > 0 || pendingChips.length > 0) && shown.length > 0) && (
            <li>
              <button type="button" className="trends-add" aria-label="Ajouter une mesure" aria-expanded={adding}
                onClick={() => setAdding(!adding)}>
                <LineIcon name="plus" size={14} />
              </button>
            </li>
          )}
        </ul>
        <div className="trends-periods" role="group" aria-label="Période">
          {[['day', 'Jour'], ['week', 'Semaine'], ['month', 'Mois']].map(([id, label]) => (
            <button key={id} type="button" className={`trends-period${period === id ? ' is-on' : ''}`} aria-pressed={period === id}
              onClick={() => choosePeriod(id)}><span>{label}</span></button>
          ))}
        </div>
      </div>
      {adding && isDay && (
        <>
        {dayAddable.some((k) => k !== 'wellbeing' && !hourlyKeys.includes(k)) && <p className="trends-add-caption">
          {dayAddable.filter((k) => k !== 'wellbeing' && !hourlyKeys.includes(k)).every((k) => dailyPeriod(k) === 'week') ? 'Une valeur par jour : ces courbes s’ouvrent en Semaine'
            : 'Une valeur par jour : ces courbes s’ouvrent en Semaine ou en Mois'}
        </p>}
        <ul className="trends-add-menu" aria-label="Mesures à ajouter">
          {dayAddable.map((k) => {
            const m = trendMeasure(k)
            const hourly = k === 'wellbeing' || hourlyKeys.includes(k)
            return (
              <li key={k}>
                <button type="button" className={`trends-chip${hourly ? '' : ' is-daily'}`} data-tone={m.tone}
                  onClick={() => {
                    setKeys(canAdd(dayKeys, k) ? [...dayKeys, k] : [k])
                    if (hourly) setAdding(false)
                    else choosePeriod(dailyPeriod(k))
                  }}>
                  <span className="trends-chip-dot" aria-hidden="true" />{m.label}{k === 'heartRate' && ' · moyenne du jour'}
                </button>
              </li>
            )
          })}
          {unavailableRows}
        </ul>
        </>
      )}
      {adding && !isDay && (
        <>
        {blocked.length > 0 && (
          <p className="trends-add-caption">Deux unités au plus : retirez une courbe pour en ajouter une autre.</p>
        )}
        <ul className="trends-add-menu" aria-label="Mesures à ajouter">
          {addable.map((k) => {
            const m = trendMeasure(k)
            return (
              <li key={k}>
                <button type="button" className="trends-chip" data-tone={m.tone}
                  onClick={() => { setKeys([...shown, k]); setAdding(false) }}>
                  <span className="trends-chip-dot" aria-hidden="true" />{m.label}{k === 'heartRate' && ' · moyenne du jour'}
                </button>
              </li>
            )
          })}
          {unavailableRows}
          {blocked.map((k) => (
            <li key={k}>
              <button type="button" className="trends-chip is-pending" aria-disabled="true"
                aria-label={`${trendMeasure(k).label}, deux unités au plus : retirez une courbe`}>
                <span className="trends-chip-dot" aria-hidden="true" />{trendMeasure(k).label}
              </button>
            </li>
          ))}
          {pendingChips.map((k) => <PendingChip key={k} k={k} open={k === hintKey} onToggle={toggleHint} />)}
        </ul>
        {pendingHint}
        </>
      )}
      {isDay ? (
        <>
          <div className="trends-daynav">
            <button type="button" className="trends-daynav-btn is-prev" aria-label="Jour précédent" onClick={() => setDayDate(prevDay(day))}>
              <LineIcon name="chevron" size={18} />
            </button>
            <p className="trends-daynav-title">{day === data.today ? 'Aujourd’hui' : capFirst(longDay(day))}</p>
            <button type="button" className="trends-daynav-btn is-next" aria-label="Jour suivant" disabled={day >= data.today}
              onClick={() => setDayDate(nextDay(day))}>
              <LineIcon name="chevron" size={18} />
            </button>
          </div>
          {dayHourly && <DayChart date={day} faceOn={faceOn} view={dayReadings ? dayReadings(day) : { readings: [], note: null, nowHour: null }} />}
          <DayDetail summary={summary} data={data} keys={dayKeys} date={day} titled={false} readEntries={readDayEntries}
            extra={dayExtra?.(day, dayKeys) ?? null} />
        </>
      ) : shown.length ? (
        <>
          {filled && waitingNote}
          <Chart data={chartData} keys={shown} selected={sel} onSelect={setSelected} marks={marks} />
          {noteTone && (
            <ul className="trends-legend is-period" aria-label="Légende" data-tone={noteTone}>
              <li><span className="trends-legend-note" aria-hidden="true" />votre note</li>
              <li><span className="trends-legend-dot" aria-hidden="true" />l’estimation du jour</li>
            </ul>
          )}
          {hasFuture && (
            <p className="trends-future-legend">
              <span className="trends-future-swatch" aria-hidden="true" />attendu d’après vos habitudes
            </p>
          )}
          {sel
            ? <DayDetail data={data} keys={shown} date={sel} onClose={() => setSelected(null)} extra={dayExtra?.(sel, shown) ?? null} marks={marks} readEntries={readDayEntries} />
            : <p className="trends-hint">Touchez un jour pour son détail.</p>}
          {shown.some((k) => trendMeasure(k).gloss) && (
            // POLISH-SIM-6 : une abréviation dit son nom en toutes lettres une fois, ici
            <ul className="trends-gloss">
              {shown.map(trendMeasure).filter((m) => m.gloss).map((m) => (
                <li key={m.key}><span className="trends-gloss-term">{m.label}</span> : {m.gloss}</li>
              ))}
            </ul>
          )}
        </>
      ) : data.available.length ? (
        // T1 : aucune mesure choisie → les courbes disponibles en grandes puces, bien visibles
        <div className="trends-pick">
          {waitingNote}
          <p className="trends-pick-title">Choisissez une courbe</p>
          <ul className="trends-pick-list" aria-label="Courbes disponibles">
            {data.available.map((k) => {
              const m = trendMeasure(k)
              return (
                <li key={k}>
                  <button type="button" className="trends-chip trends-pick-chip" data-tone={m.tone} onClick={() => setKeys([k])}>
                    <span className="trends-chip-dot" aria-hidden="true" />{m.label}
                  </button>
                </li>
              )
            })}
            {pendingChips.map((k) => <PendingChip key={k} k={k} pick open={k === hintKey} onToggle={toggleHint} />)}
          </ul>
          {pendingHint}
        </div>
      ) : (
        waitingNote ?? <p className="trends-empty">Vos courbes apparaîtront après 3 jours de mesures.</p>
      )}
    </article>
  )
}


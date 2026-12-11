import { trendDomain } from '../services/trendsAxis'
import { formatDuration } from '../utils/format'
import { appLocale } from '../i18n/locale'

const stages = [
  ['awake', 'éveil', 'peach'], ['rem', 'paradoxal', 'lilac'],
  ['light', 'léger', 'stone'], ['deep', 'profond', 'night'],
]
const clockTime = (ms) => new Date(ms).toLocaleTimeString(appLocale(), { hour: '2-digit', minute: '2-digit' })

export function SleepPhases({ phases, deepMinutes }) {
  const start = Math.min(...phases.map((p) => p.start))
  const end = Math.max(...phases.map((p) => p.start + p.minutes * 60000))
  const x = (ms) => 4 + 332 * (ms - start) / (end - start)
  return <div className="trends-watch-detail">
    {deepMinutes != null && <span className="trends-detail-range">dont {formatDuration(deepMinutes)} de sommeil profond</span>}
    <svg className="trends-chart" viewBox="0 0 340 66" role="img" aria-label="Phases de la nuit">
      {phases.map((p, i) => {
        const row = stages.findIndex(([state]) => state === p.state)
        return <rect key={i} x={x(p.start)} y={row * 12} width={x(start + p.minutes * 60000) - 4} height="10"
          rx="2" data-tone={stages[row][2]} fill="var(--tone-label)">
          <title>{stages[row][1]} · {clockTime(p.start)} · {Math.round(p.minutes)} min</title>
        </rect>
      })}
      <text className="trends-axis" x="4" y="62">{clockTime(start)}</text>
      <text className="trends-axis" x="336" y="62" textAnchor="end">{clockTime(end)}</text>
    </svg>
    <div className="trends-phase-legend">{stages.map(([state, label, tone]) =>
      <span key={state} data-tone={tone}><i className="trends-legend-dot" />{label}</span>)}</div>
  </div>
}

export function HeartHours({ hours }) {
  const { lo, hi, ticks } = trendDomain('bpm', hours.map((p) => p.value))
  const x = (h) => 30 + 300 * h / 24
  const y = (v) => 96 - 80 * (v - lo) / (hi - lo)
  return <svg className="trends-chart trends-watch-detail" viewBox="0 0 340 118" role="img" aria-label="Cœur heure par heure" data-tone="rose">
    {ticks.map((v) => <g key={v}>
      <line className="trends-grid" x1="30" x2="330" y1={y(v)} y2={y(v)} />
      <text className="trends-axis" x="24" y={y(v) + 3} textAnchor="end">{v}</text>
    </g>)}
    <path className="trends-line" d={hours.map((p, i) =>
      `${i && hours[i - 1].hour === p.hour - 1 ? 'L' : 'M'}${x(p.hour)},${y(p.value)}`).join(' ')} />
    {hours.map((p) => <circle key={p.hour} cx={x(p.hour)} cy={y(p.value)} r="2.5" fill="var(--tone-label)">
      <title>{p.hour} h · {Math.round(p.value)} bpm</title>
    </circle>)}
    {[0, 12, 24].map((h) => <text key={h} className="trends-axis" x={x(h)} y="114" textAnchor="middle">{h} h</text>)}
  </svg>
}

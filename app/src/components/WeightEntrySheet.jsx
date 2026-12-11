import { useEffect, useState } from 'react'
import { appLocale, decimalMark, localeDate } from '../i18n/locale'
import { createEntry, listEntries } from '../storage/localHealthStorage'
import AddSheet from './AddSheet'
import './WeightEntrySheet.css'

const realNow = () => new Date()
const formatWeight = (kg, precision = 20) => kg.toLocaleString(appLocale(), {
  useGrouping: false, minimumFractionDigits: 1, maximumFractionDigits: precision,
})
const localTime = (date) => [date.getHours(), date.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':')
const isPositive = (value) => Number.isFinite(value) && value > 0

function parseWeight(text) {
  const value = text.trim()
  return /^(?:\d+(?:[,.]\d*)?|[,.]\d+)$/.test(value) ? Number(value.replace(',', '.')) : NaN
}

async function loadLastWeight() {
  const lists = await Promise.all(['weight', 'body_composition'].map((type) => listEntries({ type, limit: Infinity })))
  let latest = null
  let latestTime = -Infinity
  for (const row of lists.flat()) {
    const time = Date.parse(row?.at)
    if (time > latestTime && isPositive(row?.payload?.valueKg)) {
      latest = row
      latestTime = time
    }
  }
  return latest
}

export default function WeightEntrySheet({ onClose, now = realNow }) {
  const [last, setLast] = useState(undefined)
  const [readFailed, setReadFailed] = useState(false)
  const [weight, setWeight] = useState('')
  const [time, setTime] = useState(() => localTime(now()))
  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    loadLastWeight().then((entry) => {
      if (!active) return
      setLast(entry)
      if (entry) setWeight(formatWeight(entry.payload.valueKg))
    }).catch(() => {
      if (!active) return
      setLast(null)
      setReadFailed(true)
    })
    return () => { active = false }
  }, [])

  const changeWeight = (value) => {
    setWeight(value)
    setConfirming(false)
    setError(null)
  }
  const valueKg = parseWeight(weight)
  const step = (direction) => {
    const decimals = weight.trim().split(/[,.]/)[1]?.length ?? 0
    const precision = Math.min(20, Math.max(1, decimals))
    changeWeight(formatWeight(valueKg + direction / 10, precision))
  }

  const save = async (event) => {
    event.preventDefault()
    if (saving) return

    if (!isPositive(valueKg)) {
      setError('Saisissez un poids supérieur à 0 kg.')
      return
    }

    const date = now()
    const [hour, minute] = time.split(':').map(Number)
    date.setHours(hour, minute, 0, 0)
    if (!time || localTime(date) !== time) {
      setError('Choisissez une heure pour aujourd’hui.')
      return
    }
    if ((valueKg < 25 || valueKg > 300) && !confirming) {
      setError(null)
      setConfirming(true)
      return
    }

    setError(null)
    setSaving(true)
    try {
      await createEntry({ type: 'weight', source: 'app_weight', at: date.toISOString(), payload: { valueKg } })
    } catch {
      setError('Enregistrement impossible. Réessayez.')
      setSaving(false)
      return
    }
    window.dispatchEvent(new CustomEvent('health-entries-updated'))
    onClose()
  }

  return (
    <AddSheet title="Mon poids" onClose={saving ? undefined : onClose} focusOnOpen>
      {last === undefined ? (
        <p className="weight-entry-note" role="status">Recherche de la dernière pesée…</p>
      ) : (
        <form className="weight-entry" onSubmit={save} noValidate>
          <div className="weight-entry-scale">
            <button type="button" className="weight-entry-step" aria-label="Retirer 100 g"
              onClick={() => step(-1)} disabled={saving || !isPositive(valueKg) || valueKg <= 0.1}>−</button>
            <div className="weight-entry-value">
              <input aria-label="Poids (kg)" inputMode="decimal" value={weight} placeholder="0,0" disabled={saving}
                onChange={(event) => changeWeight(event.target.value.replace(/[,.]/g, decimalMark()))} />
              <span aria-hidden="true">kg</span>
            </div>
            <button type="button" className="weight-entry-step" aria-label="Ajouter 100 g"
              onClick={() => step(1)} disabled={saving || !isPositive(valueKg)}>+</button>
          </div>
          <label className="weight-entry-time">
            Aujourd’hui,
            <input aria-label="Heure de la pesée" type="time" value={time} disabled={saving}
              onChange={(event) => { setTime(event.target.value); setError(null) }} />
          </label>
          {last && (
            <p className="weight-entry-note">
              Dernière pesée : {formatWeight(last.payload.valueKg)} kg, le {localeDate(last.at, { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          )}
          {readFailed && <p className="weight-entry-note">Dernière pesée indisponible.</p>}
          {confirming && <p className="weight-entry-confirm" role="status">{weight.trim()} kg, c’est bien ça ?</p>}
          {error && <p className="weight-entry-note" role="alert">{error}</p>}
          <button type="submit" className="btn weight-entry-save" disabled={saving}>
            {confirming ? 'Confirmer' : 'Enregistrer'}
          </button>
        </form>
      )}
    </AddSheet>
  )
}

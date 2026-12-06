import { useEffect, useState } from 'react'
import { CHANGELOG } from '../data/changelog'
import { bannerHeadline, getLastSeenId, getUnseenEntries, markAllSeen } from '../services/whatsNew'
import { CURRENT_VERSION } from '../services/updateCheck'
import { APP_NAME } from '../config/brand'
import '../Food.css'
import '../components/WhatsNew.css'
import { localeDate } from '../i18n/locale.js'

const KIND_LABELS = {
  nouveau: 'Nouveau',
  'amélioration': 'Amélioration',
  correctif: 'Correctif',
}

function formatDate(iso) {
  const d = new Date(`${iso}T12:00:00`)
  return localeDate(d, { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function WhatsNew({ changelog = CHANGELOG }) {
  // Capturé à l'ouverture : les entrées restent marquées « nouveau » pendant la lecture.
  const [unseen] = useState(() => getUnseenEntries(changelog, getLastSeenId()))
  const unseenIds = new Set(unseen.map((e) => e.id))
  // POLISH-SIM-101 : la note à la une du bandeau (nouvelle navigation) passe en tête tant qu'elle n'est pas lue.
  const headline = bannerHeadline(unseen)
  const entries = headline?.aLaUne ? [headline, ...changelog.filter((e) => e.id !== headline.id)] : changelog

  useEffect(() => {
    markAllSeen(changelog)
  }, [changelog])

  return (
    <section className="food-page whats-new-page">
      <h2 className="page-title">Nouveautés</h2>
      <p className="page-intro">
        Ce qui a changé dans {APP_NAME}
        {/* POLISH-SIM-113 : la phrase suit l'ordre réel quand la note à la une passe devant */}
        {headline?.aLaUne ? ' : la note importante d’abord, puis de la plus récente à la plus ancienne.' : ', de la plus récente à la plus ancienne.'}
        {' '}Version installée : {CURRENT_VERSION}.
      </p>
      {changelog.length === 0 ? (
        <p className="hint">Aucune nouveauté pour le moment.</p>
      ) : (
        <ol className="whats-new-list">
          {entries.map((entry) => (
            <li key={entry.id} className={`whats-new-entry${unseenIds.has(entry.id) ? ' is-unseen' : ''}`}>
              <div className="whats-new-entry-meta">
                <span className={`whats-new-kind kind-${entry.kind}`}>{KIND_LABELS[entry.kind] ?? entry.kind}</span>
                <time dateTime={entry.date}>{formatDate(entry.date)}</time>
                {unseenIds.has(entry.id) && <span className="whats-new-dot" aria-label="non lu" />}
              </div>
              <h3 className="whats-new-entry-title">{entry.title}</h3>
              {entry.items?.length === 1 && <p className="whats-new-items whats-new-text">{entry.items[0]}</p>}
              {entry.items?.length > 1 && (
                <ul className="whats-new-items">
                  {entry.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

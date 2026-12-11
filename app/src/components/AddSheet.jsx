import { useId } from 'react'
import LineIcon from './LineIcon'
import './AddStrip.css'

export default function AddSheet({ title, onClose, focusOnOpen = false, children }) {
  const id = useId()
  return (
    <div className="wellbeing-modal-backdrop" role="presentation"
      onClick={(event) => { if (event.target === event.currentTarget) onClose?.() }}>
      <div className="wellbeing-modal add-sheet" role="dialog" aria-modal="true" aria-labelledby={id}
        onKeyDown={(event) => { if (event.key === 'Escape') onClose?.() }}>
        <div className="add-sheet-head">
          <h2 id={id} className="wellbeing-modal-title">{title}</h2>
          <button type="button" className="add-sheet-close" aria-label="Fermer" onClick={onClose} disabled={!onClose}
            autoFocus={focusOnOpen}>
            <LineIcon name="close" size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route, Outlet, Link } from 'react-router-dom'
import WhatsNew from './WhatsNew'
import WhatsNewBanner from '../components/WhatsNewBanner'
import { getLastSeenId } from '../services/whatsNew'
import { ALL_CHANGELOG as CHANGELOG } from '../data/changelog'

const LOG = [
  { id: 'b', date: '2026-10-10', kind: 'correctif', title: 'Graphique corrigé', items: ['Les dates ne se chevauchent plus.'] },
  { id: 'a', date: '2026-10-08', kind: 'nouveau', title: 'Page Nouveautés', items: [] },
]

function renderAt(path, ui) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="*" element={ui} />
      </Routes>
    </MemoryRouter>
  )
}

describe('WhatsNew page', () => {
  beforeEach(() => localStorage.clear())

  it('lists every changelog entry with its kind and items', () => {
    renderAt('/nouveautes', <WhatsNew changelog={LOG} />)
    expect(screen.getByRole('heading', { name: 'Nouveautés' })).toBeInTheDocument()
    expect(screen.getByText('Graphique corrigé')).toBeInTheDocument()
    expect(screen.getByText('Page Nouveautés')).toBeInTheDocument()
    expect(screen.getByText('Correctif')).toBeInTheDocument()
    expect(screen.getByText('Les dates ne se chevauchent plus.')).toBeInTheDocument()
  })

  it('marks entries as seen once opened, while still highlighting them', () => {
    renderAt('/nouveautes', <WhatsNew changelog={LOG} />)
    expect(getLastSeenId()).toBe('b')
    expect(screen.getAllByLabelText('non lu')).toHaveLength(2)
  })

  it('ships a valid changelog (file naming, newest first, known kinds)', () => {
    expect(CHANGELOG.length).toBeGreaterThan(0)
    const ids = CHANGELOG.map((e) => e.id)
    expect([...ids].sort().reverse()).toEqual(ids)
    for (const e of CHANGELOG) {
      expect(e.id).toMatch(/^\d{4}-\d{2}-\d{2}-\d{4}-[a-z0-9-]+$/)
      expect(e.id.startsWith(e.date)).toBe(true)
      expect(['nouveau', 'amélioration', 'correctif']).toContain(e.kind)
      expect(e.title).toBeTruthy()
      expect(Array.isArray(e.items)).toBe(true)
      // Les notes propres à l'iPhone (iphone/overlay/) portent la variante appstore
      if (e.variants !== undefined) expect(e.variants.length > 0 && e.variants.every((v) => ['play', 'sideload', 'appstore'].includes(v))).toBe(true)
    }
  })
})

describe('WhatsNewBanner', () => {
  beforeEach(() => localStorage.clear())

  it('summarises unseen entries and links to the page', () => {
    renderAt('/', <WhatsNewBanner changelog={LOG} />)
    expect(screen.getByRole('status')).toHaveTextContent('Graphique corrigé et 1 autre changement')
    expect(screen.getByRole('link', { name: 'Voir' })).toHaveAttribute('href', '/nouveautes')
  })

  it('is hidden after dismissal and stays hidden', () => {
    const { unmount } = renderAt('/', <WhatsNewBanner changelog={LOG} />)
    fireEvent.click(screen.getByRole('button', { name: /Masquer/ }))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    unmount()
    renderAt('/', <WhatsNewBanner changelog={LOG} />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('reappears only for entries added after the last visit', () => {
    localStorage.setItem('healthtrack-whats-new-last-seen', 'a')
    renderAt('/', <WhatsNewBanner changelog={LOG} />)
    expect(screen.getByRole('status')).toHaveTextContent('Graphique corrigé')
    expect(screen.getByRole('status')).not.toHaveTextContent('autre')
  })

  it('stays hidden after reading the Nouveautés page and coming back', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <WhatsNewBanner changelog={LOG} />
                <Link to="/">Accueil</Link>
                <Outlet />
              </>
            }
          >
            <Route index element={<p>Tableau de bord</p>} />
            <Route path="nouveautes" element={<WhatsNew changelog={LOG} />} />
          </Route>
        </Routes>
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('link', { name: 'Voir' }))
    expect(screen.getByRole('heading', { name: 'Nouveautés' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Accueil' }))
    expect(screen.getByText('Tableau de bord')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('is not shown on the Nouveautés page itself', () => {
    renderAt('/nouveautes', <WhatsNewBanner changelog={LOG} />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})

describe('WhatsNew page, une seule phrase (POLISH-REVUE-9)', () => {
  beforeEach(() => localStorage.clear())

  it('shows a lone item as a paragraph, and several items as a list', () => {
    const log = [
      { id: 'c', date: '2026-10-12', kind: 'amélioration', title: 'Deux points', items: ['Premier point.', 'Second point.'] },
      ...LOG,
    ]
    renderAt('/nouveautes', <WhatsNew changelog={log} />)
    const lone = screen.getByText('Les dates ne se chevauchent plus.')
    expect(lone.tagName).toBe('P')
    expect(lone.closest('ul')).toBeNull()
    const first = screen.getByText('Premier point.')
    expect(first.tagName).toBe('LI')
    expect(first.closest('ul')).toHaveClass('whats-new-items')
  })
})

describe('WhatsNew page, note à la une (POLISH-SIM-101)', () => {
  beforeEach(() => localStorage.clear())

  const WITH_HEADLINE = [
    { id: '2026-11-18-0100-c', date: '2026-11-18', kind: 'correctif', title: 'Petit correctif', items: [] },
    { id: '2026-11-15-0435-nav', date: '2026-11-15', kind: 'nouveau', aLaUne: true, title: 'Nouveaux onglets', items: [] },
    { id: '2026-11-10-0100-a', date: '2026-11-10', kind: 'amélioration', title: 'Ancienne note', items: [] },
  ]

  it('puts an unread headline note first', () => {
    localStorage.setItem('healthtrack-whats-new-last-seen', '2026-11-10-0100-a')
    renderAt('/nouveautes', <WhatsNew changelog={WITH_HEADLINE} />)
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(titles).toEqual(['Nouveaux onglets', 'Petit correctif', 'Ancienne note'])
    // POLISH-SIM-113 : la phrase d'en-tête dit l'ordre réel
    expect(screen.getByText(/la note importante d’abord, puis de la plus récente à la plus ancienne/)).toBeInTheDocument()
  })

  it('keeps date order once the headline note has been read', () => {
    localStorage.setItem('healthtrack-whats-new-last-seen', '2026-11-15-0435-nav')
    renderAt('/nouveautes', <WhatsNew changelog={WITH_HEADLINE} />)
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(titles).toEqual(['Petit correctif', 'Nouveaux onglets', 'Ancienne note'])
    expect(screen.getByText(/, de la plus récente à la plus ancienne\./)).toBeInTheDocument()
    expect(screen.queryByText(/note importante/)).toBeNull()
  })

  it('says where « Mon cycle » went in the navigation note (UPG-5)', () => {
    const nav = CHANGELOG.find((e) => e.id === '2026-11-15-0435-refonte-navigation')
    expect(nav.aLaUne).toBe(true)
    expect(nav.items.some((i) => /Mon cycle/.test(i) && /Règles/.test(i))).toBe(true)
  })
})

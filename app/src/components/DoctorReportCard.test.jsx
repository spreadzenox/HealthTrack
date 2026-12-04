import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

const dist = vi.hoisted(() => ({ play: false }))
vi.mock('../config/distribution', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, get FEATURES() { return actual.featuresFor(dist.play ? 'play' : 'sideload') } }
})

import DoctorReportCard from './DoctorReportCard'

const pdf = { bytes: new Uint8Array([1]), fileName: 'Halcya-rapport-2026-10-27.pdf' }
const renderCard = (props) => render(<MemoryRouter><DoctorReportCard {...props} /></MemoryRouter>)

describe('DoctorReportCard', () => {
  beforeEach(() => {
    dist.play = false
    localStorage.clear()
  })

  it('dans Sauvegarde, la carte est neutre ; ailleurs elle garde la couleur de la digestion (POLISH-REVUE-5)', () => {
    const { unmount } = renderCard({ firstAt: async () => null })
    expect(screen.getByTestId('doctor-report')).toHaveClass('fodmap-card')
    unmount()
    renderCard({ firstAt: async () => null, tone: 'neutral' })
    const card = screen.getByTestId('doctor-report')
    expect(card).not.toHaveClass('fodmap-card')
    expect(card).toHaveClass('data-block')
  })

  it('sur iPhone, dit où retrouver le PDF dans l’app Fichiers (correctif iPhone 09 fondu)', async () => {
    const save = vi.fn(async () => ({ saved: 'documents', shared: true, platform: 'ios' }))
    renderCard({ create: vi.fn(async () => pdf), save, firstAt: async () => null })
    fireEvent.click(screen.getByRole('button', { name: 'Préparer le rapport' }))
    fireEvent.click(screen.getByRole('button', { name: 'Créer le PDF' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(
      'Halcya-rapport-2026-10-27.pdf est aussi dans l’app Fichiers › Sur mon iPhone › Halcya.'))
  })

  it('sideload : préparer, choisir 12 semaines et le bien-être, puis créer et ranger dans Documents', async () => {
    const create = vi.fn(async () => pdf)
    const save = vi.fn(async () => ({ saved: 'documents', shared: true }))
    renderCard({ create, save, firstAt: async () => null })
    expect(screen.getByText('Rapport PDF pour mon médecin')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Préparer le rapport' }))

    // 4 semaines par défaut, bien-être décoché
    expect(screen.getByRole('radio', { name: '4 sem.' })).toBeChecked()
    const wellbeing = screen.getByRole('checkbox', { name: /bien-être estimé/ })
    expect(wellbeing).not.toBeChecked()

    fireEvent.click(screen.getByRole('radio', { name: '12 sem.' }))
    fireEvent.click(wellbeing)
    fireEvent.click(screen.getByRole('button', { name: 'Créer le PDF' }))

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Halcya-rapport-2026-10-27.pdf est dans Documents'))
    expect(create).toHaveBeenCalledWith({ weeks: 12, includeWellbeing: true })
    expect(save).toHaveBeenCalledWith(pdf)
  })

  it('après la feuille de partage fermée, « Envoyer à nouveau » la rouvre sans recréer le PDF (POLISH-SIM-201)', async () => {
    const create = vi.fn(async () => pdf)
    const save = vi.fn(async () => ({ saved: 'documents', shared: false, platform: 'android', uri: 'file:///Documents/r.pdf' }))
    const share = vi.fn(async () => true)
    renderCard({ create, save, share, firstAt: async () => null })
    fireEvent.click(screen.getByRole('button', { name: 'Préparer le rapport' }))
    expect(screen.queryByRole('button', { name: 'Envoyer à nouveau' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Créer le PDF' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Envoyer à nouveau' }))
    await waitFor(() => expect(share).toHaveBeenCalledWith('file:///Documents/r.pdf'))
    expect(create).toHaveBeenCalledTimes(1)
    expect(save).toHaveBeenCalledTimes(1)
  })

  it('téléchargé dans un navigateur : pas de « Envoyer à nouveau »', async () => {
    renderCard({ create: vi.fn(async () => pdf), save: async () => ({ saved: 'download' }), firstAt: async () => null })
    fireEvent.click(screen.getByRole('button', { name: 'Préparer le rapport' }))
    fireEvent.click(screen.getByRole('button', { name: 'Créer le PDF' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('téléchargé'))
    expect(screen.queryByRole('button', { name: 'Envoyer à nouveau' })).toBeNull()
  })

  it('aucune lecture du visage : la case du bien-être estimé n’est pas proposée (POLISH-SIM-57)', async () => {
    const create = vi.fn(async () => pdf)
    renderCard({ create, save: async () => ({ saved: 'download' }), count: async () => 3, firstAt: async () => null, faceCount: async () => 0 })
    fireEvent.click(await screen.findByRole('button', { name: 'Préparer le rapport' }))
    await waitFor(() => expect(screen.queryByRole('checkbox', { name: /bien-être estimé/ })).toBeNull())
    fireEvent.click(screen.getByRole('button', { name: 'Créer le PDF' }))
    await waitFor(() => expect(create).toHaveBeenCalledWith({ weeks: 4, includeWellbeing: false }))
  })

  it('des lectures du visage, ou un comptage en échec : la case reste proposée', async () => {
    const { unmount } = renderCard({ count: async () => 3, firstAt: async () => null, faceCount: async () => 12 })
    fireEvent.click(await screen.findByRole('button', { name: 'Préparer le rapport' }))
    expect(screen.getByRole('checkbox', { name: /bien-être estimé/ })).toBeInTheDocument()
    unmount()
    renderCard({ count: async () => 3, firstAt: async () => null, faceCount: async () => { throw new Error('x') } })
    fireEvent.click(await screen.findByRole('button', { name: 'Préparer le rapport' }))
    expect(screen.getByRole('checkbox', { name: /bien-être estimé/ })).toBeInTheDocument()
  })

  it('peu de jours d’usage : la période proposée est 2 semaines (POLISH-SIM-12)', async () => {
    renderCard({ count: async () => 3, firstAt: async () => new Date(Date.now() - 6 * 86400000).toISOString() })
    fireEvent.click(await screen.findByRole('button', { name: 'Préparer le rapport' }))
    await waitFor(() => expect(screen.getByRole('radio', { name: '2 sem.' })).toBeChecked())
  })

  it('un choix fait à la main n’est pas écrasé par la date de départ', async () => {
    let resolve
    const firstAt = () => new Promise((r) => { resolve = r })
    renderCard({ count: async () => 3, firstAt })
    fireEvent.click(await screen.findByRole('button', { name: 'Préparer le rapport' }))
    fireEvent.click(screen.getByRole('radio', { name: '12 sem.' }))
    resolve(new Date(Date.now() - 2 * 86400000).toISOString())
    await new Promise((r) => setTimeout(r, 0))
    expect(screen.getByRole('radio', { name: '12 sem.' })).toBeChecked()
  })

  it('depuis Agir (#rapport-medecin) : la carte vient à l’écran', async () => {
    const scroll = vi.fn()
    window.HTMLElement.prototype.scrollIntoView = scroll
    render(<MemoryRouter initialEntries={['/data#rapport-medecin']}><DoctorReportCard count={async () => 1} firstAt={async () => null} /></MemoryRouter>)
    await waitFor(() => expect(scroll).toHaveBeenCalled())
    delete window.HTMLElement.prototype.scrollIntoView
  })

  it('après « Créer le PDF », la confirmation vient à l’écran, au-dessus de la barre du bas (POLISH-SIM-67)', async () => {
    const scroll = vi.fn()
    window.HTMLElement.prototype.scrollIntoView = scroll
    renderCard({ create: vi.fn(async () => pdf), save: vi.fn(async () => ({ saved: 'download' })), count: async () => 1 })
    fireEvent.click(await screen.findByRole('button', { name: 'Préparer le rapport' }))
    expect(scroll).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Créer le PDF' }))
    const status = await screen.findByRole('status')
    await waitFor(() => expect(scroll).toHaveBeenCalledWith({ behavior: 'smooth', block: 'nearest' }))
    expect(scroll.mock.contexts[0]).toBe(status)
    expect(status).toHaveClass('report-status')
    delete window.HTMLElement.prototype.scrollIntoView
  })

  it('rien de noté : pas de rapport vide, une phrase dit quand il se remplit', async () => {
    const count = vi.fn(async () => 0)
    renderCard({ count })
    await waitFor(() => expect(screen.getByText(/se remplit dès votre première note digestive/)).toBeInTheDocument())
    expect(screen.queryByRole('button', { name: 'Préparer le rapport' })).not.toBeInTheDocument()
    expect(count).toHaveBeenCalled()
  })

  it('une note digestive ou un repas suffit pour préparer le rapport', async () => {
    renderCard({ count: async () => 1 })
    expect(await screen.findByRole('button', { name: 'Préparer le rapport' })).toBeInTheDocument()
    expect(screen.queryByText(/se remplit dès/)).not.toBeInTheDocument()
  })

  it('si le comptage échoue, le bouton reste (jamais bloqué par erreur)', async () => {
    renderCard({ count: async () => { throw new Error('idb') } })
    await new Promise((r) => setTimeout(r, 0))
    expect(screen.getByRole('button', { name: 'Préparer le rapport' })).toBeInTheDocument()
  })

  it('par défaut, le bien-être estimé n’est pas inclus', async () => {
    const create = vi.fn(async () => pdf)
    renderCard({ create, save: async () => ({ saved: 'download' }) })
    fireEvent.click(screen.getByRole('button', { name: 'Préparer le rapport' }))
    fireEvent.click(screen.getByRole('button', { name: 'Créer le PDF' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('téléchargé'))
    expect(create).toHaveBeenCalledWith({ weeks: 4, includeWellbeing: false })
  })

  it('erreur : message simple, rien de cassé', async () => {
    renderCard({ create: async () => { throw new Error('police introuvable') }, save: vi.fn() })
    fireEvent.click(screen.getByRole('button', { name: 'Préparer le rapport' }))
    fireEvent.click(screen.getByRole('button', { name: 'Créer le PDF' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('n’a pas pu être créé : police introuvable'))
  })

  it('play sans premium : « Débloquer » vers la page Premium, pas de création', () => {
    dist.play = true
    const create = vi.fn()
    renderCard({ create })
    expect(screen.getByRole('link', { name: 'Débloquer' })).toHaveAttribute('href', '/premium')
    expect(screen.queryByRole('button', { name: 'Préparer le rapport' })).not.toBeInTheDocument()
    expect(create).not.toHaveBeenCalled()
  })

  it('play sans premium et rien de noté : pas de « Débloquer » pour un rapport vide (POL-PLAY-79)', async () => {
    dist.play = true
    renderCard({ count: async () => 0 })
    await waitFor(() => expect(screen.getByText(/se remplit dès votre première note digestive/)).toBeInTheDocument())
    expect(screen.queryByRole('link', { name: 'Débloquer' })).not.toBeInTheDocument()
    expect(screen.getByText('premium')).toBeInTheDocument()
  })
})

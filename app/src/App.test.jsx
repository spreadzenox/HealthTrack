import { describe, it, expect, vi } from 'vitest'
import { render, screen, within, fireEvent, waitFor } from '@testing-library/react'
import App from './App'
import { APP_NAME } from './config/brand'

// Pas d'appel réseau réel vers GitHub : sa réponse arrivait parfois après la fin du fichier de test
// (« window is not defined » dans UpdateBanner, CI rouge au hasard).
vi.mock('./services/updateCheck', async (importOriginal) => ({
  ...(await importOriginal()),
  fetchLatestRelease: vi.fn(async () => null),
}))

describe('App', () => {
  it('renders and shows navigation', () => {
    const { container } = render(<App />)
    expect(container.querySelector('img.header-logo')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: new RegExp(APP_NAME, 'i') })).toBeInTheDocument()
    const nav = screen.getByRole('navigation', { name: 'Principal' })
    expect(within(nav).getByRole('link', { name: /Accueil/ })).toHaveAttribute('href', '/')
    expect(within(nav).getByRole('link', { name: /Ma journée/ })).toHaveAttribute('href', '/ma-journee')
    expect(within(nav).getByRole('link', { name: /Objectifs/ })).toHaveAttribute('href', '/recommendations')
    expect(within(nav).getByRole('link', { name: /Données/ })).toHaveAttribute('href', '/tendances')
    // refonte « Compagnon », étape 1 : Sources n'est plus un onglet
    expect(within(nav).queryByRole('link', { name: /Sources/ })).toBeNull()
  })

  it('reaches secondary pages through the « Réglages » button at the top right', async () => {
    render(<App />)
    fireEvent.click(screen.getByRole('link', { name: /^Réglages/ }))
    // La page Réglages arrive paresseusement (App.jsx : lazy(() => import('./pages/More')), qui tire
    // le journal eager) : sous charge, sa transformation dépasse les 3 s par défaut de findBy*
    // (setup.js) alors que le lien finit par apparaître. On attend l'arrivée réelle du chunk.
    expect(await screen.findByRole('link', { name: /Sauvegarde/ }, { timeout: 15_000 })).toHaveAttribute('href', '/data')
    expect(screen.getByRole('link', { name: /Sources/ })).toHaveAttribute('href', '/connectors')
    expect(screen.getByRole('link', { name: /Paramètres/ })).toHaveAttribute('href', '/settings')
  }, 20_000)

  it('changer de page remonte en haut (on ne reste pas au milieu de la page précédente)', async () => {
    render(<App />)
    document.documentElement.scrollTop = 1200
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Principal' })).getByRole('link', { name: /Ma journée/ }))
    await screen.findByRole('heading', { name: 'Ma journée' })
    expect(document.documentElement.scrollTop).toBe(0)
  })

  it('une adresse inconnue ramène à l’Accueil au lieu d’une page blanche', async () => {
    window.history.pushState({}, '', '/whats-new')
    render(<App />)
    expect(await screen.findByRole('navigation', { name: 'Principal' })).toBeInTheDocument()
    // au premier lancement, la page attend de savoir s'il faut l'onboarding (Layout)
    await waitFor(() => expect(window.location.pathname).toBe('/'))
  })
})

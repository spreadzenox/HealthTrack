import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, within, waitFor, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Trends from './Trends'
import { readMeasureDays } from '../services/trendsMeasureDays'
import { enterExampleMode, exitExampleMode, isExampleMode as isExample } from '../storage/exampleMode'


const NOW = new Date(2026, 10, 7, 20)
const band = (mean) => ({ mean, low: mean - 0.4, high: mean + 0.4, sd: 0.3 })
const states = {
  showDigestiveCurve: false,
  days: ['2026-11-04', '2026-11-05', '2026-11-06', '2026-11-07'].map((date, i) => ({
    date, future: false, observed: { wellbeing: i === 1, digestion: false }, wellbeing: band(3), digestion: band(3), digestionOwn: band(3),
  })).concat([{ date: '2026-11-08', future: true, observed: { wellbeing: false, digestion: false }, wellbeing: band(3), digestion: band(3), digestionOwn: band(3) }]),
}
const days = [4, 5, 6, 7].map((d) => ({ dateKey: `2026-11-0${d}`, summary: { sleepMinutes: 400 + d, steps: 6000 + d } }))

const burst = (d, h, sad, arousal) => ({ type: 'face_burst', at: new Date(2026, 10, d, h).toISOString(), payload: { trigger: 'unlock', valid: 3, values: { valence: 0, arousal } } })
const face = [
  ...[1, 2, 3, 4].flatMap((d) => [burst(d, 9, 0.05, 0.1), burst(d, 17, 0.05, 0.2)]),
  burst(5, 9, 0.15, -0.3), burst(5, 13, 0.15, -0.2),
  { type: 'wellbeing', at: new Date(2026, 10, 5, 21).toISOString(), payload: { score: 2.5 } },
]
const contributions = { wellbeing: { '2026-11-05': [
  { key: 'sleepMinutes', label: 'Sommeil', theme: 'sleep', horizon: 'short', points: -0.4, value: 300, usual: 420 },
  { key: 'steps', label: 'Pas', theme: 'activity', horizon: 'short', points: 0.2, value: 9000, usual: 7000 },
] } }

const changes = { wellbeing: [{ date: '2026-10-25', before: 3, after: 2, shift: -1, size: 1, t: 5, confirmedOn: '2026-11-01' }], sleepMinutes: [{ date: '2026-10-27', before: 450, after: 390, shift: -60, size: 1, t: 5, confirmedOn: '2026-11-03' }] }

const renderAt = (path) => render(
  <MemoryRouter initialEntries={[path]}>
    <Trends now={NOW} readDays={async () => days} readDayStates={async () => states}
      readFaceEntries={async () => face} readDayContributions={async () => contributions}
      readDayChanges={async () => changes} />
  </MemoryRouter>,
)

describe('Journal › Tendances (ORG-3)', () => {
  beforeEach(() => sessionStorage.clear())

  it('POLISH-SIM-130 : les courbes choisies restent quand on revient sur l’onglet ; un lien ?mesure= garde la priorité', async () => {
    const first = renderAt('/tendances')
    fireEvent.click(await screen.findByRole('button', { name: 'Ajouter une mesure' }))
    fireEvent.click(within(screen.getByRole('list', { name: 'Mesures à ajouter' })).getByRole('button', { name: /Pas/ }))
    expect(screen.getByRole('img', { name: 'Courbe de Bien-être, Pas' })).toBeInTheDocument()
    first.unmount()
    const back = renderAt('/tendances')
    expect(await screen.findByRole('img', { name: 'Courbe de Bien-être, Pas' })).toBeInTheDocument()
    back.unmount()
    renderAt('/tendances?mesure=sleep')
    expect(await screen.findByRole('img', { name: 'Courbe de Sommeil' })).toBeInTheDocument()
  })

  it('POLISH-SIM-130 : un choix gardé dont aucune mesure n’a de courbe laisse la vue par défaut', async () => {
    sessionStorage.setItem('halcya.trends.keys', JSON.stringify(['weight']))
    renderAt('/tendances')
    expect(await screen.findByRole('img', { name: 'Courbe de Bien-être' })).toBeInTheDocument()
  })

  it('sous les onglets de Données, une carte avec les mesures, « + » et Jour / Semaine / Mois', async () => {
    renderAt('/tendances')
    expect(screen.getByRole('navigation', { name: 'Données' })).toBeInTheDocument()
    const chips = await screen.findByRole('list', { name: 'Mesures affichées' })
    expect(within(chips).getByText('Bien-être').closest('li')).toHaveAttribute('data-tone', 'mint')
    expect(screen.getByRole('button', { name: 'Semaine' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: /Courbe de Bien-être/ })).toBeInTheDocument()
    expect(screen.queryByText('Votre forme')).toBeNull()
  })

  it('« + » ajoute une mesure qui a au moins 3 points ; un axe par unité', async () => {
    renderAt('/tendances')
    fireEvent.click(await screen.findByRole('button', { name: 'Ajouter une mesure' }))
    const menu = screen.getByRole('list', { name: 'Mesures à ajouter' })
    fireEvent.click(within(menu).getByRole('button', { name: 'Sommeil' }))
    expect(screen.getByRole('img', { name: 'Courbe de Bien-être, Sommeil' })).toBeInTheDocument()
  })

  it('POLISH-SIM-3 : chaque axe dit son unité ; avec deux axes, chacun prend la couleur de sa courbe', async () => {
    const { container } = renderAt('/tendances')
    await screen.findByRole('img', { name: 'Courbe de Bien-être' })
    const units = () => [...container.querySelectorAll('.trends-axis-unit')]
    expect(units().map((u) => u.textContent)).toEqual(['/5'])
    expect(units()[0]).not.toHaveAttribute('data-tone')
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une mesure' }))
    fireEvent.click(within(screen.getByRole('list', { name: 'Mesures à ajouter' })).getByRole('button', { name: 'Sommeil' }))
    expect(units().map((u) => [u.textContent, u.getAttribute('data-tone')])).toEqual([['/5', 'mint'], ['h', 'night']])
    const sleepTicks = [...container.querySelectorAll('.trends-axis[data-tone="night"]')]
    expect(sleepTicks.length).toBeGreaterThan(1)
  })

  it('POLISH-SIM-6 : VFC et FC au repos disent une fois leur nom en toutes lettres sous les mesures', async () => {
    const hrDays = [4, 5, 6, 7].map((d) => ({ dateKey: `2026-11-0${d}`, summary: { hrv: 40 + d, restingHr: 58 + d } }))
    const { container } = render(
      <MemoryRouter initialEntries={['/tendances?mesure=hrv']}>
        <Trends now={NOW} readDays={async () => hrDays} readDayStates={async () => null}
          readFaceEntries={async () => []} readDayContributions={async () => null} readDayChanges={async () => null} />
      </MemoryRouter>,
    )
    await screen.findByRole('img', { name: 'Courbe de Variabilité cardiaque' })
    // Pas d'attendu tracé pour la VFC : pas de mot « attendu » au-dessus d'un futur vide
    expect(container.querySelector('.trends-future-label')).toBeNull()
    const gloss = () => [...container.querySelectorAll('.trends-gloss li')].map((li) => li.textContent)
    expect(gloss()).toEqual(['Variabilité cardiaque : mesurée pendant la nuit, en millisecondes'])
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une mesure' }))
    fireEvent.click(within(screen.getByRole('list', { name: 'Mesures à ajouter' })).getByRole('button', { name: /Cœur au repos/ }))
    expect(gloss()).toHaveLength(2)
    expect(gloss()[1]).toBe('Cœur au repos : fréquence cardiaque au repos, en battements par minute')
  })

  it('POLISH-SIM-6 : rien à expliquer pour le bien-être seul', async () => {
    const { container } = renderAt('/tendances')
    await screen.findByRole('img', { name: 'Courbe de Bien-être' })
    expect(container.querySelector('.trends-gloss')).toBeNull()
  })

  it('POLISH-SIM-54 : le confort digestif dit une fois la note de chaque niveau sous la courbe', async () => {
    const gutStates = { ...states, showDigestiveCurve: true }
    const { container } = render(
      <MemoryRouter initialEntries={['/tendances?mesure=digestion']}>
        <Trends now={NOW} readDays={async () => days} readDayStates={async () => gutStates}
          readFaceEntries={async () => []} readDayContributions={async () => null} readDayChanges={async () => null} />
      </MemoryRouter>,
    )
    await screen.findByRole('img', { name: 'Courbe de Confort digestif' })
    const gloss = [...container.querySelectorAll('.trends-gloss li')].map((li) => li.textContent)
    expect(gloss).toEqual(['Confort digestif : Calme 5, Gêne 3, Douleur 1'])
  })

  it('POLISH-NOTE-LOSANGE : une « douleur » lissée vers 2,5 garde sa note (1) en losange sur la courbe, avec sa légende', async () => {
    // trois jours notés (la courbe vient à 3 points) : deux « calme » où l'estimation y est, une « douleur » lissée
    const gutDay = (d, level, mean) => ({ ...d, observed: { wellbeing: false, digestion: true }, noted: { wellbeing: null, digestion: level }, digestionOwn: band(mean) })
    const gutStates = { ...states, showDigestiveCurve: false, days: states.days.map((d) => (
      { '2026-11-04': gutDay(d, 'calm', 5), '2026-11-05': gutDay(d, 'calm', 5), '2026-11-06': gutDay(d, 'pain', 1.9) }[d.date] ?? d)) }
    const { container } = render(
      <MemoryRouter initialEntries={['/tendances?mesure=digestion']}>
        <Trends now={NOW} readDays={async () => days} readDayStates={async () => gutStates}
          readFaceEntries={async () => []} readDayContributions={async () => null} readDayChanges={async () => null} />
      </MemoryRouter>,
    )
    const chart = await screen.findByRole('img', { name: 'Courbe de Confort digestif' })
    const notes = chart.querySelectorAll('.trends-note')
    // POLISH-NOTE-TOUJOURS : un losange par jour noté, aussi sur les deux « calme » où l'estimation y est
    expect(notes).toHaveLength(3)
    const dots = chart.querySelectorAll('.trends-dot.is-full')
    expect(Number(notes[0].getAttribute('y')) + 4).toBeCloseTo(Number(dots[0].getAttribute('cy')), 5)
    expect(Number(notes[2].getAttribute('y'))).toBeGreaterThan(Number(dots[2].getAttribute('cy')))
    const legend = within(container.querySelector('.trends-legend.is-period'))
    expect(legend.getByText('votre note')).toBeInTheDocument()
    expect(legend.getByText('l’estimation du jour')).toBeInTheDocument()
  })

  it('POLISH-NOTE-LOSANGE : sans jour noté, ni losange ni légende', async () => {
    const { container } = renderAt('/tendances')
    await screen.findByRole('img', { name: 'Courbe de Bien-être' })
    expect(container.querySelector('.trends-chart .trends-note')).toBeNull()
    expect(container.querySelector('.trends-legend.is-period')).toBeNull()
  })

  it('POLISH-SIM-28 : la grille suit chaque graduation de l’axe de gauche, aucune ligne grise isolée', async () => {
    const { container } = renderAt('/tendances')
    await screen.findByRole('img', { name: 'Courbe de Bien-être' })
    const grid = [...container.querySelectorAll('.trends-chart .trends-grid')].map((l) => l.getAttribute('y1'))
    const ticks = [...container.querySelectorAll('.trends-chart .trends-axis.mono[text-anchor="end"]')]
    expect(ticks.length).toBeGreaterThan(1)
    expect(grid).toHaveLength(ticks.length)
    ticks.forEach((t, i) => expect(Number(grid[i])).toBeCloseTo(Number(t.getAttribute('y')) - 3, 5))
  })

  it('POLISH-SIM-13 : la partie pointillée après « auj. » commence par le mot « attendu »', async () => {
    const { container } = renderAt('/tendances')
    await screen.findByRole('img', { name: 'Courbe de Bien-être' })
    const label = container.querySelector('.trends-future-label')
    expect(label).toHaveTextContent('attendu')
    expect(Number(label.getAttribute('x'))).toBeGreaterThan(Number(container.querySelector('.trends-today line').getAttribute('x1')))
  })

  it('POLISH-SIM-61 : sous la courbe, le pointillé dit d’où il vient', async () => {
    const { container } = renderAt('/tendances')
    await screen.findByRole('img', { name: 'Courbe de Bien-être' })
    const legend = container.querySelector('.trends-future-legend')
    expect(legend).toHaveTextContent('attendu d’après vos habitudes')
    expect(legend.querySelector('.trends-future-swatch')).not.toBeNull()
  })

  it('POLISH-SIM-61 : une mesure sans attendu s’arrête à aujourd’hui, sans jours futurs vides ni légende', async () => {
    const { container } = renderAt('/tendances?mesure=sleep')
    await screen.findByRole('img', { name: 'Courbe de Sommeil' })
    expect(screen.getByRole('button', { name: 'samedi 7 novembre' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'dimanche 8 novembre' })).toBeNull()
    expect(container.querySelector('.trends-future-legend')).toBeNull()
    // Le bien-être ajouté ramène son attendu, donc les jours futurs
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une mesure' }))
    fireEvent.click(within(screen.getByRole('list', { name: 'Mesures à ajouter' })).getByRole('button', { name: /Bien-être/ }))
    expect(screen.getByRole('button', { name: 'dimanche 8 novembre' })).toBeInTheDocument()
    expect(container.querySelector('.trends-future-legend')).not.toBeNull()
  })

  it('toucher un jour passé montre sa valeur, jamais un « attendu » ; un jour futur, l’attendu et sa fourchette', async () => {
    renderAt('/tendances')
    await screen.findByRole('img', { name: /Courbe/ })
    fireEvent.click(screen.getByRole('button', { name: 'jeudi 5 novembre' }))
    const past = screen.getByRole('group', { name: /Détail du jeudi 5 novembre/ })
    // POLISH-SIM-188 : 2 lectures du visage ne comptent pas, le chiffre du jour est la note donnée (3)
    expect(past).toHaveTextContent('votre note')
    expect(past.querySelector('.trends-detail-value')).toHaveTextContent('3,0/5')
    expect(past.textContent).not.toMatch(/attendu|habitudes/i)
    fireEvent.click(screen.getByRole('button', { name: 'dimanche 8 novembre' }))
    const future = screen.getByRole('group', { name: /Détail du dimanche 8 novembre/ })
    expect(future).toHaveTextContent('D’après vos habitudes')
    expect(future).toHaveTextContent(/à/)
  })

  it('ORG-3c : un jour passé dit ses lectures et sa note, humeur et éveil, et ce qui a pu peser', async () => {
    renderAt('/tendances')
    await screen.findByRole('img', { name: /Courbe/ })
    fireEvent.click(screen.getByRole('button', { name: 'jeudi 5 novembre' }))
    const detail = screen.getByRole('group', { name: /Détail du jeudi 5 novembre/ })
    expect(detail).toHaveTextContent('2 lectures du visage')
    // T3 : la note dit son chiffre une seule fois, sur la ligne du bien-être
    expect(detail).toHaveTextContent(/votre note|vous avez noté \d · estimé avec (le visage|les jours voisins)/)
    expect(detail.textContent).not.toMatch(/\d,\d et /)
    expect(detail.textContent.match(/not[eé]/g)).toHaveLength(1)
    // HUMEUR-MAISON : l'étoile des expressions (HSEmotion) n'existe plus
    expect(within(detail).queryByRole('region', { name: 'Expressions du visage' })).toBeNull()
    expect(within(detail).getByRole('img', { name: 'Humeur et éveil : 2 lectures' })).toBeInTheDocument()
    expect(detail).toHaveTextContent('Éveil plutôt calme, moins que d’habitude')
    // T4 : les légendes de la maquette, l'habitude étant connue
    expect(detail).toHaveTextContent('Chaque point est une lecture ; le cercle gris, votre habitude.')
    // contributions lues au premier jour touché (budget de lectures)
    const weigh = await within(detail).findByRole('region', { name: 'Ce qui a pu jouer ce jour-là' })
    // T4 : ce qui s'est passé, avec la valeur, et l'unité « pt »
    expect(within(weigh).getByText('Nuits plus courtes que d’habitude (5 h)').closest('li')).toHaveAttribute('data-tone', 'night')
    expect(weigh).toHaveTextContent('−0,40 pt')
    expect(detail.textContent).not.toMatch(/diagnostic|cause/i)
  })

  it('POLISH-SIM-161 : bien-être et confort digestif affichés, le jour dit ce qui a pu jouer sur les deux', async () => {
    const both = { ...contributions, digestion: { '2026-11-05': [
      { key: 'fodmapFructans', label: 'Fructanes', theme: 'nutrition', horizon: 'short', points: -0.6, value: 2, usual: 0.5 },
    ] } }
    const gut = { ...states, showDigestiveCurve: true, days: states.days.map((d) => ({ ...d, observed: { ...d.observed, digestion: !d.future } })) }
    render(
      <MemoryRouter initialEntries={['/tendances']}>
        <Trends now={NOW} readDays={async () => days} readDayStates={async () => gut}
          readFaceEntries={async () => face} readDayContributions={async () => both} readDayChanges={async () => changes} />
      </MemoryRouter>,
    )
    await screen.findByRole('img', { name: /Courbe/ })
    if (!screen.queryByRole('img', { name: /Confort digestif/ })) {
      fireEvent.click(screen.getByRole('button', { name: 'Ajouter une mesure' }))
      fireEvent.click(within(screen.getByRole('list', { name: 'Mesures à ajouter' })).getByRole('button', { name: /Confort digestif/ }))
    }
    expect(screen.getByRole('img', { name: 'Courbe de Bien-être, Confort digestif' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'jeudi 5 novembre' }))
    const detail = screen.getByRole('group', { name: /Détail du jeudi 5 novembre/ })
    const weigh = await within(detail).findByRole('region', { name: 'Ce qui a pu jouer ce jour-là' })
    await waitFor(() => expect(weigh).toHaveTextContent('Sur votre confort digestif'))
    expect(weigh).toHaveTextContent('Sur votre bien-être')
  })

  it('POLISH-SIM-34 : sous « Sommeil » seul, ni lectures du visage ni facteurs du bien-être', async () => {
    renderAt('/tendances?mesure=sleep')
    await screen.findByRole('img', { name: /Courbe de Sommeil/ })
    fireEvent.click(screen.getByRole('button', { name: 'jeudi 5 novembre' }))
    const detail = screen.getByRole('group', { name: /Détail du jeudi 5 novembre/ })
    expect(detail).toHaveTextContent('Sommeil')
    expect(detail.textContent).not.toMatch(/lectures? du visage/)
    await new Promise((r) => setTimeout(r, 20))
    expect(within(detail).queryByRole('region', { name: 'Ce qui a pu jouer ce jour-là' })).toBeNull()
  })

  it('TS-2 : vue Mois, repère « changement » avec niveau avant et après et « Au même moment », jamais de cause', async () => {
    renderAt('/tendances')
    fireEvent.click(await screen.findByRole('button', { name: 'Mois' }))
    // changements lus à la première vue Mois (budget de lectures)
    await waitFor(() => expect(document.querySelectorAll('.trends-change')).toHaveLength(1))
    fireEvent.click(screen.getByRole('button', { name: 'dimanche 25 octobre' }))
    const detail = screen.getByRole('group', { name: /Détail du dimanche 25 octobre/ })
    expect(detail).toHaveTextContent('Changement durable : bien-être')
    expect(detail).toHaveTextContent(/Niveau avant 3,4 \/5, après 2,6 \/5/)
    expect(detail).toHaveTextContent('Au même moment : sommeil')
    expect(detail.textContent).not.toMatch(/cause|à cause|parce que/i)
  })

  it('POLISH-SIM-147 : sans aucune note ni lecture, le jour ne donne pas de bien-être estimé', async () => {
    const never = { ...states, days: states.days.map((d) => ({ ...d, observed: { wellbeing: false, digestion: false } })) }
    render(
      <MemoryRouter initialEntries={['/tendances?vue=jour']}>
        <Trends now={NOW} readDays={async () => days} readDayStates={async () => never}
          readFaceEntries={async () => []} readDayContributions={async () => ({})} readDayChanges={async () => ({})} />
      </MemoryRouter>,
    )
    const detail = await screen.findByRole('group', { name: /Détail du samedi 7 novembre/ })
    expect(detail).toHaveTextContent('Pas encore de note')
    expect(detail.textContent).not.toMatch(/estimé|3,0/)
    // POLISH-JOUR-SANS-VISAGE : sans lecture du visage activée, le graphique ne parle pas du visage
    expect(screen.getByText('Pas de note de bien-être ce jour-là')).toBeInTheDocument()
    expect(screen.queryByText(/lecture du visage/)).not.toBeInTheDocument()
  })

  // Correction T2 du propriétaire (07/11 vers 23:50) : la vue Jour de la maquette, l'ancien historique retiré
  it('T2/T3 : ?vue=jour ouvre le dernier jour qui a une lecture ; › jusqu’à aujourd’hui ; lectures en points, note en losange', async () => {
    renderAt('/tendances?vue=jour')
    // T3 : rien encore le 7 ni le 6 → la vue s'ouvre sur le 5, pas sur un jour vide
    expect(await screen.findByRole('img', { name: 'Bien-être du jeudi 5 novembre, heure par heure' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Jour' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Jour suivant' }))
    fireEvent.click(screen.getByRole('button', { name: 'Jour suivant' }))
    expect(screen.getByRole('img', { name: 'Bien-être du samedi 7 novembre, heure par heure' })).toBeInTheDocument()
    expect(screen.getByText('Aucune lecture du visage ce jour-là')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Jour suivant' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Jour précédent' }))
    fireEvent.click(screen.getByRole('button', { name: 'Jour précédent' }))
    const chart = screen.getByRole('img', { name: 'Bien-être du jeudi 5 novembre, heure par heure' })
    expect(chart.querySelectorAll('.trends-reading')).toHaveLength(2)
    expect(chart.querySelectorAll('.trends-note')).toHaveLength(1)
    const legend = screen.getByRole('list', { name: 'Légende' })
    expect(within(legend).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['une lecture du visage', 'votre note'])
    // dessous, le même détail du jour qu'en Semaine
    const detail = screen.getByRole('group', { name: /Détail du jeudi 5 novembre/ })
    expect(within(detail).getByRole('img', { name: 'Humeur et éveil : 2 lectures' })).toBeInTheDocument()
    // l'ancien détail est retiré (une information n'a qu'une maison)
    const page = document.body.textContent
    expect(page).not.toMatch(/moyenne|Fiabilité mesurée|diagnostic|Deux modèles embarqués|Valence/i)
  })

  it('étape 7a : le détail d’un jour passé liste « Vos saisies » (lues pour ce jour seulement) ; un jour futur, rien', async () => {
    const asked = []
    const readDayEntries = async ({ since }) => {
      asked.push(new Date(since).getDate())
      return [{ id: 9, type: 'gut', source: 'app_gut', at: new Date(2026, 10, 5, 20).toISOString(), payload: { level: 'discomfort' } }]
        .filter((e) => new Date(e.at).getDate() === new Date(since).getDate())
    }
    render(
      <MemoryRouter initialEntries={['/tendances']}>
        <Trends now={NOW} readDays={async () => days} readDayStates={async () => states}
          readFaceEntries={async () => face} readDayContributions={async () => contributions}
          readDayChanges={async () => changes} readDayEntries={readDayEntries} />
      </MemoryRouter>,
    )
    await screen.findByRole('img', { name: /Courbe/ })
    fireEvent.click(screen.getByRole('button', { name: 'jeudi 5 novembre' }))
    const detail = screen.getByRole('group', { name: /Détail du jeudi 5 novembre/ })
    const mine = await within(detail).findByRole('region', { name: 'Vos saisies' })
    expect(within(mine).getByText('Gêne')).toBeInTheDocument()
    expect(asked).toContain(5)
    fireEvent.click(screen.getByRole('button', { name: 'Jour' }))
    const dayDetail = screen.getByRole('group', { name: /Détail du jeudi 5 novembre/ })
    expect(await within(dayDetail).findByRole('region', { name: 'Vos saisies' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Semaine' }))
    fireEvent.click(screen.getByRole('button', { name: 'dimanche 8 novembre' }))
    const future = screen.getByRole('group', { name: /Détail du dimanche 8 novembre/ })
    expect(within(future).queryByRole('region', { name: 'Vos saisies' })).toBeNull()
  })

  it('T2 : un jour touché en Semaine s’ouvre en Jour', async () => {
    renderAt('/tendances')
    await screen.findByRole('img', { name: /Courbe/ })
    fireEvent.click(screen.getByRole('button', { name: 'jeudi 5 novembre' }))
    fireEvent.click(screen.getByRole('button', { name: 'Jour' }))
    expect(screen.getByRole('img', { name: 'Bien-être du jeudi 5 novembre, heure par heure' })).toBeInTheDocument()
  })

  it('T2 : « + » en Jour : les mesures sans détail heure par heure sont grisées, les toucher passe en Semaine', async () => {
    renderAt('/tendances?vue=jour')
    fireEvent.click(await screen.findByRole('button', { name: 'Ajouter une mesure' }))
    const menu = screen.getByRole('list', { name: 'Mesures à ajouter' })
    const sleep = within(menu).getByRole('button', { name: 'Sommeil' })
    expect(sleep).toHaveClass('is-daily')
    expect(screen.getByText('Une valeur par jour : ces courbes s’ouvrent en Semaine')).toBeInTheDocument()
    fireEvent.click(sleep)
    expect(screen.getByRole('button', { name: 'Semaine' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: 'Courbe de Bien-être, Sommeil' })).toBeInTheDocument()
  })

  it('POLISH-SIM-107 : la mesure choisie (Sommeil) reste en passant de Semaine à Jour, et au retour', async () => {
    renderAt('/tendances?mesure=sleep')
    await screen.findByRole('img', { name: 'Courbe de Sommeil' })
    fireEvent.click(screen.getByRole('button', { name: 'jeudi 5 novembre' }))
    fireEvent.click(screen.getByRole('button', { name: 'Jour' }))
    const chips = screen.getByRole('list', { name: 'Mesures affichées' })
    expect(within(chips).getByText('Sommeil')).toBeInTheDocument()
    expect(within(chips).queryByText('Bien-être')).toBeNull()
    // la courbe heure par heure est celle du bien-être : pas sous « Sommeil » seul
    expect(screen.queryByRole('img', { name: /heure par heure/ })).toBeNull()
    expect(screen.getByRole('group', { name: /Détail du jeudi 5 novembre/ })).toHaveTextContent('Sommeil')
    // « + » propose le bien-être, qui a son détail heure par heure : on reste en Jour
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une mesure' }))
    const wb = within(screen.getByRole('list', { name: 'Mesures à ajouter' })).getByRole('button', { name: /Bien-être/ })
    expect(wb).not.toHaveClass('is-daily')
    fireEvent.click(wb)
    expect(screen.getByRole('button', { name: 'Jour' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: 'Bien-être du jeudi 5 novembre, heure par heure' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Retirer Bien-être' }))
    fireEvent.click(screen.getByRole('button', { name: 'Semaine' }))
    expect(screen.getByRole('img', { name: 'Courbe de Sommeil' })).toBeInTheDocument()
  })

  // Correction T1 du propriétaire (07/11 vers 23:50) : jamais une carte vide à l'ouverture
  const renderWith = (path, { st = states, d = days, f = face } = {}) => render(
    <MemoryRouter initialEntries={[path]}>
      <Trends now={NOW} readDays={async () => d} readDayStates={async () => st}
        readFaceEntries={async () => f} readDayContributions={async () => null} readDayChanges={async () => ({})} />
    </MemoryRouter>,
  )

  it('T1 : bien-être sur 2 jours seulement → vue Jour à l’ouverture', async () => {
    const two = { ...states, days: states.days.filter((x) => x.date >= '2026-11-06') }
    renderWith('/tendances', { st: two })
    expect(await screen.findByRole('img', { name: /heure par heure/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Jour' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('POLISH-SIM-200 : avec l’objectif digestion, Bien-être et Confort digestif ensemble à l’ouverture', async () => {
    const gutDays = { ...states, showDigestiveCurve: true, days: states.days.map((x) => ({ ...x, observed: { ...x.observed, digestion: !x.future } })) }
    localStorage.setItem('healthtrack_onboarding', JSON.stringify({ done: true, goals: ['wellbeing', 'gut'] }))
    try {
      renderWith('/tendances', { st: gutDays })
      expect(await screen.findByRole('img', { name: 'Courbe de Bien-être, Confort digestif' })).toBeInTheDocument()
    } finally {
      localStorage.removeItem('healthtrack_onboarding')
    }
  })

  it('POLISH-SIM-200 : sans l’objectif digestion, le bien-être seul (T1 inchangée)', async () => {
    const gutDays = { ...states, showDigestiveCurve: true, days: states.days.map((x) => ({ ...x, observed: { ...x.observed, digestion: !x.future } })) }
    localStorage.setItem('healthtrack_onboarding', JSON.stringify({ done: true, goals: ['wellbeing'] }))
    try {
      renderWith('/tendances', { st: gutDays })
      expect(await screen.findByRole('img', { name: 'Courbe de Bien-être' })).toBeInTheDocument()
    } finally {
      localStorage.removeItem('healthtrack_onboarding')
    }
  })

  it('T1 : sans bien-être, la première mesure qui a une courbe s’affiche en Semaine', async () => {
    renderWith('/tendances', { st: null, f: [] })
    expect(await screen.findByRole('img', { name: 'Courbe de Sommeil' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Semaine' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('T1 : mesure demandée sans courbe → les mesures disponibles en grandes puces, sans « Choisissez… avec + »', async () => {
    renderWith('/tendances?mesure=digestion', { st: null, f: [] })
    const pick = await screen.findByRole('list', { name: 'Courbes disponibles' })
    expect(screen.queryByText(/Choisissez une mesure/)).toBeNull()
    expect(screen.queryByRole('button', { name: 'Ajouter une mesure' })).toBeNull()
    fireEvent.click(within(pick).getByRole('button', { name: /Pas/ }))
    expect(screen.getByRole('img', { name: 'Courbe de Pas' })).toBeInTheDocument()
  })
  it('historique vierge : seulement le message, sans Jour / Semaine / Mois qui ne montreraient rien (revue 09/11)', async () => {
    renderWith('/tendances', { st: null, d: [], f: [] })
    expect(await screen.findByText('Vos courbes apparaîtront après 3 jours de mesures.')).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Période' })).toBeNull()
    expect(screen.queryByRole('list', { name: 'Mesures affichées' })).toBeNull()
  })
})

describe('POLISH-SIM-47 : le poids dans Tendances', () => {
  it('les pesées (poids, composition) sont lues avec les autres mesures', async () => {
    const fake = async ({ type }) => (type === 'weight'
      ? [5, 6].map((d) => ({ type, source: 'app_weight', at: new Date(2026, 10, d, 8).toISOString(), payload: { valueKg: 80 - d / 10 } }))
      : type === 'body_composition'
        ? [{ type, source: 'withings', at: new Date(2026, 10, 7, 7).toISOString(), payload: { valueKg: 79.1 } }]
        : [])
    const got = await readMeasureDays(NOW, fake)
    expect(got.map((d) => [d.dateKey, d.summary.weightKg])).toEqual([['2026-11-07', 79.1], ['2026-11-06', 79.4], ['2026-11-05', 79.5]])
  })
})

describe('POLISH-SIM-47 : graduations du poids', () => {
  // POLISH-SIM-165 : l'axe du poids couvre au moins 2 kg, donc un pas de 0,5 kg (le pas de 0,25 n'arrive plus)
  it('graduations rondes sur au moins 2 kg (77,5, jamais « 77,3 »)', async () => {
    const weighIns = [5, 6, 7].map((d, i) => ({ dateKey: `2026-11-0${d}`, summary: { weightKg: [77.9, 77.4, 77.1][i] } }))
    const { container } = render(
      <MemoryRouter initialEntries={['/tendances?mesure=weight']}>
        <Trends now={NOW} readDays={async () => weighIns} readDayStates={async () => null}
          readFaceEntries={async () => []} readDayContributions={async () => null} readDayChanges={async () => null} />
      </MemoryRouter>,
    )
    await waitFor(() => expect(container.querySelector('.trends-axis.mono')).not.toBeNull())
    const labels = [...container.querySelectorAll('.trends-axis.mono')].map((t) => t.textContent)
    expect(labels).toContain('77,5')
    expect(labels).not.toContain('77,3')
    const nums = labels.map((t) => Number(t.replace(',', '.'))).filter(Number.isFinite)
    expect(Math.max(...nums) - Math.min(...nums)).toBeGreaterThanOrEqual(2)
  })
})

describe('POLISH-SIM-81 : une mesure touchée en Jour garde sa courbe', () => {
  // Des pas cette semaine, trois pesées plus anciennes (une balance, un premier jour) : le poids n'a de courbe qu'en Mois
  const steps = [4, 5, 6, 7].map((d) => ({ dateKey: `2026-11-0${d}`, summary: { steps: 6000 + d } }))
  const weighIns = [14, 21, 28].map((d, i) => ({ dateKey: `2026-10-${d}`, summary: { weightKg: [78.2, 77.9, 77.6][i] } }))
  const note = [{ type: 'wellbeing', at: new Date(2026, 10, 7, 9).toISOString(), payload: { score: 4 } }]
  const open = async (d) => {
    render(
      <MemoryRouter initialEntries={['/tendances?vue=jour']}>
        <Trends now={NOW} readDays={async () => d} readDayStates={async () => null}
          readFaceEntries={async () => note} readDayContributions={async () => null} readDayChanges={async () => null} />
      </MemoryRouter>,
    )
    fireEvent.click(await screen.findByRole('button', { name: 'Ajouter une mesure' }))
    return screen.getByRole('list', { name: 'Mesures à ajouter' })
  }
  it('« Poids » sans courbe en Semaine ouvre le Mois, avec sa courbe', async () => {
    const menu = await open([...steps, ...weighIns])
    expect(screen.getByText('Une valeur par jour : ces courbes s’ouvrent en Semaine ou en Mois')).toBeInTheDocument()
    fireEvent.click(within(menu).getByRole('button', { name: /Poids/ }))
    expect(screen.getByRole('img', { name: 'Courbe de Poids' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mois' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText('Choisissez une courbe')).toBeNull()
  })
  it('« Pas », qui a sa courbe en Semaine, ouvre toujours la Semaine', async () => {
    const menu = await open([...steps, ...weighIns])
    fireEvent.click(within(menu).getByRole('button', { name: /Pas/ }))
    expect(screen.getByRole('img', { name: 'Courbe de Pas' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Semaine' })).toHaveAttribute('aria-pressed', 'true')
  })
  it('toutes les mesures ont une courbe en Semaine : la phrase ne parle que de la Semaine', async () => {
    await open(steps)
    expect(screen.getByText('Une valeur par jour : ces courbes s’ouvrent en Semaine')).toBeInTheDocument()
  })
  // POLISH-SIM-81b : du Mois à la Semaine, la mesure choisie qui n'a de courbe qu'en Mois reste visible, grisée
  it('« Poids » choisi en Mois reste en Semaine, grisé, et ramène au Mois', async () => {
    const menu = await open([...steps, ...weighIns])
    fireEvent.click(within(menu).getByRole('button', { name: /Poids/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Semaine' }))
    expect(screen.queryByRole('img', { name: 'Courbe de Poids' })).toBeNull()
    const back = screen.getByRole('button', { name: 'Poids, en Mois' })
    fireEvent.click(back)
    expect(screen.getByRole('button', { name: 'Mois' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: 'Courbe de Poids' })).toBeInTheDocument()
  })
  it('une mesure qui a sa courbe en Semaine n’est pas doublée d’une puce grisée', async () => {
    const menu = await open([...steps, ...weighIns])
    fireEvent.click(within(menu).getByRole('button', { name: /Pas/ }))
    expect(screen.queryByRole('button', { name: /, en Mois$/ })).toBeNull()
  })
})

describe('REFONTE-7b-2 (2) : l’exemple de la visite se charge sans montrer l’état vide', () => {
  beforeEach(() => sessionStorage.clear())

  it('à l’entrée et à la sortie du mode exemple : le chargement, jamais les données d’avant', async () => {
    let release
    const slow = () => (isExample() ? new Promise((r) => (release = () => r(states))) : Promise.resolve(null))
    const { container } = render(
      <MemoryRouter initialEntries={['/tendances?vue=jour']}>
        <Trends now={NOW} readDays={async () => (isExample() ? days : [])} readDayStates={slow}
          readFaceEntries={async () => (isExample() ? face : [])} readDayContributions={async () => null} readDayChanges={async () => null} />
      </MemoryRouter>,
    )
    expect(await screen.findByText(/Vos courbes apparaîtront/)).toBeInTheDocument()
    try {
      act(() => enterExampleMode([]))
      expect(screen.queryByText(/Vos courbes apparaîtront/)).toBeNull()
      expect(container.querySelector('.loading .spinner')).not.toBeNull()
      await waitFor(() => expect(release).toBeTypeOf('function'))
      await act(async () => release())
      expect(await screen.findByRole('list', { name: 'Mesures affichées' })).toBeInTheDocument()
    } finally {
      act(() => exitExampleMode())
    }
    expect(await screen.findByText(/Vos courbes apparaîtront/)).toBeInTheDocument()
  })

  it('une nouvelle saisie hors exemple relit la page sans repasser par le chargement', async () => {
    let n = 0
    const { container } = render(
      <MemoryRouter initialEntries={['/tendances']}>
        <Trends now={NOW} readDays={async () => days} readDayStates={() => (n++ ? new Promise(() => {}) : Promise.resolve(states))}
          readFaceEntries={async () => face} readDayContributions={async () => null} readDayChanges={async () => null} />
      </MemoryRouter>,
    )
    await screen.findByRole('img', { name: 'Courbe de Bien-être' })
    act(() => { window.dispatchEvent(new CustomEvent('health-entries-updated')) })
    expect(container.querySelector('.loading .spinner')).toBeNull()
    expect(screen.getByRole('img', { name: 'Courbe de Bien-être' })).toBeInTheDocument()
  })
})

describe('POLISH-SIM-151 : « Poids » de l’Accueil avant la 3ᵉ pesée', () => {
  const steps = [4, 5, 6, 7].map((d) => ({ dateKey: `2026-11-0${d}`, summary: { steps: 6000 + d } }))
  const weighIns = [6, 7].map((d, i) => ({ dateKey: `2026-11-0${d}`, summary: { weightKg: [78.2, 77.9][i] } }))
  const open = (d) => render(
    <MemoryRouter initialEntries={['/tendances?mesure=weight']}>
      <Trends now={NOW} readDays={async () => d} readDayStates={async () => null}
        readFaceEntries={async () => []} readDayContributions={async () => null} readDayChanges={async () => null} />
    </MemoryRouter>,
  )
  it('deux pesées : la page dit quand la courbe arrive, au-dessus des autres courbes', async () => {
    open([...steps.slice(0, 2), ...steps.slice(2).map((s, i) => ({ ...s, summary: { ...s.summary, ...weighIns[i].summary } }))])
    expect(await screen.findByText('Poids : la courbe arrive à 3 pesées.')).toBeInTheDocument()
    expect(screen.getByText('Choisissez une courbe')).toBeInTheDocument()
  })
  it('une seule pesée et rien d’autre : la même phrase, à la place du message général', async () => {
    open(weighIns.slice(0, 1))
    expect(await screen.findByText('Poids : la courbe arrive à 3 pesées.')).toBeInTheDocument()
    expect(screen.queryByText('Vos courbes apparaîtront après 3 jours de mesures.')).toBeNull()
  })
  it('trois pesées : la courbe, sans la phrase', async () => {
    open([...weighIns, { dateKey: '2026-11-05', summary: { weightKg: 78.4 } }])
    expect(await screen.findByRole('img', { name: 'Courbe de Poids' })).toBeInTheDocument()
    expect(screen.queryByText(/la courbe arrive/)).toBeNull()
  })
})

describe('POLISH-SIM-94 : une mesure qui n’a pas encore sa courbe reste visible, grisée', () => {
  const steps = [4, 5, 6, 7].map((d) => ({ dateKey: `2026-11-0${d}`, summary: { steps: 6000 + d } }))
  const withToday = (extra) => [...steps.slice(0, 3), { ...steps[3], summary: { ...steps[3].summary, ...extra } }]
  const open = (d) => render(
    <MemoryRouter initialEntries={['/tendances']}>
      <Trends now={NOW} readDays={async () => d} readDayStates={async () => null}
        readFaceEntries={async () => []} readDayContributions={async () => null} readDayChanges={async () => null} />
    </MemoryRouter>,
  )
  it('une première pesée : « + » propose « Poids · dès 3 pesées », grisé ; le toucher dit où en est le poids', async () => {
    open(withToday({ weightKg: 78.2 }))
    await screen.findByRole('img', { name: 'Courbe de Pas' })
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une mesure' }))
    const menu = screen.getByRole('list', { name: 'Mesures à ajouter' })
    const chip = within(menu).getByRole('button', { name: 'Poids, la courbe arrive à 3 pesées' })
    expect(chip).toHaveClass('is-pending')
    expect(chip).toHaveTextContent('Poids · dès 3 pesées')
    // à la taille des autres puces de « + » (is-daily les mettait à 44 px, les voisines font 32 px)
    expect(chip).not.toHaveClass('is-daily')
    expect(chip).not.toHaveClass('trends-pick-chip')
    expect(chip).toHaveAttribute('aria-expanded', 'false')
    // POLISH-SIM-193 : la puce n'est plus muette, elle n'ajoute pas de courbe pour autant
    fireEvent.click(chip)
    expect(chip).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Poids : 1 pesée sur 3 ce mois-ci.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Noter mon poids' })).toHaveAttribute('href', '/nutrition')
    expect(screen.getByRole('img', { name: 'Courbe de Pas' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Courbe de Poids' })).toBeNull()
    fireEvent.click(chip)
    expect(screen.queryByText('Poids : 1 pesée sur 3 ce mois-ci.')).toBeNull()
  })
  it('une autre mesure trop jeune : « dès 3 jours »', async () => {
    open(withToday({ weightKg: 78.2, sleepMinutes: 420 }))
    await screen.findByRole('img', { name: 'Courbe de Pas' })
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une mesure' }))
    const menu = screen.getByRole('list', { name: 'Mesures à ajouter' })
    const chip = within(menu).getByRole('button', { name: 'Sommeil, la courbe arrive après 3 jours de mesures' })
    expect(chip).toHaveTextContent('Sommeil · dès 3 jours')
    fireEvent.click(chip)
    expect(screen.getByText('Sommeil : 1 jour sur 3 ce mois-ci.')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Noter mon poids' })).toBeNull()
  })
  it('avec les pas seuls, le menu explique quelles mesures attendent un appareil', async () => {
    open(steps)
    await screen.findByRole('img', { name: 'Courbe de Pas' })
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une mesure' }))
    const menu = screen.getByRole('list', { name: 'Mesures à ajouter' })
    expect(within(menu).getByRole('button', { name: 'Sommeil profond · aucune donnée reçue' })).toBeDisabled()
  })
  it('une seule pesée et rien d’autre, sans venir de l’Accueil : la phrase du poids au lieu du message général', async () => {
    open([{ dateKey: '2026-11-06', summary: { weightKg: 78.2 } }])
    expect(await screen.findByText('Poids : la courbe arrive à 3 pesées.')).toBeInTheDocument()
    expect(screen.queryByText('Vos courbes apparaîtront après 3 jours de mesures.')).toBeNull()
  })
})

describe('POLISH-SIM-158 : une mesure d’une troisième unité reste visible dans « + », grisée', () => {
  const days = [4, 5, 6, 7].map((d) => ({ dateKey: `2026-11-0${d}`, summary: { steps: 6000 + d, sleepMinutes: 420 + d, restingHr: 58 + d } }))
  const open = () => render(
    <MemoryRouter initialEntries={['/tendances']}>
      <Trends now={NOW} readDays={async () => days} readDayStates={async () => null}
        readFaceEntries={async () => []} readDayContributions={async () => null} readDayChanges={async () => null} />
    </MemoryRouter>,
  )
  it('deux unités affichées : la troisième est grisée, avec la raison, et ne fait rien', async () => {
    open()
    await screen.findByRole('img', { name: /Courbe de/ })
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une mesure' }))
    let menu = screen.getByRole('list', { name: 'Mesures à ajouter' })
    const shownFirst = ['Pas', 'Sommeil', 'Cœur au repos'].filter((l) => screen.queryByRole('img', { name: `Courbe de ${l}` }))
    expect(shownFirst).toHaveLength(1)
    const second = ['Pas', 'Sommeil', 'Cœur au repos'].find((l) => !shownFirst.includes(l))
    fireEvent.click(within(menu).getByRole('button', { name: second }))
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une mesure' }))
    menu = screen.getByRole('list', { name: 'Mesures à ajouter' })
    const third = ['Pas', 'Sommeil', 'Cœur au repos'].find((l) => l !== second && !shownFirst.includes(l))
    const chip = within(menu).getByRole('button', { name: `${third}, deux unités au plus : retirez une courbe` })
    expect(chip).toHaveAttribute('aria-disabled', 'true')
    expect(chip).toHaveTextContent(third)
    expect(screen.getByText('Deux unités au plus : retirez une courbe pour en ajouter une autre.')).toBeInTheDocument()
    fireEvent.click(chip)
    expect(screen.queryByRole('img', { name: `Courbe de ${third}` })).toBeNull()
  })
})

describe('POLISH-SIM-218 : jour 1, la première note de bien-être ne vide plus la Semaine', () => {
  const steps = [4, 5, 6, 7].map((d) => ({ dateKey: `2026-11-0${d}`, summary: { steps: 6000 + d } }))
  const firstNote = {
    showDigestiveCurve: false,
    days: [{ date: '2026-11-07', future: false, observed: { wellbeing: true, digestion: false }, wellbeing: band(3), digestion: null, digestionOwn: null }],
  }
  const open = (dayStates) => render(
    <MemoryRouter initialEntries={['/tendances']}>
      <Trends now={NOW} readDays={async () => steps} readDayStates={async () => dayStates}
        readFaceEntries={async () => [{ type: 'wellbeing', at: new Date(2026, 10, 7, 9).toISOString(), payload: { score: 3 } }]}
        readDayContributions={async () => null} readDayChanges={async () => null} />
    </MemoryRouter>,
  )
  beforeEach(() => sessionStorage.clear())
  it('en Semaine, la courbe des pas reste, et le bien-être dit quand la sienne arrive', async () => {
    open(firstNote)
    fireEvent.click(await screen.findByRole('button', { name: 'Semaine' }))
    expect(screen.getByRole('img', { name: 'Courbe de Pas' })).toBeInTheDocument()
    expect(screen.getByText('Bien-être : la courbe arrive après 3 jours de mesures.')).toBeInTheDocument()
    expect(screen.queryByText('Choisissez une courbe')).toBeNull()
  })
})

it('ouvre le cœur depuis Aujourd’hui dès le premier jour et propose les phases de la même nuit', async () => {
  const watch = [{ dateKey: '2026-11-07', summary: { sleepMinutes: 80, deepMinutes: 80, meanHeartRate: 65,
    sleepPhases: [{ state: 'deep', start: Date.parse('2026-11-07T02:00'), minutes: 80 }],
    heartHours: [{ hour: 7, value: 65 }] } }]
  render(<MemoryRouter initialEntries={['/tendances?mesure=heartRate']}>
    <Trends now={NOW} readDays={async () => watch} readDayStates={async () => null} readFaceEntries={async () => []} />
  </MemoryRouter>)
  expect(await screen.findByRole('img', { name: 'Cœur heure par heure' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Ajouter une mesure' }))
  fireEvent.click(screen.getByRole('button', { name: 'Sommeil' }))
  expect(screen.getByRole('img', { name: 'Phases de la nuit' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Jour' })).toHaveAttribute('aria-pressed', 'true')
})

it('relit les relevés locaux des courbes et distingue les deux types de variabilité', async () => {
  const at = NOW.toISOString()
  const entries = [
    { type: 'heart_rate', at, payload: { subtype: 'heartRate', bpm: 73 } },
    { type: 'heart_rate', at, payload: { subtype: 'heartRateVariabilitySdnn', value: 42 } },
    { type: 'heart_rate', at, payload: { subtype: 'heartRateVariability', value: 38 } },
    { type: 'heart_rate', at, payload: { subtype: 'oxygenSaturation', value: 97, during: 'sleep' } },
    { type: 'calories', at, payload: { value: 310 } },
  ]
  const list = async ({ type, subtypes }) => entries.filter((e) => e.type === type && (!subtypes || subtypes.includes(e.payload.subtype)))
  const [day] = await readMeasureDays(NOW, list)
  expect(day.summary).toMatchObject({ meanHeartRate: 73, hrvSdnn: 42, hrv: 38, nightOxygen: 97, burnedKcal: 310 })
})

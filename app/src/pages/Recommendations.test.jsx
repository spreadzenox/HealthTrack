import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, within, fireEvent, act } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import Recommendations from './Recommendations'
import { startChallenge, defaultPlan } from '../services/fodmapChallenge'
import { createTrial, sleepScreenPiste } from '../services/trials'

const f = (key, label, effect, { theme = 'sleep', actionable = true, net = true, horizon = 'short' } = {}) => ({
  key, label, theme, actionable, outcome: 'wellbeing', horizon, effect, low: effect - 0.15, high: effect + 0.15, net,
  usualChange: { amount: 50, unit: 'min', text: '50 min de sommeil de plus' }, perUnit: 0.01, center: 400, days: 30,
})
const h = (id, label, status, factors = [], daysHave = 30, daysNeeded = 14) => ({ id, label, window: 'le jour même et la veille', status, daysHave, daysNeeded, factors })
const lockedOutcome = (daysHave, extra = {}) => ({
  status: 'locked', daysToFirst: 14 - daysHave, daysHave, beatsPersistence: null,
  horizons: { short: h('short', 'Court terme', 'locked', [], daysHave, 14), medium: h('medium', 'Moyen terme', 'locked', [], daysHave, 21), long: h('long', 'Long terme', 'locked', [], daysHave, 42) },
  ...extra,
})
const readyResults = {
  outcomes: {
    wellbeing: {
      status: 'partial', beatsPersistence: true, daysToFirst: 0,
      horizons: {
        short: h('short', 'Court terme', 'ready', [f('sleepMinutes', 'Sommeil', 0.4), f('screen_minutes', 'Temps d’écran', -0.2, { theme: 'context', net: false }), f('hrv_ms', 'VFC', 0.3, { theme: 'body', actionable: false })]),
        medium: h('medium', 'Moyen terme', 'ready', [f('steps', 'Pas', 0.25, { theme: 'activity', horizon: 'medium' })], 30, 21),
        long: { ...h('long', 'Long terme', 'locked', [], 30, 42), window: 'de 7 à 27 jours avant' },
      },
    },
    digestion: lockedOutcome(3, { symptomDays: 1, symptomDaysNeeded: 5, daysToFirst: 25 }),
  },
}

function Where() {
  const loc = useLocation()
  return <p data-testid="where">{loc.pathname} {loc.state?.open ?? ''}</p>
}
const renderPage = (props, results) => render(
  <MemoryRouter initialEntries={['/recommendations']}>
    <Routes>
      <Route path="/recommendations" element={<Recommendations read={async () => results} {...props} />} />
      <Route path="*" element={<Where />} />
    </Routes>
  </MemoryRouter>,
)

/** REFONTE-6c-3 : avec les familles, « Ce qui va avec » se replie ; l'ouvrir pour lire ses barres. */
function openWeigh(name = 'Ce qui va avec votre bien-être') {
  const weigh = screen.getByRole('region', { name })
  const toggle = within(weigh).queryByRole('button', { name: 'Afficher les détails' })
  if (toggle) fireEvent.click(toggle)
  return weigh
}

describe('Analyses sur le contrat de la méthode (ORG-4, ORG-6)', () => {
  beforeEach(() => localStorage.clear())

  it('avant les résultats : un seul compte à rebours, la phrase du propriétaire et « Noter maintenant »', async () => {
    renderPage({}, { outcomes: { wellbeing: lockedOutcome(5), digestion: lockedOutcome(0) } })
    const card = await screen.findByTestId('reco-countdown-wellbeing')
    // POLISH-SIM-116 : le même palier qu'Objectifs et l'Accueil (premier score au 7e jour noté), puis les pistes
    expect(within(card).getByRole('heading')).toHaveTextContent('Premier score dans 2 jours notés')
    expect(card.querySelector('.pistes-count')).toHaveTextContent('5 sur 7 jours notés, pas forcément d’affilée')
    // PROP-SIM-22 : une seule échéance, la prochaine ; le jour des pistes est dans « Comment c'est calculé »
    expect(card).not.toHaveTextContent(/Pistes au|pistes dans/)
    expect(card).toHaveTextContent('Notez votre bien-être chaque jour : Halcya cherchera ensuite quels facteurs sont statistiquement liés à votre bien-être.')
    expect(within(card).getByRole('button', { name: 'Noter maintenant' })).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/Sur quelques semaines|Autres liens repérés|Bientôt|Dans les heures|Benjamini/)
  })

  it('POLISH-SIM-116 : score passé, la page compte les jours jusqu’aux pistes et ne renvoie plus à Objectifs', async () => {
    renderPage({}, { outcomes: { wellbeing: lockedOutcome(9), digestion: lockedOutcome(0) } })
    const card = await screen.findByTestId('reco-countdown-wellbeing')
    expect(within(card).getByRole('heading')).toHaveTextContent('Vos pistes dans 5 jours notés')
    expect(card.querySelector('.pistes-count')).toHaveTextContent('9 sur 14 jours notés, pas forcément d’affilée')
    // POLISH-SIM-208 : la page s'ouvre depuis Objectifs (« ← Objectifs ») : elle n'y renvoie plus
    expect(card).not.toHaveTextContent('Votre score est déjà dans Objectifs.')
    expect(card.querySelector('.reco-stages')).toBeNull()
    expect(card).not.toHaveTextContent('premiers résultats')
  })

  it('REFONTE-6b : « Par famille » en tête des résultats, la force du lien en trois points et en mots', async () => {
    renderPage({}, readyResults)
    const block = await screen.findByRole('region', { name: 'Par famille' })
    const rows = within(block).getAllByRole('listitem')
    expect(rows.map((li) => li.querySelector('.reco-family-label').textContent)).toEqual(['Sommeil', 'Activité', 'Alimentation'])
    // 7d-4 : une famille qui s'ouvre finit par l'icône chevron, plus par un « › » texte
    expect(rows[0].querySelector('.reco-family-label svg.reco-family-chevron')).not.toBeNull()
    // POLISH-SIM-170 : sans données, la carte dit quoi faire et mène où le faire
    expect(rows[2].querySelector('a')).toHaveAttribute('href', '/food')
    expect(rows[2].querySelector('.reco-family-action')).toHaveTextContent('Notez vos repas au moins un jour sur deux.')
    expect(rows[0].querySelector('.reco-family-action')).toBeNull()
    expect(rows[0]).toHaveTextContent('Lien moyen')
    expect(rows[0].querySelectorAll('.reco-family-dot.is-on')).toHaveLength(2)
    expect(rows[1]).toHaveTextContent('Pas')
    expect(rows[1]).toHaveTextContent('Lien moyen')
    expect(rows[2]).toHaveTextContent('Pas assez de données')
    expect(rows[2].querySelector('.reco-family-dots')).toBeNull()
    // Le temps d'écran, pas net, n'ajoute pas de ligne « Écrans »
    expect(screen.queryByTestId('reco-family-screen')).toBeNull()
    // « Par famille » vient avant « Pistes à tester »
    const pistes = screen.getByRole('region', { name: 'Pistes à tester' })
    expect(block.compareDocumentPosition(pistes) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  const renderAt = (path, results, props = {}) => render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/recommendations/bien-etre" element={<Recommendations read={async () => results} {...props} />} />
        <Route path="/recommendations/bien-etre/famille/:family" element={<Recommendations read={async () => results} {...props} />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  )

  it('REFONTE-6c : une famille qui a des facteurs comparés ouvre son détail ; sans donnée, son action (POLISH-SIM-170)', async () => {
    renderAt('/recommendations/bien-etre', readyResults)
    const block = await screen.findByRole('region', { name: 'Par famille' })
    expect(within(block).getByRole('link', { name: /Sommeil/ })).toHaveAttribute('href', '/recommendations/bien-etre/famille/sleep')
    expect(within(block).getByRole('link', { name: /Activité/ })).toHaveAttribute('href', '/recommendations/bien-etre/famille/activity')
    expect(within(block).getByRole('link', { name: /Alimentation/ })).toHaveAttribute('href', '/food')
  })

  it('REFONTE-6c : le détail d’une famille : son lien net à tester, puis ses seuls facteurs, délai par délai', async () => {
    const results = structuredClone(readyResults)
    results.outcomes.wellbeing.horizons.medium.factors.push(f('screen_late_minutes', 'Écran tard le soir', -0.1, { theme: 'context', net: false, horizon: 'medium' }))
    renderAt('/recommendations/bien-etre/famille/sleep', results)
    expect(await screen.findByRole('heading', { level: 2, name: 'Sommeil' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '← Votre bien-être' })).toHaveAttribute('href', '/recommendations/bien-etre')
    const piste = screen.getByRole('region', { name: 'Piste à tester' })
    expect(within(piste).getAllByRole('listitem')).toHaveLength(1)
    // UPG-9 : une phrase simple d'abord, le chiffre derrière le chevron
    expect(piste).toHaveTextContent('Avec 50 min de sommeil de plus, vous allez plutôt mieux.')
    expect(piste).not.toHaveTextContent('point sur 5')
    fireEvent.click(within(piste).getByRole('button', { name: 'Afficher les détails' }))
    expect(piste).toHaveTextContent('+0,4 point sur 5 pour 50 min de sommeil de plus (court terme)')
    // REFONTE-6c-6 : l'essai se lance ici même
    expect(within(piste).getByRole('button', { name: 'Je teste' })).toBeInTheDocument()
    const bars = screen.getByRole('region', { name: 'Ce qui a été comparé' })
    // POLISH-SIM-128 : les lignes chiffrées derrière le chevron
    expect(bars).not.toHaveTextContent('Écran tard le soir')
    expect(bars).toHaveTextContent('2 facteurs comparés, délai par délai.')
    fireEvent.click(within(bars).getByRole('button', { name: 'Afficher les détails' }))
    expect(bars).toHaveTextContent('Chaque délai se lit à part : un même facteur peut aller dans un sens le jour même et dans l’autre ensuite.')
    expect(bars).toHaveTextContent('Court terme')
    expect(bars).toHaveTextContent('Moyen terme')
    expect(bars).toHaveTextContent('Écran tard le soir')
    expect(bars).toHaveTextContent('pt : points de votre note de bien-être, sur 5')
    // Rien des autres familles, ni la vue d'ensemble de l'objectif
    expect(document.body.textContent).not.toMatch(/Pas\b.*pt|VFC|Temps d’écran/)
    expect(screen.queryByRole('region', { name: 'Par famille' })).toBeNull()
    expect(screen.queryByRole('region', { name: 'À regarder, pas à changer' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Comment est calculé votre bien-être ?' })).toBeNull()
  })

  it('POLISH-SIM-160 : sans barres, la famille nomme les facteurs comparés', async () => {
    const results = structuredClone(readyResults)
    results.outcomes.wellbeing.beatsPersistence = false
    renderAt('/recommendations/bien-etre/famille/sleep', results)
    await screen.findByRole('heading', { level: 2, name: 'Sommeil' })
    expect(screen.getByTestId('reco-family-compared')).toHaveTextContent(/^1 facteur comparé à votre bien-être dans cette famille : sommeil\.$/)
  })

  it('REFONTE-6c : une famille sans lien net le dit, sans carte de piste', async () => {
    const results = structuredClone(readyResults)
    results.outcomes.wellbeing.horizons.short.factors[0].net = false
    renderAt('/recommendations/bien-etre/famille/sleep', results)
    await screen.findByRole('heading', { level: 2, name: 'Sommeil' })
    expect(screen.queryByRole('region', { name: 'Piste à tester' })).toBeNull()
    expect(screen.getByTestId('reco-family-none')).toHaveTextContent('Aucun lien assez net pour l’instant avec votre bien-être.')
    expect(screen.getByRole('region', { name: 'Ce qui a été comparé' })).toBeInTheDocument()
  })

  it('POLISH-SIM-128 : Alimentation sans lien net dit simplement qu’il n’y a rien à éviter, chiffres derrière le chevron', async () => {
    const results = structuredClone(readyResults)
    const dig = results.outcomes.digestion = structuredClone(readyResults.outcomes.wellbeing)
    dig.horizons.short.factors = [
      { ...f('fodmap_fructose', 'Fructose en excès (FODMAP)', 0.2, { theme: 'nutrition', net: false }), outcome: 'digestion' },
      { ...f('fodmap_sorbitol', 'Sorbitol (FODMAP)', 0.2, { theme: 'nutrition', net: false }), outcome: 'digestion' },
    ]
    dig.horizons.medium.factors = [{ ...f('fodmap_sorbitol', 'Sorbitol (FODMAP)', -0.8, { theme: 'nutrition', net: false, horizon: 'medium' }), outcome: 'digestion' }]
    render(
      <MemoryRouter initialEntries={['/recommendations/ventre/famille/nutrition']}>
        <Routes>
          <Route path="/recommendations/ventre/famille/:family" element={<Recommendations view="gut" read={async () => results} />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>,
    )
    await screen.findByRole('heading', { level: 2, name: 'Alimentation' })
    // PROP-SIM-20 B : « rien de sûr », et les écarts du détail peuvent venir du hasard ; aucun aliment nommé
    const none = screen.getByTestId('reco-family-none')
    expect(none).toHaveTextContent('Rien de sûr pour l’instant : aucun aliment ne va nettement avec une digestion moins bonne. Les écarts du détail peuvent venir du hasard. Continuez à noter vos repas.')
    expect(none).not.toHaveTextContent(/Rien à éviter|Lactose|Le plus marqué/)
    expect(none.querySelector('a')).toBeNull()
    const bars = screen.getByRole('region', { name: 'Ce qui a été comparé' })
    expect(bars).not.toHaveTextContent('Sorbitol')
    expect(bars).not.toHaveTextContent('pt')
    // POLISH-SIM-204 : « Rien de sûr » puis « Lactose −2,4 pt » hachuré ; la légende se lit avant la première ligne
    fireEvent.click(within(bars).getByRole('button', { name: 'Afficher les détails' }))
    const legend = bars.querySelector('.reco-legend')
    expect(legend).toHaveTextContent('hachuré, chiffre en gris : pas assez net')
    const firstRow = bars.querySelector('.reco-effect')
    expect(legend.compareDocumentPosition(firstRow) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('POLISH-FODMAP-ABSENT : Alimentation nomme les groupes FODMAP pas comparés, avec ou sans barres', async () => {
    const results = structuredClone(readyResults)
    const dig = results.outcomes.digestion = structuredClone(readyResults.outcomes.wellbeing)
    const n = (key, label) => ({ ...f(key, label, 0.2, { theme: 'nutrition', net: false }), outcome: 'digestion' })
    dig.horizons.short.factors = [n('fodmap_fructose', 'Fructose en excès'), n('fodmap_sorbitol', 'Sorbitol'), n('fodmap_lactose', 'Lactose'), n('fodmap_mannitol', 'Mannitol')]
    dig.horizons.medium.factors = []
    const show = () => render(
      <MemoryRouter initialEntries={['/recommendations/ventre/famille/nutrition']}>
        <Routes>
          <Route path="/recommendations/ventre/famille/:family" element={<Recommendations view="gut" read={async () => results} />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>,
    )
    const line = 'Pas encore comparés, trop peu de vos repas en sont riches : fructanes (blé, oignon, ail) et GOS (pois chiches, lentilles).'
    const { unmount } = show()
    await screen.findByRole('heading', { level: 2, name: 'Alimentation' })
    const bars = screen.getByRole('region', { name: 'Ce qui a été comparé' })
    expect(screen.queryByTestId('reco-family-fodmap-missing')).toBeNull()
    fireEvent.click(within(bars).getByRole('button', { name: 'Afficher les détails' }))
    expect(screen.getByTestId('reco-family-fodmap-missing')).toHaveTextContent(line)
    unmount()
    // Sans barres : à la suite des facteurs nommés (les sigles gardent leurs capitales)
    dig.beatsPersistence = false
    dig.horizons.short.factors.push(n('fodmap_gos', 'GOS'))
    show()
    await screen.findByRole('heading', { level: 2, name: 'Alimentation' })
    expect(screen.getByTestId('reco-family-compared')).toHaveTextContent(': fructose en excès, sorbitol, lactose, mannitol et GOS.')
    expect(screen.getByTestId('reco-family-fodmap-missing')).toHaveTextContent('Pas encore comparé, trop peu de vos repas en sont riches : fructanes (blé, oignon, ail).')
  })

  it('REFONTE-6c : famille inconnue, sans facteur comparé ou avant les résultats : retour au détail de l’objectif', async () => {
    renderAt('/recommendations/bien-etre/famille/nutrition', readyResults)
    expect(await screen.findByRole('region', { name: 'Par famille' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Votre bien-être' })).toBeInTheDocument()
  })

  it('POLISH-SIM-121 : un seul « Comment c’est calculé » ; sur le bien-être, il dit d’abord d’où vient le chiffre', async () => {
    renderPage({}, readyResults)
    const links = await screen.findAllByRole('button', { name: /^Comment/ })
    expect(links.map((b) => b.textContent)).toEqual(['Comment c’est calculé'])
    expect(screen.queryByTestId('reco-how-wellbeing')).toBeNull()
    fireEvent.click(links[0])
    const source = screen.getByTestId('reco-how-wellbeing')
    expect(source).toHaveTextContent('votre note et la lecture du visage, si vous l’utilisez')
    // « Ma note 4/5 et le visage à 2,8 donnent 3,7 ? » (personas du 22/11) : le poids de la note est dit, tiré des
    // précisions du modèle (OBS_SD : 0,35 pour la note, 0,8 pour le visage au départ, soit environ 5 fois plus)
    expect(source).toHaveTextContent('Votre note compte environ 5 fois plus que le visage au départ')
    const simple = screen.getByTestId('reco-how-simple')
    // D'où vient le chiffre, puis comment il est comparé
    expect(source.compareDocumentPosition(simple) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('REFONTE-6b : la digestion n’a pas cette explication', async () => {
    renderPage({ view: 'gut' }, readyResults)
    await screen.findByTestId('reco-countdown-digestion')
    fireEvent.click(screen.getByRole('button', { name: 'Comment c’est calculé' }))
    expect(screen.getByTestId('reco-how-simple')).toBeInTheDocument()
    expect(screen.queryByTestId('reco-how-wellbeing')).toBeNull()
  })

  it('REFONTE-6b : pas de familles avant les premiers résultats', async () => {
    renderPage({}, { outcomes: { wellbeing: lockedOutcome(5), digestion: lockedOutcome(0) } })
    await screen.findByTestId('reco-countdown-wellbeing')
    expect(screen.queryByRole('region', { name: 'Par famille' })).toBeNull()
  })

  it('POLISH-SIM-247 : un effet qui s’arrondit à zéro s’écrit « 0,0 pt », jamais « −0,0 pt »', async () => {
    const tiny = structuredClone(readyResults)
    tiny.outcomes.wellbeing.horizons.short.factors.push(f('steps', 'Activité', -0.03, { theme: 'activity', net: false }))
    renderPage({}, tiny)
    await screen.findByRole('region', { name: 'Pistes à tester' })
    const weigh = openWeigh()
    const value = within(weigh).getByText('Activité').closest('li').querySelector('.reco-effect-value')
    expect(value.textContent).toBe('0,0\u00a0pt')
    expect(value).toHaveAttribute('aria-label', '0,0 point sur 5, pas assez net')
  })

  it('résultats : pistes à tester vers Agir, ce qui pèse par horizon, à regarder à part, un seul compte à rebours suivant', async () => {
    renderPage({}, readyResults)
    const pistes = await screen.findByRole('region', { name: 'Pistes à tester' })
    expect(within(pistes).getAllByRole('listitem').map((li) => li.querySelector('.reco-piste-title').textContent)).toEqual(['Sommeil', 'Pas'])
    expect(within(pistes).getAllByRole('link', { name: 'Vérifier par un essai' })[0]).toHaveAttribute('href', '/agir')
    // titre neutre : la liste montre aussi ce qui va avec les bons jours ; valeurs en « pt » comme Tendances
    expect(screen.queryByRole('region', { name: /pèse/ })).toBeNull()
    const weigh = openWeigh()
    for (const v of weigh.querySelectorAll('.reco-effect-value')) expect(v.textContent).toMatch(/^[+−]?\d+,\d\u00a0pt$/)
    expect(weigh).toHaveTextContent('Court terme')
    expect(weigh).toHaveTextContent('Moyen terme')
    expect(within(weigh).getByText('Sommeil').closest('li')).toHaveAttribute('data-tone', 'night')
    expect(within(weigh).getByText('Temps d’écran').closest('li')).toHaveClass('is-unsure')
    // simulation du 10/11 : sur une petite barre le hachurage ne se voit pas ; le chiffre passe en gris
    expect(within(weigh).getByText('Temps d’écran').closest('li').querySelector('.reco-effect-value')).toHaveClass('is-unsure')
    expect(within(weigh).getByText('Sommeil').closest('li').querySelector('.reco-effect-value')).not.toHaveClass('is-unsure')
    expect(weigh.querySelector('.reco-legend')).toHaveTextContent('hachuré, chiffre en gris : pas assez net')
    expect(within(weigh).queryByText('VFC')).toBeNull()
    expect(within(screen.getByRole('region', { name: 'À regarder, pas à changer' })).getByText('VFC')).toBeInTheDocument()
    // POLISH-SIM-23 : des jours notés, comme le compte à rebours
    expect(screen.getByText(/Long terme \(/)).toHaveTextContent('Long terme (de 7 à 27 jours avant) : 30 jours sur 42 avec votre bien-être noté ou lu, encore 12 jours.')
    // POLISH-SIM-23 : l'unité « pt » est dite une fois, sous le premier titre à barres
    const units = document.querySelectorAll('.reco-unit')
    expect(units).toHaveLength(1)
    expect(weigh).toContainElement(units[0])
    expect(units[0]).toHaveTextContent('pt : points de votre note de bien-être, sur 5. + : meilleur bien-être.')
    expect(document.body.textContent).not.toMatch(/cause|diagnostic/i)
  })

  it('POLISH-SIM-16 : un effet plus grand que l’échelle dit « pas assez de données », sans chiffre ni barre', async () => {
    const out = { ...f('fodmap_lactose', 'Lactose', -4.7, { theme: 'nutrition', net: false, horizon: 'long' }), outOfScale: true }
    const results = structuredClone(readyResults)
    results.outcomes.wellbeing.horizons.short.factors.push(out)
    renderPage({}, results)
    await screen.findByRole('region', { name: 'Pistes à tester' })
    openWeigh()
    const row = [...document.querySelectorAll('.reco-effect')].find((li) => li.textContent.startsWith('Lactose'))
    expect(row).toHaveTextContent('pas assez de données')
    expect(row.textContent).not.toMatch(/4,7|pt/)
    expect(row.querySelector('.reco-effect-bar')).toBeNull()
    // L'échelle des autres barres ne s'étire pas pour lui.
    const sleep = [...document.querySelectorAll('.reco-effect')].find((li) => li.textContent.startsWith('Sommeil'))
    // Sans lui, la barre de 0,4 pt n'occupe qu'un vingtième de la piste (max 4,85) ; avec, elle va presque au bout.
    expect(Number(sleep.querySelector('.reco-effect-bar').style.right.match(/([\d.]+)%/)?.[1] ?? 100)).toBeLessThan(30)
  })

  it('METHODE-BIAIS-4 : au long terme, une ligne pas nette montre sa fourchette, sans chiffre ni barre', async () => {
    const results = structuredClone(readyResults)
    results.outcomes.wellbeing.horizons.long = {
      ...h('long', 'Long terme', 'ready', [
        { ...f('fodmap_lactose', 'Lactose', 3.2, { theme: 'nutrition', net: false, horizon: 'long' }), low: -0.6, high: 4.4 },
        f('sleepMinutes', 'Sommeil', 0.3, { horizon: 'long' }),
      ], 60, 42),
      window: 'de 7 à 27 jours avant',
    }
    renderPage({}, results)
    await screen.findByRole('region', { name: 'Pistes à tester' })
    openWeigh()
    const rows = [...document.querySelectorAll('.reco-effect')]
    const lactose = rows.find((li) => li.textContent.startsWith('Lactose'))
    expect(lactose).toHaveTextContent('pas assez net')
    expect(lactose.textContent).not.toMatch(/3,2|pt/)
    expect(lactose.querySelector('.reco-effect-bar')).toBeNull()
    expect(lactose.querySelector('.reco-effect-range')).not.toBeNull()
    // Net au long terme : chiffre et barre, comme ailleurs ; pas net à court terme : chiffre en gris, comme avant.
    const longSleep = rows.find((li) => li.textContent.startsWith('Sommeil') && li.textContent.includes('0,3'))
    expect(longSleep.querySelector('.reco-effect-bar')).not.toBeNull()
    const screenRow = rows.find((li) => li.textContent.startsWith('Temps d’écran'))
    expect(screenRow).toHaveTextContent('−0,2')
    // Sa fourchette (jusqu'à 4,4) n'étire pas l'échelle des autres barres.
    expect(Number(longSleep.querySelector('.reco-effect-bar').style.right.match(/([\d.]+)%/)?.[1] ?? 100)).toBeLessThan(30)
  })

  it('REFONTE-6c-3 : avec les familles, « Ce qui va avec » se replie sur une ligne ; le chevron l’ouvre', async () => {
    renderPage({}, readyResults)
    await screen.findByRole('region', { name: 'Par famille' })
    const weigh = screen.getByRole('region', { name: 'Ce qui va avec votre bien-être' })
    // les barres répétaient le détail des familles : repliées, avec ce qui a été comparé
    expect(weigh.querySelector('.reco-effect')).toBeNull()
    expect(within(weigh).getByTestId('reco-weigh-count')).toHaveTextContent(/^\d+ facteurs? comparés?, délai par délai\.$/)
    // l'unité « pt » se dit là où il y a des barres : « À regarder » la garde tant que « Ce qui va avec » est replié
    const look = screen.getByRole('region', { name: 'À regarder, pas à changer' })
    expect(look.querySelector('.reco-unit')).not.toBeNull()
    expect(document.querySelectorAll('.reco-unit')).toHaveLength(1)
    const toggle = within(weigh).getByRole('button', { name: 'Afficher les détails' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(toggle)
    expect(within(weigh).getByRole('button', { name: 'Masquer les détails' })).toHaveAttribute('aria-expanded', 'true')
    expect(weigh.querySelector('.reco-effect')).not.toBeNull()
    expect(document.querySelectorAll('.reco-unit')).toHaveLength(1)
    expect(weigh).toContainElement(document.querySelector('.reco-unit'))
  })

  it('REFONTE-6c-3 : dans l’exemple de la visite guidée, « Ce qui va avec » reste ouvert', async () => {
    const { enterExampleMode, exitExampleMode } = await import('../storage/exampleMode')
    enterExampleMode([])
    try {
      renderPage({}, readyResults)
      const weigh = await screen.findByRole('region', { name: 'Ce qui va avec votre bien-être' })
      expect(weigh.querySelector('.reco-effect')).not.toBeNull()
      expect(within(weigh).queryByRole('button', { name: 'Afficher les détails' })).toBeNull()
    } finally {
      exitExampleMode()
    }
  })

  it('POLISH-SIM-50 : un facteur qui change de sens selon le délai est dit une fois, sous la légende', async () => {
    const results = structuredClone(readyResults)
    results.outcomes.wellbeing.horizons.short.factors.push(f('fodmap_lactose', 'Lactose', -0.2, { theme: 'nutrition', net: false }))
    results.outcomes.wellbeing.horizons.medium.factors.push(f('fodmap_lactose', 'Lactose', 1.2, { theme: 'nutrition', net: false, horizon: 'medium' }))
    renderPage({}, results)
    await screen.findByRole('region', { name: 'Ce qui va avec votre bien-être' })
    const weigh = openWeigh()
    expect(weigh.querySelector('.reco-flipped')).toHaveTextContent('Lactose change de sens selon le délai : rien à en tirer pour l’instant.')
    expect(weigh.querySelector('.reco-legend')).toHaveTextContent('hachuré, chiffre en gris : pas assez net')
  })

  it('POLISH-SIM-50 : rien de net, une phrase en tête remplace la légende', async () => {
    const results = structuredClone(readyResults)
    const w = results.outcomes.wellbeing.horizons
    w.short.factors = [f('fodmap_lactose', 'Lactose', -0.2, { theme: 'nutrition', net: false })]
    w.medium.factors = [f('fodmap_lactose', 'Lactose', 1.2, { theme: 'nutrition', net: false, horizon: 'medium' })]
    renderPage({}, results)
    fireEvent.click(await screen.findByRole('button', { name: 'Voir les liens pas encore nets' }))
    const weigh = await screen.findByRole('region', { name: 'Ce qui va avec votre bien-être' })
    expect(weigh.querySelector('.reco-unsure-all')).toHaveTextContent('Rien n’est net pour l’instant (barres hachurées, chiffres en gris) : ces chiffres bougeront avec vos prochains jours notés.')
    expect(weigh.querySelector('.reco-legend')).toBeNull()
    expect(weigh.querySelector('.reco-flipped')).toBeNull()
    // dit une fois, avant les barres
    expect(weigh.querySelector('.reco-unsure-all').compareDocumentPosition(weigh.querySelector('.reco-horizon')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('POLISH-SIM-69 : rien de net, les barres hachurées sont repliées ; en tête, ce qui a été comparé et ce qui manque', async () => {
    const results = structuredClone(readyResults)
    const w = results.outcomes.wellbeing.horizons
    w.short.factors = [f('fodmap_lactose', 'Lactose', -0.2, { theme: 'nutrition', net: false }), f('temp', 'Température', 0.3, { theme: 'context', actionable: false, net: false })]
    w.medium.factors = [f('fodmap_gos', 'GOS', 1.2, { theme: 'nutrition', net: false, horizon: 'medium' })]
    renderPage({}, results)
    const pistes = await screen.findByRole('region', { name: 'Pistes à tester' })
    expect(pistes).toHaveTextContent('Aucun lien assez net pour l’instant sur ce que vous pouvez changer.')
    expect(within(pistes).getByTestId('reco-compared')).toHaveTextContent('3 facteurs comparés à votre bien-être, du jour même à 6 jours avant.')
    // le compte « encore N jours » est dit en tête, une seule fois
    expect(pistes).toHaveTextContent('Long terme (de 7 à 27 jours avant) : 30 jours sur 42 avec votre bien-être noté ou lu, encore 12 jours.')
    expect(screen.getAllByText(/, encore/)).toHaveLength(1)
    // aucune barre tant qu'on ne les demande pas
    expect(screen.queryByRole('region', { name: 'Ce qui va avec votre bien-être' })).toBeNull()
    expect(screen.queryByRole('region', { name: 'À regarder, pas à changer' })).toBeNull()
    expect(document.querySelector('.reco-effect')).toBeNull()
    const more = screen.getByRole('button', { name: 'Voir les liens pas encore nets' })
    expect(more).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(more)
    expect(more).toHaveAttribute('aria-expanded', 'true')
    expect(within(screen.getByRole('region', { name: 'Ce qui va avec votre bien-être' })).getByText('GOS')).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'À regarder, pas à changer' })).getByText('Température')).toBeInTheDocument()
  })

  it('POLISH-SIM-69 : dès qu’un lien est net, rien n’est replié', async () => {
    renderPage({}, readyResults)
    await screen.findByRole('region', { name: 'Ce qui va avec votre bien-être' })
    expect(screen.queryByRole('button', { name: 'Voir les liens pas encore nets' })).toBeNull()
  })

  it('« Comment c’est calculé » : un lien discret en bas', async () => {
    renderPage({}, readyResults)
    const how = await screen.findByRole('button', { name: 'Comment c’est calculé' })
    expect(how).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(how)
    // POLISH-SIM-23 : deux phrases simples d'abord, la méthode repliée
    const text = screen.getByTestId('reco-how-simple')
    expect(text).toHaveTextContent('Halcya compare vos jours notés à ce que vous avez fait le jour même et les semaines d’avant.')
    expect(text.textContent).not.toMatch(/régularisé|fenêtre|27/)
    expect(screen.queryByText(/Une ligne par jour/)).toBeNull()
    const more = screen.getByRole('button', { name: 'Le détail' })
    fireEvent.click(more)
    expect(more).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/Une ligne par jour/)).toBeInTheDocument()
  })

  it('Digestion : même structure ; les jours de gêne manquants sont dits ; « Noter maintenant » ouvre la fenêtre de Ma journée', async () => {
    renderPage({ view: 'gut' }, readyResults)
    const card = await screen.findByTestId('reco-countdown-digestion')
    expect(within(card).getByRole('heading')).toHaveTextContent('Premier score dans 11 jours notés')
    expect(card).not.toHaveTextContent(/Pistes au|pistes dans/)
    // POLISH-SIM-32 : la fenêtre du compteur est dite ; POLISH-COMPTE-SUR : « 9 sur 14 », comme la carte d'Objectifs
    expect(card.querySelector('.pistes-count')).toHaveTextContent(/^\d+ sur \d+ jours notés, pas forcément d’affilée$/)
    expect(card).toHaveTextContent('statistiquement liés à votre confort digestif')
    // PROP-SIM-22 : avant le 28e jour noté, la condition des jours de gêne n'est que dans « Comment c'est calculé »
    expect(card).not.toHaveTextContent(/gêne/)
    expect(screen.queryByTestId('reco-symptoms')).toBeNull()
    fireEvent.click(within(card).getByRole('button', { name: 'Noter maintenant' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/ma-journee digestion')
  })
  it('PROP-SIM-22 : au 28e jour noté sans 5 jours de gêne, la condition se dit, et seulement elle', async () => {
    const digestion = lockedOutcome(30, { horizons: { short: h('short', 'Court terme', 'locked', [], 30, 28) }, daysToFirst: 0, symptomDays: 3, symptomDaysNeeded: 5 })
    renderPage({ view: 'gut' }, { outcomes: { wellbeing: lockedOutcome(9), digestion } })
    const card = await screen.findByTestId('reco-countdown-digestion')
    expect(within(card).getByRole('heading')).toHaveTextContent('Encore 2 jours avec une gêne pour vos pistes')
    expect(within(card).getByTestId('reco-symptoms')).toHaveTextContent('Vous en avez noté 3 sur 5.')
    expect(card.querySelector('.pistes-progress')).toBeNull()
    expect(card).not.toHaveTextContent(/Premier score|pistes dans/)
  })

  it('PROP-SIM-22 : « Comment c’est calculé » liste toutes les étapes, l’étape en cours marquée', async () => {
    renderPage({ view: 'gut' }, readyResults)
    await screen.findByTestId('reco-countdown-digestion')
    expect(screen.queryByTestId('reco-steps-digestion')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Comment c’est calculé' }))
    const steps = screen.getByTestId('reco-steps-digestion')
    const items = within(steps).getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent('3 / 14')
    expect(items[0]).toHaveTextContent('Premier score')
    expect(items[0]).toHaveAttribute('aria-current', 'step')
    expect(items[1]).toHaveTextContent('28')
    expect(items[1]).toHaveTextContent('il faut au moins 5 jours avec une gêne ou une douleur notée')
    expect(items[1]).not.toHaveAttribute('aria-current')
    expect(items[2]).toHaveTextContent('ensuite')
    expect(items[2]).toHaveTextContent('un essai de 10 jours, dans Agir')
  })

  it('POLISH-SIM-220 : la note du jour qui débloque le premier score le dit, avec le chemin vers Objectifs', async () => {
    const at = new Date().toISOString()
    const gutToday = async () => [{ type: 'gut', at, payload: { level: 'discomfort' } }]
    const digestion = (daysHave) => lockedOutcome(daysHave, { horizons: { short: h('short', 'Court terme', 'locked', [], daysHave, 28) }, daysToFirst: 28 - daysHave })
    const { unmount } = renderPage({ view: 'gut', readGut: gutToday }, { outcomes: { wellbeing: lockedOutcome(9), digestion: digestion(14) } })
    const card = await screen.findByTestId('reco-countdown-digestion')
    await within(card).findByTestId('reco-noted-today')
    const unlocked = within(card).getByTestId('reco-score-unlocked')
    expect(unlocked).toHaveTextContent('Votre note d’aujourd’hui débloque votre premier score, sur la carte d’Objectifs.')
    expect(unlocked).not.toHaveTextContent('Voir dans Objectifs')
    expect(within(unlocked).getByRole('link', { name: 'Voir votre score' })).toHaveAttribute('href', '/recommendations')
    unmount()
    // Le lendemain (15e jour noté) ou sans note du jour : rien ne le redit (POLISH-SIM-208)
    renderPage({ view: 'gut', readGut: gutToday }, { outcomes: { wellbeing: lockedOutcome(9), digestion: digestion(15) } })
    const later = await screen.findByTestId('reco-countdown-digestion')
    await within(later).findByTestId('reco-noted-today')
    expect(within(later).queryByTestId('reco-score-unlocked')).toBeNull()
  })
  it('POLISH-SIM-53 et 54 : en digestion, l’unité dit le sens du « + » et la note de chaque niveau', async () => {
    const gut = structuredClone(readyResults.outcomes.wellbeing)
    for (const hz of Object.values(gut.horizons)) for (const x of hz.factors) x.outcome = 'digestion'
    renderPage({ view: 'gut' }, { outcomes: { wellbeing: readyResults.outcomes.wellbeing, digestion: gut } })
    await screen.findByRole('region', { name: 'Ce qui va avec votre confort digestif' })
    openWeigh('Ce qui va avec votre confort digestif')
    const units = document.querySelectorAll('.reco-unit')
    expect(units).toHaveLength(1)
    expect(units[0]).toHaveTextContent('pt : points de votre note de confort digestif, sur 5 (Calme 5, Gêne 3, Douleur 1). + : plus de confort.')
  })
})

describe('Exemple digestion sans l’objectif ventre (POLISH-SIM-37b)', () => {
  beforeEach(() => localStorage.clear())

  it('le bandeau « suivi digestif masqué » se cache pendant l’exemple et revient après', async () => {
    const { saveOnboarding } = await import('../settings/onboarding')
    const { enterExampleMode, exitExampleMode } = await import('../storage/exampleMode')
    saveOnboarding({ goals: ['stress'] })
    renderPage({ view: 'gut' }, readyResults)
    expect(await screen.findByTestId('gut-off')).toHaveTextContent('Paramètres › Vos objectifs')
    act(() => enterExampleMode([]))
    expect(screen.queryByTestId('gut-off')).not.toBeInTheDocument()
    act(() => exitExampleMode())
    expect(await screen.findByTestId('gut-off')).toBeInTheDocument()
  })

  it('POLISH-GUT-OFF-NOTE : suivi masqué, le compte à rebours n’invite plus à noter', async () => {
    const { saveOnboarding } = await import('../settings/onboarding')
    saveOnboarding({ goals: ['stress'] })
    renderPage({ view: 'gut' }, readyResults)
    const card = await screen.findByTestId('reco-countdown-digestion')
    expect(screen.getByTestId('gut-off')).toBeInTheDocument()
    expect(within(card).queryByRole('button', { name: 'Noter maintenant' })).not.toBeInTheDocument()
    expect(within(card).queryByRole('button', { name: 'Ajouter une note' })).not.toBeInTheDocument()
    // les jours déjà notés restent comptés
    expect(card.querySelector('.pistes-count')).toHaveTextContent(/jours notés/)
  })
})

describe('REFONTE-6e : la réintroduction guidée sous Confort digestif', () => {
  beforeEach(() => localStorage.clear())
  const gutPage = (readReintro, results = readyResults) => renderPage({ view: 'gut', readReintro }, results)

  it('sans test ni groupe cité par une analyse : aucune ligne (leçon 17)', async () => {
    gutPage(async () => ({ challenges: [], gut: [] }))
    await screen.findByTestId('reco-countdown-digestion')
    expect(screen.queryByTestId('reco-reintro')).toBeNull()
  })

  it('un groupe cité par une piste digestive : la ligne mène à la réintroduction', async () => {
    const gut = JSON.parse(JSON.stringify(readyResults.outcomes.wellbeing))
    gut.horizons.short.factors = [{ ...f('fodmap_lactose', 'Lactose', -0.4, { theme: 'nutrition' }), outcome: 'digestion' }]
    gut.horizons.medium.factors = []
    gutPage(async () => ({ challenges: [], gut: [] }), { outcomes: { wellbeing: readyResults.outcomes.wellbeing, digestion: gut } })
    const link = await screen.findByTestId('reco-reintro')
    expect(link).toHaveAttribute('href', '/reintroduction')
    expect(link).toHaveTextContent('Réintroduction guidée')
    expect(link).toHaveTextContent('À tester d’après vos analyses : le lactose')
  })

  it('UPG-9 : une piste FODMAP se dit en clair, avec les aliments ; le chiffre derrière « Détails »', async () => {
    const gut = JSON.parse(JSON.stringify(readyResults.outcomes.wellbeing))
    gut.horizons.short.factors = [{
      ...f('fodmap_fructans', 'Fructanes', -2.7, { theme: 'nutrition' }), outcome: 'digestion',
      usualChange: { amount: 1, unit: 'repas', text: '1 repas riche en fructanes (FODMAP : blé, oignon, ail) de plus' },
    }]
    gut.horizons.medium.factors = []
    gutPage(async () => ({ challenges: [], gut: [] }), { outcomes: { wellbeing: readyResults.outcomes.wellbeing, digestion: gut } })
    const pistes = await screen.findByRole('region', { name: 'Pistes à tester' })
    expect(pistes).toHaveTextContent('Avec 1 repas riche en fructanes de plus (blé, oignon, ail), votre digestion va plutôt moins bien.')
    expect(pistes).not.toHaveTextContent(/pt|point sur 5|FODMAP/)
    fireEvent.click(within(pistes).getByRole('button', { name: 'Afficher les détails' }))
    expect(pistes).toHaveTextContent('−2,7 point sur 5 pour 1 repas riche en fructanes (FODMAP : blé, oignon, ail) de plus (court terme)')
  })

  it('un test en cours se retrouve ici même avant les premiers résultats', async () => {
    const payload = startChallenge({ group: 'lactose', food: 'milk', plan: defaultPlan('lactose', 'milk') }, new Date(Date.now() - 86_400_000))
    const challenges = [{ id: 1, type: 'fodmap_challenge', at: payload.startedAt, payload }]
    gutPage(async () => ({ challenges, gut: [] }))
    expect(await screen.findByTestId('reco-reintro')).toHaveTextContent('Test en cours : le lactose')
  })

  it('le bien-être n’a pas cette ligne, et une lecture en échec ne casse rien', async () => {
    renderPage({ readReintro: async () => { throw new Error('x') } }, readyResults)
    await screen.findByText('Par famille')
    expect(screen.queryByTestId('reco-reintro')).toBeNull()
    gutPage(async () => { throw new Error('x') })
    await screen.findByTestId('reco-countdown-digestion')
    expect(screen.queryByTestId('reco-reintro')).toBeNull()
  })
})


describe('POLISH-SIM-120 : l’essai en cours se retrouve sous son objectif', () => {
  beforeEach(() => localStorage.clear())
  const sleepFactor = { key: 'sleepMinutes', label: 'Sommeil', theme: 'sleep', outcome: 'wellbeing', effect: 0.4, center: 420, usualChange: { amount: 30 } }
  const trialRow = (id, outcome) => {
    const payload = createTrial({ ...sleepFactor, outcome }, { now: new Date(Date.now() - 2 * 86_400_000) })
    return { id, type: 'trial', at: payload.startedAt, payload }
  }

  it('bien-être : une carte « Essai en cours » mène à la page de l’essai', async () => {
    renderPage({ readTrials: async () => [trialRow(7, 'wellbeing')] }, readyResults)
    const link = await screen.findByTestId('reco-trial')
    expect(link).toHaveAttribute('href', '/agir/essai/7')
    expect(link).toHaveTextContent('Essai en cours')
    expect(link).toHaveTextContent('Dormir au moins 7 h 30')
    expect(link).toHaveTextContent(/^Essai en cours : Dormir au moins 7 h 30jour 3 sur 10 · aujourd’hui, jour (avec|sans)$/)
  })

  it('un essai du bien-être n’apparaît pas sous le confort digestif ; sans essai ni lecture, rien', async () => {
    renderPage({ view: 'gut', readReintro: async () => ({ challenges: [], gut: [] }), readTrials: async () => [trialRow(7, 'wellbeing')] }, readyResults)
    await screen.findByTestId('reco-countdown-digestion')
    expect(screen.queryByTestId('reco-trial')).toBeNull()
    renderPage({ readTrials: async () => { throw new Error('x') } }, readyResults)
    await screen.findByText('Par famille')
    expect(screen.queryByTestId('reco-trial')).toBeNull()
  })
})

describe('REFONTE-6c-6 : « Je teste » lance l’essai depuis le détail d’une famille (SPEC comprendre § 6.5)', () => {
  beforeEach(() => localStorage.clear())
  function WhereState() {
    const loc = useLocation()
    return <p data-testid="where">{loc.pathname} {loc.state?.started ? 'started' : ''}</p>
  }
  const renderFamily = (props) => render(
    <MemoryRouter initialEntries={['/recommendations/bien-etre/famille/sleep']}>
      <Routes>
        <Route path="/recommendations/bien-etre/famille/:family" element={<Recommendations read={async () => readyResults} {...props} />} />
        <Route path="*" element={<WhereState />} />
      </Routes>
    </MemoryRouter>,
  )

  it('« Je teste » enregistre un essai de 5 jours avec et 5 sans sur la piste, puis ouvre sa page', async () => {
    const saved = []
    renderFamily({ readTrials: async () => [], startTrial: async (payload) => { saved.push(payload); return 42 } })
    const piste = await screen.findByRole('region', { name: 'Piste à tester' })
    expect(piste).toHaveTextContent('5 jours avec, 5 jours sans, tirés au sort.')
    expect(within(piste).queryByRole('link', { name: 'Vérifier par un essai' })).toBeNull()
    fireEvent.click(within(piste).getByRole('button', { name: 'Je teste' }))
    expect(await screen.findByTestId('where')).toHaveTextContent('/agir/essai/42 started')
    expect(saved).toHaveLength(1)
    expect(saved[0].factor).toMatchObject({ key: 'sleepMinutes', outcome: 'wellbeing' })
    expect(saved[0].schedule.filter((d) => d.with)).toHaveLength(5)
    expect(saved[0].schedule).toHaveLength(10)
  })

  it('un essai déjà en cours sur la piste : « Essai en cours » mène à sa page, sans second essai', async () => {
    const payload = createTrial({ ...readyResults.outcomes.wellbeing.horizons.short.factors[0] }, { now: new Date(Date.now() - 86_400_000) })
    renderFamily({ readTrials: async () => [{ id: 9, type: 'trial', at: payload.startedAt, payload }] })
    const piste = await screen.findByRole('region', { name: 'Piste à tester' })
    const link = await within(piste).findByRole('link', { name: 'Essai en cours' })
    expect(link).toHaveAttribute('href', '/agir/essai/9')
    expect(within(piste).queryByRole('button', { name: 'Je teste' })).toBeNull()
  })

  it('un double toucher ne crée qu’un essai', async () => {
    const saved = []
    let release
    renderFamily({ readTrials: async () => [], startTrial: (payload) => { saved.push(payload); return new Promise((r) => { release = () => r(3) }) } })
    const piste = await screen.findByRole('region', { name: 'Piste à tester' })
    const btn = within(piste).getByRole('button', { name: 'Je teste' })
    fireEvent.click(btn)
    fireEvent.click(btn)
    await act(async () => release())
    expect(saved).toHaveLength(1)
  })
})

describe('REFONTE-6b-2 : la valeur habituelle à côté de chaque famille', () => {
  beforeEach(() => localStorage.clear())

  it('« Sommeil · 7 h 05 par nuit », les pas par jour ; rien pour une famille sans mesure', async () => {
    const now = new Date()
    const days = []
    for (let n = 1; n <= 10; n++) {
      const d = new Date(now.getTime() - n * 86_400_000)
      const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      days.push({ dateKey, summary: { sleepMinutes: 425, steps: 8400, meals: 0 } })
    }
    renderPage({ readFamilyDays: async () => days }, readyResults)
    const block = await screen.findByRole('region', { name: 'Par famille' })
    expect(await within(block).findByTestId('reco-family-usual-sleep')).toHaveTextContent('· 7 h 05 par nuit')
    expect(within(block).getByTestId('reco-family-usual-activity').textContent).toMatch(/8\s?400 pas par jour/)
    expect(within(block).queryByTestId('reco-family-usual-nutrition')).toBeNull()
    expect(screen.getByTestId('reco-family-sleep').querySelector('.reco-family-label')).toHaveTextContent(/^Sommeil\s·\s7 h 05 par nuit$/)
  })

  it('POLISH-320-SEP : le point est à part, masqué pour le lecteur d’écran, le nom aussi', async () => {
    const now = new Date()
    const days = []
    for (let n = 1; n <= 10; n++) {
      const d = new Date(now.getTime() - n * 86_400_000)
      const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      days.push({ dateKey, summary: { sleepMinutes: 425, steps: 8400, meals: 0 } })
    }
    renderPage({ readFamilyDays: async () => days }, readyResults)
    const usual = await screen.findByTestId('reco-family-usual-sleep')
    const sep = usual.querySelector('.reco-family-sep')
    expect(sep).not.toBeNull()
    expect(sep).toHaveAttribute('aria-hidden', 'true')
    expect(sep.textContent.trim()).toBe('·')
    expect(screen.getByTestId('reco-family-sleep').querySelector('.reco-family-title')).toHaveTextContent(/^Sommeil$/)
  })

  it('REFONTE-6c-3 : le détail d’une famille dit ses 14 derniers jours sous le titre ; rien sans mesure', async () => {
    const now = new Date()
    const days = []
    for (let n = 1; n <= 10; n++) {
      const d = new Date(now.getTime() - n * 86_400_000)
      const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      days.push({ dateKey, summary: { sleepMinutes: 425, steps: 8400, meals: 0 } })
    }
    const at = (path, readFamilyDays) => render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/recommendations/bien-etre/famille/:family" element={<Recommendations read={async () => readyResults} readFamilyDays={readFamilyDays} />} />
        </Routes>
      </MemoryRouter>,
    )
    const { unmount } = at('/recommendations/bien-etre/famille/sleep', async () => days)
    expect(await screen.findByRole('heading', { level: 2, name: 'Sommeil' })).toBeInTheDocument()
    expect(await screen.findByTestId('reco-family-period')).toHaveTextContent('Vos 14 dernières nuits · d’habitude 7 h 05')
    // REFONTE-6c-4 : les 14 barres, 10 mesurées, 4 vides, et le trait de l'habitude
    const bars = screen.getByTestId('reco-family-bars')
    expect(bars.querySelectorAll('.reco-family-bar')).toHaveLength(14)
    expect(bars.querySelectorAll('.reco-family-bar.is-empty')).toHaveLength(4)
    expect(bars.querySelector('.reco-family-usual-line')).not.toBeNull()
    unmount()
    at('/recommendations/bien-etre/famille/sleep', async () => [])
    expect(await screen.findByRole('heading', { level: 2, name: 'Sommeil' })).toBeInTheDocument()
    expect(screen.queryByTestId('reco-family-period')).toBeNull()
    expect(screen.queryByTestId('reco-family-bars')).toBeNull()
  })

  it('REFONTE-6c-5 (SPEC § 6.5) : points sur les soirs d’écran tard et les deux moyennes du sommeil', async () => {
    const now = new Date()
    const days = []
    for (let n = 1; n <= 14; n++) {
      const d = new Date(now.getTime() - n * 86_400_000)
      const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      days.push({ dateKey, summary: { sleepMinutes: n <= 4 ? 400 : 440, lateScreenMinutes: n <= 4 ? 50 : 0 } })
    }
    render(
      <MemoryRouter initialEntries={['/recommendations/bien-etre/famille/sleep']}>
        <Routes>
          <Route path="/recommendations/bien-etre/famille/:family" element={<Recommendations read={async () => readyResults} readFamilyDays={async () => days} />} />
        </Routes>
      </MemoryRouter>,
    )
    const ev = await screen.findByTestId('reco-family-evenings')
    expect(ev).toHaveTextContent('Autres soirs : 7 h 20')
    expect(ev).toHaveTextContent('Soirs avec écran après 22 h : 6 h 40 −40 min')
    expect(ev).toHaveTextContent('Observé sur 14 nuits : un lien, pas une preuve.')
    // REFONTE-6c-8 : la carte dit l'écart en une phrase, au-dessus de la légende
    expect(screen.getByTestId('reco-family-evenings-sentence')).toHaveTextContent('Les soirs avec écran après 22 h, vous dormez 40 min de moins.')
    const bars = screen.getByTestId('reco-family-bars')
    expect(bars.querySelectorAll('.reco-family-bar-col.is-late')).toHaveLength(4)
    expect(bars.querySelectorAll('.reco-family-mean-line')).toHaveLength(2)
    expect(bars.querySelector('.reco-family-usual-line')).toBeNull()
    // Reste de la SPEC § 6.5 : les barres montent une à une (rang de chaque colonne pour le décalage de 45 ms)
    const cols = [...bars.querySelectorAll('.reco-family-bar-col')]
    expect(cols.map((c) => c.style.getPropertyValue('--i'))).toEqual(cols.map((_, i) => String(i)))
  })

  it('une lecture en échec n’affiche rien', async () => {
    renderPage({ readFamilyDays: async () => { throw new Error('IndexedDB') } }, readyResults)
    const block = await screen.findByRole('region', { name: 'Par famille' })
    expect(within(block).queryByTestId(/reco-family-usual/)).toBeNull()
  })
})

describe('REFONTE-6c-9 (SPEC § 6.5) : « Pas d’écran après 22 h » proposée sous l’écart du sommeil', () => {
  beforeEach(() => localStorage.clear())
  const nights = (lateSleep) => {
    const now = new Date()
    const days = []
    for (let n = 1; n <= 14; n++) {
      const d = new Date(now.getTime() - n * 86_400_000)
      const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      days.push({ dateKey, summary: { sleepMinutes: n <= 4 ? lateSleep : 440, lateScreenMinutes: n <= 4 ? 50 : 0 } })
    }
    return days
  }
  const renderSleep = (props) => {
    render(
      <MemoryRouter initialEntries={['/recommendations/bien-etre/famille/sleep']}>
        <Routes>
          <Route path="/recommendations/bien-etre/famille/:family" element={<Recommendations read={async () => readyResults} {...props} />} />
          <Route path="/agir/essai/12" element={<p>Page de l’essai 12</p>} />
        </Routes>
      </MemoryRouter>,
    )
  }

  it('40 min de moins : la carte propose l’essai, qui suit le sommeil et ouvre sa page', async () => {
    const saved = []
    renderSleep({ readFamilyDays: async () => nights(400), readTrials: async () => [], startTrial: async (p) => { saved.push(p); return 12 } })
    const card = await screen.findByRole('region', { name: 'Une piste pour vos nuits' })
    expect(card).toHaveTextContent('Pas d’écran après 22 h')
    expect(card).toHaveTextContent('Ensuite, on regarde si votre sommeil change.')
    expect(card).toHaveTextContent('5 soirs sans écran, 5 comme d’habitude, tirés au sort.')
    // SPEC § 6.5 : Pilou attend à côté de la piste, comme sous les pistes des autres familles
    expect(within(card).getByTestId('pilou-waiting')).toBeInTheDocument()
    fireEvent.click(within(card).getByRole('button', { name: 'Je teste' }))
    expect(await screen.findByText('Page de l’essai 12')).toBeInTheDocument()
    expect(saved).toHaveLength(1)
    expect(saved[0]).toMatchObject({ direction: 'less', factor: { key: 'screen_late_minutes', outcome: 'sleep' } })
  })

  it('POLISH-6c-9-a : sous la piste des nuits, la ligne « rien de net » dit qu’elle parle du bien-être', async () => {
    const results = structuredClone(readyResults)
    results.outcomes.wellbeing.horizons.short.factors[0].net = false
    render(
      <MemoryRouter initialEntries={['/recommendations/bien-etre/famille/sleep']}>
        <Routes>
          <Route path="/recommendations/bien-etre/famille/:family" element={<Recommendations read={async () => results} readFamilyDays={async () => nights(400)} readTrials={async () => []} />} />
        </Routes>
      </MemoryRouter>,
    )
    await screen.findByRole('region', { name: 'Une piste pour vos nuits' })
    const none = screen.getByTestId('reco-family-none')
    expect(none).toHaveTextContent('Aucun lien assez net pour l’instant avec votre bien-être.')
    expect(none).not.toHaveTextContent('dans cette famille')
  })

  it('à peu près autant : rien n’est proposé', async () => {
    renderSleep({ readFamilyDays: async () => nights(435), readTrials: async () => [] })
    await screen.findByTestId('reco-family-evenings')
    expect(screen.queryByRole('region', { name: 'Une piste pour vos nuits' })).toBeNull()
  })

  it('un essai sur le sommeil déjà en cours : « Essai en cours » y mène', async () => {
    const payload = createTrial(sleepScreenPiste({ diff: -40 }), { now: new Date(Date.now() - 86_400_000) })
    renderSleep({ readFamilyDays: async () => nights(400), readTrials: async () => [{ id: 5, type: 'trial', at: payload.startedAt, payload }] })
    const card = await screen.findByRole('region', { name: 'Une piste pour vos nuits' })
    expect(await within(card).findByRole('link', { name: 'Essai en cours' })).toHaveAttribute('href', '/agir/essai/5')
  })
})

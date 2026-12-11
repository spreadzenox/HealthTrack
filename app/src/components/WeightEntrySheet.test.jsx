import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createEntry, listEntries } from '../storage/localHealthStorage'
import WeightEntrySheet from './WeightEntrySheet'

vi.mock('../storage/localHealthStorage', () => ({
  listEntries: vi.fn(),
  createEntry: vi.fn(),
}))

const now = () => new Date(2026, 11, 11, 8, 12, 30)
const weighing = (day, valueKg, source) => ({
  at: new Date(2026, 11, day, 9).toISOString(),
  payload: { valueKg },
  source,
})

const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

async function open() {
  const onClose = vi.fn()
  render(<WeightEntrySheet now={now} onClose={onClose} />)
  return { onClose, weight: await screen.findByRole('textbox', { name: 'Poids (kg)' }) }
}

describe('Noter mon poids', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    listEntries.mockResolvedValue([])
    createEntry.mockResolvedValue(1)
  })

  it('reprend la pesée valide la plus récente, même issue d’une balance, avec sa date', async () => {
    listEntries.mockImplementation(async ({ type }) => type === 'weight'
      ? [weighing(8, 73.4, 'app_weight'), weighing(11, 0, 'health_connect'), weighing(9, 73.1, 'app_weight')]
      : [weighing(7, 72.1, 'withings'), weighing(10, 72.8, 'withings')])
    const { weight } = await open()
    expect(weight).toHaveValue('72,8')
    expect(screen.getByText(/Dernière pesée/)).toHaveTextContent('72,8 kg, le 10 décembre 2026')

    fireEvent.click(screen.getByRole('button', { name: 'Retirer 100 g' }))
    expect(weight).toHaveValue('72,7')
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter 100 g' }))
    expect(weight).toHaveValue('72,8')
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter 100 g' }))
    expect(weight).toHaveValue('72,9')
  })

  it.each(['68,5', '68.5'])('part d’un champ vide et enregistre %s avec l’heure modifiée', async (value) => {
    const { weight, onClose } = await open()
    const time = screen.getByLabelText('Heure de la pesée')
    expect(weight).toHaveValue('')
    expect(screen.queryByText(/Dernière pesée/)).toBeNull()
    expect(time).toHaveValue('08:12')

    fireEvent.change(weight, { target: { value } })
    expect(weight).toHaveValue('68,5')
    fireEvent.change(time, { target: { value: '06:43' } })
    submit()

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(createEntry).toHaveBeenCalledExactlyOnceWith({
      type: 'weight', source: 'app_weight', at: new Date(2026, 11, 11, 6, 43).toISOString(),
      payload: { valueKg: 68.5 },
    })
  })

  it.each([[24.99, '24,99'], [300.01, '300,01']])('demande confirmation pour %s kg puis enregistre', async (value, display) => {
    const { weight, onClose } = await open()
    fireEvent.change(weight, { target: { value: display } })
    submit()
    expect(createEntry).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByRole('status')).toHaveTextContent(`${display} kg, c’est bien ça ?`)

    fireEvent.click(screen.getByRole('button', { name: 'Confirmer' }))
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(createEntry).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ payload: { valueKg: value } }))
  })

  it.each([25, 300])('enregistre directement à la borne de %s kg', async (valueKg) => {
    const { weight, onClose } = await open()
    fireEvent.change(weight, { target: { value: String(valueKg) } })
    submit()
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(createEntry).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ payload: { valueKg } }))
  })

  it('demande une nouvelle confirmation si la valeur a changé', async () => {
    const { weight } = await open()
    fireEvent.change(weight, { target: { value: '24,9' } })
    submit()
    fireEvent.change(weight, { target: { value: '23,9' } })
    submit()
    expect(screen.getByRole('status')).toHaveTextContent('23,9 kg, c’est bien ça ?')
    expect(createEntry).not.toHaveBeenCalled()
  })

  it.each(['', 'abc', '0', '-1', '1,2.3'])('refuse la valeur « %s »', async (value) => {
    const { weight, onClose } = await open()
    fireEvent.change(weight, { target: { value } })
    submit()
    expect(screen.getByRole('alert')).toHaveTextContent('Saisissez un poids supérieur à 0 kg.')
    expect(createEntry).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('ajuste de 100 g un poids saisi avec deux décimales', async () => {
    const { weight } = await open()
    fireEvent.change(weight, { target: { value: '72,85' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter 100 g' }))
    expect(weight).toHaveValue('72,95')
  })

  it('demande une heure avant d’enregistrer', async () => {
    const { weight } = await open()
    fireEvent.change(weight, { target: { value: '72,8' } })
    fireEvent.change(screen.getByLabelText('Heure de la pesée'), { target: { value: '' } })
    submit()
    expect(screen.getByRole('alert')).toHaveTextContent('Choisissez une heure pour aujourd’hui.')
    expect(createEntry).not.toHaveBeenCalled()
  })

  it('garde la pesée saisie si l’enregistrement échoue et permet de réessayer', async () => {
    createEntry.mockRejectedValueOnce(new Error('Stockage indisponible'))
    const { weight, onClose } = await open()
    fireEvent.change(weight, { target: { value: '72,8' } })
    submit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Enregistrement impossible. Réessayez.')
    expect(weight).toHaveValue('72,8')
    expect(onClose).not.toHaveBeenCalled()

    submit()
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(createEntry.mock.calls[0]).toEqual(createEntry.mock.calls[1])
  })
})

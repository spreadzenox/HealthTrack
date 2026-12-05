import { describe, it, expect, vi } from 'vitest'
import { useState } from 'react'
import { render, screen, fireEvent, within } from '@testing-library/react'
import MealEditor from './MealEditor'

function Harness({ initial, onChange = () => {}, disabled = false }) {
  const [items, setItems] = useState(initial)
  return (
    <MealEditor
      items={items}
      disabled={disabled}
      onChange={(next) => { setItems(next); onChange(next) }}
    />
  )
}

const cheese = { ingredient: 'Abondance', quantity: '50 g', quantity_g: 50 }

describe('MealEditor', () => {
  it('affiche chaque ingrédient avec ses grammes, ses kcal et le total', () => {
    render(<Harness initial={[cheese, { ...cheese, quantity_g: 100, quantity: '100 g' }]} />)
    expect(screen.getAllByLabelText(/Grammes de Abondance/i).map((i) => i.value)).toEqual(['50', '100'])
    expect(screen.getByText('197 kcal')).toBeInTheDocument()
    expect(screen.getByText(/≈ 590 kcal/)).toBeInTheDocument()
  })

  it('nomme l’aliment que le total ne compte pas (POLISH-SIM-48)', () => {
    render(<Harness initial={[cheese, { ingredient: 'Pâtes alimentaires, cuites', quantity: '220 g', quantity_g: 220, unknown: true }]} />)
    expect(screen.getByText(/Total estimé/)).toHaveTextContent('Total estimé : ≈ 197 kcal, sans Pâtes alimentaires, cuites')
  })

  it('sélectionne tout le nombre au toucher : ce qu’on tape le remplace (POLISH-SIM-169)', () => {
    render(<Harness initial={[cheese]} />)
    const input = screen.getByLabelText('Grammes de Abondance')
    const select = vi.spyOn(input, 'select')
    fireEvent.focus(input)
    expect(select).toHaveBeenCalled()
  })

  it('modifie les grammes à la saisie et avec les boutons − / +', () => {
    const onChange = vi.fn()
    render(<Harness initial={[cheese]} onChange={onChange} />)
    fireEvent.change(screen.getByLabelText(/Grammes de Abondance/i), { target: { value: '80' } })
    expect(onChange).toHaveBeenLastCalledWith([expect.objectContaining({ quantity_g: 80, quantity: '80 g' })])
    fireEvent.click(screen.getByRole('button', { name: /Ajouter 10 g à Abondance/i }))
    expect(onChange).toHaveBeenLastCalledWith([expect.objectContaining({ quantity_g: 90 })])
    fireEvent.click(screen.getByRole('button', { name: /Retirer 10 g à Abondance/i }))
    expect(onChange).toHaveBeenLastCalledWith([expect.objectContaining({ quantity_g: 80 })])
  })

  it('écrit « Œuf » à l’écran sans changer le nom enregistré', () => {
    const onChange = vi.fn()
    render(<Harness initial={[{ ingredient: 'Oeuf dur', quantity: '50 g', quantity_g: 50 }]} onChange={onChange} />)
    expect(screen.getByText('Œuf dur')).toBeInTheDocument()
    fireEvent.change(screen.getByPlaceholderText(/ex\. riz/), { target: { value: 'boeuf hach' } })
    const option = screen.getAllByRole('option')[0]
    expect(option.textContent).toMatch(/^Bœuf/)
    fireEvent.click(option)
    expect(onChange).toHaveBeenLastCalledWith(expect.arrayContaining([
      expect.objectContaining({ ingredient: 'Oeuf dur' }),
      expect.objectContaining({ ingredient: expect.stringMatching(/^Boeuf/) }),
    ]))
  })

  it('supprime un ingrédient', () => {
    const onChange = vi.fn()
    render(<Harness initial={[cheese]} onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: /Supprimer Abondance/i }))
    expect(onChange).toHaveBeenLastCalledWith([])
  })

  it('ajoute un ingrédient trouvé par la recherche (100 g par défaut)', () => {
    const onChange = vi.fn()
    render(<Harness initial={[]} onChange={onChange} />)
    fireEvent.change(screen.getByLabelText(/Ajouter un ingrédient/i), { target: { value: 'abricot sec' } })
    const list = screen.getByRole('listbox')
    fireEvent.click(within(list).getByRole('option', { name: 'Abricot, dénoyauté, sec' }))
    expect(onChange).toHaveBeenLastCalledWith([
      { ingredient: 'Abricot, dénoyauté, sec', quantity: '100 g', quantity_g: 100 },
    ])
    expect(screen.getByLabelText(/Ajouter un ingrédient/i).value).toBe('')
  })

  it('propose 20 g pour un pesto ajouté à la main, pas 100 g (POLISH-SIM-PESTO)', () => {
    const onChange = vi.fn()
    render(<Harness initial={[]} onChange={onChange} />)
    fireEvent.change(screen.getByLabelText(/Ajouter un ingrédient/i), { target: { value: 'pesto' } })
    fireEvent.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'Sauce pesto, préemballée' }))
    expect(onChange).toHaveBeenLastCalledWith([
      { ingredient: 'Sauce pesto, préemballée', quantity: '20 g', quantity_g: 20 },
    ])
  })

  it('signale un ingrédient absent de la base et permet de le remplacer en gardant les grammes', () => {
    const onChange = vi.fn()
    render(<Harness initial={[{ ingredient: 'Abricot sec bio', quantity: '30 g', quantity_g: 30, unknown: true }]} onChange={onChange} />)
    expect(screen.getByText(/Aliment absent de la base/i)).toBeInTheDocument()
    // POLISH-SIM-48 : jamais « ≈ 0 kcal » quand rien n'est compté
    expect(screen.getByText(/Total estimé/)).toHaveTextContent('Total estimé : inconnu, aucun aliment compté')
    expect(screen.queryByText(/0 kcal/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Remplacer Abricot sec bio/i }))
    const search = screen.getByLabelText(/Remplacer par/i)
    expect(search.value).toBe('Abricot sec bio')
    fireEvent.change(search, { target: { value: 'abricot sec' } })
    fireEvent.click(screen.getByRole('option', { name: 'Abricot, dénoyauté, sec' }))
    expect(onChange).toHaveBeenLastCalledWith([
      { ingredient: 'Abricot, dénoyauté, sec', quantity: '30 g', quantity_g: 30 },
    ])
  })

  it('marque les estimations peu sûres « à vérifier »', () => {
    render(<Harness initial={[{ ...cheese, confidence: 'low' }]} />)
    expect(screen.getByText(/à vérifier/i)).toBeInTheDocument()
  })

  it('bloque les modifications une fois le repas enregistré', () => {
    render(<Harness initial={[cheese]} disabled />)
    expect(screen.getByLabelText(/Grammes de Abondance/i)).toBeDisabled()
    expect(screen.queryByLabelText(/Ajouter un ingrédient/i)).not.toBeInTheDocument()
  })

  it('met les kcal sur la ligne du nom : la rangée − g + ✕ tient dans un petit écran (POL-PLAY-73)', () => {
    render(<Harness initial={[cheese]} />)
    const kcal = screen.getByText('197 kcal')
    expect(kcal.closest('.mei-head')).not.toBeNull()
    expect(kcal.closest('.mei-controls')).toBeNull()
  })

  it('une portion invraisemblable demande une confirmation douce, sans bloquer (POLISH-SIM-153)', () => {
    render(<Harness initial={[cheese]} />)
    expect(screen.queryByText(/c’est bien ça/)).not.toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Grammes de Abondance'), { target: { value: '5000' } })
    expect(screen.getByText('5 kg, c’est bien ça ?')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Grammes de Abondance'), { target: { value: '2500' } })
    expect(screen.getByText('2,5 kg, c’est bien ça ?')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Grammes de Abondance'), { target: { value: '1500' } })
    expect(screen.queryByText(/c’est bien ça/)).not.toBeInTheDocument()
  })

  it('affiche une boisson en ml, boutons compris (POLISH-BOISSON-ML)', () => {
    const onChange = vi.fn()
    render(<Harness initial={[{ ingredient: 'Bière blanche', quantity: '250 g', quantity_g: 250 }]} onChange={onChange} />)
    expect(screen.getByLabelText('Millilitres de Bière blanche')).toHaveValue(250)
    expect(screen.getByText('ml')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter 10 ml à Bière blanche' }))
    expect(onChange).toHaveBeenLastCalledWith([expect.objectContaining({ quantity_g: 260, quantity: '260 ml' })])
    expect(screen.getByRole('button', { name: 'Retirer 10 ml à Bière blanche' })).toBeInTheDocument()
  })

  it('remplacer un aliment par une boisson réécrit l’unité du libellé', () => {
    const onChange = vi.fn()
    render(<Harness initial={[{ ...cheese, unknown: true, ingredient: 'Biere' }]} onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'Remplacer Biere' }))
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Bière blanche' } })
    fireEvent.click(screen.getByRole('option', { name: 'Bière blanche' }))
    expect(onChange).toHaveBeenLastCalledWith([expect.objectContaining({ ingredient: 'Bière blanche', quantity_g: 50, quantity: '50 ml' })])
  })
})

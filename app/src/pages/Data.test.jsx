import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import Data from './Data'
import { APP_NAME } from '../config/brand'

// MONO-CHIFFRES : le nombre est dans son propre span (mono), on lit la ligne entière.
const countText = (re) => (_, el) => el?.classList?.contains('data-count') && re.test(el.textContent)

vi.mock('../storage/localHealthStorage', () => ({
  exportToJson: vi.fn(),
  importFromJson: vi.fn(),
  parseBackup: vi.fn(),
  countAllEntries: vi.fn(),
  countEntries: vi.fn(),
  countUserNotesByType: vi.fn(),
}))

// Le rapport PDF a ses propres tests (DoctorReportCard.test.jsx)
vi.mock('../components/DoctorReportCard', () => ({ default: () => <div>Rapport PDF pour mon médecin</div> }))
// L'export CSV aussi (CsvExportCard.test.jsx) : ici, seulement sa place et son état (EXPORT-CSV)
vi.mock('../components/CsvExportCard', () => ({
  default: ({ disabled }) => <button type="button" disabled={disabled}>Télécharger en CSV</button>,
}))

vi.mock('../services/deleteAllData', () => ({
  deleteAllMyData: vi.fn(),
}))

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: vi.fn(() => false),
    getPlatform: vi.fn(() => 'web'),
  },
}))

vi.mock('@capacitor/filesystem', () => ({
  Filesystem: { writeFile: vi.fn().mockResolvedValue({}) },
  Directory: { Documents: 'DOCUMENTS' },
}))

vi.mock('@capacitor/share', () => ({ Share: { share: vi.fn().mockResolvedValue({}) } }))

function renderData() {
  return render(
    <BrowserRouter>
      <Data />
    </BrowserRouter>
  )
}

describe('Data page — export (web)', () => {
  let createObjectURLSpy, revokeObjectURLSpy, anchorClickSpy, capturedAnchor

  beforeEach(async () => {
    const { exportToJson } = await import('../storage/localHealthStorage')
    exportToJson.mockResolvedValue('{"version":1,"entries":[]}')

    // Ensure Capacitor reports web
    const { Capacitor } = await import('@capacitor/core')
    Capacitor.isNativePlatform.mockReturnValue(false)
    Capacitor.getPlatform.mockReturnValue('web')

    // Intercept anchor creation so we can spy on .click() without breaking RTL
    anchorClickSpy = vi.fn()
    capturedAnchor = null
    const origCreate = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      const el = origCreate(tag)
      if (tag === 'a') {
        capturedAnchor = el
        vi.spyOn(el, 'click').mockImplementation(anchorClickSpy)
      }
      return el
    })

    createObjectURLSpy = vi.fn(() => 'blob:fake-url')
    revokeObjectURLSpy = vi.fn()
    globalThis.URL.createObjectURL = createObjectURLSpy
    globalThis.URL.revokeObjectURL = revokeObjectURLSpy
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the export section and button', () => {
    renderData()
    expect(screen.getByText(/Exporter/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Télécharger la sauvegarde/i })).toBeInTheDocument()
  })

  it('propose aussi l’export CSV, sous la sauvegarde (EXPORT-CSV)', () => {
    renderData()
    const json = screen.getByRole('button', { name: /Télécharger la sauvegarde/i })
    const csv = screen.getByRole('button', { name: 'Télécharger en CSV' })
    expect(json.compareDocumentPosition(csv) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('dit le format de l’export : un fichier JSON (POLISH-SIM-37)', () => {
    const { container } = renderData()
    expect(container.querySelector('.data-hint').textContent).toMatch(/fichier JSON/)
  })

  it('parle de « la sauvegarde du téléphone », pas de « la sauvegarde Google » (texte commun avec l’app iPhone)', () => {
    const { container } = renderData()
    expect(container.textContent).toMatch(/sauvegarde du téléphone est activée/)
    expect(container.textContent).not.toMatch(/sauvegarde Google/)
    // FUSION-3, correctif 06 : la phrase de la copie de secours (app Fichiers) est réservée à l’app iPhone
    expect(container.textContent).not.toMatch(/app Fichiers|Sur mon iPhone/)
  })

  it('reste court : pas de mode d’emploi navigateur ni de chemin de fichier avant l’export (D1)', () => {
    const { container } = renderData()
    expect(container.textContent).not.toMatch(/navigateur/i)
    expect(container.textContent).not.toMatch(/Fichiers > Téléphone/)
    // une ligne d'aide par bloc : exporter, importer, supprimer (VC-10)
    expect(container.querySelectorAll('.data-hint')).toHaveLength(3)
  })

  it('clicking export creates a blob URL and triggers download via anchor click', async () => {
    renderData()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Télécharger la sauvegarde/i }))
    })
    expect(createObjectURLSpy).toHaveBeenCalled()
    expect(anchorClickSpy).toHaveBeenCalled()
  })

  it('anchor has correct download filename', async () => {
    renderData()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Télécharger la sauvegarde/i }))
    })
    expect(capturedAnchor).not.toBeNull()
    expect(capturedAnchor.download).toMatch(/^halcya-export-\d{4}-\d{2}-\d{2}\.json$/)
    expect(capturedAnchor.href).toBe('blob:fake-url')
  })

  it('shows success status after export', async () => {
    renderData()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Télécharger la sauvegarde/i }))
    })
    // POLISH-SIM-57 : le lieu du fichier n'est dit qu'une fois, après l'export, et jamais deux lieux différents.
    expect(screen.getByText(/^halcya-export-\d{4}-\d{2}-\d{2}\.json téléchargé\.$/)).toBeInTheDocument()
    expect(screen.queryByText(/Documents/)).toBeNull()
  })

  it('shows error status when exportToJson rejects', async () => {
    const { exportToJson } = await import('../storage/localHealthStorage')
    exportToJson.mockRejectedValueOnce(new Error('IDB failure'))
    renderData()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Télécharger la sauvegarde/i }))
    })
    expect(screen.getByText(/Erreur.*IDB failure/i)).toBeInTheDocument()
  })
})

describe('Data page — export (Android native)', () => {
  beforeEach(async () => {
    const { exportToJson } = await import('../storage/localHealthStorage')
    exportToJson.mockResolvedValue('{"version":1,"entries":[]}')

    const { Capacitor } = await import('@capacitor/core')
    Capacitor.isNativePlatform.mockReturnValue(true)
    Capacitor.getPlatform.mockReturnValue('android')

    const { Filesystem } = await import('@capacitor/filesystem')
    Filesystem.writeFile.mockClear()
    Filesystem.writeFile.mockResolvedValue({})
  })

  afterEach(async () => {
    const { Capacitor } = await import('@capacitor/core')
    Capacitor.isNativePlatform.mockReturnValue(false)
    Capacitor.getPlatform.mockReturnValue('web')
  })

  it('writes file to Documents directory on Android', async () => {
    renderData()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Télécharger la sauvegarde/i }))
    })
    const { Filesystem } = await import('@capacitor/filesystem')
    expect(Filesystem.writeFile).toHaveBeenCalledWith(
      expect.objectContaining({
        directory: 'DOCUMENTS',
      })
    )
  })

  it('saves file with a dated filename on Android', async () => {
    renderData()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Télécharger la sauvegarde/i }))
    })
    const { Filesystem } = await import('@capacitor/filesystem')
    expect(Filesystem.writeFile).toHaveBeenCalledWith(
      expect.objectContaining({
        path: expect.stringMatching(/^halcya-export-\d{4}-\d{2}-\d{2}\.json$/),
      })
    )
  })

  it('shows Android-specific success message', async () => {
    renderData()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Télécharger la sauvegarde/i }))
    })
    expect(screen.getByText(/halcya-export-.*\.json enregistré dans Documents/i)).toBeInTheDocument()
  })
})

// Correctif iPhone 09 fondu : dans l'app iPhone, un lien de téléchargement ne fait rien (WKWebView) ; la sauvegarde
// va dans Documents puis la feuille de partage
describe('Data page — export (iPhone)', () => {
  beforeEach(async () => {
    const { exportToJson } = await import('../storage/localHealthStorage')
    exportToJson.mockResolvedValue('{"version":1,"entries":[]}')
    const { Capacitor } = await import('@capacitor/core')
    Capacitor.isNativePlatform.mockReturnValue(true)
    Capacitor.getPlatform.mockReturnValue('ios')
    const { Filesystem } = await import('@capacitor/filesystem')
    Filesystem.writeFile.mockClear()
    Filesystem.writeFile.mockResolvedValue({ uri: 'file:///Documents/sauvegarde.json' })
    const { Share } = await import('@capacitor/share')
    Share.share.mockClear()
  })

  afterEach(async () => {
    const { Capacitor } = await import('@capacitor/core')
    Capacitor.isNativePlatform.mockReturnValue(false)
    Capacitor.getPlatform.mockReturnValue('web')
    const { Filesystem } = await import('@capacitor/filesystem')
    Filesystem.writeFile.mockResolvedValue({})
  })

  it('écrit le fichier dans Documents, ouvre la feuille de partage et dit où le retrouver', async () => {
    renderData()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Télécharger la sauvegarde/i }))
    })
    const { Filesystem } = await import('@capacitor/filesystem')
    const { Share } = await import('@capacitor/share')
    expect(Filesystem.writeFile).toHaveBeenCalledWith(expect.objectContaining({ directory: 'DOCUMENTS' }))
    expect(Share.share).toHaveBeenCalledWith(expect.objectContaining({ files: ['file:///Documents/sauvegarde.json'] }))
    expect(await screen.findByText(new RegExp(`est aussi dans l’app Fichiers › Sur mon iPhone › ${APP_NAME}`))).toBeInTheDocument()
  })

  it('partage annulé : le fichier reste dans Documents, pas d’erreur', async () => {
    const { Share } = await import('@capacitor/share')
    Share.share.mockRejectedValueOnce(new Error('Share canceled'))
    renderData()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Télécharger la sauvegarde/i }))
    })
    expect(await screen.findByText(/est aussi dans l’app Fichiers/)).toBeInTheDocument()
    expect(screen.queryByText(/Erreur/)).toBeNull()
  })
})

describe('Data page — import (aperçu puis choix)', () => {
  const summary = {
    entries: new Array(3).fill({}),
    invalid: 0,
    exportedAt: '2026-10-01T10:00:00.000Z',
    firstAt: '2026-01-02T08:00:00Z',
    lastAt: '2026-09-30T12:00:00Z',
    byType: { food: 1, steps: 2 },
  }

  beforeEach(async () => {
    const storage = await import('../storage/localHealthStorage')
    storage.importFromJson.mockReset()
    storage.parseBackup.mockReset()
    storage.countAllEntries.mockReset()
    storage.parseBackup.mockReturnValue(summary)
    storage.countAllEntries.mockResolvedValue(10)
    storage.importFromJson.mockResolvedValue({ imported: 3, skipped: 0, invalid: 0 })
  })

  async function chooseFile(name = 'healthtrack-export-2026-10-01.json') {
    renderData()
    const input = screen.getByLabelText(/Choisir un fichier de sauvegarde/i)
    const file = { name, text: () => Promise.resolve('{"entries":[]}') }
    await act(async () => {
      fireEvent.change(input, { target: { files: [file] } })
    })
  }

  it('shows a preview of the backup without importing anything yet', async () => {
    const { importFromJson } = await import('../storage/localHealthStorage')
    await chooseFile()
    expect(screen.getByText(/3 entrées/)).toBeInTheDocument()
    expect(screen.getByText(/2 janv\. 2026/)).toBeInTheDocument()
    expect(screen.getByText(/30 sept\. 2026/)).toBeInTheDocument()
    expect(screen.getByText(/1 repas/)).toBeInTheDocument()
    expect(importFromJson).not.toHaveBeenCalled()
  })

  // POLISH-SIM-225 : sans montre, l'aperçu ne parle pas de montre
  it('names imported measures without assuming a watch', async () => {
    await chooseFile()
    const line = screen.getByText(/2 mesures importées/)
    expect(line.textContent).toBe('1 repas · 2 mesures importées')
  })

  // POLISH-SIM-73 : la sauvegarde porte le nom de la marque ; l'import ne regarde jamais le nom du fichier.
  it.each(['healthtrack-export-2026-10-01.json', 'halcya-export-2026-11-14.json', 'sauvegarde (2).json'])(
    'imports « %s » whatever its name',
    async (name) => {
      const { importFromJson } = await import('../storage/localHealthStorage')
      importFromJson.mockResolvedValue({ imported: 3, skipped: 0, invalid: 0 })
      await chooseFile(name)
      expect(screen.getByText(/3 entrées/)).toBeInTheDocument()
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Ajouter à mes données/i }))
      })
      expect(importFromJson).toHaveBeenCalledWith('{"entries":[]}', { merge: true })
    },
  )

  it('« Ajouter » merges with the current data', async () => {
    const { importFromJson } = await import('../storage/localHealthStorage')
    importFromJson.mockResolvedValue({ imported: 2, skipped: 1, invalid: 0 })
    await chooseFile()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Ajouter à mes données/i }))
    })
    expect(importFromJson).toHaveBeenCalledWith('{"entries":[]}', { merge: true })
    expect(screen.getByText(/2 entrées ajoutées/)).toBeInTheDocument()
    expect(screen.getByText(/1 déjà présente/)).toBeInTheDocument()
  })

  it('« Remplacer » asks for a second confirmation mentioning current data', async () => {
    const { importFromJson } = await import('../storage/localHealthStorage')
    await chooseFile()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Remplacer mes données/i }))
    })
    expect(importFromJson).not.toHaveBeenCalled()
    expect(screen.getByText(/10 entrées actuelles seront supprimées/)).toBeInTheDocument()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Confirmer le remplacement/i }))
    })
    expect(importFromJson).toHaveBeenCalledWith('{"entries":[]}', { merge: false })
    expect(screen.getByText(/3 entrées importées/)).toBeInTheDocument()
  })

  it('« Annuler » closes the preview without importing', async () => {
    const { importFromJson } = await import('../storage/localHealthStorage')
    await chooseFile()
    fireEvent.click(screen.getByRole('button', { name: /^Annuler$/ }))
    expect(screen.queryByRole('button', { name: /Ajouter à mes données/i })).not.toBeInTheDocument()
    expect(importFromJson).not.toHaveBeenCalled()
  })

  it('shows an error and imports nothing when the file is not a backup', async () => {
    const { importFromJson, parseBackup } = await import('../storage/localHealthStorage')
    parseBackup.mockImplementation(() => {
      throw new Error(`Ce fichier n'est pas une sauvegarde ${APP_NAME} (aucune entrée reconnue).`)
    })
    await chooseFile()
    expect(screen.getByText(new RegExp(`pas une sauvegarde ${APP_NAME}`))).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Ajouter à mes données/i })).not.toBeInTheDocument()
    expect(importFromJson).not.toHaveBeenCalled()
  })

  it('says when nothing new was added', async () => {
    const { importFromJson } = await import('../storage/localHealthStorage')
    importFromJson.mockResolvedValue({ imported: 0, skipped: 3, invalid: 0 })
    await chooseFile()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Ajouter à mes données/i }))
    })
    expect(screen.getByText(/Aucune nouvelle entrée \(3 déjà présentes/)).toBeInTheDocument()
  })

  it('mentions unreadable entries that will be ignored', async () => {
    const { parseBackup } = await import('../storage/localHealthStorage')
    parseBackup.mockReturnValue({ ...summary, invalid: 2 })
    await chooseFile()
    expect(screen.getByText(/2 entrées illisibles seront ignorées/)).toBeInTheDocument()
  })

  it('montre le profil contenu dans la sauvegarde', async () => {
    const { parseBackup } = await import('../storage/localHealthStorage')
    parseBackup.mockReturnValue({ ...summary, profile: { sex: 'F', birthYear: 1990, heightCm: 163, activity: 'active' } })
    await chooseFile()
    expect(screen.getByText('Profil : femme · née en 1990 · 163 cm · actif')).toBeInTheDocument()
  })

  it('n\'affiche pas de ligne profil pour une ancienne sauvegarde', async () => {
    await chooseFile()
    expect(screen.queryByText(/^Profil :/)).not.toBeInTheDocument()
  })

  it('signale que le profil a été restauré', async () => {
    const { importFromJson } = await import('../storage/localHealthStorage')
    importFromJson.mockResolvedValue({ imported: 3, skipped: 0, invalid: 0, profileRestored: true })
    await chooseFile()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Ajouter à mes données/i }))
    })
    expect(screen.getByText(/Profil \(sexe, âge, taille, activité\) restauré/)).toBeInTheDocument()
  })
})

describe('Data page — supprimer toutes mes données (VC-10)', () => {
  beforeEach(async () => {
    const { countAllEntries } = await import('../storage/localHealthStorage')
    countAllEntries.mockResolvedValue(42)
    const { deleteAllMyData } = await import('../services/deleteAllData')
    deleteAllMyData.mockReset()
    deleteAllMyData.mockResolvedValue({ entries: 42 })
  })

  it('demande une confirmation, propose l’export d’abord, puis efface', async () => {
    const { deleteAllMyData } = await import('../services/deleteAllData')
    renderData()
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer toutes mes données' }))
    expect(deleteAllMyData).not.toHaveBeenCalled()
    expect(await screen.findByText(/42 entrées seront supprimées/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Exporter d’abord' })).toBeInTheDocument()
    // FUSION-3, correctif 15 : sur Android, la connexion qui reste est Health Connect (« app Santé » sur iPhone)
    expect(screen.getByText(/vos connexions \(montre, Health Connect\)/)).toBeInTheDocument()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Supprimer définitivement' }))
    })
    expect(deleteAllMyData).toHaveBeenCalledTimes(1)
    expect(screen.getByText(/42 entrées supprimées/)).toBeInTheDocument()
  })

  it('le bouton se distingue d’« Importer » : action irréversible (POL-PLAY-31)', () => {
    renderData()
    const wipe = screen.getByRole('button', { name: 'Supprimer toutes mes données' })
    expect(wipe).toHaveClass('btn-irreversible')
    expect(wipe).not.toHaveClass('btn-secondary')
  })

  it('« Annuler » ne supprime rien', async () => {
    const { deleteAllMyData } = await import('../services/deleteAllData')
    renderData()
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer toutes mes données' }))
    await screen.findByText(/42 entrées seront supprimées/)
    fireEvent.click(screen.getByRole('button', { name: 'Garder mes données' }))
    expect(deleteAllMyData).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Supprimer toutes mes données' })).toBeInTheDocument()
  })

  it('une erreur est affichée telle quelle', async () => {
    const { deleteAllMyData } = await import('../services/deleteAllData')
    deleteAllMyData.mockRejectedValue(new Error('base verrouillée'))
    renderData()
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer toutes mes données' }))
    await screen.findByText(/42 entrées seront supprimées/)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Supprimer définitivement' }))
    })
    expect(screen.getByText(/base verrouillée/)).toBeInTheDocument()
  })
})

describe('Data page — ce que contient la sauvegarde (POL-PLAY-79)', () => {
  beforeEach(async () => {
    const { countAllEntries } = await import('../storage/localHealthStorage')
    countAllEntries.mockReset()
  })

  it('aucune entrée : rien à exporter, bouton désactivé et phrase claire', async () => {
    const { countAllEntries } = await import('../storage/localHealthStorage')
    countAllEntries.mockResolvedValue(0)
    renderData()
    expect(await screen.findByText(/Rien à sauvegarder pour l’instant/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Télécharger la sauvegarde' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Télécharger en CSV' })).toBeDisabled()
  })

  it('avec des entrées : dit combien le fichier en contiendra', async () => {
    const { countAllEntries } = await import('../storage/localHealthStorage')
    countAllEntries.mockResolvedValue(1918)
    renderData()
    expect(await screen.findByText(countText(/1\s918 entrées et votre profil/))).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Télécharger la sauvegarde' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Télécharger en CSV' })).toBeEnabled()
  })

  it('le fuseau horaire noté seul par l’app ne compte pas comme une entrée (REVUE-320-SOMBRE-2)', async () => {
    const { countAllEntries, countEntries } = await import('../storage/localHealthStorage')
    countAllEntries.mockResolvedValue(3)
    countEntries.mockImplementation(async ({ type } = {}) => (type === 'context' ? 1 : 0))
    renderData()
    expect(await screen.findByText(countText(/2 entrées et votre profil/))).toBeInTheDocument()
    countAllEntries.mockResolvedValue(1)
    await act(async () => { window.dispatchEvent(new CustomEvent('health-entries-updated')) })
    expect(await screen.findByText(/Rien à sauvegarder pour l’instant/)).toBeInTheDocument()
    countEntries.mockReset()
  })

  it('sépare vos notes des mesures importées, nommées comme dans le CSV (POLISH-SAUVEGARDE-COMPTE, POLISH-SIM-239)', async () => {
    const { countAllEntries, countEntries, countUserNotesByType } = await import('../storage/localHealthStorage')
    countAllEntries.mockResolvedValue(62)
    countEntries.mockImplementation(async ({ type } = {}) => (type === 'context' ? 1 : 0))
    countUserNotesByType.mockResolvedValue({ food: 1, wellbeing: 1 })
    renderData()
    expect(await screen.findByText(countText(/^1 repas, 1 note de bien-être, 59 mesures importées et votre profil$/))).toBeInTheDocument()
    expect(countUserNotesByType).toHaveBeenCalledWith(expect.arrayContaining(['food', 'wellbeing', 'stool']))
    countUserNotesByType.mockResolvedValue({ food: 1 })
    countAllEntries.mockResolvedValue(2)
    await act(async () => { window.dispatchEvent(new CustomEvent('health-entries-updated')) })
    expect(await screen.findByText(countText(/^1 repas et votre profil$/))).toBeInTheDocument()
    countUserNotesByType.mockResolvedValue({ weight: 2, stool: 3, other: 2 })
    countAllEntries.mockResolvedValue(8)
    await act(async () => { window.dispatchEvent(new CustomEvent('health-entries-updated')) })
    expect(await screen.findByText(countText(/^3 relevés de selles, 2 pesées, 2 autres notes et votre profil$/))).toBeInTheDocument()
    countUserNotesByType.mockResolvedValue({})
    countAllEntries.mockResolvedValue(41)
    await act(async () => { window.dispatchEvent(new CustomEvent('health-entries-updated')) })
    expect(await screen.findByText(countText(/^40 mesures importées et votre profil$/))).toBeInTheDocument()
    countEntries.mockReset()
    countUserNotesByType.mockReset()
  })

  it('se met à jour après un import ou une nouvelle entrée', async () => {
    const { countAllEntries } = await import('../storage/localHealthStorage')
    countAllEntries.mockResolvedValueOnce(0).mockResolvedValue(12)
    renderData()
    await screen.findByText(/Rien à sauvegarder/)
    await act(async () => { window.dispatchEvent(new CustomEvent('health-entries-updated')) })
    expect(await screen.findByText(countText(/12 entrées et votre profil/))).toBeInTheDocument()
  })

  it('si le comptage échoue, l’export reste possible', async () => {
    const { countAllEntries } = await import('../storage/localHealthStorage')
    countAllEntries.mockRejectedValue(new Error('idb'))
    renderData()
    await act(async () => {})
    expect(screen.getByRole('button', { name: 'Télécharger la sauvegarde' })).toBeEnabled()
  })
})

import { useState, useRef, useEffect, useCallback } from 'react'
import { exportToJson, importFromJson, parseBackup, countAllEntries, countEntries, countUserNotesByType } from '../storage/localHealthStorage'
import { compactWatchSpo2Once } from '../services/spo2Slots'
import { fixWatchKcalOnce } from '../services/watchKcalFix'
import { deleteAllMyData } from '../services/deleteAllData'
import { activityLevel } from '../services/nutrientReferenceIntakes'
import { APP_NAME, EXPORT_FILE_PREFIX } from '../config/brand'
import { FEATURES } from '../config/distribution'
import DoctorReportCard from '../components/DoctorReportCard'
import '../Food.css'
import { appLocale, localeDate } from '../i18n/locale.js'
import { monoDigits } from '../utils/monoDigits'
import CsvExportCard from '../components/CsvExportCard'
import SnapshotRestore from '../ios/SnapshotRestore'

/** 'android' ou 'ios' dans l'app installée (un lien de téléchargement ne fait rien sur iPhone), null ailleurs. */
async function nativePlatform() {
  try {
    const { Capacitor } = await import('@capacitor/core')
    const p = Capacitor.isNativePlatform() ? Capacitor.getPlatform() : null
    return p === 'android' || p === 'ios' ? p : null
  } catch {
    return null
  }
}

function formatCount(n) {
  return n.toLocaleString(appLocale())
}

// Les noms de l'aperçu suivent le CSV (« Repas », « Bien-être »…) : un même écran ne compte qu'avec une langue (POLISH-SIM-239).
const NOTE_NAMES = [
  ['food', 'repas', 'repas'],
  ['wellbeing', 'note de bien-être', 'notes de bien-être'],
  ['gut', 'note de digestion', 'notes de digestion'],
  ['stool', 'relevé de selles', 'relevés de selles'],
  ['symptom', 'symptôme'],
  ['weight', 'pesée'],
  ['habit', 'habitude'],
  ['cigarette', 'cigarette'],
  ['cycle', 'note de cycle', 'notes de cycle'],
  ['period', 'jour de règles', 'jours de règles'],
]

/** « 1 repas, 2 notes de bien-être, 59 mesures importées » : vos notes d'abord, puis ce qui est arrivé seul. */
function backupContents(total, notesByType) {
  if (notesByType == null) return plural(total, 'entrée')
  const notes = Object.values(notesByType).reduce((a, b) => a + b, 0)
  const parts = []
  let named = 0
  for (const [type, singular, pluralForm] of NOTE_NAMES) {
    const n = notesByType[type] || 0
    if (n > 0) parts.push(plural(n, singular, pluralForm))
    named += n
  }
  if (notes > named) parts.push(plural(notes - named, 'autre note', 'autres notes'))
  const measures = total - notes
  if (measures > 0) parts.push(plural(measures, 'mesure importée', 'mesures importées'))
  return parts.join(', ')
}

function plural(n, singular, pluralForm = `${singular}s`) {
  return `${formatCount(n)} ${n > 1 ? pluralForm : singular}`
}

function formatDay(at) {
  return localeDate(at, { day: 'numeric', month: 'short', year: 'numeric' })
}

/** « 12 repas · 30 notes de bien-être · 2 cigarettes · 1 200 mesures importées » (POLISH-SIM-225) */
function describeBackupContent(byType) {
  const { food = 0, wellbeing = 0, cigarette = 0, face_burst: face = 0, cycle = 0, ...rest } = byType
  const measures = Object.values(rest).reduce((a, b) => a + b, 0)
  const parts = []
  if (food) parts.push(plural(food, 'repas', 'repas'))
  if (wellbeing) parts.push(plural(wellbeing, 'note de bien-être', 'notes de bien-être'))
  if (cigarette) parts.push(plural(cigarette, 'cigarette'))
  if (cycle) parts.push(plural(cycle, 'note de cycle', 'notes de cycle'))
  if (measures) parts.push(`${plural(measures, 'mesure importée', 'mesures importées')}`)
  if (face) parts.push(plural(face, 'lecture du visage', 'lectures du visage'))
  return parts.join(' · ')
}

/** « Profil : femme · née en 1990 · 163 cm · actif » */
function describeProfile(profile) {
  const parts = []
  if (profile.sex) parts.push(profile.sex === 'F' ? 'femme' : 'homme')
  if (profile.birthYear) parts.push(`${profile.sex === 'F' ? 'née' : profile.sex === 'M' ? 'né' : 'naissance'} en ${profile.birthYear}`)
  if (profile.heightCm) parts.push(`${profile.heightCm} cm`)
  if (profile.activity) parts.push(activityLevel(profile.activity).label.toLowerCase())
  return `Profil : ${parts.join(' · ')}`
}

function importResultMessage({ imported, skipped = 0, invalid = 0, profileRestored = false }, merge) {
  let msg
  if (imported === 0) msg = 'Aucune nouvelle entrée'
  else if (merge) msg = plural(imported, 'entrée ajoutée', 'entrées ajoutées')
  else msg = plural(imported, 'entrée importée', 'entrées importées')
  if (skipped) msg += ` (${plural(skipped, 'déjà présente', 'déjà présentes')}, non dupliquée${skipped > 1 ? 's' : ''})`
  if (invalid) msg += ` · ${plural(invalid, 'entrée illisible ignorée', 'entrées illisibles ignorées')}`
  if (profileRestored) msg += '. Profil (sexe, âge, taille, activité) restauré'
  return `${msg}. Le tableau de bord se met à jour.`
}

export default function Data() {
  const [exportStatus, setExportStatus] = useState(null)
  const [importStatus, setImportStatus] = useState(null)
  const [importing, setImporting] = useState(false)
  const fileInputRef = useRef(null)
  // Ce que contiendra la sauvegarde (POL-PLAY-79) : null tant qu'inconnu ou si le comptage échoue (export laissé possible).
  const [entryCount, setEntryCount] = useState(null)
  // Dont vos notes par type (POLISH-SIM-239) : null si inconnu, la ligne dit alors seulement « N entrées ».
  const [notesByType, setNotesByType] = useState(null)
  const refreshCount = useCallback(() => {
    Promise.resolve()
      // Le fuseau horaire du jour (entrée `context`, notée seule par l'app) n'est pas une saisie : il part dans
      // la sauvegarde mais ne compte pas, sinon une installation vierge affiche « 1 entrée » (REVUE-320-SOMBRE-2).
      .then(() => Promise.all([
        countAllEntries(),
        Promise.resolve(countEntries({ type: 'context' })).catch(() => 0),
        Promise.resolve(countUserNotesByType(NOTE_NAMES.map(([type]) => type))).catch(() => null),
      ]))
      .then(([n, auto, notes]) => {
        const total = typeof n === 'number' ? Math.max(0, n - (Number(auto) || 0)) : null
        setEntryCount(total)
        setNotesByType(total != null && notes && typeof notes === 'object' ? notes : null)
      }, () => { setEntryCount(null); setNotesByType(null) })
  }, [])
  useEffect(() => {
    refreshCount()
    window.addEventListener('health-entries-updated', refreshCount)
    return () => window.removeEventListener('health-entries-updated', refreshCount)
  }, [refreshCount])
  const nothingToExport = entryCount === 0

  const handleExport = async () => {
    setExportStatus(null)
    try {
      const json = await exportToJson()
      const filename = `${EXPORT_FILE_PREFIX}${new Date().toISOString().slice(0, 10)}.json`

      const platform = await nativePlatform()
      if (platform) {
        const { Filesystem, Directory } = await import('@capacitor/filesystem')
        // Convert JSON string to base64 for Filesystem.writeFile
        const base64 = btoa(unescape(encodeURIComponent(json)))
        const written = await Filesystem.writeFile({
          path: filename,
          data: base64,
          directory: Directory.Documents,
        })
        if (platform === 'ios') {
          // Feuille de partage d'iOS : l'envoyer ou l'enregistrer ailleurs (Fichiers, AirDrop, mail…)
          try {
            const { Share } = await import('@capacitor/share')
            await Share.share({ title: filename, files: [written.uri], dialogTitle: 'Enregistrer la sauvegarde' })
          } catch {
            // Partage annulé : le fichier reste dans Documents
          }
          setExportStatus(`${filename} est aussi dans l’app Fichiers › Sur mon iPhone › ${APP_NAME}.`)
        } else {
          setExportStatus(`${filename} enregistré dans Documents (app Fichiers > Téléphone > Documents).`)
        }
      } else {
        const blob = new Blob([json], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        setTimeout(() => URL.revokeObjectURL(url), 1000)
        setExportStatus(`${filename} téléchargé.`)
      }
    } catch (e) {
      setExportStatus('Erreur : ' + (e.message || 'export impossible'))
    }
  }

  const [pending, setPending] = useState(null)
  const [confirmReplace, setConfirmReplace] = useState(false)

  const resetFileInput = () => {
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // Étape 1 : lire et vérifier le fichier, sans rien écrire.
  const handleFileChosen = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImportStatus(null)
    setPending(null)
    setConfirmReplace(false)
    try {
      const text = await file.text()
      const summary = parseBackup(text)
      if (summary.entries.length === 0) {
        setImportStatus('Cette sauvegarde est vide : rien à importer.')
        resetFileInput()
        return
      }
      const currentCount = await countAllEntries().catch(() => null)
      setPending({ text, summary, fileName: file.name, currentCount })
    } catch (err) {
      setImportStatus('Erreur : ' + (err.message || 'fichier illisible'))
      resetFileInput()
    }
  }

  // Étape 2 : ajouter (sans doublons) ou remplacer, sur choix explicite.
  const runImport = async (merge) => {
    if (!pending) return
    setImporting(true)
    setImportStatus(null)
    try {
      const result = await importFromJson(pending.text, { merge })
      // Un ancien fichier peut ramener des SpO₂ « minute » de la montre : regroupées par 10 min (I82)
      await compactWatchSpo2Once({ force: true })
      await fixWatchKcalOnce({ force: true })
      setImportStatus(importResultMessage(result, merge))
      window.dispatchEvent(new CustomEvent('health-entries-updated'))
      setPending(null)
      setConfirmReplace(false)
      resetFileInput()
    } catch (err) {
      setImportStatus('Erreur : ' + (err.message || 'import impossible'))
    } finally {
      setImporting(false)
    }
  }

  const cancelImport = () => {
    setPending(null)
    setConfirmReplace(false)
    resetFileInput()
  }

  // Supprimer toutes mes données : confirmation avec le nombre d'entrées, export proposé juste avant (VC-10).
  const [wipe, setWipe] = useState(null)
  const [wipeStatus, setWipeStatus] = useState(null)

  const askWipe = async () => {
    setWipeStatus(null)
    setWipe({ count: null, running: false })
    const count = await countAllEntries().catch(() => null)
    setWipe((w) => (w ? { ...w, count } : w))
  }

  const runWipe = async () => {
    setWipe((w) => ({ ...w, running: true }))
    try {
      const { entries } = await deleteAllMyData()
      setWipe(null)
      setExportStatus(null)
      setWipeStatus(
        `${entries ? plural(entries, 'entrée supprimée', 'entrées supprimées') : 'Aucune entrée à supprimer'}, profil effacé. ` +
          'Vos réglages et connexions restent : seules les nouvelles mesures arriveront.'
      )
      refreshCount()
    } catch (err) {
      setWipe((w) => ({ ...w, running: false }))
      setWipeStatus('Erreur : ' + (err.message || 'suppression impossible') + '. Rien n’a été supprimé.')
    }
  }

  return (
    <section className="food-page">
      <h2 className="page-title">Sauvegarde</h2>
      <p className="page-intro">
        Vos données sont sur ce téléphone et passent les mises à jour.{' '}
        {FEATURES.iosStore ? (
          `Une copie de secours est tenue à jour dans l’app Fichiers › Sur mon iPhone › ${APP_NAME} ; avant de réinstaller ou de changer de téléphone, exportez-les aussi.`
        ) : (
          <>
            Si la sauvegarde du téléphone est activée, elles y sont copiées, chiffrées ; {APP_NAME} ne la lit pas.
            Exportez-les avant de réinstaller l’app ou de changer de téléphone.
          </>
        )}
      </p>

      <div className="data-actions">
        <div className="data-block">
          <h3 className="section-title">Exporter (sauvegarde)</h3>
          <p className="data-hint">
            {nothingToExport
              ? 'Rien à sauvegarder pour l’instant : vos repas, notes et mesures s’y ajouteront.'
              : 'Un fichier JSON, à garder en lieu sûr.'}
          </p>
          {entryCount > 0 && (
            <p className="data-count">{monoDigits(backupContents(entryCount, notesByType))} et votre profil</p>
          )}
          <button type="button" className="btn" onClick={handleExport} disabled={nothingToExport}>
            Télécharger la sauvegarde
          </button>
          {exportStatus && <p className="data-status">{exportStatus}</p>}
        </div>

        <CsvExportCard disabled={nothingToExport} />

        <DoctorReportCard tone="neutral" />

        <div className="data-block">
          <h3 className="section-title">Importer (restaurer)</h3>
          <p className="data-hint">
            Vous verrez son contenu, puis choisirez d’ajouter (sans doublons) ou de remplacer.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChosen}
            disabled={importing}
            aria-label="Choisir un fichier de sauvegarde"
            className="data-file-input"
          />
          {!pending && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
            >
              Choisir un fichier à importer
            </button>
          )}
          {/* iPhone : la copie de secours passe par le même aperçu ; ailleurs, aucune copie, rien d'affiché */}
          {!pending && window.Capacitor?.getPlatform?.() === 'ios' && <SnapshotRestore onChoose={(file) => handleFileChosen({ target: { files: [file] } })} />}
          {pending && (
            <div className="import-preview" aria-live="polite">
              <p className="import-preview-title">
                {pending.summary.exportedAt
                  ? `Sauvegarde du ${formatDay(pending.summary.exportedAt)}`
                  : pending.fileName}
              </p>
              <p className="import-preview-line">
                <strong>{plural(pending.summary.entries.length, 'entrée')}</strong>
                {pending.summary.firstAt && (
                  <> du {formatDay(pending.summary.firstAt)} au {formatDay(pending.summary.lastAt)}</>
                )}
              </p>
              <p className="import-preview-line">{describeBackupContent(pending.summary.byType)}</p>
              {pending.summary.profile && (
                <p className="import-preview-line">{describeProfile(pending.summary.profile)}</p>
              )}
              {pending.summary.invalid > 0 && (
                <p className="import-preview-warning">
                  {plural(pending.summary.invalid, 'entrée illisible sera ignorée', 'entrées illisibles seront ignorées')}.
                </p>
              )}
              {!confirmReplace ? (
                <div className="import-preview-actions">
                  <button type="button" className="btn" onClick={() => runImport(true)} disabled={importing}>
                    {importing ? 'Import en cours…' : 'Ajouter à mes données'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setConfirmReplace(true)}
                    disabled={importing}
                  >
                    Remplacer mes données
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={cancelImport} disabled={importing}>
                    Annuler
                  </button>
                </div>
              ) : (
                <div className="import-preview-confirm" role="alert">
                  <p className="import-preview-warning">
                    {pending.currentCount
                      ? `Vos ${plural(pending.currentCount, 'entrée actuelle sera supprimée', 'entrées actuelles seront supprimées')}`
                      : 'Toutes vos données actuelles seront supprimées'}{' '}
                    et remplacées par cette sauvegarde. Ce qui a été saisi depuis sera perdu.
                  </p>
                  <div className="import-preview-actions">
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => runImport(false)}
                      disabled={importing}
                    >
                      {importing ? 'Import en cours…' : 'Confirmer le remplacement'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setConfirmReplace(false)}
                      disabled={importing}
                    >
                      Retour
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          {importStatus && <p className="data-status">{importStatus}</p>}
        </div>

        <div className="data-block">
          <h3 className="section-title">Supprimer</h3>
          <p className="data-hint">
            Efface de ce téléphone vos entrées et votre profil. Notre serveur ne garde qu’un compteur d’analyses
            IA, anonyme, effacé après 13 mois sans analyse.
          </p>
          {!wipe ? (
            <button type="button" className="btn btn-irreversible" onClick={askWipe}>
              Supprimer toutes mes données
            </button>
          ) : (
            <div className="import-preview-confirm" role="alert">
              <p className="import-preview-warning">
                {wipe.count
                  ? `Vos ${plural(wipe.count, 'entrée sera supprimée', 'entrées seront supprimées')}, avec votre profil.`
                  : 'Toutes vos données seront supprimées, avec votre profil.'}{' '}
                C’est définitif : exportez-les d’abord si vous voulez les garder.
              </p>
              <p className="data-hint">
                Restent : vos réglages, vos connexions (montre, {FEATURES.iosStore ? 'app Santé' : 'Health Connect'}), votre abonnement et vos crédits IA.
              </p>
              <div className="import-preview-actions">
                <button type="button" className="btn btn-secondary" onClick={handleExport} disabled={wipe.running}>
                  Exporter d’abord
                </button>
                <button type="button" className="btn btn-danger" onClick={runWipe} disabled={wipe.running}>
                  {wipe.running ? 'Suppression…' : 'Supprimer définitivement'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setWipe(null)} disabled={wipe.running}>
                  Garder mes données
                </button>
              </div>
              {exportStatus && <p className="data-status">{exportStatus}</p>}
            </div>
          )}
          {wipeStatus && <p className="data-status">{wipeStatus}</p>}
        </div>
      </div>
    </section>
  )
}

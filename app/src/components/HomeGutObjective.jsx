/**
 * Accueil, sous l'île : la carte Confort digestif pour qui a choisi cet objectif (brief § 4 : « les cartes des
 * objectifs (score sur 7 jours, tendance) » ; constat de la persona « Ventre, sans technique » du 25/11). Le
 * bien-être a déjà sa carte du jour (DayStatusCard) ; celle-ci reprend telle quelle la carte de l'onglet Objectifs.
 * Budget de lectures de l'Accueil (perf) : jamais de calcul ici, seulement le dernier résultat gardé (comme
 * useFirstWeekInputs) ; tant qu'Objectifs, Données ou l'îlot ne l'ont pas calculé, la carte n'apparaît pas.
 * Exception : après une écriture de la personne (`health-entries-updated`, par ex. la note de digestion du jour), la
 * carte relance le calcul (Worker), sinon elle restait sur « 13 sur 14 » alors qu'Objectifs montrait déjà le score
 * (POLISH-SIM-203). L'ouverture de l'Accueil ne calcule toujours rien.
 */
import { useEffect, useState } from 'react'
import { getAnalysis, lastAnalysis, peekAnalysis } from '../services/analysisRunner'
import { objectiveCard } from '../services/objectivesOverview'
import { ObjectiveCard } from '../pages/Objectives'

// undefined : rien de calculé encore ; null : calculé, sans aucune donnée
const readStates = () => {
  const peek = peekAnalysis('dayStates')
  return peek.hit ? peek.result : (lastAnalysis('dayStates') ?? undefined)
}
const recompute = () => getAnalysis('dayStates')

export default function HomeGutObjective({ read = readStates, refresh = recompute, now }) {
  const [states, setStates] = useState(undefined)
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    const onUpdate = () => setRevision((r) => r + 1)
    window.addEventListener('health-entries-updated', onUpdate)
    return () => window.removeEventListener('health-entries-updated', onUpdate)
  }, [])
  useEffect(() => {
    let alive = true
    const load = revision > 0 ? refresh : read
    Promise.resolve()
      .then(load)
      .then((s) => alive && s !== undefined && setStates(s))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [read, refresh, revision])
  if (states === undefined) return null
  return (
    <ul className="objectives-list home-objectives">
      <ObjectiveCard card={objectiveCard('digestion', states, now || new Date())} />
    </ul>
  )
}

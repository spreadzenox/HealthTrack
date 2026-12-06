import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, act, cleanup } from '@testing-library/react'
import CompanionScene from './CompanionScene'
import { moodWord } from './mood'
import { bus, EVENTS } from './bus'
import { companionSceneEnabled, setCompanionSceneEnabled } from './flags'
import { getReducedMotionSetting, setReducedMotionSetting, isReducedMotion } from './motion'

const NOON = () => new Date(2026, 10, 16, 12, 0)

afterEach(() => {
  cleanup()
  bus.clear()
  localStorage.clear()
})

describe('<CompanionScene> (CONTRAT.md § 2)', () => {
  it('sans WebGL (jsdom) : image fixe décorative et étiquette lisible', () => {
    const { container } = render(<CompanionScene now={NOON} />)
    const img = container.querySelector('img.companion-scene__still')
    expect(img).toBeTruthy()
    expect(img.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('canvas')).toBeNull()
    expect(container.querySelector('section').dataset.quality).toBe('bas')
    expect(screen.getByText('Pilou est tranquille')).toBeTruthy()
  })

  it('palier bas : les cadeaux reçus se posent sur l’image fixe, dans l’ordre des jours (POLISH-SIM-228b)', () => {
    const { container } = render(<CompanionScene now={NOON} />)
    expect(container.querySelectorAll('img.companion-scene__gift')).toHaveLength(0)
    act(() => bus.emit(EVENTS.GIFT_PLACED, { day: 2, item: 'lanterne', items: ['arbuste', 'lanterne'] }))
    const layers = [...container.querySelectorAll('img.companion-scene__gift')]
    expect(layers.map((i) => i.getAttribute('src'))).toEqual([expect.stringMatching(/j0-[a-z-]+--arbuste/), expect.stringMatching(/j0-[a-z-]+--lanterne/)])
    expect(layers.every((i) => i.getAttribute('aria-hidden') === 'true')).toBe(true)
  })

  it('l’étiquette suit l’humeur du bus, et le nom choisi', () => {
    render(<CompanionScene name="Nuage" now={NOON} />)
    expect(screen.getByText('Nuage est tranquille')).toBeTruthy()
    act(() => bus.emit(EVENTS.MOOD_CHANGED, { value: 0.5, word: 'Content', done: 2, planned: 4 }))
    expect(screen.getByText('Nuage est content')).toBeTruthy()
    act(() => bus.emit(EVENTS.MOOD_CHANGED, { value: 1, word: 'Rayonnant', done: 4, planned: 4 }))
    expect(screen.getByText('Nuage est rayonnant')).toBeTruthy()
  })

  it('rend la couche avant avec une scène qui projette des points du monde', () => {
    const overlay = vi.fn((stage) => {
      const p = stage.project(0, 0.6, 0)
      return <button type="button">Repas {Math.round(p.x)}</button>
    })
    render(<CompanionScene overlay={overlay} now={NOON} />)
    const stage = overlay.mock.calls[0][0]
    expect(stage.width).toBeGreaterThan(0)
    expect(stage.quality).toBe('bas')
    expect(typeof stage.onFrame(() => {})).toBe('function')
    const box = stage.pilouBox()
    expect(box.w).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: /Repas 180/ })).toBeTruthy()
  })

  it('mot de l’humeur : jamais triste, plancher « tranquille »', () => {
    expect(moodWord(0)).toBe('tranquille')
    expect(moodWord(0.19)).toBe('tranquille')
    expect(moodWord(0.5)).toBe('content')
    expect(moodWord(0.95)).toBe('rayonnant')
  })
})

describe('réglages partagés (CONTRAT.md § 6)', () => {
  it('interrupteur de la scène : allumé par défaut, éteint sur demande', () => {
    expect(companionSceneEnabled()).toBe(true)
    setCompanionSceneEnabled(false)
    expect(companionSceneEnabled()).toBe(false)
    setCompanionSceneEnabled(true)
    expect(companionSceneEnabled()).toBe(true)
  })

  it('mouvements réduits : auto, on, off, et l’événement du bus', () => {
    const seen = vi.fn()
    bus.on(EVENTS.REDUCED_MOTION_CHANGED, seen)
    expect(getReducedMotionSetting()).toBe('auto')
    setReducedMotionSetting('on')
    expect(isReducedMotion()).toBe(true)
    expect(seen).toHaveBeenLastCalledWith({ value: true }, 'reduced-motion:changed')
    setReducedMotionSetting('off')
    expect(isReducedMotion()).toBe(false)
    expect(() => setReducedMotionSetting('peut-être')).toThrow()
  })
})

describe('météo de l’île (SPEC île § 6)', () => {
  it('estime la météo de l’heure depuis la journée gardée, sans réseau', async () => {
    const { weatherNow } = await import('./scene/weatherNow')
    expect(weatherNow({ enabled: false, today: { tempMinC: 5 } })).toBeNull()
    expect(weatherNow({ enabled: true, today: null })).toBeNull()
    const s = { enabled: true, today: { tempMinC: 6, tempMaxC: 14, precipMm: 12 } }
    expect(weatherNow(s, new Date(2026, 10, 16, 6, 0)).tempC).toBe(6)
    expect(weatherNow(s, new Date(2026, 10, 16, 15, 0)).tempC).toBe(14)
    expect(weatherNow(s, new Date(2026, 10, 16, 15, 0)).precipMmH).toBe(0.5)
    const at = new Date(2026, 10, 16, 14, 0)
    const cur = { ...s, current: { tempC: 11, precipMmH: 0.4, windKmH: 20, code: 61, at: at.toISOString() } }
    expect(weatherNow(cur, new Date(2026, 10, 16, 15, 0))).toEqual({ tempC: 11, precipMmH: 0.4, windKmH: 20, code: 61 })
    // trop ancienne : on revient à l'estimation de la journée
    expect(weatherNow(cur, new Date(2026, 10, 16, 19, 0)).code).toBeNull()
  })

  it('émet weather:changed à l’ouverture quand la météo est activée', async () => {
    localStorage.setItem('healthtrack_weather', JSON.stringify({ enabled: true, today: { tempMinC: 6, tempMaxC: 14, precipMm: 0 } }))
    const seen = vi.fn()
    bus.on(EVENTS.WEATHER_CHANGED, seen)
    render(<CompanionScene />)
    await vi.waitFor(() => expect(seen).toHaveBeenCalled())
    expect(seen.mock.calls[0][0].weather.precipMmH).toBe(0)
  })
})

describe('Réglages › Mouvements de Pilou', async () => {
  const { default: MotionSetting } = await import('./MotionSetting')
  const { fireEvent } = await import('@testing-library/react')
  it('choisit Réduits et prévient le bus ; caché quand la scène est éteinte', () => {
    const seen = vi.fn()
    bus.on(EVENTS.REDUCED_MOTION_CHANGED, seen)
    render(<MotionSetting />)
    expect(screen.getByRole('radio', { name: 'Automatiques' }).checked).toBe(true)
    fireEvent.click(screen.getByRole('radio', { name: 'Réduits' }))
    expect(getReducedMotionSetting()).toBe('on')
    expect(seen).toHaveBeenLastCalledWith({ value: true }, 'reduced-motion:changed')
    cleanup()
    const { container } = render(<MotionSetting enabled={false} />)
    expect(container.innerHTML).toBe('')
  })
})

describe('cycle du jour (lot MONDE) et image fixe', () => {
  it('la nuit, l’image fixe est celle de la nuit ; le jour, celle de l’heure dorée', async () => {
    const night = render(<CompanionScene now={() => new Date(2026, 10, 16, 23, 30)} />)
    await vi.waitFor(() => expect(night.container.querySelector('img').getAttribute('src')).toMatch(/nuit/))
    expect(screen.getByText('Pilou dort')).toBeTruthy()
    cleanup()
    const day = render(<CompanionScene now={() => new Date(2026, 10, 16, 13, 0)} />)
    await vi.waitFor(() => expect(day.container.querySelector('section').style.getPropertyValue('--cs-sky-top')).not.toBe(''))
    expect(day.container.querySelector('img').getAttribute('src')).not.toMatch(/nuit/)
    expect(screen.getByText('Pilou est tranquille')).toBeTruthy()
  })
})

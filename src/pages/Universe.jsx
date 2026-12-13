import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Map as MapIcon,
  MousePointer2,
  Orbit,
  Pause,
  Play,
  Rocket,
  ScanEye,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { planets } from '../universe/config'
import { sectors } from '../data/projects'
import { SocialIcon } from '../components/ui/Icons'
import { asset } from '../lib/assets'
import * as sfx from '../universe/audio'
import { liveTelemetry, resetTelemetry } from '../universe/telemetry'
import Visor from '../universe/Visor'
import Lightbox from '../components/ui/Lightbox'
import SmartImage from '../components/ui/SmartImage'

const Scene = lazy(() => import('../universe/Scene'))

let msgId = 0
const msg = (from, text) => ({ id: ++msgId, from, text })

const sectorFilters = [{ id: 'all', label: 'All' }, ...Object.entries(sectors).map(([id, s]) => ({ id, label: s.label }))]

const preflight = [
  { label: 'GLSL Planetary Shaders', state: 'COMPILED' },
  { label: 'Orbital Kepler Mechanics', state: 'SYNCED' },
  { label: 'WebAudio Helmet Synth', state: 'ARMED' },
  { label: 'Tactical Orrery Radar', state: 'ONLINE' },
]

export default function Universe() {
  const root = useRef(null)
  const panel = useRef(null)
  const tourBar = useRef(null)
  const [entered, setEntered] = useState(false)
  const [hud, setHud] = useState(false)
  const [activeId, setActiveId] = useState(null)
  const [hoveredId, setHoveredId] = useState(null)
  const [sectorFilter, setSectorFilter] = useState('all')
  const [mapView, setMapView] = useState(false)
  const [tour, setTour] = useState(false)
  const [shotIdx, setShotIdx] = useState(0)
  const [visor, setVisor] = useState(() => localStorage.getItem('universe-visor') !== '0')
  const [warpKey, setWarpKey] = useState(0)
  const [comms, setComms] = useState([])
  const [viewer, setViewer] = useState(null)
  const [muted, setMuted] = useState(() => localStorage.getItem('universe-muted') === '1')
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 768px)').matches)
  const timers = useRef([])

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const onChange = (e) => setCompact(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    liveTelemetry.hoveredId = hoveredId
  }, [hoveredId])

  const filteredPlanets = useMemo(
    () => (sectorFilter === 'all' ? planets : planets.filter((p) => p.project.sector === sectorFilter)),
    [sectorFilter],
  )

  const active = planets.find((p) => p.id === activeId)
  const hovered = planets.find((p) => p.id === hoveredId)

  const say = useCallback((from, text, delay = 0) => {
    timers.current.push(
      setTimeout(() => {
        setComms((c) => [...c.slice(-5), msg(from, text)])
        sfx.radio()
      }, delay),
    )
  }, [])

  // Pre-launch airlock sequence
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const split = SplitText.create('.u-title', { type: 'chars', mask: 'chars' })
      gsap
        .timeline({ defaults: { ease: 'editorial' } })
        .from(split.chars, { yPercent: 115, stagger: 0.025, duration: 0.95, delay: 0.1 })
        .from('.u-in', { y: 18, autoAlpha: 0, stagger: 0.08, duration: 0.7 }, '-=0.5')
        .from('.u-check', { x: -16, autoAlpha: 0, stagger: 0.07, duration: 0.55 }, '-=0.45')
      return () => split.revert()
    },
    { scope: root },
  )

  const launch = () => {
    sfx.initAudio()
    sfx.setMuted(muted)
    sfx.play('launch', 0.35)
    sfx.startAmbient(0.3)
    sfx.exert(1.5, 6)
    gsap.to('.u-intro', {
      autoAlpha: 0,
      scale: 1.06,
      duration: 0.95,
      ease: 'power3.inOut',
      onComplete: () => gsap.set('.u-intro', { display: 'none' }),
    })
    setEntered(true)
    say('CAPCOM', 'Airlock cleared. Suit systems nominal — welcome aboard.', 800)
  }

  const onReady = useCallback(() => {
    setHud(true)
    sfx.boot()
    say('SUIT', 'Visor & Orrery radar online. Navigation linked.', 250)
    say('CAPCOM', `${planets.length} project worlds detected. Pick a planet, toggle Map [M], or start Tour [Space].`, 2800)
  }, [say])

  useGSAP(
    () => {
      if (!hud) return
      gsap.from('.u-hud', { autoAlpha: 0, y: 18, stagger: 0.08, duration: 0.8, ease: 'editorial', clearProps: 'all' })
    },
    { scope: root, dependencies: [hud] },
  )

  // Dossier slide-in + ScrambleText title when selecting a planet
  useGSAP(
    () => {
      if (activeId == null || !panel.current) return
      const p = planets.find((x) => x.id === activeId)
      gsap.fromTo(panel.current, { xPercent: 10, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.85, ease: 'editorial', delay: 0.75, overwrite: 'auto' })
      gsap.from('.pd-in', { y: 16, autoAlpha: 0, stagger: 0.045, duration: 0.7, delay: 0.9, ease: 'editorial' })
      if (prefersReducedMotion()) return
      const title = panel.current.querySelector('.pd-title')
      let n = 0
      gsap.to(title, {
        duration: 0.95,
        delay: 0.9,
        ease: 'none',
        scrambleText: { text: p.project.title, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', revealDelay: 0.2, speed: 0.55 },
        onUpdate: () => {
          if (++n % 2 === 0) sfx.key()
        },
      })
    },
    { scope: root, dependencies: [activeId] },
  )

  const select = useCallback(
    (id, fromTour = false) => {
      if (id === activeId) return
      if (!fromTour) setTour(false)
      setMapView(false)
      setShotIdx(0)
      setActiveId(id)
      if (id == null) return
      const p = planets.find((x) => x.id === id)
      setWarpKey((k) => k + 1)
      sfx.select()
      sfx.play('lock', 0.3)
      sfx.warp(2.3)
      sfx.exert(1.7, 7)
      say('NAV', `Warping to ${p.project.title} (${p.project.role}).`)
      say('SCAN', `${sectors[p.project.sector].label} sector · ${p.project.tech.join(', ')}.`, 2000)
    },
    [activeId, say],
  )

  const release = useCallback(() => {
    setTour(false)
    if (activeId == null) return
    gsap.to(panel.current, { xPercent: 10, autoAlpha: 0, duration: 0.4, ease: 'power3.in', overwrite: 'auto' })
    setActiveId(null)
    setWarpKey((k) => k + 1)
    sfx.play('link', 0.28)
    sfx.warp(2.1)
    sfx.exert(1.4, 5)
    say('NAV', 'Returning to orbital overview.')
  }, [activeId, say])

  const step = useCallback(
    (d, fromTour = false) => {
      const pool = filteredPlanets.length ? filteredPlanets : planets
      const i = pool.findIndex((p) => p.id === activeId)
      const next = i === -1 ? pool[0] : pool[(i + d + pool.length) % pool.length]
      if (next) select(next.id, fromTour)
    },
    [activeId, filteredPlanets, select],
  )

  // Auto-pilot guided tour loop with GSAP progress bar
  useEffect(() => {
    if (!tour || !hud) return
    const bar = tourBar.current
    if (bar && !prefersReducedMotion()) {
      gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 7.5, ease: 'none', repeat: -1 })
    }
    const id = setInterval(() => step(1, true), 7500)
    return () => {
      clearInterval(id)
      if (bar) gsap.killTweensOf(bar)
    }
  }, [tour, hud, step])

  const toggleVisor = useCallback(() => {
    setVisor((v) => {
      localStorage.setItem('universe-visor', v ? '0' : '1')
      return !v
    })
    sfx.blip()
  }, [])

  const toggleMap = useCallback(() => {
    setTour(false)
    if (activeId != null) setActiveId(null)
    setMapView((m) => {
      const next = !m
      say('NAV', next ? 'Switching to Top-Down Orrery Map.' : 'Restoring 3D Spacewalk Orbit.')
      return next
    })
    sfx.select()
  }, [activeId, say])

  const toggleTour = useCallback(() => {
    const next = !tour
    setTour(next)
    if (next && activeId == null) {
      const first = filteredPlanets[0] || planets[0]
      if (first) select(first.id, true)
    }
    say('PILOT', next ? 'Auto-Pilot tour engaged. Sit back and explore.' : 'Auto-Pilot disengaged — manual control.')
    sfx.blip()
  }, [tour, activeId, filteredPlanets, select, say])

  const toggleMute = useCallback(() => {
    const next = !muted
    setMuted(next)
    localStorage.setItem('universe-muted', next ? '1' : '0')
    if (!next && entered) sfx.initAudio()
    sfx.setMuted(next)
    if (!next && entered) sfx.startAmbient(0.3)
  }, [muted, entered])

  // Keyboard flight shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if (!hud) return
      if (e.key === 'Escape') release()
      else if (e.key === 'v' || e.key === 'V') toggleVisor()
      else if (e.key === 'm' || e.key === 'M') toggleMap()
      else if (e.key === 's' || e.key === 'S') toggleMute()
      else if (e.key === ' ') {
        e.preventDefault()
        toggleTour()
      } else if (activeId != null && e.key === 'ArrowRight') step(1)
      else if (activeId != null && e.key === 'ArrowLeft') step(-1)
      else if (/^[0-9]$/.test(e.key)) {
        const idx = e.key === '0' ? 9 : Number(e.key) - 1
        if (planets[idx]) select(planets[idx].id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hud, activeId, release, step, toggleVisor, toggleMap, toggleTour, toggleMute, select])

  useEffect(() => {
    if (hoveredId != null) sfx.blip()
  }, [hoveredId])

  useEffect(() => {
    resetTelemetry()
    const timerList = timers.current
    return () => {
      timerList.forEach(clearTimeout)
      sfx.disposeAudio()
      resetTelemetry()
    }
  }, [])

  const handleSectorChange = (id) => {
    setSectorFilter(id)
    sfx.blip()
    if (id !== 'all' && active && active.project.sector !== id) {
      const first = planets.find((p) => p.project.sector === id)
      if (first) select(first.id)
    }
  }

  return (
    <div ref={root} className="fixed inset-0 overflow-hidden bg-[#050507] text-zinc-100">
      <Suspense fallback={null}>
        <Scene
          entered={entered}
          activeId={activeId}
          hoveredId={hoveredId}
          sectorFilter={sectorFilter}
          mapView={mapView}
          onHover={setHoveredId}
          onSelect={(id) => select(id, false)}
          onReady={onReady}
          onUserOrbit={() => tour && setTour(false)}
          compact={compact}
        />
      </Suspense>

      {/* Dark edge frame when visor HUD is hidden */}
      <div aria-hidden className={`pointer-events-none absolute inset-0 border-[18px] border-black/45 transition-opacity duration-700 ${visor ? 'opacity-0' : ''}`} />

      {entered && (
        <Visor
          hud={hud}
          on={visor}
          activeId={activeId}
          hovered={activeId == null ? hovered?.project.title : null}
          sectorFilter={sectorFilter}
          mapView={mapView}
          warpKey={warpKey}
          comms={comms}
          compact={compact}
        />
      )}

      {/* Pre-Launch Airlock */}
      <div className="u-intro absolute inset-0 z-30 grid place-items-center bg-[#050507]/85 p-5 text-center backdrop-blur-sm">
        <div className="w-full max-w-xl rounded-3xl border border-white/12 bg-[#0b0b0f]/95 p-6 shadow-2xl sm:p-10">
          <p className="u-in inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-300">
            <Orbit size={13} /> Interactive 3D · Spacewalk
          </p>
          <h1 className="u-title mt-5 font-display text-4xl font-bold leading-[1.02] tracking-tight text-white sm:text-6xl">
            Projects Universe
          </h1>
          <p className="u-in mx-auto mt-4 max-w-md text-sm leading-relaxed text-zinc-400 sm:text-base">
            Command an orbital visor around ten project worlds — inspect live telemetry, switch to Top-Down Orrery Map, or launch Auto-Pilot Tour.
          </p>

          {/* Pre-flight diagnostic grid */}
          <ul className="mt-6 grid grid-cols-1 gap-2 text-left font-mono text-[11px] sm:grid-cols-2">
            {preflight.map((c) => (
              <li key={c.label} className="u-check flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                <span className="text-zinc-400">{c.label}</span>
                <span className="text-zinc-100">{c.state}</span>
              </li>
            ))}
          </ul>

          <div className="u-in mt-7 flex flex-wrap items-center justify-center gap-3">
            <button onClick={launch} className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-6 py-3.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-white">
              <Rocket size={17} /> Launch Spacewalk
            </button>
            <Link to="/" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm font-semibold text-zinc-200 transition-colors hover:border-white/35">
              <ArrowLeft size={16} /> Back to portfolio
            </Link>
          </div>

          <button onClick={toggleMute} className="u-in mt-5 inline-flex items-center gap-2 text-xs text-zinc-400 transition-colors hover:text-white" aria-pressed={!muted}>
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />} Audio {muted ? 'muted' : 'active'} · recommended with headphones
          </button>
        </div>
      </div>

      {/* Live Mission HUD */}
      {hud && (
        <>
          <header className="u-hud absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-3 sm:p-6">
            <div className="flex items-center gap-2">
              <Link to="/" className="flex items-center gap-2 rounded-full border border-white/15 bg-[#0b0b10]/90 px-3.5 py-2 text-xs font-medium text-zinc-100 transition-colors hover:border-white/35 sm:px-4 sm:py-2.5 sm:text-sm">
                <ArrowLeft size={15} /> <span className="hidden sm:inline">Portfolio</span>
              </Link>

              {/* Sector filters on desktop */}
              <div className="hidden items-center gap-1 rounded-full border border-white/12 bg-[#0b0b10]/90 p-1 lg:flex" role="tablist" aria-label="Filter universe sectors">
                {sectorFilters.map((f) => (
                  <button
                    key={f.id}
                    role="tab"
                    aria-selected={sectorFilter === f.id}
                    onClick={() => handleSectorChange(f.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      sectorFilter === f.id ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-1.5 sm:gap-2">
              {activeId != null && (
                <button
                  onClick={release}
                  className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0b0b10]/90 px-3.5 py-2 text-xs text-zinc-100 transition-colors hover:border-white/35 sm:px-4 sm:py-2.5 sm:text-sm"
                >
                  <X size={15} /> <span className="hidden sm:inline">Overview</span>
                </button>
              )}

              <button
                onClick={toggleTour}
                aria-pressed={tour}
                title="Auto-Pilot Tour (Space)"
                className={`relative flex items-center gap-1.5 overflow-hidden rounded-full border px-3.5 py-2 text-xs font-medium transition-colors sm:px-4 sm:py-2.5 ${
                  tour ? 'border-zinc-100 bg-zinc-100 text-zinc-950' : 'border-white/15 bg-[#0b0b10]/90 text-zinc-200 hover:border-white/35'
                }`}
              >
                {tour ? <Pause size={14} /> : <Play size={14} />}
                <span className="hidden sm:inline">{tour ? 'Touring' : 'Tour'}</span>
                {tour && <span ref={tourBar} className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-zinc-950/60" />}
              </button>

              <button
                onClick={toggleMap}
                aria-pressed={mapView}
                title="Orrery Map View (M)"
                className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors sm:px-4 sm:py-2.5 ${
                  mapView ? 'border-zinc-100 bg-zinc-100 text-zinc-950' : 'border-white/15 bg-[#0b0b10]/90 text-zinc-200 hover:border-white/35'
                }`}
              >
                {mapView ? <Compass size={14} /> : <MapIcon size={14} />}
                <span className="hidden sm:inline">{mapView ? '3D Orbit' : 'Map'}</span>
              </button>

              <button
                onClick={toggleVisor}
                aria-label={visor ? 'Hide visor HUD (V)' : 'Show visor HUD (V)'}
                aria-pressed={visor}
                title="Toggle visor (V)"
                className={`grid size-9 place-items-center rounded-full border transition-colors hover:border-white/35 sm:size-10 ${
                  visor ? 'border-white/40 bg-white/10 text-white' : 'border-white/15 bg-[#0b0b10]/90 text-zinc-400'
                }`}
              >
                <ScanEye size={17} />
              </button>

              <button
                onClick={toggleMute}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="grid size-9 place-items-center rounded-full border border-white/15 bg-[#0b0b10]/90 text-zinc-100 transition-colors hover:border-white/35 sm:size-10"
              >
                {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
              </button>
            </div>
          </header>

          {/* Bottom Planet Selector & Sector Filter (mobile) */}
          <nav aria-label="Projects" className="u-hud absolute inset-x-0 bottom-0 z-20 p-3 sm:p-6">
            {activeId == null && (
              <p className="mb-2.5 hidden items-center justify-center gap-2 text-center text-xs text-zinc-400 sm:flex">
                <MousePointer2 size={13} /> Drag to orbit · Scroll to zoom · Tap a world
              </p>
            )}
            <div className="mx-auto flex max-w-5xl flex-col gap-2">
              <div className="flex justify-center gap-1 overflow-x-auto pb-1 [scrollbar-width:none] lg:hidden">
                {sectorFilters.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => handleSectorChange(f.id)}
                    className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium ${
                      sectorFilter === f.id ? 'border-zinc-100 bg-zinc-100 text-zinc-950' : 'border-white/12 bg-[#0b0b10]/90 text-zinc-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap sm:justify-center sm:overflow-visible" data-lenis-prevent>
                {filteredPlanets.map((p) => (
                  <li key={p.id} className="shrink-0">
                    <button
                      onClick={() => select(p.id, false)}
                      onPointerEnter={() => setHoveredId(p.id)}
                      onPointerLeave={() => setHoveredId(null)}
                      aria-pressed={activeId === p.id}
                      className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs transition-all duration-300 ${
                        activeId === p.id ? 'border-zinc-100 bg-zinc-100 font-semibold text-zinc-950' : 'border-white/12 bg-[#0b0b10]/90 text-zinc-300 hover:border-white/35 hover:text-white'
                      }`}
                    >
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: activeId === p.id ? '#09090b' : p.color }}
                      />
                      {p.project.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </>
      )}

      {/* Planet Dossier Panel */}
      {active && (
        <aside
          ref={panel}
          aria-live="polite"
          data-lenis-prevent
          className="invisible absolute inset-x-3 bottom-[5.25rem] z-20 max-h-[48svh] overflow-y-auto rounded-3xl border border-white/18 bg-[#0a0a0e]/95 p-5 shadow-2xl sm:inset-x-auto sm:bottom-auto sm:right-6 sm:top-24 sm:max-h-[calc(100svh-14.5rem)] sm:w-[27rem] sm:p-6"
        >
          <div className="pd-in flex items-center justify-between gap-2">
            <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-zinc-200">
              {sectors[active.project.sector].label}
            </span>
            <div className="flex gap-1.5">
              <button onClick={() => step(-1)} aria-label="Previous planet" className="grid size-9 place-items-center rounded-full border border-white/12 bg-white/[0.04] text-zinc-200 hover:border-white/35">
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => step(1)} aria-label="Next planet" className="grid size-9 place-items-center rounded-full border border-white/12 bg-white/[0.04] text-zinc-200 hover:border-white/35">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <p className="pd-in mt-4 font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-400">
            Target acquired · World {String(active.index + 1).padStart(2, '0')} · {(active.orbit * 0.042).toFixed(2)} AU
          </p>
          <h2 className="pd-in pd-title mt-1 font-display text-2xl font-bold leading-tight text-white sm:text-3xl">{active.project.title}</h2>
          <p className="pd-in mt-1 text-sm text-zinc-400">{active.project.tagline}</p>

          <button
            onClick={(e) => setViewer({ origin: e.currentTarget.getBoundingClientRect() })}
            aria-label="Open full-size preview"
            className="pd-in group relative mt-4 block aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#050507]"
          >
            <SmartImage
              key={`${active.id}-${shotIdx}`}
              src={asset(active.project.images[shotIdx])}
              alt={`${active.project.title} preview`}
              title={active.project.title}
              subtitle={sectors[active.project.sector].label}
              tags={active.project.tech}
              className="size-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
            />
            <span className="absolute bottom-2.5 right-2.5 rounded-full border border-white/15 bg-black/80 px-2.5 py-1 font-mono text-[10px] tracking-widest text-white">
              EXPAND
            </span>
          </button>

          {/* Screenshot thumbnails inside 3D dossier */}
          <div className="pd-in mt-2.5 grid grid-cols-4 gap-1.5">
            {active.project.images.map((img, i) => (
              <button
                key={img}
                onClick={() => {
                  setShotIdx(i)
                  sfx.blip()
                }}
                aria-label={`Screenshot ${i + 1}`}
                aria-pressed={shotIdx === i}
                className={`aspect-[16/10] overflow-hidden rounded-lg border bg-[#050507] transition-all ${
                  shotIdx === i ? 'border-zinc-100 opacity-100' : 'border-white/12 opacity-50 hover:opacity-90'
                }`}
              >
                <SmartImage src={asset(img)} alt="" title={`0${i + 1}`} subtitle="Shot" className="size-full object-cover object-top" />
              </button>
            ))}
          </div>

          <p className="pd-in mt-4 text-sm leading-relaxed text-zinc-300">{active.project.description}</p>

          <div className="pd-in mt-4 grid grid-cols-3 gap-2 font-mono text-[10px]">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
              <span className="block text-zinc-500">ROLE</span>
              <span className="mt-0.5 block truncate text-zinc-100">{active.project.role}</span>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
              <span className="block text-zinc-500">MOONS</span>
              <span className="mt-0.5 block text-zinc-100">0{active.moons}</span>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
              <span className="block text-zinc-500">STACK</span>
              <span className="mt-0.5 block text-zinc-100">0{active.project.tech.length} TECH</span>
            </div>
          </div>

          <ul className="pd-in mt-4 flex flex-wrap gap-1.5">
            {active.project.tech.map((t) => (
              <li key={t} className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-300">
                {t}
              </li>
            ))}
          </ul>

          <div className="pd-in mt-4 grid gap-2 text-xs">
            <p className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <b className="mb-1 block uppercase tracking-widest text-zinc-400">Challenge</b>
              <span className="text-zinc-300">{active.project.challenges}</span>
            </p>
            <p className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <b className="mb-1 block uppercase tracking-widest text-zinc-100">Solution</b>
              <span className="text-zinc-300">{active.project.solutions}</span>
            </p>
          </div>

          <div className="pd-in mt-5 flex flex-wrap gap-2">
            {active.project.live && (
              <a
                href={active.project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-white"
              >
                Live demo <ArrowUpRight size={16} />
              </a>
            )}
            {active.project.github && (
              <a
                href={active.project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-zinc-100 transition-colors hover:border-white/35"
              >
                <SocialIcon id="github" /> Source
              </a>
            )}
          </div>
        </aside>
      )}

      {viewer && active && (
        <Lightbox images={active.project.images.map(asset)} index={shotIdx} title={active.project.title} origin={viewer.origin} onClose={() => setViewer(null)} />
      )}
    </div>
  )
}

import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Map as MapIcon,
  Pause,
  Play,
  Radar,
  Rocket,
  ScanEye,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { MOODS, beacons } from '../universe/config'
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
  { label: 'Constellation Spline', state: 'SYNCED' },
  { label: 'Quantum Warp Gate', state: 'CHARGED' },
  { label: 'Nebula Shaders', state: 'COMPILED' },
  { label: 'WebAudio Synth', state: 'ARMED' },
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
  const [moodKey, setMoodKey] = useState('cosmos')
  const [pulseKey, setPulseKey] = useState(0)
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

  const filteredBeacons = useMemo(
    () => (sectorFilter === 'all' ? beacons : beacons.filter((b) => b.project.sector === sectorFilter)),
    [sectorFilter],
  )

  const active = beacons.find((b) => b.id === activeId)
  const hovered = beacons.find((b) => b.id === hoveredId)

  const say = useCallback((from, text, delay = 0) => {
    timers.current.push(
      setTimeout(() => {
        setComms((c) => [...c.slice(-5), msg(from, text)])
        sfx.radio()
      }, delay),
    )
  }, [])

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
    say('NEXUS', 'Quantum gate opened. Navigating interstellar constellation.', 750)
  }

  const onReady = useCallback(() => {
    setHud(true)
    sfx.boot()
    say('DECK', 'Constellation beacons synced. Click any crystal node or trigger a Scan Pulse [F].', 300)
  }, [say])

  useGSAP(
    () => {
      if (!hud) return
      gsap.from('.u-hud', { autoAlpha: 0, y: 18, stagger: 0.08, duration: 0.8, ease: 'editorial', clearProps: 'all' })
    },
    { scope: root, dependencies: [hud] },
  )

  useGSAP(
    () => {
      if (activeId == null || !panel.current) return
      const b = beacons.find((x) => x.id === activeId)
      gsap.fromTo(panel.current, { xPercent: 10, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.85, ease: 'editorial', delay: 0.65, overwrite: 'auto' })
      gsap.from('.pd-in', { y: 16, autoAlpha: 0, stagger: 0.045, duration: 0.7, delay: 0.8, ease: 'editorial' })
      if (prefersReducedMotion()) return
      const title = panel.current.querySelector('.pd-title')
      let n = 0
      gsap.to(title, {
        duration: 0.9,
        delay: 0.8,
        ease: 'none',
        scrambleText: { text: b.project.title, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', revealDelay: 0.2, speed: 0.55 },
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
      const b = beacons.find((x) => x.id === id)
      setWarpKey((k) => k + 1)
      sfx.select()
      sfx.play('lock', 0.3)
      sfx.warp(2.1)
      sfx.exert(1.7, 7)
      say('NAV', `Hyper-jump locked onto ${b.project.title} (${sectors[b.project.sector].label}).`)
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
    sfx.warp(1.9)
    say('NAV', 'Returning to constellation vista.')
  }, [activeId, say])

  const step = useCallback(
    (d, fromTour = false) => {
      const pool = filteredBeacons.length ? filteredBeacons : beacons
      const i = pool.findIndex((b) => b.id === activeId)
      const next = i === -1 ? pool[0] : pool[(i + d + pool.length) % pool.length]
      if (next) select(next.id, fromTour)
    },
    [activeId, filteredBeacons, select],
  )

  const emitPulse = useCallback(() => {
    setPulseKey((k) => k + 1)
    sfx.sonar()
    say('SCAN', 'Quantum shockwave emitted across all 10 beacons.')
  }, [say])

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
      say('NAV', next ? 'Elevated Star-Map view engaged.' : 'Returning to 3D Constellation Flight.')
      return next
    })
    sfx.select()
  }, [activeId, say])

  const toggleTour = useCallback(() => {
    const next = !tour
    setTour(next)
    if (next && activeId == null) {
      const first = filteredBeacons[0] || beacons[0]
      if (first) select(first.id, true)
    }
    say('PILOT', next ? 'Constellation cruise engaged.' : 'Manual flight restored.')
    sfx.blip()
  }, [tour, activeId, filteredBeacons, select, say])

  const toggleMute = useCallback(() => {
    const next = !muted
    setMuted(next)
    localStorage.setItem('universe-muted', next ? '1' : '0')
    if (!next && entered) sfx.initAudio()
    sfx.setMuted(next)
    if (!next && entered) sfx.startAmbient(0.3)
  }, [muted, entered])

  useEffect(() => {
    const onKey = (e) => {
      if (!hud) return
      if (e.key === 'Escape') release()
      else if (e.key === 'v' || e.key === 'V') toggleVisor()
      else if (e.key === 'm' || e.key === 'M') toggleMap()
      else if (e.key === 'f' || e.key === 'F') emitPulse()
      else if (e.key === 's' || e.key === 'S') toggleMute()
      else if (e.key === ' ') {
        e.preventDefault()
        toggleTour()
      } else if (activeId != null && e.key === 'ArrowRight') step(1)
      else if (activeId != null && e.key === 'ArrowLeft') step(-1)
      else if (/^[0-9]$/.test(e.key)) {
        const idx = e.key === '0' ? 9 : Number(e.key) - 1
        if (beacons[idx]) select(beacons[idx].id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hud, activeId, release, step, toggleVisor, toggleMap, emitPulse, toggleTour, toggleMute, select])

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
      const first = beacons.find((b) => b.project.sector === id)
      if (first) select(first.id)
    }
  }

  return (
    <div ref={root} className="fixed inset-0 overflow-hidden bg-[#040714] text-white">
      <Suspense fallback={null}>
        <Scene
          entered={entered}
          activeId={activeId}
          hoveredId={hoveredId}
          sectorFilter={sectorFilter}
          mapView={mapView}
          moodKey={moodKey}
          pulseKey={pulseKey}
          onHover={setHoveredId}
          onSelect={(id) => select(id, false)}
          onReady={onReady}
          onUserOrbit={() => tour && setTour(false)}
          compact={compact}
        />
      </Suspense>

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

      {/* Pre-Launch Quantum Airlock */}
      <div className="u-intro absolute inset-0 z-30 grid place-items-center bg-[#040714]/85 p-5 text-center backdrop-blur-sm">
        <div className="w-full max-w-xl rounded-3xl border border-blue-400/25 bg-[#090e22]/95 p-6 shadow-2xl sm:p-10">
          <p className="u-in inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-300">
            <Sparkles size={13} /> Interstellar Constellation · 3D
          </p>
          <h1 className="u-title mt-5 font-display text-4xl font-bold leading-[1.02] tracking-tight text-white sm:text-6xl">
            Projects Constellation
          </h1>
          <p className="u-in mx-auto mt-4 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
            Explore ten spatial crystal beacons connected across a 3D cosmic neural spline — emit scan waves, switch nebula moods, and warp to any build.
          </p>

          <ul className="mt-6 grid grid-cols-1 gap-2 text-left font-mono text-[11px] sm:grid-cols-2">
            {preflight.map((c) => (
              <li key={c.label} className="u-check flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
                <span className="text-slate-400">{c.label}</span>
                <span className="text-emerald-400">{c.state}</span>
              </li>
            ))}
          </ul>

          <div className="u-in mt-7 flex flex-wrap items-center justify-center gap-3">
            <button onClick={launch} className="inline-flex items-center gap-2 rounded-full bg-[#4f8cff] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#6aa0ff]">
              <Rocket size={17} /> Enter Constellation
            </button>
            <Link to="/" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/35">
              <ArrowLeft size={16} /> Back to portfolio
            </Link>
          </div>

          <button onClick={toggleMute} className="u-in mt-5 inline-flex items-center gap-2 text-xs text-slate-400 transition-colors hover:text-white" aria-pressed={!muted}>
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />} Audio {muted ? 'muted' : 'active'} · recommended with headphones
          </button>
        </div>
      </div>

      {/* Mission Command Header */}
      {hud && (
        <>
          <header className="u-hud absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 p-3 sm:p-5">
            <div className="flex items-center gap-2">
              <Link to="/" className="flex items-center gap-2 rounded-full border border-white/15 bg-[#070a18]/85 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-md transition-colors hover:border-cyan-400/50 sm:px-4 sm:py-2.5 sm:text-sm">
                <ArrowLeft size={15} /> <span className="hidden sm:inline">Portfolio</span>
              </Link>

              <div className="hidden items-center gap-1 rounded-full border border-white/15 bg-[#070a18]/85 p-1 backdrop-blur-md lg:flex" role="tablist" aria-label="Filter constellation sectors">
                {sectorFilters.map((f) => (
                  <button
                    key={f.id}
                    role="tab"
                    aria-selected={sectorFilter === f.id}
                    onClick={() => handleSectorChange(f.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      sectorFilter === f.id ? 'bg-[#4f8cff] text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Nebula Mood Switcher */}
            <div className="hidden items-center gap-1 rounded-full border border-white/15 bg-[#070a18]/85 p-1 backdrop-blur-md xl:flex" role="group" aria-label="Cosmos mood">
              {Object.entries(MOODS).map(([k, m]) => (
                <button
                  key={k}
                  onClick={() => {
                    setMoodKey(k)
                    sfx.blip()
                    say('ENV', `Nebula atmosphere tuned to ${m.label}.`)
                  }}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors ${
                    moodKey === k ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="size-2 rounded-full" style={{ backgroundColor: m.b }} />
                  {m.label}
                </button>
              ))}
            </div>

            {/* Flight Actions */}
            <div className="flex flex-wrap justify-end gap-1.5 sm:gap-2">
              {activeId != null && (
                <button
                  onClick={release}
                  className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#070a18]/85 px-3.5 py-2 text-xs text-white backdrop-blur-md transition-colors hover:border-white/40 sm:px-4 sm:py-2.5 sm:text-sm"
                >
                  <X size={15} /> <span className="hidden sm:inline">Overview</span>
                </button>
              )}

              <button
                onClick={emitPulse}
                title="Emit Quantum Scan Pulse (F)"
                className="flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-400/12 px-3.5 py-2 text-xs font-medium text-cyan-200 backdrop-blur-md transition-colors hover:bg-cyan-400/25 sm:px-4 sm:py-2.5"
              >
                <Radar size={14} /> <span className="hidden sm:inline">Scan Pulse</span>
              </button>

              <button
                onClick={toggleTour}
                aria-pressed={tour}
                title="Constellation Cruise (Space)"
                className={`relative flex items-center gap-1.5 overflow-hidden rounded-full border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition-colors sm:px-4 sm:py-2.5 ${
                  tour ? 'border-emerald-400 bg-emerald-500 text-white' : 'border-white/15 bg-[#070a18]/85 text-slate-200 hover:border-white/40'
                }`}
              >
                {tour ? <Pause size={14} /> : <Play size={14} />}
                <span className="hidden sm:inline">{tour ? 'Cruising' : 'Tour'}</span>
                {tour && <span ref={tourBar} className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-white/80" />}
              </button>

              <button
                onClick={toggleMap}
                aria-pressed={mapView}
                title="Star-Map View (M)"
                className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition-colors sm:px-4 sm:py-2.5 ${
                  mapView ? 'border-[#4f8cff] bg-[#4f8cff] text-white' : 'border-white/15 bg-[#070a18]/85 text-slate-200 hover:border-white/40'
                }`}
              >
                {mapView ? <Compass size={14} /> : <MapIcon size={14} />}
                <span className="hidden sm:inline">{mapView ? 'Flight' : 'Star Map'}</span>
              </button>

              <button
                onClick={toggleVisor}
                aria-label={visor ? 'Hide telemetry HUD (V)' : 'Show telemetry HUD (V)'}
                aria-pressed={visor}
                title="Toggle HUD (V)"
                className={`grid size-9 place-items-center rounded-full border backdrop-blur-md transition-colors hover:border-white/40 sm:size-10 ${
                  visor ? 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200' : 'border-white/15 bg-[#070a18]/85 text-slate-400'
                }`}
              >
                <ScanEye size={17} />
              </button>

              <button
                onClick={toggleMute}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="grid size-9 place-items-center rounded-full border border-white/15 bg-[#070a18]/85 text-white backdrop-blur-md transition-colors hover:border-white/40 sm:size-10"
              >
                {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
              </button>
            </div>
          </header>

          {/* Left Desktop Constellation Index Rail */}
          <nav aria-label="Constellation beacons" className="u-hud pointer-events-auto absolute left-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-1.5 lg:flex">
            {filteredBeacons.map((b) => {
              const isSelected = activeId === b.id
              return (
                <button
                  key={b.id}
                  onClick={() => select(b.id, false)}
                  onPointerEnter={() => setHoveredId(b.id)}
                  onPointerLeave={() => setHoveredId(null)}
                  className={`group flex items-center gap-2.5 rounded-full border px-3 py-1.5 text-left text-xs backdrop-blur-md transition-all duration-300 ${
                    isSelected ? 'border-white/60 bg-white/15 text-white' : 'border-white/10 bg-[#070a18]/75 text-slate-400 hover:border-white/30 hover:text-white'
                  }`}
                >
                  <span className="font-mono text-[10px] text-slate-500">{String(b.index + 1).padStart(2, '0')}</span>
                  <span className="size-2 rounded-full transition-transform group-hover:scale-125" style={{ backgroundColor: b.color }} />
                  <span className="max-w-[9.5rem] truncate font-medium">{b.project.title}</span>
                </button>
              )
            })}
          </nav>

          {/* Mobile & Tablet Bottom Beacon Strip */}
          <nav aria-label="Beacons" className="u-hud absolute inset-x-0 bottom-0 z-20 p-3 lg:hidden">
            <div className="mb-2 flex justify-center gap-1 overflow-x-auto pb-1 [scrollbar-width:none]">
              {sectorFilters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => handleSectorChange(f.id)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium ${
                    sectorFilter === f.id ? 'border-[#4f8cff] bg-[#4f8cff] text-white' : 'border-white/15 bg-[#070a18]/85 text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" data-lenis-prevent>
              {filteredBeacons.map((b) => (
                <li key={b.id} className="shrink-0">
                  <button
                    onClick={() => select(b.id, false)}
                    aria-pressed={activeId === b.id}
                    className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs backdrop-blur-md transition-colors ${
                      activeId === b.id ? 'border-white/60 bg-white/15 font-semibold text-white' : 'border-white/12 bg-[#070a18]/85 text-slate-300'
                    }`}
                  >
                    <span className="size-2 rounded-full" style={{ backgroundColor: b.color }} />
                    {b.project.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}

      {/* Hologram Project Dossier */}
      {active && (
        <aside
          ref={panel}
          aria-live="polite"
          data-lenis-prevent
          className="invisible absolute inset-x-3 bottom-[5.4rem] z-20 max-h-[50svh] overflow-y-auto rounded-3xl border border-white/18 bg-[#070a18]/92 p-5 shadow-2xl backdrop-blur-xl sm:inset-x-auto sm:bottom-auto sm:right-6 sm:top-20 sm:max-h-[calc(100svh-8rem)] sm:w-[27rem] sm:p-6"
        >
          <div className="pd-in flex items-center justify-between gap-2">
            <span
              className="rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-widest"
              style={{ color: active.color, borderColor: `${active.color}66`, backgroundColor: `${active.color}18` }}
            >
              {sectors[active.project.sector].label}
            </span>
            <div className="flex gap-1.5">
              <button onClick={() => step(-1)} aria-label="Previous beacon" className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/[0.05] text-white hover:border-white/40">
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => step(1)} aria-label="Next beacon" className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/[0.05] text-white hover:border-white/40">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <p className="pd-in mt-4 font-mono text-[10px] uppercase tracking-[0.28em] text-cyan-300/80">
            Beacon {String(active.index + 1).padStart(2, '0')} · X {active.pos[0].toFixed(0)} · Y {active.pos[1].toFixed(0)} · Z {active.pos[2].toFixed(0)}
          </p>
          <h2 className="pd-in pd-title mt-1 font-display text-2xl font-bold leading-tight text-white sm:text-3xl">{active.project.title}</h2>
          <p className="pd-in mt-1 text-sm font-medium" style={{ color: active.color }}>
            {active.project.tagline}
          </p>

          <button
            onClick={(e) => setViewer({ origin: e.currentTarget.getBoundingClientRect() })}
            aria-label="Open full-size preview"
            className="pd-in group relative mt-4 block aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#040714]"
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
            <span className="absolute bottom-2.5 right-2.5 rounded-full border border-white/20 bg-black/80 px-2.5 py-1 font-mono text-[10px] tracking-widest text-white">
              EXPAND
            </span>
          </button>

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
                className={`aspect-[16/10] overflow-hidden rounded-lg border bg-[#040714] transition-all ${
                  shotIdx === i ? 'border-cyan-300 opacity-100' : 'border-white/12 opacity-50 hover:opacity-90'
                }`}
              >
                <SmartImage src={asset(img)} alt="" title={`0${i + 1}`} subtitle="Shot" className="size-full object-cover object-top" />
              </button>
            ))}
          </div>

          <p className="pd-in mt-4 text-sm leading-relaxed text-slate-300">{active.project.description}</p>

          <ul className="pd-in mt-4 flex flex-wrap gap-1.5">
            {active.project.tech.map((t) => (
              <li key={t} className="rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-1 text-[11px] text-slate-200">
                {t}
              </li>
            ))}
          </ul>

          <div className="pd-in mt-4 grid gap-2 text-xs">
            <p className="rounded-xl border border-rose-400/25 bg-rose-500/8 p-3">
              <b className="mb-1 block uppercase tracking-widest text-rose-300">Challenge</b>
              <span className="text-slate-300">{active.project.challenges}</span>
            </p>
            <p className="rounded-xl border border-emerald-400/25 bg-emerald-500/8 p-3">
              <b className="mb-1 block uppercase tracking-widest text-emerald-300">Solution</b>
              <span className="text-slate-300">{active.project.solutions}</span>
            </p>
          </div>

          <div className="pd-in mt-5 flex flex-wrap gap-2">
            {active.project.live && (
              <a
                href={active.project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#4f8cff] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6aa0ff]"
              >
                Live demo <ArrowUpRight size={16} />
              </a>
            )}
            {active.project.github && (
              <a
                href={active.project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-white/40"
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

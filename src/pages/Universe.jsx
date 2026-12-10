import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, MousePointer2, Rocket, Volume2, VolumeX, X, Orbit, ScanEye } from 'lucide-react'
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { planets } from '../universe/config'
import { sectors } from '../data/projects'
import { SocialIcon } from '../components/ui/Icons'
import { asset } from '../lib/assets'
import * as sfx from '../universe/audio'
import Visor from '../universe/Visor'
import Lightbox from '../components/ui/Lightbox'

const Scene = lazy(() => import('../universe/Scene'))

let msgId = 0
const msg = (from, text) => ({ id: ++msgId, from, text })

export default function Universe() {
  const root = useRef(null)
  const panel = useRef(null)
  const telemetry = useRef({ heading: 0, dist: 0, speed: 0, pitch: 0, travel: false })
  const [entered, setEntered] = useState(false)
  const [hud, setHud] = useState(false)
  const [activeId, setActiveId] = useState(null)
  const [hoveredId, setHoveredId] = useState(null)
  const [visor, setVisor] = useState(() => localStorage.getItem('universe-visor') !== '0')
  const [warpKey, setWarpKey] = useState(0)
  const [comms, setComms] = useState([])
  const [viewer, setViewer] = useState(null)
  const [muted, setMuted] = useState(() => localStorage.getItem('universe-muted') === '1')
  const compact = useMemo(() => window.matchMedia('(max-width: 768px)').matches, [])
  const timers = useRef([])

  const active = planets.find((p) => p.id === activeId)
  const hovered = planets.find((p) => p.id === hoveredId)
  const say = useCallback((from, text, delay = 0) => {
    timers.current.push(setTimeout(() => { setComms((c) => [...c.slice(-5), msg(from, text)]); sfx.radio() }, delay))
  }, [])

  // intro screen text
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const split = SplitText.create('.u-title', { type: 'chars', mask: 'chars' })
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from(split.chars, { yPercent: 115, stagger: 0.03, duration: 1.1, delay: 0.2 })
      .from('.u-in', { y: 24, autoAlpha: 0, stagger: 0.1, duration: 0.8 }, '-=0.6')
    return () => split.revert()
  }, { scope: root })

  const launch = () => {
    sfx.initAudio()
    sfx.setMuted(muted)
    sfx.play('launch', 0.35)
    sfx.startAmbient(0.3)
    sfx.exert(1.5, 6)
    gsap.to('.u-intro', { autoAlpha: 0, scale: 1.08, duration: 1.1, ease: 'power3.inOut', onComplete: () => gsap.set('.u-intro', { display: 'none' }) })
    setEntered(true)
    say('CAPCOM', 'Launch confirmed. Suit systems nominal — enjoy the ride, commander.', 900)
  }

  // HUD entrance after the camera fly-in
  const onReady = useCallback(() => {
    setHud(true)
    sfx.boot()
    say('SUIT', 'Visor online. O₂, comms and navigation linked.', 300)
    say('CAPCOM', `${planets.length} worlds detected. Pick a planet to plot a course.`, 3400)
  }, [say])

  useGSAP(() => {
    if (!hud) return
    gsap.from('.u-hud', { autoAlpha: 0, y: 24, stagger: 0.1, duration: 0.9, ease: 'power3.out', clearProps: 'all' })
  }, { scope: root, dependencies: [hud] })

  // detail panel transition on planet change: slide in, then scramble-type the title
  useGSAP(() => {
    if (activeId == null || !panel.current) return
    const p = planets.find((x) => x.id === activeId)
    gsap.fromTo(panel.current, { xPercent: 12, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 1, ease: 'expo.out', delay: 0.9, overwrite: 'auto' })
    gsap.from('.pd-in', { y: 22, autoAlpha: 0, stagger: 0.06, duration: 0.8, delay: 1.1, ease: 'power3.out' })
    if (prefersReducedMotion()) return
    const title = panel.current.querySelector('.pd-title')
    let n = 0
    gsap.to(title, {
      duration: 1.1, delay: 1.1, ease: 'none',
      scrambleText: { text: p.project.title, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', revealDelay: 0.3, speed: 0.5 },
      onUpdate: () => { if (++n % 2 === 0) sfx.key() },
    })
  }, { scope: root, dependencies: [activeId] })

  const select = useCallback((id) => {
    if (id === activeId) return
    setActiveId(id)
    if (id == null) return
    const p = planets.find((x) => x.id === id)
    setWarpKey((k) => k + 1)
    sfx.select(); sfx.play('lock', 0.3); sfx.warp(2.4); sfx.exert(1.7, 7)
    say('NAV', `Course plotted to ${p.project.title}. Engaging thrusters.`)
    say('SCAN', `${sectors[p.project.sector].label} world · ${p.project.tech.length} technologies detected.`, 2600)
  }, [activeId, say])

  const release = useCallback(() => {
    if (activeId == null) return
    gsap.to(panel.current, { xPercent: 12, autoAlpha: 0, duration: 0.5, ease: 'power3.in', overwrite: 'auto' })
    setActiveId(null)
    setWarpKey((k) => k + 1)
    sfx.play('link', 0.28); sfx.warp(2.2); sfx.exert(1.4, 5)
    say('NAV', 'Returning to orbital overview.')
  }, [activeId, say])

  const step = useCallback((d) => {
    const i = planets.findIndex((p) => p.id === activeId)
    select(planets[(i + d + planets.length) % planets.length].id)
  }, [activeId, select])

  const toggleVisor = useCallback(() => {
    setVisor((v) => { localStorage.setItem('universe-visor', v ? '0' : '1'); return !v })
    sfx.blip()
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (!hud) return
      if (e.key === 'Escape') release()
      if (e.key === 'v' || e.key === 'V') toggleVisor()
      if (activeId != null && e.key === 'ArrowRight') step(1)
      if (activeId != null && e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hud, activeId, release, step, toggleVisor])

  // hover blip on planets
  useEffect(() => { if (hoveredId != null) sfx.blip() }, [hoveredId])

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    localStorage.setItem('universe-muted', next ? '1' : '0')
    if (!next && entered) sfx.initAudio()
    sfx.setMuted(next)
    if (!next && entered) sfx.startAmbient(0.3)
  }

  useEffect(() => () => { timers.current.forEach(clearTimeout); sfx.disposeAudio() }, [])

  return (
    <div ref={root} className="fixed inset-0 overflow-hidden bg-[#010616] text-white">
      <Suspense fallback={null}>
        <Scene entered={entered} activeId={activeId} hoveredId={hoveredId} onHover={setHoveredId} onSelect={select} onReady={onReady} compact={compact} telemetryRef={telemetry} />
      </Suspense>

      {/* plain vignette when the visor is off */}
      <div aria-hidden className={`pointer-events-none absolute inset-0 transition-opacity duration-700 [background:radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,.65))] ${visor ? 'opacity-0' : ''}`} />

      {entered && <Visor telemetry={telemetry} hud={hud} on={visor} activeId={activeId} hovered={activeId == null ? hovered?.project.title : null} warpKey={warpKey} comms={comms} compact={compact} />}

      {/* intro */}
      <div className="u-intro absolute inset-0 z-30 grid place-items-center bg-[#010616]/70 p-6 text-center backdrop-blur-sm">
        <div className="max-w-2xl">
          <p className="u-in eyebrow !border-white/15 !bg-white/5"><Orbit size={14} /> Interactive 3D · Spacewalk</p>
          <h1 className="u-title mt-6 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">Projects Universe</h1>
          <p className="u-in mx-auto mt-6 max-w-lg text-white/65">Suit up. You&apos;ll see the universe through an astronaut&apos;s visor — ten worlds orbit a glowing core, each one a project I built. Drag to look around, scroll to zoom and pick a planet to fly there.</p>
          <div className="u-in mt-9 flex flex-wrap items-center justify-center gap-3">
            <button onClick={launch} className="btn btn-primary"><Rocket size={18} /> Launch</button>
            <Link to="/" className="btn border border-white/15 bg-white/5 text-white hover:border-white/40"><ArrowLeft size={16} /> Back to portfolio</Link>
          </div>
          <button onClick={toggleMute} className="u-in mt-6 inline-flex items-center gap-2 text-sm text-white/55 transition-colors hover:text-white" aria-pressed={!muted}>
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />} Sound {muted ? 'off' : 'on'} <span className="text-white/35">· best with headphones</span>
          </button>
        </div>
      </div>

      {/* HUD controls */}
      {hud && (
        <>
          <header className="u-hud absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-4 sm:p-6">
            <Link to="/" className="flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-4 py-2.5 text-sm font-medium backdrop-blur transition-colors hover:border-white/40">
              <ArrowLeft size={16} /> <span className="hidden sm:inline">Portfolio</span>
            </Link>
            <div className="hidden text-center sm:block">
              <p className="font-display text-lg font-semibold tracking-wide">Projects Universe</p>
              <p className="text-[11px] uppercase tracking-[0.3em] text-white/45">{activeId == null ? 'Free flight' : 'Locked on target'}</p>
            </div>
            <div className="flex gap-2">
              {activeId != null && (
                <button onClick={release} className="flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-4 py-2.5 text-sm backdrop-blur transition-colors hover:border-white/40"><X size={16} /> <span className="hidden sm:inline">Overview</span></button>
              )}
              <button onClick={toggleVisor} aria-label={visor ? 'Hide visor HUD (V)' : 'Show visor HUD (V)'} aria-pressed={visor} title="Toggle visor (V)"
                className={`grid size-11 place-items-center rounded-full border backdrop-blur transition-colors hover:border-white/40 ${visor ? 'border-cyan-300/50 bg-cyan-400/10 text-cyan-100' : 'border-white/15 bg-black/40'}`}>
                <ScanEye size={18} />
              </button>
              <button onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'} className="grid size-11 place-items-center rounded-full border border-white/15 bg-black/40 backdrop-blur transition-colors hover:border-white/40">
                {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
            </div>
          </header>

          <nav aria-label="Projects" className="u-hud absolute inset-x-0 bottom-0 z-20 p-3 sm:p-6">
            {activeId == null && <p className="mb-3 flex items-center justify-center gap-2 text-center text-xs text-white/45"><MousePointer2 size={13} /> Drag to look · Scroll / pinch to zoom · Tap a planet<span className="hidden lg:inline"> · <kbd className="font-mono">V</kbd> visor</span></p>}
            <ul className="mx-auto flex max-w-4xl gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap sm:justify-center sm:overflow-visible" data-lenis-prevent>
              {planets.map((p) => (
                <li key={p.id} className="shrink-0">
                  <button onClick={() => select(p.id)} onPointerEnter={() => setHoveredId(p.id)} onPointerLeave={() => setHoveredId(null)} aria-pressed={activeId === p.id}
                    className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs backdrop-blur transition-all duration-300 ${activeId === p.id ? 'border-white/60 bg-white/15' : 'border-white/10 bg-black/40 hover:border-white/35'}`}>
                    <span className="size-2 rounded-full" style={{ background: p.color, boxShadow: `0 0 8px ${p.color}` }} />{p.project.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}

      {/* planet details */}
      {active && (
        <aside ref={panel} aria-live="polite" data-lenis-prevent
          className="invisible absolute inset-x-3 bottom-[4.5rem] z-20 max-h-[46svh] overflow-y-auto rounded-3xl border border-cyan-200/15 bg-[#04102a]/85 p-5 shadow-2xl backdrop-blur-xl sm:inset-x-auto sm:bottom-auto sm:right-6 sm:top-24 sm:max-h-[calc(100svh-15rem)] sm:w-[26rem] sm:p-6">
          <div className="pd-in flex items-center justify-between gap-2">
            <span className="rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-widest" style={{ color: active.color, borderColor: `${active.color}66` }}>{sectors[active.project.sector].label}</span>
            <div className="flex gap-1.5">
              <button onClick={() => step(-1)} aria-label="Previous planet" className="grid size-9 place-items-center rounded-full border border-white/12 hover:border-white/40"><ChevronLeft size={16} /></button>
              <button onClick={() => step(1)} aria-label="Next planet" className="grid size-9 place-items-center rounded-full border border-white/12 hover:border-white/40"><ChevronRight size={16} /></button>
            </div>
          </div>
          <p className="pd-in mt-4 font-mono text-[10px] uppercase tracking-[0.3em] text-cyan-200/60">Target acquired · World {String(active.index + 1).padStart(2, '0')}</p>
          <h2 className="pd-in pd-title mt-1 font-display text-3xl font-bold leading-tight">{active.project.title}</h2>
          <p className="pd-in mt-1 text-sm" style={{ color: active.color }}>{active.project.tagline}</p>
          <button onClick={(e) => setViewer({ origin: e.currentTarget.getBoundingClientRect() })} aria-label="Open full-size preview" className="pd-in group relative mt-4 block w-full overflow-hidden rounded-2xl border border-white/10">
            <img key={active.id} src={asset(active.project.images[0])} alt={`${active.project.title} preview`} className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" decoding="async" />
            <span className="absolute bottom-2.5 right-2.5 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[10px] tracking-widest text-white backdrop-blur">EXPAND</span>
          </button>
          <p className="pd-in mt-4 text-sm leading-relaxed text-white/70">{active.project.description}</p>
          <ul className="pd-in mt-4 flex flex-wrap gap-1.5">
            {active.project.tech.map((t) => <li key={t} className="rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-[11px]">{t}</li>)}
          </ul>
          <div className="pd-in mt-4 grid gap-2 text-xs">
            <p className="rounded-xl border border-white/10 bg-white/[.03] p-3"><b className="mb-1 block uppercase tracking-widest text-rose-300">Challenge</b><span className="text-white/65">{active.project.challenges}</span></p>
            <p className="rounded-xl border border-white/10 bg-white/[.03] p-3"><b className="mb-1 block uppercase tracking-widest text-emerald-300">Solution</b><span className="text-white/65">{active.project.solutions}</span></p>
          </div>
          <div className="pd-in mt-5 flex flex-wrap gap-2">
            {active.project.live && <a href={active.project.live} target="_blank" rel="noopener noreferrer" className="btn btn-primary !px-5 !py-3">Live demo <ArrowUpRight size={16} /></a>}
            {active.project.github && <a href={active.project.github} target="_blank" rel="noopener noreferrer" className="btn border border-white/15 bg-white/5 !px-5 !py-3 hover:border-white/40"><SocialIcon id="github" /> Source</a>}
          </div>
        </aside>
      )}
      {viewer && active && <Lightbox images={active.project.images.map(asset)} title={active.project.title} origin={viewer.origin} onClose={() => setViewer(null)} />}
    </div>
  )
}

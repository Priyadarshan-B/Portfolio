import { useEffect, useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { startBreathing, stopBreathing, startHeart, stopHeart, key } from './audio'
import { sectors } from '../data/projects'
import { sectorColor } from './config'
import { liveTelemetry } from './telemetry'

const PX_PER_DEG = 4
const LABEL = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' }
const ticks = Array.from({ length: 216 }, (_, i) => (i * 5) % 360)

function Compass({ tape }) {
  return (
    <div className="relative mx-auto h-9 w-[min(80vw,26rem)] overflow-hidden border-x border-white/10">
      <div ref={tape} className="absolute left-0 top-0 flex h-full will-change-transform">
        {ticks.map((d, i) => (
          <span key={i} className="relative h-full shrink-0" style={{ width: PX_PER_DEG * 5 }}>
            <span className={`absolute left-0 top-0 w-px ${d % 15 === 0 ? 'h-3 bg-zinc-200/75' : 'h-1.5 bg-zinc-400/35'}`} />
            {d % 15 === 0 && (
              <span className={`absolute left-0 top-3.5 -translate-x-1/2 font-mono text-[10px] ${LABEL[d] ? 'font-bold text-zinc-100' : 'text-zinc-400/70'}`}>
                {LABEL[d] ?? d}
              </span>
            )}
          </span>
        ))}
      </div>
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-zinc-100" />
    </div>
  )
}

const Row = ({ k, children }) => (
  <p className="flex items-baseline justify-between gap-6 border-b border-white/10 py-1.5">
    <span className="text-zinc-400">{k}</span>
    <span className="tabular-nums text-zinc-100">{children}</span>
  </p>
)

/**
 * Monochrome astronaut helmet visor + live tactical orrery radar + 2D target lock tracker.
 * Updates at 60fps via refs without causing React re-renders.
 */
export default function Visor({ hud, on, activeId, hovered, sectorFilter, mapView, warpKey, comms, compact }) {
  const root = useRef(null)
  const tape = useRef(null)
  const fog = useRef(null)
  const ecg = useRef(null)
  const radar = useRef(null)
  const targetBox = useRef(null)
  const targetLabel = useRef(null)
  const bpm = useRef(72)
  const o2 = useRef(98.6)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    startBreathing((kind, dur) => {
      if (kind !== 'out') return
      o2.current = Math.max(91, o2.current - 0.02)
      if (reduced || !fog.current) return
      gsap
        .timeline()
        .to(fog.current, { opacity: 0.72, scale: 1.03, duration: 0.45, ease: 'power2.out' })
        .to(fog.current, { opacity: 0, scale: 1, duration: dur + 0.8, ease: 'sine.inOut' })
    })
    startHeart((b) => {
      bpm.current = b
    })
    return () => {
      stopBreathing()
      stopHeart()
    }
  }, [reduced])

  useEffect(() => {
    const cvs = ecg.current
    const c = cvs?.getContext('2d')
    const rad = radar.current
    const rc = rad?.getContext('2d')
    let x = 0
    let phase = 0
    let frame = 0
    let lastY = 18
    let sweep = 0
    const W = 150
    const H = 36
    const R = 58
    const wave = (p) => {
      if (p < 0.1) return Math.sin((p / 0.1) * Math.PI) * 2
      if (p > 0.16 && p < 0.19) return -4
      if (p >= 0.19 && p < 0.23) return 15
      if (p >= 0.23 && p < 0.26) return -6
      if (p > 0.38 && p < 0.52) return Math.sin(((p - 0.38) / 0.14) * Math.PI) * 4
      return 0
    }

    const tick = (_t, dt) => {
      const tel = liveTelemetry
      if (tape.current) {
        const w = tape.current.parentElement.clientWidth
        tape.current.style.transform = `translate3d(${w / 2 - (tel.heading + 360) * PX_PER_DEG}px,0,0)`
      }

      // Live projected 2D target lock bracket around hovered/active planet
      if (targetBox.current) {
        const t2 = tel.target2d
        if (t2 && (hovered || activeId != null)) {
          targetBox.current.style.opacity = '1'
          targetBox.current.style.left = `${t2.x}%`
          targetBox.current.style.top = `${t2.y}%`
          if (targetLabel.current) {
            targetLabel.current.textContent = `${t2.active ? 'LOCKED' : 'TARGET'} · ${t2.title.toUpperCase()}`
          }
        } else {
          targetBox.current.style.opacity = '0'
        }
      }

      // Live ECG trace
      if (c) {
        phase = (phase + (dt / 1000) * (bpm.current / 60)) % 1
        const nx = x + 1.6
        const y = H / 2 - wave(phase)
        c.clearRect(nx, 0, 14, H)
        c.strokeStyle = '#e4e4ec'
        c.lineWidth = 1.3
        c.beginPath()
        c.moveTo(x, lastY)
        c.lineTo(nx, y)
        c.stroke()
        x = nx
        lastY = y
        if (x > W) {
          x = 0
          c.clearRect(0, 0, 14, H)
        }
      }

      // Live 2D Tactical Orrery Mini-Radar
      if (rc && tel.planets) {
        sweep = (sweep + dt * 0.0014) % (Math.PI * 2)
        rc.clearRect(0, 0, 116, 116)
        // Rings
        rc.strokeStyle = 'rgba(255,255,255,0.12)'
        rc.lineWidth = 1
        ;[18, 34, 52].forEach((r) => {
          rc.beginPath()
          rc.arc(R, R, r, 0, Math.PI * 2)
          rc.stroke()
        })
        // Crosshair
        rc.beginPath()
        rc.moveTo(R, 4)
        rc.lineTo(R, 112)
        rc.moveTo(4, R)
        rc.lineTo(112, R)
        rc.stroke()

        // Sweep line
        rc.strokeStyle = 'rgba(230,230,240,0.35)'
        rc.beginPath()
        rc.moveTo(R, R)
        rc.lineTo(R + Math.cos(sweep) * 53, R + Math.sin(sweep) * 53)
        rc.stroke()

        // Core
        rc.fillStyle = '#f3f3f6'
        rc.beginPath()
        rc.arc(R, R, 3, 0, Math.PI * 2)
        rc.fill()

        // Planets
        const scale = 52 / 245
        for (const [idStr, p] of Object.entries(tel.planets)) {
          const id = Number(idStr)
          const rx = R + p.x * scale
          const ry = R + p.z * scale
          const dim = sectorFilter !== 'all' && p.sector !== sectorFilter
          const isHot = id === activeId || (hovered && p.color && id === tel.hoveredId)
          rc.fillStyle = dim ? 'rgba(255,255,255,0.18)' : isHot ? '#ffffff' : '#b4b8c4'
          rc.beginPath()
          rc.arc(rx, ry, isHot ? 3.2 : 2, 0, Math.PI * 2)
          rc.fill()
          if (id === activeId) {
            rc.strokeStyle = '#ffffff'
            rc.lineWidth = 1
            rc.beginPath()
            rc.arc(rx, ry, 6, 0, Math.PI * 2)
            rc.stroke()
          }
        }
      }

      if (++frame % 6) return
      const v = {}
      root.current?.querySelectorAll('[data-v]').forEach((el) => {
        v[el.dataset.v] = el
      })
      const set = (k, s) => {
        if (v[k] && v[k].textContent !== s) v[k].textContent = s
      }
      set('hdg', `${String(Math.round(tel.heading) % 360).padStart(3, '0')}°`)
      set('pitch', `${tel.pitch >= 0 ? '+' : ''}${tel.pitch.toFixed(1)}°`)
      set('vel', `${(tel.speed * 0.12).toFixed(2)} km/s`)
      set('rng', `${(tel.dist * 0.42).toFixed(1)} Mm`)
      set('bpm', `${bpm.current + Math.round(Math.sin(frame * 0.05) * 2)} bpm`)
      set('o2', `${o2.current.toFixed(1)}%`)
      set('psi', `${(4.3 + Math.sin(frame * 0.013) * 0.02).toFixed(2)} psi`)
      set('tmp', `${(-11.6 + Math.sin(frame * 0.007) * 0.6).toFixed(1)}°C`)
      if (v.o2bar) v.o2bar.style.transform = `scaleX(${(o2.current - 80) / 20})`
    }

    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [activeId, hovered, sectorFilter])

  useGSAP(
    () => {
      if (!hud || reduced) return
      gsap
        .timeline({ defaults: { ease: 'editorial' } })
        .from('.v-frame', { scale: 1.05, autoAlpha: 0, duration: 1.1 })
        .from('.v-corner', { scale: 0.4, autoAlpha: 0, stagger: 0.05, duration: 0.65 }, 0.15)
        .from('.v-panel', { autoAlpha: 0, x: (i) => (i ? 32 : -32), stagger: 0.1, duration: 0.85 }, 0.3)
        .from('.v-row', { autoAlpha: 0, x: -10, stagger: 0.025, duration: 0.45 }, 0.5)
        .from('.v-compass', { autoAlpha: 0, y: -14, duration: 0.75 }, 0.4)
        .from('.v-reticle', { scale: 0.3, autoAlpha: 0, rotate: -90, duration: 0.9 }, 0.5)
    },
    { scope: root, dependencies: [hud] },
  )

  useGSAP(
    () => {
      if (!warpKey || reduced) return
      gsap
        .timeline()
        .fromTo('.v-warp', { autoAlpha: 0, scale: 1.14 }, { autoAlpha: 0.35, scale: 1.02, duration: 0.85, ease: 'power2.in' })
        .to('.v-warp', { autoAlpha: 0, scale: 0.96, duration: 0.95, ease: 'power2.out' })
        .fromTo('.v-flash', { autoAlpha: 0 }, { autoAlpha: 0.16, duration: 0.14, yoyo: true, repeat: 1, ease: 'none' }, 0.8)
    },
    { scope: root, dependencies: [warpKey] },
  )

  useGSAP(
    () => {
      const el = root.current?.querySelector('.v-comms li:last-child .v-type')
      if (!el) return
      const full = el.dataset.text
      if (reduced) {
        el.textContent = full
        return
      }
      const o = { n: 0 }
      gsap.to(o, {
        n: full.length,
        duration: full.length * 0.024,
        ease: 'none',
        delay: 0.1,
        onUpdate: () => {
          const n = Math.round(o.n)
          if (n !== el.textContent.length) {
            el.textContent = full.slice(0, n)
            if (full[n - 1] !== ' ') key()
          }
        },
      })
    },
    { scope: root, dependencies: [comms.length && comms[comms.length - 1].id] },
  )

  const hide = on ? '' : 'opacity-0'

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      <div className="v-warp invisible absolute inset-10 rounded-full border border-dashed border-white/25" />
      <div className="v-flash invisible absolute inset-0 bg-white/10" />

      <div className={`transition-opacity duration-600 ${hide}`}>
        {/* Helmet rim + scanlines */}
        <div className="v-frame absolute inset-0">
          <div className="absolute inset-0 border-[12px] border-black/45 sm:border-[22px]" />
          <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M6 34 Q50 -4 94 34" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path d="M3 46 Q50 2 97 46" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="absolute inset-0 opacity-35 [background:repeating-linear-gradient(0deg,rgba(255,255,255,0.02)_0_1px,transparent_1px_3px)]" />
        </div>

        <div ref={fog} className="absolute inset-x-10 bottom-0 h-28 origin-bottom rounded-t-full bg-white/[0.04] opacity-0 blur-2xl" />

        {hud && (
          <>
            {[
              'left-[4%] top-[12%] border-l border-t',
              'right-[4%] top-[12%] border-r border-t',
              'left-[4%] bottom-[14%] border-l border-b',
              'right-[4%] bottom-[14%] border-r border-b',
            ].map((c) => (
              <span key={c} className={`v-corner absolute size-6 border-white/25 sm:size-9 ${c}`} />
            ))}

            <div className="v-compass absolute inset-x-0 top-[4.6rem] sm:top-20">
              <Compass tape={tape} />
              <p className="mt-1 text-center font-mono text-[10px] tracking-[0.3em] text-zinc-400">
                HDG <span data-v="hdg">000°</span> · {mapView ? 'ORRERY MAP' : 'FREE ORBIT'}
              </p>
            </div>

            {/* 60fps projected 2D Target Lock Bracket */}
            <div
              ref={targetBox}
              className="absolute -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-200"
              style={{ left: '50%', top: '50%' }}
            >
              <div className="relative size-14 sm:size-16">
                <span className="absolute left-0 top-0 size-3 border-l-2 border-t-2 border-zinc-100" />
                <span className="absolute right-0 top-0 size-3 border-r-2 border-t-2 border-zinc-100" />
                <span className="absolute bottom-0 left-0 size-3 border-b-2 border-l-2 border-zinc-100" />
                <span className="absolute bottom-0 right-0 size-3 border-b-2 border-r-2 border-zinc-100" />
                <p
                  ref={targetLabel}
                  className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded border border-white/15 bg-black/75 px-2 py-0.5 font-mono text-[9px] tracking-[0.2em] text-zinc-100"
                />
              </div>
            </div>

            {/* Centre reticle */}
            <div className="v-reticle absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className={`relative transition-all duration-500 ${activeId != null || mapView ? 'scale-50 opacity-0' : hovered ? 'scale-115' : ''}`}>
                <svg width="124" height="124" viewBox="0 0 132 132" className={`transition-colors duration-300 ${hovered ? 'text-zinc-100' : 'text-zinc-400/55'}`}>
                  <g className="origin-center animate-[spin_24s_linear_infinite]" style={{ transformBox: 'fill-box' }}>
                    <circle cx="66" cy="66" r="58" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 9" />
                  </g>
                  <circle cx="66" cy="66" r="36" fill="none" stroke="currentColor" strokeWidth="1" opacity=".4" />
                  <path d="M66 18v14M66 100v14M18 66h14M100 66h14" stroke="currentColor" strokeWidth="1.4" />
                  <circle cx="66" cy="66" r="2" fill="currentColor" />
                </svg>
              </div>
            </div>

            {/* Left wing: Life support + Orrery Radar */}
            {!compact && (
              <div className="v-panel absolute left-[4%] top-1/2 hidden w-56 -translate-y-1/2 lg:block">
                <div className={`origin-left font-mono text-[11px] transition-opacity duration-600 [transform:perspective(900px)_rotateY(18deg)] ${activeId != null ? 'opacity-25' : ''}`}>
                  <p className="v-row mb-2 flex items-center gap-2 text-[10px] tracking-[0.35em] text-zinc-400">
                    <span className="size-1.5 animate-pulse rounded-full bg-zinc-200" />
                    LIFE SUPPORT
                  </p>
                  <div className="v-row">
                    <Row k="O₂">
                      <span data-v="o2">98.6%</span>
                    </Row>
                  </div>
                  <div className="v-row mb-1 h-1 overflow-hidden rounded bg-white/10">
                    <div data-v="o2bar" className="h-full origin-left bg-zinc-200" />
                  </div>
                  <div className="v-row">
                    <Row k="PRESSURE">
                      <span data-v="psi">4.30 psi</span>
                    </Row>
                  </div>
                  <div className="v-row">
                    <Row k="SUIT TEMP">
                      <span data-v="tmp">-11.6°C</span>
                    </Row>
                  </div>
                  <div className="v-row">
                    <Row k="HEART">
                      <span data-v="bpm">72 bpm</span>
                    </Row>
                  </div>
                  <canvas ref={ecg} width="150" height="36" className="v-row mt-2 h-9 w-full" />

                  <div className="v-row mt-4 flex items-center gap-3 border-t border-white/10 pt-3">
                    <canvas ref={radar} width="116" height="116" className="size-[76px] rounded-full border border-white/15 bg-black/50" />
                    <div className="text-[10px] leading-relaxed text-zinc-400">
                      <p className="font-semibold tracking-widest text-zinc-200">ORRERY RADAR</p>
                      <p>LIVE ORBITS</p>
                      <p className="text-zinc-500">10 WORLDS</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Right wing: Navigation + Sectors */}
            {!compact && activeId == null && (
              <div className="v-panel absolute right-[4%] top-1/2 hidden w-56 -translate-y-1/2 lg:block">
                <div className="origin-right font-mono text-[11px] [transform:perspective(900px)_rotateY(-18deg)]">
                  <p className="v-row mb-2 text-right text-[10px] tracking-[0.35em] text-zinc-400">NAVIGATION</p>
                  <div className="v-row">
                    <Row k="PITCH">
                      <span data-v="pitch">0°</span>
                    </Row>
                  </div>
                  <div className="v-row">
                    <Row k="VELOCITY">
                      <span data-v="vel">0 km/s</span>
                    </Row>
                  </div>
                  <div className="v-row">
                    <Row k="RANGE · CORE">
                      <span data-v="rng">0 Mm</span>
                    </Row>
                  </div>
                  <p className="v-row mb-1.5 mt-4 text-[10px] tracking-[0.35em] text-zinc-400">SECTORS</p>
                  {Object.entries(sectors).map(([id, s]) => (
                    <p key={id} className={`v-row flex items-center gap-2 py-0.5 transition-opacity ${sectorFilter === 'all' || sectorFilter === id ? 'text-zinc-200' : 'text-zinc-500 opacity-45'}`}>
                      <span className="size-1.5 rounded-full" style={{ backgroundColor: sectorColor[id] }} />
                      {s.label}
                    </p>
                  ))}
                  <p className="v-row mt-4 text-[10px] tracking-widest text-zinc-500">
                    KEYS: [1-0] WORLD · [M] MAP · [SPACE] TOUR
                  </p>
                </div>
              </div>
            )}

            {/* Comms feed */}
            <ul
              className={`v-comms absolute bottom-[8.5rem] left-4 max-w-[min(88vw,24rem)] space-y-1 font-mono text-[10.5px] leading-snug sm:bottom-36 sm:left-[4%] sm:text-[11px] ${
                compact && activeId != null ? 'hidden' : ''
              }`}
            >
              {comms.slice(-3).map((m, i, arr) => {
                const last = i === arr.length - 1
                return (
                  <li key={m.id} className={`flex gap-2 transition-opacity duration-500 ${last ? '' : 'opacity-45'}`}>
                    <span className="shrink-0 text-zinc-400">{m.from} ›</span>
                    {last ? <span key="typing" className="v-type text-zinc-100" data-text={m.text} /> : <span key="done" className="text-zinc-200">{m.text}</span>}
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}

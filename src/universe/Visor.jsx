import { useEffect, useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { key } from './audio'
import { beacons } from './config'
import { liveTelemetry } from './telemetry'

/**
 * Sleek deep-space telemetry overlay:
 * - 60fps projected 2D Target Lock bracket around hovered/selected Beacons
 * - Live Constellation Radar canvas (beacons + neural spline + sweep beam)
 * - Compact telemetry bar (Heading, Pitch, Velocity, Core Range) & Radio Comms feed
 */
export default function Visor({ hud, on, activeId, hovered, sectorFilter, mapView, warpKey, comms, compact }) {
  const root = useRef(null)
  const radar = useRef(null)
  const targetBox = useRef(null)
  const targetLabel = useRef(null)
  const cornersRef = useRef([])
  const reduced = prefersReducedMotion()

  useEffect(() => {
    const rad = radar.current
    const rc = rad?.getContext('2d')
    let frame = 0
    let sweep = 0
    const R = 58

    const tick = (_t, dt) => {
      const tel = liveTelemetry

      // Live projected 2D target lock bracket around hovered/active beacon
      if (targetBox.current) {
        const t2 = tel.target2d
        if (t2 && (hovered || activeId != null)) {
          targetBox.current.style.opacity = '1'
          targetBox.current.style.left = `${t2.x}%`
          targetBox.current.style.top = `${t2.y}%`
          cornersRef.current.forEach((c) => {
            if (c) c.style.borderColor = t2.color || '#4f8cff'
          })
          if (targetLabel.current) {
            targetLabel.current.textContent = `${t2.active ? 'LOCKED' : 'BEACON'} · ${t2.title.toUpperCase()}`
            targetLabel.current.style.borderColor = `${t2.color || '#4f8cff'}88`
          }
        } else {
          targetBox.current.style.opacity = '0'
        }
      }

      // Live Constellation Mini-Radar
      if (rc) {
        sweep = (sweep + dt * 0.0014) % (Math.PI * 2)
        rc.clearRect(0, 0, 116, 116)

        rc.strokeStyle = 'rgba(148,163,184,0.18)'
        rc.lineWidth = 1
        ;[20, 38, 54].forEach((r) => {
          rc.beginPath()
          rc.arc(R, R, r, 0, Math.PI * 2)
          rc.stroke()
        })
        rc.beginPath()
        rc.moveTo(R, 4)
        rc.lineTo(R, 112)
        rc.moveTo(4, R)
        rc.lineTo(112, R)
        rc.stroke()

        // Radar sweep
        rc.strokeStyle = 'rgba(34,211,238,0.45)'
        rc.beginPath()
        rc.moveTo(R, R)
        rc.lineTo(R + Math.cos(sweep) * 53, R + Math.sin(sweep) * 53)
        rc.stroke()

        // Quantum Nexus Core
        rc.fillStyle = '#38bdf8'
        rc.beginPath()
        rc.arc(R, R, 3, 0, Math.PI * 2)
        rc.fill()

        // Constellation line & nodes
        const scale = 50 / 172
        rc.strokeStyle = 'rgba(148,163,184,0.22)'
        rc.beginPath()
        beacons.forEach((b, idx) => {
          const rx = R + b.pos[0] * scale
          const ry = R + b.pos[2] * scale
          if (idx === 0) rc.moveTo(rx, ry)
          else rc.lineTo(rx, ry)
        })
        rc.stroke()

        for (const b of beacons) {
          const rx = R + b.pos[0] * scale
          const ry = R + b.pos[2] * scale
          const dim = sectorFilter !== 'all' && b.project.sector !== sectorFilter
          const isHot = b.id === activeId || b.id === tel.hoveredId
          rc.fillStyle = dim ? 'rgba(148,163,184,0.2)' : b.color
          rc.beginPath()
          rc.arc(rx, ry, isHot ? 3.5 : 2.2, 0, Math.PI * 2)
          rc.fill()
          if (b.id === activeId) {
            rc.strokeStyle = '#ffffff'
            rc.lineWidth = 1.2
            rc.beginPath()
            rc.arc(rx, ry, 6.2, 0, Math.PI * 2)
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
      set('vel', `${(tel.speed * 0.12).toFixed(2)} pc/s`)
      set('rng', `${(tel.dist * 0.35).toFixed(1)} ly`)
    }

    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [activeId, hovered, sectorFilter])

  useGSAP(
    () => {
      if (!hud || reduced) return
      gsap.from('.v-hud-item', { autoAlpha: 0, y: 14, stagger: 0.08, duration: 0.75, ease: 'editorial' })
    },
    { scope: root, dependencies: [hud] },
  )

  useGSAP(
    () => {
      if (!warpKey || reduced) return
      gsap
        .timeline()
        .fromTo('.v-flash', { autoAlpha: 0 }, { autoAlpha: 0.18, duration: 0.16, yoyo: true, repeat: 1, ease: 'none' }, 0.45)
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
        duration: full.length * 0.022,
        ease: 'none',
        delay: 0.08,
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

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      <div className="v-flash invisible absolute inset-0 bg-cyan-300/15" />

      <div className={`transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-0'}`}>
        {hud && (
          <>
            {/* 60fps Projected 2D Target Lock Bracket */}
            <div
              ref={targetBox}
              className="absolute -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-200"
              style={{ left: '50%', top: '50%' }}
            >
              <div className="relative size-14 sm:size-16">
                {[
                  'left-0 top-0 border-l-2 border-t-2',
                  'right-0 top-0 border-r-2 border-t-2',
                  'bottom-0 left-0 border-b-2 border-l-2',
                  'bottom-0 right-0 border-b-2 border-r-2',
                ].map((cls, i) => (
                  <span
                    key={cls}
                    ref={(el) => {
                      cornersRef.current[i] = el
                    }}
                    className={`absolute size-3 ${cls} border-cyan-400`}
                  />
                ))}
                <p
                  ref={targetLabel}
                  className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full border border-cyan-400/40 bg-[#060916]/85 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.2em] text-white backdrop-blur"
                />
              </div>
            </div>

            {/* Bottom-Left Constellation Radar + Radio Comms */}
            {!compact && (
              <div className="v-hud-item absolute bottom-6 left-6 flex items-end gap-4">
                <div className="flex items-center gap-3 rounded-2xl border border-white/12 bg-[#070a16]/80 p-2.5 backdrop-blur-md">
                  <canvas ref={radar} width="116" height="116" className="size-[84px] rounded-full border border-white/15 bg-[#04060e]" />
                  <div className="pr-1.5 font-mono text-[10px] leading-relaxed text-slate-300">
                    <p className="font-semibold tracking-[0.22em] text-cyan-300">STAR MAP</p>
                    <p>
                      HDG <span data-v="hdg" className="text-white">000°</span>
                    </p>
                    <p>
                      VEL <span data-v="vel" className="text-white">0 pc/s</span>
                    </p>
                    <p>
                      RNG <span data-v="rng" className="text-white">0 ly</span>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Radio Comms Log */}
            <ul
              className={`v-comms absolute left-4 max-w-[min(86vw,23rem)] space-y-1 font-mono text-[10.5px] leading-snug sm:bottom-32 sm:left-6 sm:text-[11px] ${
                compact ? (activeId != null ? 'hidden' : 'bottom-28') : ''
              }`}
            >
              {comms.slice(-3).map((m, i, arr) => {
                const last = i === arr.length - 1
                return (
                  <li key={m.id} className={`flex gap-2 rounded-lg bg-[#070a16]/65 px-2.5 py-1 backdrop-blur-sm transition-opacity duration-500 ${last ? '' : 'opacity-50'}`}>
                    <span className="shrink-0 font-semibold text-cyan-300">{m.from} ›</span>
                    {last ? <span key="typing" className="v-type text-slate-100" data-text={m.text} /> : <span key="done" className="text-slate-200">{m.text}</span>}
                  </li>
                )
              })}
            </ul>

            {/* Bottom-Center Telemetry Status Strip (desktop) */}
            {!compact && (
              <div className="v-hud-item absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-4 rounded-full border border-white/12 bg-[#070a16]/80 px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-slate-300 backdrop-blur-md lg:flex">
                <span className="text-cyan-300">{mapView ? 'STAR-MAP VIEW' : 'CONSTELLATION FLIGHT'}</span>
                <span className="text-white/25">|</span>
                <span>
                  PITCH <b data-v="pitch" className="text-white">+0.0°</b>
                </span>
                <span className="text-white/25">|</span>
                <span className="text-slate-400">[1–0] BEACON · [F] PULSE · [M] MAP · [SPACE] TOUR</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

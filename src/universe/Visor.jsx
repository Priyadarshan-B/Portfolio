import { useEffect, useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { startBreathing, stopBreathing, startHeart, stopHeart, key } from './audio'
import { sectors } from '../data/projects'
import { sectorColor } from './config'

const PX_PER_DEG = 4
const LABEL = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' }
const ticks = Array.from({ length: 216 }, (_, i) => (i * 5) % 360) // three laps so the tape wraps seamlessly

function Compass({ tape }) {
  return (
    <div className="relative mx-auto h-9 w-[min(80vw,26rem)] overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_20%,#000_80%,transparent)]">
      <div ref={tape} className="absolute left-0 top-0 flex h-full will-change-transform">
        {ticks.map((d, i) => (
          <span key={i} className="relative h-full shrink-0" style={{ width: PX_PER_DEG * 5 }}>
            <span className={`absolute left-0 top-0 w-px ${d % 15 === 0 ? 'h-3 bg-cyan-200/80' : 'h-1.5 bg-cyan-200/40'}`} />
            {d % 15 === 0 && (
              <span className={`absolute left-0 top-3.5 -translate-x-1/2 font-mono text-[10px] ${LABEL[d] ? 'font-bold text-cyan-100' : 'text-cyan-200/60'}`}>{LABEL[d] ?? d}</span>
            )}
          </span>
        ))}
      </div>
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-amber-300 shadow-[0_0_8px_#fcd34d]" />
    </div>
  )
}

const Row = ({ k, children }) => (
  <p className="flex items-baseline justify-between gap-6 border-b border-cyan-200/10 py-1.5">
    <span className="text-cyan-200/55">{k}</span><span className="tabular-nums text-cyan-50">{children}</span>
  </p>
)

/**
 * Astronaut helmet visor drawn over the 3D canvas.
 * Reads camera telemetry from a mutable ref every frame (no React re-renders).
 */
export default function Visor({ telemetry, hud, on, activeId, hovered, warpKey, comms, compact }) {
  const root = useRef(null)
  const tape = useRef(null)
  const fog = useRef(null)
  const ecg = useRef(null)
  const bpm = useRef(72)
  const o2 = useRef(98.6)
  const reduced = prefersReducedMotion()

  // breathing (fog) + heartbeat schedulers: always on, sound is gated inside the audio module
  useEffect(() => {
    startBreathing((kind, dur) => {
      if (kind !== 'out') return
      o2.current = Math.max(91, o2.current - 0.02)
      if (reduced || !fog.current) return
      gsap.timeline()
        .to(fog.current, { opacity: 0.95, scale: 1.04, duration: 0.45, ease: 'power2.out' })
        .to(fog.current, { opacity: 0, scale: 1, duration: dur + 0.8, ease: 'sine.inOut' })
    })
    startHeart((b) => { bpm.current = b })
    return () => { stopBreathing(); stopHeart() }
  }, [reduced])

  // per-frame HUD telemetry + ECG trace
  useEffect(() => {
    const cvs = ecg.current, c = cvs?.getContext('2d')
    let x = 0, phase = 0, frame = 0, lastY = 18
    const W = 150, H = 36
    const wave = (p) => { // one PQRST complex in [0,1)
      if (p < 0.1) return Math.sin((p / 0.1) * Math.PI) * 2
      if (p > 0.16 && p < 0.19) return -4
      if (p >= 0.19 && p < 0.23) return 15
      if (p >= 0.23 && p < 0.26) return -6
      if (p > 0.38 && p < 0.52) return Math.sin(((p - 0.38) / 0.14) * Math.PI) * 4
      return 0
    }
    const tick = (_t, dt) => {
      const tel = telemetry.current
      if (tape.current) {
        const w = tape.current.parentElement.clientWidth
        tape.current.style.transform = `translate3d(${w / 2 - (tel.heading + 360) * PX_PER_DEG}px,0,0)`
      }
      if (c) {
        phase = (phase + (dt / 1000) * (bpm.current / 60)) % 1
        const nx = x + 1.6
        const y = H / 2 - wave(phase)
        c.clearRect(nx, 0, 14, H)
        c.strokeStyle = '#5eead4'; c.lineWidth = 1.4; c.shadowColor = '#5eead4'; c.shadowBlur = 4
        c.beginPath(); c.moveTo(x, lastY); c.lineTo(nx, y); c.stroke()
        x = nx; lastY = y
        if (x > W) { x = 0; c.clearRect(0, 0, 14, H) }
      }
      if (++frame % 6) return
      const v = {}
      root.current?.querySelectorAll('[data-v]').forEach((el) => { v[el.dataset.v] = el })
      const set = (k, s) => { if (v[k] && v[k].textContent !== s) v[k].textContent = s }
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
  }, [telemetry])

  // HUD boot-in
  useGSAP(() => {
    if (!hud || reduced) return
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.v-frame', { scale: 1.08, autoAlpha: 0, duration: 1.6 })
      .from('.v-corner', { scale: 0.4, autoAlpha: 0, stagger: 0.06, duration: 0.8 }, 0.2)
      .from('.v-panel', { autoAlpha: 0, x: (i) => (i ? 40 : -40), stagger: 0.12, duration: 1.1 }, 0.4)
      .from('.v-row', { autoAlpha: 0, x: -10, stagger: 0.03, duration: 0.5 }, 0.7)
      .from('.v-compass', { autoAlpha: 0, y: -16, duration: 0.9 }, 0.5)
      .from('.v-reticle', { scale: 0.3, autoAlpha: 0, rotate: -90, duration: 1.2 }, 0.6)
  }, { scope: root, dependencies: [hud] })

  // warp streaks while travelling
  useGSAP(() => {
    if (!warpKey || reduced) return
    gsap.timeline()
      .fromTo('.v-warp', { autoAlpha: 0, scale: 1.5 }, { autoAlpha: 0.85, scale: 1.05, duration: 1, ease: 'power2.in' })
      .to('.v-warp', { autoAlpha: 0, scale: 0.9, duration: 1.2, ease: 'power2.out' })
      .fromTo('.v-flash', { autoAlpha: 0 }, { autoAlpha: 0.5, duration: 0.15, yoyo: true, repeat: 1, ease: 'none' }, 0.95)
  }, { scope: root, dependencies: [warpKey] })

  // type the newest comms line with key clicks
  useGSAP(() => {
    const el = root.current.querySelector('.v-comms li:last-child .v-type')
    if (!el) return
    const full = el.dataset.text
    if (reduced) { el.textContent = full; return }
    const o = { n: 0 }
    gsap.to(o, {
      n: full.length, duration: full.length * 0.028, ease: 'none', delay: 0.15,
      onUpdate: () => { const n = Math.round(o.n); if (n !== el.textContent.length) { el.textContent = full.slice(0, n); if (full[n - 1] !== ' ') key() } },
    })
  }, { scope: root, dependencies: [comms.length && comms[comms.length - 1].id] })

  const hide = on ? '' : 'opacity-0'

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {/* warp streaks + flash */}
      <div className="v-warp invisible absolute -inset-[20%] [background:repeating-conic-gradient(from_0deg,transparent_0deg_1.6deg,rgba(170,210,255,.38)_1.8deg_2deg,transparent_2.2deg_4.5deg)] [mask-image:radial-gradient(circle,transparent_18%,#000_60%)]" />
      <div className="v-flash invisible absolute inset-0 bg-cyan-100/30 mix-blend-screen" />

      <div className={`transition-opacity duration-700 ${hide}`}>
        {/* helmet glass + rim */}
        <div className="v-frame absolute inset-0">
          <div className="absolute inset-0 [background:radial-gradient(ellipse_88%_96%_at_50%_48%,transparent_60%,rgba(2,10,32,.5)_80%,rgba(0,2,10,.94)_100%)]" />
          <div className="absolute inset-0 bg-[#0a2a6b]/[.07] mix-blend-screen" />
          <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="vg" x1="0" x2="1"><stop offset="0" stopColor="#bfe0ff" stopOpacity="0" /><stop offset=".35" stopColor="#bfe0ff" stopOpacity=".35" /><stop offset=".7" stopColor="#bfe0ff" stopOpacity=".08" /><stop offset="1" stopColor="#bfe0ff" stopOpacity="0" /></linearGradient>
            </defs>
            <path d="M6 34 Q50 -4 94 34" fill="none" stroke="url(#vg)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
            <path d="M3 46 Q50 2 97 46" fill="none" stroke="url(#vg)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" opacity=".6" />
          </svg>
          <div className="absolute -left-[8%] top-[6%] h-[40%] w-[36%] -rotate-[24deg] rounded-[50%] bg-linear-to-br from-white/[.07] to-transparent blur-2xl" />
          <div className="absolute -right-[6%] top-[14%] h-[28%] w-[20%] rotate-[28deg] rounded-[50%] bg-linear-to-bl from-sky-200/[.05] to-transparent blur-2xl" />
          <div className="absolute inset-0 opacity-60 [background:repeating-linear-gradient(0deg,rgba(150,200,255,.03)_0_1px,transparent_1px_3px)]" />
        </div>

        {/* breath fog on the glass */}
        <div ref={fog} className="absolute inset-x-[-10%] bottom-[-18%] h-[62%] origin-bottom opacity-0 blur-2xl [background:radial-gradient(ellipse_55%_60%_at_50%_100%,rgba(205,225,255,.3),rgba(205,225,255,.08)_55%,transparent_75%)]" />

        {hud && (
          <>
            {/* HUD corner brackets */}
            {['left-[4%] top-[12%] border-l border-t', 'right-[4%] top-[12%] border-r border-t', 'left-[4%] bottom-[14%] border-l border-b', 'right-[4%] bottom-[14%] border-r border-b'].map((c) => (
              <span key={c} className={`v-corner absolute size-7 border-cyan-200/40 sm:size-10 ${c}`} />
            ))}

            <div className="v-compass absolute inset-x-0 top-[4.6rem] sm:top-24">
              <Compass tape={tape} />
              <p className="mt-1 text-center font-mono text-[10px] tracking-[0.3em] text-cyan-200/70">HDG <span data-v="hdg">000°</span></p>
            </div>

            {/* centre reticle */}
            <div className="v-reticle absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className={`relative transition-all duration-500 ${activeId != null ? 'scale-50 opacity-0' : hovered ? 'scale-125' : ''}`}>
              <svg width="132" height="132" viewBox="0 0 132 132" className={`transition-colors duration-300 ${hovered ? 'text-amber-300' : 'text-cyan-200/60'}`}>
                <g className="origin-center animate-[spin_24s_linear_infinite]" style={{ transformBox: 'fill-box' }}>
                  <circle cx="66" cy="66" r="58" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 9" />
                </g>
                <circle cx="66" cy="66" r="36" fill="none" stroke="currentColor" strokeWidth="1" opacity=".5" />
                <path d="M66 18v14M66 100v14M18 66h14M100 66h14" stroke="currentColor" strokeWidth="1.4" />
                <circle cx="66" cy="66" r="2" fill="currentColor" />
              </svg>
              {hovered && <p className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.25em] text-amber-200">TARGET · {hovered.toUpperCase()} · CLICK TO LOCK</p>}
            </div>
            </div>

            {/* left: life support */}
            {!compact && (
              <div className="v-panel absolute left-[4.5%] top-1/2 hidden w-56 -translate-y-1/2 lg:block"><div className={`origin-left font-mono text-[11px] transition-opacity duration-700 [transform:perspective(900px)_rotateY(20deg)] ${activeId != null ? 'opacity-0' : ''}`}>
                <p className="v-row mb-2 flex items-center gap-2 text-[10px] tracking-[0.35em] text-cyan-200/70"><span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />LIFE SUPPORT</p>
                <div className="v-row"><Row k="O₂"><span data-v="o2">98.6%</span></Row></div>
                <div className="v-row mb-1 h-1 overflow-hidden rounded bg-cyan-200/10"><div data-v="o2bar" className="h-full origin-left bg-linear-to-r from-emerald-400 to-cyan-300" /></div>
                <div className="v-row"><Row k="PRESSURE"><span data-v="psi">4.30 psi</span></Row></div>
                <div className="v-row"><Row k="SUIT TEMP"><span data-v="tmp">-11.6°C</span></Row></div>
                <div className="v-row"><Row k="HEART"><span data-v="bpm">72 bpm</span></Row></div>
                <canvas ref={ecg} width="150" height="36" className="v-row mt-2 h-9 w-full" />
              </div></div>
            )}

            {/* right: navigation */}
            {!compact && activeId == null && (
              <div className="v-panel absolute right-[4.5%] top-1/2 hidden w-56 -translate-y-1/2 lg:block"><div className="origin-right font-mono text-[11px] [transform:perspective(900px)_rotateY(-20deg)]">
                <p className="v-row mb-2 text-right text-[10px] tracking-[0.35em] text-cyan-200/70">NAVIGATION</p>
                <div className="v-row"><Row k="PITCH"><span data-v="pitch">0°</span></Row></div>
                <div className="v-row"><Row k="VELOCITY"><span data-v="vel">0 km/s</span></Row></div>
                <div className="v-row"><Row k="RANGE · CORE"><span data-v="rng">0 Mm</span></Row></div>
                <p className="v-row mb-1.5 mt-4 text-[10px] tracking-[0.35em] text-cyan-200/70">SECTORS</p>
                {Object.entries(sectors).map(([id, s]) => (
                  <p key={id} className="v-row flex items-center gap-2 py-0.5 text-cyan-50/85"><span className="size-1.5 rounded-full" style={{ background: sectorColor[id], boxShadow: `0 0 8px ${sectorColor[id]}` }} />{s.label}</p>
                ))}
              </div></div>
            )}

            {/* comms log */}
            <ul className={`v-comms absolute bottom-[8.5rem] left-4 max-w-[min(88vw,24rem)] space-y-1 font-mono text-[10.5px] leading-snug sm:bottom-36 sm:left-[4.5%] sm:text-[11px] ${compact && activeId != null ? 'hidden' : ''}`}>
              {comms.slice(-3).map((m, i, arr) => {
                const last = i === arr.length - 1
                return (
                  <li key={m.id} className={`flex gap-2 transition-opacity duration-500 ${last ? '' : 'opacity-45'}`}>
                    <span className="shrink-0 text-amber-300/90">{m.from} ›</span>
                    {last
                      ? <span key="typing" className="v-type text-cyan-50/90" data-text={m.text} />
                      : <span key="done" className="text-cyan-50/90">{m.text}</span>}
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

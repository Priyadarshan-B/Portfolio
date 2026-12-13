import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'

export default function Preloader({ onDone }) {
  const root = useRef(null)
  const num = useRef(null)
  const bar = useRef(null)

  useGSAP(
    () => {
      const finish = () => onDone()
      if (prefersReducedMotion()) return finish()
      const counter = { v: 0 }
      const ready = document.fonts?.ready ?? Promise.resolve()
      const tl = gsap.timeline({ paused: true })
      tl.from('.pl-letter', { yPercent: 115, rotate: 4, stagger: 0.05, duration: 0.75, ease: 'editorial' }, 0)
        .from('.pl-sub', { autoAlpha: 0, y: 12, duration: 0.6 }, 0.2)
        .to(
          counter,
          {
            v: 100,
            duration: 1.25,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (num.current) num.current.textContent = String(Math.round(counter.v)).padStart(3, '0')
            },
          },
          0.05,
        )
        .to(bar.current, { scaleX: 1, duration: 1.25, ease: 'power2.inOut' }, 0.05)
        .to('.pl-content', { autoAlpha: 0, y: -24, duration: 0.4, ease: 'power2.in' }, '+=0.08')
        .call(onDone, null, '-=0.15')
        .to('.pl-top', { yPercent: -100, duration: 0.85, ease: 'expo.inOut' }, '-=0.1')
        .to('.pl-bot', { yPercent: 100, duration: 0.85, ease: 'expo.inOut' }, '<')
        .set(root.current, { display: 'none' })
      Promise.race([ready, new Promise((r) => setTimeout(r, 1100))]).then(() => tl.play())
    },
    { scope: root },
  )

  if (prefersReducedMotion()) return null
  return (
    <div ref={root} className="fixed inset-0 z-[100] grid place-items-center text-fg" aria-label="Loading">
      <div className="pl-top absolute inset-x-0 top-0 h-1/2 border-b border-line bg-bg" />
      <div className="pl-bot absolute inset-x-0 bottom-0 h-1/2 bg-bg" />
      <div className="pl-content relative z-10 flex w-[min(82vw,26rem)] flex-col items-center gap-6">
        <div className="flex overflow-hidden font-display text-5xl font-bold tracking-tight sm:text-7xl" aria-hidden>
          {'PRIYAN'.split('').map((c, i) => (
            <span key={i} className="pl-letter inline-block">
              {c}
            </span>
          ))}
        </div>
        <p className="pl-sub font-mono text-[10px] uppercase tracking-[0.42em] text-accent2">Full-Stack · Data · DevOps</p>
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-surface">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
        </div>
        <div className="flex w-full items-center justify-between font-mono text-[11px] tracking-[0.3em] text-muted">
          <span>INIT</span>
          <span ref={num} className="tabular-nums text-fg">000</span>
        </div>
      </div>
    </div>
  )
}

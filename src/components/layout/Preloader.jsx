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
      tl.to(counter, {
        v: 100, duration: 1.4, ease: 'power2.inOut',
        onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(counter.v)).padStart(3, '0') },
      })
        .to(bar.current, { scaleX: 1, duration: 1.4, ease: 'power2.inOut' }, 0)
        .from('.pl-letter', { yPercent: 110, stagger: 0.06, duration: 0.8, ease: 'power4.out' }, 0)
        .to('.pl-content', { autoAlpha: 0, y: -30, duration: 0.5, ease: 'power2.in' })
        .call(onDone, null, '-=0.2')
        .to(root.current, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '-=0.15')
        .set(root.current, { display: 'none' })
      Promise.race([ready, new Promise((r) => setTimeout(r, 1200))]).then(() => tl.play())
    },
    { scope: root },
  )

  if (prefersReducedMotion()) return null
  return (
    <div ref={root} className="fixed inset-0 z-[100] grid place-items-center bg-[#030a1c] text-white" aria-label="Loading">
      <div className="pl-content flex w-[min(80vw,28rem)] flex-col items-center gap-8">
        <div className="flex overflow-hidden font-display text-5xl font-bold tracking-tight sm:text-7xl" aria-hidden>
          {'PRIYAN'.split('').map((c, i) => <span key={i} className="pl-letter inline-block">{c}</span>)}
        </div>
        <div className="h-px w-full overflow-hidden bg-white/10">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-linear-to-r from-blue-500 via-cyan-300 to-violet-400" />
        </div>
        <span ref={num} className="font-mono text-xs tracking-[0.4em] text-white/50">000</span>
      </div>
    </div>
  )
}

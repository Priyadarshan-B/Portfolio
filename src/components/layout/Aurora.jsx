import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'

/**
 * Lightweight, gradient-free dark architectural backdrop:
 * hairline coordinate grid, crisp crosshairs and slow-drifting dark shade planes.
 */
export default function Aurora() {
  const root = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.utils.toArray('.bg-plane').forEach((plane, i) => {
        gsap.to(plane, {
          x: i % 2 === 0 ? '4vw' : '-4vw',
          y: i % 2 === 0 ? '-3vh' : '3vh',
          duration: 18 + i * 5,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        })
      })
      gsap.to('.bg-grid', {
        y: -48,
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: true },
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-bg">
      {/* Subtle solid geometric accent planes (zero gradients, zero heavy blur filters) */}
      <div className="bg-plane absolute -left-[6vw] top-[8vh] h-[42vh] w-[42vw] rounded-[3rem] border border-accent/15 bg-accent/[0.03] will-change-transform" />
      <div className="bg-plane absolute -right-[8vw] bottom-[10vh] h-[38vh] w-[36vw] rounded-[3rem] border border-accent2/15 bg-accent2/[0.03] will-change-transform" />

      {/* Crisp hairline architectural grid */}
      <div
        className="bg-grid absolute -inset-y-16 inset-x-0 opacity-45 will-change-transform"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />

      {/* Subtle corner registration marks */}
      <span className="absolute left-6 top-6 size-3 border-l border-t border-line-strong/40 sm:left-10 sm:top-10" />
      <span className="absolute right-6 top-6 size-3 border-r border-t border-line-strong/40 sm:right-10 sm:top-10" />
      <span className="absolute bottom-6 left-6 size-3 border-b border-l border-line-strong/40 sm:bottom-10 sm:left-10" />
      <span className="absolute bottom-6 right-6 size-3 border-b border-r border-line-strong/40 sm:bottom-10 sm:right-10" />
    </div>
  )
}

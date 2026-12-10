import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../../lib/gsap'

/**
 * Seamless infinite marquee (content rendered twice, loop = -50%).
 * Scroll velocity speeds it up and scroll direction steers it; hover pauses.
 */
export default function Marquee({ children, duration = 40, reverse = false, className = '' }) {
  const root = useRef(null)
  const track = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const loop = gsap.fromTo(track.current, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, ease: 'none', duration, repeat: -1 })
      const rest = reverse ? -1 : 1 // timeScale sign when idle
      loop.timeScale(rest)
      let hovering = false
      const setScale = gsap.quickTo(loop, 'timeScale', { duration: 0.6, ease: 'power2.out' })
      ScrollTrigger.create({
        trigger: root.current, start: 'top bottom', end: 'bottom top',
        onToggle: (s) => (s.isActive ? loop.resume() : loop.pause()),
        onUpdate: (s) => {
          if (hovering) return
          const boost = 1 + Math.min(Math.abs(s.getVelocity()) / 350, 6)
          setScale(rest * s.direction * boost)
        },
      })
      const settle = () => { if (!hovering) setScale(loop.timeScale() < 0 ? -1 : 1) }
      ScrollTrigger.addEventListener('scrollEnd', settle)
      const enter = () => { hovering = true; setScale(0) }
      const leave = () => { hovering = false; setScale(rest) }
      root.current.addEventListener('pointerenter', enter)
      root.current.addEventListener('pointerleave', leave)
      return () => {
        ScrollTrigger.removeEventListener('scrollEnd', settle)
        root.current?.removeEventListener('pointerenter', enter)
        root.current?.removeEventListener('pointerleave', leave)
      }
    },
    { scope: root, dependencies: [duration, reverse] },
  )

  return (
    <div ref={root} className={`overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)] ${className}`}>
      <div ref={track} className="flex w-max will-change-transform">
        <div className="flex shrink-0 gap-4 pr-4">{children}</div>
        <div className="flex shrink-0 gap-4 pr-4" aria-hidden>{children}</div>
      </div>
    </div>
  )
}

import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'

/** Giant outlined section number that drifts with scroll (fills the wide-screen margins). */
export default function GhostNumber({ n, className = '' }) {
  const el = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return gsap.set(el.current, { autoAlpha: 1 })
    gsap.fromTo(el.current, { yPercent: 30, autoAlpha: 0 }, {
      yPercent: -30, autoAlpha: 1, ease: 'none',
      scrollTrigger: { trigger: el.current.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    })
  })
  return (
    <span ref={el} aria-hidden
      className={`text-outline pointer-events-none absolute -top-16 right-0 -z-10 select-none font-display text-[clamp(7rem,18vw,15rem)] font-bold leading-none opacity-0 sm:-right-10 lg:-right-32 ${className}`}>
      {n}
    </span>
  )
}

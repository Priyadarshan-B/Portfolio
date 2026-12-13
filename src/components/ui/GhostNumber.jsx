import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'

/** Giant outlined section index number with smooth scroll parallax. */
export default function GhostNumber({ n, className = '' }) {
  const el = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return gsap.set(el.current, { autoAlpha: 1 })
    gsap.fromTo(
      el.current,
      { yPercent: 28, autoAlpha: 0 },
      {
        yPercent: -28,
        autoAlpha: 1,
        ease: 'none',
        scrollTrigger: { trigger: el.current.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      },
    )
  })
  return (
    <span
      ref={el}
      aria-hidden
      className={`text-outline pointer-events-none absolute -top-14 right-0 -z-10 select-none font-display text-[clamp(6rem,17vw,14rem)] font-bold leading-none opacity-0 sm:-right-8 lg:-right-28 ${className}`}
    >
      {n}
    </span>
  )
}

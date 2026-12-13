import { Fragment, useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../../lib/gsap'

/**
 * Oversized rows of words that slide in opposite directions scrubbed to scroll
 * and lean dynamically with scroll velocity.
 */
export default function ScrollBand({ rows }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const els = gsap.utils.toArray('.band-row')
      els.forEach((el, i) => {
        gsap.fromTo(
          el,
          { xPercent: i % 2 ? -26 : 0 },
          {
            xPercent: i % 2 ? 0 : -26,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
          },
        )
      })
      const skew = gsap.quickTo(els, 'skewX', { duration: 0.55, ease: 'power3' })
      let idle
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (s) => {
          skew(gsap.utils.clamp(-10, 10, s.getVelocity() / -260))
          clearTimeout(idle)
          idle = setTimeout(() => skew(0), 120)
        },
      })
      return () => clearTimeout(idle)
    },
    { scope: root },
  )

  return (
    <div ref={root} aria-hidden className="relative select-none overflow-x-clip border-y border-line/60 bg-bg2/40 py-8 sm:py-14">
      {rows.map((words, r) => (
        <div
          key={r}
          className="band-row flex w-max items-center gap-[3vw] whitespace-nowrap font-display text-[clamp(2.6rem,10vw,9rem)] font-bold uppercase leading-[1.06] tracking-tight will-change-transform"
        >
          {[...words, ...words].map((w, i) => (
            <Fragment key={i}>
              <span className={(i + r) % 2 ? 'text-outline' : 'text-fg'}>{w}</span>
              <span className={`text-[0.35em] ${(i + r) % 2 ? 'text-accent2' : 'text-accent'}`}>✦</span>
            </Fragment>
          ))}
        </div>
      ))}
    </div>
  )
}

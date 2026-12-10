import { Fragment, useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../../lib/gsap'

/**
 * Two rows of oversized words that slide in opposite directions as you scroll
 * (scrubbed) and lean with scroll velocity. One ScrollTrigger drives the skew.
 */
export default function ScrollBand({ rows }) {
  const root = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const els = gsap.utils.toArray('.band-row')
    els.forEach((el, i) => {
      gsap.fromTo(el, { xPercent: i % 2 ? -28 : 0 }, {
        xPercent: i % 2 ? 0 : -28, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
      })
    })
    const skew = gsap.quickTo(els, 'skewX', { duration: 0.6, ease: 'power3' })
    let idle
    ScrollTrigger.create({
      trigger: root.current, start: 'top bottom', end: 'bottom top',
      onUpdate: (s) => { skew(gsap.utils.clamp(-12, 12, s.getVelocity() / -250)); clearTimeout(idle); idle = setTimeout(() => skew(0), 120) },
    })
    return () => clearTimeout(idle)
  }, { scope: root })

  return (
    <div ref={root} aria-hidden className="relative select-none overflow-x-clip py-10 sm:py-16">
      {rows.map((words, r) => (
        <div key={r} className="band-row flex w-max items-center gap-[3vw] whitespace-nowrap font-display text-[clamp(3.2rem,11vw,10rem)] font-bold uppercase leading-[1.05] tracking-tight will-change-transform">
          {[...words, ...words].map((w, i) => (
            <Fragment key={i}>
              <span className={(i + r) % 2 ? 'text-outline' : 'gradient-text'}>{w}</span>
              <span className="text-[0.4em] text-accent2">✦</span>
            </Fragment>
          ))}
        </div>
      ))}
    </div>
  )
}

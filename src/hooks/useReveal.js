import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap'

const variants = {
  up: { y: 48 },
  down: { y: -40 },
  left: { x: -60 },
  right: { x: 60 },
  scale: { scale: 0.88, y: 24 },
  blur: { y: 30, filter: 'blur(12px)' },
}

/**
 * Scroll-reveals every [data-reveal="up|left|right|scale|blur"] inside `scope`.
 * Uses ScrollTrigger.batch (one observer per variant) for cheap, staggered entrances.
 */
export function useReveal(scope, deps = []) {
  useGSAP(
    () => {
      const root = scope.current
      if (!root || prefersReducedMotion()) return
      Object.entries(variants).forEach(([name, from]) => {
        const els = gsap.utils.toArray(root.querySelectorAll(`[data-reveal="${name}"]`))
        if (!els.length) return
        gsap.set(els, { autoAlpha: 0, ...from })
        ScrollTrigger.batch(els, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)',
              duration: 1, stagger: 0.09, ease: 'power3.out', overwrite: true,
              clearProps: 'transform,filter',
            }),
        })
      })
    },
    { scope, dependencies: deps, revertOnUpdate: true },
  )
}

import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap'

const variants = {
  up: { y: 44 },
  down: { y: -36 },
  left: { x: -48 },
  right: { x: 48 },
  scale: { scale: 0.9, y: 20 },
  blur: { y: 24 },
  clip: { clipPath: 'inset(12% 0% 12% 0% round 1.5rem)', y: 24 },
}

/**
 * Scroll-reveals every [data-reveal="up|down|left|right|scale|blur|clip"] inside `scope`.
 * Uses ScrollTrigger.batch for lightweight staggered entrances and ensures jumped-past elements appear.
 */
export function useReveal(scope, deps = []) {
  useGSAP(
    () => {
      const root = scope.current
      if (!root) return
      if (prefersReducedMotion()) {
        gsap.set(root.querySelectorAll('[data-reveal]'), { autoAlpha: 1, clearProps: 'transform,clipPath' })
        return
      }
      Object.entries(variants).forEach(([name, from]) => {
        const els = gsap.utils.toArray(root.querySelectorAll(`[data-reveal="${name}"]`))
        if (!els.length) return
        gsap.set(els, { autoAlpha: 0, ...from })
        const reveal = (batch) =>
          gsap.to(batch, {
            autoAlpha: 1,
            x: 0,
            y: 0,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0% round 1.5rem)',
            duration: 0.9,
            stagger: 0.08,
            ease: 'editorial',
            overwrite: 'auto',
            clearProps: 'transform,clipPath',
          })
        ScrollTrigger.batch(els, {
          start: 'top 92%',
          once: true,
          onEnter: reveal,
          onEnterBack: reveal,
          onLeave: reveal,
        })
      })
    },
    { scope, dependencies: deps, revertOnUpdate: true },
  )
}

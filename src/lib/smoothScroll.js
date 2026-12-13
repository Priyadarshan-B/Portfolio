import Lenis from 'lenis'
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap'

let lenis = null
let tick = null

export function startSmoothScroll() {
  if (lenis || prefersReducedMotion()) return
  lenis = new Lenis({ lerp: 0.095, smoothWheel: true, anchors: false })
  lenis.on('scroll', ScrollTrigger.update)
  tick = (time) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
}

export function stopSmoothScroll() {
  if (!lenis) return
  gsap.ticker.remove(tick)
  lenis.destroy()
  lenis = null
}

// Ref-counted so stacked overlays (modal -> lightbox / command palette) don't unlock each other
let locks = 0
export const lockScroll = () => {
  locks++
  lenis?.stop()
}
export const unlockScroll = () => {
  locks = Math.max(0, locks - 1)
  if (!locks) lenis?.start()
}

export function scrollToTarget(target, opts = {}) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.25, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts })
  } else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    if (el) el.scrollIntoView({ behavior: 'smooth' })
    else if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' })
  }
}

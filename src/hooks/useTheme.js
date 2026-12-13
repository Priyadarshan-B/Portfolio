import { useCallback, useSyncExternalStore } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'

const subscribe = (cb) => {
  const obs = new MutationObserver(cb)
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => obs.disconnect()
}

const getSnapshot = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

function apply(next) {
  document.documentElement.classList.toggle('dark', next === 'dark')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#070709' : '#f4f4f6')
  try {
    localStorage.setItem('theme', next)
  } catch {
    /* storage blocked */
  }
}

/**
 * Switches between dark and light shade palettes (zero gradients) with an
 * animated circular reveal from the toggle button.
 */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, () => 'dark')

  const toggle = useCallback((e) => {
    const next = getSnapshot() === 'dark' ? 'light' : 'dark'
    if (prefersReducedMotion()) return apply(next)

    const r = e?.currentTarget?.getBoundingClientRect?.()
    const x = r ? r.left + r.width / 2 : innerWidth - 40
    const y = r ? r.top + r.height / 2 : 40
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

    if (document.startViewTransition) {
      const vt = document.startViewTransition(() => apply(next))
      vt.ready
        .then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: 680, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' },
          )
        })
        .catch(() => {})
      return
    }

    const wash = document.createElement('div')
    wash.style.cssText = `position:fixed;inset:0;z-index:190;pointer-events:none;background:${next === 'dark' ? '#070709' : '#f4f4f6'}`
    document.body.appendChild(wash)
    gsap
      .timeline({ onComplete: () => wash.remove() })
      .fromTo(wash, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${radius}px at ${x}px ${y}px)`, duration: 0.55, ease: 'power3.inOut', onComplete: () => apply(next) })
      .to(wash, { autoAlpha: 0, duration: 0.35 })
  }, [])

  return { theme, toggle }
}

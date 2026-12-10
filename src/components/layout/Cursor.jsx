import { useRef } from 'react'
import { gsap, useGSAP, isFinePointer } from '../../lib/gsap'

/**
 * Custom dot + ring cursor. The native cursor is hidden only while the custom one is
 * actually on screen (`html.cursor-on`), so the pointer can never "disappear".
 */
export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)

  useGSAP(() => {
    if (!isFinePointer()) return
    const html = document.documentElement
    gsap.set([dot.current, ring.current], { xPercent: -50, yPercent: -50, autoAlpha: 0 })
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.1, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.1, ease: 'power3' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' })

    let visible = false
    const show = () => {
      if (visible) return
      visible = true
      html.classList.add('cursor-on')
      gsap.to([dot.current, ring.current], { autoAlpha: 1, duration: 0.25, overwrite: 'auto' })
    }
    const hide = () => {
      if (!visible) return
      visible = false
      html.classList.remove('cursor-on')
      gsap.to([dot.current, ring.current], { autoAlpha: 0, duration: 0.25, overwrite: 'auto' })
    }

    const move = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return hide()
      show()
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY)
    }
    // hover state animates scale only, so it can never fight with the show/hide opacity
    const over = (e) => {
      const hot = e.target.closest?.('a, button, [role="button"], label, select, [data-cursor]')
      const text = e.target.closest?.('input, textarea, [contenteditable]')
      gsap.to(ring.current, { scale: text ? 0.5 : hot ? 1.9 : 1, duration: 0.35, overwrite: 'auto' })
      gsap.to(dot.current, { scale: hot || text ? 0.4 : 1, duration: 0.25, overwrite: 'auto' })
    }
    // 3D scenes announce hover targets that DOM events can't see
    const hot3d = (e) => gsap.to(ring.current, { scale: e.detail ? 2.2 : 1, duration: 0.35, overwrite: 'auto' })
    window.addEventListener('cursor:hot', hot3d)
    const out = (e) => { if (!e.relatedTarget) hide() } // left the window
    const vis = () => document.hidden && hide()

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', move, { passive: true })
    window.addEventListener('pointerover', over, { passive: true })
    document.addEventListener('mouseout', out)
    window.addEventListener('blur', hide)
    document.addEventListener('visibilitychange', vis)
    return () => {
      html.classList.remove('cursor-on')
      window.removeEventListener('cursor:hot', hot3d)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', move)
      window.removeEventListener('pointerover', over)
      document.removeEventListener('mouseout', out)
      window.removeEventListener('blur', hide)
      document.removeEventListener('visibilitychange', vis)
    }
  })

  return (
    <div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[200] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <div ref={ring} className="fixed left-0 top-0 size-9 rounded-full border border-accent2/80 shadow-[0_0_18px_-2px_var(--accent2)]" />
      <div ref={dot} className="fixed left-0 top-0 size-2 rounded-full bg-accent2 shadow-[0_0_10px_var(--accent2)]" />
    </div>
  )
}

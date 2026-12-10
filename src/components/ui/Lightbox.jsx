import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { lockScroll, unlockScroll } from '../../lib/smoothScroll'

/**
 * Full-screen single-image viewer.
 * Opens by growing out of the clicked image (`origin` = its DOMRect), then supports
 * ←/→ keys, swipe, click-to-zoom with pointer panning, thumbnails and Esc.
 */
export default function Lightbox({ images, index = 0, title = '', origin, onClose }) {
  const root = useRef(null)
  const img = useRef(null)
  const stage = useRef(null)
  const [i, setI] = useState(index)
  const [zoom, setZoom] = useState(false)
  const dir = useRef(0)
  const opened = useRef(false)
  const reduced = prefersReducedMotion()
  const n = images.length

  const close = useCallback(() => {
    const tl = gsap.timeline({ onComplete: onClose })
    tl.to(root.current.querySelectorAll('.lb-ui'), { autoAlpha: 0, duration: reduced ? 0 : 0.2 })
      .to(img.current, { scale: 0.92, autoAlpha: 0, duration: reduced ? 0 : 0.3, ease: 'power2.in' }, 0)
      .to(root.current, { autoAlpha: 0, duration: reduced ? 0 : 0.3 }, 0.1)
  }, [onClose, reduced])

  const go = useCallback((d) => {
    if (n < 2) return
    dir.current = d
    setZoom(false)
    setI((v) => (v + d + n) % n)
  }, [n])

  // first paint: grow from the origin rect
  const onLoad = () => {
    const el = img.current
    if (opened.current) { // image change: directional slide
      if (!reduced) gsap.fromTo(el, { xPercent: dir.current * 8, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.55, ease: 'power3.out' })
      return
    }
    opened.current = true
    gsap.fromTo(root.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: reduced ? 0 : 0.35 })
    gsap.from(root.current.querySelectorAll('.lb-ui'), { autoAlpha: 0, y: 12, stagger: 0.05, duration: reduced ? 0 : 0.5, delay: 0.25 })
    if (!origin || reduced) return
    const r = el.getBoundingClientRect()
    const s = Math.max(origin.width / r.width, 0.05)
    gsap.fromTo(el,
      { x: origin.left + origin.width / 2 - (r.left + r.width / 2), y: origin.top + origin.height / 2 - (r.top + r.height / 2), scale: s, borderRadius: 24 },
      { x: 0, y: 0, scale: 1, borderRadius: 12, duration: 0.75, ease: 'expo.out' })
  }

  // keyboard, scroll lock, focus
  useEffect(() => {
    lockScroll()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const prevFocus = document.activeElement
    root.current?.querySelector('[data-autofocus]')?.focus()
    const key = (e) => {
      // capture phase + stopPropagation: underlying modal / 3D page must not react too
      if (!['Escape', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return
      e.stopPropagation()
      if (e.key === 'Escape') close()
      else go(e.key === 'ArrowRight' ? 1 : -1)
    }
    window.addEventListener('keydown', key, true)
    return () => {
      window.removeEventListener('keydown', key, true)
      unlockScroll()
      document.body.style.overflow = prevOverflow
      prevFocus?.focus?.()
    }
  }, [close, go])

  // preload neighbours
  useEffect(() => {
    if (n < 2) return
    ;[images[(i + 1) % n], images[(i - 1 + n) % n]].forEach((src) => { const im = new Image(); im.src = src })
  }, [i, images, n])

  // zoom + pan
  useEffect(() => {
    const el = img.current
    if (!el) return
    gsap.to(el, { scale: zoom ? 2.2 : 1, x: 0, y: 0, duration: 0.5, ease: 'power3.out' })
    if (!zoom) return
    const qx = gsap.quickTo(el, 'x', { duration: 0.6 }), qy = gsap.quickTo(el, 'y', { duration: 0.6 })
    const move = (e) => {
      const r = stage.current.getBoundingClientRect()
      qx(-((e.clientX - r.left) / r.width - 0.5) * el.offsetWidth * 1.2)
      qy(-((e.clientY - r.top) / r.height - 0.5) * el.offsetHeight * 1.2)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [zoom])

  // swipe
  const start = useRef(null)
  const down = (e) => { start.current = { x: e.clientX, y: e.clientY, t: performance.now() } }
  const up = (e) => {
    const s = start.current
    start.current = null
    if (!s) return
    const dx = e.clientX - s.x, dy = e.clientY - s.y
    if (!zoom && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1)
    else if (Math.abs(dx) < 6 && Math.abs(dy) < 6 && e.target === img.current) setZoom((z) => !z)
  }

  const btn = 'lb-ui grid size-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur transition-colors hover:border-white/50 hover:bg-white/10'

  return createPortal(
    <div ref={root} role="dialog" aria-modal="true" aria-label={`${title} image ${i + 1} of ${n}`} data-lenis-prevent
      className="invisible fixed inset-0 z-[150] flex flex-col bg-[#01040d]/95 text-white backdrop-blur-xl">
      <header className="flex items-center justify-between gap-3 p-3 sm:p-5">
        <p className="lb-ui min-w-0 truncate font-mono text-xs tracking-widest text-white/70">
          <span className="text-white">{String(i + 1).padStart(2, '0')}</span> / {String(n).padStart(2, '0')} <span className="ml-3 hidden sm:inline">{title}</span>
        </p>
        <div className="flex gap-2">
          <button onClick={() => setZoom((z) => !z)} aria-label={zoom ? 'Zoom out' : 'Zoom in'} className={btn}>{zoom ? <ZoomOut size={18} /> : <ZoomIn size={18} />}</button>
          <button data-autofocus onClick={close} aria-label="Close preview" className={btn}><X size={18} /></button>
        </div>
      </header>

      <div ref={stage} onPointerDown={down} onPointerUp={up} onClick={(e) => e.target === e.currentTarget && close()}
        className={`relative flex min-h-0 flex-1 touch-pan-y select-none items-center justify-center overflow-hidden px-3 sm:px-20 ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}>
        <img ref={img} key={images[i]} src={images[i]} alt={`${title} screenshot ${i + 1}`} onLoad={onLoad} draggable={false} decoding="async"
          className="max-h-full max-w-full rounded-xl object-contain shadow-[0_30px_120px_-20px_rgba(60,120,255,.45)] will-change-transform" />
        {n > 1 && (
          <>
            <button onClick={() => go(-1)} aria-label="Previous image" className={`${btn} absolute left-3 top-1/2 -translate-y-1/2 sm:left-6`}><ChevronLeft size={20} /></button>
            <button onClick={() => go(1)} aria-label="Next image" className={`${btn} absolute right-3 top-1/2 -translate-y-1/2 sm:right-6`}><ChevronRight size={20} /></button>
          </>
        )}
      </div>

      {n > 1 && (
        <ul className="lb-ui flex justify-center gap-2 p-3 sm:p-5">
          {images.map((src, k) => (
            <li key={src}>
              <button onClick={() => { dir.current = k > i ? 1 : -1; setZoom(false); setI(k) }} aria-label={`Show image ${k + 1}`} aria-current={k === i || undefined}
                className={`block h-12 w-20 overflow-hidden rounded-lg border transition-all duration-300 sm:h-14 sm:w-24 ${k === i ? 'border-cyan-300 opacity-100' : 'border-white/10 opacity-45 hover:opacity-90'}`}>
                <img src={src} alt="" loading="lazy" decoding="async" className="size-full object-cover object-top" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>,
    document.body,
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { lockScroll, unlockScroll } from '../../lib/smoothScroll'
import SmartImage from './SmartImage'

/**
 * Full-screen single-image viewer.
 * Opens by growing from the clicked thumbnail rect, with keyboard navigation,
 * swipe gestures, pointer-pan zoom, and clean fallback when storage is unconfigured.
 */
export default function Lightbox({ images, index = 0, title = '', origin, onClose }) {
  const root = useRef(null)
  const frame = useRef(null)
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
      .to(frame.current, { scale: 0.92, autoAlpha: 0, duration: reduced ? 0 : 0.28, ease: 'power2.in' }, 0)
      .to(root.current, { autoAlpha: 0, duration: reduced ? 0 : 0.28 }, 0.08)
  }, [onClose, reduced])

  const go = useCallback(
    (d) => {
      if (n < 2) return
      dir.current = d
      setZoom(false)
      setI((v) => (v + d + n) % n)
    },
    [n],
  )

  const animateIn = useCallback(() => {
    const el = frame.current
    if (!el) return
    if (opened.current) {
      if (!reduced) gsap.fromTo(el, { xPercent: dir.current * 8, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.45, ease: 'editorial' })
      return
    }
    opened.current = true
    gsap.fromTo(root.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: reduced ? 0 : 0.3 })
    gsap.from(root.current.querySelectorAll('.lb-ui'), { autoAlpha: 0, y: 12, stagger: 0.04, duration: reduced ? 0 : 0.45, delay: 0.2 })
    if (!origin || reduced) return
    const r = el.getBoundingClientRect()
    if (!r.width) return
    const s = Math.max(origin.width / r.width, 0.05)
    gsap.fromTo(
      el,
      { x: origin.left + origin.width / 2 - (r.left + r.width / 2), y: origin.top + origin.height / 2 - (r.top + r.height / 2), scale: s, borderRadius: 24 },
      { x: 0, y: 0, scale: 1, borderRadius: 12, duration: 0.65, ease: 'expo.out' },
    )
  }, [origin, reduced])

  useEffect(() => {
    animateIn()
  }, [i, animateIn])

  useEffect(() => {
    lockScroll()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const prevFocus = document.activeElement
    root.current?.querySelector('[data-autofocus]')?.focus()
    const key = (e) => {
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

  useEffect(() => {
    if (n < 2) return
    ;[images[(i + 1) % n], images[(i - 1 + n) % n]].filter(Boolean).forEach((src) => {
      const im = new Image()
      im.src = src
    })
  }, [i, images, n])

  useEffect(() => {
    const el = frame.current
    if (!el) return
    gsap.to(el, { scale: zoom ? 2.1 : 1, x: 0, y: 0, duration: 0.45, ease: 'power3.out' })
    if (!zoom) return
    const qx = gsap.quickTo(el, 'x', { duration: 0.55 })
    const qy = gsap.quickTo(el, 'y', { duration: 0.55 })
    const move = (e) => {
      const r = stage.current.getBoundingClientRect()
      qx(-((e.clientX - r.left) / r.width - 0.5) * el.offsetWidth * 1.1)
      qy(-((e.clientY - r.top) / r.height - 0.5) * el.offsetHeight * 1.1)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [zoom])

  const start = useRef(null)
  const down = (e) => {
    start.current = { x: e.clientX, y: e.clientY }
  }
  const up = (e) => {
    const s = start.current
    start.current = null
    if (!s) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    if (!zoom && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1)
    else if (Math.abs(dx) < 6 && Math.abs(dy) < 6 && frame.current?.contains(e.target)) setZoom((z) => !z)
  }

  const btn = 'lb-ui grid size-10 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:border-white/40 hover:bg-white/20 sm:size-11'
  const src = images[i]

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} image ${i + 1} of ${n}`}
      data-lenis-prevent
      className="invisible fixed inset-0 z-[150] flex flex-col bg-[#070914]/95 text-white backdrop-blur-xl"
    >
      <header className="flex items-center justify-between gap-3 p-3 sm:p-5">
        <p className="lb-ui min-w-0 truncate font-mono text-xs tracking-widest text-white/65">
          <span className="text-white">{String(i + 1).padStart(2, '0')}</span> / {String(n).padStart(2, '0')}
          <span className="ml-3 hidden text-white/80 sm:inline">{title}</span>
        </p>
        <div className="flex gap-2">
          <button onClick={() => setZoom((z) => !z)} aria-label={zoom ? 'Zoom out' : 'Zoom in'} className={btn}>
            {zoom ? <ZoomOut size={17} /> : <ZoomIn size={17} />}
          </button>
          <button data-autofocus onClick={close} aria-label="Close preview" className={btn}>
            <X size={17} />
          </button>
        </div>
      </header>

      <div
        ref={stage}
        onPointerDown={down}
        onPointerUp={up}
        onClick={(e) => e.target === e.currentTarget && close()}
        className={`relative flex min-h-0 flex-1 touch-pan-y select-none items-center justify-center overflow-hidden px-3 sm:px-20 ${
          zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'
        }`}
      >
        <div ref={frame} className="max-h-full max-w-full overflow-hidden rounded-xl border border-line bg-bg2 shadow-[0_30px_100px_-20px_rgba(0,0,0,0.95)] will-change-transform">
          {src ? (
            <img
              key={src}
              src={src}
              alt={`${title} screenshot ${i + 1}`}
              draggable={false}
              decoding="async"
              className="max-h-[76svh] max-w-[92vw] object-contain sm:max-w-[78vw]"
            />
          ) : (
            <SmartImage
              src=""
              title={`${title} · View 0${i + 1}`}
              subtitle="Preview"
              className="aspect-[16/10] w-[min(86vw,54rem)]"
            />
          )}
        </div>

        {n > 1 && (
          <>
            <button onClick={() => go(-1)} aria-label="Previous image" className={`${btn} absolute left-3 top-1/2 -translate-y-1/2 sm:left-6`}>
              <ChevronLeft size={20} />
            </button>
            <button onClick={() => go(1)} aria-label="Next image" className={`${btn} absolute right-3 top-1/2 -translate-y-1/2 sm:right-6`}>
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      {n > 1 && (
        <ul className="lb-ui flex justify-center gap-2 overflow-x-auto p-3 sm:p-5">
          {images.map((s, k) => (
            <li key={`${s}-${k}`} className="shrink-0">
              <button
                onClick={() => {
                  dir.current = k > i ? 1 : -1
                  setZoom(false)
                  setI(k)
                }}
                aria-label={`Show image ${k + 1}`}
                aria-current={k === i || undefined}
                className={`block h-12 w-20 overflow-hidden rounded-lg border bg-[#0b0e1e] transition-all duration-300 sm:h-14 sm:w-24 ${
                  k === i ? 'border-[#4f8cff] opacity-100' : 'border-white/15 opacity-50 hover:opacity-95'
                }`}
              >
                <SmartImage src={s} alt="" title={`0${k + 1}`} subtitle="Shot" className="size-full object-cover object-top" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>,
    document.body,
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Expand, X } from 'lucide-react'
import Lightbox from './ui/Lightbox'
import { SocialIcon } from './ui/Icons'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { lockScroll, unlockScroll } from '../lib/smoothScroll'
import { asset } from '../lib/assets'

export default function ProjectModal({ project, onClose }) {
  const root = useRef(null)
  const tl = useRef(null)
  const closeBtn = useRef(null)
  const [shot, setShot] = useState(0)
  const [viewer, setViewer] = useState(null)

  useGSAP(() => {
    const reduced = prefersReducedMotion()
    tl.current = gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo('.pm-backdrop', { autoAlpha: 0 }, { autoAlpha: 1, duration: reduced ? 0 : 0.4, ease: 'power2.out' })
      .fromTo('.pm-panel', { y: reduced ? 0 : 80, scale: reduced ? 1 : 0.94, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: reduced ? 0 : 0.8 }, 0.05)
      .from('.pm-in', { y: reduced ? 0 : 24, autoAlpha: 0, stagger: 0.06, duration: reduced ? 0 : 0.7 }, 0.25)
  }, { scope: root })

  const close = useCallback(() => {
    if (!tl.current) return onClose()
    tl.current.timeScale(1.8).eventCallback('onReverseComplete', onClose).reverse()
  }, [onClose])

  useEffect(() => {
    lockScroll()
    document.body.style.overflow = 'hidden'
    const prev = document.activeElement
    closeBtn.current?.focus()
    const key = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'Tab') {
        const f = root.current.querySelectorAll('a[href], button, [tabindex="0"]')
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      unlockScroll()
      document.body.style.overflow = ''
      prev?.focus?.()
    }
  }, [close])

  const p = project
  const swap = (i) => {
    if (i === shot) return
    gsap.fromTo('.pm-shot', { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 0.6 })
    setShot(i)
  }

  return (
    <div ref={root} className="fixed inset-0 z-[85] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={p.title}>
      <div className="pm-backdrop absolute inset-0 bg-black/70 backdrop-blur-md" onClick={close} />
      <div data-lenis-prevent className="pm-panel glass relative max-h-[94svh] w-full max-w-5xl overflow-y-auto overscroll-contain rounded-t-[2rem] bg-bg/90 sm:rounded-[2rem]">
        <button ref={closeBtn} onClick={close} aria-label="Close project" className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full border border-line bg-bg/80 backdrop-blur transition-colors hover:border-accent">
          <X size={18} />
        </button>

        <div className="grid gap-0 lg:grid-cols-[1.1fr_1fr]">
          <div className="pm-in p-4 sm:p-6">
            <button onClick={(e) => setViewer({ origin: e.currentTarget.getBoundingClientRect() })} aria-label="Open full-size preview"
              className="group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line bg-card">
              <img key={p.images[shot]} src={asset(p.images[shot])} alt={`${p.title} screenshot ${shot + 1}`} className="pm-shot size-full object-cover object-top transition-transform duration-700 group-hover:scale-105" decoding="async" />
              <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs text-white backdrop-blur"><Expand size={13} /> Full preview</span>
            </button>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {p.images.map((img, i) => (
                <button key={img} onClick={() => swap(i)} aria-label={`Show screenshot ${i + 1}`} aria-pressed={shot === i}
                  className={`aspect-[16/10] overflow-hidden rounded-xl border transition-all ${shot === i ? 'border-accent opacity-100 ring-2 ring-accent/40' : 'border-line opacity-60 hover:opacity-100'}`}>
                  <img src={asset(img)} alt="" loading="lazy" decoding="async" className="size-full object-cover object-top" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-5 p-5 sm:p-8 lg:pl-2">
            <div className="pm-in">
              <span className="eyebrow">{p.role}</span>
              <h3 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{p.description}</p>
            </div>
            <ul className="pm-in flex flex-wrap gap-2">
              {p.tech.map((t) => <li key={t} className="rounded-full border border-line bg-card px-3 py-1 text-xs font-medium">{t}</li>)}
            </ul>
            <div className="pm-in grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-card p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">Challenge</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.challenges}</p>
              </div>
              <div className="rounded-2xl border border-line bg-card p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">Solution</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.solutions}</p>
              </div>
            </div>
            <ul className="pm-in space-y-1.5 text-sm text-muted">
              {p.features.map((f) => <li key={f} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-accent2" />{f}</li>)}
            </ul>
            <div className="pm-in mt-auto flex flex-wrap gap-3 pt-2">
              {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Live demo <ArrowUpRight size={16} /></a>}
              {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost"><SocialIcon id="github" /> Source</a>}
            </div>
          </div>
        </div>
      </div>
      {viewer && <Lightbox images={p.images.map(asset)} index={shot} title={p.title} origin={viewer.origin} onClose={() => setViewer(null)} />}
    </div>
  )
}

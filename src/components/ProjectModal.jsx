import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Expand, X } from 'lucide-react'
import Lightbox from './ui/Lightbox'
import SmartImage from './ui/SmartImage'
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

  useGSAP(
    () => {
      const reduced = prefersReducedMotion()
      tl.current = gsap
        .timeline({ defaults: { ease: 'editorial' } })
        .fromTo('.pm-backdrop', { autoAlpha: 0 }, { autoAlpha: 1, duration: reduced ? 0 : 0.35, ease: 'power2.out' })
        .fromTo(
          '.pm-panel',
          { y: reduced ? 0 : 64, scale: reduced ? 1 : 0.95, autoAlpha: 0 },
          { y: 0, scale: 1, autoAlpha: 1, duration: reduced ? 0 : 0.65 },
          0.04,
        )
        .from('.pm-in', { y: reduced ? 0 : 20, autoAlpha: 0, stagger: 0.05, duration: reduced ? 0 : 0.55 }, 0.2)
    },
    { scope: root },
  )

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
        const f = root.current?.querySelectorAll('a[href], button, [tabindex="0"]')
        if (!f?.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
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
    gsap.fromTo('.pm-shot', { autoAlpha: 0, scale: 1.03 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'editorial' })
    setShot(i)
  }

  return (
    <div ref={root} className="fixed inset-0 z-[85] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={p.title}>
      <div className="pm-backdrop absolute inset-0 bg-black/80 backdrop-blur-md" onClick={close} />
      <div data-lenis-prevent className="pm-panel glass relative max-h-[92dvh] w-full max-w-5xl overflow-y-auto overscroll-contain rounded-t-[2rem] bg-bg2 sm:rounded-[2rem]">
        <button
          ref={closeBtn}
          onClick={close}
          aria-label="Close project"
          className="sticky float-right right-4 top-4 z-10 m-4 grid size-10 place-items-center rounded-full border border-line bg-surface text-fg transition-colors hover:border-line-strong sm:absolute sm:m-0"
        >
          <X size={18} />
        </button>

        <div className="grid gap-0 lg:grid-cols-[1.1fr_1fr]">
          <div className="pm-in p-4 sm:p-6">
            <button
              onClick={(e) => setViewer({ origin: e.currentTarget.getBoundingClientRect() })}
              aria-label="Open full-size preview"
              className="group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line bg-bg"
            >
              <div key={p.images[shot]} className="pm-shot size-full">
                <SmartImage
                  src={asset(p.images[shot])}
                  alt={`${p.title} screenshot ${shot + 1}`}
                  title={`${p.title} · 0${shot + 1}`}
                  subtitle={p.role}
                  tags={p.tech}
                  className="size-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full border border-line bg-bg/90 px-3 py-1.5 text-xs text-fg">
                <Expand size={13} /> Full preview
              </span>
            </button>

            <div className="mt-3 grid grid-cols-4 gap-2">
              {p.images.map((img, i) => (
                <button
                  key={img}
                  onClick={() => swap(i)}
                  aria-label={`Show screenshot ${i + 1}`}
                  aria-pressed={shot === i}
                  className={`aspect-[16/10] overflow-hidden rounded-xl border bg-surface transition-all ${
                    shot === i ? 'border-accent opacity-100 ring-1 ring-accent' : 'border-line opacity-55 hover:opacity-100'
                  }`}
                >
                  <SmartImage src={asset(img)} alt="" title={`0${i + 1}`} subtitle="Shot" className="size-full object-cover object-top" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-5 p-5 sm:p-8 lg:pl-2">
            <div className="pm-in pr-10">
              <span className="eyebrow">{p.role}</span>
              <h3 className="mt-4 font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-shade sm:text-base">{p.description}</p>
            </div>

            <ul className="pm-in flex flex-wrap gap-1.5">
              {p.tech.map((t) => (
                <li key={t} className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-shade">
                  {t}
                </li>
              ))}
            </ul>

            <div className="pm-in grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-rose/25 bg-rose/5 p-4">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-rose">Challenge</p>
                <p className="mt-2 text-sm leading-relaxed text-shade">{p.challenges}</p>
              </div>
              <div className="rounded-2xl border border-emerald/25 bg-emerald/5 p-4">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald">Solution</p>
                <p className="mt-2 text-sm leading-relaxed text-shade">{p.solutions}</p>
              </div>
            </div>

            <ul className="pm-in space-y-1.5 text-sm text-shade">
              {p.features.map((f) => (
                <li key={f} className="flex items-center gap-2.5">
                  <span className="size-1.5 rounded-full bg-accent2" />
                  {f}
                </li>
              ))}
            </ul>

            <div className="pm-in mt-auto flex flex-wrap gap-3 pt-2">
              {p.live && (
                <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  Live demo <ArrowUpRight size={16} />
                </a>
              )}
              {p.github && (
                <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  <SocialIcon id="github" /> Source
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {viewer && <Lightbox images={p.images.map(asset)} index={shot} title={p.title} origin={viewer.origin} onClose={() => setViewer(null)} />}
    </div>
  )
}

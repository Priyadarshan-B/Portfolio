import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Expand, FileText, Orbit } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Flip, gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { useReveal } from '../hooks/useReveal'
import SectionHeading from '../components/ui/SectionHeading'
import ProjectModal from '../components/ProjectModal'
import Lightbox from '../components/ui/Lightbox'
import SmartImage from '../components/ui/SmartImage'
import { SocialIcon } from '../components/ui/Icons'
import { projects, sectors } from '../data/projects'
import { asset } from '../lib/assets'
import { scrollToTarget } from '../lib/smoothScroll'

const filters = [{ id: 'all', label: 'All work' }, ...Object.entries(sectors).map(([id, s]) => ({ id, label: s.label }))]
const pad = (n) => String(n).padStart(2, '0')
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/**
 * Scroll-driven showcase: sticky monochrome frame on desktop swaps cleanly via clip-wipe
 * as stories scroll into view. Supports GSAP Flip filtering and mobile card previews.
 */
export default function Projects() {
  const root = useRef(null)
  const screen = useRef(null)
  const storiesRef = useRef(null)
  const flipState = useRef(null)
  const [filter, setFilter] = useState('all')
  const [active, setActive] = useState(0)
  const [selected, setSelected] = useState(null)
  const [viewer, setViewer] = useState(null)
  useReveal(root)

  const list = useMemo(() => projects.filter((p) => filter === 'all' || p.sector === filter), [filter])
  const safeIdx = Math.min(active, Math.max(0, list.length - 1))
  const cur = list[safeIdx]

  // Allow CommandPalette to open a specific project case study directly
  useEffect(() => {
    const onOpen = (e) => {
      if (e.detail) setSelected(e.detail)
    }
    window.addEventListener('portfolio:open-project', onOpen)
    return () => window.removeEventListener('portfolio:open-project', onOpen)
  }, [])

  const choose = (id) => {
    if (id === filter) return
    if (!prefersReducedMotion() && storiesRef.current) {
      flipState.current = Flip.getState(storiesRef.current.querySelectorAll('.pj-story'))
    }
    setFilter(id)
    setActive(0)
  }

  useLayoutEffect(() => {
    if (!flipState.current || prefersReducedMotion()) return
    const state = flipState.current
    flipState.current = null
    Flip.from(state, {
      duration: 0.55,
      ease: 'editorial',
      stagger: 0.03,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'editorial' }),
    })
  }, [filter])

  // Track which story is centered + animate story cards in
  useGSAP(
    () => {
      const stories = gsap.utils.toArray('.pj-story')
      stories.forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (s) => s.isActive && setActive(i),
        })
        if (prefersReducedMotion()) return
        gsap.from(el.querySelectorAll('.pj-in'), {
          y: 36,
          autoAlpha: 0,
          stagger: 0.06,
          duration: 0.85,
          ease: 'editorial',
          scrollTrigger: { trigger: el, start: 'top 82%', once: true },
        })
        const line = el.querySelector('.pj-line')
        if (line) {
          gsap.from(line, {
            scaleX: 0,
            duration: 1.1,
            ease: 'power3.inOut',
            scrollTrigger: { trigger: el, start: 'top 84%', once: true },
          })
        }
      })
      ScrollTrigger.refresh()
    },
    { scope: root, dependencies: [filter], revertOnUpdate: true },
  )

  // Velocity skew + tilt on desktop sticky screen
  useGSAP(
    () => {
      if (prefersReducedMotion() || !screen.current) return
      const skew = gsap.quickTo(screen.current, 'skewY', { duration: 0.45, ease: 'power3' })
      const rot = gsap.quickTo(screen.current, 'rotationX', { duration: 0.7, ease: 'power3' })
      let idle
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (s) => {
          const v = gsap.utils.clamp(-3, 3, s.getVelocity() / -420)
          skew(v)
          rot(v * 1.4)
          clearTimeout(idle)
          idle = setTimeout(() => {
            skew(0)
            rot(0)
          }, 120)
        },
      })
      return () => clearTimeout(idle)
    },
    { scope: root },
  )

  // Clip-wipe screen swap + scramble counter
  useGSAP(
    () => {
      if (!cur) return
      const shots = gsap.utils.toArray('.pj-shot')
      const next = shots.find((s) => s.dataset.id === String(cur.id))
      if (!next) return
      const reduced = prefersReducedMotion()
      shots.forEach((s) => {
        if (s !== next) gsap.to(s, { autoAlpha: 0, duration: reduced ? 0 : 0.45, delay: 0.2, overwrite: true })
      })
      gsap.fromTo(
        next,
        { autoAlpha: 1, clipPath: 'inset(100% 0% 0% 0%)', scale: 1.12 },
        { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: reduced ? 0 : 0.9, ease: 'expo.inOut', overwrite: true },
      )
      if (reduced) return
      gsap.to('.pj-count', {
        duration: 0.55,
        scrambleText: { text: pad(safeIdx + 1), chars: '0123456789', speed: 0.8 },
      })
      gsap.fromTo('.pj-meta', { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.04, ease: 'editorial' })
    },
    { scope: root, dependencies: [cur?.id, filter] },
  )

  const openViewer = (p, idx, e) => setViewer({ p, idx, origin: e.currentTarget.getBoundingClientRect() })
  const closeModal = useCallback(() => setSelected(null), [setSelected])
  const closeViewer = useCallback(() => setViewer(null), [setViewer])
  const sectorTone = cur ? sectors[cur.sector].shade : 'var(--accent)'

  const jumpToStory = (index) => {
    const el = storiesRef.current?.querySelectorAll('.pj-story')?.[index]
    if (el) scrollToTarget(el, { offset: -120 })
  }

  return (
    <section id="projects" ref={root} className="section">
      <div className="container-x">
        <SectionHeading
          index="06"
          eyebrow="Selected work"
          title="Projects that"
          accent="make an impact"
          text="Scroll through the stories — tap the screen for a full-size preview or open a case study for challenges and solutions."
        />

        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 sm:mb-12" data-reveal="up">
          <div className="flex flex-wrap gap-1 rounded-full border border-line bg-surface p-1" role="tablist" aria-label="Filter projects">
            {filters.map((f) => (
              <button
                key={f.id}
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => choose(f.id)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-300 sm:px-4 sm:py-2 sm:text-sm ${
                  filter === f.id ? 'bg-accent text-bg font-semibold' : 'text-muted hover:text-fg'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">{pad(list.length)} projects</p>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-14">
          {/* Sticky preview screen (desktop) */}
          <div className="hidden lg:block">
            <div className="sticky top-0 flex h-svh flex-col justify-center py-20 [perspective:1400px]">
              <button
                ref={screen}
                onClick={(e) => cur && openViewer(cur, 0, e)}
                aria-label={`Preview ${cur?.title} full size`}
                className="group relative block w-full overflow-hidden rounded-[1.75rem] border border-line bg-bg2 text-left shadow-[0_36px_100px_-36px_rgba(0,0,0,0.95)] transition-colors duration-500 hover:border-line-strong will-change-transform"
              >
                <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-3">
                  <span className="size-2.5 rounded-full bg-rose" />
                  <span className="size-2.5 rounded-full bg-amber" />
                  <span className="size-2.5 rounded-full bg-emerald" />
                  <span className="pj-meta ml-3 truncate rounded-full border border-line bg-bg px-3 py-1 font-mono text-[11px] text-shade">
                    priyan.dev/work/{cur && slug(cur.title)}
                  </span>
                </div>

                <div className="relative aspect-[16/10] overflow-hidden bg-bg">
                  {list.map((p, i) => (
                    <div
                      key={p.id}
                      data-id={p.id}
                      className={`pj-shot absolute inset-0 size-full ${i === 0 ? '' : 'invisible'}`}
                    >
                      <SmartImage
                        src={asset(p.images[0])}
                        alt={`${p.title} preview`}
                        title={p.title}
                        subtitle={sectors[p.sector].label}
                        tags={p.tech}
                        loading={i < 2 ? 'eager' : 'lazy'}
                        className="size-full object-cover object-top transition-[filter] duration-500 group-hover:brightness-105"
                      />
                    </div>
                  ))}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-bg/80" />
                  <span className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full border border-line bg-bg/90 px-3.5 py-2 text-xs font-medium text-fg opacity-0 transition-opacity duration-400 group-hover:opacity-100">
                    <Expand size={14} /> Full preview
                  </span>
                  <p className="absolute bottom-3 left-5 font-display text-5xl font-bold leading-none text-fg">
                    <span className="pj-count tabular-nums">01</span>
                    <span className="text-xl text-muted"> / {pad(list.length)}</span>
                  </p>
                </div>
              </button>

              {cur && (
                <div className="mt-5 flex items-center justify-between gap-4">
                  <ul className="flex gap-2">
                    {cur.images.map((img, k) => (
                      <li key={img} className="pj-meta">
                        <button
                          onClick={(e) => openViewer(cur, k, e)}
                          aria-label={`Preview screenshot ${k + 1}`}
                          className="block h-14 w-24 overflow-hidden rounded-xl border border-line bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-line-strong"
                        >
                          <SmartImage
                            src={asset(img)}
                            alt=""
                            title={`0${k + 1}`}
                            subtitle={cur.title}
                            className="size-full object-cover object-top"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <ol className="flex gap-1.5" aria-label="Jump to project">
                    {list.map((p, i) => (
                      <li key={p.id}>
                        <button
                          onClick={() => jumpToStory(i)}
                          aria-label={`Jump to ${p.title}`}
                          className={`h-1.5 rounded-full transition-all duration-400 ${
                            i === safeIdx ? 'w-8' : 'w-2 bg-line-strong/40 hover:bg-shade'
                          }`}
                          style={i === safeIdx ? { backgroundColor: sectorTone } : undefined}
                        />
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>

          {/* Stories */}
          <ol ref={storiesRef} className="space-y-6 lg:space-y-0 lg:py-[18svh]">
            {list.map((p, i) => {
              const c = sectors[p.sector].shade
              const on = i === safeIdx
              return (
                <li
                  key={p.id}
                  className={`pj-story flex flex-col justify-center rounded-3xl border border-line bg-card p-5 transition-opacity duration-500 sm:p-7 lg:min-h-[68svh] lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 ${
                    on ? '' : 'lg:opacity-40'
                  }`}
                >
                  <div className="pj-in flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em]">
                    <span className="text-muted">{pad(i + 1)}</span>
                    <span className="pj-line h-px w-10 origin-left" style={{ backgroundColor: c }} />
                    <span className="whitespace-nowrap" style={{ color: c }}>
                      {sectors[p.sector].label}
                    </span>
                    <span className="hidden truncate text-muted sm:inline">· {p.role}</span>
                  </div>

                  {/* Inline image preview on mobile & tablet */}
                  <button
                    onClick={(e) => openViewer(p, 0, e)}
                    aria-label={`Preview ${p.title} full size`}
                    className="pj-in group relative mt-4 block aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line bg-bg2 lg:hidden"
                  >
                    <SmartImage
                      src={asset(p.images[0])}
                      alt={`${p.title} preview`}
                      title={p.title}
                      subtitle={sectors[p.sector].label}
                      tags={p.tech}
                      className="size-full object-cover object-top"
                    />
                    <span className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full border border-line bg-bg/90 text-fg">
                      <Expand size={15} />
                    </span>
                  </button>

                  <h3 className="pj-in mt-5 font-display text-3xl font-bold leading-[1.04] tracking-tight text-fg sm:text-4xl xl:text-5xl">
                    {p.title}
                  </h3>
                  <p className="pj-in mt-2.5 text-base font-medium sm:text-lg" style={{ color: c }}>
                    {p.tagline}
                  </p>
                  <p className="pj-in mt-3.5 max-w-xl text-sm leading-relaxed text-shade sm:text-base">{p.description}</p>
                  <ul className="pj-in mt-4 flex flex-wrap gap-1.5">
                    {p.tech.map((t) => (
                      <li key={t} className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-shade">
                        {t}
                      </li>
                    ))}
                  </ul>
                  <div className="pj-in mt-6 flex flex-wrap items-center gap-2.5">
                    <button onClick={() => setSelected(p)} className="btn btn-primary !py-2.5 sm:!py-3">
                      <FileText size={15} /> Case study
                    </button>
                    {p.live && (
                      <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !py-2.5 sm:!py-3">
                        Live <ArrowUpRight size={15} />
                      </a>
                    )}
                    {p.github && (
                      <a
                        href={p.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${p.title} source code`}
                        className="btn btn-ghost !px-4 !py-2.5 sm:!py-3"
                      >
                        <SocialIcon id="github" />
                      </a>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>

        <Link
          to="/universe"
          data-reveal="up"
          className="glass spot group relative mt-14 flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl bg-bg2 p-7 sm:mt-16 sm:flex-row sm:items-center sm:p-10"
        >
          <div className="relative">
            <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Interactive 3D experience</span>
            <h3 className="mt-2 font-display text-2xl font-bold text-fg sm:text-3xl">
              Explore them in a <span className="shade-text">3D universe</span>
            </h3>
            <p className="mt-2 max-w-xl text-sm text-shade sm:text-base">
              Suit up and inspect every project as a planet through an astronaut&apos;s visor — fly between worlds and dive into the details.
            </p>
          </div>
          <span className="btn btn-primary relative shrink-0" style={{ borderColor: sectorTone }}>
            <Orbit size={17} /> Enter the universe
          </span>
        </Link>
      </div>

      {selected && <ProjectModal project={selected} onClose={closeModal} />}
      {viewer && <Lightbox images={viewer.p.images.map(asset)} index={viewer.idx} title={viewer.p.title} origin={viewer.origin} onClose={closeViewer} />}
    </section>
  )
}

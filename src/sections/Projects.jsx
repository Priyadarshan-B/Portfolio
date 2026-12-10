import { useCallback, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Expand, FileText, Orbit } from 'lucide-react'
import { Link } from 'react-router-dom'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { useReveal } from '../hooks/useReveal'
import SectionHeading from '../components/ui/SectionHeading'
import ProjectModal from '../components/ProjectModal'
import Lightbox from '../components/ui/Lightbox'
import { SocialIcon } from '../components/ui/Icons'
import { projects, sectors } from '../data/projects'
import { asset } from '../lib/assets'

const filters = [{ id: 'all', label: 'All work' }, ...Object.entries(sectors).map(([id, s]) => ({ id, label: s.label }))]
const pad = (n) => String(n).padStart(2, '0')
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/**
 * Scroll-driven showcase: a sticky "screen" on the left swaps (clip-wipe) to whichever
 * project story is centred on the right. Screen skews with scroll velocity and glows
 * in the sector colour. Mobile falls back to inline images per story.
 */
export default function Projects() {
  const root = useRef(null)
  const screen = useRef(null)
  const [filter, setFilter] = useState('all')
  const [active, setActive] = useState(0)
  const [selected, setSelected] = useState(null)
  const [viewer, setViewer] = useState(null)
  useReveal(root)

  const list = useMemo(() => projects.filter((p) => filter === 'all' || p.sector === filter), [filter])
  const cur = list[Math.min(active, list.length - 1)]

  const choose = (id) => {
    if (id === filter) return
    setFilter(id)
    setActive(0)
  }

  // which story is in the middle of the viewport + stories' entrance
  useGSAP(() => {
    const stories = gsap.utils.toArray('.pj-story')
    stories.forEach((el, i) => {
      ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && setActive(i) })
      if (prefersReducedMotion()) return
      gsap.from(el.querySelectorAll('.pj-in'), {
        y: 50, autoAlpha: 0, stagger: 0.07, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 78%', once: true },
      })
      gsap.from(el.querySelector('.pj-line'), { scaleX: 0, duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 80%', once: true } })
    })
    ScrollTrigger.refresh()
  }, { scope: root, dependencies: [filter], revertOnUpdate: true })

  // velocity skew + tilt of the sticky screen (one quickTo, clamped)
  useGSAP(() => {
    if (prefersReducedMotion() || !screen.current) return
    const skew = gsap.quickTo(screen.current, 'skewY', { duration: 0.5, ease: 'power3' })
    const rot = gsap.quickTo(screen.current, 'rotationX', { duration: 0.8, ease: 'power3' })
    let idle
    ScrollTrigger.create({
      trigger: root.current, start: 'top bottom', end: 'bottom top',
      onUpdate: (s) => {
        const v = gsap.utils.clamp(-3.5, 3.5, s.getVelocity() / -400)
        skew(v); rot(v * 1.6)
        clearTimeout(idle); idle = setTimeout(() => { skew(0); rot(0) }, 120)
      },
    })
    return () => clearTimeout(idle)
  }, { scope: root })

  // screen swap: clip-wipe the new shot in, counter scramble
  useGSAP(() => {
    if (!cur) return
    const shots = gsap.utils.toArray('.pj-shot')
    const next = shots.find((s) => s.dataset.id === String(cur.id))
    if (!next) return
    const reduced = prefersReducedMotion()
    shots.forEach((s) => { if (s !== next) gsap.to(s, { autoAlpha: 0, duration: reduced ? 0 : 0.6, delay: 0.25, overwrite: true }) })
    gsap.fromTo(next, { autoAlpha: 1, clipPath: 'inset(100% 0% 0% 0%)', scale: 1.18 }, {
      clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: reduced ? 0 : 1.1, ease: 'expo.inOut', overwrite: true,
    })
    if (reduced) return
    gsap.to('.pj-count', { duration: 0.6, scrambleText: { text: pad(Math.min(active, list.length - 1) + 1), chars: '0123456789', speed: 0.8 } })
    gsap.fromTo('.pj-meta', { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: 'power3.out' })
  }, { scope: root, dependencies: [cur?.id, filter] })

  const openViewer = (p, idx, e) => setViewer({ p, idx, origin: e.currentTarget.getBoundingClientRect() })
  const closeModal = useCallback(() => setSelected(null), [])
  const closeViewer = useCallback(() => setViewer(null), [])
  const color = cur ? sectors[cur.sector].color : 'var(--accent)'

  return (
    <section id="projects" ref={root} className="section">
      <div className="container-x">
        <SectionHeading index="06" eyebrow="Selected work" title="Projects that" accent="make an impact" text="Scroll through the stories — tap the screen for a full-size preview or open a case study for challenges and solutions." />

        <div className="mb-12 flex flex-wrap items-center justify-between gap-4" data-reveal="up">
          <div className="flex flex-wrap gap-1 rounded-full border border-line bg-card p-1 backdrop-blur" role="tablist" aria-label="Filter projects">
            {filters.map((f) => (
              <button key={f.id} role="tab" aria-selected={filter === f.id} onClick={() => choose(f.id)}
                className={`relative rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${filter === f.id ? 'bg-fg text-bg' : 'text-muted hover:text-fg'}`}>
                {f.label}
              </button>
            ))}
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">{pad(list.length)} projects</p>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] lg:gap-16">
          {/* sticky screen (desktop) */}
          <div className="hidden lg:block">
            <div className="sticky top-0 flex h-svh flex-col justify-center py-24 [perspective:1400px]">
              <button ref={screen} onClick={(e) => cur && openViewer(cur, 0, e)} aria-label={`Preview ${cur?.title} full size`}
                className="group relative block w-full overflow-hidden rounded-[1.75rem] border border-line bg-card text-left shadow-[0_40px_120px_-40px_var(--pj)] transition-shadow duration-700 will-change-transform"
                style={{ '--pj': color }}>
                <div className="flex items-center gap-2 border-b border-line bg-bg/60 px-4 py-3 backdrop-blur">
                  <span className="size-2.5 rounded-full bg-rose-400/80" /><span className="size-2.5 rounded-full bg-amber-300/80" /><span className="size-2.5 rounded-full bg-emerald-400/80" />
                  <span className="pj-meta ml-3 truncate rounded-full bg-card px-3 py-1 font-mono text-[11px] text-muted">priyan.dev/work/{cur && slug(cur.title)}</span>
                </div>
                <div className="relative aspect-[16/10] overflow-hidden">
                  {list.map((p, i) => (
                    <img key={p.id} data-id={p.id} src={asset(p.images[0])} alt={`${p.title} preview`} width="1280" height="800"
                      loading={i < 2 ? 'eager' : 'lazy'} decoding="async"
                      className={`pj-shot absolute inset-0 size-full object-cover object-top transition-[filter] duration-500 group-hover:brightness-110 ${i === 0 ? '' : 'invisible'}`} />
                  ))}
                  <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-transparent" />
                  <span className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-black/55 px-3.5 py-2 text-xs font-medium text-white opacity-0 backdrop-blur transition-all duration-500 group-hover:opacity-100">
                    <Expand size={14} /> Full preview
                  </span>
                  <p className="absolute bottom-3 left-5 font-display text-6xl font-bold leading-none text-white drop-shadow-lg">
                    <span className="pj-count">01</span><span className="text-2xl text-white/60"> / {pad(list.length)}</span>
                  </p>
                </div>
              </button>

              {cur && (
                <div className="mt-5 flex items-center justify-between gap-4">
                  <ul className="flex gap-2">
                    {cur.images.map((img, k) => (
                      <li key={img} className="pj-meta">
                        <button onClick={(e) => openViewer(cur, k, e)} aria-label={`Preview screenshot ${k + 1}`}
                          className="block h-14 w-24 overflow-hidden rounded-xl border border-line transition-all duration-300 hover:-translate-y-1 hover:border-accent">
                          <img src={asset(img)} alt="" loading="lazy" decoding="async" className="size-full object-cover object-top" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <ol className="flex gap-1.5" aria-hidden>
                    {list.map((p, i) => (
                      <li key={p.id} className={`h-1 rounded-full transition-all duration-500 ${i === active ? 'w-8' : 'w-2 bg-line'}`} style={i === active ? { background: color } : undefined} />
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>

          {/* stories */}
          <ol className="lg:py-[20svh]">
            {list.map((p, i) => {
              const c = sectors[p.sector].color
              const on = i === active
              return (
                <li key={p.id} className={`pj-story flex flex-col justify-center py-10 transition-opacity duration-500 lg:min-h-[70svh] lg:py-0 ${on ? '' : 'lg:opacity-35'}`}>
                  <div className="pj-in flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em]">
                    <span className="text-muted">{pad(i + 1)}</span>
                    <span className="pj-line h-px w-10 origin-left" style={{ background: c }} />
                    <span className="whitespace-nowrap" style={{ color: c }}>{sectors[p.sector].label}</span>
                    <span className="hidden truncate text-muted sm:inline">· {p.role}</span>
                  </div>

                  {/* inline image on mobile / tablet */}
                  <button onClick={(e) => openViewer(p, 0, e)} aria-label={`Preview ${p.title} full size`}
                    className="pj-in group relative mt-5 block overflow-hidden rounded-2xl border border-line lg:hidden">
                    <img src={asset(p.images[0])} alt={`${p.title} preview`} width="1280" height="800" loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover object-top" />
                    <span className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-black/55 text-white backdrop-blur"><Expand size={16} /></span>
                  </button>

                  <h3 className="pj-in mt-5 font-display text-4xl font-bold leading-[1.02] tracking-tight sm:text-5xl xl:text-6xl">{p.title}</h3>
                  <p className="pj-in mt-3 text-lg font-medium" style={{ color: c }}>{p.tagline}</p>
                  <p className="pj-in mt-4 max-w-xl leading-relaxed text-muted">{p.description}</p>
                  <ul className="pj-in mt-5 flex flex-wrap gap-1.5">
                    {p.tech.map((t) => <li key={t} className="rounded-full border border-line bg-card px-3 py-1 text-xs">{t}</li>)}
                  </ul>
                  <div className="pj-in mt-7 flex flex-wrap items-center gap-2">
                    <button onClick={() => setSelected(p)} className="btn btn-primary !py-3"><FileText size={16} /> Case study</button>
                    {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !py-3">Live <ArrowUpRight size={16} /></a>}
                    {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} source code`} className="btn btn-ghost !px-4 !py-3"><SocialIcon id="github" /></a>}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>

        <Link to="/universe" data-reveal="up" className="glass group relative mt-16 flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl p-8 sm:flex-row sm:items-center sm:p-10">
          <div className="absolute -right-10 -top-16 size-64 rounded-full bg-linear-to-br from-accent via-accent3 to-accent2 opacity-30 blur-3xl transition-opacity duration-700 group-hover:opacity-60" />
          <div className="relative">
            <h3 className="font-display text-2xl font-bold sm:text-3xl">Explore them in a <span className="gradient-text">3D universe</span></h3>
            <p className="mt-2 max-w-xl text-muted">Suit up and see every project as a planet through an astronaut&apos;s visor — fly between worlds and dive into the details.</p>
          </div>
          <span className="btn btn-primary relative shrink-0"><Orbit size={18} /> Enter the universe</span>
        </Link>
      </div>

      {selected && <ProjectModal project={selected} onClose={closeModal} />}
      {viewer && <Lightbox images={viewer.p.images.map(asset)} index={viewer.idx} title={viewer.p.title} origin={viewer.origin} onClose={closeViewer} />}
    </section>
  )
}

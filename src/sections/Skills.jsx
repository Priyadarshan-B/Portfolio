import { useLayoutEffect, useRef, useState } from 'react'
import { useReveal } from '../hooks/useReveal'
import SectionHeading from '../components/ui/SectionHeading'
import Marquee from '../components/ui/Marquee'
import { skillGroups } from '../data/profile'
import { Flip, gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'

const all = skillGroups.flatMap((g) => g.items)
const half = Math.ceil(all.length / 2)
const tabs = ['All', ...skillGroups.map((g) => g.title)]

function SkillIcon({ src, name, invert, size = 22 }) {
  const [err, setErr] = useState(false)
  if (err) {
    return (
      <span
        style={{ width: size, height: size }}
        className="grid shrink-0 place-items-center rounded-md border border-line bg-bg2 font-mono text-[10px] font-bold text-shade"
      >
        {name.slice(0, 2).toUpperCase()}
      </span>
    )
  }
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setErr(true)}
      className={`shrink-0 object-contain ${invert ? 'dark:invert' : ''}`}
      style={{ width: size, height: size }}
    />
  )
}

const Pill = ({ s }) => (
  <span className="glass flex items-center gap-3 whitespace-nowrap rounded-full bg-surface py-2.5 pl-3 pr-5 text-sm font-medium text-fg">
    <SkillIcon src={s.icon} name={s.name} invert={s.invert} size={20} />
    {s.name}
  </span>
)

export default function Skills() {
  const root = useRef(null)
  const gridRef = useRef(null)
  const flipState = useRef(null)
  const [activeTab, setActiveTab] = useState('All')
  useReveal(root)

  // Staggered skill item pop-in per card
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.utils.toArray('.skill-card').forEach((card) => {
        gsap.from(card.querySelectorAll('.skill-item'), {
          scale: 0.75,
          autoAlpha: 0,
          y: 14,
          stagger: { each: 0.04, from: 'start' },
          duration: 0.6,
          ease: 'back.out(1.6)',
          scrollTrigger: { trigger: card, start: 'top 84%', once: true },
        })
      })
    },
    { scope: root },
  )

  // GSAP Flip transition when filtering skill groups
  const selectTab = (tab) => {
    if (tab === activeTab) return
    if (!prefersReducedMotion() && gridRef.current) {
      flipState.current = Flip.getState(gridRef.current.querySelectorAll('.skill-card'))
    }
    setActiveTab(tab)
  }

  useLayoutEffect(() => {
    if (!flipState.current || prefersReducedMotion()) return
    const state = flipState.current
    flipState.current = null
    Flip.from(state, {
      duration: 0.55,
      ease: 'editorial',
      stagger: 0.04,
      absolute: true,
      scale: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'editorial' }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.92, duration: 0.3 }),
    })
  }, [activeTab])

  const isAll = activeTab === 'All'

  return (
    <section id="skills" ref={root} className="section">
      <div className="container-x">
        <SectionHeading
          index="03"
          eyebrow="Tech stack"
          title="Tools I use to"
          accent="build the future"
          text="A modern, battle-tested toolbox for building products and making sense of data — constantly sharpened."
        />
      </div>

      <div className="mb-12 space-y-3 sm:mb-14 sm:space-y-4" data-reveal="blur">
        <Marquee duration={48}>{all.slice(0, half).map((s) => <Pill key={s.name} s={s} />)}</Marquee>
        <Marquee duration={54} reverse>{all.slice(half).map((s) => <Pill key={s.name} s={s} />)}</Marquee>
      </div>

      <div className="container-x">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3" data-reveal="up">
          <div className="flex flex-wrap gap-1.5 rounded-full border border-line bg-surface p-1" role="tablist" aria-label="Filter skill categories">
            {tabs.map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={activeTab === t}
                onClick={() => selectTab(t)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:px-4 sm:py-2 sm:text-sm ${
                  activeTab === t ? 'bg-accent text-bg' : 'text-muted hover:text-fg'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
            {all.length} tools total
          </span>
        </div>

        <div ref={gridRef} className={`grid gap-4 ${isAll ? 'sm:grid-cols-2 xl:grid-cols-4' : 'grid-cols-1 max-w-3xl'}`}>
          {skillGroups.map((g) => {
            const visible = isAll || activeTab === g.title
            return (
              <article
                key={g.title}
                className={`skill-card glass spot rounded-3xl p-6 sm:p-7 ${visible ? 'block' : 'hidden'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-fg">{g.title}</h3>
                  <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[11px] text-muted">
                    0{g.items.length}
                  </span>
                </div>
                <ul className={`mt-6 grid gap-2.5 ${isAll ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
                  {g.items.map((s) => (
                    <li
                      key={s.name}
                      className="skill-item flex min-w-0 items-center gap-2.5 rounded-2xl border border-line bg-bg2/80 px-3 py-2.5 text-xs font-medium text-shade transition-colors hover:border-line-strong hover:text-fg sm:text-sm"
                    >
                      <SkillIcon src={s.icon} name={s.name} invert={s.invert} size={22} />
                      <span className="truncate">{s.name}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

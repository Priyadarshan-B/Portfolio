import { useRef } from 'react'
import { useReveal } from '../hooks/useReveal'
import { useSpotlight } from '../hooks/useSpotlight'
import SectionHeading from '../components/ui/SectionHeading'
import Marquee from '../components/ui/Marquee'
import { skillGroups } from '../data/profile'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'

const all = skillGroups.flatMap((g) => g.items)
const half = Math.ceil(all.length / 2)

const Pill = ({ s }) => (
  <span className="glass flex items-center gap-3 whitespace-nowrap rounded-full py-2.5 pl-3 pr-5 text-sm font-medium">
    <img src={s.icon} alt="" width="22" height="22" loading="lazy" decoding="async" className={`size-[22px] ${s.invert ? 'dark:invert' : ''}`} />
    {s.name}
  </span>
)

export default function Skills() {
  const root = useRef(null)
  const spot = useSpotlight()
  useReveal(root)

  // staggered icon pop-in per card
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.utils.toArray('.skill-card').forEach((card) => {
      gsap.from(card.querySelectorAll('.skill-item'), {
        scale: 0.6, autoAlpha: 0, y: 16, stagger: { each: 0.05, from: 'start' }, duration: 0.7, ease: 'back.out(1.8)',
        scrollTrigger: { trigger: card, start: 'top 80%', once: true },
      })
    })
  }, { scope: root })

  return (
    <section id="skills" ref={root} className="section">
      <div className="container-x">
        <SectionHeading index="03" eyebrow="Tech stack" title="Tools I use to" accent="build the future" text="A modern, battle-tested toolbox for building products and making sense of data — constantly sharpened." />
      </div>

      <div className="mb-14 space-y-4" data-reveal="blur">
        <Marquee duration={50}>{all.slice(0, half).map((s) => <Pill key={s.name} s={s} />)}</Marquee>
        <Marquee duration={55} reverse>{all.slice(half).map((s) => <Pill key={s.name} s={s} />)}</Marquee>
      </div>

      <div className="container-x grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {skillGroups.map((g) => (
          <article key={g.title} onPointerMove={spot} data-reveal="up" className="skill-card glass spot rounded-3xl p-7">
            <h3 className="font-display text-xl font-semibold">{g.title}</h3>
            <ul className="mt-6 grid grid-cols-2 gap-3">
              {g.items.map((s) => (
                <li key={s.name} className="skill-item flex items-center gap-3 rounded-2xl border border-line bg-bg/40 px-3 py-2.5 text-sm transition-colors hover:border-accent">
                  <img src={s.icon} alt="" width="24" height="24" loading="lazy" decoding="async" className={`size-6 ${s.invert ? 'dark:invert' : ''}`} />
                  <span className="truncate">{s.name}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}

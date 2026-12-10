import { useRef } from 'react'
import { BarChart3, Cloud, Layout, MapPin, Rocket, Server, Coffee } from 'lucide-react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { useReveal } from '../hooks/useReveal'
import { useSpotlight } from '../hooks/useSpotlight'
import SectionHeading from '../components/ui/SectionHeading'
import { about, profile, services, skillGroups } from '../data/profile'
import { projects } from '../data/projects'

const icons = { layout: Layout, server: Server, cloud: Cloud, rocket: Rocket, chart: BarChart3 }
const techCount = skillGroups.reduce((n, g) => n + g.items.length, 0)
const stats = [
  { value: projects.length, suffix: '+', label: 'Projects shipped' },
  { value: techCount, suffix: '+', label: 'Technologies' },
  { value: services.length, suffix: '', label: 'Disciplines — dev to data' },
  { value: 100, suffix: '%', label: 'Commitment' },
]

export default function About() {
  const root = useRef(null)
  const spot = useSpotlight()
  useReveal(root)

  useGSAP(() => {
    gsap.utils.toArray('.count').forEach((el) => {
      const end = Number(el.dataset.value)
      if (prefersReducedMotion()) { el.textContent = end; return }
      const o = { v: 0 }
      gsap.to(o, {
        v: end, duration: 2, ease: 'power2.out', snap: { v: 1 },
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => { el.textContent = o.v },
      })
    })
  }, { scope: root })

  return (
    <section id="about" ref={root} className="section">
      <div className="container-x">
        <SectionHeading index="02" eyebrow="About me" title="Code with" accent="craft & purpose" text={profile.headline} />

        <div className="grid gap-4 md:grid-cols-6 lg:grid-cols-12">
          <article onPointerMove={spot} data-reveal="up" className="glass spot rounded-3xl p-7 sm:p-9 md:col-span-6 lg:col-span-7">
            <div className="space-y-7">
              {about.map((a, i) => (
                <div key={a.title} className="flex gap-5">
                  <span className="font-mono text-sm text-accent2">0{i + 1}</span>
                  <div>
                    <h3 className="font-display text-xl font-semibold">{a.title}</h3>
                    <p className="mt-1.5 leading-relaxed text-muted">{a.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <div className="grid grid-cols-2 gap-4 md:col-span-6 lg:col-span-5">
            {stats.map((s) => (
              <div key={s.label} onPointerMove={spot} data-reveal="scale" className="glass spot flex flex-col justify-between rounded-3xl p-6">
                <p className="font-display text-5xl font-bold tracking-tight">
                  <span className="count gradient-text" data-value={s.value}>{s.value}</span><span className="gradient-text">{s.suffix}</span>
                </p>
                <p className="mt-4 text-sm text-muted">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:col-span-6 lg:col-span-12 lg:grid-cols-5">
          {services.map((s) => {
            const Icon = icons[s.icon]
            return (
              <article key={s.title} onPointerMove={spot} data-reveal="up" className="glass spot group rounded-3xl p-6 last:sm:col-span-2 lg:last:col-span-1">
                <span className="grid size-12 place-items-center rounded-2xl bg-linear-to-br from-accent to-accent3 text-white transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                  <Icon size={22} />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
              </article>
            )
          })}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted" data-reveal="up">
          <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-2"><MapPin size={15} className="text-accent2" /> {profile.location}</span>
          <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-2"><Coffee size={15} className="text-accent2" /> Always learning, always shipping</span>
        </div>
      </div>
    </section>
  )
}

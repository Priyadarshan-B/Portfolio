import { useRef } from 'react'
import { BarChart3, Cloud, Coffee, Layout, MapPin, Rocket, Server } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { useReveal } from '../hooks/useReveal'
import SectionHeading from '../components/ui/SectionHeading'
import { about, profile, services, skillGroups } from '../data/profile'
import { projects } from '../data/projects'

const icons = {
  layout: { Icon: Layout, tone: 'bg-accent/15 text-accent border-accent/30 group-hover:bg-accent group-hover:text-white' },
  server: { Icon: Server, tone: 'bg-emerald/15 text-emerald border-emerald/30 group-hover:bg-emerald group-hover:text-white' },
  cloud: { Icon: Cloud, tone: 'bg-accent2/15 text-accent2 border-accent2/30 group-hover:bg-accent2 group-hover:text-white' },
  chart: { Icon: BarChart3, tone: 'bg-amber/15 text-amber border-amber/30 group-hover:bg-amber group-hover:text-white' },
  rocket: { Icon: Rocket, tone: 'bg-accent3/15 text-accent3 border-accent3/30 group-hover:bg-accent3 group-hover:text-white' },
}

const techCount = skillGroups.reduce((n, g) => n + g.items.length, 0)
const stats = [
  { value: projects.length, suffix: '+', label: 'Projects shipped', color: 'text-accent' },
  { value: techCount, suffix: '+', label: 'Technologies', color: 'text-accent2' },
  { value: services.length, suffix: '', label: 'Core disciplines', color: 'text-emerald' },
  { value: 100, suffix: '%', label: 'Delivery focus', color: 'text-accent3' },
]

export default function About() {
  const root = useRef(null)
  useReveal(root)

  useGSAP(
    () => {
      gsap.utils.toArray('.count').forEach((el) => {
        const end = Number(el.dataset.value)
        if (prefersReducedMotion()) {
          el.textContent = end
          return
        }
        const o = { v: 0 }
        gsap.to(o, {
          v: end,
          duration: 1.8,
          ease: 'power2.out',
          snap: { v: 1 },
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => {
            el.textContent = o.v
          },
          onComplete: () => {
            gsap.fromTo(el, { scale: 1.1 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' })
          },
        })
      })

      if (prefersReducedMotion()) return

      gsap.from('.about-spine', {
        scaleY: 0,
        duration: 1.3,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: '.about-story', start: 'top 82%', once: true },
      })

      gsap.from('.about-point', {
        x: -24,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 0.75,
        ease: 'editorial',
        scrollTrigger: { trigger: '.about-story', start: 'top 80%', once: true },
      })

      const cards = gsap.utils.toArray('.srv-card')
      gsap.set(cards, { autoAlpha: 0, y: 36, rotationX: 10 })
      ScrollTrigger.batch(cards, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            rotationX: 0,
            stagger: 0.08,
            duration: 0.85,
            ease: 'editorial',
            clearProps: 'transform',
          }),
      })
    },
    { scope: root },
  )

  return (
    <section id="about" ref={root} className="section">
      <div className="container-x">
        <SectionHeading index="02" eyebrow="About me" title="Code with" accent="craft & purpose" text={profile.headline} />

        <div className="grid gap-4 md:grid-cols-6 lg:grid-cols-12">
          <article data-reveal="up" className="about-story glass spot rounded-3xl p-6 sm:p-9 md:col-span-6 lg:col-span-7">
            <div className="relative space-y-6 pl-6 sm:pl-7">
              <span aria-hidden className="about-spine absolute bottom-2 left-1 top-2 w-[2px] origin-top rounded-full bg-accent/40" />
              {about.map((a, i) => (
                <div key={a.title} className="about-point relative flex gap-4 sm:gap-5">
                  <span className="pt-1 font-mono text-xs font-semibold text-accent2">0{i + 1}</span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-fg sm:text-xl">{a.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-shade sm:text-base">{a.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <div className="grid grid-cols-2 gap-4 md:col-span-6 lg:col-span-5">
            {stats.map((s) => (
              <div key={s.label} data-reveal="scale" className="glass spot flex flex-col justify-between rounded-3xl p-5 sm:p-6">
                <p className={`font-display text-4xl font-bold tracking-tight sm:text-5xl ${s.color}`}>
                  <span className="count inline-block" data-value={s.value}>
                    {s.value}
                  </span>
                  <span>{s.suffix}</span>
                </p>
                <p className="mt-4 text-xs font-medium text-muted sm:text-sm">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:col-span-6 lg:col-span-12 lg:grid-cols-5">
            {services.map((s) => {
              const { Icon, tone } = icons[s.icon]
              return (
                <article
                  key={s.title}
                  className="srv-card glass spot group rounded-3xl p-6 last:sm:col-span-2 lg:last:col-span-1"
                >
                  <span className={`grid size-12 place-items-center rounded-2xl border transition-all duration-500 group-hover:-rotate-6 group-hover:scale-105 ${tone}`}>
                    <Icon size={21} />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold text-fg">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-shade">{s.text}</p>
                </article>
              )
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3 text-xs text-shade sm:text-sm" data-reveal="up">
          <span className="glass inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2">
            <MapPin size={14} className="text-accent" /> {profile.location}
          </span>
          <span className="glass inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2">
            <Coffee size={14} className="text-amber" /> Always learning, always shipping
          </span>
        </div>
      </div>
    </section>
  )
}

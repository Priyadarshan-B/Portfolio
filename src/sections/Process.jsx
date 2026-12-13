import { useRef } from 'react'
import { Code2, Compass, PenTool, Rocket } from 'lucide-react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import SectionHeading from '../components/ui/SectionHeading'

const steps = [
  {
    Icon: Compass,
    title: 'Discover',
    text: 'Understand the goal, the users and the constraints. Turn fuzzy ideas into a clear scope, data model and milestones.',
    tags: ['Requirements', 'User flows', 'Scope'],
    tone: 'border-accent/35 bg-accent/12 text-accent group-hover:bg-accent group-hover:text-white',
    labelTone: 'text-accent',
  },
  {
    Icon: PenTool,
    title: 'Design',
    text: 'Wireframes to polished UI — responsive layouts, accessible components and motion that guides instead of distracts.',
    tags: ['UI / UX', 'Design system', 'Prototyping'],
    tone: 'border-accent2/35 bg-accent2/12 text-accent2 group-hover:bg-accent2 group-hover:text-white',
    labelTone: 'text-accent2',
  },
  {
    Icon: Code2,
    title: 'Develop',
    text: 'Clean, typed, tested code. Fast React frontends, secure APIs and databases that scale with the product.',
    tags: ['React', 'Node / .NET', 'SQL / NoSQL'],
    tone: 'border-emerald/35 bg-emerald/12 text-emerald group-hover:bg-emerald group-hover:text-white',
    labelTone: 'text-emerald',
  },
  {
    Icon: Rocket,
    title: 'Deploy',
    text: 'Dockerised builds, Nginx, CI pipelines and monitoring — shipped, measured and iterated after launch.',
    tags: ['Docker', 'CI / CD', 'Performance'],
    tone: 'border-accent3/35 bg-accent3/12 text-accent3 group-hover:bg-accent3 group-hover:text-white',
    labelTone: 'text-accent3',
  },
]

/** "How I work": pinned horizontal scroll on desktop, responsive grid below 1024px. */
export default function Process() {
  const root = useRef(null)
  const track = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        const dist = () => {
          if (!track.current || !track.current.parentElement) return 0
          return Math.max(0, track.current.scrollWidth - (track.current.parentElement.clientWidth - 48))
        }
        const tween = gsap.to(track.current, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: {
            trigger: '.proc-pin',
            start: 'center center',
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 0.75,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        })

        gsap.to('.proc-bar', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.proc-pin', start: 'center center', end: () => `+=${dist()}`, scrub: true },
        })

        gsap.fromTo(
          '.proc-svg-line',
          { drawSVG: '0%' },
          {
            drawSVG: '100%',
            ease: 'none',
            scrollTrigger: { trigger: '.proc-pin', start: 'center center', end: () => `+=${dist()}`, scrub: 0.6 },
          },
        )

        const viewW = track.current?.parentElement?.clientWidth || 1000
        gsap.utils.toArray('.proc-card').forEach((card, i) => {
          const visible = card.offsetLeft < viewW * 0.85
          gsap.from(card.querySelectorAll('.proc-in'), {
            y: 36,
            autoAlpha: 0,
            stagger: 0.08,
            ease: 'editorial',
            delay: visible ? i * 0.12 : 0,
            scrollTrigger: visible
              ? { trigger: card, start: 'top 82%', once: true }
              : { trigger: card, containerAnimation: tween, start: 'left 85%', toggleActions: 'play none none reverse' },
          })
          gsap.fromTo(
            card.querySelector('.proc-num'),
            { xPercent: 25 },
            {
              xPercent: -25,
              ease: 'none',
              scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
            },
          )
        })
      })

      mm.add('(max-width: 1023px)', () => {
        gsap.utils.toArray('.proc-card').forEach((card, i) => {
          gsap.from(card, {
            y: 44,
            autoAlpha: 0,
            duration: 0.85,
            delay: i * 0.06,
            ease: 'editorial',
            scrollTrigger: { trigger: card, start: 'top 88%', once: true },
          })
        })
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section id="process" ref={root} className="section">
      <div className="container-x">
        <SectionHeading
          index="05"
          eyebrow="How I work"
          title="From idea to"
          accent="production"
          text="A simple, transparent process that keeps projects on time and code quality high — every step is built to ship."
        />
      </div>

      <div className="proc-pin container-x">
        <div className="overflow-hidden lg:-mx-6 lg:px-6">
          <ol ref={track} className="grid gap-4 sm:grid-cols-2 lg:flex lg:w-max lg:flex-row lg:gap-6">
            {steps.map(({ Icon, title, text, tags, tone, labelTone }, i) => (
              <li
                key={title}
                className="proc-card glass spot group relative overflow-hidden rounded-[2rem] bg-card p-6 sm:p-8 lg:h-[25rem] lg:w-[min(32rem,42vw)] lg:min-w-[26rem]"
              >
                <span
                  aria-hidden
                  className="proc-num text-outline pointer-events-none absolute -right-3 -top-6 font-display text-[9.5rem] font-bold leading-none opacity-75 sm:text-[10.5rem]"
                >
                  0{i + 1}
                </span>
                <div className="relative flex h-full flex-col">
                  <span className={`proc-in grid size-13 place-items-center rounded-2xl border transition-all duration-300 ${tone}`}>
                    <Icon size={22} />
                  </span>
                  <p className={`proc-in mt-6 font-mono text-xs font-semibold uppercase tracking-[0.3em] ${labelTone}`}>Step 0{i + 1}</p>
                  <h3 className="proc-in mt-2 font-display text-2xl font-bold tracking-tight text-fg sm:text-3xl">{title}</h3>
                  <p className="proc-in mt-3 max-w-md text-sm leading-relaxed text-shade sm:text-base">{text}</p>
                  <ul className="proc-in mt-auto flex flex-wrap gap-2 pt-6">
                    {tags.map((t) => (
                      <li key={t} className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-shade">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div aria-hidden className="mt-8 hidden lg:block">
          <svg viewBox="0 0 1000 16" className="mb-2 h-4 w-full" preserveAspectRatio="none">
            <line x1="0" y1="8" x2="1000" y2="8" stroke="var(--line)" strokeWidth="1" strokeDasharray="4 6" />
            <line className="proc-svg-line" x1="0" y1="8" x2="1000" y2="8" stroke="var(--accent)" strokeWidth="2" />
          </svg>
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-surface">
            <div className="proc-bar h-full origin-left scale-x-0 bg-accent2" />
          </div>
        </div>
      </div>
    </section>
  )
}

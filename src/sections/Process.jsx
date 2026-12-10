import { useRef } from 'react'
import { Compass, PenTool, Code2, Rocket } from 'lucide-react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import SectionHeading from '../components/ui/SectionHeading'

const steps = [
  { Icon: Compass, title: 'Discover', text: 'Understand the goal, the users and the constraints. Turn fuzzy ideas into a clear scope, data model and milestones.', tags: ['Requirements', 'User flows', 'Scope'] },
  { Icon: PenTool, title: 'Design', text: 'Wireframes to polished UI — responsive layouts, accessible components and motion that guides instead of distracts.', tags: ['UI / UX', 'Design system', 'Prototyping'] },
  { Icon: Code2, title: 'Develop', text: 'Clean, typed, tested code. Fast React frontends, secure APIs and databases that scale with the product.', tags: ['React', 'Node / .NET', 'SQL / NoSQL'] },
  { Icon: Rocket, title: 'Deploy', text: 'Dockerised builds, Nginx, CI pipelines and monitoring — shipped, measured and iterated after launch.', tags: ['Docker', 'CI / CD', 'Performance'] },
]

/** "How I work": pinned horizontal scroll on desktop, stacked cards on mobile. */
export default function Process() {
  const root = useRef(null)
  const track = useRef(null)

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      const dist = () => track.current.scrollWidth - (track.current.parentElement.clientWidth - 48) // 48 = lg:px-6 padding
      const tween = gsap.to(track.current, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: '.proc-pin', start: 'center center', end: () => `+=${dist()}`,
          pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        },
      })
      gsap.to('.proc-bar', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.proc-pin', start: 'center center', end: () => `+=${dist()}`, scrub: true } })
      const viewW = track.current.parentElement.clientWidth
      gsap.utils.toArray('.proc-card').forEach((card, i) => {
        // cards visible before the pin starts reveal on vertical scroll; the rest as they slide in
        const visible = card.offsetLeft < viewW * 0.85
        gsap.from(card.querySelectorAll('.proc-in'), {
          y: 40, autoAlpha: 0, stagger: 0.08, ease: 'power3.out', delay: visible ? i * 0.15 : 0,
          scrollTrigger: visible
            ? { trigger: card, start: 'top 80%', once: true }
            : { trigger: card, containerAnimation: tween, start: 'left 85%', toggleActions: 'play none none reverse' },
        })
        gsap.fromTo(card.querySelector('.proc-num'), { xPercent: 30 }, {
          xPercent: -30, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
        })
      })
    })
    mm.add('(max-width: 1023px)', () => {
      gsap.utils.toArray('.proc-card').forEach((card) => {
        gsap.from(card, { y: 60, autoAlpha: 0, duration: 1, scrollTrigger: { trigger: card, start: 'top 88%', once: true } })
      })
    })
    return () => mm.revert()
  }, { scope: root })

  return (
    <section id="process" ref={root} className="section">
      <div className="container-x">
        <SectionHeading index="05" eyebrow="How I work" title="From idea to" accent="production" text="A simple, transparent process that keeps projects on time and code quality high — every step is built to ship." />
      </div>
      <div className="proc-pin container-x">
        <div className="overflow-hidden lg:-mx-6 lg:px-6 lg:[mask-image:linear-gradient(90deg,transparent,#000_24px,#000_calc(100%-24px),transparent)]">
          <ol ref={track} className="flex flex-col gap-5 lg:w-max lg:flex-row lg:gap-6">
            {steps.map(({ Icon, title, text, tags }, i) => (
              <li key={title} className="proc-card glass group relative overflow-hidden rounded-[2rem] p-7 sm:p-9 lg:h-[26rem] lg:w-[34rem]">
                <span aria-hidden className="proc-num text-outline pointer-events-none absolute -right-4 -top-6 font-display text-[11rem] font-bold leading-none opacity-60">0{i + 1}</span>
                <div className="relative flex h-full flex-col">
                  <span className="proc-in grid size-14 place-items-center rounded-2xl bg-linear-to-br from-accent to-accent2 text-white shadow-[0_10px_40px_-10px_var(--accent)]"><Icon size={24} /></span>
                  <p className="proc-in mt-6 font-mono text-xs uppercase tracking-[0.3em] text-accent2">Step 0{i + 1}</p>
                  <h3 className="proc-in mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h3>
                  <p className="proc-in mt-4 max-w-md leading-relaxed text-muted">{text}</p>
                  <ul className="proc-in mt-auto flex flex-wrap gap-2 pt-6">
                    {tags.map((t) => <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{t}</li>)}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div aria-hidden className="mt-10 hidden h-px w-full overflow-hidden bg-line lg:block">
          <div className="proc-bar h-full origin-left scale-x-0 bg-linear-to-r from-accent via-accent2 to-accent3" />
        </div>
      </div>
    </section>
  )
}

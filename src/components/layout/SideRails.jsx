import { useEffect, useRef, useState } from 'react'
import { Mail } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../../lib/gsap'
import { scrollToTarget } from '../../lib/smoothScroll'
import { profile } from '../../data/profile'
import { SocialIcon } from '../ui/Icons'

const sections = [
  { id: 'home', label: 'Intro' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'data', label: 'Data' },
  { id: 'process', label: 'Process' },
  { id: 'projects', label: 'Work' },
  { id: 'contact', label: 'Contact' },
]

const fmtTime = () =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date())

/**
 * Fixed left/right rails shown only on wide screens (>= 1440px), carrying
 * navigation, scroll progress, socials, and live IST availability telemetry.
 */
export default function SideRails({ ready }) {
  const root = useRef(null)
  const [active, setActive] = useState(0)
  const [time, setTime] = useState(fmtTime)

  useEffect(() => {
    const t = setInterval(() => setTime(fmtTime()), 20_000)
    return () => clearInterval(t)
  }, [])

  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return
      gsap
        .timeline({ delay: 0.4, defaults: { ease: 'expo.out' } })
        .from('.rail-line', { scaleY: 0, duration: 1.4, stagger: 0.1, ease: 'power3.inOut' })
        .from('.rail-l > *', { x: -32, autoAlpha: 0, stagger: 0.08, duration: 0.9 }, 0.2)
        .from('.rail-r > *', { x: 32, autoAlpha: 0, stagger: 0.08, duration: 0.9 }, 0.2)
    },
    { scope: root, dependencies: [ready] },
  )

  useGSAP(
    () => {
      sections.forEach(({ id }, i) => {
        const el = document.getElementById(id)
        if (el) {
          ScrollTrigger.create({
            trigger: el,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: (s) => s.isActive && setActive(i),
          })
        }
      })
      const pct = root.current?.querySelector('.rail-pct')
      gsap.to('.rail-fill', {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          start: 0,
          end: 'max',
          scrub: 0.35,
          onUpdate: (s) => {
            if (pct) pct.textContent = String(Math.round(s.progress * 100)).padStart(2, '0')
          },
        },
      })
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.to('.rail-active', {
        duration: 0.65,
        scrambleText: { text: sections[active].label, chars: 'upperCase', speed: 0.65 },
      })
    },
    { scope: root, dependencies: [active] },
  )

  const vertical = '[writing-mode:vertical-rl] rotate-180'

  return (
    <div ref={root} className="pointer-events-none fixed inset-0 z-40 hidden min-[90rem]:block">
      {/* LEFT */}
      <aside className="rail-l pointer-events-auto absolute inset-y-0 left-6 flex w-10 flex-col items-center justify-between py-8">
        <p className={`${vertical} font-mono text-[11px] uppercase tracking-[0.35em] text-muted`}>
          <span className="text-fg">{profile.handle}</span> — Portfolio ©{new Date().getFullYear()}
        </p>

        <nav aria-label="Sections" className="flex flex-col items-center gap-3">
          <span className={`rail-active ${vertical} mb-2 font-mono text-[11px] uppercase tracking-[0.3em] text-accent2`}>{sections[0].label}</span>
          {sections.map((s, i) => (
            <button
              key={s.id}
              onClick={() => scrollToTarget(i === 0 ? 0 : `#${s.id}`)}
              aria-label={`Go to ${s.label}`}
              aria-current={active === i || undefined}
              className="group relative grid h-6 w-6 place-items-center"
            >
              <span
                className={`block w-[3px] rounded-full transition-all duration-500 ${
                  active === i ? 'h-6 bg-accent' : 'h-[3px] bg-muted/60 group-hover:h-3 group-hover:bg-fg'
                }`}
              />
              <span className="pointer-events-none absolute left-8 whitespace-nowrap rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest opacity-0 transition-all duration-300 group-hover:left-9 group-hover:opacity-100">
                0{i + 1} {s.label}
              </span>
            </button>
          ))}
        </nav>

        <div className="flex flex-col items-center gap-3">
          {profile.socials.map((s) => (
            <a
              key={s.id}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              className="grid size-9 place-items-center rounded-full text-[17px] text-muted transition-all duration-300 hover:-translate-y-1 hover:text-fg"
            >
              <SocialIcon id={s.id} />
            </a>
          ))}
          <span className="rail-line mt-2 block h-20 w-px origin-top bg-line-strong" />
        </div>
      </aside>

      {/* RIGHT */}
      <aside className="rail-r pointer-events-auto absolute inset-y-0 right-6 flex w-10 flex-col items-center justify-between py-8">
        <div className="flex flex-col items-center gap-3">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-[pulse-ring_2s_ease-out_infinite] rounded-full bg-emerald" />
            <span className="size-2 rounded-full bg-emerald" />
          </span>
          <p className={`${vertical} font-mono text-[11px] uppercase tracking-[0.35em] text-muted`}>
            IST <span className="tabular-nums text-fg">{time}</span> · Open to work
          </p>
        </div>

        <div className="flex flex-col items-center gap-3">
          <span className="rail-pct font-mono text-[11px] tabular-nums text-fg">00</span>
          <span className="relative block h-40 w-px overflow-hidden bg-line">
            <span className="rail-fill absolute inset-0 origin-top scale-y-0 bg-accent" />
          </span>
          <span className="font-mono text-[10px] text-muted">%</span>
        </div>

        <div className="flex flex-col items-center gap-3">
          <a
            href={`mailto:${profile.email}`}
            className={`${vertical} group flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-muted transition-colors hover:text-fg`}
          >
            <Mail size={14} className="rotate-90" /> {profile.email}
          </a>
          <span className="rail-line mt-2 block h-20 w-px origin-top bg-line-strong" />
        </div>
      </aside>
    </div>
  )
}

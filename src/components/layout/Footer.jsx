import { useRef } from 'react'
import { ArrowUp } from 'lucide-react'
import { profile } from '../../data/profile'
import { SocialIcon } from '../ui/Icons'
import { scrollToTarget } from '../../lib/smoothScroll'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'

const letters = profile.name.toUpperCase().split('')
const quickLinks = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'data', label: 'Analytics' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]

export default function Footer() {
  const root = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.from('.ft-rule', {
        scaleX: 0,
        duration: 1.2,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: root.current, start: 'top 90%', once: true },
      })
      gsap.fromTo(
        '.ft-ch',
        { yPercent: 105, rotate: 6 },
        {
          yPercent: 0,
          rotate: 0,
          ease: 'none',
          stagger: { each: 0.05, from: 'center' },
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: 0.5 },
        },
      )
    },
    { scope: root },
  )

  return (
    <footer ref={root} className="relative overflow-hidden bg-bg2/60">
      <div className="ft-rule h-px w-full origin-left bg-line-strong" />
      <div className="container-x flex flex-col items-center justify-between gap-6 py-10 lg:flex-row">
        <p className="text-center text-sm text-muted lg:text-left">
          © {new Date().getFullYear()} {profile.name}. Engineered in React &amp; GSAP.
        </p>

        <ul className="flex flex-wrap items-center justify-center gap-5 text-xs uppercase tracking-[0.2em] text-muted">
          {quickLinks.map((l) => (
            <li key={l.id}>
              <button onClick={() => scrollToTarget(`#${l.id}`)} className="transition-colors hover:text-fg">
                {l.label}
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-4">
          <ul className="flex items-center gap-2">
            {profile.socials.map((s) => (
              <li key={s.id}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="grid size-10 place-items-center rounded-full border border-line bg-surface text-lg text-muted transition-colors hover:border-line-strong hover:text-fg"
                >
                  <SocialIcon id={s.id} />
                </a>
              </li>
            ))}
          </ul>
          <button
            onClick={() => scrollToTarget(0)}
            className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-medium uppercase tracking-widest text-muted transition-colors hover:border-line-strong hover:text-fg"
          >
            Top <ArrowUp size={14} />
          </button>
        </div>
      </div>

      <p aria-label={profile.name} className="flex select-none justify-center overflow-hidden px-2 pb-2 pt-2 font-display text-[clamp(2.8rem,13.2vw,22rem)] font-bold leading-[0.8] tracking-tighter text-surface">
        {letters.map((c, i) => (
          <span key={i} aria-hidden className="ft-ch inline-block [-webkit-text-stroke:1px_color-mix(in_oklab,var(--fg)_14%,transparent)]">
            {c}
          </span>
        ))}
      </p>
    </footer>
  )
}

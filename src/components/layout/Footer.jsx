import { useRef } from 'react'
import { ArrowUp } from 'lucide-react'
import { profile } from '../../data/profile'
import { SocialIcon } from '../ui/Icons'
import { scrollToTarget } from '../../lib/smoothScroll'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'

const letters = profile.name.toUpperCase().split('')

export default function Footer() {
  const root = useRef(null)

  // giant name: letters rise out of a mask, scrubbed to the last screen of scroll
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.fromTo('.ft-ch', { yPercent: 105, rotate: 8 }, {
      yPercent: 0, rotate: 0, ease: 'none', stagger: { each: 0.06, from: 'center' },
      scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
    })
  }, { scope: root })

  return (
    <footer ref={root} className="relative overflow-hidden border-t border-line">
      <div className="container-x flex flex-col items-center justify-between gap-6 py-10 sm:flex-row">
        <p className="text-sm text-muted">© {new Date().getFullYear()} {profile.name}. All rights reserved. Unauthorised copying, scraping or reverse engineering is prohibited.</p>
        <ul className="flex items-center gap-2">
          {profile.socials.map((s) => (
            <li key={s.id}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="grid size-10 place-items-center rounded-full border border-line text-lg text-muted transition-colors hover:border-accent hover:text-fg">
                <SocialIcon id={s.id} />
              </a>
            </li>
          ))}
        </ul>
        <button onClick={() => scrollToTarget(0)} className="flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg">
          Back to top <ArrowUp size={16} />
        </button>
      </div>
      <p aria-label={profile.name} className="flex select-none justify-center overflow-hidden px-2 pb-2 font-display text-[clamp(3rem,13.4vw,24rem)] font-bold leading-[0.8] tracking-tighter">
        {letters.map((c, i) => (
          <span key={i} aria-hidden className="ft-ch inline-block bg-linear-to-b from-fg to-fg/10 bg-clip-text text-transparent">{c}</span>
        ))}
      </p>
    </footer>
  )
}

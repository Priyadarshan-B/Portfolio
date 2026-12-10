import { useRef } from 'react'
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '../../lib/gsap'
import GhostNumber from './GhostNumber'

/**
 * Section title: masked line reveal, a giant ghost index number with parallax,
 * and a lead paragraph whose words light up as you scroll.
 */
export default function SectionHeading({ eyebrow, title, accent, text, index, align = 'left' }) {
  const root = useRef(null)

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const st = { trigger: root.current, start: 'top 85%', once: true }
    gsap.timeline({ scrollTrigger: st, defaults: { ease: 'expo.out' } })
      .from('.sh-eyebrow', { y: 20, autoAlpha: 0, duration: 0.8 })
      .from('.sh-line', { yPercent: 110, rotate: 2, stagger: 0.12, duration: 1.2 }, '-=0.55')
      .from('.sh-rule', { scaleX: 0, duration: 1.2, ease: 'power3.inOut' }, '-=1')

    const p = root.current.querySelector('.sh-text')
    if (!p) return
    const split = SplitText.create(p, { type: 'words' })
    gsap.fromTo(split.words, { opacity: 0.18 }, {
      opacity: 1, stagger: 0.05, ease: 'none',
      scrollTrigger: { trigger: p, start: 'top 88%', end: 'top 55%', scrub: true },
    })
    return () => split.revert()
  }, { scope: root })

  return (
    <div ref={root} className={`relative mb-14 ${align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-4xl'}`}>
      {index && <GhostNumber n={index} />}
      <span className="sh-eyebrow eyebrow">
        <span className="size-1.5 rounded-full bg-accent2" /> {index && <span className="font-mono text-muted">{index} /</span>} {eyebrow}
      </span>
      <h2 className="h2 mt-5">
        <span className="block overflow-hidden pb-1"><span className="sh-line block">{title}</span></span>
        {accent && <span className="block overflow-hidden pb-2"><span className="sh-line gradient-text inline-block">{accent}</span></span>}
      </h2>
      <span aria-hidden className={`sh-rule mt-6 block h-px w-32 origin-left bg-linear-to-r from-accent2 to-transparent ${align === 'center' ? 'mx-auto origin-center' : ''}`} />
      {text && <p className={`sh-text mt-6 max-w-2xl ${align === 'center' ? 'mx-auto' : ''} text-base leading-relaxed text-fg/90 sm:text-lg`}>{text}</p>}
    </div>
  )
}

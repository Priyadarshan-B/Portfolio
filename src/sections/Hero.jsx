import { useRef } from 'react'
import { ArrowDownRight, Download, Eye, Sparkles } from 'lucide-react'
import { gsap, SplitText, useGSAP, prefersReducedMotion, isFinePointer } from '../lib/gsap'
import { profile } from '../data/profile'
import { profileImage, cvUrl } from '../lib/assets'
import { SocialIcon } from '../components/ui/Icons'
import Magnetic from '../components/ui/Magnetic'
import { scrollToTarget } from '../lib/smoothScroll'

const chips = [
  { t: 'React', c: 'left-[-2%] top-[14%]', d: 0 },
  { t: 'Node.js', c: 'right-[-3%] top-[24%]', d: 1.2 },
  { t: 'Docker', c: 'left-[2%] bottom-[16%]', d: 2.1 },
  { t: 'MongoDB', c: 'right-[0%] bottom-[8%]', d: 0.6 },
]

export default function Hero({ ready }) {
  const root = useRef(null)
  const card = useRef(null)

  // role rotator (independent of preloader)
  useGSAP(() => {
    const items = gsap.utils.toArray('.role-item')
    if (prefersReducedMotion()) { gsap.set(items[0], { autoAlpha: 1 }); return }
    gsap.set(items, { yPercent: 110, autoAlpha: 0 })
    const tl = gsap.timeline({ repeat: -1, delay: 1.6 })
    items.forEach((el) => {
      tl.to(el, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out' })
        .to(el, { yPercent: -110, autoAlpha: 0, duration: 0.6, ease: 'expo.in' }, '+=1.8')
    })
  }, { scope: root })

  // intro timeline once preloader is gone
  useGSAP(() => {
    if (!ready) return
    if (prefersReducedMotion()) return
    const split = SplitText.create('.hero-title', { type: 'chars,words', mask: 'chars', charsClass: 'hc' })
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
    tl.from('.hero-badge', { y: 20, autoAlpha: 0, duration: 0.8 })
      .from(split.chars, { yPercent: 115, rotate: 6, stagger: 0.025, duration: 1 }, '-=0.5')
      .from('[data-hero="fade"]', { y: 30, autoAlpha: 0, stagger: 0.1, duration: 0.9 }, '-=0.6')
      .from('.hero-card', { scale: 0.85, autoAlpha: 0, rotate: -6, duration: 1.4, ease: 'expo.out' }, '-=1.2')
      .from('.hero-chip', { scale: 0, autoAlpha: 0, stagger: 0.12, duration: 0.8, ease: 'back.out(2)' }, '-=0.8')
      .from('.hero-ring', { scale: 0.6, autoAlpha: 0, stagger: 0.15, duration: 1.4, ease: 'expo.out' }, '-=1.3')
    return () => split.revert()
  }, { scope: root, dependencies: [ready] })

  // scroll parallax out + pointer tilt
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.fromTo('.hero-copy', { yPercent: 0, opacity: 1 }, { yPercent: -12, opacity: 0.2, ease: 'none', immediateRender: false, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
    gsap.fromTo('.hero-visual', { yPercent: 0 }, { yPercent: 14, ease: 'none', immediateRender: false, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
    gsap.to('.hero-ring', { rotate: 360, duration: 40, ease: 'none', repeat: -1, stagger: { each: -6 } })
    if (!isFinePointer()) return
    const rx = gsap.quickTo(card.current, 'rotationY', { duration: 0.8 })
    const ry = gsap.quickTo(card.current, 'rotationX', { duration: 0.8 })
    const move = (e) => {
      rx(gsap.utils.mapRange(0, innerWidth, -10, 10, e.clientX))
      ry(gsap.utils.mapRange(0, innerHeight, 8, -8, e.clientY))
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, { scope: root })

  return (
    <section id="home" ref={root} className={`relative flex min-h-svh overflow-x-clip items-center pb-16 pt-32 lg:pt-28 ${ready ? "" : "invisible"}`}>
      <div className="container-x grid grid-cols-[minmax(0,1fr)] items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)]">
        <div className="hero-copy">
          <span className="hero-badge eyebrow">
            <span className="relative flex size-2"><span className="absolute inset-0 animate-[pulse-ring_2s_ease-out_infinite] rounded-full bg-emerald-400" /><span className="size-2 rounded-full bg-emerald-400" /></span>
            Available for freelance &amp; full-time
          </span>

          <h1 className="mt-6 font-display text-[clamp(2.5rem,7.5vw,5.75rem)] font-bold leading-[.98] tracking-tight">
            <span className="hero-title block">Hi, I&apos;m {profile.name}</span>
            <span className="mt-2 grid overflow-hidden pb-2 text-[clamp(1.7rem,6.4vw,4rem)] [&>*]:col-start-1 [&>*]:row-start-1">
              {profile.roles.map((r) => (
                <span key={r} className="role-item gradient-text invisible whitespace-nowrap">{r}</span>
              ))}
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg" data-hero="fade">
            {profile.summary}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3" data-hero="fade">
            <Magnetic>
              <button onClick={() => scrollToTarget('#projects')} className="btn btn-primary">
                <Eye size={18} /> View my work
              </button>
            </Magnetic>
            <Magnetic>
              <a href={cvUrl} download="Priyadarshan_CV.pdf" className="btn btn-ghost">
                <Download size={18} /> Download CV
              </a>
            </Magnetic>
          </div>

          <ul className="mt-10 flex items-center gap-3" data-hero="fade">
            {profile.socials.map((s) => (
              <li key={s.id}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                  className="grid size-12 place-items-center rounded-full border border-line bg-card text-xl text-muted transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:text-fg hover:shadow-[0_10px_30px_-10px_var(--accent)]">
                  <SocialIcon id={s.id} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-visual relative mx-auto aspect-square w-full max-w-[26rem] [perspective:1000px] sm:max-w-md lg:max-w-[38rem]">
          <div className="hero-ring absolute inset-[-4%] rounded-full border border-dashed border-accent/40" />
          <div className="hero-ring absolute inset-[8%] rounded-full border border-accent2/30" />
          <div ref={card} className="hero-card absolute inset-[14%] [transform-style:preserve-3d]">
            <div className="absolute inset-0 rounded-[2.5rem] bg-linear-to-br from-accent via-accent3 to-accent2 opacity-70 blur-2xl" />
            <div className="glass relative size-full overflow-hidden rounded-[2.5rem] p-2">
              <img src={profileImage} alt={`Portrait of ${profile.name}`} width="640" height="640" fetchPriority="high" decoding="async"
                className="size-full rounded-[2rem] object-cover" />
            </div>
          </div>
          {chips.map((c) => (
            <span key={c.t} className={`hero-chip glass absolute ${c.c} flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold shadow-xl`}
              style={{ animation: `float 6s ease-in-out ${c.d}s infinite` }}>
              <Sparkles size={13} className="text-accent2" /> {c.t}
            </span>
          ))}
        </div>
      </div>

      <button onClick={() => scrollToTarget('#about')} aria-label="Scroll to about section"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs uppercase tracking-[0.3em] text-muted transition-colors hover:text-fg sm:flex">
        Scroll <ArrowDownRight size={16} className="animate-bounce" />
      </button>
    </section>
  )
}

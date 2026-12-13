import { useRef, useState } from 'react'
import { ArrowDownRight, Download, Eye, Orbit, Terminal } from 'lucide-react'
import { gsap, SplitText, useGSAP, prefersReducedMotion, isFinePointer } from '../lib/gsap'
import { profile } from '../data/profile'
import { profileImage, cvUrl } from '../lib/assets'
import { SocialIcon } from '../components/ui/Icons'
import Magnetic from '../components/ui/Magnetic'
import { scrollToTarget } from '../lib/smoothScroll'
import { Link } from 'react-router-dom'

const chips = [
  { t: 'React', c: 'left-0 top-[10%] sm:-left-3 sm:top-[14%]', d: 0 },
  { t: 'Node.js', c: 'right-0 top-[20%] sm:-right-4 sm:top-[24%]', d: 1.1 },
  { t: 'Docker', c: 'left-2 bottom-[14%] sm:left-[2%] sm:bottom-[16%]', d: 2.0 },
  { t: 'Python', c: 'right-1 bottom-[8%] sm:right-0 sm:bottom-[8%]', d: 0.7 },
]

export default function Hero({ ready }) {
  const root = useRef(null)
  const card = useRef(null)
  const [imgErr, setImgErr] = useState(!profileImage)

  // Role rotator (runs continuously)
  useGSAP(
    () => {
      const items = gsap.utils.toArray('.role-item')
      if (!items.length) return
      if (prefersReducedMotion()) {
        gsap.set(items[0], { autoAlpha: 1 })
        return
      }
      gsap.set(items, { yPercent: 115, autoAlpha: 0 })
      const tl = gsap.timeline({ repeat: -1, delay: 1.4 })
      items.forEach((el) => {
        tl.to(el, { yPercent: 0, autoAlpha: 1, duration: 0.65, ease: 'editorial' }).to(
          el,
          { yPercent: -115, autoAlpha: 0, duration: 0.55, ease: 'power3.in' },
          '+=1.85',
        )
      })
    },
    { scope: root },
  )

  // Hero entrance choreography once preloader completes
  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return
      const split = SplitText.create('.hero-title', { type: 'chars,words', mask: 'chars', charsClass: 'hc' })
      const tl = gsap.timeline({ defaults: { ease: 'editorial' } })
      tl.from('.hero-badge', { y: 18, autoAlpha: 0, duration: 0.7 })
        .from(split.chars, { yPercent: 115, rotate: 5, stagger: 0.022, duration: 0.95 }, '-=0.45')
        .from('.hero-rule', { scaleX: 0, duration: 0.9, ease: 'power3.inOut' }, '-=0.65')
        .from('[data-hero="fade"]', { y: 26, autoAlpha: 0, stagger: 0.09, duration: 0.8 }, '-=0.55')
        .from('.hero-card', { scale: 0.88, autoAlpha: 0, rotate: -4, duration: 1.25 }, '-=1.05')
        .from('.hero-chip', { scale: 0, autoAlpha: 0, stagger: 0.1, duration: 0.75, ease: 'back.out(1.8)' }, '-=0.7')
        .from('.hero-ring', { scale: 0.7, autoAlpha: 0, stagger: 0.12, duration: 1.2 }, '-=1.1')
      return () => split.revert()
    },
    { scope: root, dependencies: [ready] },
  )

  // Scroll parallax + subtle pointer tilt
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.fromTo(
        '.hero-copy',
        { yPercent: 0, opacity: 1 },
        {
          yPercent: -10,
          opacity: 0.25,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        },
      )
      gsap.fromTo(
        '.hero-visual',
        { yPercent: 0 },
        {
          yPercent: 12,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        },
      )
      gsap.to('.hero-ring', { rotate: 360, duration: 48, ease: 'none', repeat: -1, stagger: { each: -8 } })
      gsap.to('.hero-scroll-arrow', {
        y: 5,
        duration: 1.1,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      })

      if (!isFinePointer() || !card.current) return
      const rx = gsap.quickTo(card.current, 'rotationY', { duration: 0.75, ease: 'power3' })
      const ry = gsap.quickTo(card.current, 'rotationX', { duration: 0.75, ease: 'power3' })
      const move = (e) => {
        rx(gsap.utils.mapRange(0, innerWidth, -9, 9, e.clientX))
        ry(gsap.utils.mapRange(0, innerHeight, 7, -7, e.clientY))
      }
      const leave = () => {
        rx(0)
        ry(0)
      }
      window.addEventListener('pointermove', move, { passive: true })
      document.addEventListener('mouseleave', leave)
      return () => {
        window.removeEventListener('pointermove', move)
        document.removeEventListener('mouseleave', leave)
      }
    },
    { scope: root },
  )

  return (
    <section
      id="home"
      ref={root}
      className={`relative flex min-h-svh items-center overflow-x-clip pb-16 pt-28 sm:pt-32 lg:pt-24 ${ready ? '' : 'invisible'}`}
    >
      <div className="container-x grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
        <div className="hero-copy min-w-0">
          <span className="hero-badge eyebrow">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-[pulse-ring_2s_ease-out_infinite] rounded-full bg-accent" />
              <span className="size-2 rounded-full bg-accent" />
            </span>
            Available for freelance &amp; full-time
          </span>

          <h1 className="mt-6 font-display text-[clamp(2.25rem,6.8vw,5.4rem)] font-bold leading-[0.98] tracking-tight">
            <span className="hero-title block">Hi, I&apos;m {profile.name}</span>
            <span className="mt-2 grid max-w-full overflow-hidden pb-2 text-[clamp(1.3rem,4.9vw,3.65rem)] [&>*]:col-start-1 [&>*]:row-start-1">
              {profile.roles.map((r) => (
                <span key={r} className="role-item shade-text invisible truncate whitespace-nowrap">
                  {r}
                </span>
              ))}
            </span>
          </h1>

          <span aria-hidden className="hero-rule mt-4 block h-px w-24 origin-left bg-line-strong" />

          <p className="mt-5 max-w-xl text-base leading-relaxed text-shade sm:text-lg" data-hero="fade">
            {profile.summary}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3" data-hero="fade">
            <Magnetic>
              <button onClick={() => scrollToTarget('#projects')} className="btn btn-primary">
                <Eye size={17} /> View my work
              </button>
            </Magnetic>
            <Magnetic>
              <a href={cvUrl} download="Priyadarshan_CV.pdf" className="btn btn-ghost">
                <Download size={17} /> Download CV
              </a>
            </Magnetic>
            <Magnetic>
              <Link to="/universe" className="btn btn-ghost sm:hidden">
                <Orbit size={16} /> 3D Universe
              </Link>
            </Magnetic>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 sm:max-w-lg" data-hero="fade">
            <ul className="flex items-center gap-2.5">
              {profile.socials.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="grid size-11 place-items-center rounded-full border border-line bg-surface text-lg text-shade transition-all duration-300 hover:-translate-y-1 hover:border-line-strong hover:text-fg"
                  >
                    <SocialIcon id={s.id} />
                  </a>
                </li>
              ))}
            </ul>
            <p className="hidden font-mono text-[11px] uppercase tracking-[0.22em] text-muted sm:block">
              Press <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 text-fg">Ctrl+K</kbd> to navigate
            </p>
          </div>
        </div>

        <div className="hero-visual relative mx-auto aspect-square w-full max-w-[19rem] [perspective:1000px] sm:max-w-[26rem] lg:max-w-[33rem]">
          <div className="hero-ring absolute inset-[-4%] rounded-full border border-dashed border-line-strong/50" />
          <div className="hero-ring absolute inset-[7%] rounded-full border border-line" />

          <div ref={card} className="hero-card absolute inset-[13%] [transform-style:preserve-3d]">
            {/* Solid architectural offset frame (zero gradient) */}
            <div className="absolute -inset-2 rounded-[2.6rem] border border-line bg-bg2" />
            <div className="glass relative size-full overflow-hidden rounded-[2.25rem] bg-surface p-2">
              {!imgErr ? (
                <img
                  src={profileImage}
                  alt={`Portrait of ${profile.name}`}
                  width="640"
                  height="640"
                  fetchPriority="high"
                  decoding="async"
                  onError={() => setImgErr(true)}
                  className="size-full rounded-[1.85rem] object-cover grayscale-[18%] contrast-[1.04]"
                />
              ) : (
                <div
                  className="flex size-full flex-col justify-between rounded-[1.85rem] border border-line bg-bg p-6"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)',
                    backgroundSize: '32px 32px',
                  }}
                >
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
                    <span>{profile.handle}.dev</span>
                    <Terminal size={14} className="text-shade" />
                  </div>
                  <div className="my-auto text-center">
                    <p className="font-display text-6xl font-bold tracking-tighter text-fg sm:text-7xl">PB</p>
                    <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.3em] text-shade">Full-Stack · Data</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-line pt-3 font-mono text-[10px] uppercase tracking-widest text-muted">
                    <span>Tirupur, IN</span>
                    <span>11.10° N</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {chips.map((c) => (
            <span
              key={c.t}
              className={`hero-chip glass absolute ${c.c} flex items-center gap-2 rounded-full bg-bg2/95 px-3 py-1.5 text-[11px] font-semibold text-fg shadow-xl sm:px-3.5 sm:py-2 sm:text-xs`}
              style={{ animation: `float 6s ease-in-out ${c.d}s infinite` }}
            >
              <span className="size-1.5 rounded-full bg-accent" />
              {c.t}
            </span>
          ))}
        </div>
      </div>

      <button
        onClick={() => scrollToTarget('#about')}
        aria-label="Scroll to about section"
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[11px] uppercase tracking-[0.3em] text-muted transition-colors hover:text-fg sm:flex"
      >
        Scroll
        <ArrowDownRight size={15} className="hero-scroll-arrow" />
      </button>
    </section>
  )
}

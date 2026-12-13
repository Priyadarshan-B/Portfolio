import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Command, Menu, Moon, Orbit, Sun, X } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../../lib/gsap'
import { lockScroll, unlockScroll, scrollToTarget } from '../../lib/smoothScroll'
import { useTheme } from '../../hooks/useTheme'

const links = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]

export default function Navbar({ ready, onOpenCmd }) {
  const root = useRef(null)
  const menu = useRef(null)
  const pill = useRef(null)
  const navList = useRef(null)
  const tl = useRef(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const { theme, toggle } = useTheme()
  const { pathname } = useLocation()

  // Entrance
  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return
      gsap.from(root.current, { yPercent: -150, autoAlpha: 0, duration: 0.95, ease: 'editorial', delay: 0.08 })
    },
    { dependencies: [ready], scope: root },
  )

  // Active section detection + smart hide on scroll down
  useGSAP(
    () => {
      if (pathname !== '/') return
      links.forEach(({ id }) => {
        ScrollTrigger.create({
          trigger: `#${id}`,
          start: 'top 52%',
          end: 'bottom 52%',
          onToggle: (self) => self.isActive && setActive(id),
        })
      })
      let shown = true
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const hide = self.direction === 1 && self.scroll() > 220
          if (hide === !shown) return
          shown = !hide
          gsap.to(root.current, { yPercent: hide ? -160 : 0, duration: 0.45, ease: 'power3.out', overwrite: 'auto' })
        },
      })
    },
    { dependencies: [pathname, ready] },
  )

  // Glide active pill smoothly to the active link
  useLayoutEffect(() => {
    const listEl = navList.current
    const pillEl = pill.current
    if (!listEl || !pillEl) return
    const target = listEl.querySelector(`[data-nav="${active}"]`)
    if (!target) return
    const reduced = prefersReducedMotion()
    gsap.to(pillEl, {
      x: target.offsetLeft,
      width: target.offsetWidth,
      autoAlpha: 1,
      duration: reduced ? 0 : 0.45,
      ease: 'editorial',
      overwrite: 'auto',
    })
  }, [active])

  // Mobile drawer timeline
  useGSAP(
    () => {
      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: 'power4.out' } })
        .set(menu.current, { display: 'flex' })
        .fromTo(
          menu.current,
          { clipPath: 'circle(0% at calc(100% - 2.5rem) 2.5rem)' },
          { clipPath: 'circle(150% at calc(100% - 2.5rem) 2.5rem)', duration: 0.8, ease: 'expo.inOut' },
        )
        .from('.m-link', { yPercent: 120, autoAlpha: 0, stagger: 0.06, duration: 0.65 }, '-=0.35')
        .from('.m-foot', { autoAlpha: 0, y: 18, duration: 0.45 }, '-=0.35')
      tl.current.eventCallback('onReverseComplete', () => gsap.set(menu.current, { display: 'none' }))
    },
    { scope: menu },
  )

  useEffect(() => {
    if (!tl.current) return
    if (open) {
      lockScroll()
      document.body.style.overflow = 'hidden'
      tl.current.timeScale(1).play()
    } else {
      unlockScroll()
      document.body.style.overflow = ''
      tl.current.timeScale(1.6).reverse()
    }
  }, [open])

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])

  const go = (id) => (e) => {
    e.preventDefault()
    setOpen(false)
    if (pathname !== '/') return
    setTimeout(() => scrollToTarget(id === 'home' ? 0 : `#${id}`, { offset: id === 'home' ? 0 : -12 }), open ? 420 : 0)
  }

  return (
    <>
      <header ref={root} className="fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-5">
        <nav
          aria-label="Main"
          className="glass flex w-full max-w-4xl items-center justify-between gap-2 rounded-full bg-bg2/90 py-2 pl-4 pr-2 shadow-[0_18px_48px_-16px_rgba(0,0,0,0.85)] backdrop-blur-md sm:pl-5"
        >
          <Link to="/" onClick={go('home')} className="font-display text-base font-bold tracking-tight sm:text-lg">
            priyan<span className="shade-text">.dev</span>
          </Link>

          <ul ref={navList} className="relative hidden items-center md:flex">
            <span
              ref={pill}
              aria-hidden
              className="pointer-events-none invisible absolute inset-y-0 left-0 -z-10 rounded-full border border-line-strong bg-surface"
            />
            {links.map((l) => (
              <li key={l.id}>
                <a
                  href={pathname === '/' ? `#${l.id}` : `/#${l.id}`}
                  data-nav={l.id}
                  onClick={go(l.id)}
                  aria-current={active === l.id ? 'true' : undefined}
                  className={`relative block rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active === l.id ? 'text-fg' : 'text-muted hover:text-fg'
                  }`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onOpenCmd}
              aria-label="Open quick command menu"
              title="Quick menu (Ctrl+K)"
              className="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-2 text-xs font-medium text-shade transition-colors hover:border-line-strong hover:text-fg sm:inline-flex"
            >
              <Command size={13} />
              <span className="font-mono text-[11px] text-muted">K</span>
            </button>

            <Link
              to="/universe"
              className="hidden items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-bg transition-colors hover:bg-accent-hover sm:flex"
              aria-label="Open 3D projects universe"
            >
              <Orbit size={15} /> Universe
            </Link>

            <button
              onClick={toggle}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Theme: ${theme}`}
              className="grid size-9 place-items-center overflow-hidden rounded-full border border-line bg-surface text-shade transition-colors hover:border-line-strong hover:text-fg sm:size-10"
            >
              <span key={theme} className="animate-[icon-in_.5s_cubic-bezier(.34,1.56,.64,1)]">
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </span>
            </button>

            <button
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="grid size-9 place-items-center rounded-full border border-line bg-surface text-fg md:hidden sm:size-10"
            >
              <Menu size={17} />
            </button>
          </div>
        </nav>
      </header>

      <div ref={menu} role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[80] hidden flex-col justify-between bg-bg p-6 pt-24 md:hidden">
        <button
          onClick={() => setOpen(false)}
          aria-label="Close menu"
          className="absolute right-5 top-5 grid size-10 place-items-center rounded-full border border-line bg-surface text-fg"
        >
          <X size={18} />
        </button>

        <ul className="flex flex-col gap-2">
          {links.map((l, i) => (
            <li key={l.id} className="overflow-hidden">
              <a
                href={pathname === '/' ? `#${l.id}` : `/#${l.id}`}
                onClick={go(l.id)}
                className="m-link flex items-baseline gap-4 py-1 font-display text-4xl font-bold tracking-tight sm:text-5xl"
              >
                <span className="font-mono text-xs text-muted">0{i + 1}</span>
                {l.label}
              </a>
            </li>
          ))}
          <li className="overflow-hidden">
            <Link
              to="/universe"
              onClick={() => setOpen(false)}
              className="m-link shade-text flex items-baseline gap-4 py-1 font-display text-4xl font-bold tracking-tight sm:text-5xl"
            >
              <span className="font-mono text-xs text-muted">06</span>3D Universe
            </Link>
          </li>
        </ul>

        <div className="m-foot flex flex-col gap-3 border-t border-line pt-5">
          <button
            onClick={() => {
              setOpen(false)
              setTimeout(() => onOpenCmd?.(), 350)
            }}
            className="btn btn-ghost w-full justify-between"
          >
            <span>Quick search &amp; actions</span>
            <Command size={15} />
          </button>
          <p className="text-xs text-muted">Available for freelance &amp; full-time engineering.</p>
        </div>
      </div>
    </>
  )
}

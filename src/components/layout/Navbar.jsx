import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, Moon, Orbit, Sun, X } from 'lucide-react'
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

export default function Navbar({ ready }) {
  const root = useRef(null)
  const menu = useRef(null)
  const tl = useRef(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const { theme, toggle } = useTheme()
  const { pathname } = useLocation()

  // entrance
  useGSAP(() => {
    if (!ready || prefersReducedMotion()) return
    gsap.from(root.current, { yPercent: -160, autoAlpha: 0, duration: 1, ease: 'expo.out', delay: 0.1 })
  }, { dependencies: [ready], scope: root })

  // active section + hide on scroll down
  useGSAP(() => {
    if (pathname !== '/') return
    links.forEach(({ id }) => {
      ScrollTrigger.create({
        trigger: `#${id}`, start: 'top 55%', end: 'bottom 55%',
        onToggle: (self) => self.isActive && setActive(id),
      })
    })
    let shown = true
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (self) => {
        const hide = self.direction === 1 && self.scroll() > 200
        if (hide === !shown) return
        shown = !hide
        gsap.to(root.current, { yPercent: hide ? -160 : 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' })
      },
    })
  }, { dependencies: [pathname, ready] })

  // mobile menu timeline
  useGSAP(() => {
    tl.current = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } })
      .set(menu.current, { display: 'flex' })
      .fromTo(menu.current, { clipPath: 'circle(0% at calc(100% - 2.5rem) 2.5rem)' }, { clipPath: 'circle(150% at calc(100% - 2.5rem) 2.5rem)', duration: 0.9, ease: 'expo.inOut' })
      .from('.m-link', { yPercent: 120, autoAlpha: 0, stagger: 0.07, duration: 0.7 }, '-=0.35')
      .from('.m-foot', { autoAlpha: 0, y: 20, duration: 0.5 }, '-=0.4')
    tl.current.eventCallback('onReverseComplete', () => gsap.set(menu.current, { display: 'none' }))
  }, { scope: menu })

  useEffect(() => {
    if (!tl.current) return
    if (open) { lockScroll(); document.body.style.overflow = 'hidden'; tl.current.timeScale(1).play() }
    else { unlockScroll(); document.body.style.overflow = ''; tl.current.timeScale(1.6).reverse() }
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
    setTimeout(() => scrollToTarget(id === 'home' ? 0 : `#${id}`, { offset: id === 'home' ? 0 : -10 }), open ? 450 : 0)
  }

  const linkCls = (id) =>
    `relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${active === id ? 'text-fg' : 'text-muted hover:text-fg'}`

  return (
    <>
      <header ref={root} className="fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-5">
        <nav aria-label="Main" className="glass flex w-full max-w-3xl items-center justify-between gap-2 rounded-full py-2 pl-5 pr-2 shadow-[0_8px_40px_-12px_rgba(0,0,0,.5)]">
          <Link to="/" onClick={go('home')} className="font-display text-lg font-bold tracking-tight">
            priyan<span className="gradient-text">.dev</span>
          </Link>
          <ul className="hidden items-center md:flex">
            {links.map((l) => (
              <li key={l.id}>
                <a href={pathname === '/' ? `#${l.id}` : `/#${l.id}`} onClick={go(l.id)} className={linkCls(l.id)} aria-current={active === l.id ? 'true' : undefined}>
                  {active === l.id && <span className="absolute inset-0 -z-10 rounded-full bg-accent/15 ring-1 ring-accent/30" />}
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1.5">
            <Link to="/universe" className="hidden items-center gap-1.5 rounded-full bg-linear-to-r from-accent to-accent3 px-4 py-2 text-sm font-semibold text-white sm:flex" aria-label="Open 3D projects universe">
              <Orbit size={16} /> Universe
            </Link>
            <button onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} className="grid size-10 place-items-center overflow-hidden rounded-full border border-line transition-colors hover:border-accent">
              <span key={theme} className="animate-[icon-in_.6s_cubic-bezier(.34,1.56,.64,1)]">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</span>
            </button>
            <button onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="grid size-10 place-items-center rounded-full border border-line md:hidden">
              <Menu size={18} />
            </button>
          </div>
        </nav>
      </header>

      <div ref={menu} role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[80] hidden flex-col justify-between bg-bg p-6 pt-24 md:hidden">
        <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-5 top-5 grid size-10 place-items-center rounded-full border border-line"><X size={18} /></button>
        <ul className="flex flex-col gap-2">
          {links.map((l, i) => (
            <li key={l.id} className="overflow-hidden">
              <a href={pathname === '/' ? `#${l.id}` : `/#${l.id}`} onClick={go(l.id)} className="m-link flex items-baseline gap-4 py-1 font-display text-5xl font-bold tracking-tight">
                <span className="font-mono text-xs text-accent2">0{i + 1}</span>{l.label}
              </a>
            </li>
          ))}
          <li className="overflow-hidden">
            <Link to="/universe" onClick={() => setOpen(false)} className="m-link gradient-text flex items-baseline gap-4 py-1 font-display text-5xl font-bold tracking-tight">
              <span className="font-mono text-xs text-accent2">06</span>Universe
            </Link>
          </li>
        </ul>
        <p className="m-foot text-sm text-muted">Let&apos;s build something great together.</p>
      </div>
    </>
  )
}

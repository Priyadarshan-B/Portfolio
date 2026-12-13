import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, Command, Contrast, Copy, Download, FolderKanban, Hash, Orbit, Search, X } from 'lucide-react'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { lockScroll, unlockScroll, scrollToTarget } from '../../lib/smoothScroll'
import { useTheme } from '../../hooks/useTheme'
import { profile } from '../../data/profile'
import { projects, sectors } from '../../data/projects'
import { cvUrl } from '../../lib/assets'

function CommandPaletteModal({ onClose, onNotify }) {
  const root = useRef(null)
  const inputRef = useRef(null)
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const navigate = useNavigate()
  const { theme, toggle } = useTheme()

  const items = useMemo(() => {
    const nav = [
      { id: 'sec-home', group: 'Navigate', label: 'Intro & Overview', hint: '#home', icon: Hash, run: () => scrollToTarget(0) },
      { id: 'sec-about', group: 'Navigate', label: 'About & Services', hint: '#about', icon: Hash, run: () => scrollToTarget('#about') },
      { id: 'sec-skills', group: 'Navigate', label: 'Tech Stack & Skills', hint: '#skills', icon: Hash, run: () => scrollToTarget('#skills') },
      { id: 'sec-data', group: 'Navigate', label: 'Data & Analytics', hint: '#data', icon: Hash, run: () => scrollToTarget('#data') },
      { id: 'sec-process', group: 'Navigate', label: 'Engineering Process', hint: '#process', icon: Hash, run: () => scrollToTarget('#process') },
      { id: 'sec-projects', group: 'Navigate', label: 'Selected Projects', hint: '#projects', icon: Hash, run: () => scrollToTarget('#projects') },
      { id: 'sec-contact', group: 'Navigate', label: 'Contact & Location', hint: '#contact', icon: Hash, run: () => scrollToTarget('#contact') },
      { id: 'nav-universe', group: 'Experience', label: 'Launch 3D Projects Universe', hint: '/universe', icon: Orbit, run: () => navigate('/universe') },
    ]
    const actions = [
      {
        id: 'act-email',
        group: 'Actions',
        label: 'Copy email address',
        hint: profile.email,
        icon: Copy,
        run: async () => {
          try {
            await navigator.clipboard.writeText(profile.email)
            onNotify?.({ type: 'success', title: 'Email copied', text: profile.email })
          } catch {
            window.location.href = `mailto:${profile.email}`
          }
        },
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`,
        hint: theme === 'dark' ? 'Light' : 'Dark',
        icon: Contrast,
        run: () => toggle(),
      },
      {
        id: 'act-cv',
        group: 'Actions',
        label: 'Download Resume / CV',
        hint: 'PDF',
        icon: Download,
        run: () => {
          const a = document.createElement('a')
          a.href = cvUrl
          a.download = 'Priyadarshan_CV.pdf'
          a.click()
        },
      },
    ]
    const work = projects.map((p) => ({
      id: `pj-${p.id}`,
      group: 'Projects',
      label: p.title,
      hint: sectors[p.sector].label,
      keywords: `${p.tagline} ${p.tech.join(' ')}`,
      icon: FolderKanban,
      run: () => {
        scrollToTarget('#projects')
        setTimeout(() => window.dispatchEvent(new CustomEvent('portfolio:open-project', { detail: p })), 350)
      },
    }))
    return [...actions, ...nav, ...work]
  }, [navigate, onNotify, theme, toggle])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items.slice(0, 12)
    return items.filter((it) => `${it.label} ${it.hint} ${it.group} ${it.keywords || ''}`.toLowerCase().includes(q))
  }, [items, query])

  useEffect(() => {
    lockScroll()
    const prev = document.activeElement
    requestAnimationFrame(() => inputRef.current?.focus())
    if (!prefersReducedMotion() && root.current) {
      gsap.fromTo('.cmd-bg', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 })
      gsap.fromTo('.cmd-box', { autoAlpha: 0, y: -16, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ease: 'editorial' })
    }
    return () => {
      unlockScroll()
      prev?.focus?.()
    }
  }, [])

  useEffect(() => {
    const activeIdx = Math.min(cursor, Math.max(0, filtered.length - 1))
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setCursor((c) => (filtered.length ? (c + 1) % filtered.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setCursor((c) => (filtered.length ? (c - 1 + filtered.length) % filtered.length : 0))
      } else if (e.key === 'Enter' && filtered[activeIdx]) {
        e.preventDefault()
        filtered[activeIdx].run()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [filtered, cursor, onClose])

  const activeIdx = Math.min(cursor, Math.max(0, filtered.length - 1))

  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label="Quick command palette" data-lenis-prevent className="fixed inset-0 z-[95] flex items-start justify-center p-4 pt-[12svh]">
      <div className="cmd-bg absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className="cmd-box glass relative w-full max-w-xl overflow-hidden rounded-3xl bg-bg2 shadow-[0_32px_96px_-24px_rgba(0,0,0,0.95)]">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5 sm:px-5">
          <Search size={17} className="shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setCursor(0)
            }}
            placeholder="Jump to section, open a project, or run action…"
            className="w-full bg-transparent text-sm text-fg outline-none placeholder:text-muted sm:text-base"
          />
          <button onClick={onClose} aria-label="Close command palette" className="grid size-8 shrink-0 place-items-center rounded-full border border-line bg-surface text-muted hover:text-fg">
            <X size={14} />
          </button>
        </div>

        <ul className="max-h-[54svh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-muted">No matching commands or projects.</li>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon
              const active = idx === activeIdx
              return (
                <li key={item.id}>
                  <button
                    onMouseEnter={() => setCursor(idx)}
                    onClick={() => {
                      item.run()
                      onClose()
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm transition-colors ${
                      active ? 'bg-surface text-fg' : 'text-shade hover:bg-surface/60'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-line bg-bg text-shade">
                        <Icon size={15} />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-fg">{item.label}</span>
                        <span className="block text-[11px] uppercase tracking-widest text-muted">{item.group}</span>
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-muted">
                      <span className="hidden sm:inline">{item.hint}</span>
                      <ArrowUpRight size={14} className={active ? 'text-fg' : 'opacity-40'} />
                    </span>
                  </button>
                </li>
              )
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-line bg-bg/80 px-4 py-2.5 text-[11px] text-muted">
          <span className="flex items-center gap-1.5">
            <Command size={12} /> Use arrows &amp; Enter to open
          </span>
          <span className="font-mono">ESC to close</span>
        </div>
      </div>
    </div>
  )
}

export default function CommandPalette({ open, onClose, onNotify }) {
  if (!open) return null
  return <CommandPaletteModal onClose={onClose} onNotify={onNotify} />
}

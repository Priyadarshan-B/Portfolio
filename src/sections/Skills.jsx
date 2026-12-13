import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Layers, Move, RotateCcw, Sparkles, Zap } from 'lucide-react'
import { useReveal } from '../hooks/useReveal'
import SectionHeading from '../components/ui/SectionHeading'
import { skillGroups } from '../data/profile'
import { projects } from '../data/projects'
import { Draggable, Flip, gsap, ScrollTrigger, useGSAP, isFinePointer, prefersReducedMotion } from '../lib/gsap'
import { scrollToTarget } from '../lib/smoothScroll'

const domainColors = {
  Frontend: 'var(--accent)',
  Backend: 'var(--emerald)',
  'Data & Analytics': 'var(--amber)',
  'DevOps & Tools': 'var(--accent3)',
}

const toolNotes = {
  React: 'Component architectures, custom hooks, and responsive interfaces across web and desktop products.',
  'Next.js': 'Server-rendered and static React applications tuned for SEO and fast first paint.',
  TypeScript: 'Strict type contracts across API clients, UI props, and shared data models.',
  JavaScript: 'Modern ES2022+ async pipelines, WebGL/canvas rendering, and interactive browser engineering.',
  'Tailwind CSS': 'Design-token systems, fluid responsive grids, and light/dark theme architectures.',
  HTML5: 'Semantic landmarks, accessible forms, and clean document structure.',
  CSS3: 'Custom properties, keyframe choreography, clip-path transitions, and layout precision.',
  Blazor: 'Component-based .NET 8 web UIs powered by SignalR real-time state updates.',
  'Node.js': 'Event-driven backend services, connection pooling, and local desktop sync engines.',
  Express: 'Modular REST APIs with custom JWT validation, middleware stacks, and error handling.',
  'C#': 'Strongly typed .NET 8 backend services and Entity Framework data access layers.',
  MongoDB: 'Document modeling, offline-first local sync queues, and multi-step commit flows.',
  MySQL: 'Relational schemas, optimized views, and high-concurrency batched inserts.',
  PostgreSQL: 'Analytical SQL reporting, relational integrity, and indexed query tuning.',
  Supabase: 'Managed Postgres, authentication, and public object storage delivery.',
  Python: 'Data wrangling scripts, statistical exploration, and automation pipelines.',
  Pandas: 'Cleaning messy CSV/SQL exports into structured, analysis-ready DataFrames.',
  NumPy: 'Vectorised numerical transformations and dataset preprocessing.',
  Jupyter: 'Reproducible exploratory analysis notebooks with inline visual storytelling.',
  Matplotlib: 'Publication-clear distribution, trend, and correlation charts.',
  'SQL Server': 'Enterprise reporting queries, stored procedures, and BI dataset preparation.',
  'Power BI': 'Interactive executive dashboards tracking operational KPIs and trends.',
  Excel: 'Pivot modeling, lookup auditing, and rapid stakeholder reporting sheets.',
  Docker: 'Reproducible multi-stage container builds for predictable server deployments.',
  Nginx: 'Reverse proxying, gzip compression, SPA routing, and static cache headers.',
  Linux: 'Shell scripting, process management, and production server administration.',
  Git: 'Clean branching workflows, atomic commits, and conflict-free release tagging.',
  GitHub: 'Source hosting, collaborative reviews, and automated deployment hooks.',
  Vercel: 'Instant edge-cached previews and zero-config frontend hosting.',
  Netlify: 'Edge functions, security headers, and continuous static builds.',
  Postman: 'Automated API test suites, auth token checks, and endpoint documentation.',
}

const allTools = skillGroups.flatMap((g) => g.items.map((it) => ({ ...it, group: g.title })))
const tabs = ['All', ...skillGroups.map((g) => g.title)]

function matchProjects(toolName) {
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  const key = norm(toolName)
  const aliases = { reactjs: 'react', nodejs: 'node', csharp: 'c', dotnetcore: 'blazor', sqlserver: 'sql' }
  return projects.filter((p) =>
    p.tech.some((t) => {
      const nt = norm(t)
      return nt.includes(key) || key.includes(nt) || (aliases[nt] && key.includes(aliases[nt]))
    }),
  )
}

function SkillIcon({ src, name, invert, size = 20 }) {
  const [err, setErr] = useState(false)
  if (err) {
    return (
      <span
        style={{ width: size, height: size }}
        className="grid shrink-0 place-items-center rounded-md border border-line bg-bg2 font-mono text-[10px] font-bold text-accent"
      >
        {name.slice(0, 2).toUpperCase()}
      </span>
    )
  }
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setErr(true)}
      className={`pointer-events-none shrink-0 object-contain ${invert ? 'dark:invert' : ''}`}
      style={{ width: size, height: size }}
    />
  )
}

export default function Skills() {
  const root = useRef(null)
  const arenaRef = useRef(null)
  const gridRef = useRef(null)
  const titleRef = useRef(null)
  const statusRef = useRef(null)
  const flipState = useRef(null)
  const scatteredRef = useRef(false)
  const [activeDomain, setActiveDomain] = useState('All')
  const [selectedTool, setSelectedTool] = useState(allTools[0])
  const [isScattered, setIsScattered] = useState(false)
  useReveal(root)

  const visibleCount = useMemo(
    () => (activeDomain === 'All' ? allTools.length : allTools.filter((t) => t.group === activeDomain).length),
    [activeDomain],
  )
  const linkedProjects = useMemo(() => matchProjects(selectedTool.name), [selectedTool.name])
  const activeTone = domainColors[selectedTool.group] || 'var(--accent)'

  const setStatus = useCallback((text) => {
    const el = statusRef.current
    if (!el || prefersReducedMotion()) {
      if (el) el.textContent = text
      return
    }
    gsap.to(el, { duration: 0.45, scrambleText: { text, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·', speed: 0.7 } })
  }, [])

  // Elastic entrance + Draggable + InertiaPlugin + Magnetic Hover Field inside the unified Sandbox
  useGSAP(
    () => {
      const arena = arenaRef.current
      const grid = gridRef.current
      if (!arena || !grid) return
      const tokens = gsap.utils.toArray(grid.querySelectorAll('.sk-token-visible'))
      if (!tokens.length || prefersReducedMotion()) return

      // Scroll-triggered spring entrance (keeps opacity crisp, animates transform only)
      gsap.from(tokens, {
        y: 28,
        scale: 0.86,
        rotate: () => gsap.utils.random(-5, 5),
        stagger: { each: 0.02, from: 'center' },
        duration: 0.75,
        ease: 'elastic.out(1, 0.6)',
        clearProps: 'transform',
        scrollTrigger: { trigger: arena, start: 'top 88%', once: true },
      })

      // Interactive Draggable + InertiaPlugin tossable skill tokens
      const draggables = Draggable.create(tokens, {
        type: 'x,y',
        bounds: arena,
        edgeResistance: 0.72,
        inertia: true,
        allowNativeTouchScrolling: true,
        minimumMovement: 6,
        onPress() {
          gsap.to(this.target, { scale: 1.09, zIndex: 40, duration: 0.2, ease: 'power2.out' })
          const tool = allTools.find((t) => t.name === this.target.dataset.skill)
          if (tool) {
            setSelectedTool(tool)
            setStatus(`GRABBED · ${tool.name.toUpperCase()} — FLICK TO LAUNCH`)
          }
        },
        onDragEnd() {
          scatteredRef.current = true
          setIsScattered(true)
        },
        onRelease() {
          gsap.to(this.target, { scale: 1, zIndex: 1, duration: 0.35, ease: 'back.out(2)' })
        },
        onClick() {
          const tool = allTools.find((t) => t.name === this.target.dataset.skill)
          if (tool) {
            setSelectedTool(tool)
            setStatus(`INSPECTING · ${tool.name.toUpperCase()}`)
          }
        },
      })

      // Magnetic cursor repulsion/tilt field on desktop when resting in grid
      let cleanupMouse = null
      if (isFinePointer()) {
        const movers = tokens.map((el) => ({
          el,
          qx: gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' }),
          qy: gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' }),
          qr: gsap.quickTo(el, 'rotation', { duration: 0.45, ease: 'power3.out' }),
        }))

        const onMove = (e) => {
          if (scatteredRef.current) return
          for (const m of movers) {
            if (Draggable.get(m.el)?.isDragging) continue
            const r = m.el.getBoundingClientRect()
            const cx = r.left + r.width / 2
            const cy = r.top + r.height / 2
            const dx = cx - e.clientX
            const dy = cy - e.clientY
            const dist = Math.hypot(dx, dy)
            if (dist < 130 && dist > 1) {
              const force = (1 - dist / 130) * 14
              m.qx((dx / dist) * force)
              m.qy((dy / dist) * force)
              m.qr((dx / dist) * 3.5)
            } else {
              m.qx(0)
              m.qy(0)
              m.qr(0)
            }
          }
        }
        const onLeave = () => {
          if (scatteredRef.current) return
          for (const m of movers) {
            m.qx(0)
            m.qy(0)
            m.qr(0)
          }
        }
        arena.addEventListener('pointermove', onMove, { passive: true })
        arena.addEventListener('pointerleave', onLeave)
        cleanupMouse = () => {
          arena.removeEventListener('pointermove', onMove)
          arena.removeEventListener('pointerleave', onLeave)
        }
      }

      return () => {
        cleanupMouse?.()
        draggables.forEach((d) => d.kill())
      }
    },
    { scope: root, dependencies: [activeDomain] },
  )

  // ScrambleText title when selected tool changes
  useGSAP(
    () => {
      if (prefersReducedMotion() || !titleRef.current) return
      gsap.to(titleRef.current, {
        duration: 0.45,
        scrambleText: { text: selectedTool.name, chars: 'upperAndLowerCase', speed: 0.75 },
      })
      gsap.fromTo('.sk-note', { y: 6, opacity: 0.25 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' })
    },
    { scope: root, dependencies: [selectedTool.name] },
  )

  // Snap all tokens smoothly back into aligned grid formation
  const snapGrid = useCallback(() => {
    const tokens = gridRef.current?.querySelectorAll('.sk-token-visible')
    if (!tokens?.length) return
    scatteredRef.current = false
    setIsScattered(false)
    gsap.to(tokens, {
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1,
      duration: 0.75,
      stagger: { each: 0.014, from: 'center' },
      ease: 'elastic.out(1, 0.6)',
      onComplete: () => tokens.forEach((el) => Draggable.get(el)?.update()),
    })
    setStatus('FORMATION LOCKED · DRAG OR BURST TO PLAY')
  }, [setStatus])

  // Ballistic Physics2D burst clamped strictly inside the Sandbox boundaries
  const burstPhysics = () => {
    const arena = arenaRef.current
    const tokens = gridRef.current?.querySelectorAll('.sk-token-visible')
    if (!arena || !tokens?.length || prefersReducedMotion()) return
    scatteredRef.current = true
    setIsScattered(true)

    const aRect = arena.getBoundingClientRect()
    const pad = 16
    tokens.forEach((el) => {
      const r = el.getBoundingClientRect()
      const curX = Number(gsap.getProperty(el, 'x')) || 0
      const curY = Number(gsap.getProperty(el, 'y')) || 0
      const baseLeft = r.left - aRect.left - curX
      const baseTop = r.top - aRect.top - curY
      const minX = -(baseLeft - pad)
      const maxX = Math.max(minX, aRect.width - pad - (baseLeft + r.width))
      const minY = -(baseTop - pad)
      const maxY = Math.max(minY, aRect.height - pad - (baseTop + r.height))

      gsap.to(el, {
        duration: 1.05,
        rotation: gsap.utils.random(-14, 14),
        physics2D: {
          velocity: gsap.utils.random(220, 440),
          angle: gsap.utils.random(200, 340),
          gravity: 540,
          friction: 0.04,
        },
        modifiers: {
          x: (v) => `${gsap.utils.clamp(minX, maxX, parseFloat(v))}px`,
          y: (v) => `${gsap.utils.clamp(minY, maxY, parseFloat(v))}px`,
        },
        onComplete: () => Draggable.get(el)?.update(),
      })
    })
    setStatus('PHYSICS2D BURST ACTIVE · GRAB ANY TOKEN OR RESET')
  }

  // Filter categories via GSAP Flip (and snap displaced tokens back first)
  const chooseDomain = (tab) => {
    if (tab === activeDomain) return
    const tokens = gridRef.current?.querySelectorAll('.sk-token')
    if (tokens?.length) {
      gsap.set(tokens, { x: 0, y: 0, rotation: 0 })
    }
    scatteredRef.current = false
    setIsScattered(false)
    if (!prefersReducedMotion() && gridRef.current) {
      flipState.current = Flip.getState(gridRef.current.querySelectorAll('.sk-token'))
    }
    setActiveDomain(tab)
    if (tab !== 'All') {
      const first = allTools.find((t) => t.group === tab)
      if (first) setSelectedTool(first)
    }
    setStatus(`FILTER · ${tab.toUpperCase()}`)
  }

  useLayoutEffect(() => {
    if (!flipState.current || prefersReducedMotion()) return
    const state = flipState.current
    flipState.current = null
    Flip.from(state, {
      duration: 0.55,
      ease: 'editorial',
      stagger: 0.015,
      scale: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' }),
    })
  }, [activeDomain])

  const openProject = (proj) => {
    scrollToTarget('#projects')
    setTimeout(() => window.dispatchEvent(new CustomEvent('portfolio:open-project', { detail: proj })), 350)
  }

  return (
    <section id="skills" ref={root} className="section">
      <div className="container-x">
        <SectionHeading
          index="03"
          eyebrow="Interactive stack"
          title="Tools I use to"
          accent="build the future"
          text="A tactile GSAP physics sandbox — grab and flick any technology, fire a Physics2D burst, or tap a tool to inspect shipped projects."
        />

        {/* Single Unified Interactive Physics Sandbox */}
        <div
          ref={arenaRef}
          data-reveal="up"
          className="glass relative overflow-hidden rounded-[2rem] bg-card shadow-xl"
          style={{
            backgroundImage:
              'linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        >
          {/* Top Sandbox Control Bar */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-bg2/90 px-4 py-3.5 sm:px-6">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter stack categories">
              {tabs.map((tab) => {
                const active = activeDomain === tab
                const color = domainColors[tab]
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => chooseDomain(tab)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:px-3.5 ${
                      active
                        ? 'border-accent bg-accent text-white'
                        : 'border-line bg-card text-shade hover:border-accent/50 hover:text-fg'
                    }`}
                  >
                    {color && (
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: active ? '#ffffff' : color }}
                      />
                    )}
                    {tab}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={burstPhysics}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber/40 bg-amber/12 px-3.5 py-1.5 text-xs font-semibold text-amber transition-colors hover:bg-amber hover:text-white"
              >
                <Zap size={13} /> Burst
              </button>
              <button
                type="button"
                onClick={snapGrid}
                disabled={!isScattered}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-fg transition-colors hover:border-accent disabled:opacity-45"
              >
                <RotateCcw size={13} /> Snap grid
              </button>
            </div>
          </div>

          {/* Interactive Draggable / Inertia / Magnetic Skill Field */}
          <div className="relative min-h-[20rem] p-4 sm:min-h-[22rem] sm:p-7">
            <div
              ref={gridRef}
              className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
            >
              {allTools.map((s) => {
                const isVisible = activeDomain === 'All' || s.group === activeDomain
                const isSelected = selectedTool.name === s.name
                const tone = domainColors[s.group] || 'var(--accent)'
                return (
                  <div
                    key={s.name}
                    role="button"
                    tabIndex={isVisible ? 0 : -1}
                    data-skill={s.name}
                    aria-pressed={isSelected}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setSelectedTool(s)
                        setStatus(`INSPECTING · ${s.name.toUpperCase()}`)
                      }
                    }}
                    onClick={() => {
                      if (prefersReducedMotion()) setSelectedTool(s)
                    }}
                    className={`sk-token ${isVisible ? 'sk-token-visible flex' : 'hidden'} group relative cursor-grab select-none items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left shadow-xs transition-colors active:cursor-grabbing ${
                      isSelected
                        ? 'border-accent bg-card-hover text-fg ring-1 ring-accent/30'
                        : 'border-line bg-card/95 text-shade hover:border-accent/55 hover:text-fg'
                    }`}
                  >
                    <SkillIcon src={s.icon} name={s.name} invert={s.invert} size={22} />
                    <span className="min-w-0 flex-1 truncate text-xs font-semibold sm:text-sm">{s.name}</span>
                    <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: tone }} />
                  </div>
                )
              })}
            </div>
          </div>

          {/* Integrated Single-Line Telemetry & Project Inspector Footer */}
          <div className="relative z-20 border-t border-line bg-bg2/95 px-4 py-4 sm:px-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 items-start gap-3 sm:items-center">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-line bg-card p-2">
                  <SkillIcon src={selectedTool.icon} name={selectedTool.name} invert={selectedTool.invert} size={24} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 ref={titleRef} className="font-display text-lg font-bold text-fg sm:text-xl">
                      {selectedTool.name}
                    </h3>
                    <span
                      className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest"
                      style={{ color: activeTone, borderColor: `color-mix(in oklab, ${activeTone} 40%, transparent)` }}
                    >
                      {selectedTool.group}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted">
                      <Layers size={11} style={{ color: activeTone }} /> {linkedProjects.length} shipped
                    </span>
                  </div>
                  <p className="sk-note mt-0.5 text-xs leading-relaxed text-shade sm:text-sm">
                    {toolNotes[selectedTool.name] || 'Core production technology used across full-stack engineering and analytics delivery.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {linkedProjects.slice(0, 3).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openProject(p)}
                    className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1 text-xs font-medium text-fg transition-colors hover:border-accent hover:text-accent"
                  >
                    <Sparkles size={11} style={{ color: activeTone }} />
                    {p.title}
                    <ArrowUpRight size={11} />
                  </button>
                ))}
                {linkedProjects.length > 3 && (
                  <span className="rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[10px] text-muted">
                    +{linkedProjects.length - 3} more
                  </span>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
              <span ref={statusRef} className="text-accent2">
                DRAG ANY TOKEN OR CLICK TO INSPECT
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Move size={11} /> {visibleCount} ACTIVE TOKENS · PHYSICS ENABLED
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

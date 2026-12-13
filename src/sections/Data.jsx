import { useMemo, useRef, useState } from 'react'
import { Database, FileSpreadsheet, LineChart, Sparkles, Table2 } from 'lucide-react'
import { gsap, useGSAP, prefersReducedMotion, isFinePointer } from '../lib/gsap'
import SectionHeading from '../components/ui/SectionHeading'

const capabilities = [
  { Icon: Table2, title: 'Data cleaning & wrangling', text: 'Pandas / NumPy pipelines that turn messy exports into tidy, trustworthy tables.', tone: 'text-accent border-accent/40 bg-accent/10' },
  { Icon: Database, title: 'SQL analysis & reporting', text: 'Joins, window functions and views that answer business questions straight from the source.', tone: 'text-emerald border-emerald/40 bg-emerald/10' },
  { Icon: LineChart, title: 'Exploratory analysis', text: 'Trends, outliers and correlations surfaced in Jupyter with clear Matplotlib visuals.', tone: 'text-accent2 border-accent2/40 bg-accent2/10' },
  { Icon: FileSpreadsheet, title: 'Dashboards & KPIs', text: 'Power BI and Excel dashboards that keep teams looking at the numbers that matter.', tone: 'text-amber border-amber/40 bg-amber/10' },
  { Icon: Sparkles, title: 'Data storytelling', text: 'Insights explained simply — what changed, why it matters and what to do next.', tone: 'text-accent3 border-accent3/40 bg-accent3/10' },
]

const W = 520
const H = 170

const ranges = {
  '7D': {
    delta: '+14.2%',
    series: [36, 42, 39, 51, 48, 62, 58, 70, 66, 74, 71, 82],
    bars: [54, 68, 45, 82, 76, 91, 64, 88],
    kpis: [
      { label: 'Rows processed', value: 42, suffix: 'K', color: 'text-accent' },
      { label: 'Data quality', value: 99, suffix: '%', color: 'text-emerald' },
      { label: 'Refresh time', value: 2, suffix: 's', color: 'text-accent2' },
    ],
    donut: [
      { label: 'Web', v: 52, c: 'var(--accent)' },
      { label: 'API', v: 30, c: 'var(--accent2)' },
      { label: 'Batch', v: 18, c: 'var(--accent3)' },
    ],
  },
  '30D': {
    delta: '+24.6%',
    series: [22, 30, 26, 38, 35, 47, 44, 58, 54, 66, 63, 78],
    bars: [42, 64, 51, 78, 69, 88, 73, 95],
    kpis: [
      { label: 'Rows processed', value: 128, suffix: 'K', color: 'text-accent' },
      { label: 'Data quality', value: 99, suffix: '%', color: 'text-emerald' },
      { label: 'Refresh time', value: 4, suffix: 's', color: 'text-accent2' },
    ],
    donut: [
      { label: 'Web', v: 46, c: 'var(--accent)' },
      { label: 'API', v: 32, c: 'var(--accent2)' },
      { label: 'Batch', v: 22, c: 'var(--accent3)' },
    ],
  },
  '90D': {
    delta: '+38.9%',
    series: [16, 20, 29, 25, 41, 38, 52, 49, 63, 72, 77, 86],
    bars: [35, 48, 60, 55, 74, 82, 89, 97],
    kpis: [
      { label: 'Rows processed', value: 384, suffix: 'K', color: 'text-accent' },
      { label: 'Data quality', value: 98, suffix: '%', color: 'text-emerald' },
      { label: 'Refresh time', value: 6, suffix: 's', color: 'text-accent2' },
    ],
    donut: [
      { label: 'Web', v: 41, c: 'var(--accent)' },
      { label: 'API', v: 37, c: 'var(--accent2)' },
      { label: 'Batch', v: 22, c: 'var(--accent3)' },
    ],
  },
}

const buildPaths = (series) => {
  const pts = series.map((v, i) => [(i / (series.length - 1)) * W, H - (v / 92) * H])
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  return { line, area: `${line} L${W} ${H} L0 ${H} Z`, pts }
}

export default function Data() {
  const root = useRef(null)
  const dash = useRef(null)
  const [range, setRange] = useState('30D')
  const [hoveredBar, setHoveredBar] = useState(null)

  const current = ranges[range]
  const { line, area, pts } = useMemo(() => buildPaths(current.series), [current.series])
  const donutSegments = useMemo(
    () => current.donut.map((d, i, a) => ({ ...d, off: a.slice(0, i).reduce((n, x) => n + x.v, 0) })),
    [current.donut],
  )

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const st = (start = 'top 78%') => ({ trigger: dash.current, start, once: true })

      gsap.from('.dt-cap', {
        x: -36,
        autoAlpha: 0,
        stagger: 0.09,
        duration: 0.85,
        ease: 'editorial',
        scrollTrigger: { trigger: '.dt-caps', start: 'top 82%', once: true },
      })
      gsap.from('.dt-cap-line', {
        scaleY: 0,
        duration: 1.4,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: '.dt-caps', start: 'top 82%', once: true },
      })

      gsap.from(dash.current, { y: 60, rotationX: 12, autoAlpha: 0, duration: 1.15, ease: 'editorial', scrollTrigger: st('top 85%') })
      gsap.fromTo(
        '.dt-line',
        { drawSVG: '0%' },
        { drawSVG: '100%', ease: 'none', scrollTrigger: { trigger: dash.current, start: 'top 78%', end: 'center 42%', scrub: 0.55 } },
      )
      gsap.fromTo(
        '.dt-area',
        { autoAlpha: 0 },
        { autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: dash.current, start: 'top 62%', end: 'center 42%', scrub: true } },
      )

      if (!isFinePointer() || !dash.current) return
      const rx = gsap.quickTo(dash.current, 'rotationX', { duration: 0.75 })
      const ry = gsap.quickTo(dash.current, 'rotationY', { duration: 0.75 })
      const move = (e) => {
        const r = dash.current.getBoundingClientRect()
        ry(((e.clientX - r.left) / r.width - 0.5) * 7)
        rx(-((e.clientY - r.top) / r.height - 0.5) * 5)
      }
      const leave = () => {
        rx(0)
        ry(0)
      }
      dash.current.addEventListener('pointermove', move)
      dash.current.addEventListener('pointerleave', leave)
      return () => {
        dash.current?.removeEventListener('pointermove', move)
        dash.current?.removeEventListener('pointerleave', leave)
      }
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.fromTo('.dt-line', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.85, ease: 'power3.out' })
      gsap.fromTo('.dt-dot', { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, stagger: 0.03, duration: 0.45, ease: 'back.out(2)' })
      gsap.fromTo('.dt-bar', { scaleY: 0 }, { scaleY: 1, stagger: 0.045, duration: 0.75, ease: 'back.out(1.4)' })
      gsap.fromTo(
        '.dt-seg',
        { attr: { 'stroke-dasharray': '0 100' } },
        {
          attr: { 'stroke-dasharray': (i) => `${donutSegments[i].v - 1.5} ${100 - donutSegments[i].v + 1.5}` },
          stagger: 0.15,
          duration: 0.85,
          ease: 'power3.inOut',
        },
      )
      gsap.utils.toArray('.dt-kpi').forEach((el) => {
        const o = { v: 0 }
        const end = Number(el.dataset.value)
        gsap.to(o, {
          v: end,
          duration: 0.9,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = Math.round(o.v)
          },
        })
      })
    },
    { scope: root, dependencies: [range] },
  )

  return (
    <section id="data" ref={root} className="section">
      <div className="container-x">
        <SectionHeading
          index="04"
          eyebrow="Data analytics"
          title="Turning raw data"
          accent="into decisions"
          text="Beyond building apps, I analyse data — cleaning it, querying it and shaping it into dashboards that make the next step obvious."
        />

        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <ol className="dt-caps relative space-y-6 pl-8 sm:space-y-7">
            <span aria-hidden className="dt-cap-line absolute bottom-2 left-[11px] top-2 w-[2px] origin-top rounded-full bg-accent/35" />
            {capabilities.map(({ Icon, title, text, tone }) => (
              <li key={title} className="dt-cap relative">
                <span className={`absolute -left-8 top-0.5 grid size-6 place-items-center rounded-full border ${tone}`}>
                  <Icon size={12} />
                </span>
                <h3 className="font-display text-base font-semibold text-fg sm:text-lg">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-shade">{text}</p>
              </li>
            ))}
          </ol>

          <div className="[perspective:1400px]">
            <div ref={dash} className="glass relative overflow-hidden rounded-[2rem] bg-card p-5 shadow-2xl will-change-transform sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-semibold text-fg">Insights dashboard</p>
                  <p className="text-xs text-muted">Interactive sample · Python + SQL + Power BI</p>
                </div>
                <div className="flex gap-1 rounded-full border border-line bg-surface p-1 text-xs" role="tablist" aria-label="Dashboard timeframe">
                  {Object.keys(ranges).map((t) => (
                    <button
                      key={t}
                      role="tab"
                      aria-selected={range === t}
                      onClick={() => setRange(t)}
                      className={`rounded-full px-3 py-1 font-mono transition-colors ${
                        range === t ? 'bg-accent font-semibold text-white' : 'text-muted hover:text-fg'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3">
                {current.kpis.map((k) => (
                  <div key={k.label} className="rounded-2xl border border-line bg-bg2/60 p-3 sm:p-4">
                    <p className="truncate text-[10px] text-muted sm:text-xs">{k.label}</p>
                    <p className={`mt-1 font-display text-xl font-bold sm:text-3xl ${k.color}`}>
                      <span className="dt-kpi tabular-nums" data-value={k.value}>
                        {k.value}
                      </span>
                      <span>{k.suffix}</span>
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-line bg-bg2/60 p-4">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Trend velocity ({range})</span>
                  <span className="rounded-full border border-emerald/30 bg-emerald/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald">
                    ▲ {current.delta}
                  </span>
                </div>
                <svg viewBox={`0 -8 ${W} ${H + 16}`} className="mt-3 h-auto w-full overflow-visible">
                  {[0.25, 0.5, 0.75].map((g) => (
                    <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} strokeDasharray="4 6" stroke="var(--line)" />
                  ))}
                  <path className="dt-area" d={area} style={{ fill: 'color-mix(in oklab, var(--accent) 11%, transparent)' }} />
                  <path className="dt-line" d={line} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  {pts.map(([x, y], idx) => (
                    <circle key={idx} cx={x} cy={y} r="3.2" fill="var(--card)" stroke="var(--accent2)" strokeWidth="2" className="dt-dot" />
                  ))}
                </svg>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <div className="rounded-2xl border border-line bg-bg2/60 p-4">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span>Weekly volume</span>
                    <span className="font-mono font-semibold text-accent">{hoveredBar != null ? `D${hoveredBar + 1}: ${current.bars[hoveredBar]}%` : 'Hover bar'}</span>
                  </div>
                  <div className="mt-3 flex h-28 items-end gap-1.5 sm:gap-2.5">
                    {current.bars.map((b, i) => (
                      <button
                        key={i}
                        type="button"
                        onPointerEnter={() => setHoveredBar(i)}
                        onPointerLeave={() => setHoveredBar(null)}
                        onFocus={() => setHoveredBar(i)}
                        onBlur={() => setHoveredBar(null)}
                        aria-label={`Period ${i + 1}: ${b}%`}
                        className="group relative flex flex-1 items-end"
                        style={{ height: `${b}%` }}
                      >
                        <span
                          className={`dt-bar block size-full origin-bottom rounded-t-md transition-colors ${
                            hoveredBar === i ? 'bg-amber' : i % 2 === 0 ? 'bg-accent' : 'bg-accent2'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-bg2/60 p-4">
                  <svg viewBox="0 0 42 42" className="size-24 -rotate-90 sm:size-26">
                    <circle cx="21" cy="21" r="15.9" fill="none" strokeWidth="5" stroke="var(--line)" />
                    {donutSegments.map((d) => (
                      <circle
                        key={d.label}
                        className="dt-seg"
                        cx="21"
                        cy="21"
                        r="15.9"
                        fill="none"
                        stroke={d.c}
                        strokeWidth="5"
                        pathLength="100"
                        strokeDasharray={`${d.v - 1.5} ${100 - d.v + 1.5}`}
                        strokeDashoffset={-d.off}
                      />
                    ))}
                  </svg>
                  <div className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] font-medium text-shade">
                    {donutSegments.map((d) => (
                      <span key={d.label} className="inline-flex items-center gap-1.5">
                        <span className="size-2 rounded-full" style={{ backgroundColor: d.c }} />
                        {d.label} {d.v}%
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

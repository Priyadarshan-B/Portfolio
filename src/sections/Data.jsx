import { useRef } from 'react'
import { Database, FileSpreadsheet, LineChart, Sparkles, Table2 } from 'lucide-react'
import { gsap, useGSAP, prefersReducedMotion, isFinePointer } from '../lib/gsap'
import SectionHeading from '../components/ui/SectionHeading'

const capabilities = [
  { Icon: Table2, title: 'Data cleaning & wrangling', text: 'Pandas / NumPy pipelines that turn messy exports into tidy, trustworthy tables.' },
  { Icon: Database, title: 'SQL analysis & reporting', text: 'Joins, window functions and views that answer business questions straight from the source.' },
  { Icon: LineChart, title: 'Exploratory analysis', text: 'Trends, outliers and correlations surfaced in Jupyter with clear Matplotlib visuals.' },
  { Icon: FileSpreadsheet, title: 'Dashboards & KPIs', text: 'Power BI and Excel dashboards that keep teams looking at the numbers that matter.' },
  { Icon: Sparkles, title: 'Data storytelling', text: 'Insights explained simply — what changed, why it matters and what to do next.' },
]

// static, illustrative series → SVG paths (computed once at module load)
const series = [22, 30, 26, 38, 35, 47, 44, 58, 54, 66, 63, 78]
const W = 520, H = 170
const pts = series.map((v, i) => [(i / (series.length - 1)) * W, H - (v / 90) * H])
const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
const area = `${line} L${W} ${H} L0 ${H} Z`
const bars = [42, 64, 51, 78, 69, 88, 73, 95]
const donut = [{ v: 46, c: 'var(--accent)' }, { v: 32, c: 'var(--accent2)' }, { v: 22, c: 'var(--accent3)' }]
  .map((d, i, a) => ({ ...d, off: a.slice(0, i).reduce((n, x) => n + x.v, 0) }))
const kpis = [{ label: 'Rows processed', value: 128, suffix: 'K' }, { label: 'Data quality', value: 99, suffix: '%' }, { label: 'Refresh time', value: 4, suffix: 's' }]

export default function Data() {
  const root = useRef(null)
  const dash = useRef(null)

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const st = (start = 'top 75%') => ({ trigger: dash.current, start, once: true })

    gsap.from('.dt-cap', { x: -40, autoAlpha: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.dt-caps', start: 'top 80%', once: true } })
    gsap.from('.dt-cap-line', { scaleY: 0, duration: 1.6, ease: 'power3.inOut', scrollTrigger: { trigger: '.dt-caps', start: 'top 80%', once: true } })

    gsap.from(dash.current, { y: 80, rotationX: 18, autoAlpha: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: st('top 85%') })
    // line draws with the scroll, area fades in behind it
    gsap.fromTo('.dt-line', { drawSVG: '0%' }, { drawSVG: '100%', ease: 'none', scrollTrigger: { trigger: dash.current, start: 'top 75%', end: 'center 40%', scrub: 0.6 } })
    gsap.fromTo('.dt-area', { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: dash.current, start: 'top 60%', end: 'center 40%', scrub: true } })
    gsap.from('.dt-bar', { scaleY: 0, stagger: 0.06, duration: 1, ease: 'back.out(1.6)', scrollTrigger: st() })
    gsap.from('.dt-seg', { attr: { 'stroke-dasharray': '0 100' }, stagger: 0.25, duration: 1.2, ease: 'power3.inOut', scrollTrigger: st() })
    gsap.utils.toArray('.dt-kpi').forEach((el) => {
      const o = { v: 0 }, end = +el.dataset.value
      gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: st(), onUpdate: () => { el.textContent = Math.round(o.v) } })
    })

    if (!isFinePointer()) return
    const rx = gsap.quickTo(dash.current, 'rotationX', { duration: 0.8 }), ry = gsap.quickTo(dash.current, 'rotationY', { duration: 0.8 })
    const move = (e) => { const r = dash.current.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 8); rx(-((e.clientY - r.top) / r.height - 0.5) * 6) }
    const leave = () => { rx(0); ry(0) }
    dash.current.addEventListener('pointermove', move)
    dash.current.addEventListener('pointerleave', leave)
    return () => { dash.current?.removeEventListener('pointermove', move); dash.current?.removeEventListener('pointerleave', leave) }
  }, { scope: root })

  return (
    <section id="data" ref={root} className="section">
      <div className="container-x">
        <SectionHeading index="04" eyebrow="Data analytics" title="Turning raw data" accent="into decisions" text="Beyond building apps, I analyse data — cleaning it, querying it and shaping it into dashboards that make the next step obvious." />

        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <ol className="dt-caps relative space-y-7 pl-8">
            <span aria-hidden className="dt-cap-line absolute bottom-2 left-[11px] top-2 w-px origin-top bg-linear-to-b from-accent2 via-accent to-transparent" />
            {capabilities.map(({ Icon, title, text }) => (
              <li key={title} className="dt-cap relative">
                <span className="absolute -left-8 top-0.5 grid size-6 place-items-center rounded-full border border-accent2/50 bg-bg text-accent2"><Icon size={13} /></span>
                <h3 className="font-display text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ol>

          <div className="[perspective:1400px]">
            <div ref={dash} className="glass relative overflow-hidden rounded-[2rem] p-5 shadow-[0_40px_120px_-50px_var(--accent)] will-change-transform sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-semibold">Insights dashboard</p>
                  <p className="text-xs text-muted">Illustrative sample · Python + SQL + Power BI</p>
                </div>
                <div className="flex gap-1 rounded-full border border-line p-1 text-xs">
                  {['7D', '30D', '90D'].map((t, i) => <span key={t} className={`rounded-full px-3 py-1 ${i === 1 ? 'bg-fg text-bg' : 'text-muted'}`}>{t}</span>)}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                {kpis.map((k) => (
                  <div key={k.label} className="rounded-2xl border border-line bg-bg/40 p-3 sm:p-4">
                    <p className="text-[11px] text-muted sm:text-xs">{k.label}</p>
                    <p className="mt-1 font-display text-2xl font-bold sm:text-3xl"><span className="dt-kpi gradient-text" data-value={k.value}>{k.value}</span><span className="gradient-text">{k.suffix}</span></p>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-line bg-bg/40 p-4">
                <div className="flex items-center justify-between text-xs text-muted"><span>Monthly trend</span><span className="text-emerald-400">▲ 24.6%</span></div>
                <svg viewBox={`0 -6 ${W} ${H + 12}`} className="mt-3 h-auto w-full overflow-visible">
                  <defs>
                    <linearGradient id="dtA" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style={{ stopColor: 'var(--accent)', stopOpacity: .35 }} /><stop offset="1" style={{ stopColor: 'var(--accent)', stopOpacity: 0 }} /></linearGradient>
                    <linearGradient id="dtL" x1="0" x2="1"><stop offset="0" style={{ stopColor: 'var(--accent2)' }} /><stop offset="1" style={{ stopColor: 'var(--accent3)' }} /></linearGradient>
                  </defs>
                  {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} strokeDasharray="4 6" style={{ stroke: 'var(--line)' }} />)}
                  <path className="dt-area" d={area} fill="url(#dtA)" />
                  <path className="dt-line" d={line} fill="none" stroke="url(#dtL)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              <div className="mt-4 grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-4">
                <div className="rounded-2xl border border-line bg-bg/40 p-4">
                  <p className="text-xs text-muted">Weekly volume</p>
                  <div className="mt-3 flex h-28 items-end gap-1.5 sm:gap-2.5">
                    {bars.map((b, i) => (
                      <div key={i} className="group relative flex-1" style={{ height: `${b}%` }}>
                        <span className="dt-bar block size-full origin-bottom rounded-t-md bg-linear-to-t from-accent/40 to-accent2 transition-[filter] group-hover:brightness-125" />
                        <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 rounded bg-fg px-1.5 py-0.5 text-[10px] text-bg opacity-0 transition-opacity group-hover:opacity-100">{b}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-bg/40 p-4">
                  <svg viewBox="0 0 42 42" className="size-24 -rotate-90 sm:size-28">
                    <circle cx="21" cy="21" r="15.9" fill="none" strokeWidth="5" style={{ stroke: 'var(--line)' }} />
                    {donut.map((d) => (
                      <circle key={d.c} className="dt-seg" cx="21" cy="21" r="15.9" fill="none" style={{ stroke: d.c }} strokeWidth="5" pathLength="100" strokeDasharray={`${d.v - 1.5} ${100 - d.v + 1.5}`} strokeDashoffset={-d.off} />
                    ))}
                  </svg>
                  <p className="mt-2 text-[11px] text-muted">Channel mix</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

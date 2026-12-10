import { useEffect, useRef, useState } from 'react'
import { MapPin, MousePointerClick, Navigation } from 'lucide-react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'

const LAT = 11.1085, LON = 77.3411 // Tirupur, Tamil Nadu
const BBOX = [LON - 0.09, LAT - 0.055, LON + 0.09, LAT + 0.055].join('%2C')
const SRC = `https://www.openstreetmap.org/export/embed.html?bbox=${BBOX}&layer=mapnik`
const GMAPS = `https://www.google.com/maps/search/?api=1&query=${LAT},${LON}`

const istTime = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date())

/**
 * Theme-tinted OpenStreetMap embed. The iframe only loads when the card nears the viewport,
 * and a shield keeps page scrolling smooth until the visitor clicks to interact.
 */
export default function LocationMap({ location }) {
  const root = useRef(null)
  const [load, setLoad] = useState(false)
  const [live, setLive] = useState(false)
  const [time, setTime] = useState(istTime)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setLoad(true); io.disconnect() } }, { rootMargin: '400px' })
    io.observe(root.current)
    const t = setInterval(() => setTime(istTime()), 30_000)
    return () => { io.disconnect(); clearInterval(t) }
  }, [])

  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.fromTo(root.current, { clipPath: 'inset(12% 18% 12% 18% round 3rem)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 1.5rem)', ease: 'none',
      scrollTrigger: { trigger: root.current, start: 'top 95%', end: 'top 45%', scrub: 0.6 },
    })
    gsap.from('.map-pin', { y: -80, autoAlpha: 0, duration: 1.1, ease: 'bounce.out', scrollTrigger: { trigger: root.current, start: 'top 60%', once: true } })
    gsap.from('.map-card', { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 60%', once: true } })
  }, { scope: root })

  return (
    <div ref={root} className="relative mt-5 h-[22rem] overflow-hidden rounded-3xl border border-line bg-card sm:h-[26rem]" onMouseLeave={() => setLive(false)}>
      {load && (
        <iframe title={`Map of ${location}`} src={SRC} loading="lazy" referrerPolicy="no-referrer"
          className="absolute inset-0 size-full scale-[1.02] border-0 [filter:saturate(.55)_contrast(1.05)] dark:[filter:invert(.92)_hue-rotate(190deg)_saturate(.75)_brightness(.85)_contrast(1.1)]" />
      )}
      {/* tint + vignette so the map sits in the theme */}
      <div className="pointer-events-none absolute inset-0 bg-accent/10 mix-blend-color" />
      <div className="pointer-events-none absolute inset-0 [background:radial-gradient(ellipse_at_center,transparent_40%,var(--bg)_120%)]" />

      {/* custom pin */}
      <div className="map-pin pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
        <span className="absolute left-1/2 top-full size-16 -translate-x-1/2 -translate-y-1/2 animate-[pulse-ring_2.2s_ease-out_infinite] rounded-full bg-accent2/40" />
        <span className="relative grid size-11 place-items-center rounded-full rounded-br-none bg-linear-to-br from-accent to-accent2 text-white shadow-[0_10px_30px_-6px_var(--accent)] [transform:rotate(45deg)]">
          <MapPin size={18} className="-rotate-45" />
        </span>
      </div>

      {/* shield: keeps wheel/touch scrolling on the page until clicked */}
      {!live && (
        <button onClick={() => setLive(true)} aria-label="Interact with the map" className="group absolute inset-0 flex items-end justify-end p-4">
          <span className="flex items-center gap-1.5 rounded-full bg-bg/80 px-3 py-1.5 text-xs text-muted opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
            <MousePointerClick size={13} /> Click to explore the map
          </span>
        </button>
      )}

      <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-2 sm:left-6 sm:top-6">
        <div className="map-card glass pointer-events-auto rounded-2xl px-4 py-3 shadow-xl">
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted">Based in</p>
          <p className="mt-0.5 font-display text-lg font-semibold">{location}</p>
          <p className="mt-1 font-mono text-xs text-muted">{LAT.toFixed(4)}° N · {LON.toFixed(4)}° E</p>
        </div>
        <div className="map-card glass pointer-events-auto flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm shadow-xl">
          <span className="relative flex size-2"><span className="absolute inset-0 animate-[pulse-ring_2s_ease-out_infinite] rounded-full bg-emerald-400" /><span className="size-2 rounded-full bg-emerald-400" /></span>
          <span className="font-mono tabular-nums">{time} IST</span>
          <span className="text-muted">· Remote worldwide</span>
        </div>
      </div>

      <a href={GMAPS} target="_blank" rel="noopener noreferrer" className="map-card btn btn-primary absolute right-4 top-4 !px-4 !py-2.5 sm:right-6 sm:top-6">
        <Navigation size={15} /> Directions
      </a>
    </div>
  )
}

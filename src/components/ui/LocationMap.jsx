import { useEffect, useRef, useState } from 'react'
import { MapPin, MousePointerClick, Navigation } from 'lucide-react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'

const LAT = 11.174162
const LON = 77.305011 // Tirupur, Tamil Nadu
const BBOX = [LON - 0.09, LAT - 0.055, LON + 0.09, LAT + 0.055].join('%2C')
const SRC = `https://www.openstreetmap.org/export/embed.html?bbox=${BBOX}&layer=mapnik`
const GMAPS = `https://www.google.com/maps/search/?api=1&query=${LAT},${LON}`

const istTime = () =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date())

/**
 * Full-color theme-adaptive OpenStreetMap embed (no grayscale).
 * Lazy-loaded when near viewport, with scroll shield until clicked.
 */
export default function LocationMap({ location }) {
  const root = useRef(null)
  const [load, setLoad] = useState(false)
  const [live, setLive] = useState(false)
  const [time, setTime] = useState(istTime)

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad(true)
          io.disconnect()
        }
      },
      { rootMargin: '400px' },
    )
    io.observe(root.current)
    const t = setInterval(() => setTime(istTime()), 30_000)
    return () => {
      io.disconnect()
      clearInterval(t)
    }
  }, [])

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.fromTo(
        root.current,
        { clipPath: 'inset(10% 14% 10% 14% round 2.5rem)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 1.5rem)',
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top 94%', end: 'top 46%', scrub: 0.5 },
        },
      )
      gsap.from('.map-pin', {
        y: -70,
        autoAlpha: 0,
        duration: 1.0,
        ease: 'bounce.out',
        scrollTrigger: { trigger: root.current, start: 'top 65%', once: true },
      })
      gsap.from('.map-card', {
        y: 26,
        autoAlpha: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'editorial',
        scrollTrigger: { trigger: root.current, start: 'top 65%', once: true },
      })
    },
    { scope: root },
  )

  return (
    <div
      ref={root}
      className="relative mt-6 h-[22rem] overflow-hidden rounded-3xl border border-line bg-bg2 sm:h-[26rem]"
      onMouseLeave={() => setLive(false)}
    >
      {load && (
        <iframe
          title={`Map of ${location}`}
          src={SRC}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="absolute inset-0 size-full scale-[1.03] border-0 [filter:saturate(1.18)_contrast(1.04)] dark:[filter:invert(.92)_hue-rotate(185deg)_saturate(1.28)_brightness(.86)_contrast(1.08)]"
        />
      )}

      {/* Subtle solid border frame (no gradient, no grayscale) */}
      <div className="pointer-events-none absolute inset-0 border-[10px] border-bg/35" />

      {/* Vibrant Cobalt pin with Cyan/Accent pulse */}
      <div className="map-pin pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
        <span className="absolute left-1/2 top-full size-16 -translate-x-1/2 -translate-y-1/2 animate-[pulse-ring_2.2s_ease-out_infinite] rounded-full bg-accent2/45" />
        <span className="relative grid size-11 place-items-center rounded-full rounded-br-none border-2 border-white bg-accent text-white shadow-[0_12px_30px_-6px_rgba(37,99,235,0.65)] [transform:rotate(45deg)]">
          <MapPin size={18} className="-rotate-45" />
        </span>
      </div>

      {/* Scroll protection shield */}
      {!live && (
        <button onClick={() => setLive(true)} aria-label="Interact with the map" className="group absolute inset-0 flex items-end justify-end p-4">
          <span className="flex items-center gap-1.5 rounded-full border border-line bg-card/95 px-3 py-1.5 text-xs text-fg opacity-0 shadow-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
            <MousePointerClick size={13} className="text-accent" /> Click to explore map
          </span>
        </button>
      )}

      <div className="pointer-events-none absolute left-3 top-3 flex max-w-[calc(100%-6.5rem)] flex-col gap-2 sm:left-6 sm:top-6">
        <div className="map-card glass pointer-events-auto rounded-2xl bg-card/95 px-3.5 py-2.5 shadow-xl sm:px-4 sm:py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-accent2">Based in</p>
          <p className="mt-0.5 truncate font-display text-base font-semibold text-fg sm:text-lg">{location}</p>
          <p className="mt-1 font-mono text-[11px] text-muted">
            {LAT.toFixed(4)}° N · {LON.toFixed(4)}° E
          </p>
        </div>
        <div className="map-card glass pointer-events-auto hidden items-center gap-2.5 rounded-2xl bg-card/95 px-4 py-2 text-xs shadow-xl sm:inline-flex">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-[pulse-ring_2s_ease-out_infinite] rounded-full bg-emerald" />
            <span className="size-2 rounded-full bg-emerald" />
          </span>
          <span className="font-mono tabular-nums text-fg">{time} IST</span>
          <span className="text-muted">· Remote worldwide</span>
        </div>
      </div>

      <a
        href={GMAPS}
        target="_blank"
        rel="noopener noreferrer"
        className="map-card btn btn-primary absolute right-3 top-3 !px-3.5 !py-2 text-xs sm:right-6 sm:top-6 sm:!px-4 sm:!py-2.5 sm:text-sm"
      >
        <Navigation size={14} /> <span className="hidden sm:inline">Directions</span>
      </a>
    </div>
  )
}

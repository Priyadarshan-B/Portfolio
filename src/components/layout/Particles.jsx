import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/gsap'

/**
 * Full-viewport constellation field drawn on one 2D canvas.
 * Particles drift, link up when close, gather around the cursor and stream with scroll velocity.
 * Cost-capped: density scales with screen area, DPR ≤ 1.5, paused while the tab is hidden.
 */
export default function Particles() {
  const canvas = useRef(null)

  useEffect(() => {
    const cvs = canvas.current
    const ctx = cvs.getContext('2d')
    const reduced = prefersReducedMotion()
    let w = 0, h = 0, dpr = 1, pts = []
    const mouse = { x: -9999, y: -9999 }
    let vel = 0
    let rgb = [91, 140, 255], rgb2 = [34, 211, 238]

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement)
      const toRgb = (hex) => { const n = parseInt(hex.trim().slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }
      try { rgb = toRgb(cs.getPropertyValue('--accent')); rgb2 = toRgb(cs.getPropertyValue('--accent2')) } catch { /* keep defaults */ }
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = window.innerWidth; h = window.innerHeight
      cvs.width = w * dpr; cvs.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round(Math.min(150, Math.max(40, (w * h) / 13000)))
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
        r: Math.random() * 1.4 + 0.4, z: Math.random() * 0.8 + 0.2, c: Math.random() < 0.3,
      }))
    }

    const LINK = 120, LINK2 = LINK * LINK, PULL = 170
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      vel *= 0.92
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy - vel * p.z
        const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy)
        if (d < PULL) { p.x += dx * 0.006 * p.z; p.y += dy * 0.006 * p.z }
        if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10
        if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10
      }
      ctx.lineWidth = 0.6
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy
          if (d2 > LINK2) continue
          const near = Math.hypot(mouse.x - a.x, mouse.y - a.y) < PULL
          ctx.strokeStyle = `rgba(${(near ? rgb2 : rgb).join(',')},${(1 - d2 / LINK2) * (near ? 0.45 : 0.14)})`
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
        }
      }
      for (const p of pts) {
        ctx.fillStyle = `rgba(${(p.c ? rgb2 : rgb).join(',')},${0.35 + p.z * 0.55})`
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.6 + p.z), 0, Math.PI * 2); ctx.fill()
      }
    }

    readColors(); resize(); draw()
    const themeObs = new MutationObserver(readColors)
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    // ignore mobile URL-bar height jitter
    const onResize = () => {
      if (window.innerWidth === w && Math.abs(window.innerHeight - h) < 140) return
      resize(); if (reduced) draw()
    }
    window.addEventListener('resize', onResize)
    if (reduced) return () => { themeObs.disconnect(); window.removeEventListener('resize', onResize) }

    const move = (e) => { mouse.x = e.clientX; mouse.y = e.clientY }
    const leave = () => { mouse.x = mouse.y = -9999 }
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { vel = gsap.utils.clamp(-14, 14, s.getVelocity() / 260) } })
    const tick = () => { if (!document.hidden) draw() }
    gsap.ticker.add(tick)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('mouseleave', leave)
    return () => {
      gsap.ticker.remove(tick); st.kill(); themeObs.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('mouseleave', leave)
    }
  }, [])

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 -z-10 size-full opacity-70 dark:opacity-90" />
}

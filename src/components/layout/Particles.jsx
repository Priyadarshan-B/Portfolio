import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/gsap'

/**
 * Full-viewport monochrome constellation field drawn on one 2D canvas.
 * Optimized: precomputes pointer proximity per particle outside the inner pair loop,
 * scales particle count to screen size, caps DPR <= 1.5, and pauses when tab is hidden.
 */
export default function Particles() {
  const canvas = useRef(null)

  useEffect(() => {
    const cvs = canvas.current
    const ctx = cvs.getContext('2d')
    const reduced = prefersReducedMotion()
    let w = 0
    let h = 0
    let dpr = 1
    let pts = []
    const mouse = { x: -9999, y: -9999 }
    let vel = 0
    let rgb = [166, 166, 180]
    let rgb2 = [230, 230, 238]

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement)
      const toRgb = (hex) => {
        const clean = hex.trim().replace('#', '')
        if (clean.length !== 6) return null
        const n = parseInt(clean, 16)
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
      }
      try {
        rgb = toRgb(cs.getPropertyValue('--accent')) || rgb
        rgb2 = toRgb(cs.getPropertyValue('--accent2')) || rgb2
      } catch {
        /* keep defaults */
      }
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = window.innerWidth
      h = window.innerHeight
      cvs.width = w * dpr
      cvs.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const cap = w < 640 ? 48 : 105
      const n = Math.round(Math.min(cap, Math.max(28, (w * h) / 16000)))
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        r: Math.random() * 1.2 + 0.4,
        z: Math.random() * 0.8 + 0.2,
        c: Math.random() < 0.25,
        near: false,
      }))
    }

    const LINK = 118
    const LINK2 = LINK * LINK
    const PULL = 160
    const PULL2 = PULL * PULL

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      vel *= 0.92
      for (const p of pts) {
        p.x += p.vx
        p.y += p.vy - vel * p.z
        const dx = mouse.x - p.x
        const dy = mouse.y - p.y
        const d2 = dx * dx + dy * dy
        p.near = d2 < PULL2
        if (p.near) {
          p.x += dx * 0.005 * p.z
          p.y += dy * 0.005 * p.z
        }
        if (p.x < -10) p.x = w + 10
        else if (p.x > w + 10) p.x = -10
        if (p.y < -10) p.y = h + 10
        else if (p.y > h + 10) p.y = -10
      }

      ctx.lineWidth = 0.6
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const d2 = dx * dx + dy * dy
          if (d2 > LINK2) continue
          const hot = a.near || b.near
          const c = hot ? rgb2 : rgb
          ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${(1 - d2 / LINK2) * (hot ? 0.34 : 0.12)})`
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
        }
      }

      for (const p of pts) {
        const c = p.c || p.near ? rgb2 : rgb
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${0.28 + p.z * 0.48})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * (0.6 + p.z), 0, Math.PI * 2)
        ctx.fill()
      }
    }

    readColors()
    resize()
    draw()
    const themeObs = new MutationObserver(readColors)
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    const onResize = () => {
      if (window.innerWidth === w && Math.abs(window.innerHeight - h) < 140) return
      resize()
      if (reduced) draw()
    }
    window.addEventListener('resize', onResize)
    if (reduced) {
      return () => {
        themeObs.disconnect()
        window.removeEventListener('resize', onResize)
      }
    }

    const move = (e) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
    }
    const leave = () => {
      mouse.x = mouse.y = -9999
    }
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (s) => {
        vel = gsap.utils.clamp(-12, 12, s.getVelocity() / 280)
      },
    })
    const tick = () => {
      if (!document.hidden) draw()
    }
    gsap.ticker.add(tick)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('mouseleave', leave)
    return () => {
      gsap.ticker.remove(tick)
      st.kill()
      themeObs.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('mouseleave', leave)
    }
  }, [])

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 -z-10 size-full opacity-75" />
}

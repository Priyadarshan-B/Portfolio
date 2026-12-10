import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'

/** Fixed, GPU-cheap animated aurora + grid backdrop. */
export default function Aurora() {
  const root = useRef(null)
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.utils.toArray('.blob').forEach((b, i) => {
        gsap.to(b, {
          x: `random(-18, 18, 1)vw`, y: `random(-14, 14, 1)vh`, scale: `random(0.8, 1.3)`,
          duration: `random(14, 22)`, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: -i * 3,
        })
      })
    },
    { scope: root },
  )
  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="blob absolute -left-[10vw] -top-[15vh] size-[55vmax] rounded-full opacity-[.28] blur-[110px] will-change-transform dark:opacity-[.32]" style={{ background: 'radial-gradient(circle, var(--accent), transparent 65%)' }} />
      <div className="blob absolute -right-[15vw] top-[20vh] size-[48vmax] rounded-full opacity-20 blur-[110px] will-change-transform dark:opacity-25" style={{ background: 'radial-gradient(circle, var(--accent2), transparent 65%)' }} />
      <div className="blob absolute bottom-[-20vh] left-[25vw] size-[45vmax] rounded-full opacity-15 blur-[120px] will-change-transform dark:opacity-20" style={{ background: 'radial-gradient(circle, var(--accent3), transparent 65%)' }} />
      <div className="absolute inset-0 opacity-[.5] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
        style={{ backgroundImage: 'linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)', backgroundSize: '64px 64px' }} />
    </div>
  )
}

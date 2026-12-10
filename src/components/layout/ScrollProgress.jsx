import { useRef } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'

export default function ScrollProgress() {
  const bar = useRef(null)
  useGSAP(() => {
    gsap.to(bar.current, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3, invalidateOnRefresh: true },
    })
  })
  return <div ref={bar} aria-hidden className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left scale-x-0 bg-linear-to-r from-accent via-accent2 to-accent3" />
}

import { useEffect, useRef } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { gsap } from '../../lib/gsap'

export default function Toast({ toast, onDone }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!toast) return
    const el = ref.current
    const tl = gsap.timeline({ onComplete: onDone })
    tl.fromTo(el, { y: 40, autoAlpha: 0, scale: 0.95 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(1.6)' })
      .to(el, { y: 20, autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, '+=3.6')
    return () => tl.kill()
  }, [toast, onDone])
  if (!toast) return null
  const ok = toast.type === 'success'
  return (
    <div ref={ref} role="status" aria-live="polite" className="glass invisible fixed bottom-6 left-1/2 z-[90] flex w-[min(92vw,26rem)] -translate-x-1/2 items-start gap-3 rounded-2xl p-4 shadow-2xl">
      {ok ? <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-400" /> : <XCircle className="mt-0.5 shrink-0 text-rose-400" />}
      <div>
        <p className="font-semibold">{toast.title}</p>
        <p className="text-sm text-muted">{toast.text}</p>
      </div>
    </div>
  )
}

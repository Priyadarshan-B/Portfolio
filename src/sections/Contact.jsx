import { useCallback, useRef, useState } from 'react'
import { Check, Copy, Loader2, Mail, MapPin, Phone, Rocket } from 'lucide-react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { useReveal } from '../hooks/useReveal'
import { profile } from '../data/profile'
import { SocialIcon } from '../components/ui/Icons'
import Magnetic from '../components/ui/Magnetic'
import Toast from '../components/ui/Toast'
import GhostNumber from '../components/ui/GhostNumber'
import LocationMap from '../components/ui/LocationMap'

const EJS = {
  service: import.meta.env.VITE_EMAILJS_SERVICE || 'service_0pa5y0d',
  template: import.meta.env.VITE_EMAILJS_TEMPLATE || 'template_0n36gma',
  key: import.meta.env.VITE_EMAILJS_KEY || 'Ex1HaTpAQYDoXjFDp',
}

const fields = [
  { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email' },
]

const topics = ['Full-Stack App', 'Data Dashboard', 'Freelance Project', 'Full-Time Role']

export default function Contact() {
  const root = useRef(null)
  const form = useRef(null)
  const rocketRef = useRef(null)
  const rocketTl = useRef(null)
  const [sending, setSending] = useState(false)
  const [topic, setTopic] = useState(topics[0])
  const [copied, setCopied] = useState('')
  const [toast, setToast] = useState(null)
  useReveal(root)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.from('.contact-line', {
        yPercent: 110,
        stagger: 0.1,
        duration: 1.0,
        ease: 'editorial',
        scrollTrigger: { trigger: '.contact-title', start: 'top 85%', once: true },
      })
    },
    { scope: root },
  )

  const clear = useCallback(() => setToast(null), [])

  /**
   * Launches the Rocket icon out to the right, loops smoothly in a curved arc
   * overhead, sweeps down on the left, and docks right back into the same spot.
   */
  const launchRocket = () => {
    const el = rocketRef.current
    if (!el || prefersReducedMotion()) return
    rocketTl.current?.kill()
    const rect = el.getBoundingClientRect()
    const rightSpace = Math.max(44, Math.min(108, window.innerWidth - rect.right - 22))
    const leftSpace = Math.max(76, Math.min(185, rect.left - 24))
    const upSpace = Math.max(68, Math.min(110, rect.top - 24))

    gsap.set(el, { x: 0, y: 0, rotation: 0, scale: 1 })
    rocketTl.current = gsap
      .timeline()
      .to(el, {
        duration: 1.45,
        ease: 'power2.inOut',
        motionPath: {
          path: [
            { x: 0, y: 0 },
            { x: rightSpace * 0.65, y: -6 },
            { x: rightSpace, y: -upSpace * 0.45 },
            { x: rightSpace * 0.25, y: -upSpace },
            { x: -leftSpace * 0.55, y: -upSpace * 0.92 },
            { x: -leftSpace, y: -upSpace * 0.32 },
            { x: -leftSpace * 0.72, y: 18 },
            { x: -16, y: 4 },
            { x: 0, y: 0 },
          ],
          curviness: 1.65,
          autoRotate: 45,
        },
      })
      .to(el, { x: 0, y: 0, rotation: 0, scale: 1.15, duration: 0.18, ease: 'power2.out' })
      .to(el, { scale: 1, duration: 0.22, ease: 'back.out(2)' })
  }

  const copyText = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(label)
      setToast({ type: 'success', title: `${label} copied`, text: value })
      setTimeout(() => setCopied(''), 2000)
    } catch {
      setToast({ type: 'error', title: 'Copy failed', text: 'Please copy manually or click the card to open.' })
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (sending) return
    launchRocket()
    setSending(true)
    try {
      const { default: emailjs } = await import('@emailjs/browser')
      await emailjs.sendForm(EJS.service, EJS.template, form.current, { publicKey: EJS.key })
      setToast({ type: 'success', title: 'Message sent!', text: "Thanks for reaching out — I'll get back to you soon." })
      form.current.reset()
    } catch {
      setToast({ type: 'error', title: 'Could not send', text: 'Something went wrong. Please try again or email me directly.' })
    } finally {
      setSending(false)
    }
  }

  const input =
    'peer w-full rounded-2xl border border-line bg-bg2/60 px-4 pb-2.5 pt-6 text-base text-fg outline-none transition-colors placeholder-transparent focus:border-accent'
  const label =
    'pointer-events-none absolute left-4 top-4 origin-left text-sm text-muted transition-all peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-accent peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-[11px]'

  return (
    <section id="contact" ref={root} className="section pb-16">
      <div className="container-x">
        <div className="relative mb-12 max-w-4xl sm:mb-14">
          <GhostNumber n="07" />
          <span className="eyebrow" data-reveal="up">
            <span className="size-1.5 rounded-full bg-accent2" /> <span className="font-mono text-muted">07 /</span> Contact
          </span>
          <h2 className="h2 contact-title mt-5">
            <span className="-mb-2 block overflow-hidden pb-2">
              <span className="contact-line block">Let&apos;s build something</span>
            </span>
            <span className="-mb-2 block overflow-hidden pb-2">
              <span className="contact-line shade-text block">extraordinary</span>
            </span>
            <span className="-mb-2 block overflow-hidden pb-2">
              <span className="contact-line block">together.</span>
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <form ref={form} onSubmit={submit} data-reveal="left" className="glass spot space-y-4 rounded-3xl bg-card p-5 sm:p-9">
            <input type="hidden" name="topic" value={topic} />
            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-accent2">What are we building?</p>
              <div className="flex flex-wrap gap-2">
                {topics.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      topic === t ? 'border-accent bg-accent text-white' : 'border-line bg-surface text-shade hover:border-accent/50 hover:text-fg'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((f) => (
                <div key={f.name} className="relative">
                  <input id={f.name} name={f.name} type={f.type} autoComplete={f.autoComplete} required placeholder={f.label} className={input} />
                  <label htmlFor={f.name} className={label}>
                    {f.label}
                  </label>
                </div>
              ))}
            </div>

            <div className="relative">
              <textarea id="message" name="message" rows={5} required minLength={10} placeholder="Message" className={`${input} resize-none`} />
              <label htmlFor="message" className={label}>
                Tell me about your project ({topic})
              </label>
            </div>

            <div className="flex justify-end pt-2">
              <Magnetic>
                <button type="submit" disabled={sending} className="btn btn-primary !overflow-visible disabled:opacity-80">
                  {sending && <Loader2 size={15} className="animate-spin" />}
                  <span>{sending ? 'Sending…' : 'Send message'}</span>
                  <span ref={rocketRef} className="relative z-10 inline-flex shrink-0 items-center justify-center will-change-transform">
                    <Rocket size={16} />
                  </span>
                </button>
              </Magnetic>
            </div>
          </form>

          <div className="flex flex-col gap-4" data-reveal="right">
            {[
              {
                Icon: Mail,
                label: 'Email',
                value: profile.email,
                href: `mailto:${profile.email}`,
                copy: true,
                tone: 'border-accent/30 bg-accent/12 text-accent group-hover:bg-accent group-hover:text-white',
              },
              {
                Icon: Phone,
                label: 'Phone',
                value: profile.phone,
                href: `tel:${profile.phone.replace(/\s/g, '')}`,
                copy: true,
                tone: 'border-emerald/30 bg-emerald/12 text-emerald group-hover:bg-emerald group-hover:text-white',
              },
              {
                Icon: MapPin,
                label: 'Location',
                value: profile.location,
                href: `https://www.google.com/maps/search/${encodeURIComponent(profile.location)}`,
                copy: false,
                tone: 'border-amber/30 bg-amber/12 text-amber group-hover:bg-amber group-hover:text-white',
              },
            ].map(({ Icon, label: l, value, href, copy, tone }) => (
              <div
                key={l}
                className="glass spot group flex items-center justify-between gap-3 rounded-3xl bg-card p-4 sm:p-5"
              >
                <a
                  href={href}
                  target={l === 'Location' ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  className="flex min-w-0 flex-1 items-center gap-4"
                >
                  <span className={`grid size-12 shrink-0 place-items-center rounded-2xl border transition-colors duration-300 ${tone}`}>
                    <Icon size={19} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] uppercase tracking-widest text-muted">{l}</span>
                    <span className="block truncate font-medium text-fg">{value}</span>
                  </span>
                </a>
                {copy && (
                  <button
                    type="button"
                    onClick={() => copyText(l, value)}
                    aria-label={`Copy ${l}`}
                    className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-shade transition-colors hover:border-accent hover:text-accent"
                  >
                    {copied === l ? <Check size={14} className="text-emerald" /> : <Copy size={14} />}
                  </button>
                )}
              </div>
            ))}

            <div className="glass flex items-center justify-between rounded-3xl bg-card p-5">
              <span className="text-sm text-shade">Find me online</span>
              <ul className="flex gap-2">
                {profile.socials.map((s) => (
                  <li key={s.id}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="grid size-10 place-items-center rounded-full border border-line bg-surface text-lg text-shade transition-colors hover:border-accent hover:text-accent"
                    >
                      <SocialIcon id={s.id} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <LocationMap location={profile.location} />
      </div>
      <Toast toast={toast} onDone={clear} />
    </section>
  )
}

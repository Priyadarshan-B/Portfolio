import { useCallback, useRef, useState } from 'react'
import { Mail, MapPin, Phone, Send, Loader2 } from 'lucide-react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { useReveal } from '../hooks/useReveal'
import { useSpotlight } from '../hooks/useSpotlight'
import { profile } from '../data/profile'
import { SocialIcon } from '../components/ui/Icons'
import Magnetic from '../components/ui/Magnetic'
import Toast from '../components/ui/Toast'
import GhostNumber from '../components/ui/GhostNumber'
import LocationMap from '../components/ui/LocationMap'

// EmailJS public identifiers (safe to expose; override via .env if needed)
const EJS = {
  service: import.meta.env.VITE_EMAILJS_SERVICE || 'service_0pa5y0d',
  template: import.meta.env.VITE_EMAILJS_TEMPLATE || 'template_0n36gma',
  key: import.meta.env.VITE_EMAILJS_KEY || 'Ex1HaTpAQYDoXjFDp',
}

const fields = [
  { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email' },
]

export default function Contact() {
  const root = useRef(null)
  const form = useRef(null)
  const [sending, setSending] = useState(false)
  const [toast, setToast] = useState(null)
  const spot = useSpotlight()
  useReveal(root)

  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from('.contact-line', {
      yPercent: 110, stagger: 0.12, duration: 1.1, ease: 'power4.out',
      scrollTrigger: { trigger: '.contact-title', start: 'top 85%', once: true },
    })
  }, { scope: root })

  const clear = useCallback(() => setToast(null), [])

  const submit = async (e) => {
    e.preventDefault()
    if (sending) return
    setSending(true)
    try {
      const { default: emailjs } = await import('@emailjs/browser') // lazy: only loaded when sending
      await emailjs.sendForm(EJS.service, EJS.template, form.current, { publicKey: EJS.key })
      setToast({ type: 'success', title: 'Message sent!', text: "Thanks for reaching out — I'll get back to you soon." })
      form.current.reset()
    } catch {
      setToast({ type: 'error', title: 'Could not send', text: 'Something went wrong. Please try again or email me directly.' })
    } finally {
      setSending(false)
    }
  }

  const input = 'peer w-full rounded-2xl border border-line bg-bg/40 px-4 pb-2.5 pt-6 text-base outline-none transition-colors placeholder-transparent focus:border-accent'
  const label = 'pointer-events-none absolute left-4 top-4 origin-left text-sm text-muted transition-all peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-accent2 peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-[11px]'

  return (
    <section id="contact" ref={root} className="section pb-16">
      <div className="container-x">
        <div className="relative mb-14 max-w-4xl">
          <GhostNumber n="07" />
          <span className="eyebrow" data-reveal="up"><span className="size-1.5 rounded-full bg-accent2" /> <span className="font-mono text-muted">07 /</span> Contact</span>
          <h2 className="h2 contact-title mt-5">
            <span className="-mb-2 block overflow-hidden pb-2"><span className="contact-line block">Let&apos;s build something</span></span>
            <span className="-mb-2 block overflow-hidden pb-2"><span className="contact-line gradient-text block">extraordinary</span></span>
            <span className="-mb-2 block overflow-hidden pb-2"><span className="contact-line block">together.</span></span>
          </h2>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)]">
          <form ref={form} onSubmit={submit} onPointerMove={spot} data-reveal="left" className="glass spot space-y-4 rounded-3xl p-6 sm:p-9">
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((f) => (
                <div key={f.name} className="relative">
                  <input id={f.name} name={f.name} type={f.type} autoComplete={f.autoComplete} required placeholder={f.label} className={input} />
                  <label htmlFor={f.name} className={label}>{f.label}</label>
                </div>
              ))}
            </div>
            <div className="relative">
              <textarea id="message" name="message" rows={6} required minLength={10} placeholder="Message" className={`${input} resize-none`} />
              <label htmlFor="message" className={label}>Tell me about your project</label>
            </div>
            <div className="flex justify-end pt-2">
              <Magnetic>
                <button type="submit" disabled={sending} className="btn btn-primary disabled:opacity-70">
                  {sending ? <><Loader2 size={18} className="animate-spin" /> Sending…</> : <>Send message <Send size={16} /></>}
                </button>
              </Magnetic>
            </div>
          </form>

          <div className="flex flex-col gap-4" data-reveal="right">
            {[
              { Icon: Mail, label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
              { Icon: Phone, label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, '')}` },
              { Icon: MapPin, label: 'Location', value: profile.location, href: `https://www.google.com/maps/search/${encodeURIComponent(profile.location)}` },
            ].map(({ Icon, label: l, value, href }) => (
              <a key={l} href={href} target={l === 'Location' ? '_blank' : undefined} rel="noopener noreferrer" onPointerMove={spot}
                className="glass spot group flex items-center gap-4 rounded-3xl p-5 transition-transform duration-300 hover:-translate-y-1">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-accent to-accent3 text-white"><Icon size={20} /></span>
                <span className="min-w-0">
                  <span className="block text-xs uppercase tracking-widest text-muted">{l}</span>
                  <span className="block truncate font-medium">{value}</span>
                </span>
              </a>
            ))}
            <div className="glass flex items-center justify-between rounded-3xl p-5">
              <span className="text-sm text-muted">Find me online</span>
              <ul className="flex gap-2">
                {profile.socials.map((s) => (
                  <li key={s.id}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="grid size-10 place-items-center rounded-full border border-line text-lg text-muted transition-colors hover:border-accent hover:text-fg">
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

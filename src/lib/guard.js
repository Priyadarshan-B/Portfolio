/**
 * Client-side anti-clone guard (production only). Stops naive reverse-engineering tools:
 *  - rendering inside someone else's frame/proxy
 *  - automated browsers (navigator.webdriver) used by site cloners
 *  - serving the copied bundle from an unapproved domain (set VITE_ALLOWED_HOSTS)
 * Determined humans can bypass this; it raises the cost for automated cloning.
 */
export function guardOk() {
  if (import.meta.env.DEV) return true
  try {
    if (window.top !== window.self) return false
    if (navigator.webdriver) return false
    const hosts = (import.meta.env.VITE_ALLOWED_HOSTS || '').split(',').map((h) => h.trim().toLowerCase()).filter(Boolean)
    if (hosts.length) {
      const host = location.hostname.toLowerCase()
      const ok = host === 'localhost' || hosts.some((h) => (h.startsWith('.') ? host.endsWith(h) || host === h.slice(1) : host === h))
      if (!ok) return false
    }
  } catch {
    return false
  }
  return true
}

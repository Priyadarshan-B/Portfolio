import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { ScrollTrigger } from './lib/gsap'
import { startSmoothScroll, stopSmoothScroll, scrollToTarget } from './lib/smoothScroll'
import Preloader from './components/layout/Preloader'
import Navbar from './components/layout/Navbar'
import Cursor from './components/layout/Cursor'
import Aurora from './components/layout/Aurora'
import ScrollProgress from './components/layout/ScrollProgress'
import Particles from './components/layout/Particles'
import SideRails from './components/layout/SideRails'
import CommandPalette from './components/ui/CommandPalette'
import Toast from './components/ui/Toast'
import Home from './pages/Home'

const Universe = lazy(() => import('./pages/Universe'))

function Shell() {
  const { pathname, hash } = useLocation()
  const [ready, setReady] = useState(() => window.location.pathname !== '/')
  const [cmdOpen, setCmdOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const home = pathname === '/'

  useEffect(() => {
    startSmoothScroll()
    return stopSmoothScroll
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
    if (home && hash) setTimeout(() => scrollToTarget(hash, { immediate: true }), 60)
    const t = setTimeout(() => ScrollTrigger.refresh(), 180)
    document.fonts?.ready?.then(() => ScrollTrigger.refresh())
    return () => clearTimeout(t)
  }, [pathname, hash, home])

  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => ScrollTrigger.refresh(), 120)
    return () => clearTimeout(t)
  }, [ready])

  // Global Cmd/Ctrl+K shortcut for quick command menu
  useEffect(() => {
    if (!home) return
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [home])

  const clearToast = useCallback(() => setToast(null), [])

  return (
    <>
      {!ready && home && <Preloader onDone={() => setReady(true)} />}
      <Routes>
        <Route
          path="/universe"
          element={
            <Suspense
              fallback={
                <div className="grid h-svh place-items-center bg-[#070709] font-mono text-xs tracking-[0.4em] text-shade">
                  LOADING UNIVERSE…
                </div>
              }
            >
              <Universe />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <>
              <Aurora />
              <Particles />
              <ScrollProgress />
              <SideRails ready={ready || !home} />
              <Navbar ready={ready || !home} onOpenCmd={() => setCmdOpen(true)} />
              <Home ready={ready} />
              <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} onNotify={setToast} />
              <Toast toast={toast} onDone={clearToast} />
            </>
          }
        />
      </Routes>
      <Cursor />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  )
}

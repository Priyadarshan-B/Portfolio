import { lazy, Suspense, useEffect, useState } from 'react'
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
import Home from './pages/Home'

const Universe = lazy(() => import('./pages/Universe'))

function Shell() {
  const { pathname, hash } = useLocation()
  const [ready, setReady] = useState(() => window.location.pathname !== '/')
  const home = pathname === '/'

  useEffect(() => {
    startSmoothScroll()
    return stopSmoothScroll
  }, [])

  // reset scroll on route change / honour /#hash links
  useEffect(() => {
    window.scrollTo(0, 0)
    if (home && hash) setTimeout(() => scrollToTarget(hash, { immediate: true }), 50)
    const t = setTimeout(() => ScrollTrigger.refresh(), 150)
    return () => clearTimeout(t)
  }, [pathname, hash, home])

  return (
    <>
      {!ready && home && <Preloader onDone={() => setReady(true)} />}
      <Routes>
        <Route path="/universe" element={
          <Suspense fallback={<div className="grid h-svh place-items-center bg-[#030a1c] text-sm tracking-[0.4em] text-white/60">LOADING UNIVERSE…</div>}>
            <Universe />
          </Suspense>
        } />
        <Route path="*" element={<>
          <Aurora />
          <Particles />
          <ScrollProgress />
          <SideRails ready={ready || !home} />
          <Navbar ready={ready || !home} />
          <Home ready={ready} />
        </>} />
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

import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Nebula, Stars } from './Backdrop'
import Clusters from './Clusters'
import Core from './Core'
import Planet from './Planet'
import Belt from './Belt'
import Meteors from './Meteors'
import Rig from './Rig'
import { planets } from './config'

export default function Scene({ entered, activeId, hoveredId, onHover, onSelect, onReady, compact, telemetryRef }) {
  const registry = useRef(new Map())
  const timeScale = useRef(1)
  const [dpr, setDpr] = useState(compact ? [1, 1.5] : [1, 2])

  useEffect(() => {
    document.body.style.cursor = hoveredId != null ? 'pointer' : ''
    window.dispatchEvent(new CustomEvent('cursor:hot', { detail: hoveredId != null }))
    return () => { document.body.style.cursor = '' }
  }, [hoveredId])

  return (
    <Canvas flat dpr={dpr} camera={{ fov: 52, near: 0.5, far: 4000, position: [0, 720, 1500] }}
      gl={{ antialias: !compact, powerPreference: 'high-performance', alpha: false }} style={{ position: 'absolute', inset: 0 }}
      aria-label="Interactive 3D solar system of projects">
      <color attach="background" args={['#010616']} />
      <PerformanceMonitor onDecline={() => setDpr([1, 1.25])} onIncline={() => setDpr(compact ? [1, 1.5] : [1, 2])} />
      <ambientLight intensity={0.18} />
      <Nebula />
      <Stars count={compact ? 2200 : 4500} />
      <Clusters compact={compact} />
      <Core showLabel={entered && activeId == null} />
      <Belt count={compact ? 450 : 1000} inner={128} outer={146} />
      <Meteors count={compact ? 10 : 22} />
      {planets.map((p) => (
        <Planet key={p.id} data={p} registry={registry} timeScale={timeScale}
          hovered={hoveredId === p.id} active={activeId === p.id} onHover={onHover} onSelect={onSelect} />
      ))}
      <Rig entered={entered} activeId={activeId} registry={registry} timeScale={timeScale} compact={compact} onReady={onReady} telemetryRef={telemetryRef} />
    </Canvas>
  )
}

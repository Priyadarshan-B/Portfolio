import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Nebula, Stars } from './Backdrop'
import Clusters from './Clusters'
import Core from './Core'
import Beacon from './Beacon'
import ConstellationLinks from './ConstellationLinks'
import SpaceDust from './SpaceDust'
import Meteors from './Meteors'
import WarpField from './WarpField'
import ScanPulse from './ScanPulse'
import Rig from './Rig'
import { MOODS, beacons } from './config'

export default function Scene({
  entered,
  activeId,
  hoveredId,
  sectorFilter = 'all',
  mapView = false,
  moodKey = 'cosmos',
  pulseKey = 0,
  onHover,
  onSelect,
  onReady,
  onUserOrbit,
  compact,
}) {
  const registry = useRef(new Map())
  const [dpr, setDpr] = useState(compact ? [1, 1.5] : [1, 2])
  const mood = MOODS[moodKey] || MOODS.cosmos

  useEffect(() => {
    document.body.style.cursor = hoveredId != null ? 'pointer' : ''
    window.dispatchEvent(new CustomEvent('cursor:hot', { detail: hoveredId != null }))
    return () => {
      document.body.style.cursor = ''
    }
  }, [hoveredId])

  return (
    <Canvas
      flat
      dpr={dpr}
      camera={{ fov: 52, near: 0.5, far: 4000, position: [0, 620, 1300] }}
      gl={{ antialias: !compact, powerPreference: 'high-performance', alpha: false }}
      style={{ position: 'absolute', inset: 0 }}
      aria-label="Interactive 3D interstellar project constellation"
    >
      <color attach="background" args={[mood.bg]} />
      <PerformanceMonitor onDecline={() => setDpr([1, 1.25])} onIncline={() => setDpr(compact ? [1, 1.5] : [1, 2])} />
      <ambientLight intensity={0.35} />
      <Nebula mood={mood} />
      <Stars count={compact ? 2000 : 4200} />
      <Clusters compact={compact} />
      <Core mood={mood} showLabel={entered && activeId == null} />
      <ConstellationLinks sectorFilter={sectorFilter} activeId={activeId} />
      <SpaceDust count={compact ? 220 : 420} />
      <Meteors count={compact ? 10 : 20} />
      <WarpField />
      <ScanPulse pulseKey={pulseKey} />
      {beacons.map((b) => (
        <Beacon
          key={b.id}
          data={b}
          registry={registry}
          hovered={hoveredId === b.id}
          active={activeId === b.id}
          dimmed={sectorFilter !== 'all' && b.project.sector !== sectorFilter}
          mapView={mapView}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
      <Rig
        entered={entered}
        activeId={activeId}
        mapView={mapView}
        registry={registry}
        compact={compact}
        onReady={onReady}
        onUserOrbit={onUserOrbit}
      />
    </Canvas>
  )
}

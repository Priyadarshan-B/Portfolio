import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { gsap } from '../lib/gsap'
import { liveTelemetry } from './telemetry'

/**
 * Expanding 3D sonic shockwave sphere triggered from the HUD ("Emit Pulse" / F key).
 * Illuminates each Beacon sequentially as the wave reaches its radial coordinate.
 */
export default function ScanPulse({ pulseKey }) {
  const wave = useRef()

  useEffect(() => {
    if (!pulseKey) return
    liveTelemetry.scanPulse = 0.001
    const tw = gsap.to(liveTelemetry, {
      scanPulse: 1.05,
      duration: 2.1,
      ease: 'power2.out',
      onComplete: () => {
        liveTelemetry.scanPulse = 0
      },
    })
    return () => tw.kill()
  }, [pulseKey])

  useFrame(() => {
    const m = wave.current
    if (!m) return
    const p = liveTelemetry.scanPulse
    m.visible = p > 0.005 && p < 1.02
    if (!m.visible) return
    const r = Math.max(1, p * 230)
    m.scale.setScalar(r)
    m.material.opacity = (1 - p) * 0.42
  })

  return (
    <mesh ref={wave} rotation={[Math.PI / 2, 0, 0]} visible={false}>
      <ringGeometry args={[0.96, 1, 96]} />
      <meshBasicMaterial
        color="#38bdf8"
        transparent
        opacity={0}
        side={THREE.DoubleSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

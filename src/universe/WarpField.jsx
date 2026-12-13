import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { rng } from '../lib/rand'
import { liveTelemetry } from './telemetry'

const COUNT = 260

/**
 * 3D star-streak warp field anchored ahead of the camera.
 * Stretches along the camera's forward axis whenever liveTelemetry.warpAmt rises.
 */
export default function WarpField() {
  const mesh = useRef()
  const { camera } = useThree()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const forward = useMemo(() => new THREE.Vector3(), [])
  const right = useMemo(() => new THREE.Vector3(), [])
  const up = useMemo(() => new THREE.Vector3(), [])
  const particlesRef = useRef(null)

  useEffect(() => {
    const rand = rng(99)
    particlesRef.current = Array.from({ length: COUNT }, () => {
      const a = rand() * Math.PI * 2
      const r = 12 + rand() * 58
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        z: rand() * 140,
        speed: 120 + rand() * 160,
        scale: 0.08 + rand() * 0.14,
      }
    })
  }, [])

  useFrame((_, dt) => {
    const amt = liveTelemetry.warpAmt || 0
    const m = mesh.current
    const particles = particlesRef.current
    if (!m || !particles) return
    m.visible = amt > 0.02
    if (!m.visible) return

    m.material.opacity = Math.min(0.75, amt * 0.85)
    camera.getWorldDirection(forward)
    right.crossVectors(forward, camera.up).normalize()
    up.crossVectors(right, forward).normalize()

    const streakLen = 1 + amt * 18
    for (let i = 0; i < COUNT; i++) {
      const p = particles[i]
      p.z -= p.speed * (0.4 + amt * 2.4) * dt
      if (p.z < -8) p.z = 132

      dummy.position
        .copy(camera.position)
        .addScaledVector(forward, p.z)
        .addScaledVector(right, p.x)
        .addScaledVector(up, p.y)
      dummy.quaternion.copy(camera.quaternion)
      dummy.scale.set(p.scale, p.scale, streakLen)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[null, null, COUNT]} frustumCulled={false} visible={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#93c5fd" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
    </instancedMesh>
  )
}

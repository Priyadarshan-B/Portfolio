import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { rng } from '../lib/rand'

/**
 * Organic deep-space floating crystalline debris spread across 3D cosmic volume
 * (replacing the flat circular solar-system asteroid belt).
 */
export default function SpaceDust({ count = 420 }) {
  const mesh = useRef()
  const shards = useMemo(() => {
    const rand = rng(count + 19)
    return Array.from({ length: count }, () => {
      const r = 45 + rand() * 210
      const th = rand() * Math.PI * 2
      const ph = Math.acos(2 * rand() - 1)
      return {
        x: r * Math.sin(ph) * Math.cos(th),
        y: (rand() - 0.5) * 110,
        z: r * Math.sin(ph) * Math.sin(th),
        s: 0.14 + rand() ** 3 * 0.7,
        rot: [rand() * 6, rand() * 6, rand() * 6],
      }
    })
  }, [count])

  useLayoutEffect(() => {
    const d = new THREE.Object3D()
    shards.forEach((k, i) => {
      d.position.set(k.x, k.y, k.z)
      d.rotation.set(...k.rot)
      d.scale.setScalar(k.s)
      d.updateMatrix()
      mesh.current.setMatrixAt(i, d.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  }, [shards])

  useFrame((_, dt) => {
    mesh.current.rotation.y += dt * 0.008
    mesh.current.rotation.x += dt * 0.002
  })

  return (
    <instancedMesh ref={mesh} args={[null, null, count]} frustumCulled={false}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#64748b" roughness={0.7} metalness={0.4} flatShading />
    </instancedMesh>
  )
}

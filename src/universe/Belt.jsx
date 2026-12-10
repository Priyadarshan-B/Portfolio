import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { rng } from '../lib/rand'

/** Instanced asteroid belt between the inner and outer orbits (one draw call). */
export default function Belt({ count = 900, inner = 128, outer = 146 }) {
  const mesh = useRef()
  const rocks = useMemo(() => { const rand = rng(count + 7); return Array.from({ length: count }, () => {
    const a = rand() * Math.PI * 2
    const r = inner + rand() * (outer - inner)
    return { a, r, y: (rand() - 0.5) * 5, s: 0.15 + rand() ** 3 * 0.9, rot: [rand() * 6, rand() * 6, rand() * 6] }
  }) }, [count, inner, outer])

  useLayoutEffect(() => {
    const d = new THREE.Object3D()
    rocks.forEach((k, i) => {
      d.position.set(Math.cos(k.a) * k.r, k.y, Math.sin(k.a) * k.r)
      d.rotation.set(...k.rot); d.scale.setScalar(k.s); d.updateMatrix()
      mesh.current.setMatrixAt(i, d.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  }, [rocks])

  useFrame((_, dt) => { mesh.current.rotation.y += dt * 0.012 })

  return (
    <instancedMesh ref={mesh} args={[null, null, count]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#8a8494" roughness={0.95} metalness={0.05} flatShading />
    </instancedMesh>
  )
}

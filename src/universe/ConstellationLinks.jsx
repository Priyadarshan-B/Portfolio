import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { beacons } from './config'

const PACKETS = 24

/**
 * 3D Constellation filaments linking the Quantum Core through all 10 Project Beacons,
 * plus instanced signal light-packets traveling continuously along the spline.
 */
export default function ConstellationLinks({ sectorFilter, activeId }) {
  const packetsMesh = useRef()
  const packetState = useRef(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const { mainGeo, sectorLines, curve } = useMemo(() => {
    const pts = [new THREE.Vector3(0, 0, 0), ...beacons.map((b) => new THREE.Vector3(...b.pos))]
    const spline = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45)
    const curveGeo = new THREE.BufferGeometry().setFromPoints(spline.getPoints(240))

    // Cross-links between nodes sharing the same sector
    const groups = {}
    beacons.forEach((b) => {
      const s = b.project.sector
      if (!groups[s]) groups[s] = []
      groups[s].push(b)
    })

    const secLines = Object.entries(groups).map(([sector, items]) => {
      const lPts = []
      for (let i = 0; i < items.length - 1; i++) {
        lPts.push(new THREE.Vector3(...items[i].pos), new THREE.Vector3(...items[i + 1].pos))
      }
      return {
        sector,
        color: items[0].color,
        geo: new THREE.BufferGeometry().setFromPoints(lPts),
      }
    })

    return { mainGeo: curveGeo, sectorLines: secLines, curve: spline }
  }, [])

  useEffect(() => {
    packetState.current = Array.from({ length: PACKETS }, (_, i) => ({
      t: i / PACKETS,
      speed: 0.045 + (i % 4) * 0.012,
    }))
  }, [])

  useFrame((_, dt) => {
    const m = packetsMesh.current
    const state = packetState.current
    if (!m || !state) return
    const boost = activeId != null ? 1.8 : 1
    for (let i = 0; i < PACKETS; i++) {
      const p = state[i]
      p.t = (p.t + dt * p.speed * boost) % 1
      curve.getPointAt(p.t, dummy.position)
      dummy.scale.setScalar(0.55 + Math.sin(p.t * Math.PI) * 0.4)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      {/* Main helical constellation spine */}
      <line geometry={mainGeo}>
        <lineBasicMaterial color="#64748b" transparent opacity={0.35} blending={THREE.AdditiveBlending} />
      </line>

      {/* Sector cross-constellation threads */}
      {sectorLines.map((l) => {
        const activeSec = sectorFilter === 'all' || sectorFilter === l.sector
        return (
          <lineSegments key={l.sector} geometry={l.geo}>
            <lineBasicMaterial
              color={l.color}
              transparent
              opacity={activeSec ? 0.35 : 0.05}
              blending={THREE.AdditiveBlending}
            />
          </lineSegments>
        )
      })}

      {/* Traveling data signal packets */}
      <instancedMesh ref={packetsMesh} args={[null, null, PACKETS]} frustumCulled={false}>
        <sphereGeometry args={[0.75, 10, 10]} />
        <meshBasicMaterial color="#93c5fd" transparent opacity={0.85} blending={THREE.AdditiveBlending} />
      </instancedMesh>
    </group>
  )
}

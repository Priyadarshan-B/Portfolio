import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { liveTelemetry } from './telemetry'

const _proj = new THREE.Vector3()
const _pos = new THREE.Vector3()

/**
 * 3D Project Space Station / Crystal Beacon node floating along the interstellar constellation.
 * Shape & energy accent adapt to the project's sector (Full-Stack, Frontend, Backend, Enterprise).
 */
export default function Beacon({ data, registry, hovered, active, dimmed, mapView, onHover, onSelect }) {
  const root = useRef()
  const crystal = useRef()
  const outerShell = useRef()
  const ringA = useRef()
  const ringB = useRef()
  const lockRing = useRef()
  const scaleG = useRef()
  const { camera } = useThree()

  const color = useMemo(() => new THREE.Color(data.color), [data.color])
  const sector = data.project.sector

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    const base = data.pos
    const bob = Math.sin(t * data.bobSpeed + data.phase) * 2.2
    const pulseActive = liveTelemetry.scanPulse > 0.02
      ? Math.max(0, 1 - Math.abs(Math.hypot(base[0], base[1], base[2]) / 240 - liveTelemetry.scanPulse) * 5.5)
      : 0

    root.current.position.set(base[0], base[1] + bob, base[2])
    crystal.current.rotation.y += dt * data.spin
    crystal.current.rotation.x += dt * data.spin * 0.45
    outerShell.current.rotation.y -= dt * data.spin * 0.65
    ringA.current.rotation.z += dt * 0.6
    ringB.current.rotation.x -= dt * 0.48

    const target = active ? 1.24 : hovered ? 1.28 : dimmed ? 0.72 : 1 + pulseActive * 0.28
    scaleG.current.scale.setScalar(THREE.MathUtils.damp(scaleG.current.scale.x, target, 6, dt))

    const emissiveBoost = active ? 1.4 : hovered ? 1.25 : dimmed ? 0.15 : 0.6 + pulseActive * 1.3
    crystal.current.material.emissiveIntensity = THREE.MathUtils.damp(crystal.current.material.emissiveIntensity, emissiveBoost, 6, dt)

    if (lockRing.current) {
      lockRing.current.rotation.z += dt * 0.85
      lockRing.current.lookAt(camera.position)
    }

    // Write live coordinates for tactical mini-radar + 2D HUD lock bracket
    _pos.set(base[0], base[1] + bob, base[2])
    liveTelemetry.beacons[data.id] = { x: base[0], z: base[2], sector: data.project.sector, color: data.color }
    if (hovered || active) {
      _proj.copy(_pos).project(camera)
      liveTelemetry.target2d =
        _proj.z < 1 ? { x: (_proj.x * 0.5 + 0.5) * 100, y: (-_proj.y * 0.5 + 0.5) * 100, title: data.project.title, color: data.color, active } : null
    }
  })

  const set = (el) => {
    root.current = el
    if (el) registry.current.set(data.id, el)
  }
  const hot = hovered || active

  return (
    <group ref={set}>
      <group ref={scaleG}>
        {/* Sector-specific crystal core geometry */}
        <mesh
          ref={crystal}
          onPointerOver={(e) => {
            e.stopPropagation()
            onHover(data.id)
          }}
          onPointerOut={() => onHover(null)}
          onClick={(e) => {
            e.stopPropagation()
            onSelect(data.id)
          }}
        >
          {sector === 'enterprise' ? (
            <torusKnotGeometry args={[data.size * 0.55, data.size * 0.18, 84, 16]} />
          ) : sector === 'backend' ? (
            <dodecahedronGeometry args={[data.size * 0.85, 0]} />
          ) : sector === 'frontend' ? (
            <icosahedronGeometry args={[data.size * 0.85, 0]} />
          ) : (
            <octahedronGeometry args={[data.size * 0.92, 0]} />
          )}
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.6}
            metalness={0.55}
            roughness={0.22}
          />
        </mesh>

        {/* Outer wireframe energy cage */}
        <mesh ref={outerShell} raycast={() => null}>
          <icosahedronGeometry args={[data.size * 1.28, 0]} />
          <meshBasicMaterial
            color={data.color}
            wireframe
            transparent
            opacity={hot ? 0.65 : dimmed ? 0.08 : 0.25}
          />
        </mesh>

        {/* Twin orbital telemetry rings */}
        <group rotation={[Math.PI / 3, 0.3, 0]}>
          <mesh ref={ringA} raycast={() => null}>
            <torusGeometry args={[data.size * 1.62, 0.07, 8, 72]} />
            <meshBasicMaterial color={data.color} transparent opacity={hot ? 0.85 : dimmed ? 0.1 : 0.42} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
        <group rotation={[-Math.PI / 4, -0.4, 0.6]}>
          <mesh ref={ringB} raycast={() => null}>
            <torusGeometry args={[data.size * 1.95, 0.05, 8, 72]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={hot ? 0.65 : dimmed ? 0.06 : 0.24} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>

        {/* Active / Hover 3D Target Lock Bracket */}
        {hot && (
          <mesh ref={lockRing} raycast={() => null}>
            <ringGeometry args={[data.size * 2.25, data.size * 2.34, 32]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.85} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        )}

        {/* Featured beacon satellite light */}
        {data.project.featured && (
          <mesh position={[data.size * 2.1, data.size * 0.9, 0]} raycast={() => null}>
            <octahedronGeometry args={[data.size * 0.24, 0]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        )}

        {(hot || (mapView && !dimmed)) && (
          <Html position={[0, data.size * 2.3 + 2, 0]} center style={{ pointerEvents: 'none' }} zIndexRange={[20, 0]}>
            <div
              className="whitespace-nowrap rounded-full border bg-[#060916]/90 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-white shadow-xl backdrop-blur"
              style={{ borderColor: `${data.color}88` }}
            >
              <span className="mr-1.5 inline-block size-1.5 rounded-full align-middle" style={{ backgroundColor: data.color }} />
              {data.project.title}
            </div>
          </Html>
        )}
      </group>
    </group>
  )
}

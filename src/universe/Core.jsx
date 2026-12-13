import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { portalVert, portalFrag } from './shaders'

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  gr.addColorStop(0, 'rgba(180,235,255,1)')
  gr.addColorStop(0.25, 'rgba(79,140,255,0.55)')
  gr.addColorStop(0.6, 'rgba(139,92,246,0.16)')
  gr.addColorStop(1, 'rgba(7,10,28,0)')
  g.fillStyle = gr
  g.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/**
 * Quantum Warp Gate Core:
 * sculpted energy singularity with 4 gyroscope stabilizer rings and cosmic glow (NOT a solar sun).
 */
export default function Core({ mood, showLabel }) {
  const portal = useRef()
  const ringA = useRef()
  const ringB = useRef()
  const ringC = useRef()
  const ringD = useRef()
  const glow = useRef()
  const tex = useMemo(() => glowTexture(), [])
  const colA = useMemo(() => new THREE.Color(mood.a), [mood.a])
  const colB = useMemo(() => new THREE.Color(mood.b), [mood.b])

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    portal.current.uniforms.uTime.value = t
    portal.current.uniforms.uColorA.value.lerp(colA, Math.min(1, dt * 3))
    portal.current.uniforms.uColorB.value.lerp(colB, Math.min(1, dt * 3))
    ringA.current.rotation.z += dt * 0.45
    ringB.current.rotation.z -= dt * 0.3
    ringC.current.rotation.x += dt * 0.24
    ringD.current.rotation.y += dt * 0.2
    glow.current.scale.setScalar(72 * (1 + Math.sin(t * 1.5) * 0.05))
  })

  return (
    <group>
      {/* Shimmering Event-Horizon Octa-Core */}
      <mesh>
        <icosahedronGeometry args={[10.5, 4]} />
        <shaderMaterial
          ref={portal}
          vertexShader={portalVert}
          fragmentShader={portalFrag}
          uniforms={{ uTime: { value: 0 }, uColorA: { value: colA.clone() }, uColorB: { value: colB.clone() } }}
        />
      </mesh>

      {/* Outer faceted wireframe shield */}
      <mesh scale={1.16}>
        <icosahedronGeometry args={[10.5, 1]} />
        <meshBasicMaterial color="#93c5fd" wireframe transparent opacity={0.22} />
      </mesh>

      <sprite ref={glow}>
        <spriteMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.8} />
      </sprite>

      {/* Counter-rotating Gyroscope Stargate Rings */}
      <group rotation={[1.25, 0.3, 0]}>
        <mesh ref={ringA}>
          <torusGeometry args={[18, 0.14, 10, 160]} />
          <meshBasicMaterial color="#4f8cff" transparent opacity={0.75} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      <group rotation={[0.45, 0.2, 0.85]}>
        <mesh ref={ringB}>
          <torusGeometry args={[23, 0.11, 10, 160]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.55} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      <group rotation={[-0.75, 0.5, 0.2]}>
        <mesh ref={ringC}>
          <torusGeometry args={[28, 0.09, 10, 160]} />
          <meshBasicMaterial color="#a78bfa" transparent opacity={0.45} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      <group rotation={[0.15, -0.65, 1.1]}>
        <mesh ref={ringD}>
          <torusGeometry args={[33, 0.07, 8, 160]} />
          <meshBasicMaterial color="#34d399" transparent opacity={0.32} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>

      <pointLight intensity={3} distance={0} decay={0} color="#cfe2ff" />
      {showLabel && (
        <Html position={[0, 22, 0]} center style={{ pointerEvents: 'none' }} zIndexRange={[10, 0]}>
          <div className="whitespace-nowrap rounded-full border border-cyan-300/35 bg-[#070a18]/90 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-cyan-200 backdrop-blur">
            Quantum Nexus
          </div>
        </Html>
      )}
    </group>
  )
}

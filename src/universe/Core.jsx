import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { planetVert, sunFrag, coronaFrag } from './shaders'

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  gr.addColorStop(0, 'rgba(244,244,252,1)')
  gr.addColorStop(0.22, 'rgba(200,204,220,0.45)')
  gr.addColorStop(0.55, 'rgba(130,136,158,0.12)')
  gr.addColorStop(1, 'rgba(10,10,16,0)')
  g.fillStyle = gr
  g.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/**
 * Monochrome Singularity / Priyan Core:
 * animated plasma surface, platinum corona, 3 counter-rotating gyro rings,
 * and an expanding gravitational pulse ring.
 */
export default function Core({ radius = 15, showLabel }) {
  const sun = useRef()
  const corona = useRef()
  const ringA = useRef()
  const ringB = useRef()
  const ringC = useRef()
  const pulse = useRef()
  const glow = useRef()
  const tex = useMemo(() => glowTexture(), [])

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    sun.current.uniforms.uTime.value = t
    corona.current.uniforms.uTime.value = t
    ringA.current.rotation.z += dt * 0.38
    ringB.current.rotation.z -= dt * 0.24
    ringC.current.rotation.x += dt * 0.18
    glow.current.scale.setScalar(radius * 8.5 * (1 + Math.sin(t * 1.4) * 0.03))

    if (pulse.current) {
      const p = (t * 0.26) % 1
      pulse.current.scale.setScalar(1 + p * 3.8)
      pulse.current.material.opacity = (1 - p) * 0.28
    }
  })

  return (
    <group>
      <mesh>
        <sphereGeometry args={[radius, 64, 48]} />
        <shaderMaterial ref={sun} vertexShader={planetVert} fragmentShader={sunFrag} uniforms={{ uTime: { value: 0 } }} />
      </mesh>
      <mesh scale={1.26}>
        <sphereGeometry args={[radius, 48, 32]} />
        <shaderMaterial
          ref={corona}
          vertexShader={planetVert}
          fragmentShader={coronaFrag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.FrontSide}
          uniforms={{ uTime: { value: 0 }, uColor: { value: new THREE.Color('#d8dce8') } }}
        />
      </mesh>
      <sprite ref={glow}>
        <spriteMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.8} />
      </sprite>

      {/* Gyroscope accretion rings */}
      <group rotation={[1.25, 0.3, 0]}>
        <mesh ref={ringA}>
          <torusGeometry args={[radius * 1.72, 0.08, 8, 160]} />
          <meshBasicMaterial color="#e6e6f0" transparent opacity={0.5} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      <group rotation={[0.5, 0, 0.7]}>
        <mesh ref={ringB}>
          <torusGeometry args={[radius * 2.15, 0.055, 8, 160]} />
          <meshBasicMaterial color="#9ea4b6" transparent opacity={0.35} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      <group rotation={[-0.75, 0.4, 0.2]}>
        <mesh ref={ringC}>
          <torusGeometry args={[radius * 2.55, 0.04, 8, 160]} />
          <meshBasicMaterial color="#787e8e" transparent opacity={0.25} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>

      {/* Expanding gravitational shockwave */}
      <mesh ref={pulse} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 1.4, radius * 1.44, 96]} />
        <meshBasicMaterial color="#e6e6ee" transparent opacity={0.25} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      <pointLight intensity={2.7} distance={0} decay={0} color="#eef0f8" />
      {showLabel && (
        <Html position={[0, radius + 9, 0]} center style={{ pointerEvents: 'none' }} zIndexRange={[10, 0]}>
          <div className="whitespace-nowrap rounded-full border border-white/20 bg-[#08080c]/85 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-zinc-100 backdrop-blur">
            Priyan Core
          </div>
        </Html>
      )}
    </group>
  )
}

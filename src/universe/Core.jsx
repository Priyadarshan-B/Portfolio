import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { planetVert, sunFrag, coronaFrag } from './shaders'

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.18, 'rgba(255,170,70,.65)')
  gr.addColorStop(0.45, 'rgba(255,90,30,.18)'); gr.addColorStop(1, 'rgba(255,60,10,0)')
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** The glowing "Core": animated plasma surface, corona, flares and orbiting energy rings. */
export default function Core({ radius = 15, showLabel }) {
  const sun = useRef(), corona = useRef(), ringA = useRef(), ringB = useRef(), glow = useRef()
  const tex = useMemo(() => glowTexture(), [])
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    sun.current.uniforms.uTime.value = t
    corona.current.uniforms.uTime.value = t
    ringA.current.rotation.z += dt * 0.35
    ringB.current.rotation.z -= dt * 0.22
    glow.current.scale.setScalar(radius * 9 * (1 + Math.sin(t * 1.3) * 0.03))
  })
  return (
    <group>
      <mesh>
        <sphereGeometry args={[radius, 64, 48]} />
        <shaderMaterial ref={sun} vertexShader={planetVert} fragmentShader={sunFrag} uniforms={{ uTime: { value: 0 } }} />
      </mesh>
      <mesh scale={1.28}>
        <sphereGeometry args={[radius, 48, 32]} />
        <shaderMaterial ref={corona} vertexShader={planetVert} fragmentShader={coronaFrag} transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.FrontSide}
          uniforms={{ uTime: { value: 0 }, uColor: { value: new THREE.Color('#ff7a1f') } }} />
      </mesh>
      <sprite ref={glow}>
        <spriteMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.85} />
      </sprite>
      <group rotation={[1.25, 0.3, 0]}>
        <mesh ref={ringA}><torusGeometry args={[radius * 1.75, 0.07, 8, 160]} /><meshBasicMaterial color="#ffb25b" transparent opacity={0.55} blending={THREE.AdditiveBlending} /></mesh>
      </group>
      <group rotation={[0.5, 0, 0.7]}>
        <mesh ref={ringB}><torusGeometry args={[radius * 2.15, 0.05, 8, 160]} /><meshBasicMaterial color="#8be8ff" transparent opacity={0.35} blending={THREE.AdditiveBlending} /></mesh>
      </group>
      <pointLight intensity={2.6} distance={0} decay={0} color="#ffd6a0" />
      {showLabel && (
        <Html position={[0, radius + 8, 0]} center style={{ pointerEvents: 'none' }} zIndexRange={[10, 0]}>
          <div className="whitespace-nowrap rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-200 backdrop-blur">Priyan Core</div>
        </Html>
      )}
    </group>
  )
}

import { useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { meteorVert, meteorFrag } from './shaders'

const TRAIL = 44
const _d = new THREE.Vector3(), _aim = new THREE.Vector3()

function spawn(m) {
  const R = 260 + Math.random() * 120
  const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1)
  m.p.set(R * Math.sin(ph) * Math.cos(th), R * Math.cos(ph) * 0.55, R * Math.sin(ph) * Math.sin(th))
  _aim.set((Math.random() - 0.5) * 260, (Math.random() - 0.5) * 80, (Math.random() - 0.5) * 260)
  m.v.copy(_aim).sub(m.p).normalize().multiplyScalar(110 + Math.random() * 130)
  m.dur = (R * 2.1) / m.v.length()
  m.life = 0.0001
}

/** Shooting stars: each is a fading trail of additive points, recycled forever. */
export default function Meteors({ count = 14 }) {
  const mat = useRef()
  const points = useRef()
  const { gl } = useThree()
  const [state] = useState(() => Array.from({ length: count }, (_, i) => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, wait: i * 0.7, dur: 1 })))
  const attrs = useMemo(() => {
    const t = new Float32Array(count * TRAIL)
    for (let m = 0; m < count; m++) for (let i = 0; i < TRAIL; i++) t[m * TRAIL + i] = i / (TRAIL - 1)
    return { pos: new Float32Array(count * TRAIL * 3), t, life: new Float32Array(count * TRAIL) }
  }, [count])

  useFrame((_, dt) => {
    const g = points.current.geometry
    const pos = g.attributes.position.array, life = g.attributes.aLife.array
    state.forEach((m, k) => {
      if (m.life === 0) { m.wait -= dt; if (m.wait <= 0) spawn(m) }
      else { m.life += dt / m.dur; m.p.addScaledVector(m.v, dt); if (m.life >= 1) { m.life = 0; m.wait = 1 + Math.random() * 7 } }
      const fade = m.life === 0 ? 0 : Math.min(1, m.life * 8) * Math.min(1, (1 - m.life) * 8)
      _d.copy(m.v).normalize()
      for (let i = 0; i < TRAIL; i++) {
        const o = (k * TRAIL + i) * 3, back = i * 0.55 + i * i * 0.035
        pos[o] = m.p.x - _d.x * back; pos[o + 1] = m.p.y - _d.y * back; pos[o + 2] = m.p.z - _d.z * back
        life[k * TRAIL + i] = fade
      }
    })
    g.attributes.position.needsUpdate = true
    g.attributes.aLife.needsUpdate = true
    mat.current.uniforms.uPx.value = gl.getPixelRatio()
  })

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[attrs.pos, 3]} usage={THREE.DynamicDrawUsage} />
        <bufferAttribute attach="attributes-aT" args={[attrs.t, 1]} />
        <bufferAttribute attach="attributes-aLife" args={[attrs.life, 1]} usage={THREE.DynamicDrawUsage} />
      </bufferGeometry>
      <shaderMaterial ref={mat} vertexShader={meteorVert} fragmentShader={meteorFrag} transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={{ uPx: { value: 1 } }} />
    </points>
  )
}

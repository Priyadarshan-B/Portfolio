import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { rng } from '../lib/rand'
import { starVert, starFrag } from './shaders'

const C = (h) => new THREE.Color(h)

// distant spiral galaxies: [position, radius, tilt(x,z), arms, core colour, arm colour]
const GALAXIES = [
  { p: [-1150, 420, -900], r: 220, rot: [1.1, 0.3], arms: 2, core: '#ffe2b0', arm: '#7fb2ff' },
  { p: [1250, -260, -700], r: 170, rot: [0.4, -0.6], arms: 3, core: '#fff1d6', arm: '#b59bff' },
  { p: [300, 700, 1250], r: 150, rot: [1.4, 0.2], arms: 2, core: '#ffd9a8', arm: '#6fe6ff' },
  { p: [-900, -520, 1050], r: 130, rot: [0.2, 1.2], arms: 4, core: '#ffe9c4', arm: '#ff9ad5' },
  { p: [1350, 520, 600], r: 110, rot: [0.9, -1.1], arms: 2, core: '#fff3e0', arm: '#8fa8ff' },
]
// globular / open star clusters: [position, radius, colour]
const CLUSTERS = [
  { p: [-420, 210, -380], r: 26, c: '#ffd8a0' },
  { p: [520, -160, -300], r: 22, c: '#bcd4ff' },
  { p: [380, 260, 520], r: 30, c: '#ffe7c2' },
  { p: [-600, -230, 260], r: 24, c: '#a8f0ff' },
  { p: [80, 380, -620], r: 20, c: '#ffc7e8' },
  { p: [-260, -340, -560], r: 18, c: '#fff' },
  { p: [700, 120, 80], r: 28, c: '#d6c4ff' },
]
// emission nebulae (soft additive sprites)
const NEBULAE = [
  { p: [-1100, 380, -880], s: 620, c: '#3b5bff', o: 0.16 },
  { p: [1200, -240, -680], s: 520, c: '#8b5cf6', o: 0.14 },
  { p: [-430, 220, -390], s: 220, c: '#ff7ab8', o: 0.12 },
  { p: [560, -150, -310], s: 200, c: '#22d3ee', o: 0.12 },
  { p: [380, 270, 520], s: 260, c: '#f59e0b', o: 0.08 },
  { p: [-880, -500, 1020], s: 480, c: '#ec4899', o: 0.11 },
  { p: [0, -600, -1300], s: 900, c: '#1d4ed8', o: 0.12 },
]

const gauss = (r) => { // Box–Muller
  const u = 1 - r(), v = r()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

function build(compact) {
  const rand = rng(7)
  const pos = [], size = [], phase = [], color = []
  const push = (v, s, c) => { pos.push(v.x, v.y, v.z); size.push(s); phase.push(rand()); color.push(c.r, c.g, c.b) }
  const v = new THREE.Vector3(), tmp = new THREE.Color()

  // galaxies
  const perGalaxy = compact ? 1400 : 3600
  for (const g of GALAXIES) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(g.rot[0], 0, g.rot[1]))
    const core = C(g.core), arm = C(g.arm)
    for (let i = 0; i < perGalaxy; i++) {
      const isCore = rand() < 0.22
      const d = isCore ? Math.abs(gauss(rand)) * 0.12 : rand() ** 0.7
      const armI = (rand() * g.arms) | 0
      const ang = armI * ((Math.PI * 2) / g.arms) + d * 7 + gauss(rand) * (isCore ? 1 : 0.32)
      const spread = gauss(rand) * g.r * 0.05 * (1 - d * 0.5)
      v.set(Math.cos(ang) * d * g.r + spread, gauss(rand) * g.r * (isCore ? 0.05 : 0.02), Math.sin(ang) * d * g.r + spread)
      v.applyMatrix4(m).add({ x: g.p[0], y: g.p[1], z: g.p[2] })
      tmp.copy(core).lerp(arm, Math.min(1, d * 1.6))
      push(v, isCore ? 1.6 + rand() * 1.6 : 0.9 + rand() * 1.4, tmp)
    }
  }

  // star clusters: dense gaussian balls
  const perCluster = compact ? 260 : 650
  for (const cl of CLUSTERS) {
    const c = C(cl.c)
    for (let i = 0; i < perCluster; i++) {
      const k = Math.abs(gauss(rand)) ** 1.4
      v.set(gauss(rand), gauss(rand), gauss(rand)).normalize().multiplyScalar(k * cl.r * 0.6).add({ x: cl.p[0], y: cl.p[1], z: cl.p[2] })
      tmp.copy(c).lerp(C('#ffffff'), rand() * 0.5)
      push(v, 1 + rand() ** 3 * 3.5, tmp)
    }
  }

  // Kuiper-style outer dust ring beyond the last planet
  const ring = compact ? 1800 : 4200
  const dust = [C('#6f8fd8'), C('#9fb6ff'), C('#c9b8ff')]
  for (let i = 0; i < ring; i++) {
    const a = rand() * Math.PI * 2, r = 250 + gauss(rand) * 14 + rand() * 30
    v.set(Math.cos(a) * r, gauss(rand) * 3.5, Math.sin(a) * r)
    push(v, 0.8 + rand() * 1.6, dust[(rand() * 3) | 0])
  }

  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aSize', new THREE.Float32BufferAttribute(size, 1))
  g.setAttribute('aPhase', new THREE.Float32BufferAttribute(phase, 1))
  g.setAttribute('aColor', new THREE.Float32BufferAttribute(color, 3))
  g.computeBoundingSphere()
  return g
}

function glowTexture() {
  const s = 128, c = document.createElement('canvas')
  c.width = c.height = s
  const x = c.getContext('2d'), gr = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.45)'); gr.addColorStop(0.6, 'rgba(255,255,255,.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = gr; x.fillRect(0, 0, s, s)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** All deep-space structure in one Points draw call + a handful of nebula sprites. */
export default function Clusters({ compact }) {
  const mat = useRef()
  const dustRef = useRef()
  const { gl } = useThree()
  const geo = useMemo(() => build(compact), [compact])
  const tex = useMemo(() => glowTexture(), [])

  useFrame((s, dt) => {
    mat.current.uniforms.uTime.value = s.clock.elapsedTime
    mat.current.uniforms.uPx.value = gl.getPixelRatio()
    dustRef.current.rotation.y += dt * 0.0025
  })

  return (
    <group>
      <points ref={dustRef} geometry={geo} frustumCulled={false}>
        <shaderMaterial ref={mat} vertexShader={starVert} fragmentShader={starFrag} transparent depthWrite={false} blending={THREE.AdditiveBlending}
          uniforms={{ uTime: { value: 0 }, uPx: { value: 1 } }} />
      </points>
      {NEBULAE.map((n, i) => (
        <sprite key={i} position={n.p} scale={[n.s, n.s, 1]} renderOrder={-5}>
          <spriteMaterial map={tex} color={n.c} opacity={n.o} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
      {GALAXIES.map((g, i) => (
        <sprite key={`gc${i}`} position={g.p} scale={[g.r * 0.9, g.r * 0.9, 1]}>
          <spriteMaterial map={tex} color={g.core} opacity={0.55} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
    </group>
  )
}

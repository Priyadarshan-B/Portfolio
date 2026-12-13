import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { rng } from '../lib/rand'
import { starVert, starFrag } from './shaders'

const C = (h) => new THREE.Color(h)

const GALAXIES = [
  { p: [-1150, 420, -900], r: 220, rot: [1.1, 0.3], arms: 2, core: '#f2f2f8', arm: '#8a90a2' },
  { p: [1250, -260, -700], r: 170, rot: [0.4, -0.6], arms: 3, core: '#e6e8f0', arm: '#72788a' },
  { p: [300, 700, 1250], r: 150, rot: [1.4, 0.2], arms: 2, core: '#eceef4', arm: '#969cad' },
  { p: [-900, -520, 1050], r: 130, rot: [0.2, 1.2], arms: 4, core: '#e0e2ea', arm: '#6c7080' },
  { p: [1350, 520, 600], r: 110, rot: [0.9, -1.1], arms: 2, core: '#f4f4fa', arm: '#7d8292' },
]

const CLUSTERS = [
  { p: [-420, 210, -380], r: 26, c: '#d8dce6' },
  { p: [520, -160, -300], r: 22, c: '#b8becc' },
  { p: [380, 260, 520], r: 30, c: '#e6e8f0' },
  { p: [-600, -230, 260], r: 24, c: '#9da3b4' },
  { p: [80, 380, -620], r: 20, c: '#cfd3df' },
  { p: [-260, -340, -560], r: 18, c: '#ffffff' },
  { p: [700, 120, 80], r: 28, c: '#c4c8d6' },
]

const NEBULAE = [
  { p: [-1100, 380, -880], s: 620, c: '#545868', o: 0.14 },
  { p: [1200, -240, -680], s: 520, c: '#424654', o: 0.12 },
  { p: [-430, 220, -390], s: 220, c: '#747888', o: 0.1 },
  { p: [560, -150, -310], s: 200, c: '#646878', o: 0.1 },
  { p: [380, 270, 520], s: 260, c: '#585c6a', o: 0.08 },
  { p: [-880, -500, 1020], s: 480, c: '#4a4e5e', o: 0.1 },
  { p: [0, -600, -1300], s: 900, c: '#383c4a', o: 0.11 },
]

const gauss = (r) => {
  const u = 1 - r()
  const v = r()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

function build(compact) {
  const rand = rng(7)
  const pos = []
  const size = []
  const phase = []
  const color = []
  const push = (v, s, c) => {
    pos.push(v.x, v.y, v.z)
    size.push(s)
    phase.push(rand())
    color.push(c.r, c.g, c.b)
  }
  const v = new THREE.Vector3()
  const tmp = new THREE.Color()

  const perGalaxy = compact ? 1300 : 3200
  for (const g of GALAXIES) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(g.rot[0], 0, g.rot[1]))
    const core = C(g.core)
    const arm = C(g.arm)
    for (let i = 0; i < perGalaxy; i++) {
      const isCore = rand() < 0.22
      const d = isCore ? Math.abs(gauss(rand)) * 0.12 : rand() ** 0.7
      const armI = (rand() * g.arms) | 0
      const ang = armI * ((Math.PI * 2) / g.arms) + d * 7 + gauss(rand) * (isCore ? 1 : 0.32)
      const spread = gauss(rand) * g.r * 0.05 * (1 - d * 0.5)
      v.set(Math.cos(ang) * d * g.r + spread, gauss(rand) * g.r * (isCore ? 0.05 : 0.02), Math.sin(ang) * d * g.r + spread)
      v.applyMatrix4(m).add({ x: g.p[0], y: g.p[1], z: g.p[2] })
      tmp.copy(core).lerp(arm, Math.min(1, d * 1.6))
      push(v, isCore ? 1.6 + rand() * 1.5 : 0.9 + rand() * 1.3, tmp)
    }
  }

  const perCluster = compact ? 240 : 600
  for (const cl of CLUSTERS) {
    const c = C(cl.c)
    for (let i = 0; i < perCluster; i++) {
      const k = Math.abs(gauss(rand)) ** 1.4
      v.set(gauss(rand), gauss(rand), gauss(rand)).normalize().multiplyScalar(k * cl.r * 0.6).add({ x: cl.p[0], y: cl.p[1], z: cl.p[2] })
      tmp.copy(c).lerp(C('#ffffff'), rand() * 0.5)
      push(v, 1 + rand() ** 3 * 3.2, tmp)
    }
  }

  const ring = compact ? 1600 : 3800
  const dust = [C('#6f7484'), C('#989ead'), C('#c6cad6')]
  for (let i = 0; i < ring; i++) {
    const a = rand() * Math.PI * 2
    const r = 250 + gauss(rand) * 14 + rand() * 30
    v.set(Math.cos(a) * r, gauss(rand) * 3.5, Math.sin(a) * r)
    push(v, 0.8 + rand() * 1.5, dust[(rand() * 3) | 0])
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
  const s = 128
  const c = document.createElement('canvas')
  c.width = c.height = s
  const x = c.getContext('2d')
  const gr = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  gr.addColorStop(0, 'rgba(255,255,255,1)')
  gr.addColorStop(0.25, 'rgba(255,255,255,.45)')
  gr.addColorStop(0.6, 'rgba(255,255,255,.1)')
  gr.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = gr
  x.fillRect(0, 0, s, s)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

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
        <shaderMaterial
          ref={mat}
          vertexShader={starVert}
          fragmentShader={starFrag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{ uTime: { value: 0 }, uPx: { value: 1 } }}
        />
      </points>
      {NEBULAE.map((n, i) => (
        <sprite key={i} position={n.p} scale={[n.s, n.s, 1]} renderOrder={-5}>
          <spriteMaterial map={tex} color={n.c} opacity={n.o} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
      {GALAXIES.map((g, i) => (
        <sprite key={`gc${i}`} position={g.p} scale={[g.r * 0.9, g.r * 0.9, 1]}>
          <spriteMaterial map={tex} color={g.core} opacity={0.48} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
    </group>
  )
}

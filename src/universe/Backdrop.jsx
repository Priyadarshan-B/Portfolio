import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { rng } from '../lib/rand'
import { nebulaVert, nebulaFrag, starVert, starFrag } from './shaders'

export function Nebula() {
  const mat = useRef()
  useFrame((s) => {
    mat.current.uniforms.uTime.value = s.clock.elapsedTime
  })
  return (
    <mesh renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[1800, 48, 32]} />
      <shaderMaterial ref={mat} vertexShader={nebulaVert} fragmentShader={nebulaFrag} uniforms={{ uTime: { value: 0 } }} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  )
}

const palette = ['#ffffff', '#e4e6ef', '#c4c8d6', '#9ca2b4', '#d6dae6'].map((c) => new THREE.Color(c))

export function Stars({ count = 4000 }) {
  const mat = useRef()
  const group = useRef()
  const { gl } = useThree()
  const geo = useMemo(() => {
    const rand = rng(count)
    const pos = new Float32Array(count * 3)
    const size = new Float32Array(count)
    const phase = new Float32Array(count)
    const color = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 500 + rand() * 900
      const th = rand() * Math.PI * 2
      const ph = Math.acos(2 * rand() - 1)
      pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3)
      size[i] = rand() ** 3 * 4.8 + 1.1
      phase[i] = rand()
      palette[(rand() * palette.length) | 0].toArray(color, i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(color, 3))
    return g
  }, [count])

  useFrame((s, dt) => {
    mat.current.uniforms.uTime.value = s.clock.elapsedTime
    mat.current.uniforms.uPx.value = gl.getPixelRatio()
    group.current.rotation.y += dt * 0.004
  })

  return (
    <points ref={group} geometry={geo} frustumCulled={false}>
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
  )
}

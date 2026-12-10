import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { planetVert, planetFrag, atmoFrag, ringFrag, ringVert } from './shaders'

const Moon = ({ i, size }) => {
  const g = useRef()
  const r = size * (1.9 + i * 0.7), sp = 0.9 / (1 + i * 0.5)
  useFrame((s) => {
    const a = s.clock.elapsedTime * sp + i * 2.1
    g.current.position.set(Math.cos(a) * r, Math.sin(a * 0.7) * r * 0.12, Math.sin(a) * r)
  })
  return (
    <mesh ref={g}>
      <icosahedronGeometry args={[size * (0.17 - i * 0.02), 2]} />
      <meshStandardMaterial color="#b9b9c4" roughness={1} flatShading />
    </mesh>
  )
}

export default function Planet({ data, registry, hovered, active, timeScale, onHover, onSelect }) {
  const orbit = useRef(), body = useRef(), mat = useRef(), scaleG = useRef()
  const angle = useRef(data.phase)
  const [c1, c2, c3, atmo] = useMemo(() => [...data.c.map((c) => new THREE.Color(c)), new THREE.Color(data.atmo)], [data])
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uType: { value: data.type }, uSeed: { value: data.index * 7.13 + 1.7 },
    uC1: { value: c1 }, uC2: { value: c2 }, uC3: { value: c3 }, uAtmo: { value: atmo },
  }), [data, c1, c2, c3, atmo])
  const atmoUniforms = useMemo(() => ({ uColor: { value: atmo }, uPower: { value: 3.2 } }), [atmo])
  const ringUniforms = useMemo(() => ({ uColor: { value: c3 }, uInner: { value: data.size * 1.45 }, uOuter: { value: data.size * 2.45 } }), [c3, data.size])

  const orbitPts = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 192; i++) { const a = (i / 192) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * data.orbit, 0, Math.sin(a) * data.orbit)) }
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [data.orbit])

  useFrame((s, dt) => {
    angle.current += dt * data.speed * timeScale.current
    const a = angle.current
    orbit.current.position.set(Math.cos(a) * data.orbit, Math.sin(a) * data.orbit * data.tilt, Math.sin(a) * data.orbit)
    body.current.rotation.y += dt * data.spin * (active ? 0.6 : 1)
    mat.current.uniforms.uTime.value = s.clock.elapsedTime
    const target = active ? 1.12 : hovered ? 1.2 : 1
    scaleG.current.scale.setScalar(THREE.MathUtils.damp(scaleG.current.scale.x, target, 6, dt))
  })

  const set = (el) => { orbit.current = el; if (el) registry.current.set(data.id, el) }
  const hot = hovered || active

  return (
    <>
      <lineLoop geometry={orbitPts} rotation={[0, 0, 0]}>
        <lineBasicMaterial color={data.color} transparent opacity={hot ? 0.7 : 0.14} depthWrite={false} blending={THREE.AdditiveBlending} />
      </lineLoop>
      <group ref={set}>
        <group ref={scaleG}>
          <group rotation={[0, 0, data.axial]}>
            <mesh ref={body}
              onPointerOver={(e) => { e.stopPropagation(); onHover(data.id) }}
              onPointerOut={() => onHover(null)}
              onClick={(e) => { e.stopPropagation(); onSelect(data.id) }}>
              <sphereGeometry args={[data.size, 64, 48]} />
              <shaderMaterial ref={mat} vertexShader={planetVert} fragmentShader={planetFrag} uniforms={uniforms} />
            </mesh>
            <mesh scale={1.14} raycast={() => null}>
              <sphereGeometry args={[data.size, 48, 32]} />
              <shaderMaterial vertexShader={planetVert} fragmentShader={atmoFrag} uniforms={atmoUniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
            {data.ring && (
              <mesh rotation={[Math.PI / 2 + 0.25, 0, 0]} raycast={() => null}>
                <ringGeometry args={[data.size * 1.45, data.size * 2.45, 128, 1]} />
                <shaderMaterial vertexShader={ringVert} fragmentShader={ringFrag} uniforms={ringUniforms} transparent side={THREE.DoubleSide} depthWrite={false} />
              </mesh>
            )}
          </group>
          {Array.from({ length: data.moons }, (_, i) => <Moon key={i} i={i} size={data.size} />)}
          {hot && (
            <Html position={[0, data.size * 1.9 + 2, 0]} center style={{ pointerEvents: 'none' }} zIndexRange={[20, 0]}>
              <div className="whitespace-nowrap rounded-full border border-white/20 bg-black/60 px-3 py-1.5 text-xs font-semibold text-white shadow-xl backdrop-blur" style={{ boxShadow: `0 0 24px ${data.color}55` }}>
                <span className="mr-2 inline-block size-2 rounded-full align-middle" style={{ background: data.color }} />{data.project.title}
              </div>
            </Html>
          )}
        </group>
      </group>
    </>
  )
}

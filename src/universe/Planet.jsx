import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { planetVert, planetFrag, atmoFrag, ringFrag, ringVert } from './shaders'
import { liveTelemetry } from './telemetry'

const _proj = new THREE.Vector3()

const Moon = ({ i, size }) => {
  const g = useRef()
  const r = size * (1.9 + i * 0.7)
  const sp = 0.9 / (1 + i * 0.5)
  useFrame((s) => {
    const a = s.clock.elapsedTime * sp + i * 2.1
    g.current.position.set(Math.cos(a) * r, Math.sin(a * 0.7) * r * 0.12, Math.sin(a) * r)
  })
  return (
    <mesh ref={g}>
      <icosahedronGeometry args={[size * (0.17 - i * 0.02), 2]} />
      <meshStandardMaterial color="#b4b6c2" roughness={0.95} flatShading />
    </mesh>
  )
}

/** Orbiting metallic probe satellite on featured project worlds. */
const Probe = ({ size }) => {
  const g = useRef()
  const r = size * 1.65
  useFrame((s) => {
    const a = -s.clock.elapsedTime * 1.15
    g.current.position.set(Math.cos(a) * r, Math.sin(a * 1.4) * size * 0.55, Math.sin(a) * r)
    g.current.rotation.y = -a
    g.current.rotation.z = Math.sin(a) * 0.25
  })
  return (
    <group ref={g}>
      <mesh>
        <octahedronGeometry args={[size * 0.11, 0]} />
        <meshStandardMaterial color="#e8e8f2" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh>
        <boxGeometry args={[size * 0.5, size * 0.02, size * 0.12]} />
        <meshStandardMaterial color="#8e94a4" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  )
}

export default function Planet({ data, registry, hovered, active, dimmed, mapView, timeScale, onHover, onSelect }) {
  const orbit = useRef()
  const body = useRef()
  const mat = useRef()
  const atmoMat = useRef()
  const ringMat = useRef()
  const scaleG = useRef()
  const lockRing = useRef()
  const angle = useRef(data.phase)
  const { camera } = useThree()

  const [c1, c2, c3, atmo] = useMemo(
    () => [...data.c.map((c) => new THREE.Color(c)), new THREE.Color(data.atmo)],
    [data],
  )
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uType: { value: data.type },
      uSeed: { value: data.index * 7.13 + 1.7 },
      uDim: { value: 0 },
      uC1: { value: c1 },
      uC2: { value: c2 },
      uC3: { value: c3 },
      uAtmo: { value: atmo },
    }),
    [data, c1, c2, c3, atmo],
  )
  const atmoUniforms = useMemo(() => ({ uColor: { value: atmo }, uPower: { value: 3.2 }, uDim: { value: 0 } }), [atmo])
  const ringUniforms = useMemo(
    () => ({ uColor: { value: c3 }, uInner: { value: data.size * 1.45 }, uOuter: { value: data.size * 2.45 }, uDim: { value: 0 } }),
    [c3, data.size],
  )

  const orbitPts = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 192; i++) {
      const a = (i / 192) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.cos(a) * data.orbit, 0, Math.sin(a) * data.orbit))
    }
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [data.orbit])

  useFrame((s, dt) => {
    angle.current += dt * data.speed * timeScale.current
    const a = angle.current
    const px = Math.cos(a) * data.orbit
    const py = Math.sin(a) * data.orbit * data.tilt
    const pz = Math.sin(a) * data.orbit

    orbit.current.position.set(px, py, pz)
    body.current.rotation.y += dt * data.spin * (active ? 0.55 : 1)

    const dimGoal = dimmed ? 1 : 0
    const curDim = THREE.MathUtils.damp(mat.current.uniforms.uDim.value, dimGoal, 5, dt)
    mat.current.uniforms.uTime.value = s.clock.elapsedTime
    mat.current.uniforms.uDim.value = curDim
    atmoMat.current.uniforms.uDim.value = curDim
    if (ringMat.current) ringMat.current.uniforms.uDim.value = curDim

    const target = active ? 1.12 : hovered ? 1.2 : dimmed ? 0.84 : 1
    scaleG.current.scale.setScalar(THREE.MathUtils.damp(scaleG.current.scale.x, target, 6, dt))

    if (lockRing.current) {
      lockRing.current.rotation.z += dt * 0.75
      lockRing.current.lookAt(camera.position)
    }

    // Write live orbital position & projected 2D lock coordinates for Radar + HUD reticle
    liveTelemetry.planets[data.id] = { x: px, z: pz, orbit: data.orbit, sector: data.project.sector, color: data.color }
    if (hovered || active) {
      _proj.set(px, py, pz).project(camera)
      liveTelemetry.target2d =
        _proj.z < 1 ? { x: (_proj.x * 0.5 + 0.5) * 100, y: (-_proj.y * 0.5 + 0.5) * 100, title: data.project.title, active } : null
    }
  })

  const set = (el) => {
    orbit.current = el
    if (el) registry.current.set(data.id, el)
  }
  const hot = hovered || active

  return (
    <>
      <lineLoop geometry={orbitPts}>
        <lineBasicMaterial
          color={data.color}
          transparent
          opacity={hot ? 0.65 : dimmed ? 0.04 : mapView ? 0.34 : 0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineLoop>

      <group ref={set}>
        <group ref={scaleG}>
          <group rotation={[0, 0, data.axial]}>
            <mesh
              ref={body}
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
              <sphereGeometry args={[data.size, 64, 48]} />
              <shaderMaterial ref={mat} vertexShader={planetVert} fragmentShader={planetFrag} uniforms={uniforms} />
            </mesh>
            <mesh scale={1.14} raycast={() => null}>
              <sphereGeometry args={[data.size, 48, 32]} />
              <shaderMaterial ref={atmoMat} vertexShader={planetVert} fragmentShader={atmoFrag} uniforms={atmoUniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
            {data.ring && (
              <mesh rotation={[Math.PI / 2 + 0.25, 0, 0]} raycast={() => null}>
                <ringGeometry args={[data.size * 1.45, data.size * 2.45, 128, 1]} />
                <shaderMaterial ref={ringMat} vertexShader={ringVert} fragmentShader={ringFrag} uniforms={ringUniforms} transparent side={THREE.DoubleSide} depthWrite={false} />
              </mesh>
            )}
          </group>

          {Array.from({ length: data.moons }, (_, i) => (
            <Moon key={i} i={i} size={data.size} />
          ))}
          {data.project.featured && <Probe size={data.size} />}

          {/* 3D Orbital Lock Ring when hovered or selected */}
          {hot && (
            <mesh ref={lockRing} raycast={() => null}>
              <ringGeometry args={[data.size * 1.5, data.size * 1.56, 36]} />
              <meshBasicMaterial color="#f2f2f8" transparent opacity={0.75} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
          )}

          {(hot || (mapView && !dimmed)) && (
            <Html position={[0, data.size * 1.85 + 2.5, 0]} center style={{ pointerEvents: 'none' }} zIndexRange={[20, 0]}>
              <div className="whitespace-nowrap rounded-full border border-white/25 bg-[#07070b]/90 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-zinc-100 shadow-xl backdrop-blur">
                <span className="mr-1.5 inline-block size-1.5 rounded-full align-middle" style={{ backgroundColor: data.color }} />
                {data.project.title}
              </div>
            </Html>
          )}
        </group>
      </group>
    </>
  )
}

import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { gsap } from '../lib/gsap'
import { OVERVIEW, planets } from './config'

const V = () => new THREE.Vector3()
const _o = V(), _t = V(), _dir = V(), _right = V(), UP = new THREE.Vector3(0, 1, 0)

/** Cinematic pose that frames a planet (3/4 view, offset so the info panel doesn't cover it). */
function followPose(planetObj, size, compact, outP, outT) {
  const pp = planetObj.position
  const dist = size * 7 + 10
  _o.set(pp.x, 0, pp.z).normalize()
  _t.set(-_o.z, 0, _o.x)
  outP.copy(pp).addScaledVector(_o, -dist * 0.5).addScaledVector(_t, dist * 0.8)
  outP.y = pp.y + dist * 0.3
  _dir.copy(pp).sub(outP).normalize()
  _right.crossVectors(_dir, UP).normalize()
  outT.copy(pp)
  if (compact) outT.y -= dist * 0.28
  else outT.addScaledVector(_right, dist * 0.34)
}

/**
 * Owns the camera: GSAP-driven intro fly-in, fly-to-planet (live follow while it orbits)
 * and fly-back, plus the drag/zoom orbit controls in free mode.
 */
export default function Rig({ entered, activeId, registry, timeScale, compact, onReady, telemetryRef }) {
  const { camera, size } = useThree()
  const aspect = size.width / size.height
  const controls = useRef()
  const s = useRef({
    amt: 1, mode: 'idle', id: null, ready: false, tween: null,
    start: { p: V(), t: V() }, home: { p: V(), t: V() }, endP: V(), endT: V(),
  })

  // intro fly-in
  useEffect(() => {
    const ctl = controls.current
    if (!ctl) return
    if (!entered) {
      camera.position.set(0, 720, 1500); ctl.target.set(0, 0, 0); ctl.enabled = false
      return
    }
    const k = Math.min(Math.max(0.85 / aspect, 1), 2.1) // portrait screens need a wider shot
    const to = { x: OVERVIEW.pos[0], y: OVERVIEW.pos[1] * k, z: OVERVIEW.pos[2] * k }
    const tw = gsap.to(camera.position, {
      ...to, duration: 4, ease: 'power3.inOut',
      onUpdate: () => camera.lookAt(0, 0, 0),
      onComplete: () => { ctl.enabled = true; s.current.ready = true; onReady?.() },
    })
    return () => tw.kill()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered, camera, onReady])

  // focus / release a planet
  useEffect(() => {
    const ctl = controls.current, st = s.current
    if (!ctl || !st.ready) return
    st.tween?.kill()
    if (activeId != null) {
      if (st.id == null) { st.home.p.copy(camera.position); st.home.t.copy(ctl.target) }
      st.start.p.copy(camera.position); st.start.t.copy(ctl.target)
      st.id = activeId; st.mode = 'follow'; ctl.enabled = false; ctl.autoRotate = false
      st.amt = 0
      st.tween = gsap.to(st, { amt: 1, duration: 2.4, ease: 'power3.inOut' })
      fovPunch(2.4)
      gsap.to(timeScale, { current: 0.1, duration: 1.2 })
    } else if (st.id != null) {
      st.start.p.copy(camera.position); st.start.t.copy(ctl.target)
      st.mode = 'return'; st.amt = 0
      st.tween = gsap.to(st, {
        amt: 1, duration: 2.2, ease: 'power3.inOut',
        onComplete: () => { st.mode = 'idle'; st.id = null; ctl.enabled = true; ctl.autoRotate = true },
      })
      fovPunch(2.2)
      gsap.to(timeScale, { current: 1, duration: 1.5 })
    }
    function fovPunch(d) {
      gsap.timeline({ onUpdate: () => camera.updateProjectionMatrix() })
        .to(camera, { fov: 66, duration: d * 0.45, ease: 'power2.in' })
        .to(camera, { fov: 52, duration: d * 0.55, ease: 'power3.out' })
    }
  }, [activeId, camera, timeScale])

  // undo last frame's head-sway before the controls/rig recompute the view
  const sway = useRef({ x: 0, z: 0 })
  useFrame(() => {
    camera.rotateX(-sway.current.x)
    camera.rotateZ(-sway.current.z)
    sway.current.x = sway.current.z = 0
  }, -2)

  const last = useRef(new THREE.Vector3())
  useFrame((state, dt) => {
    const st = s.current, ctl = controls.current
    if (!ctl) return
    if (st.mode !== 'idle') {
      if (st.mode === 'follow') {
        const obj = registry.current.get(st.id)
        if (obj) followPose(obj, planets.find((p) => p.id === st.id).size, compact, st.endP, st.endT)
      } else { st.endP.copy(st.home.p); st.endT.copy(st.home.t) }
      camera.position.lerpVectors(st.start.p, st.endP, st.amt)
      ctl.target.lerpVectors(st.start.t, st.endT, st.amt)
      camera.lookAt(ctl.target)
    }

    // astronaut head-sway: slow breathing bob + tiny roll
    const t = state.clock.elapsedTime
    const sx = Math.sin(t * 1.15) * 0.0035, sz = Math.sin(t * 0.55) * 0.008
    camera.rotateZ(sz); camera.rotateX(sx)
    sway.current.x = sx; sway.current.z = sz

    // telemetryRef for the visor HUD (plain object, no React re-render)
    if (telemetryRef) {
      const tel = telemetryRef.current
      const dx = camera.position.x - ctl.target.x, dz = camera.position.z - ctl.target.z
      tel.heading = ((Math.atan2(dx, dz) * 180) / Math.PI + 360) % 360
      tel.dist = camera.position.length()
      const v = dt > 0 ? last.current.distanceTo(camera.position) / dt : 0
      tel.speed += (v - tel.speed) * 0.08
      tel.pitch = (Math.atan2(camera.position.y - ctl.target.y, Math.hypot(dx, dz)) * 180) / Math.PI
      tel.travel = st.mode !== 'idle' && st.amt < 1
      last.current.copy(camera.position)
    }
  })

  return (
    <OrbitControls ref={controls} makeDefault enablePan={false} enableDamping dampingFactor={0.06}
      minDistance={28} maxDistance={950} rotateSpeed={0.55} zoomSpeed={0.7}
      autoRotate autoRotateSpeed={0.25} maxPolarAngle={Math.PI * 0.62} minPolarAngle={Math.PI * 0.08} />
  )
}

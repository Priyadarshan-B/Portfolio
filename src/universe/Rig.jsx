import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { gsap } from '../lib/gsap'
import { MAP_VIEW, OVERVIEW, planets } from './config'
import { liveTelemetry } from './telemetry'

const V = () => new THREE.Vector3()
const _o = V()
const _t = V()
const _dir = V()
const _right = V()
const UP = new THREE.Vector3(0, 1, 0)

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
 * GSAP camera rig:
 * intro fly-in -> free orbit -> live planet follow -> top-down orrery map mode.
 */
export default function Rig({ entered, activeId, mapView, registry, timeScale, compact, onReady, onUserOrbit }) {
  const { camera, size } = useThree()
  const aspect = size.width / size.height
  const controls = useRef()
  const s = useRef({
    amt: 1,
    mode: 'idle',
    id: null,
    ready: false,
    tween: null,
    start: { p: V(), t: V() },
    home: { p: V(), t: V() },
    endP: V(),
    endT: V(),
  })

  // Intro fly-in
  useEffect(() => {
    const ctl = controls.current
    if (!ctl) return
    if (!entered) {
      camera.position.set(0, 720, 1500)
      ctl.target.set(0, 0, 0)
      ctl.enabled = false
      return
    }
    const k = Math.min(Math.max(0.85 / aspect, 1), 2.1)
    const to = { x: OVERVIEW.pos[0], y: OVERVIEW.pos[1] * k, z: OVERVIEW.pos[2] * k }
    liveTelemetry.warpAmt = 0.85
    const tw = gsap.to(camera.position, {
      ...to,
      duration: 3.6,
      ease: 'power3.inOut',
      onUpdate: () => camera.lookAt(0, 0, 0),
      onComplete: () => {
        ctl.enabled = true
        s.current.ready = true
        liveTelemetry.warpAmt = 0
        onReady?.()
      },
    })
    gsap.to(liveTelemetry, { warpAmt: 0, duration: 2.2, delay: 1.4, ease: 'power2.out' })
    return () => tw.kill()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered, camera, onReady])

  // Top-down Orrery Map view vs Overview transition (when no planet is locked)
  useEffect(() => {
    const ctl = controls.current
    const st = s.current
    if (!ctl || !st.ready || activeId != null) return
    const k = Math.min(Math.max(0.85 / aspect, 1), 2.0)
    const preset = mapView ? MAP_VIEW : OVERVIEW
    const endPos = new THREE.Vector3(preset.pos[0], preset.pos[1] * k, preset.pos[2] * k)
    const endTarget = new THREE.Vector3(...preset.target)
    st.tween?.kill()
    st.start.p.copy(camera.position)
    st.start.t.copy(ctl.target)
    st.endP.copy(endPos)
    st.endT.copy(endTarget)
    st.mode = 'view'
    st.amt = 0
    ctl.enabled = false
    st.tween = gsap.to(st, {
      amt: 1,
      duration: 1.6,
      ease: 'power3.inOut',
      onComplete: () => {
        st.mode = 'idle'
        ctl.enabled = true
        ctl.autoRotate = !mapView
      },
    })
  }, [mapView, activeId, aspect, camera])

  // Focus or release a planet
  useEffect(() => {
    const ctl = controls.current
    const st = s.current
    if (!ctl || !st.ready) return
    st.tween?.kill()

    const fovPunch = (d) => {
      gsap
        .timeline({ onUpdate: () => camera.updateProjectionMatrix() })
        .to(camera, { fov: 67, duration: d * 0.42, ease: 'power2.in' })
        .to(camera, { fov: 52, duration: d * 0.58, ease: 'power3.out' })
    }

    const pulseWarp = (d) => {
      gsap.killTweensOf(liveTelemetry)
      gsap
        .timeline()
        .to(liveTelemetry, { warpAmt: 1, duration: d * 0.4, ease: 'power2.in' })
        .to(liveTelemetry, { warpAmt: 0, duration: d * 0.6, ease: 'power2.out' })
    }

    if (activeId != null) {
      if (st.id == null) {
        st.home.p.copy(camera.position)
        st.home.t.copy(ctl.target)
      }
      st.start.p.copy(camera.position)
      st.start.t.copy(ctl.target)
      st.id = activeId
      st.mode = 'follow'
      ctl.enabled = false
      ctl.autoRotate = false
      st.amt = 0
      st.tween = gsap.to(st, { amt: 1, duration: 2.3, ease: 'power3.inOut' })
      fovPunch(2.3)
      pulseWarp(2.3)
      gsap.to(timeScale, { current: 0.12, duration: 1.2 })
    } else if (st.id != null) {
      st.start.p.copy(camera.position)
      st.start.t.copy(ctl.target)
      st.mode = 'return'
      st.amt = 0
      st.tween = gsap.to(st, {
        amt: 1,
        duration: 2.0,
        ease: 'power3.inOut',
        onComplete: () => {
          st.mode = 'idle'
          st.id = null
          ctl.enabled = true
          ctl.autoRotate = !mapView
        },
      })
      fovPunch(2.0)
      pulseWarp(2.0)
      gsap.to(timeScale, { current: 1, duration: 1.4 })
    }
  }, [activeId, camera, mapView, timeScale])

  const sway = useRef({ x: 0, z: 0 })
  useFrame(() => {
    camera.rotateX(-sway.current.x)
    camera.rotateZ(-sway.current.z)
    sway.current.x = sway.current.z = 0
  }, -2)

  const last = useRef(new THREE.Vector3())
  useFrame((state, dt) => {
    const st = s.current
    const ctl = controls.current
    if (!ctl) return

    if (st.mode !== 'idle') {
      if (st.mode === 'follow') {
        const obj = registry.current.get(st.id)
        if (obj) followPose(obj, planets.find((p) => p.id === st.id).size, compact, st.endP, st.endT)
      } else if (st.mode === 'return') {
        st.endP.copy(st.home.p)
        st.endT.copy(st.home.t)
      }
      camera.position.lerpVectors(st.start.p, st.endP, st.amt)
      ctl.target.lerpVectors(st.start.t, st.endT, st.amt)
      camera.lookAt(ctl.target)
    }

    const t = state.clock.elapsedTime
    const sx = Math.sin(t * 1.15) * 0.003
    const sz = Math.sin(t * 0.55) * 0.007
    camera.rotateZ(sz)
    camera.rotateX(sx)
    sway.current.x = sx
    sway.current.z = sz

    const dx = camera.position.x - ctl.target.x
    const dz = camera.position.z - ctl.target.z
    liveTelemetry.heading = ((Math.atan2(dx, dz) * 180) / Math.PI + 360) % 360
    liveTelemetry.dist = camera.position.length()
    const v = dt > 0 ? last.current.distanceTo(camera.position) / dt : 0
    liveTelemetry.speed += (v - liveTelemetry.speed) * 0.08
    liveTelemetry.pitch = (Math.atan2(camera.position.y - ctl.target.y, Math.hypot(dx, dz)) * 180) / Math.PI
    liveTelemetry.travel = st.mode !== 'idle' && st.amt < 1
    last.current.copy(camera.position)
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.06}
      minDistance={28}
      maxDistance={950}
      rotateSpeed={0.55}
      zoomSpeed={0.75}
      autoRotate
      autoRotateSpeed={0.22}
      maxPolarAngle={Math.PI * 0.64}
      minPolarAngle={Math.PI * 0.05}
      onStart={onUserOrbit}
    />
  )
}

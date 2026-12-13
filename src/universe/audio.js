/**
 * Spacesuit audio engine (Web Audio API, zero extra downloads for the synth parts).
 *
 *  helmet bus  → lowpass + short convolution reverb (sounds "inside the helmet")
 *  ui bus      → dry HUD sounds
 *  sfx         → decoded mp3 one-shots / ambient loop
 *
 * Synthesised: breathing (pink noise through moving formant filters + regulator valve),
 * keyboard typing, HUD blips, quindar radio tones + static, warp whoosh, heartbeat, suit air hum.
 */

let ctx = null
let master, helmet, ui, breathBus, noise, air
const buffers = {}
const loading = {}
let ambientSrc = null
let muted = true

const FILES = {
  ambient: '/sounds/space_ambient.mp3',
  lock: '/sounds/target_locked.mp3',
  link: '/sounds/connection.mp3',
  launch: '/sounds/rocket_launch.mp3',
}

const rand = (a, b) => a + Math.random() * (b - a)

function pinkNoise(seconds) {
  const len = Math.floor(ctx.sampleRate * seconds)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759
    b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856
    b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898
    d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11
    b6 = w * 0.115926
  }
  return buf
}

function impulse(seconds, decay) {
  const len = Math.floor(ctx.sampleRate * seconds)
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** decay
  }
  return buf
}

const filter = (type, freq, Q = 1) => {
  const f = ctx.createBiquadFilter()
  f.type = type; f.frequency.value = freq; f.Q.value = Q
  return f
}
const gain = (v = 0) => { const g = ctx.createGain(); g.gain.value = v; return g }
const noiseSrc = (loop = true) => {
  const s = ctx.createBufferSource()
  s.buffer = noise; s.loop = loop
  return s
}

/** Creates the audio graph synchronously (call from a click); mp3s decode in the background. */
export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return }
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx = new AC()
  master = gain(0)
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.005; comp.release.value = 0.2
  master.connect(comp).connect(ctx.destination)

  helmet = gain(1)
  const lp = filter('lowpass', 5200, 0.5)
  const verb = ctx.createConvolver(); verb.buffer = impulse(0.5, 3.4)
  const wet = gain(0.3)
  helmet.connect(lp); lp.connect(master); lp.connect(verb); verb.connect(wet).connect(master)

  ui = gain(0.9); ui.connect(master)
  breathBus = gain(0.85); breathBus.connect(helmet)
  noise = pinkNoise(4)

  // constant suit air-flow hum
  air = noiseSrc()
  const airLp = filter('lowpass', 420, 0.6), airG = gain(0.07)
  air.connect(airLp).connect(airG).connect(helmet)
  air.start()

  // decode the mp3s in the background
  const c = ctx
  for (const [k, url] of Object.entries(FILES)) {
    loading[k] = fetch(url)
      .then((r) => r.arrayBuffer())
      .then((b) => c.decodeAudioData(b))
      .then((buf) => { if (ctx === c) buffers[k] = buf })
      .catch(() => { /* missing file: stay silent */ })
  }
}

export const audioReady = () => !!ctx

export function setMuted(m) {
  muted = m
  if (!ctx) return
  if (!m && ctx.state === 'suspended') ctx.resume()
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, m ? 0.08 : 0.35)
}

export function play(name, vol = 0.5, rate = 1) {
  if (!ctx || muted) return
  if (!buffers[name]) { // still decoding: play when ready if it's not too late
    const asked = performance.now()
    loading[name]?.then(() => { if (performance.now() - asked < 2500) play(name, vol, rate) })
    return
  }
  const s = ctx.createBufferSource(), g = gain(vol)
  s.buffer = buffers[name]; s.playbackRate.value = rate
  s.connect(g).connect(master); s.start()
}

export function startAmbient(vol = 0.32) {
  if (!ctx || ambientSrc) return
  if (!buffers.ambient) { loading.ambient?.then(() => buffers.ambient && startAmbient(vol)); return }
  ambientSrc = ctx.createBufferSource()
  const g = gain(0)
  ambientSrc.buffer = buffers.ambient; ambientSrc.loop = true
  ambientSrc.connect(g).connect(master); ambientSrc.start()
  g.gain.setTargetAtTime(vol, ctx.currentTime, 1.5)
}

/* ---------- breathing ---------- */

function breath(kind, dur) {
  const t = ctx.currentTime
  const src = noiseSrc()
  const hp = filter('highpass', kind === 'in' ? 260 : 160, 0.7)
  const f1 = filter('bandpass', kind === 'in' ? 1150 : 820, kind === 'in' ? 0.8 : 1.1)
  const f2 = filter('bandpass', kind === 'in' ? 2700 : 1500, kind === 'in' ? 1.6 : 1.8)
  const g1 = gain(1), g2 = gain(kind === 'in' ? 0.55 : 0.35)
  const env = gain(0)
  src.playbackRate.value = kind === 'in' ? rand(0.97, 1.05) : rand(0.82, 0.9)
  src.connect(hp); hp.connect(f1).connect(g1).connect(env); hp.connect(f2).connect(g2).connect(env)
  env.connect(breathBus)

  if (kind === 'in') {
    f1.frequency.setValueAtTime(950, t); f1.frequency.linearRampToValueAtTime(1750, t + dur)
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(0.55, t + dur * 0.35)
    env.gain.linearRampToValueAtTime(0.45, t + dur * 0.8)
    env.gain.linearRampToValueAtTime(0, t + dur)
    valve(t)
  } else {
    f1.frequency.setValueAtTime(950, t); f1.frequency.exponentialRampToValueAtTime(480, t + dur)
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(0.75, t + 0.22)
    env.gain.setTargetAtTime(0, t + 0.35, dur / 3.2)
  }
  src.start(t, rand(0, 3)); src.stop(t + dur + 0.6)
}

// regulator valve "tick" at the start of an inhale
function valve(t) {
  const s = noiseSrc(false), f = filter('highpass', 3200, 0.8), g = gain(0)
  s.connect(f).connect(g).connect(helmet)
  g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05)
  s.start(t, rand(0, 3)); s.stop(t + 0.07)
}

let breathTimer = null, exertion = 1, exertionUntil = 0
/** Runs forever (sound only when unmuted); `onPhase(kind, seconds)` drives the visor fog. */
export function startBreathing(onPhase) {
  stopBreathing()
  const cycle = (kind) => {
    const k = performance.now() < exertionUntil ? exertion : 1
    const dur = kind === 'in' ? 1.6 / k : 2.3 / k
    const pause = kind === 'in' ? 0.25 / k : 1.5 / k
    onPhase?.(kind, dur)
    if (ctx && !muted) breath(kind, dur)
    breathTimer = setTimeout(() => cycle(kind === 'in' ? 'out' : 'in'), (dur + pause) * 1000)
  }
  breathTimer = setTimeout(() => cycle('in'), 600)
}
export function stopBreathing() { clearTimeout(breathTimer); breathTimer = null }
/** Faster breathing + heartbeat for a few seconds (during warp travel). */
export function exert(level = 1.6, seconds = 7) {
  exertion = level; exertionUntil = performance.now() + seconds * 1000
}
export const heartRate = () => (performance.now() < exertionUntil ? 96 : 72)

/* ---------- heartbeat ---------- */

let heartTimer = null
function thump(t, f, v) {
  const o = ctx.createOscillator(), g = gain(0)
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.12)
  o.connect(g).connect(master)
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18)
  o.start(t); o.stop(t + 0.2)
}
export function startHeart(onBeat) {
  stopHeart()
  const beat = () => {
    const bpm = heartRate()
    onBeat?.(bpm)
    if (ctx && !muted && performance.now() < exertionUntil) {
      const t = ctx.currentTime
      thump(t, 62, 0.5); thump(t + 0.17, 52, 0.32)
    }
    heartTimer = setTimeout(beat, 60000 / bpm)
  }
  beat()
}
export function stopHeart() { clearTimeout(heartTimer); heartTimer = null }

/* ---------- HUD / UI ---------- */

let lastKey = 0
/** One mechanical key click (throttled so fast typing stays crisp). */
export function key() {
  if (!ctx || muted) return
  const now = ctx.currentTime
  if (now - lastKey < 0.028) return
  lastKey = now
  const t = now + rand(0, 0.008)
  const s = noiseSrc(false), f = filter('bandpass', rand(1800, 4200), 1.4), g = gain(0)
  s.connect(f).connect(g).connect(ui)
  g.gain.setValueAtTime(rand(0.16, 0.28), t); g.gain.exponentialRampToValueAtTime(0.001, t + rand(0.025, 0.045))
  s.start(t, rand(0, 3)); s.stop(t + 0.06)
  // body thock
  const o = ctx.createOscillator(), og = gain(0)
  o.type = 'triangle'; o.frequency.setValueAtTime(rand(180, 260), t)
  o.connect(og).connect(ui)
  og.gain.setValueAtTime(0.06, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.03)
  o.start(t); o.stop(t + 0.04)
}

function tone(freq, dur, vol, type = 'sine', when = 0, slideTo) {
  const t = ctx.currentTime + when
  const o = ctx.createOscillator(), g = gain(0)
  o.type = type; o.frequency.setValueAtTime(freq, t)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur)
  o.connect(g).connect(ui)
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + dur)
  o.start(t); o.stop(t + dur + 0.02)
}

export function blip() { if (ctx && !muted) tone(1500, 0.07, 0.05, 'sine', 0, 2100) }
export function select() { if (ctx && !muted) { tone(880, 0.09, 0.07, 'triangle'); tone(1320, 0.14, 0.07, 'triangle', 0.08) } }
export function sonar() {
  if (!ctx || muted) return
  tone(640, 0.45, 0.09, 'sine', 0, 420)
  tone(1280, 0.35, 0.04, 'triangle', 0.05, 960)
}
export function boot() {
  if (!ctx || muted) return
  ;[523, 659, 784, 1047, 1568].forEach((f, i) => tone(f, 0.16, 0.05, 'sine', i * 0.085))
}

/** NASA-style quindar tone + a short burst of radio static. */
export function radio(open = true) {
  if (!ctx || muted) return
  tone(open ? 2525 : 2475, 0.22, 0.045, 'sine')
  const t = ctx.currentTime + 0.22
  const s = noiseSrc(false), f = filter('bandpass', 1900, 0.9), g = gain(0)
  s.connect(f).connect(g).connect(ui)
  g.gain.setValueAtTime(0, t)
  for (let i = 0; i < 8; i++) g.gain.setValueAtTime(rand(0.01, 0.06), t + i * 0.035)
  g.gain.linearRampToValueAtTime(0, t + 0.32)
  s.start(t, rand(0, 3)); s.stop(t + 0.35)
}

/** Warp / thruster whoosh with a sub-bass rumble, `dur` seconds long. */
export function warp(dur = 2.4) {
  if (!ctx || muted) return
  const t = ctx.currentTime
  const s = noiseSrc(), f = filter('bandpass', 200, 2.4), g = gain(0)
  s.connect(f).connect(g).connect(helmet)
  f.frequency.setValueAtTime(180, t)
  f.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.55)
  f.frequency.exponentialRampToValueAtTime(260, t + dur)
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + dur * 0.5); g.gain.linearRampToValueAtTime(0, t + dur)
  s.start(t, rand(0, 3)); s.stop(t + dur + 0.1)

  const o = ctx.createOscillator(), lp = filter('lowpass', 160, 0.8), og = gain(0)
  o.type = 'sawtooth'; o.frequency.setValueAtTime(38, t); o.frequency.linearRampToValueAtTime(70, t + dur * 0.5); o.frequency.linearRampToValueAtTime(34, t + dur)
  o.connect(lp).connect(og).connect(master)
  og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(0.32, t + dur * 0.4); og.gain.linearRampToValueAtTime(0, t + dur)
  o.start(t); o.stop(t + dur + 0.1)
}

export function disposeAudio() {
  stopBreathing(); stopHeart()
  if (!ctx) return
  const c = ctx
  ctx = null; ambientSrc = null; muted = true
  for (const k of Object.keys(buffers)) delete buffers[k]
  for (const k of Object.keys(loading)) delete loading[k]
  c.close().catch(() => {})
}

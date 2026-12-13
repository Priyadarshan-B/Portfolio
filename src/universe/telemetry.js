/**
 * High-frequency 60fps telemetry bridge between Three.js useFrame loops and the HUD.
 * Mutated directly outside React state so camera/planet tracking causes zero re-renders.
 */
export const liveTelemetry = {
  heading: 0,
  dist: 0,
  speed: 0,
  pitch: 0,
  travel: false,
  warpAmt: 0,
  hoveredId: null,
  target2d: null,
  planets: {},
}

export function resetTelemetry() {
  liveTelemetry.heading = 0
  liveTelemetry.dist = 0
  liveTelemetry.speed = 0
  liveTelemetry.pitch = 0
  liveTelemetry.travel = false
  liveTelemetry.warpAmt = 0
  liveTelemetry.hoveredId = null
  liveTelemetry.target2d = null
  liveTelemetry.planets = {}
}

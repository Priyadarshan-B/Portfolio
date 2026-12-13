/**
 * 60fps bridge between Three.js useFrame loops and the Universe HUD.
 * Stored outside React state so camera & beacon tracking never trigger re-renders.
 */
export const liveTelemetry = {
  heading: 0,
  dist: 0,
  speed: 0,
  pitch: 0,
  travel: false,
  warpAmt: 0,
  scanPulse: 0, // 0..1 expanding wave progress
  hoveredId: null,
  target2d: null,
  beacons: {},
}

export function resetTelemetry() {
  liveTelemetry.heading = 0
  liveTelemetry.dist = 0
  liveTelemetry.speed = 0
  liveTelemetry.pitch = 0
  liveTelemetry.travel = false
  liveTelemetry.warpAmt = 0
  liveTelemetry.scanPulse = 0
  liveTelemetry.hoveredId = null
  liveTelemetry.target2d = null
  liveTelemetry.beacons = {}
}

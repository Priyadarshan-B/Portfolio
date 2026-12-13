import { projects, sectors } from '../data/projects.js'

export const sectorColor = Object.fromEntries(Object.entries(sectors).map(([k, v]) => [k, v.color]))

// Cosmic nebula moods tweened smoothly via GSAP in GLSL uniforms
export const MOODS = {
  cosmos: {
    label: 'Deep Cosmos',
    bg: '#040714',
    a: '#1e3a8a',
    b: '#0e7490',
    c: '#6d28d9',
  },
  aurora: {
    label: 'Emerald Nebula',
    bg: '#031112',
    a: '#047857',
    b: '#0284c7',
    c: '#0d9488',
  },
  supernova: {
    label: 'Solar Flare',
    bg: '#110612',
    a: '#be123c',
    b: '#d97706',
    c: '#7e22ce',
  },
}

// Arrange the 10 projects as a 3D helical deep-space constellation (NOT a solar system)
export const beacons = projects.map((p, i) => {
  const t = i / Math.max(1, projects.length - 1)
  const angle = i * 1.18 + 0.4
  const radius = 56 + t * 112
  const height = Math.sin(i * 0.95) * 34 + (i % 2 === 0 ? 10 : -10)
  const size = p.featured ? 4.6 : 3.6 + (i % 3) * 0.35

  return {
    id: p.id,
    index: i,
    project: p,
    color: sectorColor[p.sector],
    size,
    pos: [
      Math.cos(angle) * radius,
      height,
      Math.sin(angle) * radius,
    ],
    spin: 0.32 + (i % 4) * 0.1,
    bobSpeed: 0.7 + (i % 3) * 0.25,
    phase: i * 1.37,
  }
})

export const OVERVIEW = { pos: [0, 118, 295], target: [0, 0, 0] }
export const MAP_VIEW = { pos: [0, 355, 42], target: [0, 0, 0] }

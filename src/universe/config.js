import { projects, sectors } from '../data/projects'

// type: 0 earth-like, 1 gas giant, 2 lava, 3 ice, 4 desert
const look = {
  1:  { name: 'SmartBill Desktop', type: 2, size: 5.2, c: ['#2a0c08', '#ff3d00', '#ffd23f'], atmo: '#ff6a2b', ring: false, moons: 1 },
  10: { name: 'Blog Web App',      type: 3, size: 4.4, c: ['#3b2a78', '#9d8cff', '#e9e4ff'], atmo: '#b9a8ff', ring: true,  moons: 0 },
  2:  { name: 'Attendance Portal', type: 1, size: 7.4, c: ['#1d3a8a', '#4f8cff', '#bfe3ff'], atmo: '#58b4ff', ring: true,  moons: 2 },
  3:  { name: 'Inventory',         type: 0, size: 5.6, c: ['#07235e', '#1c6fd1', '#2f8f4e'], atmo: '#5cc2ff', ring: false, moons: 1 },
  4:  { name: 'E-Learning',        type: 0, size: 6.0, c: ['#042b2a', '#0e8c7a', '#8fb339'], atmo: '#4cf0c0', ring: false, moons: 0 },
  5:  { name: 'Travel Dot',        type: 4, size: 4.8, c: ['#8a4b1f', '#d9923e', '#f6d08a'], atmo: '#ffb36b', ring: false, moons: 2 },
  6:  { name: 'Legal Aid Clinic',  type: 1, size: 8.4, c: ['#8a3b12', '#e08a3c', '#ffe0a8'], atmo: '#ffb25b', ring: true,  moons: 3 },
  7:  { name: 'EDFN',              type: 4, size: 4.2, c: ['#6a2a3a', '#c76a5a', '#f2b693'], atmo: '#ff8a7a', ring: false, moons: 0 },
  8:  { name: 'Bill Track',        type: 3, size: 5.0, c: ['#0e3d5c', '#59c2e8', '#e6fbff'], atmo: '#8be8ff', ring: false, moons: 1 },
  9:  { name: 'Personal Website',  type: 2, size: 4.0, c: ['#1a0a2e', '#c026d3', '#ff9ef2'], atmo: '#e879f9', ring: true,  moons: 0 },
}

export const sectorColor = Object.fromEntries(Object.entries(sectors).map(([k, v]) => [k, v.color]))

// closest orbit first; sorted by project order for a pleasing spread of sizes
export const planets = projects.map((p, i) => {
  const l = look[p.id]
  const orbit = 50 + i * 16 + (i >= 5 ? 28 : 0) // gap at ~128-146 for the asteroid belt
  return {
    ...l, project: p, id: p.id, index: i, orbit,
    speed: 0.16 / Math.sqrt(orbit / 50),           // rad/s, Kepler-ish
    phase: (i * 2.399963) % (Math.PI * 2),          // golden-angle spread so none line up
    tilt: ((i % 5) - 2) * 0.012,
    spin: 0.1 + (i % 4) * 0.05,
    axial: 0.15 + (i % 6) * 0.07,
    color: sectorColor[p.sector],
  }
})

export const OVERVIEW = { pos: [0, 165, 360], target: [0, 0, 0] }

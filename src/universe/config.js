import { projects, sectors } from '../data/projects'

// type: 0 terra, 1 banded gas giant, 2 volcanic basalt, 3 glacial quartz, 4 ridge desert
const look = {
  1:  { name: 'SmartBill Desktop', type: 2, size: 5.2, c: ['#101014', '#636372', '#ececf4'], atmo: '#d6d6e2', ring: false, moons: 1 },
  10: { name: 'Blog Web App',      type: 3, size: 4.4, c: ['#191a22', '#707486', '#f2f2f8'], atmo: '#cfd3e2', ring: true,  moons: 0 },
  2:  { name: 'Attendance Portal', type: 1, size: 7.4, c: ['#121319', '#52576a', '#dcdfe9'], atmo: '#bcc2d4', ring: true,  moons: 2 },
  3:  { name: 'Inventory',         type: 0, size: 5.6, c: ['#0b0c11', '#3b404e', '#bcc2cf'], atmo: '#a6aebf', ring: false, moons: 1 },
  4:  { name: 'E-Learning',        type: 0, size: 6.0, c: ['#13151c', '#4c5160', '#d8dce6'], atmo: '#c2c8d6', ring: false, moons: 0 },
  5:  { name: 'Travel Dot',        type: 4, size: 4.8, c: ['#1d1c20', '#6c6974', '#e2e0e8'], atmo: '#cbc8d4', ring: false, moons: 2 },
  6:  { name: 'Legal Aid Clinic',  type: 1, size: 8.4, c: ['#15151a', '#5a5a6a', '#efeff6'], atmo: '#dadbe4', ring: true,  moons: 3 },
  7:  { name: 'EDFN',              type: 4, size: 4.2, c: ['#1b181b', '#665f67', '#ded9df'], atmo: '#c6bec7', ring: false, moons: 0 },
  8:  { name: 'Bill Track',        type: 3, size: 5.0, c: ['#0f141a', '#546472', '#e6edf4'], atmo: '#c2d3e0', ring: false, moons: 1 },
  9:  { name: 'Personal Website',  type: 2, size: 4.0, c: ['#0a0a0f', '#484858', '#f5f5fb'], atmo: '#dedee8', ring: true,  moons: 0 },
}

export const sectorColor = Object.fromEntries(Object.entries(sectors).map(([k, v]) => [k, v.color]))

// Closest orbit first; gap at ~128-146 reserved for the asteroid belt
export const planets = projects.map((p, i) => {
  const l = look[p.id]
  const orbit = 50 + i * 16 + (i >= 5 ? 28 : 0)
  return {
    ...l,
    project: p,
    id: p.id,
    index: i,
    orbit,
    speed: 0.16 / Math.sqrt(orbit / 50),
    phase: (i * 2.399963) % (Math.PI * 2),
    tilt: ((i % 5) - 2) * 0.014,
    spin: 0.1 + (i % 4) * 0.05,
    axial: 0.15 + (i % 6) * 0.07,
    color: sectorColor[p.sector],
  }
})

export const OVERVIEW = { pos: [0, 160, 355], target: [0, 0, 0] }
export const MAP_VIEW = { pos: [0, 420, 24], target: [0, 0, 0] }

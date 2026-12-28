// Critic hole 5 (2026-12-28): one charged held source in a closed box; Σ ray charge a tick, on the rays (XOR+XOR as written).
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here, READ } from '../../harness/engine.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { World } = await import(join(here, 'physics/World.ts'))
const theory = read.theory(readFileSync(process.env.THEORY ?? join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const B = process.env.B ?? '.1', Q = process.env.Q ?? '1'
const w = new World({ theory, space: { geometry: 'EVEN24', size: [12, 12, 12], ends: ['joined', 'joined', 'joined'] }, events: [], readings: READ, seed: 1, start: { lit: '.2' },
  sources: Q === 'none' ? [] : [{ name: 'q', points: { where: 'r < .6' }, bright: B, polarity: '1', charge: Q }] })
const out = []
for (let t = 0; t <= 120; t++) { if (t % 20 === 0) { let q = 0, n = 0, p = 0; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { n++; q += w.of.charge[r]; p += w.of.polarity[r] } out.push([t, n, q, p]) } for (let k = 0; k < w.rules.length; k++) w.step() }
console.log(JSON.stringify({ B, Q, out }))

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here, READ } from '../../harness/engine.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { World } = await import(join(here, 'physics/World.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
for (const L of [16, 32]) for (const seed of [1, 2, 3]) { const w = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['open', 'open', 'open'] }, events: [], readings: READ, seed, start: { lit: '.2' }, sources: [] })
  const row = []; for (let t = 0; t < 4; t++) { let n = 0, p = 0; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { n++; p += w.of.polarity[r] } row.push([n, p]); for (let k = 0; k < w.rules.length; k++) w.step() }
  console.log(L, seed, JSON.stringify(row)) }

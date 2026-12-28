import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here, READ } from '../../harness/engine.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { World } = await import(join(here, 'physics/World.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const w = new World({ theory, space: { geometry: 'EVEN24', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] }, events: [], readings: READ, seed: 1, start: { lit: '.2' }, sources: [] })
const out = []; for (let t = 0; t < 6; t++) { for (let k = 0; k < w.rules.length; k++) { w.step(); let a = 0, p = 0; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { a++; p += w.of.polarity[r] } out.push(`${t}.${k}:${a}/${p}`) } }
console.log(out.join(' '))

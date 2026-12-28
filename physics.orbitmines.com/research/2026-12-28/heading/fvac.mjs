// The settled lit share on the field and on the rays, for a theory file (THF), wrapped EVEN24 box N, T ticks.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here, READ } from '../../harness/engine.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(process.env.THF, 'utf8')), N = +(process.env.N ?? 12), T = +(process.env.T ?? 80)
const mk = () => new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['joined', 'joined', 'joined'] }, events: [], readings: READ, seed: 1, start: { lit: '.2' }, sources: [] })
const f = new Field(mk()), w = mk(), PW = w.space.P * w.space.W, out = []
for (let t = 0; t < T; t++) { for (let k = 0; k < w.rules.length; k++) { f.step(); w.step() } if (t % 10 === 9) { let n = 0; for (const x of w.of.active) n += x; out.push([t + 1, +(f.count() / PW).toFixed(5), +(n / PW).toFixed(4)]) } }
console.log(process.env.THF.split('/').pop(), JSON.stringify(out))

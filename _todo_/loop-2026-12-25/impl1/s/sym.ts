// Lone body: is the field's per-tick push nought in exact (f64) arithmetic, or only after f32 summation?
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/impl1-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [24, 24, 24], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: [{ name: 'B', points: { at: ['0,0,0'] }, bright: '.01', moves: true }] } as any)
const f: any = new Field(w); const W = w.space.W
let e64 = 0, e32 = 0, asym = 0
for (let t = 0; t < 200; t++) { f.run(1); const n = w.of.body_head[0]
  let x = 0; for (let d = 0; d < W; d++) { const r = n * W + d; x += f.of.taken[r] / 2 * w.of.offset[d * 3] }
  e64 += Math.abs(x); e32 += Math.abs(f.of.pushp[n * 3])
  for (let d = 0; d < W; d++) { const o = 23 - d; asym = Math.max(asym, Math.abs(f.of.taken[n * W + d] - f.of.taken[n * W + o])) } }
console.log(`mean |push_x| a tick: f64 sum of f32 taken ${(e64 / 200).toExponential(3)}, f32 pushp ${(e32 / 200).toExponential(3)}; max |taken_d - taken_-d| ${asym.toExponential(3)}`)

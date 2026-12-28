// rays: quiet at E by how long ago the point last made rays and in what role it made them (single, member handed back, root, hub)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 100)
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } })
const { P, W, across, opposite } = w.space; w.run(SET); const np = w.lowered.passes.length
const c: Record<string, [number, number]> = {}; const add = (k: string, x: number) => { const v = c[k] ??= [0, 0]; v[0] += x; v[1]++ }
const madeAt = new Int32Array(P).fill(-99), how = new Array(P).fill('')
for (let t = 0; t < T; t++) {
  const into0 = Int32Array.from(w.of.into)
  w.step(); const A = w.of.active, intoE = Int32Array.from(w.of.into)
  const sz = new Int32Array(P); for (let n = 0; n < P; n++) sz[intoE[n] < 0 ? n : intoE[n]]++
  for (let n = 0; n < P; n++) { let k = 0; for (let d = 0; d < W; d++) k += A[n * W + d]; const q = k === 0 && !w.of.block[n] ? 1 : 0; const ago = t - madeAt[n]
    if (ago <= 3) { add(`quiet | made ${ago} ago as ${how[n]}`, q); add(`no arrival | made ${ago} ago as ${how[n]}`, k === 0 ? 1 : 0) } }
  const made0 = Float64Array.from(w.of.made as any), hk = new Int32Array(P); for (let n = 0; n < P; n++) { let k = 0; for (let d = 0; d < W; d++) k += A[n * W + d]; hk[intoE[n] < 0 ? n : intoE[n]] += k }
  for (let i = 1; i < np; i++) w.step()
  for (let n = 0; n < P; n++) { const ago = t - madeAt[n]; if (ago <= 4) add(`MAKES | made ${ago} ago as ${how[n]}`, w.of.made[n] > made0[n] ? 1 : 0); else add('MAKES | made 5+ ago', w.of.made[n] > made0[n] ? 1 : 0) }
  for (let n = 0; n < P; n++) if (w.of.made[n] > made0[n]) { madeAt[n] = t + 1; how[n] = intoE[n] >= 0 ? 'member' : sz[n] > 1 ? (hk[n] === 0 ? 'hub' : 'root') : 'single' }
}
for (const k of Object.keys(c).sort()) console.log(k.padEnd(40), (c[k][0] / c[k][1]).toFixed(4), 'n', c[k][1])

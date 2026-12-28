// rays: a point quiet at t (it makes rays), how many of its ways were 10 at t's start (its own out lit, the one coming in dark: its ray
// crosses), and whether it is blocked at t+1 by that count; and by the out-count at t's start
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 100)
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } })
const { P, W, across } = w.space; w.run(SET); const np = w.lowered.passes.length
const H: Record<string, [number, number]> = {}; const add = (k: string, x: number) => { const v = H[k] ??= [0, 0]; v[0] += x; v[1]++ }
let prevQ = new Uint8Array(P), prevJ = new Int32Array(P), prevN = new Int32Array(P)
for (let t = 0; t < T; t++) {
  const A0 = Uint8Array.from(w.of.active as any); w.step(); const A1 = Uint8Array.from(w.of.active as any)
  const q = new Uint8Array(P), J = new Int32Array(P), N = new Int32Array(P)
  for (let n = 0; n < P; n++) { let k = 0; for (let d = 0; d < W; d++) { const r = n * W + d, x = across[r]; k += A1[r]; if (x < 0) continue; N[n] += A0[r]; if (A0[r] && !A0[x]) J[n]++ }
    q[n] = k === 0 && !w.of.block[n] ? 1 : 0
    if (prevQ[n]) { add(`10 ways at the quiet tick = ${String(Math.min(prevJ[n], 9)).padStart(2)}: not blocked next`, w.of.block[n] ? 0 : 1); add(`out-count at the quiet tick = ${String(Math.min(prevN[n], 9)).padStart(2)}: not blocked next`, w.of.block[n] ? 0 : 1); add('all: not blocked next', w.of.block[n] ? 0 : 1) } }
  for (let n = 0; n < P; n++) if (q[n]) add('mean 10 ways when quiet', J[n])
  prevQ = q; prevJ = J; prevN = N
  for (let i = 1; i < np; i++) w.step()
}
for (const k of Object.keys(H).sort()) console.log(k.padEnd(48), (H[k][0] / H[k][1]).toFixed(4), 'n', H[k][1])

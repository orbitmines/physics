// rays: the held profile round a fixed body, by shell (torus distance to the body's point): held = 1 - single (a point in a fold),
// members, rho of its ways, quiet; against the same box with no body (BRIGHT=0)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const L = +(process.env.L ?? 12), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 200), BR = process.env.BRIGHT ?? '.1', seed = +(process.env.SEED ?? 1)
const sources = +BR > 0 ? [{ name: 'A', points: { at: ['0,0,0'] }, bright: BR }] : []
const w: any = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources, events: [], readings: AS_WRITTEN, seed, start: { lit: '.2' } } as any)
const { P, W, across, at } = w.space; w.run(SET); const np = w.lowered.passes.length
const o = w.space.index('0,0,0'), span = [0, 1, 2].map(i => { let lo = Infinity, hi = -Infinity; for (let n = 0; n < P; n++) { lo = Math.min(lo, at[n * 3 + i]); hi = Math.max(hi, at[n * 3 + i]) } return hi - lo + 1 })
const sh = new Int32Array(P); for (let n = 0; n < P; n++) { let s = 0; for (let i = 0; i < 3; i++) { let d = Math.abs(at[n * 3 + i] - at[o * 3 + i]); d = Math.min(d, span[i] - d); s += d * d } sh[n] = Math.round(Math.sqrt(s)) }
const R = Math.max(...sh) + 1, S = Array.from({ length: R }, () => [0, 0, 0, 0, 0])
for (let t = 0; t < T; t++) {
  const into = w.of.into, sz = new Int32Array(P); for (let n = 0; n < P; n++) if (into[n] >= 0) sz[into[n]]++
  for (let n = 0; n < P; n++) { const s = S[sh[n]], single = into[n] < 0 && sz[n] === 0 ? 1 : 0; let lit = 0; for (let d = 0; d < W; d++) lit += w.of.active[n * W + d]
    s[0]++; s[1] += 1 - single; s[2] += into[n] >= 0 ? 1 : 0; s[3] += lit / W }
  w.step(); const A = w.of.active; for (let n = 0; n < P; n++) { let k = 0; for (let d = 0; d < W; d++) k += A[n * W + d]; S[sh[n]][4] += k === 0 && !w.of.block[n] ? 1 : 0 }
  for (let i = 1; i < np; i++) w.step()
}
console.log('bright', BR, 'L', L, 'T', T, 'seed', seed); console.log('r   points  held    member  rho     quiet')
for (let r = 0; r < R; r++) { const s = S[r]; if (!s[0]) continue; console.log(String(r).padEnd(3), String(s[0] / T).padStart(6), (s[1] / s[0]).toFixed(4), (s[2] / s[0]).toFixed(4), (s[3] / s[0]).toFixed(4), (s[4] / s[0]).toFixed(5)) }

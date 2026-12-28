// rays: where neighbours' quiet goes together. P(both quiet) over the product for neighbours, given both made nothing in MAXA ticks;
// and, by distance on the torus, the pair function of a point's lit out-count (its rays) and of its quiet
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 100), MAXA = +(process.env.MAXA ?? 8)
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: +(process.env.SEED ?? 1), start: { lit: '.2' } })
const { P, W, across, at } = w.space; w.run(SET); const np = w.lowered.passes.length
const madeAt = new Int32Array(P).fill(-999)
// distance classes: squared torus distance in lattice units of at[] (rounded)
const box = [0, 1, 2].map(i => { let lo = Infinity, hi = -Infinity; for (let n = 0; n < P; n++) { lo = Math.min(lo, at[n * 3 + i]); hi = Math.max(hi, at[n * 3 + i]) } return hi - lo })
const step = (() => { let s = Infinity; for (let n = 1; n < P; n++) { const d = Math.abs(at[n * 3] - at[0]); if (d > 1e-9) s = Math.min(s, d) } return s })()
const span = box.map(b => b + step)
const dist2 = (n: number, m: number) => { let s = 0; for (let i = 0; i < 3; i++) { let d = Math.abs(at[n * 3 + i] - at[m * 3 + i]); d = Math.min(d, span[i] - d); s += (d / step) ** 2 } return Math.round(s) }
const pairs: [number, number, number][] = []; const RMAX2 = +(process.env.RMAX2 ?? 30)
for (let n = 0; n < P; n += 7) for (let m = 0; m < P; m++) if (m !== n) { const d2 = dist2(n, m); if (d2 <= RMAX2) pairs.push([n, m, d2]) }
const S: Record<number, number[]> = {}; let sN = 0, sNN = 0, sQ = 0, cnt = 0, rr = [0, 0, 0, 0]
for (let t = 0; t < T; t++) {
  const A0 = Uint8Array.from(w.of.active as any); w.step(); const A1 = Uint8Array.from(w.of.active as any)
  const N = new Float64Array(P), q = new Uint8Array(P), rest = new Uint8Array(P)
  for (let n = 0; n < P; n++) { let k = 0; for (let d = 0; d < W; d++) { k += A1[n * W + d]; N[n] += A0[n * W + d] } q[n] = k === 0 && !w.of.block[n] ? 1 : 0; rest[n] = t - madeAt[n] >= MAXA ? 1 : 0; sN += N[n]; sNN += N[n] ** 2; sQ += q[n]; cnt++ }
  for (const [n, m, d2] of pairs) { const v = S[d2] ??= [0, 0, 0]; v[0]++; v[1] += N[n] * N[m]; v[2] += q[n] * q[m] }
  for (let r = 0; r < P * W; r++) { const x = across[r]; if (x < 0) continue; const n = Math.floor(r / W), m = Math.floor(x / W); if (rest[n] && rest[m]) { rr[0]++; rr[1] += q[n]; rr[2] += q[m]; rr[3] += q[n] & q[m] } }
  const made0 = Float64Array.from(w.of.made as any); for (let i = 1; i < np; i++) w.step()
  for (let n = 0; n < P; n++) if (w.of.made[n] > made0[n]) madeAt[n] = t + 1
}
const mN = sN / cnt, vN = sNN / cnt - mN ** 2, mQ = sQ / cnt
console.log('step', step, 'out-count mean', mN.toFixed(4), 'var', vN.toFixed(4), 'binomial var', (mN * (1 - mN / W)).toFixed(4))
console.log('neighbours both rest: P(both quiet)/product', (rr[3] / rr[0] / ((rr[1] / rr[0]) * (rr[2] / rr[0]))).toFixed(4))
console.log('d^2   pairs/pt   C_N(r)/var    quiet g(r)')
for (const k of Object.keys(S).map(Number).sort((a, b) => a - b)) { const v = S[k]; console.log(String(k).padEnd(5), (v[0] / T / Math.ceil(P / 7)).toFixed(1).padStart(8), ((v[1] / v[0] - mN ** 2) / vN).toFixed(5).padStart(12), ((v[2] / v[0]) / mQ ** 2).toFixed(4).padStart(10)) }

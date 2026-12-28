// rays: is a point's overdispersion its creation age? Per point, by ticks since it last made rays (as vs7): its lit out-ways at the
// tick's start, its arrivals after E, its block cells (the ways a step on), each against the product of its own bucket's marginals
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 100), MAXA = 8
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } })
const { P, W, across, opposite } = w.space; w.run(SET); const np = w.lowered.passes.length
const madeAt = new Int32Array(P).fill(-999)
type B = { pts: number, o: number, oo: number, a: number, aa: number, a0: number, b: number, bb: number, b0: number, q: number, mk: number, hist: number[] }
const bk: B[] = Array.from({ length: MAXA + 1 }, () => ({ pts: 0, o: 0, oo: 0, a: 0, aa: 0, a0: 0, b: 0, bb: 0, b0: 0, q: 0, mk: 0, hist: new Array(W + 1).fill(0) }))
for (let t = 0; t < T; t++) {
  const A0 = Uint8Array.from(w.of.active as any)
  w.step(); const A1 = Uint8Array.from(w.of.active as any)
  const q = new Uint8Array(P), age = new Int32Array(P)
  for (let n = 0; n < P; n++) { const g = Math.min(MAXA, t - madeAt[n]); age[n] = g; const B = bk[g]; B.pts++
    let o = 0, a = 0, b = 0, live = 0; for (let d = 0; d < W; d++) { const r = n * W + d, x = across[r]; if (x < 0) continue; live++; o += A0[r]; a += A1[r]; b += A0[opposite[x]] }
    B.o += o; B.oo += o * (o - 1); B.a += a; B.aa += a * (a - 1); B.a0 += a === 0 ? 1 : 0; B.b += b; B.bb += b * (b - 1); B.b0 += b === 0 ? 1 : 0; B.hist[o]++
    q[n] = a === 0 && !w.of.block[n] ? 1 : 0; B.q += q[n] }
  const made0 = Float64Array.from(w.of.made as any)
  for (let i = 1; i < np; i++) w.step()
  for (let n = 0; n < P; n++) if (w.of.made[n] > made0[n]) { bk[age[n]].mk++; madeAt[n] = t + 1 }
}
console.log('age  share   rho_out pair_out  rho_arr pair_arr P(no arr) prod   rho_blk pair_blk P(no blk) prod   quiet  makes')
for (let g = 0; g <= MAXA; g++) { const B = bk[g]; if (!B.pts) continue; const p = B.pts, ro = B.o / p / W, ra = B.a / p / W, rb = B.b / p / W
  const pr = (s: number, r: number) => r > 0 ? (s / p / (W * (W - 1))) / r ** 2 : 0
  console.log(String(g).padEnd(4), (p / P / T).toFixed(4), ro.toFixed(4), pr(B.oo, ro).toFixed(3).padStart(8), ra.toFixed(4).padStart(8), pr(B.aa, ra).toFixed(3).padStart(8), (B.a0 / p).toFixed(4).padStart(9), ((1 - ra) ** W).toFixed(4), rb.toFixed(4).padStart(8), pr(B.bb, rb).toFixed(3).padStart(8), (B.b0 / p).toFixed(4).padStart(9), ((1 - rb) ** W).toFixed(4), (B.q / p).toFixed(4), (B.mk / p).toFixed(4)) }
console.log('out-ways lit at start, rest bucket (age', MAXA + '+):', bk[MAXA].hist.map(x => (x / bk[MAXA].pts).toFixed(4)).slice(0, 10).join(' '))

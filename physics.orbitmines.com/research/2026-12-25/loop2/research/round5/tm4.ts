// T-M4: the dressed momentum (body p + its cloud's net heading within R_d of its centroid) through the steps. Built on N1's aggf.ts.
// N1: aggregates on the 64-bit field, reading A (or c0), hold off. PROBE: real momentum (K-trick), speed step SPEED (env, Kernel.ts).
// MODE coast: set moving at BETA, dp/m a tick averaged over ticks T0..T. MODE kick: from rest with a small set speed V, the momentum
// history through the first whole steps (dv per step).
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wtA/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts'), { MASS } = await import(W0 + '/physics/Kernel.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const L = +(process.env.L ?? 24), T = +(process.env.T ?? 300), T0 = +(process.env.T0 ?? 20), b = +(process.env.B ?? .004), N = +(process.env.N ?? 1), mode = process.env.MODE ?? 'coast'
const readings = { ...(process.env.READ === 'A' ? { ...AS_WRITTEN, carried: 'is pushed by what it sends' } : AS_WRITTEN), keeps: 'nothing' }
const R2: Record<number, number> = { 1: 0.5, 7: 1.5, 19: 2.5, 81: 7.5 }
const m0 = N * 24 * b, K = Math.min(100000, Math.floor(18000 / m0))
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['closed', 'closed', 'closed'] }, events: [], readings, seed: 1, start: { lit: '.197869' },
  sources: [{ name: 'B', points: { where: `x*x+y*y+z*z < ${R2[N]}` }, moves: true, bright: String(b), mass: m0 * K, momentum: [0, 0, 0] }] } as any)
const f: any = new Field(w, true), sp = w.space, size = w.of.body_size[0], m = w.of.weighs[0] / MASS / K * K
const mm = m0 // sends a tick (the mass the step reads is m0*K rays held against K*p)
f.run(+(process.env.SETTLE ?? 40))
const beta = mode === 'coast' ? +(process.env.BETA ?? .1) : +(process.env.V ?? .004)
const p = [mm * beta / Math.sqrt(1 - beta * beta), 0, 0], tr: number[][] = []
const head = () => sp.at[w.of.body_head[0] * 3]
let x0 = head(), sum = 0, cnt = 0
const W = sp.W, P = sp.P, un = Array.from({ length: W }, (_, d) => { const o = [0, 1, 2].map(j => sp.offset[d * 3 + j]), l = Math.hypot(...o) || 1; return o[0] / l })
const centroid = () => { let x = 0, y = 0, z = 0, c = 0; for (let n = w.of.body_head[0]; n >= 0; n = w.of.body_next[n]) { x += sp.at[n * 3]; y += sp.at[n * 3 + 1]; z += sp.at[n * 3 + 2]; c++ } return [x / c, y / c, z / c] }
const lit = (r: number) => { let v = 0; for (const x of f.species) v += f.of[x.name][r]; return v }
const cloud = () => { const c = centroid(), out = [0, 0, 0]; for (let n = 0; n < P; n++) { const dx = sp.at[n * 3] - c[0], dy = sp.at[n * 3 + 1] - c[1], dz = sp.at[n * 3 + 2] - c[2], rr = Math.hypot(dx, dy, dz); if (rr > 6.01) continue
  let h = 0; for (let d = 0; d < W; d++) h += lit(n * W + d) * un[d]; [2, 4, 6].forEach((R, i) => { if (rr <= R + .01) out[i] += h }) } return out }
const base = cloud()
for (let t = 0; t <= T; t++) {
  for (let i = 0; i < 3; i++) w.of.momentum[i] = Math.round(K * p[i])
  const mb = [0, 1, 2].map(i => w.of.momentum[i]), pb = [0, 1, 2].map(i => f.of.push[i] + (f.of.pushl ? f.of.pushl[i] : 0))
  f.run(1)
  const d = [0, 1, 2].map(i => (f.of.push[i] + (f.of.pushl ? f.of.pushl[i] : 0) - pb[i]) + (w.of.momentum[i] - mb[i]) / K)
  for (let i = 0; i < 3; i++) p[i] += d[i]
  if (t >= T0) { sum += d[0]; cnt++ }
  const cl = cloud(); tr.push([t, head() - x0, p[0], d[0], ...cl.map((v, i) => v - base[i])])
}
const out = { N, size, b, m: mm, K, L, mode, beta, read: process.env.READ ?? 'c0', dp_over_m: sum / cnt / mm, tr }
writeFileSync(`tm4_${mode}_${out.read}_N${N}_L${L}_b${beta}.json`, JSON.stringify(out))
console.log(JSON.stringify({ ...out, tr: undefined }))

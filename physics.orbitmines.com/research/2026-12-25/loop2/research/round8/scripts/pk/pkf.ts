// B3(b) on the field (the rays' ensemble mean, so packet − twin is exact): settled vacuum (G, EVEN24, periodic N×M×M); at t 60 the
// +x way's share is raised by p·exp(−r²/2σ₀²)·(1 − f) around (−N/2 + 4, 0, 0). Read the excess x-heading (packet − twin) per point:
// its total, centroid and second moments (x along, y/z across), TT ticks.
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0!, { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 40), M = +(process.env.M ?? 24), TT = +(process.env.TT ?? 30), S0 = +(process.env.SIG ?? 2), PR = +(process.env.P ?? .9)
const mk = () => { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, M, M], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: [] } as any); return new Field(w) as any }
const A = mk(), B = mk(); A.run(60); B.run(60)
const s = A.world.space, W = s.W, P = s.P, X = (n: number, i: number) => s.at[n * 3 + i], K = A.species.length
let dx = -1; for (let d = 0; d < W; d++) if (s.offset[d * 3] > 0 && s.offset[d * 3 + 1] === 0 && s.offset[d * 3 + 2] === 0) { dx = d; break }
const cx = -N / 2 + 4; let put = 0
for (let n = 0; n < P; n++) { const r2 = (X(n, 0) - cx) ** 2 + X(n, 1) ** 2 + X(n, 2) ** 2, p = PR * Math.exp(-r2 / (2 * S0 * S0)), r = n * W + dx
  let f = 0; for (let i = 0; i < K; i++) f += A.of[`f${i}`][r]; if (f <= 0 || f >= 1) continue; const add = p * (1 - f); for (let i = 0; i < K; i++) A.of[`f${i}`][r] *= (f + add) / f; put += add }
const rows: number[][] = []
for (let t = 0; t <= TT; t++) {
  let m0 = 0, mx = 0, my = 0, mz = 0, xx = 0, yy = 0, zz = 0, a0 = 0
  for (let n = 0; n < P; n++) { let e = 0; for (let d = 0; d < W; d++) { const r = n * W + d; let q = 0; for (let i = 0; i < K; i++) q += A.of[`f${i}`][r] - B.of[`f${i}`][r]; e += q * s.offset[d * 3] }
    if (!e) continue; let x = X(n, 0) - cx; if (x < -N / 4) x += N; m0 += e; a0 += Math.abs(e); mx += e * x; my += e * X(n, 1); mz += e * X(n, 2); xx += e * x * x; yy += e * X(n, 1) ** 2; zz += e * X(n, 2) ** 2 }
  rows.push([t, m0, a0, mx / m0, my / m0, mz / m0, xx / m0 - (mx / m0) ** 2, yy / m0 - (my / m0) ** 2, zz / m0 - (mz / m0) ** 2])
  A.run(1); B.run(1) }
writeFileSync(process.env.OUT ?? 'pkf.json', JSON.stringify({ N, M, S0, PR, put, rows }))

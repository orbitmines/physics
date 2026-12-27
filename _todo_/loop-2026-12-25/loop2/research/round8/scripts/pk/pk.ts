// B3(b): how a packet spreads against its starting width. Settled vacuum (G, rays, EVEN24, periodic N×M×M); at t 60 the dark +x ways
// are lit on coins with p·exp(−r²/2σ₀²) around the centre (packet), against a twin with the same seed and no packet. Read the excess
// x-heading per point (packet − twin) and its total, centroid and second moments (x along, y/z across) for TT ticks.
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0!, { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 48), M = +(process.env.M ?? 32), TT = +(process.env.TT ?? 40), S0 = +(process.env.SIG ?? 2), PR = +(process.env.P ?? .9), seed = +(process.env.SEED ?? 1)
const mk = () => new World({ theory, space: { geometry: 'EVEN24', size: [N, M, M], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' }, sources: [] } as any)
const a: any = mk(), b: any = mk(); a.run(60); b.run(60)
const s = a.space, W = s.W, P = s.P, X = (n: number, i: number) => s.at[n * 3 + i]
let dx = -1; for (let d = 0; d < W; d++) if (s.offset[d * 3] > 0 && s.offset[d * 3 + 1] === 0 && s.offset[d * 3 + 2] === 0) { dx = d; break }
const cx = -N / 4; let put = 0
for (let n = 0; n < P; n++) { const r2 = (X(n, 0) - cx) ** 2 + X(n, 1) ** 2 + X(n, 2) ** 2, p = PR * Math.exp(-r2 / (2 * S0 * S0)), r = n * W + dx
  const h = (Math.imul(r + 1, 0x9e3779b1) ^ Math.imul(seed, 0x85ebca6b)) >>> 0; if (a.of.active[r] === 0 && s.across[r] >= 0 && h / 4294967296 < p) { a.of.active[r] = 1; put++ } }
const rows: number[][] = []
for (let t = 0; t <= TT; t++) {
  let m0 = 0, mx = 0, my = 0, mz = 0, xx = 0, yy = 0, zz = 0
  for (let n = 0; n < P; n++) { let e = 0; for (let d = 0; d < W; d++) { const r = n * W + d; const q = a.of.active[r] - b.of.active[r]; if (q) e += q * s.offset[d * 3] }
    if (!e) continue; let x = X(n, 0) - cx - t * .0; m0 += e; mx += e * x; my += e * X(n, 1); mz += e * X(n, 2); xx += e * x * x; yy += e * X(n, 1) ** 2; zz += e * X(n, 2) ** 2 }
  rows.push([t, m0, mx / m0, my / m0, mz / m0, xx / m0 - (mx / m0) ** 2, yy / m0 - (my / m0) ** 2, zz / m0 - (mz / m0) ** 2])
  a.run(1); b.run(1) }
writeFileSync(process.env.OUT ?? 'pk.json', JSON.stringify({ N, M, S0, PR, seed, put, rows }))

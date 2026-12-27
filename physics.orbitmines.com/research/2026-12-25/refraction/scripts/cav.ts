// B3(a): a ring cavity (periodic box of side N; the engine has no reflecting end - open ends absorb), G on the rays, settled vacuum.
// Lit count, longitudinal x-heading and transverse y-heading per x-plane, projected on k_m = 2πm/N, m = 1..N/2, over T ticks.
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed', { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 12), T = +(process.env.T ?? 512), MS = Math.floor(N / 2), NT = +(process.env.NT ?? N)
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, NT, NT], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: +(process.env.SEED ?? 1), start: { lit: '.197869' }, sources: [] } as any)
const s = w.space, W = s.W, P = s.P, xs = new Int32Array(P); let x0 = 1e9; for (let n = 0; n < P; n++) x0 = Math.min(x0, Math.round(s.at[n * 3])); for (let n = 0; n < P; n++) xs[n] = Math.round(s.at[n * 3]) - x0
w.run(60)
const re = Array.from({ length: 3 * MS }, () => new Float64Array(T)), im = Array.from({ length: 3 * MS }, () => new Float64Array(T))
for (let t = 0; t < T; t++) { const rho = new Float64Array(N), jx = new Float64Array(N), jy = new Float64Array(N)
  for (let n = 0; n < P; n++) for (let d = 0; d < W; d++) { const r = n * W + d; if (!w.of.active[r]) continue; rho[xs[n]]++; jx[xs[n]] += s.offset[d * 3]; jy[xs[n]] += s.offset[d * 3 + 1] }
  for (let m = 1; m <= MS; m++) for (let x = 0; x < N; x++) { const a = 2 * Math.PI * m * x / N, c = Math.cos(a), sn = Math.sin(a)
    re[m - 1][t] += rho[x] * c; im[m - 1][t] += rho[x] * sn; re[MS + m - 1][t] += jx[x] * c; im[MS + m - 1][t] += jx[x] * sn; re[2 * MS + m - 1][t] += jy[x] * c; im[2 * MS + m - 1][t] += jy[x] * sn }
  w.run(1) }
writeFileSync(process.env.OUT ?? 'cav.json', JSON.stringify({ N, NT, T, MS, re: re.map(a => [...a]), im: im.map(a => [...a]) }))

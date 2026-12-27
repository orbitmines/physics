// Does the rays' vacuum form a pattern under a reading? G, rays, EVEN24 box N closed, TT ticks: the spread of the lit share over x-planes
// and over points, against what independent ways would give (binomial)
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed', { read } = await import(E + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(E + '/physics/World.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/G.ray`, 'utf8')), N = +(process.env.N ?? 24), TT = +(process.env.TT ?? 300)
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 3, start: { lit: '.197869' }, sources: [] } as any)
const s = w.space, W = s.W, P = s.P, act = w.of.active, out: string[] = []
for (let t = 0; t < TT; t += 50) { w.run(50)
  const pl = new Float64Array(N), cnt = new Float64Array(N), pt: number[] = []; let x0 = 1e9; for (let n = 0; n < P; n++) x0 = Math.min(x0, Math.round(s.at[n * 3]))
  for (let n = 0; n < P; n++) { let a = 0; for (let d = 0; d < W; d++) a += act[n * W + d] > 0 ? 1 : 0; pt.push(a / W); const x = Math.round(s.at[n * 3]) - x0; pl[x] += a; cnt[x] += W }
  const rho = pt.reduce((a, b) => a + b) / P, sp = Math.sqrt(pt.reduce((a, b) => a + (b - rho) ** 2, 0) / P), plr = [...pl].map((v, i) => v / cnt[i]), spl = Math.sqrt(plr.reduce((a, b) => a + (b - rho) ** 2, 0) / N)
  out.push(`t${t + 50}: ρ ${rho.toFixed(4)} point sd ${sp.toFixed(4)} (indep ${Math.sqrt(rho * (1 - rho) / W).toFixed(4)}) plane sd ${spl.toFixed(5)} (indep ${Math.sqrt(rho * (1 - rho) / cnt[0]).toFixed(5)})`) }
console.log(process.env.TREAD ?? 'R0', out.join(' | '))

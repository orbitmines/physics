// The bump test on the rays: G, EVEN24 box N wrapped, settled 60 ticks; a twin with every dark way of a 3x3x3 block lit; the lit-count
// excess (twin - plain) in the block, in the shell round it out to 6, and in the whole box, every 5 ticks, averaged over seeds
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed', { read } = await import(E + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(E + '/physics/World.ts')
const theory = read.theory(readFileSync(E + '/physics/theories/G.ray', 'utf8')), N = +(process.env.N ?? 20), T = +(process.env.T ?? 100), SEEDS = +(process.env.SEEDS ?? 8)
const acc: number[][] = []
for (let seed = 1; seed <= SEEDS; seed++) {
  const mk = (): any => new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' }, sources: [] } as any)
  const A = mk(); A.run(60); const B = mk(); B.load(A.save()); const s = A.space, W = s.W, P = s.P
  const zone = new Int8Array(P); for (let n = 0; n < P; n++) { const x = s.at[n * 3], y = s.at[n * 3 + 1], z = s.at[n * 3 + 2], m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)); zone[n] = m <= 1 ? 1 : m <= 6 ? 2 : 3; if (m <= 1) for (let d = 0; d < W; d++) B.of.active[n * W + d] = 1 }
  for (let t = 0, k = 0; t <= T; t += 5, k++) { const ex = [0, 0, 0, 0]; for (let n = 0; n < P; n++) { let a = 0; for (let d = 0; d < W; d++) a += (B.of.active[n * W + d] > 0 ? 1 : 0) - (A.of.active[n * W + d] > 0 ? 1 : 0); ex[zone[n]] += a; ex[0] += a }
    (acc[k] ??= [0, 0, 0, 0]); for (let i = 0; i < 4; i++) acc[k][i] += ex[i] / SEEDS; A.run(5); B.run(5) } }
console.log(process.env.TREAD ?? 'R0', acc.map((e, k) => `t${k * 5}: block ${e[1].toFixed(1)} shell ${e[2].toFixed(1)} all ${e[0].toFixed(1)}`).join(' | '))

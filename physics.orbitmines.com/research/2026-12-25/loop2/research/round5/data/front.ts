// N4(b): the rays' damage front (twin, same seed and coins): the furthest point along +x (and anywhere) whose rays differ, per tick.
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt6/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 40), res: number[][] = []
for (let seed = 1; seed <= +(process.env.SEEDS ?? 4); seed++) {
  const mk = () => new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' }, sources: [] } as any)
  const a: any = mk(), b: any = mk(), sp = a.space, W = sp.W, P = sp.P; a.run(30); b.run(30)
  let o = -1; for (let n = 0; n < P; n++) if (!sp.at[n * 3] && !sp.at[n * 3 + 1] && !sp.at[n * 3 + 2]) o = n
  for (let d = 0; d < W; d++) b.of.active[o * W + d] = 1 - b.of.active[o * W + d]
  const row: number[] = []
  for (let t = 1; t <= 10; t++) { a.run(1); b.run(1); let far = 0
    for (let n = 0; n < P; n++) { let diff = false; for (let d = 0; d < W && !diff; d++) if (a.of.active[n * W + d] !== b.of.active[n * W + d]) diff = true
      if (diff) far = Math.max(far, Math.max(Math.abs(sp.at[n * 3]), Math.abs(sp.at[n * 3 + 1]), Math.abs(sp.at[n * 3 + 2]))) }
    row.push(far) }
  res.push(row) }
console.log((process.env.WAS2 ? 'was2' : 'was'), 'rays damage front (max |coordinate|) at t 1..10, 4 seeds:', res.map(r => r.join(',')).join(' | '))

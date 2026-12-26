// R5(b) on the rays: a free dim body, no hand mass, at rest in the settled vacuum. Does it stay at rest?
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { MASS } = await import(W0 + '/physics/Kernel.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = 16, T = 300
for (const b of [.001, .004, .016]) for (let seed = 1; seed <= 8; seed++) {
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' },
    sources: [{ name: 'B', points: { at: ['0,0,0'] }, moves: true, bright: String(b) }] } as any)
  const sp = w.space, where = () => { const n = w.of.body_head[0]; return [0, 1, 2].map(i => sp.at[n * 3 + i]) }
  const x0 = where(); let steps = 0, last = x0.join(), kicks = 0, pm = [0, 0, 0], maxp = 0, sumabs = 0
  for (let t = 0; t < T; t++) { const p0 = [0, 1, 2].map(i => w.of.momentum[i]); w.run(1); const p1 = [0, 1, 2].map(i => w.of.momentum[i]); if (p1.some((v, i) => v !== p0[i])) kicks++
    const x = where().join(); if (x !== last) { steps++; last = x } maxp = Math.max(maxp, Math.hypot(...p1)); sumabs += Math.hypot(...p1) }
  const m = w.of.weighs[0] / MASS
  console.log(JSON.stringify({ b, seed, m, kicks_per_tick: kicks / T, steps_per_tick: steps / T, mean_abs_p: sumabs / T, maxp, beta_of_p1: 1 / Math.sqrt(1 + m * m) }))
}

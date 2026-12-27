// C1(d): Newton I for aggregates on the rays, reading A (or c0). Bodies of N points at b, set moving along x at beta.
// PROBE: momentum kept as a real (held at K times with the mass at K times) and the step's speed resolution SPEED; both lowering constants.
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wtA/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { MASS } = await import(W0 + '/physics/Kernel.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const L = +(process.env.L ?? 16), T = +(process.env.T ?? 300), b = +(process.env.B ?? .004), beta = +(process.env.BETA ?? .1), seeds = +(process.env.SEEDS ?? 8)
const readings = { ...(process.env.READ === 'A' ? { ...AS_WRITTEN, carried: 'is pushed by what it sends' } : AS_WRITTEN), keeps: 'nothing' } // hold off: the brief's Newton I test, and the hold would read the probe's writes as kicks
const R2: Record<number, number> = { 1: 0.5, 7: 1.5, 19: 2.5, 81: +(process.env.R81 ?? 7.5) }
const out: any[] = []
for (const N of (process.env.NS ?? '1,7,19,81').split(',').map(Number)) for (let seed = 1; seed <= seeds; seed++) {
  const m0 = N * 24 * b, K = Math.min(100000, Math.floor(18000 / m0))
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['closed', 'closed', 'closed'] }, events: [], readings, seed, start: { lit: '.197869' },
    sources: [{ name: 'B', points: { where: `x*x+y*y+z*z < ${R2[N]}` }, moves: true, bright: String(b), mass: m0 * K, momentum: [0, 0, 0] }] } as any)
  const size = w.of.body_size[0], m = w.of.weighs[0] / MASS
  const p = [m * beta / Math.sqrt(1 - beta * beta), 0, 0], tr: number[][] = []
  for (let t = 0; t <= T; t++) {
    if (t % 5 === 0) tr.push([t, ...p])
    for (let i = 0; i < 3; i++) { w.of.momentum[i] = Math.round(K * p[i]); if (w.of.was_p) w.of.was_p[i] = w.of.momentum[i] }
    const mb = [0, 1, 2].map(i => w.of.momentum[i]), fb = [0, 1, 2].map(i => w.of.fold_p[i])
    w.run(1)
    for (let i = 0; i < 3; i++) p[i] += (w.of.momentum[i] - mb[i]) + (w.of.fold_p[i] - fb[i]) / 4096
  }
  out.push({ N, size, m, K, seed, tr }); console.error(N, size, m.toFixed(3), seed, p.map(v => v.toFixed(4)).join(' '))
  writeFileSync(`agg_${process.env.READ ?? 'c0'}${process.env.TAG ?? ''}.json`, JSON.stringify(out))
}

// R5(b): a free body in the settled vacuum, field: dp/dt along its motion. Hand mass M (probe only, so slow motion can be set), or none.
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wtA/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts'), { MASS } = await import(W0 + '/physics/Kernel.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 16), T = +(process.env.T ?? 300), M = +(process.env.M ?? 4000)
for (const h of ['off']) for (const b of [.001, .004, .016]) for (const beta of [0, .02, .1, .3]) {
  const p = Math.round(M * beta / Math.sqrt(1 - beta * beta))
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: process.env.READ === 'A' ? { ...AS_WRITTEN, carried: 'is pushed by what it sends' } : AS_WRITTEN, seed: 1, start: { lit: '.197869' },
    sources: [{ name: 'B', points: { at: ['0,0,0'] }, moves: true, bright: String(b), mass: M, momentum: [p, 0, 0] }] } as any)
  const f: any = new Field(w, h === 'off'), P = () => [0, 1, 2].map(i => w.of.momentum[i] + f.of.push[i] + (f.of.pushl ? f.of.pushl[i] : 0))
  f.run(20); const a = P(); f.run(T); const z = P()
  const dp = (z[0] - a[0]) / T
  console.log(JSON.stringify({ read: process.env.READ ?? 'c0', hold: h, b, beta, p, dp, dp_over_b: dp / b, dpy: (z[1] - a[1]) / T }))
}

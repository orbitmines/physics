// R6(a): a vacuum drifting along x (heading laid uniformly), field. Pull between two held bodies (along x and along y), and rho, against at rest.
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = 24, R = 8, b = process.env.B ?? '.04', T0 = 30, T = 80
function run(a: number, axis: 'x' | 'y', bA: string, bB: string) {
  const at = axis === 'x' ? [`${-R / 2},0,0`, `${R / 2},0,0`] : [`0,${-R / 2},0`, `0,${R / 2},0`]
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' },
    sources: [{ name: 'A', points: { at: [at[0]] }, bright: bA }, { name: 'B', points: { at: [at[1]] }, bright: bB }] } as any)
  const f: any = new Field(w, true), sp = w.space, W = sp.W, P = sp.P
  for (let n = 0; n < P; n++) if (w.of.source[n] < 0) for (let d = 0; d < W; d++) f.of.f0[n * W + d] *= 1 + a * sp.unit[d * 3] / 256
  const k = axis === 'x' ? 0 : 1, mom = () => w.of.momentum[3 + k] + f.of.push[3 + k] + (f.of.pushl ? f.of.pushl[3 + k] : 0)
  const drift = () => { let j = 0, s = 0; for (let r = 0; r < P * W; r++) { j += f.of.f0[r] * sp.unit[(r % W) * 3] / 256; s += f.of.f0[r] } return [j / s, s / (P * W)] }
  f.run(T0); const p0 = mom(), d0 = drift(); f.run(T); const d1 = drift()
  return { F: (mom() - p0) / T, beta: d1[0], rho: d1[1], beta0: d0[0] }
}
for (const a of [0, .3, .9, 1.35]) for (const axis of ['x', 'y'] as const) {
  const both = run(a, axis, b, b), alone = run(a, axis, '0', b)
  console.log(JSON.stringify({ a, axis, beta: both.beta, rho: both.rho, F: both.F - alone.F, Fboth: both.F, Falone: alone.F }))
}

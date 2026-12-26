// N3: gamma(R) between two held dim points on EVEN24 (wrapped), 64-bit field: F_B(both) - F_B(A only) - F_B(B only) + F_B(neither),
// then the box's copies taken out (Ewald, Survey.ts images) and the local slope. Reading c0 or A.
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wtA/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const readings = process.env.READ === 'A' ? { ...AS_WRITTEN, carried: 'is pushed by what it sends' } : AS_WRITTEN
const L = +(process.env.L ?? 32), b = process.env.B ?? '.01', M = +(process.env.M ?? 60)
const run = (R: number, bA: string, bB: string) => { const a = -Math.floor(R / 2), c = a + R
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['closed', 'closed', 'closed'] }, events: [], readings, seed: 1, start: { lit: '.197869' },
    sources: [{ name: 'A', points: { at: [`${a},0,0`] }, bright: bA }, { name: 'B', points: { at: [`${c},0,0`] }, bright: bB }] } as any)
  const f: any = new Field(w, true), P = () => w.of.momentum[3] + f.of.push[3] + (f.of.pushl ? f.of.pushl[3] : 0)
  f.run(30 + R); const p0 = P(); f.run(M); return (P() - p0) / M }
for (const R of (process.env.RS ?? '4,6,8,12,16').split(',').map(Number)) {
  const both = run(R, b, b), aon = run(R, b, '0'), bon = run(R, '0', b), none = run(R, '0', '0'), g = both - aon - bon + none
  console.log(JSON.stringify({ read: process.env.READ ?? 'c0', L, b: +b, R, both, aon, bon, none, gamma: g }))
}

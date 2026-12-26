// N6(b): how fast an extended body falls toward a held bright one (A b .3), field 64-bit, hold off: a = F/m on the held body,
// F = F(both) - F(A dark). Bodies of N = 1, 19, 81 points centred at (R, 0, 0), b per point. Reading A or c0.
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wtA/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts'), { MASS } = await import(W0 + '/physics/Kernel.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const RD = process.env.READ ?? 'A', L = +(process.env.L ?? 28), b = process.env.B ?? '.004'
const R2: Record<number, number> = { 1: 0.5, 19: 2.5, 81: 7.5 }
for (const R of (process.env.RS ?? '8,10').split(',').map(Number)) for (const N of [1, 19, 81]) {
  const a0 = -Math.floor(R / 2), c = a0 + R
  const mk = (bA: string) => { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['closed', 'closed', 'closed'] }, events: [], readings: { ...(RD === 'A' ? { ...AS_WRITTEN, carried: 'is pushed by what it sends' } : AS_WRITTEN), keeps: 'nothing' }, seed: 1, start: { lit: '.197869' },
    sources: [{ name: 'A', points: { at: [`${a0},0,0`] }, bright: bA }, { name: 'B', points: { where: `(x - ${c})*(x - ${c})+y*y+z*z < ${R2[N]}` }, bright: b }] } as any)
    const f: any = new Field(w, true); const P = () => w.of.momentum[3] + f.of.push[3] + (f.of.pushl ? f.of.pushl[3] : 0); f.run(40); const p0 = P(); f.run(80); return { F: (P() - p0) / 80, m: w.of.weighs[1] / MASS, n: w.of.body_size[1] } }
  const both = mk('.3'), alone = mk('0')
  console.log(JSON.stringify({ read: RD, R, N, size: both.n, m: both.m, a: (both.F - alone.F) / both.m, dark: alone.F }))
}

// sanity: impl1's dim-limit numbers under A (field, hold off, A b .3 at R 8, box 20): a = F/m for a dim point
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wtA/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts'), { MASS } = await import(W0 + '/physics/Kernel.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
for (const R of ['A', 'c0']) for (const b of [.001, .01]) {
  const mk = (bA: number) => { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [20, 20, 20], ends: ['closed', 'closed', 'closed'] }, events: [], readings: R === 'A' ? { ...AS_WRITTEN, carried: 'is pushed by what it sends' } : AS_WRITTEN, seed: 1, start: { lit: '.197869' },
    sources: [{ name: 'A', points: { at: ['-4,0,0'] }, bright: String(bA) }, { name: 'B', points: { at: ['4,0,0'] }, bright: String(b) }] } as any)
    const f: any = new Field(w, true); const P = () => w.of.momentum[3] + f.of.push[3] + (f.of.pushl ? f.of.pushl[3] : 0); f.run(40); const p0 = P(); f.run(100); return { F: (P() - p0) / 100, m: w.of.weighs[1] / MASS } }
  const both = mk(.3), alone = mk(0)
  console.log(R, b, 'a =', ((both.F - alone.F) / both.m).toExponential(3), 'dark push on B alone', alone.F.toExponential(2))
}

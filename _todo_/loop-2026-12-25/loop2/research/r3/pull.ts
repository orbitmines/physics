import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts'), { MASS } = await import(W0 + '/physics/Kernel.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 16), R = +(process.env.R ?? 4), bA = process.env.BA ?? '1', bB = process.env.BB ?? '1'
for (const h of ['off', 'on']) { const out: number[] = []
  for (const b of [bB, '0']) {
    const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' },
      sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: bA }, { name: 'B', points: { at: [`${R},0,0`] }, bright: b }] } as any)
    const f: any = new Field(w, h === 'off'), P = () => w.of.momentum[3] + f.of.push[3] + (f.of.pushl ? f.of.pushl[3] : 0)
    f.run(40); const p0 = P(); f.run(100); out.push((P() - p0) / 100); if (b !== '0') console.log('weighs', w.of.weighs[0] / MASS, w.of.weighs[1] / MASS)
  }
  console.log(JSON.stringify({ hold: h, R, bA, bB, F: out[0], dark: out[1] }))
}

// c3 on both levels: the push a static body B gets a tick (x part, and its gross) with A shining at -X; rays averaged over seeds, field once.
import { readFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 12), T = +(process.env.T ?? 60), T0 = 10, SEEDS = +(process.env.SEEDS ?? 16), bA = process.env.BA ?? '.6', bB = process.env.BB ?? '.3', X = +(process.env.X ?? 3)
const make = (seed: number, a: string) => new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' },
  sources: [{ name: 'A', points: { at: [`${-X},0,0`] }, bright: a }, { name: 'B', points: { at: [`${X},0,0`] }, bright: bB }] } as any)
for (const a of [bA, '0']) {
  // rays
  let sx = 0, ss = 0
  const per: number[] = []
  for (let seed = 1; seed <= SEEDS; seed++) {
    const w: any = make(seed, a); w.run(T0); const p = () => w.of.momentum[3] + w.of.fold_p[3] / 4096, p0 = p(); w.run(T); per.push((p() - p0) / T)
  }
  const m = per.reduce((x, y) => x + y, 0) / SEEDS, e = Math.sqrt(per.reduce((x, y) => x + (y - m) ** 2, 0) / (SEEDS - 1) / SEEDS)
  const w: any = make(1, a), f: any = new Field(w, true); f.run(T0); const q = () => w.of.momentum[3] + f.of.push[3] + (f.of.pushl?.[3] ?? 0), q0 = q(); f.run(T)
  console.log(`A ${a}: B's push along x a tick: rays ${m.toExponential(3)} ± ${e.toExponential(1)}, field ${((q() - q0) / T).toExponential(3)}`)
}

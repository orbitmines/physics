// one charged body alone at a point, field: its push per tick, by its charge
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/critic-wt/physics.orbitmines.com'
const { read } = await import(E + '/ray/Program.ts'); const { AS_WRITTEN, World } = await import(E + '/physics/World.ts'); const { Field } = await import(E + '/physics/Field.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/XOR+XOR.ray`, 'utf8'))
const N = +process.argv[2], at = process.argv[3]
for (const q of ['1', '-1', '0']) for (const pol of ['1', '-1']) {
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, sources: [{ name: 'B', points: { at: [at] }, bright: '.1', polarity: pol, charge: q }], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } })
  const f: any = new Field(w, true), p = () => [0, 1, 2].map(i => w.of.momentum[i] + f.of.push[i]); f.run(30); const a = p(); f.run(60); const b = p()
  console.log(`q ${q} pol ${pol}: push/tick ${b.map((v, i) => ((v - a[i]) / 60).toExponential(3)).join(', ')}`) }

// The shared-rows change against noisyfix21 as it was: the same field, bit for bit? XOR+XOR, open box, a charged source.
import { readFileSync } from 'node:fs'
const run = async (here) => {
  const { read } = await import(here + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(here + 'physics/World.ts'), { Field } = await import(here + 'physics/Field.ts')
  const theory = read.theory(readFileSync(here + 'physics/theories/XOR+XOR.ray', 'utf8'))
  const w = new World({ theory, space: JSON.parse(process.env.GEO ?? '{"geometry":"EVEN24","size":[11,11,11],"ends":["open","open","open"]}'), events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' }, sources: [{ name: 'S', points: { at: ['0,0,0'] }, bright: '.3', polarity: '1', charge: '1' }] })
  const f = new Field(w); const t0 = performance.now(); f.run(+(process.env.T ?? 10)); const out = f.species.map(x => Float64Array.from(f.of[x.name]))
  return { out, ms: performance.now() - t0, rows: f.extra.steer_basis ? f.extra.steer_basis.length / 6 : 0 } }
const a = await run('/tmp/claude-1000/s/682900924797/scratchpad/res-wt5c/physics.orbitmines.com/'), b = await run('/tmp/claude-1000/s/682900924797/scratchpad/res-wt5/physics.orbitmines.com/')
let most = 0; a.out.forEach((x, i) => x.forEach((v, r) => { most = Math.max(most, Math.abs(v - b.out[i][r])) }))
console.log('rows', a.rows, '->', b.rows, 'max |diff|', most, 'ms', a.ms.toFixed(0), b.ms.toFixed(0))

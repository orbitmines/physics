import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = '/tmp/claude-1000/s/682900924797/scratchpad/hyd-wt/physics.orbitmines.com/'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const N = +process.argv[2]
const w = new World({ theory, space: { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [N, N, N], ends: ['open', 'open', 'open'] }, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [{ name: 'nucleus', points: { where: 'r < .7' }, bright: process.argv[3], polarity: '1', charge: '1' }] })
const f = new Field(w); let t0 = performance.now(); f.run(1); console.log('first', performance.now() - t0); t0 = performance.now(); f.run(3); console.log('per tick', (performance.now() - t0) / 3)

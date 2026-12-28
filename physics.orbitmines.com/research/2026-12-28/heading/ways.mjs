import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here, READ } from '../../harness/engine.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { World } = await import(join(here, 'physics/World.ts'))
const theory = read.theory(readFileSync(join(here, `physics/theories/G.ray`), 'utf8'))
const w = new World({ theory, space: { geometry: 'EVEN24', size: [6, 6, 6], ends: ['joined', 'joined', 'joined'] }, events: [], readings: READ, seed: 1, start: { lit: '0' }, sources: [] })
const s = w.space; console.log(s.W, [...Array(s.W).keys()].map(d => [0, 1, 2].map(j => s.offset[d * 3 + j]).join(',')).join(' | '))

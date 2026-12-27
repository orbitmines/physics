import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/critic-wt/physics.orbitmines.com'
const { read } = await import(E + '/ray/Program.ts'); const { AS_WRITTEN, World } = await import(E + '/physics/World.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/G.ray`, 'utf8'))
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [6, 6, 6], ends: ['closed', 'closed', 'closed'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } })
const s = w.space; console.log(Array.from({ length: s.W }, (_, d) => `${s.offset[d * 3]},${s.offset[d * 3 + 1]},${s.offset[d * 3 + 2]}`).join(' '), 'step', s.step)

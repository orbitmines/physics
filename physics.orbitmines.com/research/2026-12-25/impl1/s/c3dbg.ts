import { readFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [12, 12, 12], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' },
  sources: [{ name: 'A', points: { at: ['-3,0,0'] }, bright: '.6' }, { name: 'B', points: { at: ['3,0,0'] }, bright: '.3' }] } as any)
const f: any = new Field(w, true); f.run(10)
const n = [...w.of.source].findIndex((x: number) => x === 1)
console.log('readings', AS_WRITTEN.carried, 'pushg', f.of.pushg[n], 'pushp', f.of.pushp[n * 3], f.of.pushp[n * 3 + 1], 'taken', Array.from({ length: 24 }, (_, d) => f.of.taken[n * 24 + d].toFixed(4)).join(' '))
console.log('f0 at B', Array.from({ length: 24 }, (_, d) => (f.of.f0 ?? f.of['f0'])?.[n * 24 + d]?.toFixed(3)).join(' '), Object.keys(f.of).filter(k => /^f\d/.test(k)))

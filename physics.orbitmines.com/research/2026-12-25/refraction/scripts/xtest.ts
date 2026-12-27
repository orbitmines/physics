// does TREAD reach a theory's /t? rays, EVEN24 box 10 closed, 20 ticks from the settled share; prints a hash and the lit count
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed', { read } = await import(E + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(E + '/physics/World.ts'), { Field } = await import(E + '/physics/Field.ts')
const TH = process.env.TH ?? 'G', theory = read.theory(readFileSync(`${E}/physics/theories/${TH}.ray`, 'utf8'))
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [10, 10, 10], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 201, start: { lit: '.197869' }, sources: process.env.SRC ? [{ name: 'B', points: { at: ['0,0,0'] }, bright: '.1', polarity: '1', charge: '1' }] : [] } as any)
if (process.env.LV === 'field') { const f: any = new Field(w, true); f.run(20); let a = 0; for (const k of f.species) { const A = f.of[k.name]; for (let i = 0; i < A.length; i++) a += A[i] * ((i * 2654435761) % 1000) } console.log(TH, process.env.TREAD, 'field', a.toFixed(6)) }
else { w.run(20); console.log(TH, process.env.TREAD, 'rays', w.hash(), w.count('active')) }

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const space = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [11, 11, 11], ends: ['open', 'open', 'open'] }
const w = new World({ theory, space, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 3, start: { lit: '.2' }, sources: [] }), f = new Field(new World({ theory, space, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 3, start: { lit: '.2' }, sources: [] }))
const rules = theory.rules.map(r => r.id ?? r.name), names = f.species.map(x => x.name)
const nr = () => { let v = 0; for (let r = 0; r < w.of.active.length; r++) v += w.of.active[r]; return v }, nf = () => { let v = 0; for (const n of names) for (const x of f.of[n]) v += x; return v }
w.run(30); f.run(30); const acc = {}
for (let t = 0; t < 10; t++) for (let p = 0; p < rules.length; p++) { const a = nr(), b = nf(); w.step(); f.step(); const k = rules[p]; acc[k] = acc[k] ?? [0, 0]; acc[k][0] += (nr() - a) / 10; acc[k][1] += (nf() - b) / 10 }
console.log(process.env.LAND ?? 'merge', 'per tick change in rays, by pass (rays | field):', Object.entries(acc).map(([k, [a, b]]) => `${k} ${a.toFixed(0)}|${b.toFixed(0)}`).join('  '), '| total', nr(), nf().toFixed(0))

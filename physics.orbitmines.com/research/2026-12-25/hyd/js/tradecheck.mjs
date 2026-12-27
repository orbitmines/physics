import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const space = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [9, 9, 9], ends: ['open', 'open', 'open'] }
const w = new World({ theory, space, events: [{ tick: 6, edit: { do: 'light', points: { where: 'r < 1.55' }, polarity: 1, charge: 0 } }], readings: { ...AS_WRITTEN, carried: 'goes along', holds: process.env.HOLDS ?? 'one' }, seed: 1, start: { lit: '.2' }, sources: [] })
const f = new Field(w), s = w.space, W = s.W, names = f.species.map(x => x.name), pol = f.species.map(x => x.kind.polarity ?? 0)
const at = () => Array.from({ length: s.P }, (_, q) => { let n = 0, t = 0; for (let e = 0; e < W; e++) for (let i = 0; i < names.length; i++) { const v = f.of[names[i]][q * W + e]; n += v * pol[i]; t += v } return [n, t] })
f.run(6); const rules = theory.rules.map(r => r.id ?? r.name)
for (let p = 0; p < 2 * rules.length; p++) { const b = at(); f.step(); const a = at(); let dn = 0, dt = 0, mx = 0, cross = 0
  for (let q = 0; q < s.P; q++) { dn += a[q][0] - b[q][0]; dt += a[q][1] - b[q][1]; mx = Math.max(mx, Math.abs(a[q][1] - b[q][1])) }
  console.log(rules[p % rules.length], 'net change', dn.toFixed(1), 'rays change', dt.toFixed(1), 'largest change at one point', mx.toFixed(2)) }

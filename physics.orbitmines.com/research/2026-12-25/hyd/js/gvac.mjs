import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/G.ray'), 'utf8'))
const space = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [15, 15, 15], ends: ['open', 'open', 'open'] }
const w = new World({ theory, space, events: [], readings: { ...AS_WRITTEN }, seed: 1, start: { lit: '.2' }, sources: [] }), f = new Field(w), s = w.space, W = s.W
const mid = [...Array(s.P).keys()].filter(q => Math.hypot(s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]) < 2), names = f.species.map(x => x.name)
for (let t = 10; t <= 60; t += 10) { f.run(10); let v = 0; for (const q of mid) for (let e = 0; e < W; e++) for (const n of names) v += f.of[n][q * W + e]; console.log(process.env.LAND ?? 'merge', t, (v / mid.length / W).toFixed(5)) }

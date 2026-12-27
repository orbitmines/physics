// A steady + source on the rays: net polarity per way by radius, averaged over ticks 20-60 and seeds (the field's many_vac in rays).
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8')), seeds = +(process.env.SEEDS ?? 3), L = process.env.LAND ?? 'merge'
const space = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [17, 17, 17], ends: ['open', 'open', 'open'] }
const NB = 12, RM = 4, net = new Float64Array(NB), cnt = new Float64Array(NB)
for (let seed = 1; seed <= seeds; seed++) { const w = new World({ theory, space, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed, start: { lit: '.2' }, sources: [{ name: 'n', points: { where: 'r < .7' }, bright: '.1', polarity: '1', charge: '1' }] }), s = w.space, W = s.W
  const bin = Array.from({ length: s.P }, (_, q) => { const r = Math.hypot(s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]); return r < RM ? Math.floor(r / RM * NB) : -1 })
  for (let t = 1; t <= 60; t++) { w.run(1); if (t < 20) continue; for (let q = 0; q < s.P; q++) { const b = bin[q]; if (b < 0) continue; cnt[b] += W; for (let e = 0; e < W; e++) net[b] += w.of.active[q * W + e] * w.of.polarity[q * W + e] } } }
const prof = Array.from(net, (v, i) => v / cnt[i]); writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/rcloud_${L}.json`, JSON.stringify({ RM, NB, prof }))
console.log(L, prof.map(x => x.toFixed(4)).join(' '))

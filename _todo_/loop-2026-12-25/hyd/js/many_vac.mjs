// The settled vacuum and a steady nucleus's reach, with ways holding one ray or many. args: holds N ticks
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const [holds = 'one', N = '17', ticks = '60', bright = '0'] = process.argv.slice(2)
const space = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [+N, +N, +N], ends: ['open', 'open', 'open'] }
const mk = (b) => { const w0 = new World({ theory, space, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [] }), s0 = w0.space
  const far = [...Array(s0.P).keys()].sort((a, c) => Math.hypot(...s0.at.slice(c * 3, c * 3 + 3)) - Math.hypot(...s0.at.slice(a * 3, a * 3 + 3)))
  const w = new World({ theory, space, events: process.env.JOIN ? [{ tick: 0, edit: { do: 'join', from: s0.key(far[0]), to: s0.key(far[1]) } }] : [], readings: { ...AS_WRITTEN, carried: 'goes along', holds }, seed: 1, start: { lit: '.2' }, sources: b === '0' ? [] : [{ name: 'n', points: { where: 'r < .7' }, bright: b, polarity: '1', charge: '1' }] }); return { w, f: new Field(w) } }
const A = mk(bright), O = bright === '0' ? null : mk('0'), s = A.w.space, W = s.W, names = A.f.species.map(x => x.name), pol = A.f.species.map(x => x.kind.polarity ?? 0)
const NB = 12, RM = (+N - 1) / 4
const prof = (f, g) => { const net = new Float64Array(NB), tot = new Float64Array(NB), c = new Float64Array(NB); for (let q = 0; q < s.P; q++) { const r = Math.hypot(s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]); if (r >= RM) continue; const b = Math.floor(r / RM * NB); c[b]++; for (let e = 0; e < W; e++) for (let i = 0; i < names.length; i++) { const v = f.of[names[i]][q * W + e] - (g ? g.of[names[i]][q * W + e] : 0); tot[b] += v / W; if (pol[i]) net[b] += v * pol[i] / W } } return { net: Array.from(net, (v, i) => v / c[i]), tot: Array.from(tot, (v, i) => v / c[i]) } }
const out = {}
for (let t = 1; t <= +ticks; t++) { A.f.run(1); O?.f.run(1); if (t % 10 === 0) { out[t] = prof(A.f, O?.f); console.error(holds, bright, t, 'lit/way r<2:', prof(A.f, null).tot.slice(0, 5).reduce((a, b) => a + b, 0) / 5) } }
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/manyvac_${holds}${process.env.LAND ?? ''}_${bright}.json`, JSON.stringify({ RM, NB, out }))

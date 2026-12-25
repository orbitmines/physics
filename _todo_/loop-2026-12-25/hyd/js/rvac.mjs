// The rays (World) under each landing reading: settled vacuum lit per way in the middle (r < 2) and a lit + ball's net polarity.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8')), N = +(process.env.N ?? 17), seeds = +(process.env.SEEDS ?? 3)
const space = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [N, N, N], ends: ['open', 'open', 'open'] }
let rho = 0, cnt = 0; const ball = new Float64Array(41)
for (let seed = 1; seed <= seeds; seed++) for (const lit of [false, true]) {
  const w = new World({ theory, space, events: lit ? [{ tick: 20, edit: { do: 'light', points: { where: 'r < 1.55' }, polarity: 1, charge: 0 } }] : [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed, start: { lit: '.2' }, sources: [] }), s = w.space, W = s.W
  const mid = [...Array(s.P).keys()].filter(q => Math.hypot(s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]) < 2), all = [...Array(s.P).keys()]
  const net = () => { let v = 0; for (const q of all) for (let e = 0; e < W; e++) v += w.of.active[q * W + e] * w.of.polarity[q * W + e]; return v }
  for (let t = 1; t <= 60; t++) { w.run(1)
    if (!lit && t > 30) { let v = 0; for (const q of mid) for (let e = 0; e < W; e++) v += w.of.active[q * W + e]; rho += v / mid.length / W; cnt++ }
    if (lit && t >= 20) ball[t - 20] += net() / seeds }
}
console.log(process.env.LAND ?? 'merge', 'rays vacuum rho', (rho / cnt).toFixed(4), '| + ball net (all box) t20..', [0, 1, 2, 5, 10, 20, 40].map(k => `${k}:${ball[k].toFixed(0)}`).join(' '))

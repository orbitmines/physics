import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', 'G.ray'), 'utf8'))
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [10, 10, 10], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } })
const { P, W, across } = w.space; w.run(200); const np = w.lowered.passes.length
let stand = 0, edgesBetween = 0, carrying = 0, pairsN = 0, free0 = 0, meet = 0, newInner = 0, lostInner = 0, newMem = 0, hubPairsMeet = 0, T = 60
const root = (m: number) => w.of.into[m] < 0 ? m : w.of.into[m]
const innerSet = () => { const s = new Uint8Array(P * W); for (let r = 0; r < P * W; r++) { const o = across[r]; if (o >= 0 && root(Math.floor(r / W)) === root(Math.floor(o / W))) s[r] = 1 } return s }
for (let t = 0; t < T; t++) {
  const I0 = innerSet(); const pairs = new Set<string>()
  for (let r = 0; r < P * W; r++) { const o = across[r]; if (o > r && !I0[r] && w.of.active[r] && w.of.active[o]) { meet++; if (w.of.into[Math.floor(r / W)] < 0 && w.of.into[Math.floor(o / W)] < 0) stand++; const a = root(Math.floor(r / W)), b = root(Math.floor(o / W)); pairs.add(a < b ? `${a},${b}` : `${b},${a}`) } }
  hubPairsMeet += pairs.size
  const into0 = Int32Array.from(w.of.into)
  const mp = new Map<string, number[]>(); for (let r = 0; r < P * W; r++) { const o = across[r]; if (o > r && !I0[r]) { const a = root(Math.floor(r / W)), b = root(Math.floor(o / W)); const k = a < b ? `${a},${b}` : `${b},${a}`; if (pairs.has(k)) (mp.get(k) ?? mp.set(k, []).get(k)!).push(r) } }
  w.step();
  for (const [k, es] of mp) { let lit = 0, m = 0; for (const r of es) { if (w.of.active[r] || w.of.active[across[r]]) lit++ } edgesBetween += es.length; carrying += lit; pairsN++; if (lit === 0) free0++ } const I1 = innerSet(); for (let r = 0; r < P * W; r++) if (across[r] > r) { if (I1[r] && !I0[r]) newInner++ } for (let n = 0; n < P; n++) if (into0[n] < 0 && w.of.into[n] >= 0) newMem++
  for (let i = 1; i < np; i++) w.step(); const I2 = innerSet(); for (let r = 0; r < P * W; r++) if (across[r] > r && I1[r] && !I2[r]) lostInner++
}
console.log('standing meetings per pt', (stand / P / T).toFixed(4))
console.log('edges between a meeting hub pair', (edgesBetween / pairsN).toFixed(2), 'carrying after E', (carrying / pairsN).toFixed(3), 'P(no edge carries)', (free0 / pairsN).toFixed(4))
console.log('per point per tick: meetings (outer edges)', (meet / P / T).toFixed(4), 'hub pairs meeting', (hubPairsMeet / P / T).toFixed(4), 'new members at E', (newMem / P / T).toFixed(5), 'new inner edges at E', (newInner / P / T).toFixed(4), 'inner edges lost at P', (lostInner / P / T).toFixed(4))

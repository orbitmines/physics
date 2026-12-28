// the quiet cluster: after E on the rays, how often a point has no arrival (and is quiet), by its own and its neighbours' creation history
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const start: any = { lit: '.2' }; if (th.carried.includes('polarity')) start.polarity = 'sign(sin(7*x+3*y+z) + .01)'
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [10, 10, 10], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: +(process.env.SEED ?? 1), start })
const { P, W, across } = w.space; w.run(200)
const nbrs = Array.from({ length: P }, (_, n) => { const s = new Set<number>(); for (let d = 0; d < W; d++) { const o = across[n * W + d]; if (o >= 0) s.add(Math.floor(o / W)) } return [...s] })
const m1 = new Uint8Array(P), m2 = new Uint8Array(P), kPrev = new Int32Array(P).fill(-1), dep = new Int32Array(P).fill(-1); const hist = new Float64Array(25); let prev = Int32Array.from(w.of.made)
const tab = new Map<string, [number, number, number, number]>(), add = (k: string, na: number, q: number, rho: number) => { const v = tab.get(k) ?? [0, 0, 0, 0]; v[0]++; v[1] += na; v[2] += q; v[3] += rho; tab.set(k, v) }
let rhoS = 0, cnt = 0
for (let t = 0; t < +(process.env.T ?? 60); t++) {
  w.step(); const A = w.of.active
  let l = 0, c = 0; for (let r = 0; r < P * W; r++) if (across[r] >= 0) { c++; l += A[r] } rhoS += l / c; cnt++
  for (let n = 0; n < P; n++) { let k = 0, live = 0; for (let d = 0; d < W; d++) { k += A[n * W + d]; if (across[n * W + d] >= 0) live++ }
    const na = k ? 0 : 1, q = na && !w.of.block[n] ? 1 : 0, nb1 = nbrs[n].reduce((a, x) => a + m1[x], 0), nb2 = nbrs[n].reduce((a, x) => a + m2[x], 0)
    hist[Math.min(24, k)]++; if (kPrev[n] >= 0 && !m1[n] && !m2[n]) add(`neither, arrivals t-1: ${kPrev[n] >= 6 ? '6+' : kPrev[n]}`, na, q, 0); if (dep[n] >= 0 && !m1[n] && !m2[n]) add(`neither, departures t-1: ${dep[n] >= 6 ? '6+' : dep[n]}`, na, q, 0); add(w.of.into[n] >= 0 || [...nbrs[n]].some(x => w.of.into[x] === n) ? 'in a hub' : 'single', na, q, 0); kPrev[n] = k
    const own = m1[n] ? 'made t-1' : m2[n] ? 'made t-2' : 'neither'
    add(own, na, q, 0); if (own === 'neither') add(`neither, nbrs made t-1: ${Math.min(nb1, 3)}`, na, q, 0); if (own === 'neither') add(`neither, nbrs made t-2: ${Math.min(nb2, 3)}`, na, q, 0); add('all', na, q, 0); add(w.of.block[n] ? 'blocked' : 'not blocked', na, q, 0); add(`departures t-1: ${dep[n] >= 4 ? '4+' : dep[n]}`, na, q, 0) }
  w.step(); if (w.lowered.passes.length > 2) w.step()
  { const B = w.of.active; for (let n = 0; n < P; n++) { let k = 0; for (let d = 0; d < W; d++) k += B[n * W + d]; dep[n] = k } }
  const made = w.of.made; for (let n = 0; n < P; n++) { m2[n] = m1[n]; m1[n] = made[n] > prev[n] ? 1 : 0 } prev = Int32Array.from(made)
}
const rho = rhoS / cnt; { const tot = hist.reduce((a, b) => a + b, 0), mean = hist.reduce((a, b, i) => a + b * i, 0) / tot, v = hist.reduce((a, b, i) => a + b * (i - mean) ** 2, 0) / tot; console.log('arrivals a point: mean', mean.toFixed(3), 'var', v.toFixed(3), 'binomial var', (mean * (1 - mean / 24)).toFixed(3), 'P(0)', (hist[0] / tot).toFixed(4), 'binomial P(0)', ((1 - mean / 24) ** 24).toFixed(4)) } console.log(process.env.TH ?? 'G', 'rho after E', rho.toFixed(4), 'made per point a tick', ([...tab.get('made t-1')!][0] / tab.get('all')![0]).toFixed(4))
for (const [k, v] of [...tab.entries()].sort()) console.log(k.padEnd(28), 'share', (v[0] / tab.get('all')![0]).toFixed(4), 'P(no arrival)', (v[1] / v[0]).toFixed(4), 'P(quiet)', (v[2] / v[0]).toFixed(4))

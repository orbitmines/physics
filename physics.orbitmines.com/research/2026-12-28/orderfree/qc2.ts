// where the quiet's correlation sits: per way, P(no arrival on it & the way a step on dark), against the joint over all of a point's ways
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [10, 10, 10], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } })
const { P, W, across, opposite } = w.space; w.run(200)
const bins = new Map<string, number[]>(); const cPrev = new Int8Array(P).fill(-1), aPrev = new Int8Array(P).fill(-1), tr = [0, 0, 0, 0], ta = [0, 0, 0, 0]; const qPrev = new Int8Array(P).fill(-1); const pc = new Float64Array(P), pk = new Float64Array(P), win = new Float64Array(P); let innerBusy = 0, outCount = new Int32Array(0), outsPer: number[] = [], inn = 0, outW = 0, outAB = 0, predOut = 0, nw = 0, pa = 0, pb = 0, pab = 0, np = 0, joint = 0, prodS = 0, jA = 0, jB = 0, m1 = new Uint8Array(P), prev = Int32Array.from(w.of.made), pairMade = 0, jointNC = 0, npNC = 0, prodNC = 0
for (let t = 0; t < 60; t++) {
  const A0 = Uint8Array.from(w.of.active); w.step(); const A1 = w.of.active
  const hasM = new Uint8Array(P); for (let m = 0; m < P; m++) if (w.of.into[m] >= 0) hasM[w.of.into[m]] = 1
  for (let n = 0; n < P; n++) { let all = 1, allA = 1, allB = 1, prod = 1, D = 0, wa = 0, wb = 0, wab = 0, live = 0; for (let d = 0; d < W; d++) D += A0[n * W + d]
    for (let d = 0; d < W; d++) { const r = n * W + d, o = across[r]; if (o < 0) continue; const x = opposite[o], b = x !== o && x >= 0 ? A0[x] : 0, a = A1[r]
      const root = (m: number) => w.of.into[m] < 0 ? m : w.of.into[m]; const isIn = root(Math.floor(o / W)) === root(n); if (isIn) { inn++; if (!(!a && !b)) innerBusy++ } else { outW++; if (!a && !b) outAB++ } nw++; live++; wa += a; wb += b; wab += (!a && !b) ? 1 : 0; pa += a; pb += b; pab += (!a && !b) ? 1 : 0; if (a || b) all = 0; if (a) allA = 0; if (b) allB = 0 }
    { const hub = w.of.into[n] >= 0 ? 'member' : (hasM[n] ? 'root' : 'single'); for (const k of [`D ${D >= 5 ? '5+' : D}`, hub]) { const v = bins.get(k) ?? [0, 0, 0, 0, 0, 0]; v[0]++; v[1] += all; v[2] += wab; v[3] += live; v[4] += allA; v[5] += wa; bins.set(k, v) } }
    { let k = 0; for (let d = 0; d < W; d++) { const o = across[n * W + d]; if (o < 0) continue; const rt = (m: number) => w.of.into[m] < 0 ? m : w.of.into[m]; if (rt(Math.floor(o / W)) !== rt(n)) k++ } outsPer.push(k) }
    if (cPrev[n] >= 0) tr[cPrev[n] * 2 + all]++; if (aPrev[n] >= 0) ta[aPrev[n] * 2 + allA]++; cPrev[n] = all; aPrev[n] = allA
    pc[n] += wab; pk[n] += live; win[n] += all
    np++; joint += all; jA += allA; jB += allB; if (!m1[n]) { npNC++; jointNC += all } }
  w.step(); if (w.lowered.passes.length > 2) w.step()
  const made = w.of.made; for (let n = 0; n < P; n++) m1[n] = made[n] > prev[n] ? 1 : 0; prev = Int32Array.from(made)
}
const per = pab / nw, Wl = nw / np
console.log('per way: P(no arrival)', (1 - pa / nw).toFixed(4), 'P(step-on dark)', (1 - pb / nw).toFixed(4), 'P(both)', per.toFixed(4), 'ratio', (per / ((1 - pa / nw) * (1 - pb / nw))).toFixed(4))
console.log('joint over a point: P(all clear)', (joint / np).toFixed(5), 'product of per-way', (per ** Wl).toFixed(5), 'ratio', (joint / np / per ** Wl).toFixed(3), '| no arrival', (jA / np).toFixed(4), 'vs', ((1 - pa / nw) ** Wl).toFixed(4), '| step-on dark', (jB / np).toFixed(4), 'vs', ((1 - pb / nw) ** Wl).toFixed(4), '| not made last tick: all clear', (jointNC / npNC).toFixed(5))
for (const [k, v] of [...bins.entries()].sort()) { const per = v[2] / v[3], Wl = v[3] / v[0], pa_ = 1 - v[5] / v[3]; console.log(k.padEnd(12), 'share', (v[0] / np).toFixed(3), 'all clear', (v[1] / v[0]).toFixed(5), 'product', (per ** Wl).toFixed(5), 'ratio', (v[1] / v[0] / per ** Wl).toFixed(2), '| no arrival', (v[4] / v[0]).toFixed(4), 'product', (pa_ ** Wl).toFixed(4)) }
console.log('all clear: P(clear | clear last tick)', (tr[3] / (tr[2] + tr[3])).toFixed(4), 'P(clear | not)', (tr[1] / (tr[0] + tr[1])).toFixed(4), '| no arrival: P(| last)', (ta[3] / (ta[2] + ta[3])).toFixed(4), 'P(| not)', (ta[1] / (ta[0] + ta[1])).toFixed(4))
{ const po = outAB / outW; console.log('inner ways', (inn / nw).toFixed(3), 'inner busy', (innerBusy / Math.max(1, inn)).toFixed(4), 'outer P(both clear)', po.toFixed(4), 'pred all clear over outer ways only, per point', (outsPer.reduce((a, k) => a + po ** k, 0) / outsPer.length).toFixed(5), 'actual', (joint / np).toFixed(5)) }
{ let pr = 0, act = 0, vs: number[] = []; for (let n = 0; n < P; n++) { const p = pc[n] / pk[n]; vs.push(p); pr += p ** (pk[n] / 60) } const m = vs.reduce((a, b) => a + b, 0) / P, v = vs.reduce((a, b) => a + (b - m) ** 2, 0) / P; console.log('per point time-averaged way-clear: mean', m.toFixed(4), 'sd across points', Math.sqrt(v).toFixed(4), 'binomial sd expected', Math.sqrt(m * (1 - m) / (pk[0])).toFixed(4), 'pred all clear from per-point', (pr / P).toFixed(5)) }

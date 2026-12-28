// where the quiet's correlation sits: per way, P(no arrival on it & the way a step on dark), against the joint over all of a point's ways
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [10, 10, 10], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } })
const { P, W, across, opposite } = w.space; w.run(200)
const bins = new Map<string, number[]>(); let nw = 0, pa = 0, pb = 0, pab = 0, np = 0, joint = 0, prodS = 0, jA = 0, jB = 0, m1 = new Uint8Array(P), prev = Int32Array.from(w.of.made), pairMade = 0, jointNC = 0, npNC = 0, prodNC = 0
for (let t = 0; t < 60; t++) {
  const A0 = Uint8Array.from(w.of.active); w.step(); const A1 = w.of.active
  for (let n = 0; n < P; n++) { let all = 1, allA = 1, allB = 1, prod = 1, D = 0, wa = 0, wb = 0, wab = 0, live = 0; for (let d = 0; d < W; d++) D += A0[n * W + d]
    for (let d = 0; d < W; d++) { const r = n * W + d, o = across[r]; if (o < 0) continue; const x = opposite[o], b = x !== o && x >= 0 ? A0[x] : 0, a = A1[r]
      nw++; live++; wa += a; wb += b; wab += (!a && !b) ? 1 : 0; pa += a; pb += b; pab += (!a && !b) ? 1 : 0; if (a || b) all = 0; if (a) allA = 0; if (b) allB = 0 }
    { const hub = w.of.into[n] >= 0 ? 'member' : 'root/single'; for (const k of [`D ${D >= 5 ? '5+' : D}`, hub]) { const v = bins.get(k) ?? [0, 0, 0, 0, 0, 0]; v[0]++; v[1] += all; v[2] += wab; v[3] += live; v[4] += allA; v[5] += wa; bins.set(k, v) } }
    np++; joint += all; jA += allA; jB += allB; if (!m1[n]) { npNC++; jointNC += all } }
  w.step(); if (w.lowered.passes.length > 2) w.step()
  const made = w.of.made; for (let n = 0; n < P; n++) m1[n] = made[n] > prev[n] ? 1 : 0; prev = Int32Array.from(made)
}
const per = pab / nw, Wl = nw / np
console.log('per way: P(no arrival)', (1 - pa / nw).toFixed(4), 'P(step-on dark)', (1 - pb / nw).toFixed(4), 'P(both)', per.toFixed(4), 'ratio', (per / ((1 - pa / nw) * (1 - pb / nw))).toFixed(4))
console.log('joint over a point: P(all clear)', (joint / np).toFixed(5), 'product of per-way', (per ** Wl).toFixed(5), 'ratio', (joint / np / per ** Wl).toFixed(3), '| no arrival', (jA / np).toFixed(4), 'vs', ((1 - pa / nw) ** Wl).toFixed(4), '| step-on dark', (jB / np).toFixed(4), 'vs', ((1 - pb / nw) ** Wl).toFixed(4), '| not made last tick: all clear', (jointNC / npNC).toFixed(5))
for (const [k, v] of [...bins.entries()].sort()) { const per = v[2] / v[3], Wl = v[3] / v[0], pa_ = 1 - v[5] / v[3]; console.log(k.padEnd(12), 'share', (v[0] / np).toFixed(3), 'all clear', (v[1] / v[0]).toFixed(5), 'product', (per ** Wl).toFixed(5), 'ratio', (v[1] / v[0] / per ** Wl).toFixed(2), '| no arrival', (v[4] / v[0]).toFixed(4), 'product', (pa_ ** Wl).toFixed(4)) }

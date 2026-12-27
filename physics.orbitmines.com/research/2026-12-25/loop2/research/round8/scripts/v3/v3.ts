// V3: bound rays under XOR+XOR's turning, in a dark OPEN box (creation and sources removed, a control). Sets of K rays (aimed at the
// centre or random near it) with polarity and charge on coins (MIX: 'mixed' | 'core' = + uncharged core rays with − charged rays).
// Free rays leave the box in ~N/2 ticks; anything still within RB of the centre late is bounded. Read per trial: rays left and within RB
// at t 50/100/200/TT, Σ heading drift (unit ways), m² = N² − |Σ ĥ|², centroid speed of the survivors, exact displaced recurrences.
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0!, { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const th: any = read.theory(readFileSync(process.env.TH!, 'utf8')); th.rules = th.rules.filter((r: any) => !/^\/(M\.2|2|S\.)/.test(r.id)); console.error('rules', th.rules.map((r: any) => r.id).join(' '))
const N = +(process.env.N ?? 24), TT = +(process.env.TT ?? 500), TRIALS = +(process.env.TRIALS ?? 200), RB = +(process.env.RB ?? 4), MIX = process.env.MIX ?? 'mixed'
const w: any = new World({ theory: th, space: { geometry: 'EVEN24', size: [N, N, N], ends: process.env.ENDS === 'closed' ? ['closed', 'closed', 'closed'] : ['open', 'open', 'open'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' }, sources: [] } as any)
const s = w.space, W = s.W, P = s.P, R = P * W, S0 = w.save(), pos = (n: number) => [s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2]]
const U = Array.from({ length: W }, (_, d) => [0, 1, 2].map(i => s.offset[d * 3 + i])), LEN = U.map(v => Math.hypot(...v))
const centre = (() => { let b = 0, bd = 1e9; for (let n = 0; n < P; n++) { const d = Math.hypot(...pos(n)); if (d < bd) { bd = d; b = n } } return b })()
const near = [...Array(P).keys()].filter(n => Math.hypot(...pos(n).map((v, i) => v - pos(centre)[i])) < 1.8)
let rng = 777; const rand = () => (rng = (rng * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff
const out: any[] = [], traceLog: string[] = []; console.error('ends', process.env.ENDS ?? 'open')
for (let tr = 0; tr < TRIALS; tr++) {
  const K = 2 + (tr % 7); w.load(S0); for (const k of ['active', 'polarity', 'charge', 'bounced']) if (w.of[k]?.length === R) w.of[k].fill(0)
  const lit = new Set<number>()
  if (tr % 2 === 0) { let g = 0; while (lit.size < K && g++ < 1000) { const d = Math.floor(rand() * W), tau = 1 + Math.floor(rand() * 3); let n = centre, ok = true
      for (let k = 0; k < tau; k++) { const b = s.across[n * W + s.opposite[n * W + d]]; if (b < 0) { ok = false; break } n = Math.floor(b / W) } if (ok && s.across[n * W + d] >= 0) lit.add(n * W + d) } }
  else while (lit.size < K) { const n = near[Math.floor(rand() * near.length)], d = Math.floor(rand() * W), r = n * W + d; if (s.across[r] >= 0) lit.add(r) }
  let i = 0; for (const r of lit) { w.of.active[r] = 1
    if (MIX === 'core') { const core = i < Math.ceil(K / 2); w.of.polarity[r] = core ? 1 : -1; w.of.charge[r] = core ? 0 : -1 }
    else if (MIX === 'neutral') { w.of.polarity[r] = rand() < .5 ? 1 : -1; w.of.charge[r] = 0 } else if (MIX === 'plus') { w.of.polarity[r] = 1; w.of.charge[r] = Math.floor(rand() * 3) - 1 } else { w.of.polarity[r] = rand() < .5 ? 1 : -1; w.of.charge[r] = Math.floor(rand() * 3) - 1 } i++ }
  const H = () => { const h = [0, 0, 0]; let c = 0, inB = 0, E = 0; const cm = [0, 0, 0]; for (let r = 0; r < R; r++) if (w.of.active[r]) { c++; const d = r % W, p = pos(Math.floor(r / W)); E += LEN[d]; for (let k = 0; k < 3; k++) { h[k] += U[d][k]; cm[k] += p[k] } if (Math.hypot(...p.map((v, k) => v - pos(centre)[k])) < RB) inB++ } return { h, c, inB, E, cm: cm.map(v => c ? v / c : 0) } }
  const h0 = H(), rec: any = { K, mix: MIX }, cms: number[][] = []
  let maxDrift = 0
  for (let t = 1; t <= TT; t++) {
    if (process.env.TRACE) { const nr = th.rules.length; for (let k = 0; k < nr; k++) { const a = H(); w.step(); const b = H(); const dh = Math.hypot(...b.h.map((v, j) => v - a.h[j])); if (dh > 1e-6 || a.c !== b.c) traceLog.push(`trial ${tr} t${t} pass ${th.rules[k].id}: rays ${a.c}->${b.c} |Δh| ${dh.toFixed(3)}`) } } else w.run(1)
    const q = H(); if (q.c) maxDrift = Math.max(maxDrift, Math.hypot(...q.h.map((v, k) => v - h0.h[k])))
    if (t >= TT - 100 && q.c) cms.push(q.cm)
    if ([50, 100, 200, TT].includes(t)) { rec['n' + t] = q.c; rec['b' + t] = q.inB; if (t === TT) { rec.m2 = +(q.E * q.E - (q.h[0] ** 2 + q.h[1] ** 2 + q.h[2] ** 2)).toFixed(2); rec.E = +q.E.toFixed(2); rec.h = q.h.map(v => +v.toFixed(2)) } }
    if (!q.c) { rec['n' + TT] = rec['n' + TT] ?? 0; break } }
  rec.maxDrift = +maxDrift.toFixed(3); if (cms.length > 10) rec.v = +(Math.hypot(...cms[cms.length - 1].map((v, k) => v - cms[0][k])) / (cms.length - 1)).toFixed(3)
  out.push(rec)
}
const bounded = out.filter(o => (o['b' + TT] ?? 0) > 0)
const drift = out.filter(o => o.maxDrift > 1e-6).length
if (process.env.TRACE) console.error(traceLog.slice(0, 40).join('\n'))
console.log(JSON.stringify({ TH: process.env.TH, MIX, N, TT, trials: out.length, alive100: out.filter(o => (o.b100 ?? 0) > 0).length, alive200: out.filter(o => (o.b200 ?? 0) > 0).length, boundedTT: bounded.length, headingNotKept: drift, examples: bounded.slice(0, 10), driftExamples: out.filter(o => o.maxDrift > 1e-6).slice(0, 5) }))

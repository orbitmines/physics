// rays: is the rest of a point's 48-cell darkness its neighbours' ages taken jointly? For a point that made nothing in MAXA ticks:
//   d(a) = P(the way's arrival and block cell both dark | the neighbour's age a), measured;
//   joint ages  = mean over points of prod_m d(age_m) (the neighbours' actual ages, cells independent given them);
//   pair ages   = independent ages times exp(sum over neighbour pairs of the ages' covariance of d, over the means) (a pair layer);
//   independent = prod_m E[d] (PAIRW's level); against the measured P(all 48 dark)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 100), MAXA = +(process.env.MAXA ?? 8), AG = 9
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } })
const { P, W, across, opposite } = w.space; w.run(SET); const np = w.lowered.passes.length
const madeAt = new Int32Array(P).fill(-999), recs: Int8Array[] = []; let none = 0, pts = 0
const dd = new Float64Array(AG), dn = new Float64Array(AG)
for (let t = 0; t < T; t++) {
  const A0 = Uint8Array.from(w.of.active as any); w.step(); const A1 = Uint8Array.from(w.of.active as any)
  for (let n = 0; n < P; n++) { if (t - madeAt[n] < MAXA) continue; pts++; let any = 0; const rec = new Int8Array(W).fill(-1)
    for (let d = 0; d < W; d++) { const r = n * W + d, x = across[r]; if (x < 0) continue; const m = Math.floor(x / W), a = Math.min(AG - 1, t - madeAt[m]), D = A1[r] | A0[opposite[x]] ? 0 : 1
      dd[a] += D; dn[a]++; rec[d] = a; any |= 1 - D }
    none += any ? 0 : 1; if (recs.length < 400000) recs.push(rec) }
  const made0 = Float64Array.from(w.of.made as any); for (let i = 1; i < np; i++) w.step()
  for (let n = 0; n < P; n++) if (w.of.made[n] > made0[n]) madeAt[n] = t + 1
}
const d = Array.from(dd, (v, a) => dn[a] ? v / dn[a] : 0); let Ed = 0, N = 0; for (let a = 0; a < AG; a++) { Ed += dd[a]; N += dn[a] } Ed /= N
let joint = 0; const pairC = new Float64Array(W * W), pairN = new Float64Array(W * W); const Edw = new Float64Array(W), Ndw = new Float64Array(W)
for (const rec of recs) { let v = 1; for (let i = 0; i < W; i++) if (rec[i] >= 0) { v *= d[rec[i]]; Edw[i] += d[rec[i]]; Ndw[i]++ } joint += v
  for (let i = 0; i < W; i++) if (rec[i] >= 0) for (let j = i + 1; j < W; j++) if (rec[j] >= 0) { pairC[i * W + j] += d[rec[i]] * d[rec[j]]; pairN[i * W + j]++ } }
joint /= recs.length; let ind = 1, cum = 0; for (let i = 0; i < W; i++) if (Ndw[i]) ind *= Edw[i] / Ndw[i]
for (let i = 0; i < W; i++) for (let j = i + 1; j < W; j++) if (pairN[i * W + j]) { const mi = Edw[i] / Ndw[i], mj = Edw[j] / Ndw[j]; cum += (pairC[i * W + j] / pairN[i * W + j] - mi * mj) / (mi * mj) }
console.log('P(all 48 dark)', (none / pts).toFixed(5), ' joint ages', joint.toFixed(5), ' pair ages', (ind * Math.exp(cum)).toFixed(5), ' independent ages', ind.toFixed(5), ' E[d]^24', (Ed ** W).toFixed(5))
console.log('d by age', d.map(x => x.toFixed(4)).join(' '))

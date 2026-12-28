// rays: how much of a point's 48-cell darkness (vs11) is its neighbours' creation ages. For a point that made nothing in MAXA ticks, the
// two cells each neighbour m gives it (the arrival from m after E, and m's block cell a step on at the start) read by m's own age:
// a mixture over m's age of independent cells, against the measured joint, per way and over all 48
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 100), MAXA = +(process.env.MAXA ?? 8), AG = 9
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } })
const { P, W, across, opposite } = w.space; w.run(SET); const np = w.lowered.passes.length
const madeAt = new Int32Array(P).fill(-999)
// per neighbour age a: count, arr lit, blk lit, both
const S = Array.from({ length: AG }, () => [0, 0, 0, 0]); let pts = 0, none = 0; const one = new Float64Array(2 * W)
for (let t = 0; t < T; t++) {
  const A0 = Uint8Array.from(w.of.active as any); w.step(); const A1 = Uint8Array.from(w.of.active as any)
  for (let n = 0; n < P; n++) { if (t - madeAt[n] < MAXA) continue; pts++; let any = 0
    for (let d = 0; d < W; d++) { const r = n * W + d, x = across[r]; if (x < 0) continue; const m = Math.floor(x / W), a = Math.min(AG - 1, t - madeAt[m]), ar = A1[r], bl = A0[opposite[x]]
      const s = S[a]; s[0]++; s[1] += ar; s[2] += bl; s[3] += ar & bl; one[d] += ar; one[W + d] += bl; any |= ar | bl }
    none += any ? 0 : 1 }
  const made0 = Float64Array.from(w.of.made as any); for (let i = 1; i < np; i++) w.step()
  for (let n = 0; n < P; n++) if (w.of.made[n] > made0[n]) madeAt[n] = t + 1
}
let N = 0, pa = 0, pb = 0, pab = 0, mixDD = 0; for (const s of S) N += s[0]
for (let a = 0; a < AG; a++) { const s = S[a]; if (!s[0]) continue; const wa = s[0] / N, ra = s[1] / s[0], rb = s[2] / s[0], rab = s[3] / s[0]
  pa += wa * ra; pb += wa * rb; pab += wa * rab; mixDD += wa * (1 - ra) * (1 - rb)
  console.log('neighbour age', a, 'share', wa.toFixed(4), 'arr', ra.toFixed(4), 'blk', rb.toFixed(4), 'both/(arr blk)', (rab / Math.max(1e-9, ra * rb)).toFixed(3)) }
const DD = 1 - pa - pb + pab
console.log('per way: both lit / product', (pab / (pa * pb)).toFixed(4), 'mixture over the neighbour\'s age', ((1 - pa - pb + mixDD - (1 - pa) * (1 - pb) + pa * pb) / (pa * pb)).toFixed(4))
let prod = 1; for (let i = 0; i < 2 * W; i++) prod *= 1 - one[i] / pts
console.log('P(all 48 dark)/prod', (none / pts / prod).toFixed(4), ' per-way joint ^24 / prod^24', ((DD / ((1 - pa) * (1 - pb))) ** W).toFixed(4), ' neighbour-age mixture ^24', ((mixDD / ((1 - pa) * (1 - pb))) ** W).toFixed(4))

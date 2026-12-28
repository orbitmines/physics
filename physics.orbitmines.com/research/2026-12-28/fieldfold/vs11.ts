// rays: the pairs inside a point's 48 cells (24 arrivals after E, 24 block cells a step on at the start), for points that made no rays
// in the last 8 ticks, by the angle between the two ways (offset dot product); and the second-order cumulant sum against the measured
// P(all dark) / product
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 100), MAXA = +(process.env.MAXA ?? 8)
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } })
const { P, W, across, opposite, offset } = w.space; w.run(SET); const np = w.lowered.passes.length
const dot = (a: number, b: number) => offset[a * 3] * offset[b * 3] + offset[a * 3 + 1] * offset[b * 3 + 1] + offset[a * 3 + 2] * offset[b * 3 + 2]
const madeAt = new Int32Array(P).fill(-999), cells = new Uint8Array(2 * W)
const one = new Float64Array(2 * W), two = new Float64Array(4 * W * W); let pts = 0, none = 0, noA = 0, noB = 0
for (let t = 0; t < T; t++) {
  const A0 = Uint8Array.from(w.of.active as any); w.step(); const A1 = Uint8Array.from(w.of.active as any)
  for (let n = 0; n < P; n++) { if (t - madeAt[n] < MAXA) continue; pts++
    for (let d = 0; d < W; d++) { const r = n * W + d, x = across[r]; cells[d] = A1[r]; cells[W + d] = x < 0 ? 0 : A0[opposite[x]] }
    let any = 0, a = 0, b = 0; for (let i = 0; i < 2 * W; i++) { one[i] += cells[i]; any |= cells[i]; if (i < W) a |= cells[i]; else b |= cells[i] }
    none += any ? 0 : 1; noA += a ? 0 : 1; noB += b ? 0 : 1
    for (let i = 0; i < 2 * W; i++) if (cells[i]) for (let j = 0; j < 2 * W; j++) if (cells[j] && j !== i) two[i * 2 * W + j]++ }
  const made0 = Float64Array.from(w.of.made as any); for (let i = 1; i < np; i++) w.step()
  for (let n = 0; n < P; n++) if (w.of.made[n] > made0[n]) madeAt[n] = t + 1
}
const cls: Record<string, [number, number]> = {}; let cum = 0, cumA = 0, cumB = 0, prod = 1, prodA = 1, prodB = 1
for (let i = 0; i < 2 * W; i++) { const pi = one[i] / pts; prod *= 1 - pi; if (i < W) prodA *= 1 - pi; else prodB *= 1 - pi
  for (let j = i + 1; j < 2 * W; j++) { const pj = one[j] / pts, pij = two[i * 2 * W + j] / pts, C = pij - pi * pj, c = C / ((1 - pi) * (1 - pj)); cum += c; if (i < W && j < W) cumA += c; if (i >= W && j >= W) cumB += c
    const k = `${i < W ? 'arr' : 'blk'}-${j < W ? 'arr' : 'blk'} dot ${dot(i % W, j % W)}`; const v = cls[k] ??= [0, 0]; v[0] += pij / (pi * pj); v[1]++ } }
for (const k of Object.keys(cls).sort()) console.log(k.padEnd(22), (cls[k][0] / cls[k][1]).toFixed(4), 'pairs', cls[k][1])
console.log('points', pts, 'P(no arrival)/prod', (noA / pts / prodA).toFixed(4), 'exp(cum)', Math.exp(cumA).toFixed(4))
console.log('P(no block)/prod', (noB / pts / prodB).toFixed(4), 'exp(cum)', Math.exp(cumB).toFixed(4))
console.log('P(all 48 dark)/prod', (none / pts / prod).toFixed(4), 'exp(cum)', Math.exp(cum).toFixed(4))

// "More vacuum near mass" (the critic's W36 lead; memory more-vacuum-near-mass): the points a point stands for (`density`, what is
// folded into it) and the lit share, by shell round one held body at the centre, against its twin (the same box, seed and start, no body).
// THEORY (default G), B (bright), L (box), ENDS, T0..TT averaged, SEEDS, OUT.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const here = join(import.meta.dirname, '../../..')
const { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const theory = read.theory(readFileSync(process.env.THEORY ?? join(here, 'physics/theories/G.ray'), 'utf8'))
const L = +(process.env.L ?? 24), T0 = +(process.env.T0 ?? 100), TT = +(process.env.TT ?? 300), b = process.env.B ?? '.02', ends = process.env.ENDS ?? 'open'
const seeds = (process.env.SEEDS ?? '1,2').split(',').map(Number), RB = Math.floor(L / 2)
const run = (seed, body) => {
  const w = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: [ends, ends, ends] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' }, sources: body ? [{ points: { at: ['0,0,0'] }, bright: b }] : [] })
  const s = w.space, P = s.P, W = s.W, sh = new Int32Array(P); for (let n = 0; n < P; n++) sh[n] = Math.min(RB, Math.round(Math.hypot(s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2]) / s.step))
  const n = new Float64Array(RB + 1), dens = new Float64Array(RB + 1), lit = new Float64Array(RB + 1), alive = new Float64Array(RB + 1); let k = 0
  for (let p = 0; p < P; p++) n[sh[p]]++
  w.run(T0); for (let t = T0; t < TT; t += 2) { w.run(2); k++
    for (let p = 0; p < P; p++) { const into = w.of.into[p]; if (into < 0) { alive[sh[p]]++; dens[sh[p]] += w.of.density[p] } let l = 0; for (let d = 0; d < W; d++) l += w.of.active[p * W + d]; lit[sh[p]] += l / W } }
  return { n: [...n], dens: [...dens].map(x => x / k), alive: [...alive].map(x => x / k), lit: [...lit].map(x => x / k) } }
const out = { b, L, ends, T0, TT, seeds, body: seeds.map(s => run(s, true)), twin: seeds.map(s => run(s, false)) }
writeFileSync(process.env.OUT, JSON.stringify(out))
const m = (arr, f) => arr[0][f].map((_, i) => arr.reduce((x, r) => x + r[f][i], 0) / arr.length)
const [bd, td, ba, ta, bl, tl, n] = [m(out.body, 'dens'), m(out.twin, 'dens'), m(out.body, 'alive'), m(out.twin, 'alive'), m(out.body, 'lit'), m(out.twin, 'lit'), out.body[0].n]
console.log(`b ${b}: shell, points, density held a live point body/twin, live points body/twin, lit share body/twin`)
for (let i = 0; i <= RB; i++) console.log(i, n[i], (bd[i] / Math.max(1, ba[i])).toFixed(3), (td[i] / Math.max(1, ta[i])).toFixed(3), (ba[i] / n[i]).toFixed(3), (ta[i] / n[i]).toFixed(3), (bl[i] / n[i]).toFixed(4), (tl[i] / n[i]).toFixed(4))

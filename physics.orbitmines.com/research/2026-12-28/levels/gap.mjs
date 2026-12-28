// where the rays and the field part under own-ways creation: at /2's pass in the settled rays, the actual share of dark lines and of
// points that fire, against the field's mean-field formula fed the rays' own global densities (HERE, TH)
import { readFileSync } from 'node:fs'
const here = process.env.HERE, { read } = await import(here + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(here + '/physics/World.ts')
const th = read.theory(readFileSync(here + `/physics/theories/${process.env.TH}.ray`, 'utf8'))
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [12, 12, 12], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' }, sources: [] })
const sp = w.space, W = sp.W, P = sp.P, op = sp.opposite, ac = sp.across, ci = th.rules.findIndex(r => r.id === '/2' || r.id === '/M.2')
w.run(100)
const acc = { lines: 0, dl: 0, d0: 0, d1: 0, pts: 0, fired: 0, made: 0, rho0: 0, rho: 0, ways: 0, mf: 0, mfl: 0, blk: 0, blkmf: 0 }
for (let t = 0; t < 60; t++) {
  for (let i = 0; i < ci; i++) w.step()
  const was = w.of.was, act = w.of.active, there = w.of.there
  let r0 = 0, r1 = 0, nw = 0
  for (let r = 0; r < P * W; r++) if (ac[r] >= 0 && there[Math.floor(r / W)]) { nw++; r0 += was[r] ? 1 : 0; r1 += act[r] ? 1 : 0 }
  const p0 = r0 / nw, p1 = r1 / nw
  // per point: lines, dark-as-began-and-still, blocked
  const before = w.count('active')
  for (let n = 0; n < P; n++) { if (!there[n] || w.of.source[n] >= 0) continue; acc.pts++
    let any = 0, ok = 1, L = 0
    for (let d = 0; d < W; d++) { const r = n * W + d, b = op[r]; if (r >= b) continue; L++; acc.lines++
      const dk0 = !was[r] && !was[b], dk1 = !act[r] && !act[b]; if (dk0) acc.d0++; if (dk1) acc.d1++
      if (dk0 && dk1) { acc.dl++; any = 1; for (const x of [r, b]) { const q = ac[x]; if (q >= 0 && there[Math.floor(q / W)] && was[op[q]]) ok = 0 } } }
    if (any && ok) acc.fired++
    if (any && !ok) acc.blk++
    // the field's formula, fed the global densities: dl = (1-p0)^2 (1-p1)^2; a line blocks where either way a step on was lit, t = (1-p0)
    const dl = (1 - p0) ** 2 * (1 - p1) ** 2, tt = (1 - p0) ** 2; let all = 1, none = 1
    for (let k = 0; k < L; k++) { all *= 1 - dl * (1 - tt); none *= 1 - dl }
    acc.mf += all - none; acc.mfl += L * dl }
  w.step(); acc.made += w.count('active') - before
  for (let i = ci + 1; i < w.lowered.passes.length; i++) w.step()
  acc.rho0 += p0; acc.rho += p1; acc.ways += nw
}
const T = 60
console.log(process.env.TH, JSON.stringify({ rho0: (acc.rho0 / T).toFixed(4), rhoAt2: (acc.rho / T).toFixed(4), darkLine: (acc.dl / acc.lines).toFixed(4), darkLineMF: (acc.mfl / acc.lines).toFixed(4), dark0: (acc.d0 / acc.lines).toFixed(4), dark1: (acc.d1 / acc.lines).toFixed(4), fired: (acc.fired / acc.pts).toFixed(4), firedMF: (acc.mf / acc.pts).toFixed(4), blocked: (acc.blk / acc.pts).toFixed(4), madePerWay: (acc.made / acc.ways).toFixed(5) }))

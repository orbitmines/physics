// Direct count on the real kernel (rays, XOR: /t carries polarity, first lit to first dark): settle the vacuum TT ticks under the
// reading, tag one lit ray a point (polarity -1, the rest +1), run /t alone once, and find the tag: the share of tags off their way and
// off their heading (EVEN24 has two ways a heading along each axis), and the gross trades a point fires (TCOUNT on took[n W]) per lit ray.
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed', { read } = await import(E + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(E + '/physics/World.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/${process.env.TH ?? 'XOR'}.ray`, 'utf8')), N = +(process.env.N ?? 16), TT = +(process.env.TT ?? 60), REP = +(process.env.REP ?? 5)
const mkW = (): any => new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 7, start: { lit: '.197869' }, sources: [] } as any)
const w: any = mkW(); (globalThis as any).process.env.TCOUNT = '1'; const c: any = mkW(); delete (globalThis as any).process.env.TCOUNT
const s = w.space, W = s.W, P = s.P, act = c.of.active, pol = c.of.polarity ?? new Int32Array(c.of.active.length), took = c.of.took, tp = w.rules.findIndex((r: any) => r.id === '/t')
let tags = 0, offWay = 0, offHead = 0, trades = 0, lit = 0, rhoS = 0
for (let rep = 0; rep < REP; rep++) {
  w.run(rep ? 7 : TT); c.load(w.save())
  const tag = new Int32Array(P).fill(-1)
  for (let n = 0; n < P; n++) { const on: number[] = []; for (let d = 0; d < W; d++) if (act[n * W + d] > 0 && s.across[n * W + d] >= 0) on.push(d)
    for (let d = 0; d < W; d++) pol[n * W + d] = 1; lit += on.length; if (!on.length) continue; const d = on[(n * 7 + rep * 13) % on.length]; pol[n * W + d] = -1; tag[n] = d; took[n * W] = 0 }
  let a = 0, v = 0; for (let r = 0; r < act.length; r++) if (s.across[r] >= 0) { a += act[r] > 0 ? 1 : 0; v++ } rhoS += a / v
  for (let n = 0; n < P; n++) took[n * W] = 0
  c.only(tp)
  for (let n = 0; n < P; n++) { trades += took[n * W]; if (tag[n] < 0) continue; let e = -1; for (let d = 0; d < W; d++) if (act[n * W + d] > 0 && pol[n * W + d] === -1) e = d
    if (e < 0) continue; tags++; const d = tag[n]; if (e !== d) offWay++; if (s.offset[e * 3] !== s.offset[d * 3] || s.offset[e * 3 + 1] !== s.offset[d * 3 + 1] || s.offset[e * 3 + 2] !== s.offset[d * 3 + 2]) offHead++ }
  for (let n = 0; n < P; n++) took[n * W] = 0 }
console.log(JSON.stringify({ TREAD: process.env.TREAD ?? 'R0', rho: +(rhoS / REP).toFixed(4), tags, offWay: +(offWay / tags).toFixed(4), offHeading: +(offHead / tags).toFixed(4), raysMovedPerLitRay: +(2 * trades / lit).toFixed(4), tradesPerPoint: +(trades / P / REP).toFixed(4) }))

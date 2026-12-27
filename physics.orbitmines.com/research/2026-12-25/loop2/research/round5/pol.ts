// F2(a): a steady + sender under darkc in an open box (the faces absorb): the field's net polarity against r, at its plateau, less a twin.
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + `/physics/theories/${process.env.TH ?? 'XOR'}.ray`, 'utf8')), L = +(process.env.L ?? 33), b = process.env.B ?? '.1'
const mk = (bb: string) => { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['open', 'open', 'open'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: [{ name: 'S', points: { at: ['0,0,0'] }, bright: bb, polarity: '1', charge: '1' }] } as any); return { w, f: new Field(w, true) } }
const A = mk(b), O = mk('0'), sp = A.w.space, W = sp.W, P = sp.P, pol = A.f.species.map((s: any) => s.kind.polarity ?? 0)
const prof = (X: any) => { const NB = 17, v = new Float64Array(NB), c = new Float64Array(NB)
  for (let n = 0; n < P; n++) { const r = Math.hypot(sp.at[n * 3], sp.at[n * 3 + 1], sp.at[n * 3 + 2]); if (r > 16.5) continue; const k = Math.round(r); let q = 0
    for (let d = 0; d < W; d++) A.f.species.forEach((s: any, i: number) => { if (pol[i]) q += pol[i] * X.f.of[s.name][n * W + d] }); v[k] += q; c[k]++ } return Array.from(v, (x, k) => c[k] ? x / c[k] : 0) }
let last: number[] = [], t = 0
for (; t < 800; t += 20) { A.f.run(20); O.f.run(20); const a = prof(A), o = prof(O), v = a.map((x, k) => x - o[k]); if (last.length && v.slice(1, 15).every((x, k) => Math.abs(x - last[k + 1]) <= .003 * Math.abs(x) + 1e-12)) { last = v; break } last = v }
console.log(JSON.stringify({ TH: process.env.TH ?? 'XOR', LAND: process.env.LAND ?? 'merge', b: +b, plateau: t + 20, r: [...Array(17).keys()], pol: last.map(x => +x.toExponential(4)) }))

// F5(a): the settled vacuum's mean heading (radial drift) and lit excess round a held dim body, field F64, at the plateau.
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wt8/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8')), L = +(process.env.L ?? 32), b = process.env.B ?? '.004'
const mk = (bb: string) => { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: [{ name: 'S', points: { at: ['0,0,0'] }, bright: bb }] } as any); return { w, f: new Field(w, true) } }
const A = mk(b), O = mk('0'), sp = A.w.space, W = sp.W, P = sp.P
const un = Array.from({ length: W }, (_, d) => { const o = [0, 1, 2].map(j => sp.offset[d * 3 + j]), l = Math.hypot(...o) || 1; return o.map(c => c / l) })
const prof = (X: any) => { const NB = 17, v = new Float64Array(NB), e = new Float64Array(NB), c = new Float64Array(NB)
  for (let n = 0; n < P; n++) { const x = sp.at[n * 3], y = sp.at[n * 3 + 1], z = sp.at[n * 3 + 2], r = Math.hypot(x, y, z); if (r < .5 || r > 16.5) continue; const k = Math.round(r)
    let hr = 0, l = 0; for (let d = 0; d < W; d++) { let q = 0; for (const s of X.f.species) q += X.f.of[s.name][n * W + d]; l += q; hr += q * (un[d][0] * x + un[d][1] * y + un[d][2] * z) / r }
    v[k] += hr; e[k] += l; c[k]++ } return { v, e, c } }
let last: number[] = []
for (let t = 0; t < 600; t += 20) { A.f.run(20); O.f.run(20); const a = prof(A), o = prof(O), v = Array.from(a.v, (x, k) => a.c[k] ? (x - o.v[k]) / a.c[k] : 0)
  if (last.length && v.slice(2, 16).every((x, k) => Math.abs(x - last[k + 2]) <= .003 * Math.abs(x) + 1e-14)) { last = v; console.error('plateau at', t + 20); break } last = v }
const a = prof(A), o = prof(O)
console.log(JSON.stringify({ b: +b, L, r: [...Array(17).keys()], drift: Array.from(a.v, (x, k) => a.c[k] ? +((x - o.v[k]) / a.c[k]).toExponential(4) : 0), excess: Array.from(a.e, (x, k) => a.c[k] ? +((x - o.e[k]) / a.c[k]).toExponential(4) : 0) }))

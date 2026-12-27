// Polarity from one sender (Q rules, field): Σp over the box against time (conserved: it can only leave by the open ends), and the
// radial profiles of p excess, of count excess, and of the radial flux of p (Σ p·kind × way·r̂) at the plateau, against a twin without the sender.
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/XOR+XOR.ray', 'utf8')), L = +(process.env.L ?? 28), T = +(process.env.T ?? 200), ENDS = (process.env.ENDS ?? 'open,open,open').split(',')
const mk = (src: boolean) => new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ENDS }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: src ? [{ name: 'B', points: { at: ['0,0,0'] }, bright: process.env.B ?? '.1', polarity: '1', charge: '1' }] : [] } as any)
const wa: any = mk(true), wb: any = mk(false), fa: any = new Field(wa, true), fb: any = new Field(wb, true), s = wa.space, W = s.W
const sp = fa.species.map((x: any) => ({ n: x.name, p: x.kind.polarity ?? 0, q: x.kind.charge ?? 0 }))
const unit = (d: number) => { const o = [s.offset[d * 3], s.offset[d * 3 + 1], s.offset[d * 3 + 2]], m = Math.hypot(...o) || 1; return o.map(c => c / m) }
const U = [...Array(W).keys()].map(unit)
const tot = () => { let P = 0, Q = 0, N = 0; for (const x of sp) { const A = fa.of[x.n], B = fb.of[x.n]; let a = 0; for (let i = 0; i < A.length; i++) a += A[i] - B[i]; P += a * x.p; Q += a * x.q; N += a } return { P, Q, N } }
const series: any[] = []
for (let t = 1; t <= T; t++) { fa.run(1); fb.run(1); if (t % 20 === 0) series.push({ t, ...tot() }) }
const RB = 14, prof = [...Array(RB)].map(() => ({ n: 0, p: 0, q: 0, c: 0, fp: 0, fq: 0, fc: 0 }))
for (let n = 0; n < s.P; n++) { const x = s.at[n * 3], y = s.at[n * 3 + 1], z = s.at[n * 3 + 2], r = Math.hypot(x, y, z), k = Math.round(r); if (k >= RB || r === 0) continue; const rh = [x / r, y / r, z / r], b = prof[k]; b.n++
  for (let d = 0; d < W; d++) { const cr = U[d][0] * rh[0] + U[d][1] * rh[1] + U[d][2] * rh[2]; for (const sx of sp) { const e = fa.of[sx.n][n * W + d] - fb.of[sx.n][n * W + d]; b.p += e * sx.p; b.q += e * sx.q; b.c += e; b.fp += e * sx.p * cr; b.fq += e * sx.q * cr; b.fc += e * cr } } }
console.log(JSON.stringify({ L, T, ENDS, series, prof: prof.map((b, k) => ({ r: k, p: b.p / b.n, q: b.q / b.n, c: b.c / b.n, fp: b.fp / b.n, fq: b.fq / b.n, fc: b.fc / b.n, shellFp: b.fp, shellFc: b.fc })) }))

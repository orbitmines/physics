// A pulse of +x heading at the box's middle; J(x,t) and the lit excess rho(x,t), twin difference. usage: level L ticks seed
import { box, World, Field, AS_WRITTEN, theoryOf } from './lib.ts'
import { writeFileSync } from 'node:fs'
const [level, Ls, tk, ss] = process.argv.slice(2), L = +Ls, ticks = +tk, seed = +ss, T = 8, eps = 0.6, sig = 2.5
const t0: any = theoryOf(process.env.TH ?? 'G'); const CH = process.env.CH ?? 'head'; const drop = (process.env.DROP ?? '').split(',').filter(Boolean); const TH = drop.length ? { ...t0, rules: t0.rules.filter((r: any) => !drop.includes(r.id)) } : t0
const mk = () => new World({ ...box(4).setup, theory: TH, space: { geometry: 'EVEN24', size: [L, T, T], ends: ['closed', 'closed', 'closed'] }, seed } as any)
const A: any = mk(), sp = A.space, P = sp.P, W = sp.W, ux = Float64Array.from({ length: W }, (_, d) => sp.unit[d * 3] / 256)
const xs = Int32Array.from({ length: P }, (_, n) => Math.round(sp.at[n * 3])), x0 = Math.min(...xs)
let FA: any, FB: any, B: any
if (level === 'rays') { A.run(40); B = mk(); B.load(A.save()) } else { FA = new Field(A); FA.run(40); B = mk(); FB = new Field(B); FB.load(FA.save()) }
const arr = (o: any) => level === 'rays' ? o.of.active : o.of.f0
{ let h = (seed * 2654435761 + 7) >>> 0; const coin = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296 }
  const a = arr(level === 'rays' ? B : FB)
  for (let n = 0; n < P; n++) { const x = xs[n] - x0 - L / 2, c = eps * Math.exp(-x * x / (2 * sig * sig))
    for (let d = 0; d < W; d++) { if (ux[d] <= 0) continue; const r = n * W + d, o = sp.opposite[r]
      if (CH === 'pol') continue
      if (level === 'field') { const mv = c * a[o]; a[o] -= mv; a[r] += mv } else if (!a[r] && a[o] && coin() < c) { a[r] = 1; a[o] = 0 } }
    if (CH === 'pol') for (let d = 0; d < W; d++) { const r = n * W + d
      if (level === 'rays') { if (B.of.active[r] && B.of.polarity[r] < 0 && coin() < c) B.of.polarity[r] = 1 }
      else { const sp2 = FB.species, ip = sp2.findIndex((q: any) => q.kind.polarity === 1), im = sp2.findIndex((q: any) => q.kind.polarity === -1); const mv = c * FB.of['f' + im][r]; FB.of['f' + im][r] -= mv; FB.of['f' + ip][r] += mv } } } }
const J: number[][] = [], R: number[][] = []
const prof = (o: any) => { const j = new Float64Array(L), r = new Float64Array(L)
  if (CH === 'pol') { for (let n = 0; n < P; n++) { const x = xs[n] - x0; for (let d = 0; d < W; d++) { const q = n * W + d; j[x] += level === 'rays' ? (o.of.active[q] ? o.of.polarity[q] : 0) : o.species.reduce((s: number, sp: any, i: number) => s + (sp.kind.polarity ?? 0) * o.of['f' + i][q], 0) } } return [j, r] }
  const a = arr(o); for (let n = 0; n < P; n++) { const x = xs[n] - x0; for (let d = 0; d < W; d++) { const v = a[n * W + d]; j[x] += v * ux[d]; r[x] += v } } return [j, r] }
for (let t = 0; t <= ticks; t++) { const [ja, ra] = prof(level === 'rays' ? A : FA), [jb, rb] = prof(level === 'rays' ? B : FB); J.push([...jb].map((v, i) => (v - ja[i]) / (T * T))); R.push([...rb].map((v, i) => (v - ra[i]) / (T * T)))
  if (level === 'rays') { A.run(1); B.run(1) } else { FA.run(1); FB.run(1) } }
writeFileSync(`pulse/${process.env.TAG ?? ''}${level}_${drop.join('') .replace(/\//g, 'x') || 'all'}_${seed}.json`, JSON.stringify({ J, R }))

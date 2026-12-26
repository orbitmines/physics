// Linear response of the settled vacuum to a plane-wave bias along x, twin method: same seed, same coins, one perturbed.
// usage: node disp.ts level(rays|field) channel(lit|head) L m eps seed settle ticks [readings-json]
import { box, World, Field, AS_WRITTEN, theoryOf } from './lib.ts'
const [level, channel, Ls, ms, es, ss, st, tk, rj] = process.argv.slice(2)
const L = +Ls, m = +ms, eps = +es, seed = +ss, settle = +st, ticks = +tk, T = +(process.env.T ?? 8)
const readings = rj ? { ...AS_WRITTEN, ...JSON.parse(rj) } : AS_WRITTEN
const TH = (() => { const t: any = theoryOf(process.env.TH ?? 'G'); const drop = (process.env.DROP ?? '').split(',').filter(Boolean); return drop.length ? { ...t, rules: t.rules.filter((r: any) => !drop.includes(r.id)) } : t })()
const mk = () => new World({ ...box(4).setup, theory: TH, space: { geometry: process.env.GEO ?? 'EVEN24', size: [L, T, T], ends: ['closed', 'closed', 'closed'], ...(process.env.FINE ? { fine: +process.env.FINE } : {}) }, readings, seed } as any)
const A: any = mk(), sp = A.space, P = sp.P, W = sp.W
const ux = Float64Array.from({ length: W }, (_, d) => sp.unit[d * 3] / 256), uy = Float64Array.from({ length: W }, (_, d) => sp.unit[d * 3 + 1] / 256)
const xs = Int32Array.from({ length: P }, (_, n) => Math.round(sp.at[n * 3]))
const x0 = Math.min(...xs), k = 2 * Math.PI * m / L, cs = Float64Array.from({ length: P }, (_, n) => Math.cos(k * (xs[n] - x0))), sn = Float64Array.from({ length: P }, (_, n) => Math.sin(k * (xs[n] - x0)))
const pol = TH.carried?.includes('polarity'); let sgn: number[] = []
let FA: any, FB: any, B: any
if (level === 'rays') { A.run(settle); B = mk(); B.load(A.save()) } else { FA = new Field(A); FA.run(settle); B = mk(); FB = new Field(B); FB.load(FA.save()) }
if (level === 'field' && pol) sgn = FA.species.map((s: any) => s.kind.polarity ?? 0)
const lit = level === 'rays' ? (w: any) => w.of.active : (f: any) => { if (f.species.length === 1) return f.of.f0; const a = new Float64Array(P * W); for (const sp of f.species) { const x = f.of[sp.name]; for (let r = 0; r < P * W; r++) a[r] += x[r] } return a }
const get = (o: any) => { const a = lit(o); let rc = 0, rs = 0, jc = 0, js = 0, tot = 0
  for (let n = 0; n < P; n++) { let r = 0, j = 0; for (let d = 0; d < W; d++) { const v = a[n * W + d]; r += v; j += v * ux[d] } rc += r * cs[n]; rs += r * sn[n]; jc += j * cs[n]; js += j * sn[n]; tot += r }
  let pc = 0, ps = 0; const W0 = level === 'rays' ? o.of : o.world.of
  for (let n = 0; n < P; n++) { const v = level === 'rays' ? (W0.into[n] < 0 ? W0.density[n] : 0) : o.of.space[n]; pc += v * cs[n]; ps += v * sn[n] }
  let qc = 0, qs = 0, qjc = 0, qjs = 0
  if (pol) for (let n = 0; n < P; n++) { let q = 0, qj = 0; for (let d = 0; d < W; d++) { const r = n * W + d, v = level === 'rays' ? (o.of.active[r] ? o.of.polarity[r] : 0) : sgn.reduce((a: number, sg: number, i: number) => a + sg * o.of['f' + i][r], 0); q += v; qj += v * ux[d] } qc += q * cs[n]; qs += q * sn[n]; qjc += qj * cs[n]; qjs += qj * sn[n] }
  let yc = 0, ys = 0, qyc = 0, qys = 0
  for (let n = 0; n < P; n++) { let j = 0, qj = 0; for (let d = 0; d < W; d++) { const r = n * W + d, v = a[r]; j += v * uy[d]; if (pol) qj += (level === 'rays' ? (o.of.active[r] ? o.of.polarity[r] : 0) : sgn.reduce((x: number, sg: number, i: number) => x + sg * o.of['f' + i][r], 0)) * uy[d] } yc += j * cs[n]; ys += j * sn[n]; qyc += qj * cs[n]; qys += qj * sn[n] }
  const nrm = 2 / P; return [rc * nrm, rs * nrm, jc * nrm, js * nrm, pc * nrm, ps * nrm, qc * nrm, qs * nrm, qjc * nrm, qjs * nrm, tot / (P * W), yc * nrm, ys * nrm, qyc * nrm, qys * nrm] }
// perturb
{ const o = level === 'rays' ? B : FB, a = lit(o); let h = (seed * 2654435761 + 12345) >>> 0; const coin = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296 }
  const rho = get(level === 'rays' ? A : FA)[10]
  for (let n = 0; n < P; n++) { if (A.of.source[n] >= 0) continue; const c = cs[n]
    if (level === 'field' && channel === 'polt') { const sp2 = FB.species
      for (let d = 0; d < W; d++) { const r = n * W + d, want = Math.sign(c * uy[d]); if (!want) continue
        sp2.forEach((si: any, i: number) => { if (si.kind.polarity !== -want) return; const j = sp2.findIndex((sj: any) => sj.kind.polarity === want && Object.keys(si.kind).every(f => f === 'polarity' || sj.kind[f] === si.kind[f])); const mv = eps * Math.abs(c) * FB.of['f' + i][r]; FB.of['f' + i][r] -= mv; FB.of['f' + j][r] += mv }) }
      continue }
    if (level === 'field' && channel === 'shear') { for (const spc of FB.species) { const a2 = FB.of[spc.name], sh = 1 / FB.species.length; for (let d = 0; d < W; d++) { const r = n * W + d; a2[r] = Math.max(0, a2[r] + eps * c * uy[d] * rho * sh) } } continue }
    if (level === 'rays' && channel === 'polt') { for (let d = 0; d < W; d++) { const r = n * W + d; if (!a[r]) continue; const want = Math.sign(c * uy[d]); if (want && B.of.polarity[r] !== want && coin() < eps * Math.abs(c)) B.of.polarity[r] = want } continue }
    if (level === 'rays' && channel === 'shear') { for (let d = 0; d < W; d++) { if (uy[d] <= 0) continue; const r = n * W + d, o2 = sp.opposite[r]
      if (c > 0 && !a[r] && a[o2] && coin() < eps * c) { a[r] = 1; a[o2] = 0 }
      if (c < 0 && a[r] && !a[o2] && coin() < -eps * c) { a[r] = 0; a[o2] = 1 } } continue }
    if (level === 'field' && (channel === 'pol' || channel === 'polj')) { const sp2 = FB.species
      for (let d = 0; d < W; d++) { const r = n * W + d, want = channel === 'pol' ? Math.sign(c) : Math.sign(c * ux[d]); if (!want) continue
        sp2.forEach((si: any, i: number) => { if (si.kind.polarity !== -want) return; const j = sp2.findIndex((sj: any) => sj.kind.polarity === want && Object.keys(si.kind).every(f => f === 'polarity' || sj.kind[f] === si.kind[f])); const mv = eps * Math.abs(c) * FB.of['f' + i][r]; FB.of['f' + i][r] -= mv; FB.of['f' + j][r] += mv }) }
      continue }
    if (level === 'field') { for (const spc of FB.species) { const a2 = FB.of[spc.name], sh = 1 / FB.species.length; for (let d = 0; d < W; d++) { const r = n * W + d; a2[r] = channel === 'lit' ? a2[r] * (1 + eps * c) : Math.max(0, a2[r] + eps * c * ux[d] * rho * sh) } } continue }
    if (channel === 'pol' || channel === 'polj') {
      if (level === 'field') continue
      for (let d = 0; d < W; d++) { const r = n * W + d; if (!a[r]) continue; const want = channel === 'pol' ? Math.sign(c) : Math.sign(c * ux[d]); if (want && B.of.polarity[r] !== want && coin() < eps * Math.abs(c)) B.of.polarity[r] = want }
      continue }
    if (channel === 'lit') { for (let d = 0; d < W; d++) { const r = n * W + d; if (c > 0 && !a[r] && coin() < eps * c * rho / (1 - rho)) a[r] = 1; if (c < 0 && a[r] && coin() < -eps * c) a[r] = 0 } }
    else for (let d = 0; d < W; d++) { if (ux[d] <= 0) continue; const r = n * W + d, o2 = sp.opposite[r]
      // opposite way at the same point: swap their lit state, which keeps the point's lit count and moves heading along x
      if (c > 0 && !a[r] && a[o2] && coin() < eps * c) { a[r] = 1; a[o2] = 0 }
      if (c < 0 && a[r] && !a[o2] && coin() < -eps * c) { a[r] = 0; a[o2] = 1 } } } }
const out: number[][] = []
for (let t = 0; t <= ticks; t++) { const ga = get(level === 'rays' ? A : FA), gb = get(level === 'rays' ? B : FB); out.push([t, ...gb.slice(0, 10).map((v, i) => v - ga[i]), ga[10], ...gb.slice(11, 15).map((v, i) => v - ga[11 + i])])
  if (level === 'rays') { A.run(1); B.run(1) } else { FA.run(1); FB.run(1) } }
console.log(JSON.stringify({ level, channel, L, m, eps, seed, out }))

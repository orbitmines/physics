/*
 * THE DYNAMICS OF G^XOR AND G^XOR+XOR, LEVEL AGAINST LEVEL. As Dynamics.ts does for G: the rays are run, the field is run from
 * the same start, and what each rule does on the one is set against what it does on the other - one pass of each rule from a
 * start where no way knows of another, how a charge is steered by the polarities beside it, what a ray keeps of its heading
 * through the trades, and the polarity the vacuum takes round a nucleus. Every number is run, none is put in.
 */
import { World, AS_WRITTEN, type Setup } from './World.ts'
import { Field } from './Field.ts'
import { landOf } from './Kernel.ts'
import { equation } from './Reading.ts'
import { read, type Theory } from '../ray/Program.ts'
import type { Found, Step } from './Derivation.ts'

const EVEN = (N: number): Setup['space'] => ({ geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] })
const stat = (v: number[]) => { const m = v.reduce((a, b) => a + b, 0) / v.length, e = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, v.length - 1) / v.length); return { m, e } }
const hash = (seed: number) => { let h = seed >>> 0; return () => { h = (h + 0x6D2B79F5) >>> 0; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const begin = (x: { kernels: { rule: number, run: () => void }[] }) => { for (const k of x.kernels) if (k.rule < 0) k.run() }
/** The two theories, from their text: the runs are made off the files (gen/electro.worker.ts), the theorems off the text kept with them. */
export const theoryOf = (text: string): Theory => read.theory(text)

export type Seen = { name: string, rays: number, err: number, field: number }
export type Pass = { id: string, name: string, seen: Seen[] }
const SEEN = ['N', String.raw`\Sigma p`, String.raw`\Sigma q`, String.raw`J_{x}`]

/** One pass of each rule alone, from a start lit on every way's own coin at a chance varying with place and heading, polarity at a
 * chance varying with place and heading, charge −1/0/+1: N, Σ polarity, Σ charge and the polarity's flux J_x = Σ p o_x. */
export function onePass(theory: Theory, seeds = 24, N = 12): Pass[] {
  const hasQ = theory.carried.includes('charge')
  const setup = (seed: number): Setup => ({ theory, space: EVEN(N), events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed, start: { lit: '0' },
    sources: [{ name: 'A', points: { where: 'x * x + y * y + z * z < .5' }, bright: '.5', polarity: '1', charge: hasQ ? '1' : undefined }] } as Setup)
  const xOf = (s: World['space'], n: number) => s.at[n * 3] / s.step * Math.SQRT2
  const lit = (s: World['space'], r: number) => .25 + .08 * Math.sin(2 * Math.PI * xOf(s, Math.floor(r / s.W)) / N) + .1 * s.unit[(r % s.W) * 3] / 256
  const plus = (s: World['space'], r: number) => .5 + .2 * Math.sin(2 * Math.PI * xOf(s, Math.floor(r / s.W)) / N) + .2 * s.unit[(r % s.W) * 3] / 256
  const qs: [number, number][] = [[-1, .25], [0, .5], [1, .25]]
  const ox = (s: World['space'], r: number) => s.offset[(r % s.W) * 3]
  const obs = (s: World['space'], get: (r: number) => [number, number, number]) => { const o = [0, 0, 0, 0]; for (let r = 0; r < s.P * s.W; r++) { const [n, p, q] = get(r); o[0] += n; o[1] += p; o[2] += q; o[3] += p * ox(s, r) } return o }
  const settle = theory.rules.findIndex(r => /settle/.test(JSON.stringify(r.body))), out: Pass[] = []
  for (let i = 0; i < theory.rules.length; i++) {
    if (i === settle) continue
    const runs: number[][] = []
    for (let seed = 1; seed <= seeds; seed++) { const w = new World(setup(seed * 7919)); begin(w as never); const coin = hash(seed * 2654435761), s = w.space
      for (let r = 0; r < w.of.active.length; r++) { const on = w.of.source[Math.floor(r / s.W)] < 0 && coin() < lit(s, r); w.of.active[r] = on ? 1 : 0; w.of.polarity[r] = on ? (coin() < plus(s, r) ? 1 : -1) : 0
        if (hasQ) { const u = coin(); w.of.charge[r] = on ? (u < .25 ? -1 : u < .75 ? 0 : 1) : 0 } }
      const get = (r: number): [number, number, number] => [w.of.active[r], w.of.active[r] * w.of.polarity[r], hasQ ? w.of.active[r] * w.of.charge[r] : 0]
      const a = obs(s, get); w.pass = i; w.step(); const b = obs(s, get); runs.push(b.map((v, j) => (v - a[j]) / (s.P * s.W))) }
    const f = new Field(new World(setup(1))); begin(f as never); const s = f.world.space
    for (let r = 0; r < f.of.f0.length; r++) { const src = f.world.of.source[Math.floor(r / s.W)] >= 0
      for (const sp of f.species) { const k = sp.kind, pp = k.polarity === 1 ? plus(s, r) : 1 - plus(s, r), qq = hasQ ? qs.find(([q]) => q === k.charge)![1] : 1; f.of[sp.name][r] = src || k.bounced ? 0 : lit(s, r) * pp * qq } }
    const fget = (r: number): [number, number, number] => { let n = 0, p = 0, q = 0; for (const sp of f.species) { const v = f.of[sp.name][r]; n += v; p += v * (sp.kind.polarity ?? 0); q += v * (sp.kind.charge ?? 0) } return [n, p, q] }
    const a = obs(s, fget); f.pass = i; f.step(); const b = obs(s, fget)
    out.push({ id: theory.rules[i].id, name: theory.rules[i].name, seen: SEEN.map((name, j) => { const { m, e } = stat(runs.map(x => x[j])); return { name, rays: m, err: e, field: (b[j] - a[j]) / (s.P * s.W) } }) })
  }
  return out
}

/** Charges steered onto one way all read the same B at their point; the field draws each its own. Sampled on one point of EVEN24,
 * every way lit and signed and charged on its own coin: what lands twice, with B shared against with B drawn for each. */
export type Shared = { rho: number, shared: number, own: number }
export function sharedField(theory: Theory, rho = .25, K = 60000): Shared {
  const w = new World({ theory, space: EVEN(4), events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' }, sources: [] } as Setup), s = w.space, W = s.W
  const U = (d: number) => [s.unit[d * 3], s.unit[d * 3 + 1], s.unit[d * 3 + 2]], coin = hash(12345)
  // as Kernel.ts steered has it, in its whole numbers: the most along the ray, then the most round it, and ways alike in both split evenly
  const target = (d: number, q: number, B: number[]) => { const v = U(d), c = [v[1] * B[2] - v[2] * B[1], v[2] * B[0] - v[0] * B[2], v[0] * B[1] - v[1] * B[0]].map(x => x * q)
    let best = -1e9, side = 0, to = d, ties = 0; for (let e = 0; e < W; e++) { if (e === d) continue; const u = U(e), over = u[0] * c[0] + u[1] * c[1] + u[2] * c[2], along = u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; if (!(over > 0)) continue
      if (along > best || (along === best && over > side)) { best = along; side = over; to = e; ties = 1 } else if (along === best && over === side && Math.floor(coin() * ++ties) === 0) to = e } return to }
  const sample = () => Array.from({ length: W }, () => { if (coin() >= rho) return null; const p = coin() < .5 ? 1 : -1, u = coin(); return { p, q: u < .25 ? -1 : u < .75 ? 0 : 1 } })
  const Bof = (cfg: ReturnType<typeof sample>, d: number) => { const B = [0, 0, 0]; for (let e = 0; e < W; e++) { const x = cfg[e]; if (e !== d && x) { const u = U(e); for (let i = 0; i < 3; i++) B[i] += x.p * u[i] } } return B }
  // what a landing loses of n rays come onto one way: merge keeps one; the landing that keeps charge (Kernel.ts landOf, LANDQ) keeps
  // the fewest that carry what came, m ≥ |Σp|, |Σq|, as odd or even as Σp
  const keeps = landOf(theory) !== 'merge' && theory.carried.includes('polarity') && theory.carried.includes('charge')
  const lose = (n: number, p: number, q: number) => { if (!keeps) return Math.max(0, n - 1); let m = Math.max(Math.abs(p), Math.abs(q)); if ((m - Math.abs(p)) % 2) m++; return n - m }
  let a = 0, b = 0, lit = 0
  for (let k = 0; k < K; k++) { const cfg = sample(), oa = new Array(W).fill(0), ob = new Array(W).fill(0), pa = new Array(W).fill(0), pb = new Array(W).fill(0), qa = new Array(W).fill(0), qb = new Array(W).fill(0)
    for (let d = 0; d < W; d++) { const x = cfg[d]; if (!x) continue; lit++
      const go = (B: number[]) => !x.q ? d : Math.floor(coin() * 256) < Math.floor(Math.hypot(...B)) ? target(d, x.q, B) : d
      const ea = go(Bof(cfg, d)), eb = go(Bof(sample(), d)); oa[ea]++; pa[ea] += x.p; qa[ea] += x.q; ob[eb]++; pb[eb] += x.p; qb[eb] += x.q }
    for (let e = 0; e < W; e++) { if (oa[e]) a += lose(oa[e], pa[e], qa[e]); if (ob[e]) b += lose(ob[e], pb[e], qb[e]) } }
  return { rho, shared: a / lit, own: b / lit }
}

/** How often a charged ray is turned in a pass, by distance from a nucleus: on the rays min(1, |B|) of the B it reads, on the field
 * the turn the field gives over the noise (stp, stm). */
export type Steer = { R: number[], rays: number[], field: number[], raysAll: number, fieldAll: number }
export function steering(theory: Theory, N = 16, T = 50): Steer {
  const setup = (seed = 1): Setup => ({ theory, space: EVEN(N), events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed, start: { lit: '.2' },
    sources: [{ name: 'p', points: { where: 'x * x + y * y + z * z < 2.1' }, bright: '.5', polarity: '1', charge: '1' }] } as Setup)
  const radius = (s: World['space'], n: number, c: number) => Math.round(Math.hypot(...[0, 1, 2].map(i => (s.at[n * 3 + i] - s.at[c * 3 + i]) / s.step * Math.SQRT2)))
  const rr: number[] = [], rc: number[] = [], fr: number[] = [], fc: number[] = []
  for (let seed = 1; seed <= 3; seed++) { const w = new World(setup(seed * 3)); w.run(T); const s = w.space, W = s.W, c = s.index('0,0,0')
    for (let n = 0; n < s.P; n++) for (let d = 0; d < W; d++) { const r = n * W + d; if (!w.of.active[r] || !w.of.charge[r]) continue
      let bx = 0, by = 0, bz = 0; for (let e = 0; e < W; e++) { const o = n * W + e; if (e !== d && w.of.active[o]) { bx += w.of.polarity[o] * s.unit[e * 3]; by += w.of.polarity[o] * s.unit[e * 3 + 1]; bz += w.of.polarity[o] * s.unit[e * 3 + 2] } }
      const R = radius(s, n, c); rr[R] = (rr[R] ?? 0) + Math.min(1, Math.floor(Math.hypot(bx, by, bz)) / 256); rc[R] = (rc[R] ?? 0) + 1 } }
  const f = new Field(new World(setup())); f.run(T); f.pass = theory.rules.findIndex(r => r.id === '/c'); f.step(); const s = f.world.space, W = s.W, c = s.index('0,0,0')
  for (let n = 0; n < s.P; n++) for (let d = 0; d < W; d++) { const r = n * W + d, R = radius(s, n, c); for (const sp of f.species) { const q = sp.kind.charge ?? 0; if (!q) continue
    const v = f.of[sp.name][r]; fr[R] = (fr[R] ?? 0) + v * (q > 0 ? f.of.stp[r] : f.of.stm[r]); fc[R] = (fc[R] ?? 0) + v } }
  const R = Array.from({ length: N / 2 }, (_, k) => k).filter(k => rc[k] && fc[k])
  const all = (a: number[], b: number[]) => R.reduce((x, k) => x + a[k], 0) / R.reduce((x, k) => x + b[k], 0)
  return { R, rays: R.map(k => rr[k] / rc[k]), field: R.map(k => fr[k] / fc[k]), raysAll: all(rr, rc), fieldAll: all(fr, fc) }
}

/** What of the polarity's flux one pass of /t keeps, on the rays and on the field, by density. */
export type Keep = { rho: number, rays: number, err: number, field: number }
export function keeping(theory: Theory, rhos = [.05, .2, .4], seeds = 12, N = 10): Keep[] {
  const ti = theory.rules.findIndex(r => r.id === '/t')
  return rhos.map(rho => {
    const setup = (seed: number): Setup => ({ theory, space: EVEN(N), events: [], readings: AS_WRITTEN, seed, start: { lit: '0' }, sources: [] } as Setup)
    const lit = (s: World['space'], r: number) => rho + .05 * s.unit[(r % s.W) * 3] / 256, plus = (s: World['space'], r: number) => .5 + .4 * s.unit[(r % s.W) * 3] / 256
    const flux = (s: World['space'], p: (r: number) => number) => { let j = 0; for (let r = 0; r < s.P * s.W; r++) j += p(r) * s.offset[(r % s.W) * 3]; return j }
    const runs: number[] = []
    for (let seed = 1; seed <= seeds; seed++) { const w = new World(setup(seed)), s = w.space, coin = hash(seed * 2654435761)
      for (let r = 0; r < w.of.active.length; r++) { const on = coin() < lit(s, r); w.of.active[r] = on ? 1 : 0; w.of.polarity[r] = on ? (coin() < plus(s, r) ? 1 : -1) : 0 }
      const g = (r: number) => w.of.active[r] * w.of.polarity[r], a = flux(s, g); w.pass = ti; w.step(); runs.push(flux(s, g) / a) }
    const f = new Field(new World(setup(1))), s = f.world.space
    for (let r = 0; r < f.of.f0.length; r++) for (const sp of f.species) f.of[sp.name][r] = (sp.kind.bounced || sp.kind.charge ? 0 : 1) * lit(s, r) * (sp.kind.polarity === 1 ? plus(s, r) : 1 - plus(s, r))
    const fp = (r: number) => f.species.reduce((a, sp) => a + (sp.kind.polarity ?? 0) * f.of[sp.name][r], 0), a = flux(s, fp); f.pass = ti; f.step()
    const { m, e } = stat(runs); return { rho, rays: m, err: e, field: flux(s, fp) / a }
  })
}

/** A nucleus that sends one polarity (and charge) into the vacuum, held still: shell by shell, the vacuum's mean polarity per way
 * (and charge), on the field and on the rays (seeds, the last 30 ticks), in a closed box of `box`. R is in places, the numbers of
 * `at`: on EVEN24 a step along an axis is one, along a diagonal √2. */
export type Cloud = { box?: number, R: number[], rho: { rays: number[], field: number[] }, polarity: { rays: number[], field: number[] }, charge?: { rays: number[], field: number[] }, empty: number }
export function cloud(theory: Theory, N = 20, T = 80, seeds = 4): Cloud {
  const hasQ = theory.carried.includes('charge')
  const setup = (nuc: boolean, seed = 1): Setup => ({ theory, space: EVEN(N), events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed, start: { lit: '.2' },
    sources: nuc ? [{ name: 'p', points: { where: 'x * x + y * y + z * z < 2.1' }, bright: '.5', polarity: '1', charge: hasQ ? '1' : undefined }] : [] } as Setup)
  const shells = (s: World['space'], val: (n: number) => number) => { const c = s.index('0,0,0'), sums: number[] = [], cnt: number[] = []
    for (let n = 0; n < s.P; n++) { const r = Math.round(Math.hypot(...[0, 1, 2].map(i => s.at[n * 3 + i] - s.at[c * 3 + i]))); sums[r] = (sums[r] ?? 0) + val(n); cnt[r] = (cnt[r] ?? 0) + 1 }
    return sums.map((v, r) => v / cnt[r]).slice(0, N / 2) }
  const f = new Field(new World(setup(true))); f.run(T); const s = f.world.space, W = s.W
  const fsum = (n: number, k: (x: Record<string, number>) => number) => { let a = 0; for (const sp of f.species) { const c = k(sp.kind); if (c) for (let d = 0; d < W; d++) a += c * f.of[sp.name][n * W + d] } return a / W }
  const o = new Field(new World(setup(false))); o.run(T)
  const empty = o.count() / o.of.f0.length
  const ra: number[] = [], rp: number[] = [], rq: number[] = [], L = 30
  for (let seed = 1; seed <= seeds; seed++) { const w = new World(setup(true, seed * 17)); w.run(T - L)
    for (let t = 0; t < L; t++) { w.run(1)
      const add = (to: number[], v: number[]) => v.forEach((x, r) => to[r] = (to[r] ?? 0) + x / seeds / L)
      add(ra, shells(s, n => { let a = 0; for (let d = 0; d < W; d++) a += w.of.active[n * W + d]; return a / W }))
      add(rp, shells(s, n => { let a = 0; for (let d = 0; d < W; d++) a += w.of.active[n * W + d] * w.of.polarity[n * W + d]; return a / W }))
      if (hasQ) add(rq, shells(s, n => { let a = 0; for (let d = 0; d < W; d++) a += w.of.active[n * W + d] * w.of.charge[n * W + d]; return a / W })) } }
  const R = ra.map((_, r) => r)
  return { box: N, R, empty, rho: { rays: ra, field: shells(s, n => fsum(n, () => 1)) }, polarity: { rays: rp, field: shells(s, n => fsum(n, k => k.polarity ?? 0)) }, ...(hasQ ? { charge: { rays: rq, field: shells(s, n => fsum(n, k => k.charge ?? 0)) } } : {}) }
}

/** `cloud` is read in a box whose walls are twice as far as it is fitted (to a third of the box), `small` in a box of 20, to say how much the walls move it. */
export type Electro = { text: { XOR: string, EM: string }, XOR: { pass: Pass[], keep: Keep[], cloud: Cloud, small?: Cloud }, EM: { pass: Pass[], shared: Shared, steer: Steer, cloud: Cloud, small?: Cloud } }
export function electro(text: { XOR: string, EM: string }): Electro {
  const x = theoryOf(text.XOR), em = theoryOf(text.EM)
  return { text, XOR: { pass: onePass(x), keep: keeping(x), cloud: cloud(x, 36), small: cloud(x, 20) }, EM: { pass: onePass(em), shared: sharedField(em), steer: steering(em), cloud: cloud(em, 36), small: cloud(em, 20) } }
}

// ---- The theorems ----
const f = (x: number, d = 4) => Number(x.toPrecision(d)).toString()
const R = String.raw
const tex = (s: string) => s.replace(/ρ/g, R`\rho `).replace(/Σ/g, R`\sum `).replace(/Π/g, R`\prod `).replace(/√/g, R`\sqrt `).replace(/←/g, R`\leftarrow `).replace(/·/g, R`\cdot `).replace(/−/g, '-').replace(/×/g, R`\times `)
  .replace(/d̂/g, R`\hat{d}`).replace(/ρ̄/g, R`\bar{\rho}`).replace(/↩/g, R`\circlearrowleft`).replace(/ε/g, R`\varepsilon `).replace(/½/g, R`\tfrac{1}{2}`)
/** A rule of these theories as a step, its lines as Reading.ts reads them off. */
const stepOf = (theory: Theory) => { const eq = equation(theory); return (id: string, why: string, work: string[] = []): Step => { const e = eq.find(x => x.rule === id)
  const line = (l: string) => { const c = l.indexOf(': '); return c > 0 ? R`${tex(l.slice(0, c))} \aside{${l.slice(c + 2)}}` : tex(l) }
  return { kind: 'rule', because: `${theory.name} ${id} ${e?.name ?? ''}`.trim(), eq: e ? line(e.lines[0] ?? '') : R`\text{not in this theory}`, says: why, work: [...(e?.lines.slice(1).map(line) ?? []), ...work], notes: [] } } }
const sig = (x: Seen) => Math.abs(x.rays - x.field) < 1e-7 ? 0 : x.err > 0 ? Math.abs(x.rays - x.field) / x.err : Infinity
const rows = (p: Pass) => p.seen.filter(x => Math.abs(x.rays) > 1e-7 || Math.abs(x.field) > 1e-7).map(x => R`\Delta ${x.name}: ${f(x.rays, 3)} \pm ${f(x.err, 1)} \aside{rays}, \quad ${f(x.field, 3)} \aside{field} \quad \paren{${f(sig(x), 2)}\sigma}`)

export function electroTheorems(lv: Electro): Found[] {
  const x = theoryOf(lv.text.XOR), em = theoryOf(lv.text.EM), sx = stepOf(x), se = stepOf(em), out: Found[] = []
  const idsX = x.rules.map(r => r.id), idsE = em.rules.map(r => r.id)
  // one pass, rule by rule
  const sh = lv.EM.shared, ratio = sh.shared / sh.own
  const cEM = lv.EM.pass.find(p => p.id === '/c')?.seen.find(s => s.name === 'N')
  const offX = lv.XOR.pass.filter(p => p.seen.some(s => sig(s) > 3))
  // the steered pass loses what the shared B adds: rays/field should be the sampled ratio, to the rays' own error
  const cOK = !!cEM && Math.abs(cEM.rays / cEM.field - ratio) < Math.max(.01, 3 * cEM.err / Math.abs(cEM.field))
  const offE = lv.EM.pass.filter(p => p.seen.some(s => sig(s) > 3) && !(p.id === '/c' && cOK && p.seen.every(s => s.name === 'N' || sig(s) <= 3)))
  out.push({
    id: 'em.pass', about: R`\Delta\langle n\rangle`, rules: idsE, notes: [], stands: !offX.length && !offE.length,
    asks: 'With a polarity and a charge on every ray, does one pass of each rule do on the rays what the field says?',
    line: R`\Delta\langle n\rangle_{rays} = \Delta F\paren{\rho} \aside{every rule of G^{XOR} and G^{XOR+XOR}, one pass}`,
    says: offX.length || offE.length ? `not yet: ${[...offX, ...offE].map(p => p.id).join(', ')} part` : `every rule, on N, on Σ polarity, on Σ charge and on the polarity's flux, to within the rays' scatter - but the steering, which loses ${f((cEM!.rays / cEM!.field - 1) * 100, 2)}% more on the rays, and that is the one correlation the field leaves out: the rays at a point all read one B`,
    steps: [
      { kind: 'computed', because: 'the start', eq: R`\rho\paren{x, d} = 0.25 + 0.08\sin\frac{2\pi x}{N} + 0.1\,\hat{d}_{x}, \quad P\paren{p = +} = 0.5 + 0.2\sin\frac{2\pi x}{N} + 0.2\,\hat{d}_{x}`, says: 'every way lit on its own coin, its polarity on another, its charge on a third (−, 0, + at ¼, ½, ¼): nothing a rule reads is correlated yet', work: [], notes: [] },
      ...lv.XOR.pass.map(p => sx(p.id, 'one pass alone, rays against the field', rows(p))),
      ...lv.EM.pass.map(p => se(p.id, 'one pass alone, rays against the field', rows(p))),
      { kind: 'computed', because: 'what the steering shares', eq: R`\langle\text{lost}\rangle_{B \text{ one a point}} / \langle\text{lost}\rangle_{B \text{ one a ray}} = ${f(sh.shared, 4)} / ${f(sh.own, 4)} = ${f(ratio, 4)}`,
        says: `one point, every way lit, signed and charged on its own coins at ρ = ${sh.rho}, sampled: two charges steered onto one way land as one, and that happens more where they read the same B than where each reads its own - the field reads each its own`, work: cEM ? [R`\Delta N_{rays} / \Delta N_{field} = ${f(cEM.rays / cEM.field, 4)} \pm ${f(cEM.err / Math.abs(cEM.field), 1)}`] : [], notes: [] },
    ],
  })
  // the steering over the noise
  const st = lv.EM.steer
  out.push({
    id: 'em.steer', about: R`\langle\min\paren{1, |B|}\rangle`, rules: idsE, notes: [], stands: Math.abs(st.fieldAll / st.raysAll - 1) < .05,
    asks: 'A charge turns as often as the polarities beside it add up to. Far from anything they add up to nothing on the mean - is a charge left alone there?',
    line: R`\langle\min\paren{1, |B|}\rangle = \int_{0}^{1}P\paren{|B| > t}\,dt, \quad B \sim \mathcal{N}\paren{\mu, \sigma^{2}}`,
    beneath: [R`${f(st.raysAll, 3)} \aside{rays}, \quad ${f(st.fieldAll, 3)} \aside{field}`],
    says: `no: the vacuum's polarities never add up to nothing on one point, so a charge is turned ${f(st.raysAll * 100, 2)}% of passes on the rays and ${f(st.fieldAll * 100, 2)}% on the field, near the nucleus and far from it alike. A charge does not go straight through the vacuum: it is scattered by it every tick, and only where the nucleus's polarity outweighs the vacuum's noise is the turning one way round`,
    steps: [
      se('/c', 'a charge turns one way round q d̂ × B, as often as |B|, B the sum over the lit ways beside it of their polarity'),
      { kind: 'exact', because: 'B is a sum of the ways beside it', eq: R`B = \sum_{e \ne d}p_{e}n_{e}\hat{e}, \quad p_{e}n_{e} \in \{-1, 0, 1\}`, says: 'a sum of many small parts, each a way on its own', work: [], notes: [] },
      { kind: 'computed', because: 'each way on its own (the one closure)', eq: R`\mu = \sum_{e \ne d}m_{e}\hat{e}, \quad \sigma^{2} = \frac{1}{3}\sum_{e \ne d}\paren{\rho_{e} - m_{e}^{2}}`, says: 'its mean is the field\'s B; its spread is what each way adds of its own, how lit it is less its polarity squared, a third to a direction', work: [], notes: [] },
      { kind: 'computed', because: 'how often it turns', eq: R`\langle\min\paren{1, |B|}\rangle = \int_{0}^{1}\paren{1 - F_{|B|}\paren{t}}dt, \quad F_{|B|}\paren{t} = \Phi\paren{\tfrac{t}{\sigma} - a} - \Phi\paren{-\tfrac{t}{\sigma} - a} - \frac{\phi\paren{\frac{t}{\sigma} - a} - \phi\paren{\frac{t}{\sigma} + a}}{a}, \quad a = \frac{|\mu|}{\sigma}`, says: 'the length of a spread-out vector about a mean (Maxwell\'s, off centre), over six points of Gauss', work: [], notes: [] },
      { kind: 'computed', because: 'where to', eq: R`P\paren{\theta} \propto e^{-k^{2}/2} + k\cos\theta\,\sqrt{2\pi}\,\Phi\paren{k\cos\theta}\,e^{-k^{2}\sin^{2}\theta/2}, \quad k = \frac{|\mu_{\perp}|}{\sigma_{\perp}}`, says: 'which way round B stands about the ray (the part of B across it, a normal projected onto the circle): each angle sends it to the way the rule picks for it, written once for the lattice', work: [], notes: [] },
      { kind: 'computed', because: 'rays against the field, shell by shell round a nucleus', eq: R`\text{turned a pass}`, says: 'by distance from it', work: st.R.map((k, i) => R`R = ${k}: \quad ${f(st.rays[i], 3)} \aside{rays}, \quad ${f(st.field[i], 3)} \aside{field}`), notes: [] },
    ],
  })
  // what a ray keeps of its heading through the trades
  const kp = lv.XOR.keep
  out.push({
    id: 'em.keep', about: R`J_{x}' / J_{x}`, rules: idsX, notes: [], stands: kp.every(k => Math.abs(k.field / k.rays - 1) < .12),
    asks: 'A trade keeps the sum of two headings and each ray keeps its polarity. How much of where the polarity heads does a pass keep?',
    line: R`\kappa = \sum_{N}\frac{N P\paren{N}}{\langle N\rangle}\paren{\lambda_{N} + \frac{1 - \lambda_{N}}{N}}`,
    beneath: kp.map(k => R`\rho = ${k.rho}: \quad ${f(k.rays, 3)} \pm ${f(k.err, 1)} \aside{rays}, \quad ${f(k.field, 3)} \aside{field}`),
    says: `a share that falls with how full a point is, ${kp.map(k => `${f(k.rays, 2)} at ρ = ${k.rho}`).join(', ')}: refraction does not mix a point's polarity over its ways, it mostly keeps it heading where it was. The field said none was kept (every way the point's mix) until this was written in`,
    steps: [
      sx('/t', 'two lit ways for two dark with the same sum, at random, each ray keeping its polarity'),
      { kind: 'exact', because: 'one trade', eq: R`\Delta J = p_{a}\paren{e - a} + p_{b}\paren{f - b} = \paren{p_{a} - p_{b}}\paren{e - a}, \quad a + b = e + f`, says: 'alike rays traded keep the flux exactly; only opposite ones move it', work: [], notes: [] },
      { kind: 'computed', because: 'one point alone, one pass of the trades as the rule makes them', eq: R`\lambda_{N} = \frac{\sum o_{after} \cdot o_{before}}{\sum o_{before}^{2}}`, says: 'the heading a ray keeps through the pass, among N rays at a point: from the trades\' own order, stride and coins', work: [], notes: [] },
      { kind: 'exact', because: 'what no trade takes', eq: R`\sum_{rays}o = P \Rightarrow \text{of what a ray does not keep, } \frac{1}{N} \text{ is its own share of } P`, says: 'the point\'s heading is kept, and a ray is one of its N parts', work: [], notes: [] },
      { kind: 'computed', because: 'over a point lit as its ways are', eq: R`P\paren{N} = \binom{W - 1}{N - 1}\rho^{N - 1}\paren{1 - \rho}^{W - N}`, says: 'a ray\'s point holds N − 1 others, each way on its own', work: [], notes: [] },
    ],
  })
  // the cloud round a nucleus
  // fitted from R = 2 to a third of the box (the walls at half of it), R in places
  const upto = (c: Cloud) => Math.floor((c.box ?? 20) / 3), cl = (c: Cloud, most = upto(c)) => c.R.filter(r => r >= 2 && r <= most && c.polarity.rays[r] > 0)
  const worst = (c: Cloud) => Math.max(...cl(c, 8).map(r => Math.abs(c.polarity.field[r] / c.polarity.rays[r] - 1)))
  const cX = lv.XOR.cloud, cE = lv.EM.cloud, wX = worst(cX), wE = worst(cE)
  // the shape: ln p = a − k ln R − R/ℓ, k and ℓ both fitted (least squares); and with k held at 1 (e^{-R/ℓ}/R, screened) and 0 (e^{-R/ℓ})
  const solve3 = (A: number[][], b: number[]) => { const M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < 3; i++) { let p = i; for (let j = i + 1; j < 3; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < 3; j++) if (j !== i) { const q = M[j][i] / M[i][i]; for (let k = i; k < 4; k++) M[j][k] -= q * M[i][k] } } return M.map((r, i) => r[3] / r[i]) }
  const free = (c: Cloud, lv: 'rays' | 'field' = 'rays') => { const R = cl(c), y = R.map(r => Math.log(c.polarity[lv][r])), X = R.map(r => [1, Math.log(r), r])
    const q = solve3([0, 1, 2].map(i => [0, 1, 2].map(j => X.reduce((t, x) => t + x[i] * x[j], 0))), [0, 1, 2].map(i => X.reduce((t, x, n) => t + x[i] * y[n], 0)))
    return { k: -q[1], l: -1 / q[2], off: Math.sqrt(R.reduce((t, r, n) => t + (y[n] - q[0] - q[1] * Math.log(r) - q[2] * r) ** 2, 0) / R.length) } }
  const fit = (c: Cloud, k: number) => { const R = cl(c), y = R.map(r => Math.log(r ** k * c.polarity.rays[r])), mx = R.reduce((a, b) => a + b, 0) / R.length, my = y.reduce((a, b) => a + b, 0) / R.length
    let sxy = 0, sxx = 0; R.forEach((r, i) => { sxy += (r - mx) * (y[i] - my); sxx += (r - mx) ** 2 }); const b = sxy / sxx, a = my - b * mx
    return { l: -1 / b, off: Math.sqrt(R.reduce((x, r, i) => x + (y[i] - a - b * r) ** 2, 0) / R.length) } }
  const hX = free(cX), hE = free(cE), fX = free(cX, 'field'), fE = free(cE, 'field'), sX = lv.XOR.small, sE = lv.EM.small
  out.push({
    id: 'em.cloud', about: R`\langle p\rangle\paren{R}`, rules: idsE, notes: [], stands: wX < .2 && wE < .25,
    asks: 'A nucleus sends one polarity into the vacuum. Where does the vacuum take it, and do the rays and the field agree?',
    line: R`\langle p\rangle\paren{R} \propto \frac{e^{-R/\ell}}{R^{k}}, \quad k_{XOR} = ${f(hX.k, 2)}, \ \ell_{XOR} = ${f(hX.l, 3)}, \quad k_{XOR+XOR} = ${f(hE.k, 2)}, \ \ell_{XOR+XOR} = ${f(hE.l, 3)} \aside{places, on the rays, box ${cX.box ?? 20}}`,
    beneath: [R`\text{held at } k = 1: \ \ell = ${f(fit(cX, 1).l, 3)}, ${f(fit(cE, 1).l, 3)}, \quad k = 0: \ \ell = ${f(fit(cX, 0).l, 3)}, ${f(fit(cE, 0).l, 3)} \aside{off a line: k free ${f(hX.off, 2)}, ${f(hE.off, 2)}; k = 1 ${f(fit(cX, 1).off, 2)}, ${f(fit(cE, 1).off, 2)}; k = 0 ${f(fit(cX, 0).off, 2)}, ${f(fit(cE, 0).off, 2)}}`],
    says: `the vacuum takes on the nucleus's polarity in a cloud that falls off over a few places, as 1/R^k cut off past ℓ${[hX, hE].every(h => h.k > 0 && h.k < 1) ? ', k between a plain e^{-R/ℓ} (0) and a screened field\'s e^{-R/ℓ}/R (1)' : ''}, and each level agrees on it within ${f(wX * 100, 2)}% (G^XOR) and ${f(wE * 100, 2)}% (G^XOR+XOR) from R = 2 to 8. The range is not one number: with k held at 1 it is ${f(fit(cX, 1).l, 3)} and ${f(fit(cE, 1).l, 3)} places${sX && sE ? `, and in a box of ${sX.box ?? 20}, its walls at ${(sX.box ?? 20) / 2} and fitted to R = ${upto(sX)}, ${f(fit(sX, 1).l, 3)} and ${f(fit(sE, 1).l, 3)}: the box sets it as much as the rules do` : ''}. With a charge on the rays the cloud is tighter: the charges the nucleus sends are turned round it, and the vacuum's noise turns them every pass`,
    steps: [
      sx('/S.1', 'the nucleus sends its own polarity out of every way'),
      sx('/M.1', 'opposite ones meeting are gone; alike ones turn back'),
      sx('/M.2', 'the vacuum makes rays in opposite pairs: it adds no polarity of its own'),
      { kind: 'computed', because: `held still, the vacuum settled round it, in a closed box of ${cX.box ?? 20} (R in places: an axis step is one, a diagonal one √2)`, eq: R`\langle p\rangle\paren{R} = \frac{1}{W}\sum_{d}\langle p\,n\rangle\paren{R, d}`, says: `shell by shell; the empty vacuum is ρ = ${f(cX.empty, 4)} on the field. Fitted with k free on the field: k = ${f(fX.k, 2)}, ℓ = ${f(fX.l, 3)} (G^XOR), k = ${f(fE.k, 2)}, ℓ = ${f(fE.l, 3)} (G^XOR+XOR)`, work: [
        ...cl(cX, 9).map(r => R`G^{XOR},\ R = ${r}: \quad ${f(cX.polarity.rays[r], 3)} \aside{rays}, \quad ${f(cX.polarity.field[r], 3)} \aside{field}`),
        ...cl(cE, 9).map(r => R`G^{XOR+XOR},\ R = ${r}: \quad ${f(cE.polarity.rays[r], 3)} \aside{rays}, \quad ${f(cE.polarity.field[r], 3)} \aside{field}${cE.charge ? R`, \quad q: ${f(cE.charge.rays[r], 3)}, ${f(cE.charge.field[r], 3)}` : ''}`)], notes: [] },
    ],
  })
  return out
}

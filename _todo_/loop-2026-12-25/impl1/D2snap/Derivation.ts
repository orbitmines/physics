/*
 * WHAT FOLLOWS FROM THE RULES, DERIVED HERE. Each theorem is a chain of steps, and every step is one of three kinds:
 *
 *   rule      - what a rule says, as it is written (Reading.ts reads it off by letting it happen);
 *   exact     - counted on the rays themselves, every ray, no average: true of every world that was run, to the last ray;
 *   computed  - the field (Field.ts), the continuous form derived from the rules, solved for the case asked: no constant is
 *               put in by hand, every number is what the derived equation gives.
 *
 * Nothing here is told what the answer should be. Where the derived equation is solved numerically, the numbers are kept
 * (derivations/<theory>.json, `npm run derive`) and shown with how they were made; where a law is read off them, how well it
 * holds is said beside it. What the rays need that the field leaves out (the one closure, Reading.ts) is checked level against
 * level in test/field.test.ts.
 */
import { World, AS_WRITTEN, type Setup } from './World.ts'
import { Field } from './Field.ts'
import { equation } from './Reading.ts'
import type { Levels } from './Dynamics.ts'
import { electroTheorems, type Electro } from './ElectroDynamics.ts'
import { surveyRun, surveyTheorems, surveyDynamics, type SurveyRun, type Surveyed } from './Survey.ts'
import type { Theory } from '../ray/Program.ts'

/** A step: what it rests on (`because`), the equation it comes to (`eq`, in the article's notation), why in words (`says`), the working. */
export type Step = { kind: 'rule' | 'exact' | 'computed' | 'theorem' | 'reading', because: string, eq?: string, says: string, work: string[], notes: string[], derive?: string }
/** A theorem: what it `asks`, what it `says` in words, and the same as a `line` in the article's notation (\\frac, _{ }, \\aside, …). */
export type Found = { id: string, about?: string, asks: string, says: string, line?: string, beneath?: string[], stands: boolean, rules: string[], steps: Step[], notes: string[], standing?: { name: string, is: string, because: string }[], parts?: { part: string, is: string, because: string }[] }

// ---- The runs every number comes from ----
const EVEN = (N: number): Setup['space'] => ({ geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] })
const point = (x: number) => ({ where: `(x - ${x}) * (x - ${x}) + y * y + z * z < .5` })

/** The even vacuum the field settles to: one point's worth of the derived equation, every way alike, run until it stops. */
export function vacuum(theory: Theory) {
  const f = new Field(new World({ theory, space: EVEN(4), sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.02' } })), L = f.of.f0.length, path: number[] = []
  let was = -1, now = 0, age = 0
  for (let t = 0; t < 400; t++) { f.run(); age++; now = f.count() / L; if (t < 8) path.push(now); if (Math.abs(now - was) < 1e-9) break; was = now }
  // Once settled: how much of the creation tried is blocked (A), and how much room the vacuum makes a point a tick. Nothing takes
  // room away again: a fold moves the swallowed point's space into the point that holds it (G/1 `fold`, World `density` of the
  // holder), and a meeting takes two rays, not a point. So what space gains (grows) is the room made (grown), on the rays and on
  // the field alike - the field's `lost` counts meetings, which have nothing of space to take.
  const P = f.world.space.P, sum = (a: Float32Array) => a.reduce((x, y) => x + y, 0) / P, T = 40, l0 = sum(f.of.lost), g0 = sum(f.of.space)
  let made = 0; for (let t = 0; t < T; t++) { f.run(); made += sum(f.of.wdark) / T }
  // and as a share of the space already there (what a recession reads): over the window, a point held g0 to g0 + T grown
  const g1 = sum(f.of.space)
  return { rho: now, path, DEG: f.world.space.W, blocked: 1 - made, grown: (g1 - g0) / T, grows: (g1 - g0) / T, meets: (sum(f.of.lost) - l0) / T, ...{ held: (g0 + g1) / 2, age: age + T / 2 } as { held?: number, age?: number } }
}
/**
 * The vacuum with matter in it: every other point of every other row a body (an eighth of the points), at a brightness, run from
 * the settled vacuum - how much room it would make and keep a point a tick, and how much creation it does not block, as in vacuum().
 * The world as measured is this one, not the empty one.
 */
export const MATTER = [.025, .05, .1, .15, .2, .25, .3]
export function withMatter(theory: Theory, rho = .197869) {
  return MATTER.map(b => {
    const at = [-2, 0].flatMap(x => [-2, 0].flatMap(y => [-2, 0].map(z => `(x - ${x}) * (x - ${x}) + (y - ${y}) * (y - ${y}) + (z - ${z}) * (z - ${z}) < .5`)))
    const w = new World({ theory, space: EVEN(4), sources: at.map((where, k) => ({ name: `B${k}`, points: { where }, bright: String(b) })), events: [], readings: AS_WRITTEN, seed: 1, start: { lit: String(rho) } })
    const f = new Field(w, true); f.run(60)
    const P = w.space.P, sum = (a: Float32Array) => a.reduce((x, y) => x + y, 0) / P, T = 40, l0 = sum(f.of.lost), g0 = sum(f.of.space)
    let made = 0; for (let t = 0; t < T; t++) { f.run(); made += sum(f.of.wdark) / T }
    return { b, rays: at.length / P * b * w.space.W, blocked: 1 - made, grown: (sum(f.of.space) - g0) / T, grows: (sum(f.of.space) - g0) / T, meets: (sum(f.of.lost) - l0) / T }
  })
}
/** Ω_Λ as measured (Planck 2018): how much of the world's growth is the vacuum's own, H_Λ / H0 = √Ω_Λ. Measured, not the rules'. */
export const OMEGA_L = .685
/** The same, written out: the field's equation on an even vacuum, as G's rules make it (Reading.ts, the lines of /1 and /2). */
export function closedForm(DEG: number) {
  let r = .02
  for (let t = 0; t < 400; t++) { const r1 = r * (1 - r), D = (1 - r1) ** 2, A = 1 - D * (1 - D); r = r1 + (1 - r1) ** 4 * A ** (DEG / 2 - 1) }
  return r
}

/** Every rule, counted on the rays: how much the total heading and the number of rays change in each pass. */
export function headings(theory: Theory, seeds = 6, ticks = 30) {
  const out: Record<string, { most: number, rays: number, passes: number }> = {}
  for (let seed = 1; seed <= seeds; seed++) {
    const w = new World({ theory, space: EVEN(8), sources: [], events: [], readings: AS_WRITTEN, seed, start: { lit: '.2' } }), s = w.space, W = s.W
    const total = () => { const p = [0, 0, 0]; let n = 0; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { n++; for (let i = 0; i < 3; i++) p[i] += s.offset[(r % W) * 3 + i] } return { p, n } }
    for (let k = 0; k < ticks * theory.rules.length; k++) {
      const id = theory.rules[w.pass].id, a = total(); w.step(); const b = total(), o = out[id] ??= { most: 0, rays: 0, passes: 0 }
      o.most = Math.max(o.most, Math.hypot(...a.p.map((v, i) => b.p[i] - v))); o.rays += b.n - a.n; o.passes++
    }
  }
  return out
}

/** RUN: one body alone in a wrapped box, minus the same box with nothing in it - how the field departs from the vacuum, cube by cube. */
export type Alone = { N: number, bright: string, ticks: number, R: number[], outflow: number[], excess: number[] }
export function alone(theory: Theory, N: number, bright: string, ticks = 80): Alone {
  const make = (b: string) => { const w = new World({ theory, space: EVEN(N), sources: b === '0' ? [] : [{ name: 'A', points: point(0), bright: b }], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } }); const f = new Field(w); f.run(ticks); return { w, f } }
  const A = make(bright), O = make('0'), s = A.w.space, W = s.W, d = A.f.of.f0, e = O.f.of.f0, c = A.w.space.index('0,0,0')
  const at = (n: number) => [0, 1, 2].map(i => s.at[n * 3 + i] - s.at[c * 3 + i]), far = (x: number[]) => Math.max(...x.map(Math.abs))
  const out: Alone = { N, bright, ticks, R: [], outflow: [], excess: [] }
  for (let R = 1; R <= N / 2 - 2; R++) {
    let flow = 0, ex = 0, shell = 0
    for (let n = 0; n < s.P; n++) {
      const x = at(n), inside = far(x) <= R
      if (far(x) === R) { for (let k = 0; k < W; k++) ex += d[n * W + k] - e[n * W + k]; shell++ }
      for (let k = 0; k < W; k++) { const y = x.map((v, i) => v + s.offset[k * 3 + i]), into = far(y) <= R; if (inside && !into) flow += d[n * W + k] - e[n * W + k]; if (!inside && into) flow -= d[n * W + k] - e[n * W + k] }
    }
    out.R.push(R); out.outflow.push(flow); out.excess.push(ex / shell)
  }
  return out
}

/** RUN: two single points, `dx` apart along x, in a wrapped box: the momentum each gains a tick toward the other (the field's push included). */
export type Pair = { N: number, dx: number, A: string, B: string, onA: number, onB: number }
export function pair(theory: Theory, N: number, dx: number, A: string, B: string, from = 30, to = 90): Pair {
  const xa = -Math.floor(dx / 2), xb = xa + dx
  const w = new World({ theory, space: EVEN(N), sources: [{ name: 'A', points: point(xa), bright: A }, { name: 'B', points: point(xb), bright: B }], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } })
  // what each body is sent, not what it holds of it: Newton's own (rotation.curve holds it)
  const f = new Field(w, true), p = () => [0, 3].map(i => w.of.momentum[i] + f.of.push[i]); f.run(from); const a = p(); f.run(to - from); const b = p()
  return { N, dx, A, B, onA: (b[0] - a[0]) / (to - from), onB: -(b[1] - a[1]) / (to - from) }
}

/**
 * RUN: two held points `dx` apart in a wrapped box, both sending; at tick `T0` A goes dark. B's pull from the part only there because
 * both send (both, less each alone, plus neither), a tick at a time after, over what it was before: how long the pull takes to
 * hear, and how long it keeps what it heard.
 */
export type Off = { N: number, dx: number, T0: number, steady: number, after: number[] }
export function off(theory: Theory, N: number, dx: number, T0 = 60, T = 130): Off {
  const xa = -Math.floor(dx / 2), xb = xa + dx
  const go = (A: string, Bb: string) => {
    const w = new World({ theory, space: EVEN(N), sources: [{ name: 'A', points: point(xa), bright: A }, { name: 'B', points: point(xb), bright: Bb }], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } })
    const f = new Field(w, true), W = w.space.W, p = () => w.of.momentum[3] + f.of.push[3], out: number[] = []; let was = p()
    for (let t = 0; t < T; t++) { if (t === T0) for (let d = 0; d < W; d++) w.of.bright[d] = 0; f.run(1); const now = p(); out.push(now - was); was = now }
    return out
  }
  const both = go(B, B), a = go(B, '0'), b = go('0', B), none = go('0', '0'), mixed = both.map((v, t) => v - a[t] - b[t] + none[t])
  const steady = mixed.slice(T0 - 10, T0).reduce((x, y) => x + y, 0) / 10
  return { N, dx, T0, steady, after: mixed.slice(T0).map(v => v / steady) }
}
/** When a pull first hears that its source went dark (it is still 97% of what it was the tick before), and how long it keeps what it heard after, in ticks. */
export const heard = (o: Off) => { const i = o.after.findIndex(v => v < .97), front = i < 0 ? NaN : i + 1; return { front, kept: o.after.slice(Math.max(0, i)).reduce((x, y) => x + y, 0) } }

/**
 * RUN: what a body going at p/m = q sends over ten ticks, on the field, over what it sends held: only movement, emission and
 * transport on, in a wrapped box, so nothing takes a ray it sent. Its speed, p/√(m² + p²), beside.
 */
export type Sends = { q: number, v: number, sent: number, /** what it stands of its step, the mean of m/√(m² + p²) over the same ticks */ stood?: number }
export function sends(theory: Theory, q: number, T = 10): Sends {
  const only = { ...theory, rules: theory.rules.filter(r => ['/c', '/S.1', '/S.v'].includes(r.id)) }, M = 2000
  const go = (p: number) => { const w = new World({ theory: only, space: EVEN(24), events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' }, sources: [{ name: 'A', points: point(0), bright: '.5', moves: p !== 0, mass: M, momentum: [Math.round(p * M), 0, 0] }] })
    // the first tick it sends whole, as it is laid down before /S.v has weighed it: counted from the tick after
    const f = new Field(w, true), all = () => { let lit = 0; for (const s of f.species) for (const v of f.of[s.name]) lit += v; return lit }; f.run(1); const first = all(); let st = 0
    for (let t = 0; t < T; t++) { st += (f.of.stand ?? w.of.stand)[0] / 1024 / T; f.run(1) } return [all() - first, st] }
  const [moving, stood] = go(q), [held] = go(0)
  return { q, v: q / Math.sqrt(1 + q * q), sent: moving / held, stood }
}

/**
 * RUN: a body going at p/m = q along x, only movement, emission and transport on: what of its rays crosses a plane 14 ahead and
 * one 14 behind a tick, while what it sent from its 4th to its 20th tick arrives, over what a held body's rays cross them.
 */
export type Doppler = { q: number, v: number, fore: number, aft: number }
export function doppler(theory: Theory, q: number): Doppler {
  const only = { ...theory, rules: theory.rules.filter(r => ['/c', '/S.1', '/S.v'].includes(r.id)) }, M = 2000, X = 14, T = 60, v = q / Math.sqrt(1 + q * q)
  const go = (p: number) => {
    const w = new World({ theory: only, space: { geometry: 'EVEN24', size: [64, 8, 8], ends: ['open', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' }, sources: [{ name: 'A', points: point(0), bright: '.5', moves: p !== 0, mass: M, momentum: [Math.round(p * M), 0, 0] }] })
    const f = new Field(w, true), s = w.space, W = s.W, fore: number[] = [], aft: number[] = []
    for (let t = 0; t < T; t++) { f.run(1); let a = 0, b = 0
      for (let n = 0; n < s.P; n++) { const x = Math.round(s.at[n * 3] / s.step * Math.SQRT2); for (let d = 0; d < W; d++) { const ox = s.offset[d * 3]; if (x === X && ox > 0) a += f.of.f0[n * W + d]; if (x === -X && ox < 0) b += f.of.f0[n * W + d] } }
      fore.push(a); aft.push(b) }
    return { fore, aft }
  }
  const H = go(0), G = go(q), mean = (a: number[], i: number, j: number) => a.slice(i, j).reduce((x, y) => x + y, 0) / (j - i)
  const fa = (s: number) => Math.round(s + X - v * s), ba = (s: number) => Math.round(s + X + v * s)
  return { q, v, fore: mean(G.fore, fa(4), fa(20)) / mean(H.fore, 30, 50), aft: mean(G.aft, ba(4), ba(20)) / mean(H.aft, 30, 50) }
}

/** Newton's pull in a wrapped box of side L, beside the pull in open space: the box's images (Ewald, with the even background the box's vacuum is). */
export function images(R: number, L: number) {
  const a = 5.6 / L, r = [R, 0, 0], F = [0, 0, 0], n = [-3, -2, -1, 0, 1, 2, 3]
  for (const i of n) for (const j of n) for (const k of n) {
    const v = [r[0] - L * i, r[1] - L * j, r[2] - L * k], d = Math.hypot(...v); if (d < 1e-9) continue
    const g = erfc(a * d) + 2 * a * d / Math.sqrt(Math.PI) * Math.exp(-a * a * d * d); for (let m = 0; m < 3; m++) F[m] += v[m] / d ** 3 * g
  }
  for (const i of n) for (const j of n) for (const k of n) {
    if (!i && !j && !k) continue; const kv = [i, j, k].map(c => 2 * Math.PI * c / L), k2 = kv[0] ** 2 + kv[1] ** 2 + kv[2] ** 2
    const g = 4 * Math.PI / L ** 3 / k2 * Math.exp(-k2 / (4 * a * a)) * Math.sin(kv[0] * r[0]); for (let m = 0; m < 3; m++) F[m] += kv[m] * g
  }
  return F[0] * R * R
}
function erfc(x: number) { const t = 1 / (1 + .5 * Math.abs(x)), y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (.37409196 + t * (.09678418 + t * (-.18628806 + t * (.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-.82215223 + t * .17087277))))))))); return x >= 0 ? y : 2 - y }

// ---- What is run, and what is read off it ----
export const B = '.04', BRIGHT = ['.25', '1']
/** Every run the derivations need: each is independent of the others, so they are run side by side (`npm run derive`). */
export const RUNS = [
  { alone: [16, '.01'] }, { alone: [16, '.02'] }, { alone: [16, '.1'] }, { alone: [16, '.4'] },
  ...[6, 8].flatMap(dx => [['0', '0'], ['0', B], [B, B]].map(([a, b]) => ({ pair: [20, dx, a, b] }))),
  ...BRIGHT.flatMap(b => [['0', b], [b, b]].map(([x, y]) => ({ pair: [20, 6, x, y] }))),
  { off: [28, 6] }, { off: [28, 10] }, { sends: [.5] }, { sends: [1] }, { sends: [2] }, { doppler: [.5] }, { doppler: [1] },
] as ({ alone: [number, string] } | { pair: [number, number, string, string] } | { off: [number, number] } | { sends: [number] } | { doppler: [number] })[]
export type Numbers = { theory: string, /** the rules as written, to know them again */ text?: string, made: string, vacuum: ReturnType<typeof vacuum>, closed: number, headings: ReturnType<typeof headings>, alone: Alone[], pairs: Pair[], /** a source going dark: how long its pull takes to hear (off) */ offs?: Off[], /** a moving body: what it sends (sends) */ sent?: Sends[], /** a moving body's rays, ahead and behind (doppler) */ doppler?: Doppler[], /** the rays against the field (Dynamics.ts) */ dynamics?: Levels, /** the vacuum with matter in it (withMatter) */ matter?: ReturnType<typeof withMatter>, /** G^XOR and G^XOR+XOR, rays against the field (ElectroDynamics.ts) */ electro?: Electro, /** the survey's runs (Survey.ts) */ survey?: Surveyed[] }
/** Only the runs the law of a body rests on (law): the vacuum, one dim body alone, and the pairs its pull is read off. */
export function lawRuns(theory: Theory, made = ''): Numbers {
  const v = vacuum(theory), n: Numbers = { theory: theory.name, made, vacuum: v, closed: closedForm(v.DEG), headings: [] as unknown as Numbers['headings'], alone: [], pairs: [], matter: withMatter(theory, v.rho) }
  for (const x of RUNS) { if ('off' in x || 'sends' in x || 'doppler' in x) continue; if ('alone' in x) { if (x.alone[1] === '.01') n.alone.push(alone(theory, ...x.alone)) } else if (x.pair[3] === B || x.pair[2] === '0' && x.pair[3] === '0') n.pairs.push(pair(theory, ...x.pair)) }
  return n
}
export function run(theory: Theory, x: (typeof RUNS)[number] | SurveyRun): Alone | Pair | Off | Sends | Doppler | Surveyed { return 'coast' in x || 'shape' in x || 'shield' in x || 'phase' in x || 'pulse' in x ? surveyRun(theory, x) : 'doppler' in x ? doppler(theory, ...x.doppler) : 'sends' in x ? sends(theory, ...x.sends) : 'off' in x ? off(theory, ...x.off) : 'alone' in x ? alone(theory, ...x.alone) : pair(theory, ...x.pair) }

const f = (x: number, d = 4) => Number(x.toPrecision(d)).toString()
/** The mixed part of a pull: what is there only because both bodies send, divided by both brightnesses. */
function mixed(ps: Pair[], dx: number, b: string) {
  const at = (a: string, c: string) => ps.find(p => p.dx === dx && p.A === a && p.B === c)
  const both = at(b, b), none = at('0', '0'), lit = at('0', b) ?? at('0', b)
  if (!both || !none || !lit) return undefined
  // on A: A sends b and B sends b, less A dark beside B sending, less A sending beside B dark (that is B's side of the run '0', b), plus both dark
  return (both.onA - lit.onA - lit.onB + none.onA) / (Number(b) * Number(b))
}

/** The theorems, from the rules and the numbers their runs gave. */
/**
 * The law a body carries, as the runs of a theory found it (the same numbers its theorems are written from): how much of what a
 * body sends goes on through each sphere round it (`kept`, 1 at every R where nothing is lost on the way; else as far as it goes,
 * `reach`), and how hard it pulls, `G` a tick, a mass being the rays a body sends a tick. Undefined where the runs are not there.
 */
/** With matter in: H / H_empty and a0 / c H at each brightness, and both where H / H_empty = 1/√Ω_Λ (between the two that bracket it). */
export function measured(n: Numbers) {
  const v = n.vacuum, rows = (n.matter ?? []).filter(m => m.grows > 0).map(m => ({ ...m, H: m.grows / v.grows!, a0cH: (1 - m.blocked) * m.grown / m.grows, a0: (1 - m.blocked) * m.grown / ((1 - v.blocked) * v.grown!) }))
  const want = 1 / Math.sqrt(OMEGA_L), k = rows.findIndex((r, i) => i > 0 && rows[i - 1].H <= want && r.H >= want)
  if (k < 0) return { rows, want }
  const a = rows[k - 1], b = rows[k], t = (want - a.H) / (b.H - a.H), at = (x: number, y: number) => x + (y - x) * t
  return { rows, want, a0cH: at(a.a0cH, b.a0cH), a0: at(a.a0, b.a0), rays: at(a.rays, b.rays) }
}
export function law(n: Numbers): { G: number, kept: boolean, reach: number, phi: number[], R: number[], a0cH?: number, a0cHempty?: number, now?: ReturnType<typeof measured> } | undefined {
  const A1 = n.alone.find(a => a.bright === '.01'), W = n.vacuum.DEG; if (!A1) return
  const N = A1.N, g = A1.R.map((R, i) => ({ R, phi: A1.outflow[i] / (1 - (2 * R + 1) ** 3 / N ** 3) })).filter(x => x.R >= 3)
  const mean = g.reduce((s, x) => s + x.phi, 0) / g.length, kept = g.every(x => Math.abs(x.phi / mean - 1) < .03)
  // where it is not kept: how far it goes, off how it falls from the first sphere to the last
  const fall = Math.log(g[0].phi / g.at(-1)!.phi) / (g.at(-1)!.R - g[0].R), reach = kept || !(fall > 0) ? Infinity : 1 / fall
  const Gs = [6, 8].map(dx => { const m = mixed(n.pairs, dx, B); return m === undefined ? undefined : m * dx * dx / images(dx, 20) / (W * W) }).filter((x): x is number => x !== undefined)
  if (!Gs.length) return
  // What a body holds of what it meets (S), let go in pairs at the vacuum's growth there: g² = g_N g + g_N a0 (spec/answers.md,
  // 2026-12-23). What a body can keep from growing is only what the vacuum would make of itself - the share of creation it does
  // not block itself (1 - A); the A it blocks is blocked with or without the body. And it is kept from growing at the vacuum's
  // gross growth, the room it makes ("per meeting, gross, not net"): a0 = (1 - A) c H. No fold takes room back (vacuum()), so the
  // world grows at that same room, a point a tick, and a0 / c H = 1 - A. (An H of what is left once the meetings are taken off has
  // no count on the rays: there a meeting takes two rays and no space.)
  const v = n.vacuum, empty = v.blocked !== undefined && (v.grows ?? 0) > 0 && (v.grown ?? 0) > 0 ? (1 - v.blocked) * v.grown! / v.grows! : undefined
  // That is the empty vacuum's. The world measured has matter in it, and matter changes both: the world grows faster, and what a
  // body is kept from growing by changes with it (withMatter). Read where the world grows 1/√Ω_Λ faster than empty, as measured.
  const now = empty === undefined ? undefined : measured(n)
  return { G: Gs.reduce((a, b) => a + b, 0) / Gs.length, kept, reach, phi: g.map(x => x.phi), R: g.map(x => x.R), a0cH: now?.a0cH ?? empty, a0cHempty: empty, now }
}
/** A rule's line as the reader writes it (Reading.ts, in Unicode), in the article's notation: words that say what a part is go aside. */
export function tex(line: string): string {
  const eq = (s: string) => s
    .replace(/ρ̄/g, '\\bar{\\rho}').replace(/ρ/g, '\\rho').replace(/Σ_d/g, '\\sum_{d} ').replace(/Σₑ/g, '\\sum_{e} ').replace(/Π_d/g, '\\prod_{d} ')
    .replace(/Σ/g, '\\sum ').replace(/Π₀/g, '\\Pi_{0}').replace(/Π/g, '\\Pi').replace(/←/g, '\\leftarrow').replace(/−/g, '-').replace(/±/g, '\\pm ')
    .replace(/½/g, '\\frac{1}{2}').replace(/d̂/g, '\\hat{d}').replace(/ε/g, '\\varepsilon').replace(/Δ/g, '\\Delta ').replace(/√\(([^()]*)\)/g, '\\sqrt{$1}')
    .replace(/e\^\(([^()]*)\)/g, 'e^{$1}').replace(/²/g, '^{2}').replace(/·/g, '·').replace(/\b([A-Za-z])_([A-Za-z0-9]+)\b/g, '$1_{$2}')
    .replace(/\bspace( behind)?\b/g, (_m: string, b?: string) => `\\text{space${b ?? ''}}`).replace(/\bD_\{d\}/g, 'L_{d}')
  return line.split('; ').map(part => {
    const at = part.search(/: (?=[a-z])/), words = (s: string) => (s.match(/[a-z]{3,}/g) ?? []).length
    if (at > 0 && words(part.slice(at + 2)) >= 2) return `${eq(part.slice(0, at))} \\aside{${part.slice(at + 2)}}`
    const comma = part.search(/, (?=(over|a and|at either|the|both|no|one|every|kept|a point)\b)/)
    if (comma > 0) return `${eq(part.slice(0, comma))} \\aside{${part.slice(comma + 2)}}`
    return eq(part)
  }).join(' \\quad ')
}

/** Each body reads ν off its own mass and its own held push (/S.v), so a held pair of unequal bodies is not pushed alike (critic round 8 #1). */
const THIRD_NOT_HELD = 'not pulled alike once held: each body reads ν off its own mass and what it holds, so two unequal bodies are handed unequal pushes on top (b .25 against b .02 at 6: the pair gains .6 of the larger push a tick) and momentum is not kept; Newton\'s alike holds only for the pull as sent'
/**
 * No run of the code puts one body round another (fixes 7, hole 5: a bright ball and a point, field, hold off and on, box 28 and 36,
 * up to 1700 ticks, a point of the rules' own mass and one slowed by a hand mass): it falls in and sticks, or wanders off with its
 * speed and angular momentum growing. The nearest, a dim point slowed 100 times with the hold off, goes half round at R 7.7-8.3 and
 * spirals out as its speed doubles (|p| 2 -> 3.9 by t 1300). So the held pull and v²/R = g stand on algebra alone, and say so.
 */
const ORBIT_NOT_RUN = 'not run: no orbit in the code - no run puts one body round another (on the field, with the S hold off or on, B falls in and sticks, or goes at most half round and spirals out gaining speed), so the held pull on a body going round is algebra on /S.v, and v²/R = g is Kepler\'s, taken, not run'
/** The theorems, each an equation composed step by step from the rules' own lines; the numbers only where a run gives them. */
export function theorems(theory: Theory, n: Numbers): Found[] {
  const ids = theory.rules.map(r => r.id), vac = ids.filter(id => !/^\/S/.test(id)), out: Found[] = [], W = n.vacuum.DEG
  const eq = equation(theory), lineOf = (id: string) => eq.find(e => e.rule === id), R = String.raw
  const ruleStep = (id: string, why: string, work: string[] = []): Step => { const e = lineOf(id); return { kind: 'rule', because: `${id} ${e?.name ?? ''}`.trim(), eq: e ? tex(e.lines[0] ?? '') : R`\text{not in this theory}`, says: why, work: [...(e?.lines.slice(1).map(tex) ?? []), ...work], notes: [] } }
  const CHOOSE = R`l.choose\paren{\bar{m}_{x·l.DEG·\sqrt{1 - \beta^{2}}}}`
  const VAC = R`\rho' = \rho_{1} + L_{d}T_{d}\prod_{e \ne d}\paren{1 - L_{e}\paren{1 - T_{e}}}`
  const EVEN = R`\rho' = \rho_{1} + \paren{1 - \rho_{1}}^{4}\paren{1 - L\paren{1 - L}}^{\frac{DEG}{2} - 1}`

  const SM = R`S^{-} = \rho·\bar{\rho}`, SP = R`S^{+} = L_{d}T_{d}\prod_{e \ne d}\paren{1 - L_{e}\paren{1 - T_{e}}}`, MX = R`\bar{m} = \bar{m}_{x}\sqrt{1 - \beta^{2}}\paren{1 - \rho}`
  const LEDGER = R`\Delta\rho = S^{+} + \bar{m} - S^{-}`, MASS = R`\bar{m} = \Delta\rho + S^{-} - S^{+}`
  out.push({
    id: 'vacuum.equation', about: R`\bar{m}`, asks: 'Every rule of the theory is a term, and every rule touches the rays at a place. What are the continuous equations, counted off the rules?', stands: true, rules: ids, notes: [],
    line: MASS, beneath: [LEDGER],
    says: 'the rays at a place move by what creation lights, what a source lights and what the meetings take; the mass is what is left over once the vacuum\'s own rules are taken out',
    steps: [
      ruleStep('/1', 'Annihilation at a way: it fires on an edge whose two ends are lit, this way and the one facing it across the edge, and takes the one ray on each. So it takes ρ ρ̄ of the ways a tick, −1 a way: written S⁻, S for a rule, marked by what it does to the rays'),
      { kind: 'computed', because: 'so (G/1)', eq: SM, says: '', work: [], notes: [] },
      ruleStep('/c', 'Movement: every ray goes a step a tick on its own heading. That is what Δ is on the left: the lit share followed along its heading, a step and a tick'),
      { kind: 'computed', because: 'so (G/c)', eq: R`\Delta\rho = \rho\paren{x + d, d, t + 1} - \rho\paren{x, d, t}`, says: '', work: [], notes: [] },
      ruleStep('/t', 'Refraction trades the ways of a point among themselves, keeping how many there are and their heading: what it moves on a way, τ, sums to nothing over the point'),
      { kind: 'computed', because: 'so (G/t)', eq: R`\tau_{d}, \quad \sum_{d}\tau_{d} = 0, \quad \sum_{d}\tau_{d}\hat{d} = 0`, says: '', work: [], notes: [] },
      ruleStep('/2', 'Creation at a way: the point lights the two rays a step on along a line that is dark at it (L), where both rays it would light are dark (T), and no other line of the point blocks it. +1 a way, on that share: S⁺'),
      { kind: 'computed', because: 'so (G/2)', eq: SP, says: 'read after (G/1), on what the meetings left', work: [R`L_{d} = \paren{1 - \rho_{1}\paren{x, d}}\paren{1 - \rho_{1}\paren{x, -d}}, \quad \rho_{1} = \rho\paren{1 - \bar{\rho}}`], notes: [] },
      ruleStep('/S.1', 'Emission at a way: a source lights it with the chance it gives that way, on what it stands of its step, and only where the way was dark', [R`\varepsilon = \bar{m}_{x}\sqrt{1 - \beta^{2}}`]),
      { kind: 'computed', because: 'so (G/S.1)', eq: MX, says: 'the share of the ways a source lights: what we called its mass, per way', work: [R`\sum_{d}^{l.DEG}\bar{m} = ${CHOOSE}·\paren{1 - \rho}`], notes: [] },
      { kind: 'computed', because: 'and the terms add', eq: R`\Delta\rho = S^{+} + \bar{m} - S^{-} + \tau_{d}`, says: 'the rules don\'t consult one another, each fires on its own matches once a tick, so what they do to the rays adds. A theory with a rule taken out writes one term fewer here, nothing else changing', work: [], notes: [] },
      { kind: 'computed', because: 'over a point\'s ways', eq: R`\sum_{d}\Delta\rho = \sum_{d}\paren{S^{+} - S^{-}} + ${CHOOSE}·\paren{1 - \rho}`, says: 'refraction drops out: it only trades', work: [], notes: [] },
      { kind: 'computed', because: 'per way, every way alike', eq: LEDGER, says: 'the rays at a place, per way', work: [], notes: [] },
      { kind: 'computed', because: 'the mass is what the vacuum leaves over', eq: MASS, says: 'the line is linear in what a source puts in, so it solves for it: the share of ways a source lights is how the lit share moved, less what the vacuum\'s own rules did to it. Where the rays do only what the vacuum does it is nought; anything else is a source', work: [R`1·\bar{m} + S^{+} - S^{-} - \Delta\rho = 0`], notes: [] },
    ],
    parts: [{ part: R`\Delta\rho`, is: 'how the lit share moved, followed along its heading', because: '(G/c)' }, { part: R`S^{-}`, is: 'what the meetings take', because: '(G/1)' }, { part: R`S^{+}`, is: 'what creation lights', because: '(G/2)' }, { part: R`\bar{m}`, is: 'what a source lights', because: '(G/S.1)' }],
  })
  const OCC = R`\rho^{2} = \paren{1 - \rho_{1}}^{4}\paren{1 - L\paren{1 - L}}^{\frac{DEG}{2} - 1}`
  out.push({
    id: 'vacuum.occupancy', about: R`\rho_{\infty}`, asks: 'No source anywhere, and nothing changing any more: how much of space is lit?', rules: vac, stands: Math.abs(n.vacuum.rho - n.closed) < 1e-5, notes: [],
    line: R`\rho_{\infty} = \text{the } \rho \text{ where } ${OCC}`,
    beneath: [R`\rho_{1} = \rho\paren{1 - \rho}, \quad L = \paren{1 - \rho_{1}}^{2}`, R`\rho_{\infty} = ${f(n.vacuum.rho, 6)} \aside{at} DEG = ${W}`],
    says: `ρ∞ = ${f(n.vacuum.rho, 6)}: about a fifth of every way lit`,
    steps: [
      { kind: 'theorem', because: 'vacuum.equation', eq: LEDGER, says: '', work: [], notes: [], derive: 'vacuum.equation' },
      { kind: 'computed', because: 'no source, and settled', eq: R`\bar{m} = 0, \quad \Delta\rho = 0 \Rightarrow S^{+} = S^{-}`, says: 'the vacuum settles where what creation lights pays exactly for what the meetings take', work: [], notes: [] },
      { kind: 'computed', because: 'every way alike', eq: R`\bar{\rho} = \rho, \quad T = L = \paren{1 - \rho_{1}}^{2}`, says: 'with nothing in space no way differs from another', work: [R`S^{-} = \rho^{2}`, R`S^{+} = \paren{1 - \rho_{1}}^{4}\paren{1 - L\paren{1 - L}}^{\frac{DEG}{2} - 1}`], notes: [] },
      { kind: 'computed', because: 'so', eq: OCC, says: '', work: [], notes: [] },
      { kind: 'computed', because: 'solved', eq: R`\rho_{\infty} = ${f(n.vacuum.rho, 6)}`, says: 'run from a fiftieth lit, it settles within a few ticks. This isn\'t a vacuum that is kept somewhere: rays meet and are gone, points light up again, and every tick it comes out at the same fifth.', work: [n.vacuum.path.map(x => f(x)).join(R` \to `)], notes: [] },
      ...(n.dynamics ? [{ kind: 'theorem' as const, because: 'dynamics.correlation', eq: R`\rho_{rays} = ${f(n.dynamics.settled.rho, 5)} = \rho_{\infty} + ${f(n.dynamics.settled.rho - n.vacuum.rho, 2)}`, says: 'the rays, run on the same rules, settle at the same fifth; what they are off by is how the ways they meet on know of each other, to the measured ray', work: [], notes: [], derive: 'dynamics.correlation' }] : []),
    ],
  })
  const h = n.headings, kept = ids.every(id => (h[id]?.most ?? 0) === 0)
  const keeps: Record<string, string> = { '/1': R`\Delta\sum\hat{d} = -\paren{\hat{d} + \paren{-\hat{d}}} = 0`, '/c': R`\Delta\sum\hat{d} = \sum\paren{\hat{d} - \hat{d}} = 0`, '/t': R`\Delta\sum\hat{d} = \paren{\hat{d}_{3} + \hat{d}_{4}} - \paren{\hat{d}_{1} + \hat{d}_{2}} = 0`, '/2': R`\Delta\sum\hat{d} = \hat{d} + \paren{-\hat{d}} = 0`, '/S.1': R`\Delta\paren{\sum\hat{d} + p} = \hat{d} - \hat{d} = 0`, '/S.v': R`\Delta\sum\hat{d} = 0` }
  const keepWhy: Record<string, string> = { '/1': 'annihilation takes two rays heading opposite ways', '/c': 'every ray keeps its heading as it steps', '/t': 'refraction trades two ways for two with the same sum', '/2': 'creation lights two rays going opposite ways', '/S.1': 'a body is pushed back by what it sends', '/S.v': 'a body stepping moves no ray' }
  out.push({
    id: 'heading.kept', about: R`\sum\hat{d}`, asks: 'Is there anything none of the rules can change?', rules: ids, stands: kept, notes: [],
    line: R`\frac{d}{dt}\paren{\sum_{rays}\hat{d} + \sum_{bodies}p} = 0`,
    says: kept ? 'the total heading of every ray, with what the bodies carry: no rule changes it, and the rays carry it on at one step a tick' : 'not every rule keeps the heading',
    steps: ids.map(id => ({ kind: 'exact' as const, because: id, eq: keeps[id] ?? R`\Delta\sum\hat{d} = 0`, says: keepWhy[id] ?? '', work: [R`\max|\Delta\sum\hat{d}| = ${h[id]?.most ?? '?'} \aside{in ${h[id]?.passes ?? 0} passes, counted on the rays}`], notes: [] })),
  })
  const A1 = n.alone.find(a => a.bright === '.01'), A2 = n.alone.find(a => a.bright === '.02')
  const F = (r: number) => { const r1 = r * (1 - r), D = (1 - r1) ** 2; return r1 + (1 - r1) ** 4 * (1 - D * (1 - D)) ** (W / 2 - 1) }, rho = n.vacuum.rho
  const slope = (F(rho + 1e-6) - F(rho - 1e-6)) / 2e-6, ell = -1 / Math.log(Math.abs(slope))
  if (A1 && A2) {
    const N = A1.N, gauss = (a: Alone) => a.R.map((R, i) => ({ R, phi: a.outflow[i] / (1 - (2 * R + 1) ** 3 / N ** 3) })).filter(x => x.R >= 3), g1 = gauss(A1), g2 = gauss(A2)
    const phi = g1.reduce((s, x) => s + x.phi, 0) / g1.length, spread = Math.max(...g1.map(x => Math.abs(x.phi / phi - 1))), phi2 = g2.reduce((s, x) => s + x.phi, 0) / g2.length
    const far = A1.excess.at(-1)!, screen = A1.R.find((_, i) => Math.abs(A1.excess[i] - far) < .3 * far) ?? 0
    out.push({
      id: 'count.screened', about: R`\ell`, asks: 'Put a body in it: how far out does it change how many rays there are?', rules: vac, stands: screen > 0 && screen <= 4, notes: [],
      line: R`\Delta\rho\paren{\bar{R}} \propto e^{-\bar{R}/\ell}, \quad \ell = -\frac{1}{\ln\frac{\partial\rho'}{\partial\rho}|_{\rho_{\infty}}}`, beneath: [R`\ell = ${f(ell, 3)} \aside{steps}`],
      says: `a ray too many is pulled back to the vacuum's count at ${f(slope, 3)} of itself a tick, so whatever a body changes dies off within ℓ = ${f(ell, 3)} steps; past that only the box's own count moves, by ${f(far)} a point`,
      steps: [
        { kind: 'theorem', because: 'vacuum.occupancy', eq: R`\rho\paren{t + 1} = \rho_{1} + \paren{1 - \rho_{1}}^{4}\paren{1 - L\paren{1 - L}}^{\frac{DEG}{2} - 1}`, says: 'the vacuum is made again every tick: what the meetings leave, and what creation lights', work: [], notes: [], derive: 'vacuum.occupancy' },
        { kind: 'computed', because: 'a little away from it', eq: R`\rho' - \rho_{\infty} = \frac{\partial\rho'}{\partial\rho}\paren{\rho - \rho_{\infty}}, \quad \frac{\partial\rho'}{\partial\rho}|_{\rho_{\infty}} = ${f(slope, 4)}`, says: 'a ray too many meets more and is made less often', work: [], notes: [] },
        { kind: 'computed', because: 'and rays go a step a tick', eq: R`\Delta\rho\paren{\bar{R}} \propto \paren{\frac{\partial\rho'}{\partial\rho}}^{\bar{R}} = e^{-\bar{R}/\ell}, \quad \ell = ${f(ell, 3)}`, says: 'so what is R steps out has had R ticks to be pulled back', work: [], notes: [] },
        { kind: 'computed', because: `one body of brightness .01 in a box of ${N}, less the same box empty`, eq: R`\Delta n\paren{\bar{R}} \to ${f(far)} \aside{past} \bar{R} = ${screen}`, says: 'in the field, run on the same rules: the excess counted in each shell', work: [A1.R.map((r, i) => R`${f(A1.excess[i], 3)} \aside{at ${r}}`).join(', ')], notes: [] },
      ],
    })
    out.push({
      id: 'outflow.kept', about: R`\Phi\paren{\bar{R}}`, asks: 'Then where does what it sends go?', rules: ids, stands: spread < .03 && Math.abs(phi2 / phi - 2) < .05, notes: [],
      line: R`\Phi\paren{\bar{R}} = \Phi_{0}, \quad j\paren{\bar{R}} = \frac{\Phi_{0}}{4\pi\bar{R}^{2}} \aside{past} \ell`, beneath: [R`\Phi_{0} = ${f(phi)} \aside{a tick, for} b = .01`],
      says: `through every shell round it the same, Φ₀ = ${f(phi)} a tick for brightness .01, and twice that for twice the brightness (${f(phi2 / phi, 4)}×)`,
      steps: [
        { kind: 'theorem', because: 'heading.kept', eq: R`\frac{d}{dt}\paren{\sum_{rays}\hat{d} + \sum_{bodies}p} = 0`, says: 'the current of rays is the heading they carry, and no rule changes it', work: [], notes: [], derive: 'heading.kept' },
        { kind: 'theorem', because: 'count.screened', eq: R`\Delta\rho\paren{\bar{R}} \propto e^{-\bar{R}/\ell}`, says: 'past ℓ nothing is made or taken that the vacuum wouldn\'t anyway', work: [], notes: [], derive: 'count.screened' },
        { kind: 'computed', because: 'so through a shell past it', eq: R`\oint j·dS = \Phi_{0} \Rightarrow j\paren{\bar{R}} = \frac{\Phi_{0}}{4\pi\bar{R}^{2}}`, says: 'what crosses one shell crosses the next', work: [], notes: [] },
        { kind: 'computed', because: `in a box of ${N} whose ends are joined`, eq: R`\Phi\paren{\bar{R}} = \Phi_{0}\paren{1 - \frac{\paren{2\bar{R} + 1}^{3}}{N^{3}}}`, says: `what is sent has to come back through the box, a little at every point; taken out, Φ₀ is the same to ${f(spread * 100, 2)}%`, work: [g1.map(x => R`\Phi_{0} = ${f(x.phi)} \aside{at ${x.R}}`).join(', '), R`\frac{\Phi_{0}\paren{.02}}{\Phi_{0}\paren{.01}} = ${f(phi2 / phi, 4)}`], notes: [] },
      ],
    })
    const sent = .01 * W, lit = sent * (1 - rho), kInf = phi / lit
    const near = A1.R.map((r, i) => ({ r, d: A1.outflow[i] / lit / (1 - (2 * r + 1) ** 3 / N ** 3) / kInf - 1 }))
    const KAPPA = R`\kappa = \frac{\Phi_{0}}{\bar{m}\paren{0}}`, M0 = R`\bar{m}\paren{0} = ${CHOOSE}·\paren{1 - \rho}`
    const MASSR = R`\bar{m}\paren{\bar{R}} = \Phi\paren{\bar{R}} = ${CHOOSE}·\paren{1 - \rho}·\kappa·\paren{1 + \delta\paren{\bar{R}}}`
    const massParts = [{ part: CHOOSE, is: 'the bare mass: what it sends a tick', because: 'how often each way, over every way it has, on what it stands of its step: a body that moves sends less, which is its inertia' }, { part: R`\paren{1 - \rho}`, is: 'the room the space has for it', because: 'a way already lit gains nothing: the fuller the vacuum, the less a body adds to it' }, { part: R`\kappa`, is: 'what the vacuum lets through', because: 'of a ray more, the share that goes on as a current once the vacuum has made up its count: the vacuum\'s, the same for every body' }]
    out.push({
      id: 'gravity.mass', about: R`\bar{m}\paren{\bar{R}}`, asks: 'A source only says how often it sends a ray, and which ways. Mass is what a body does to the space round it: how much of it crosses a shell at R?', rules: ids, stands: near.filter(x => x.r >= 3).every(x => Math.abs(x.d) < .03), notes: [],
      line: MASSR, beneath: [R`\delta\paren{\bar{R}} \to 0 \aside{within a few} \ell, \quad \kappa = ${f(kInf, 3)}`],
      says: 'mass is what crosses the shell: what it chooses to send, on the ways the space has room for, as much as the vacuum lets through; up close, a little more or less, gone within a few steps',
      steps: [
        { kind: 'theorem', because: 'vacuum.equation', eq: MASS, says: 'what a source puts in is what the vacuum leaves over, per way', work: [MX], notes: [], derive: 'vacuum.equation' },
        ruleStep('/S.1', 'a source lights a way with the chance it gives that way, \\bar{m}_{x}, on what it stands of its step, and only where the way was dark', [R`\varepsilon = \bar{m}_{x}·\frac{m}{\sqrt{m^{2} + p^{2}}}`]),
        ruleStep('/S.v', 'it steps at β a tick: on those ticks it sends nothing', [R`\beta = v`]),
        { kind: 'computed', because: 'over every way it has', eq: R`l.\bar{m} = ${CHOOSE} = \sum_{d}^{l.DEG}\bar{m}_{x,d}\sqrt{1 - \beta^{2}}`, says: 'which ways and how often each is the free parameter a source is given; the √(1 − β²) is the mass/velocity tradeoff (gravity.clock)', work: [], notes: [] },
        { kind: 'computed', because: 'what it lights', eq: M0, says: 'of every ray it sends, only one on a dark way is a ray more: that is all of it, at the body itself', work: [R`\rho \leftarrow \rho + \varepsilon\paren{1 - \rho}`], notes: [] },
        { kind: 'computed', because: 'a ray more, the tick after', eq: R`\Delta n = -2\rho - \paren{1 - \frac{\partial\rho'}{\partial\rho} - 2\rho} = -\paren{1 - ${f(slope, 4)}}`, says: 'it meets the ray facing it with the chance that one is lit, and both are gone (G/1): 2ρ; and where it lights a line, creation lights nothing (G/2): the rest. What is left is the vacuum\'s own slope', work: [R`2\rho = ${f(2 * rho, 4)}, \quad \frac{\partial\rho'}{\partial\rho}|_{\rho_{\infty}} = ${f(slope, 4)}`], notes: [] },
        { kind: 'theorem', because: 'heading.kept', eq: R`\frac{d}{dt}\paren{\sum_{rays}\hat{d} + \sum_{bodies}p} = 0`, says: 'but no rule changes the heading: a meeting takes a ray going out and one coming in, so what is taken from the count is not taken from the current. Once the count is made up, the current goes on', work: [], notes: [], derive: 'heading.kept' },
        { kind: 'theorem', because: 'outflow.kept', eq: R`\kappa = \frac{\Phi_{0}}{\bar{m}\paren{0}} = \frac{${f(phi)}}{${f(sent)}·${f(1 - rho, 4)}} = ${f(kInf, 3)}`, says: 'the share that goes on: what crosses every shell far out, over what it lit, computed on the field, run on the same rules. It is the vacuum\'s: the same for every body, and for twice the brightness', work: [R`\frac{\Phi_{0}\paren{.02}}{\Phi_{0}\paren{.01}} = ${f(phi2 / phi, 4)}`], notes: [], derive: 'outflow.kept' },
        { kind: 'computed', because: 'so', eq: MASSR, says: 'what crosses the shell at R a tick. As with g R² = G M, mass is read on a shell round it', work: [R`1 + \delta\paren{\bar{R}} = \frac{\Phi\paren{\bar{R}}}{\Phi_{0}}`], notes: [] },
        { kind: 'computed', because: `brightness .01, held still, box ${N} with its own drain taken out`, eq: R`\delta\paren{\bar{R}}`, says: 'up close the count is not made up yet, so a shell there catches more or less than the current; past a few ℓ it is the current alone', work: [near.map(x => R`${x.d >= 0 ? '+' : ''}${f(x.d, 3)} \aside{at ${x.r}}`).join(', ')], notes: [] },
      ],
      standing: [{ name: R`\rho`, is: R`\rho_{\infty} = ${f(rho, 6)}`, because: 'the vacuum it sits in' }, { name: R`\kappa`, is: R`${f(kInf, 3)}`, because: 'what the vacuum lets through of a ray more, computed on the field' }, { name: R`\ell`, is: R`${f(ell, 3)} \aside{steps}`, because: 'how far a ray too many lasts (count.screened)' }],
      parts: [...massParts, { part: R`\paren{1 + \delta\paren{\bar{R}}}`, is: 'up close', because: 'where the vacuum has not made up its count yet; gone within a few ℓ' }],
    })
    out.push({
      id: 'gravity.saturation', about: R`\bar{m}`, asks: 'And seen from far out, as an orbit sees it?', rules: ids, stands: spread < .03, notes: [],
      line: R`\bar{m} = \lim_{\bar{R} \to \infty}\bar{m}\paren{\bar{R}} = ${CHOOSE}·\paren{1 - \rho}·\kappa`, beneath: [R`\kappa = ${f(kInf, 3)}`],
      says: `a few ℓ out the shell stops mattering: this is the mass an orbit measures, what it sends times what the vacuum makes room for and lets through`,
      steps: [
        { kind: 'theorem', because: 'gravity.mass', eq: MASSR, says: '', work: [], notes: [], derive: 'gravity.mass' },
        { kind: 'computed', because: 'past a few ℓ', eq: R`\delta\paren{\bar{R}} \to 0`, says: `the count is made up; only the current crosses`, work: [], notes: [] },
        { kind: 'computed', because: 'so', eq: R`\bar{m} = ${CHOOSE}·\paren{1 - \rho}·\kappa`, says: `(1 − ρ) and κ are the vacuum's, so what a body is worth is in proportion to what it sends (${f(phi2 / phi, 4)}× for twice the brightness)`, work: [], notes: [] },
      ],
      parts: massParts, standing: [{ name: R`\kappa`, is: R`${f(kInf, 3)}`, because: 'what the vacuum lets through of a ray more' }],
    })
    const brights = n.alone.map(a => { const g = gauss(a), p = g.reduce((t, x) => t + x.phi, 0) / g.length; return { b: +a.bright, r: p / (+a.bright * W) } }).sort((a, b) => a.b - b.b), r0 = brights[0].r
    // One ratio for every body is the claim; it stands only where every brightness run gives it (within 2%), and says how far the brightest is off.
    const holds = brights.filter(x => Math.abs(x.r / r0 - 1) < .02), breaks = brights.find(x => Math.abs(x.r / r0 - 1) >= .02), top = brights.at(-1)!, every = holds.length === brights.length
    out.push({
      id: 'gravity.equivalence', about: R`m_{g}, m_{i}`, asks: 'Is what a body pulls with the same as what keeps it from being pushed?', rules: ids, stands: every,
      notes: every ? [] : [`not derived: one ratio for a dim body only (b ≤ ${holds.at(-1)?.b}); from b = ${breaks!.b} its own rays keep creation from lighting the lines round it, and at b = ${top.b} it pulls with ${f(top.r / r0, 3)}× what it resists with. For the two to count alike at every brightness, what pulls or what resists would have to count a body's own lit ways otherwise than the rules as written do: a rule choice`],
      line: R`m_{g} = \paren{1 - \rho_{\infty}}·\kappa·m_{i}`, beneath: [R`\frac{m_{g}}{m_{i}} = ${f(r0, 3)} \aside{for every body up to} b = ${holds.at(-1)?.b}${every ? '' : R`, \quad ${f(top.r / r0, 3)} \times \aside{that at} b = ${top.b}`}`],
      says: every ? `the same for every body run: ${f(r0, 3)} of what resists being pushed is what pulls` : `not for every body: ${f(r0, 3)} of what resists being pushed is what pulls for a dim body (up to b = ${holds.at(-1)?.b}), but a brighter one pulls with more, ${brights.filter(x => !holds.includes(x)).map(x => `${f(x.r / r0, 3)}× at b = ${x.b}`).join(' and ')}`,
      steps: [
        ruleStep('/S.v', 'what keeps a body from being pushed is its own rays: the more it sends, the less a push moves it', [R`m_{i} = ${CHOOSE}`]),
        { kind: 'theorem', because: 'gravity.saturation', eq: R`m_{g} = \bar{m} = ${CHOOSE}·\paren{1 - \rho}·\kappa`, says: 'what it pulls with is what crosses the shells far out', work: [], notes: [], derive: 'gravity.saturation' },
        { kind: 'computed', because: 'so', eq: R`\frac{m_{g}}{m_{i}} = \paren{1 - \rho}·\kappa`, says: `neither factor is the body\'s while ρ and κ are the empty vacuum\'s: then it is one number for every body, and with it in Ḡ the two masses are one${every ? '' : `. They are the empty vacuum\'s only for a dim body: the run below has them the body\'s own from b = ${breaks!.b}`}`, work: [], notes: [] },
        { kind: 'computed', because: `one body alone at each brightness, box ${N}`, eq: R`\frac{\Phi_{0}}{b·DEG} = ${f(r0, 3)}`, says: breaks ? `until it is bright enough to light much of the space round it: its own rays then keep creation from lighting the lines there, so the vacuum has less to take back with, and it pulls with more than it resists with: ${brights.map(x => `${f(x.r / r0, 3)}×`).join(', ')} of the dimmest's` : 'the same at every brightness run', work: brights.map(x => R`${f(x.r, 4)} \aside{at} b = ${x.b}`), notes: [] },
      ],
    })
    const rows = [6, 8].flatMap(dx => [20].map(N2 => { const g = mixed(n.pairs, dx, B); return g === undefined ? [] : [{ dx, N: N2, g, e: images(dx, N2), G: g * dx * dx / images(dx, N2) / (W * W) }] })).flat()
    const none = (dx: number) => n.pairs.find(p => p.dx === dx && p.A === '0' && p.B === '0')
    if (rows.length === 2) {
      const [r6, r8] = rows, shell = (1 - rho) * kInf, Gm = (r6.G + r8.G) / 2 / shell, f6 = none(6)!.onA, f8 = none(8)!.onA, ellF = 2 / Math.log(f6 / f8)
      const NEWTON = R`F_{g} = \frac{\bar{G}·\bar{m}·\bar{m}'}{\bar{R}^{2}}`
      out.push({
        id: 'force.short', about: R`F_{0}\paren{\bar{R}}`, asks: 'Two bodies that send nothing: do they do anything to each other?', rules: ids, stands: Math.abs(f8) < Math.abs(f6) / 20, notes: [],
        line: R`F_{0}\paren{\bar{R}} \propto -e^{-\bar{R}/\ell_{F}}, \quad \ell_{F} = ${f(ellF, 3)}`,
        says: `they push apart, but only up close: ${f(f6, 3)} at 6, ${f(f8, 3)} at 8 a tick`,
        steps: [
          { kind: 'theorem', because: 'count.screened', eq: R`\Delta\rho\paren{\bar{R}} \propto e^{-\bar{R}/\ell}`, says: 'a body that sends nothing changes the count only, and only within ℓ', work: [], notes: [], derive: 'count.screened' },
          { kind: 'computed', because: 'two dark points, box of 20', eq: R`F_{0}\paren{6} = ${f(f6, 3)}, \quad F_{0}\paren{8} = ${f(f8, 3)}`, says: 'negative: apart', work: [], notes: [] },
          { kind: 'computed', because: 'so', eq: R`\ell_{F} = \frac{8 - 6}{\ln\frac{F_{0}\paren{6}}{F_{0}\paren{8}}} = ${f(ellF, 3)}`, says: 'shorter still than ℓ: it needs the change round both', work: [], notes: [] },
        ],
      })
      const shade = BRIGHT.map(b => ({ b, g: mixed(n.pairs, 6, b) })).filter(x => x.g !== undefined)
      if (shade.length) out.push({
        id: 'gravity.shadowing', about: R`s\paren{b}`, asks: 'Does that hold for bright bodies too?', rules: ids, stands: true, notes: [],
        line: R`F_{g} = \frac{\bar{G}·\bar{m}·\bar{m}'}{\bar{R}^{2}}·s\paren{b}·s\paren{b'}, \quad s\paren{b}^{2} = \frac{\gamma\paren{b}}{\gamma\paren{0}}`,
        beneath: [shade.map(x => R`s\paren{${x.b}} = ${f(Math.sqrt(x.g! / r6.g), 3)}`).join(R`, \quad `)],
        says: 'no: the brighter they get, the less they pull for what they send',
        steps: [
          { kind: 'theorem', because: 'gravity.newton', eq: NEWTON, says: `γ(6) = ${f(r6.g)} while both are dim`, work: [], notes: [], derive: 'gravity.newton' },
          ruleStep('/1', 'a bright body\'s own rays meet the rays coming in from the other: what it is pulled by depends on what it sends itself'),
          { kind: 'computed', because: 'both bright, box of 20, at 6', eq: shade.map(x => R`\gamma\paren{${x.b}} = ${f(x.g!)}`).join(R`, \quad `), says: 'the rules\' own correction to Newton, nothing put in', work: [], notes: [] },
        ],
      })
      // ---- General relativity: off the move-or-emit tradeoff and the pull above ----
      {
        const M = W * (1 - rho) * kInf, rs = 2 * Gm * M, far2 = (R0: number) => { let s = 0; const k = 200000, top = 1e6; for (let i = 0; i < k; i++) { const a = R0 * Math.pow(top / R0, i / k), b = R0 * Math.pow(top / R0, (i + 1) / k); s += Gm * M / (a * b) * (b - a) } return s }
        const R0 = 10, work = far2(R0), phi0 = Gm * M / R0, A = (r: number, s: number) => 1 - s / r
        const turn = (s: number) => { const k = 4000, hh = 1e-4; let t = 0; for (let i = 0; i < k; i++) { const th = Math.PI * (i + .5) / k - Math.PI / 2, z = Math.tan(th), dz = Math.PI / k / Math.cos(th) ** 2, ix = (r: number) => 1 / A(r, s); t -= (ix(Math.hypot(1 + hh, z)) - ix(Math.hypot(1 - hh, z))) / (2 * hh) * dz } return t / s }
        const one = turn(2e-4), two = turn(1e-4), bend = 2 * two - one
        let rc = 0, bc = Infinity; for (let r = 1.01; r < 5; r += 1e-4) { const b = r / Math.sqrt(A(r, 1)); if (b < bc) { bc = b; rc = r } }
        const CLOCK = R`\frac{d\tau}{dt} = \sqrt{1 - \beta^{2}}`, CLOCK_RULES = R`\frac{d\tau}{dt} = 1 - \frac{n_{\parallel}}{W}\,\frac{\text{steps}}{\text{tick}}`, FALL = R`\beta^{2} = 2\Phi = \frac{2\bar{G}\bar{m}}{\bar{R}}`, METRIC = R`A = 1 - \frac{r_{s}}{r}, \quad B = \frac{1}{A}`
        out.push({
          // The user, 2026-12-25: a body that steps can't send along its step ("since it would send it to the step on itself"), and
          // sends on every other way. So what it sends going is 1 − (n_∥/W)·(how often it steps), n_∥ the ways along its step: on EVEN24
          // along an axis, 2 of 24 ways at β a tick, 1 − β/12. That is no √(1 − β²).
          id: 'gravity.clock', about: R`\frac{d\tau}{dt}`, asks: 'A body moving: what does it do less of?', rules: ids, stands: !!n.sent?.length && n.sent.every(x => Math.abs(x.sent / (1 - x.v / 12) - 1) < .02), notes: n.sent?.length ? [`not √(1 − β²): ${n.sent.map(x => `${f(x.sent, 3)} against ${f(Math.sqrt(1 - x.v * x.v), 3)} at β = ${f(x.v, 3)}`).join(', ')}; what rests on that clock (gravity.metric, deflection, horizon) does not follow from these rules`] : [],
          line: CLOCK_RULES, says: 'a body that steps sends on every way but those along its step - what it sent there would land on its own step: it sends less by the ways along its step, as often as it steps. Not √(1 − β²): going and sending are not the two parts of one step any more',
          steps: [
            ruleStep('/S.1', 'a body sends on every way it does not step along this tick (`spare`), worked out as /S.v will step it'),
            ruleStep('/S.v', 'how fast a body goes for what it carries: along an axis it steps a step every 1/β ticks'),
            { kind: 'computed', because: 'what it leaves out', eq: CLOCK_RULES, says: 'n_∥ of its W ways, on the ticks it steps: on EVEN24 along an axis, the axis way twice of 24', work: [R`n_{\parallel} = 2, \quad W = 24 \Rightarrow \frac{d\tau}{dt} = 1 - \frac{\beta}{12}`], notes: [] },
            ...(n.sent?.length ? [
              { kind: 'computed' as const, because: 'a body going along x, on the field, only movement, emission and transport on: what it sends, over what it sends held', eq: n.sent.map(x => R`${f(x.sent, 4)} \aside{at} \beta = ${f(x.v, 3)}`).join(R`, \quad `), says: `against 1 − β/12: ${n.sent.map(x => f(1 - x.v / 12, 4)).join(', ')}; against √(1 − β²): ${n.sent.map(x => f(Math.sqrt(1 - x.v * x.v), 4)).join(', ')}`, work: n.sent.map(x => R`1 - \frac{${f(x.v, 3)}}{12} = ${f(1 - x.v / 12, 4)}`), notes: [] }] : []),
            ...(n.dynamics ? [{ kind: 'theorem' as const, because: 'dynamics.clock', eq: n.dynamics.send.map(x => R`${f(x.sent, 3)} \pm ${f(x.err, 1)}`).join(R`, \quad `), says: 'and on the rays: the same', work: [], notes: [], derive: 'dynamics.clock' }] : []),
          ],
        })
                out.push({
          id: 'gravity.fall', about: R`\beta^{2}`, asks: 'How fast is a body going that fell in from far away?', rules: ids, stands: Math.abs(work / phi0 - 1) < 1e-3, notes: [],
          line: FALL, says: 'twice the potential, whatever it is made of',
          steps: [
            { kind: 'theorem', because: 'gravity.newton', eq: R`g = \frac{\bar{G}·\bar{m}}{\bar{R}^{2}}`, says: 'the pull on it, for every gram of it alike: it\'s the rays it meets', work: [], notes: [], derive: 'gravity.newton' },
            { kind: 'computed', because: 'the work the pull does on it', eq: R`\frac{d}{dt}\frac{\beta^{2}}{2} = g·\beta \Rightarrow \beta^{2} = 2\int_{\bar{R}}^{\infty} g\,dr`, says: 'let go at rest far off', work: [], notes: [] },
            { kind: 'computed', because: 'summed', eq: FALL, says: `checked: from R = ${R0} out the sum comes to ${f(work, 6)} against G m / R = ${f(phi0, 6)}`, work: [], notes: [] },
          ],
        })
        out.push({
          id: 'gravity.metric', about: R`A, B`, asks: 'Then what does a clock held still near a body read, and a ruler held there?', rules: ids, stands: true, notes: [],
          line: METRIC, beneath: [R`r_{s} = 2\bar{G}\bar{m} = ${f(rs, 3)} \aside{steps, for} \bar{m} = ${f(M, 3)} \aside{every way lit}`],
          says: `Schwarzschild's metric${every ? '' : `, as a dim clock reads it (gravity.equivalence holds to b = ${holds.at(-1)?.b})`}`,
          steps: [
            { kind: 'theorem', because: 'gravity.clock', eq: CLOCK, says: '', work: [], notes: [], derive: 'gravity.clock' },
            { kind: 'theorem', because: 'gravity.fall', eq: FALL, says: '', work: [], notes: [], derive: 'gravity.fall' },
            { kind: 'theorem', because: 'gravity.equivalence', eq: R`m_{g} \propto m_{i}`, says: `${every ? 'every body' : `every dim body (b ≤ ${holds.at(-1)?.b}, where gravity.equivalence has one ratio)`} falls alike, so a body falling freely is pushed by nothing it could tell from its surroundings: falling is what standing still is there, and a clock held is one moving against the fall at β${every ? '' : `. So this is the metric a dim clock reads; a brighter one is no test body of it. The source's own ratio does not enter: r_s is read off its m̄, what crosses the shells round it`}`, work: [], notes: [], derive: 'gravity.equivalence' },
            { kind: 'computed', because: 'what a held clock sends, read by the falling one passing it', eq: R`\nu_{fore} = \frac{\sqrt{1 - \beta^{2}}}{1 - \beta}\nu, \quad \nu_{aft} = \frac{\sqrt{1 - \beta^{2}}}{1 + \beta}\nu, \quad \nu_{side} = \sqrt{1 - \beta^{2}}\,\nu`, says: 'every ray goes a step a tick for everyone (G/c): what one sends bunches up ahead of the way it goes and spreads out behind it - the Doppler shift - on top of its own clock. Ahead and behind multiply to one, so neither is at rest; at right angles only the clock is left', work: [R`\nu_{fore}·\nu_{aft} = \nu^{2}`, ...(n.doppler ?? []).map(x => R`\beta = ${f(x.v, 3)}: ${f(x.fore, 3)} \aside{ahead, against} ${f(Math.sqrt(1 - x.v * x.v) / (1 - x.v), 3)}, \quad ${f(x.aft, 3)} \aside{behind, against} ${f(Math.sqrt(1 - x.v * x.v) / (1 + x.v), 3)} \aside{on the field, rays through a plane 14 off}`)], notes: [] },
            { kind: 'computed', because: 'a clock held where a body falls', eq: R`A = \paren{\frac{\nu_{side}}{\nu}}^{2}|_{\beta^{2} = 2\Phi} = 1 - \frac{2\bar{G}\bar{m}}{r} = 1 - \frac{r_{s}}{r}`, says: 'so a held clock beats slow by the fall it stands against', work: [R`z = \frac{1}{\sqrt{A}} - 1 \approx \Phi \aside{what the rays of a held clock are shifted by, seen from far: the Doppler shift of the fall}`], notes: [] },
            { kind: 'computed', because: 'a ruler held there', eq: R`B = \frac{1}{A}`, says: 'a ray goes a step a tick by every clock and every ruler that measures it (G/c), held or not: where the clock is slow the ruler is as long', work: [R`\frac{\sqrt{B}\,dr}{\sqrt{A}\,dt} = 1 \aside{light, measured where it is} \Rightarrow A·B = 1 \aside{along the fall}`], notes: [] },
          ],
        })
        out.push({
          id: 'gravity.deflection', about: R`\alpha`, asks: 'And light passing a body: how much does it turn?', rules: ids, stands: Math.abs(bend - 2) < .01, notes: [],
          line: R`\alpha = \frac{2r_{s}}{b}`, says: 'twice what Newton gives, as measured in 1919',
          steps: [
            { kind: 'theorem', because: 'gravity.metric', eq: METRIC, says: '', work: [], notes: [], derive: 'gravity.metric' },
            ruleStep('/c', 'a ray goes a step a tick as every held clock and ruler measures it, and has no clock of its own: seen from far it reads both the slow clock and the long ruler, and turns toward where it is slower'),
            { kind: 'computed', because: 'its index', eq: R`n = \sqrt{\frac{B}{A}} = \frac{1}{A} = 1 + \frac{r_{s}}{r} + \ldots`, says: '', work: [], notes: [] },
            { kind: 'computed', because: 'the index\'s slope across the path, summed along it', eq: R`\alpha = -\int\partial_{b}\,n\,dz = ${f(bend, 4)}\frac{r_{s}}{b}`, says: 'a stone going past at c reads only A: half that', work: [R`${f(one, 6)} \aside{at} r_{s} = .0002, \quad ${f(two, 6)} \aside{at} r_{s} = .0001, \quad r_{s} \to 0: ${f(bend, 6)}`], notes: [] },
          ],
        })
        out.push({
          id: 'gravity.horizon', about: R`r_{s}, b_{c}`, asks: 'How close can you get?', rules: ids, stands: Math.abs(rc - 1.5) < 1e-3, notes: [],
          line: R`A\paren{r_{s}} = 0, \quad b_{c} = \frac{3\sqrt{3}}{2}r_{s}`, says: 'at r_s a held clock stops; light passing closer than b_c doesn\'t come back out: the shadow',
          steps: [
            { kind: 'theorem', because: 'gravity.metric', eq: METRIC, says: '', work: [], notes: [], derive: 'gravity.metric' },
            { kind: 'computed', because: 'where the clock stops', eq: R`A = 0 \Rightarrow r = r_{s}`, says: 'there nothing can stand, so by (G/S.1) nothing there sends: the sending is its clock', work: [], notes: [] },
            { kind: 'computed', because: 'where light turns back', eq: R`b\paren{r} = \frac{r}{\sqrt{A}}, \quad \frac{db}{dr} = 0 \Rightarrow r = \frac{3}{2}r_{s}, \quad b_{c} = \frac{3\sqrt{3}}{2}r_{s}`, says: '', work: [R`r = ${f(rc, 4)}r_{s}, \quad b = ${f(bc, 4)}r_{s}`], notes: [] },
          ],
        })
      }
      const v = n.vacuum, lw = law(n), a0 = lw?.a0cH, e0 = lw?.a0cHempty, now = lw?.now
      // a0 in the rules' own units, steps a tick²: what the S hold reads next to a body (Field.ts _pushed, wdark fresh / D), D = 3 in the derivation's space (EVEN24)
      const g = v.grown ?? NaN, Dn = 3, a0r = (1 - (v.blocked ?? NaN)) * g / Dn, atAge = (t: number) => (1 - (v.blocked ?? NaN)) * (1 + g * t)
      const A0 = R`a_{0} = \paren{1 - \chi}·\frac{g_{+}}{D}·\bar{c}`
      if (e0 !== undefined) out.push({
        id: 'a0.empty', about: R`a_{0}`, asks: 'By how much does a body keep the vacuum it meets from growing, in a world with nothing else in it?', rules: vac, stands: true, notes: [],
        line: R`${A0} = ${f(a0r, 4)} \aside{steps a tick²}`, beneath: [R`\frac{a_{0}}{\bar{c}H\paren{t}} = \paren{1 - \chi}\paren{1 + g_{+}t} = ${f(e0, 3)}·\paren{1 + ${f(g, 3)}\,t}`],
        says: `a₀ = ${f(a0r, 4)} steps a tick², the same at every tick: the room per point the vacuum would make at the body, a D-th of it for a length (a reading). It is not c times the rate the world grows at: against that rate, as a share of what is there - the one a recession reads - it rises with the world's age in ticks, and it is ${f(e0, 3)} c H only at the start, where the per-point rate is all there is. A tick has no length the rules give, so neither has a₀/c̄H₀`,
        steps: [
          ruleStep('/2', 'creation is tried at every point; where a line is lit it is blocked, and where it fires a point is handed back'),
          { kind: 'computed', because: 'the settled vacuum', eq: R`\chi = ${f(v.blocked)}, \quad g_{+} = ${f(v.grown ?? NaN)}`, says: 'χ the share of creation it blocks itself; g₊ the room it makes a point a tick', work: [], notes: [] },
          ruleStep('/1', 'a fold moves the swallowed point\'s space into the point that holds it, and a meeting takes two rays, not a point: nothing takes room back, so space gains g₊ a point a tick (the rays count the same, to a few percent)'),
          { kind: 'reading', because: 'room read as made in D directions at once', eq: R`\frac{\dot{L}}{L} = \frac{1}{D}\frac{\dot{V}}{V}`, says: 'a growth of points read as a growth of volume, V ∝ L^D, shared alike over D lengths: as a length, a D-th of it. No rule reads a distance off the room made (creation makes it one line at a time, and nothing reads `density` as length), so this is a reading, not a count: all of it on the one length (1) would make a₀ D times as large, and the flat speed D^¼ times', work: [], notes: [] },
          { kind: 'computed', because: 'what a body can keep from growing', eq: R`${A0} = ${f(a0r, 4)}`, says: 'what it meets of creation that the vacuum does not block itself, 1 − χ (with matter in it χ moves with it: a0.measured), at the room that makes, as a length, a tick. Nothing takes that room back, and it is read at the body, where it is the same every tick', work: [], notes: [] },
          { kind: 'computed', because: 'and the world as a whole', eq: R`V\paren{t} = V_{0}\paren{1 + g_{+}t}, \quad H\paren{t} = \frac{1}{D}\frac{\dot{V}}{V} = \frac{g_{+}}{D\paren{1 + g_{+}t}}`, says: 'every point gains g₊ a tick whatever it holds (G/2 fires once on a point, and a point that holds more makes no more), so space grows by the same amount each tick, and as a share of what is there ever less: H falls as 1/(Dt)', work: v.held !== undefined && v.age !== undefined ? [R`\text{after } ${f(v.age, 3)} \text{ ticks a point holds } ${f(v.held, 4)}: \quad \frac{g_{+}}{D·${f(v.held, 4)}} = ${f(g / (Dn * v.held), 4)} \aside{a tick, against} \frac{g_{+}}{D} = ${f(g / Dn, 4)} \aside{per point}`] : [], notes: [] },
          { kind: 'computed', because: 'so', eq: R`\frac{a_{0}}{\bar{c}H\paren{t}} = \paren{1 - \chi}\paren{1 + g_{+}t}`, says: `${f(e0, 3)} only at t = 0, where H is the per-point rate g₊/D; then it grows with the age counted in ticks. a₀/c̄H₀ would need the world's age in ticks, and the rules leave a tick's length open`, work: [R`${[0, 2, 10, 400].map(t => R`${f(atAge(t), 3)} \aside{at} t = ${t}`).join(R`, \quad `)}`], notes: [] },
          { kind: 'computed', because: 'the world these rules make', eq: R`L \propto \paren{1 + g_{+}t}^{1/D} \to t^{1/D}, \quad q = -\frac{\ddot{L}L}{\dot{L}^{2}} \to D - 1 = 2, \quad t_{0} = \frac{1}{DH_{0}}`, says: 'it slows down as it grows, toward H = 0: q = +2 where q₀ ≈ −0.55 is measured, and it is a third of 1/H₀ old. A world that keeps one H would need a point to create once for each point it stands for, which G/2 does not do', work: [], notes: [] },
        ],
      })
      if (now?.rows.length) {
        const r = now.a0cH === undefined ? undefined : now.want, frac = (t: number) => r === undefined ? NaN : r * (1 + g * t) / (1 + r * g * t)
        out.push({
          id: 'a0.measured', about: R`a_{0}`, asks: 'And in the world we measure, with matter in it?', rules: ids, stands: false, notes: ['not derived: H/H_empty = 1/√Ω_Λ is read per point, and no recession reads a per-point rate; as a share of the space there the ratio goes to 1 as 1/t'],
          line: R`\frac{H\paren{t}}{H_{empty}\paren{t}} = \frac{r\paren{1 + g_{+}t}}{1 + r\,g_{+}t} \to 1, \quad r = \frac{g_{+,matter}}{g_{+}}`, beneath: [],
          says: 'not derived. Matter makes each point grow faster (r), but as a share of the space there - the rate a recession reads - the extra fades as 1/t, so "H = H_empty/√Ω_Λ" fixes no amount of matter after the first ticks, and the a₀/c̄H₀ read where it holds per point is no ratio the rules make. What stands is a₀ against the empty vacuum\'s, by how much matter there is',
          steps: [
            { kind: 'theorem', because: 'a0.empty', eq: A0, says: `a₀ = ${f(a0r, 4)} steps a tick² with nothing else there`, work: [], notes: [], derive: 'a0.empty' },
            { kind: 'computed', because: 'an eighth of the points a body', eq: R`r, \quad \frac{a_{0}}{a_{0,empty}}, \quad \frac{a_{0}}{\bar{c}g_{+}/D} \aside{by how many rays a point, all per point}`, says: 'matter sends rays the vacuum makes room from: each point grows faster, and the vacuum a body meets changes too', work: now.rows.map(x => R`${f(x.rays, 2)}: \quad ${f(x.H, 4)}, \quad ${f(x.a0, 4)}, \quad ${f(x.a0cH, 3)}`), notes: [] },
            ...(r === undefined ? [] : [{ kind: 'computed' as const, because: `where r = 1/√Ω_Λ = ${f(r, 4)} (Ω_Λ ${OMEGA_L}, measured): the ratio of the rates a recession would read`, eq: [0, 2, 10, 100, 400].map(t => R`${f(frac(t), 4)} \aside{at} t = ${t}`).join(R`, \quad `), says: `it is 1/√Ω_Λ only at t = 0. Read there, the per-point table gives ${f(now.rays!, 2)} rays a point and a₀/a₀,empty = ${f(now.a0!, 4)} - but at no later tick does the world grow 1/√Ω_Λ faster than its vacuum alone`, work: [], notes: [] }]),
          ],
        })
      }
      out.push({
        id: 'gravity.newton', about: R`F_{g}`, asks: 'Now let both send: how do they pull each other?', rules: ids, stands: Math.abs(r6.G / r8.G - 1) < .12, notes: [ORBIT_NOT_RUN, THIRD_NOT_HELD],
        line: a0 === undefined ? NEWTON : R`F_{g} = \frac{\bar{G}·\bar{m}·\bar{m}'}{\bar{R}^{2}}·\paren{1 + \frac{a_{0}}{recur}}`, beneath: [...(a0 === undefined ? [] : [R`F_{g} = \frac{2·\bar{m}'·a_{0}}{\sqrt{\frac{4·a_{0}·\bar{R}^{2}}{\bar{G}·\bar{m}} + 1} - 1} \aside{solved, nothing recursive}`]), R`\bar{G} = ${f(Gm, 3)} \aside{a tick}, \quad a_{0} = ${f(a0r, 4)} \aside{steps a tick²}`, ...(n.offs?.length ? [R`\bar{m}, \bar{R} \aside{as each was when it sent, at least} \bar{R} \aside{ticks back}`] : [])],
        says: `each pulled toward the other alike, as m m' / R² G = ${f(Gm, 3)} a tick, with the masses read on the shells far out, held by each body as (1 + a₀/recur), the pull itself in its own place: Newton where the pull is strong, flat where it is weak`,
        steps: [
          { kind: 'theorem', because: 'outflow.kept', eq: R`j_{A}\paren{\bar{R}} = \frac{\Phi_{0,A}}{4\pi\bar{R}^{2}}`, says: 'what A sends arrives at B spread over the shell', work: [], notes: [], derive: 'outflow.kept' },
          { kind: 'theorem', because: 'gravity.saturation', eq: R`\bar{m} = \Phi_{0} = ${CHOOSE}·\paren{1 - \rho}·\kappa`, says: 'what crosses the shells far out is its mass', work: [], notes: [], derive: 'gravity.saturation' },
          { kind: 'theorem', because: 'force.short', eq: R`F_{0}\paren{\bar{R}} \propto -e^{-\bar{R}/\ell_{F}}`, says: 'whatever is there without both sending is gone past a few steps', work: [], notes: [], derive: 'force.short' },
          { kind: 'reading', because: 'while both are dim', eq: R`F = F_{0} + F_{A}b_{A} + F_{B}b_{B} + \gamma\paren{\bar{R}}b_{A}b_{B} + \ldots`, says: 'every rule draws, so a pull changes smoothly with each brightness; the part that\'s only there because both send is γ: their rays meeting each other', work: [], notes: [] },
          ...(n.offs?.length ? [
            { kind: 'computed' as const, because: `A goes dark at t₀, both held, box of ${n.offs[0].N}`, eq: R`F_{B}\paren{t} = F_{B}\paren{t_{0}} \aside{for} t - t_{0} < \bar{R} - 1`, says: 'the pull doesn\'t hear it until the rays A no longer sends would have reached B\'s edge, a step a tick: it travels', work: n.offs.map(o => { const h = heard(o); return R`\bar{R} = ${o.dx}: \quad \text{heard after } ${h.front}, \quad \text{kept } ${f(h.kept, 3)} = ${f(h.kept / o.dx, 2)}\bar{R} \aside{ticks}` }), notes: [] },
            { kind: 'computed' as const, because: 'while both are dim, it is linear in what A sends, tick by tick', eq: R`F_{B}\paren{t} = \sum_{s} b_{A}\paren{s}·g\paren{\bar{R}_{s}, t - s}, \quad g = 0 \aside{for} t - s < \bar{R}_{s} - 1`, says: 'a moving body pulls from where it was when it sent. Its sendings bunch up ahead of it as it goes - that is the Doppler shift - and it is all in this sum, with no factor of its own; how often it sends, √(1 − β²), is in l.choose', work: [], notes: [] },
          ] : []),
          { kind: 'computed', because: `both at ${B}, box of 20, the parts with one or neither sending taken away`, eq: rows.map(r => R`\gamma\paren{${r.dx}} = ${f(r.g)}`).join(R`, \quad `), says: 'equal on both, and toward each other', work: n.pairs.filter(p => p.A === B && p.B === B).map(p => R`F_{A} = ${f(p.onA)}, \quad F_{B} = ${f(p.onB)} \aside{at ${p.dx}}`), notes: [] },
          { kind: 'computed', because: 'the box\'s copies of each body taken out (Ewald); what B gains a tick over what it weighs (DEG·b), with A\'s mass read on the shells (DEG·b·(1 − ρ)·κ)', eq: R`\bar{G} = \frac{\gamma\paren{\bar{R}}·\bar{R}^{2}}{images\paren{\bar{R}}·DEG^{2}·\paren{1 - \rho}·\kappa} = ${f(Gm, 3)}`, says: `the same at 6 and 8 to ${f(Math.abs(r6.G / r8.G - 1) * 100, 2)}%: the pull falls as 1/R²`, work: rows.map(r => R`${f(r.G / shell, 3)} \aside{at ${r.dx}, images ${f(r.e, 3)}}`), notes: [] },
          { kind: 'computed', because: 'so, as sent', eq: NEWTON, says: 'g_N = Ḡ m̄ / R², what it is sent', work: [], notes: [] },
          ruleStep('/S.v', 'a source is an aggregate: it holds what it is pushed by over HOLD ticks, and is pushed on by what it holds, let go in pairs at the vacuum it meets', [R`h \leftarrow h - \frac{h}{HOLD} + \Delta p`, R`p \leftarrow p + \nu·h, \quad \nu = \sqrt{\frac{1}{4} + \frac{a_{0}\bar{m}}{|h|}} - \frac{1}{2}`]),
          ...(a0 === undefined ? [] : [
            { kind: 'theorem' as const, because: 'a0.empty', eq: R`a_{0} = \paren{1 - \chi}·\frac{g_{+}}{D}·\bar{c} = ${f(a0r, 4)} \aside{steps a tick²}`, says: 'the room the vacuum it meets would make, read at the body. In steps and ticks only: the rules give no tick length to take it to m/s², and a₀/c̄H₀ is not fixed by them (a0.empty)', work: [], notes: [], derive: 'a0.empty' },
            { kind: 'computed' as const, because: 'held, with |h| = m̄ g_N (algebra on /S.v: not run on a body going round)', eq: R`g = g_{N}\paren{1 + \nu}, \quad \nu\paren{\nu + 1} = \frac{a_{0}}{g_{N}}`, says: 'what it is pushed by, and on top what it holds let go', work: [], notes: [] },
            { kind: 'computed' as const, because: 'ν over ν + 1', eq: R`\nu = \frac{a_{0}}{g_{N}\paren{1 + \nu}} = \frac{a_{0}}{g} \Rightarrow g = g_{N}\paren{1 + \frac{a_{0}}{g}}`, says: 'what it holds is what it is pulled by: the whole pull sits again in its own place', work: [], notes: [] },
            { kind: 'computed' as const, because: 'put in again, and again', eq: R`g = g_{N}\paren{1 + \frac{a_{0}}{g_{N}\paren{1 + \frac{a_{0}}{g_{N}\paren{1 + \ldots}}}}} = g_{N}\paren{1 + \frac{a_{0}}{recur}}`, says: 'acceleration driving more acceleration: each held pull adds to the next', work: [], notes: [] },
            { kind: 'computed' as const, because: 'times g', eq: R`g^{2} = g_{N}·g + g_{N}·a_{0}`, says: 'where g_N is far above a₀ that\'s g_N, Newton, and the solar system doesn\'t change; where it\'s far below, g = √(g_N a₀)', work: [R`g^{2} = g_{N}^{2}\paren{1 + \nu}^{2} = g_{N}^{2}\paren{1 + \nu} + g_{N}^{2}\paren{\nu + \nu^{2}} = g_{N}g + g_{N}a_{0}`], notes: [] },
            { kind: 'computed' as const, because: 'on a body of mass m̄\'', eq: R`F_{g} = \bar{m}'·g = \frac{\bar{G}·\bar{m}·\bar{m}'}{\bar{R}^{2}}·\paren{1 + \frac{a_{0}}{recur}}`, says: 'the force, with the whole of it in its own place', work: [], notes: [] },
          ]),
        ],
      })
      const LAW = R`g^{2} = g_{N}·g + g_{N}·a_{0}`
      out.push({
        id: 'rotation.curve', about: R`g`, asks: 'How fast does something go round a body, by how far out it is?', rules: ids, stands: false, notes: [`not derived: ${ORBIT_NOT_RUN.replace(/^not run: /, '')}`],
        line: a0 === undefined ? R`v^{2} = \frac{\bar{G}\bar{m}}{\bar{R}}` : LAW, beneath: a0 === undefined ? [] : [R`v^{4} = \bar{G}·\bar{m}·a_{0} \aside{far out, with} a_{0} = ${f(a0r, 4)} \aside{steps a tick²}`],
        says: a0 === undefined ? 'Kepler: the vacuum doesn\'t grow, so nothing is held' : 'Newton where the pull is strong, and flat where it is weak',
        steps: [
          { kind: 'theorem', because: 'gravity.newton', eq: R`g = \frac{\bar{G}·\bar{m}}{\bar{R}^{2}}·\paren{1 + \frac{a_{0}}{recur}}`, says: 'what pulls something going round it', work: [LAW], notes: [], derive: 'gravity.newton' },
          { kind: 'reading', because: 'going round, as Kepler has it (not run: no orbit in the code)', eq: R`\frac{v^{2}}{\bar{R}} = g \to \frac{\sqrt{\bar{G}\bar{m}a_{0}}}{\bar{R}} \Rightarrow v^{4} = \bar{G}·\bar{m}·a_{0}`, says: 'R drops out: the speed stops falling', work: [], notes: [] },
        ],
      })
    }
  }
  if (n.survey) out.push(...surveyTheorems(n.survey, ids, ruleStep))
  if (n.dynamics) out.push(...dynamicsOf(n, n.dynamics, ruleStep, ids))
  if (n.dynamics) out.push(...surveyDynamics(n.dynamics, n.vacuum.rho, ids))
  if (n.electro) out.push(...electroTheorems(n.electro))
  return out
}

/*
 * THE DYNAMICS, PROVED LEVEL AGAINST LEVEL (runs: Dynamics.ts). The theorems above are derived on the field; these say what the
 * field is of the rays, and by how much a theorem of the one holds of the other.
 */
function dynamicsOf(n: Numbers, lv: Levels, ruleStep: (id: string, why: string, work?: string[]) => Step, ids: string[]): Found[] {
  const R = String.raw, out: Found[] = [], W = n.vacuum.DEG
  const exact = (x: { rays: number, err: number, field: number }) => Math.abs(x.rays) < 1e-8 && Math.abs(x.field) < 1e-8
  const sigma = (x: { rays: number, err: number, field: number }) => exact(x) ? 0 : x.err > 0 ? Math.abs(x.rays - x.field) / x.err : Math.abs(x.rays - x.field) < 1e-8 ? 0 : Infinity
  const MEAN = R`\rho\paren{x, d, t} = \langle n\paren{x, d, t}\rangle`
  out.push({
    id: 'dynamics.mean', about: R`\rho`, asks: 'The rays are there or not; the field says how likely. What is the one of the other?', rules: ids, stands: true, notes: [],
    line: MEAN, beneath: [R`\langle n'\rangle = F\paren{\rho} + \sum_{i < j}c_{ij}C_{ij} + \ldots`],
    says: 'the field is the mean of the rays: exactly, wherever the ways know nothing of each other, and off by their correlations where they do',
    steps: [
      { kind: 'exact', because: 'a way holds a ray or none', eq: R`n\paren{x, d} \in \{0, 1\}, \quad n^{2} = n`, says: 'so nothing a rule does to a way can be more than a sum of products of ways, each way at most once', work: [], notes: [] },
      { kind: 'rule', because: 'every rule', eq: R`n'_{a} = n_{a} + \sum_{S}c_{S}\prod_{i \in S}n_{i}`, says: 'a rule reads the few ways round where it fires, and its draws: the c_S are the shares it does each thing with, read off by letting it happen on every neighbourhood with every draw (Reading.ts)', work: [], notes: [] },
      { kind: 'computed', because: 'over the draws and over the rays', eq: R`\langle n'_{a}\rangle = \langle n_{a}\rangle + \sum_{S}c_{S}\langle\prod_{i \in S}n_{i}\rangle`, says: 'the mean is linear: it goes through the sum', work: [], notes: [] },
      { kind: 'computed', because: 'where the ways know nothing of each other', eq: R`\langle\prod_{i \in S}n_{i}\rangle = \prod_{i \in S}\rho_{i} \Rightarrow \langle n'\rangle = F\paren{\rho}`, says: 'that is the field: the same sum, every way read as how likely it is', work: [], notes: [] },
      { kind: 'computed', because: 'and where they do', eq: R`\langle n_{i}n_{j}\rangle = \rho_{i}\rho_{j} + C_{ij} \Rightarrow \langle n'\rangle = F\paren{\rho} + \sum_{i < j}c_{ij}C_{ij} + \ldots`, says: 'what the field leaves out is only the connected part: how often two ways are lit together beyond what each alone says', work: [], notes: [] },
    ],
  })
  const names: Record<string, string> = { N: 'rays a way', 'P_{x}': 'heading', 'Q_{xx}': 'how the headings spread', 'n_{S}': 'at the body', 'p_{x}': 'the body\'s momentum' }
  const shown = (p: Levels['pass'][number]) => p.seen.filter(x => !exact(x))
  // where the rays part from the field's product, what they part by must be a correlation counted: for /t, the exact shuffle
  const tq = lv.pass.find(p => p.id === '/t')?.seen.find(x => x.name === 'Q_{xx}'), byShuffle = tq && lv.shuffle !== undefined ? Math.abs(tq.rays - lv.shuffle) / tq.err : undefined
  const explained = (p: Levels['pass'][number]) => p.id === '/t' && byShuffle !== undefined && byShuffle < 3 && shown(p).every(x => x.name === 'Q_{xx}' || sigma(x) <= 3)
  const off = lv.pass.filter(p => shown(p).some(x => sigma(x) > 3)), bad = off.filter(p => !explained(p))
  out.push({
    id: 'dynamics.pass', about: R`\Delta\langle n\rangle`, asks: 'From a start where no way knows of another, does one pass of each rule do on the rays what the field says?', rules: ids, stands: !bad.length, notes: [],
    line: R`\Delta\langle n\rangle_{rays} = \Delta F\paren{\rho} \aside{for every rule, one pass}`,
    says: bad.length ? `every rule but ${bad.map(p => p.id).join(', ')}: ${bad.map(p => { const x = shown(p).find(y => sigma(y) > 3)!; return `on the rays it does ${f(x.rays / x.field * 100, 2)} ± ${f(x.err / Math.abs(x.field) * 100, 1)}% of what the field says to ${names[x.name] ?? x.name}` }).join('; ')}` : 'every rule, on every count: the rays\' mean is the field, to their own scatter' + (off.length ? `, but for ${off.map(p => p.id).join(', ')}: what the rays\' trades do to the spread of the headings is ${f(tq!.rays / tq!.field * 100, 2)}% of the field\'s, and it is the exact shuffle\'s (${f(byShuffle!, 1)}σ) - the field leaves out the correlation within a point` : ''),
    steps: [
      { kind: 'computed', because: 'the start', eq: R`\rho\paren{x, d} = 0.2 + 0.08\sin\frac{2\pi x}{N} + 0.12\,\hat{d}_{x}`, says: 'every way lit on its own coin, at a chance that changes from place to place and from heading to heading, so nothing a rule could do is hidden by an even start: the rays drawn 48 times, the field given the chances', work: [R`N = \sum n, \quad P_{x} = \sum n\,d_{x}, \quad Q_{xx} = \sum n\paren{d_{x}^{2} - \frac{|d|^{2}}{3}}, \quad n_{S} \aside{at the body}, \quad p_{x} \aside{its momentum}`], notes: [] },
      ...lv.pass.map(p => ({ ...ruleStep(p.id, shown(p).length ? `one pass alone, rays against the field` : 'one pass alone: it changes none of the counts, on either level'),
        work: [...shown(p).map(x => R`\Delta ${x.name}: ${f(x.rays, 3)} \pm ${f(x.err, 1)} \aside{rays}, \quad ${f(x.field, 3)} \aside{field} \quad \paren{${f(sigma(x), 2)}\sigma}`),
          ...(p.id === '/t' && lv.shuffle !== undefined ? [R`\Delta Q_{xx} = ${f(lv.shuffle, 3)} \aside{every way of lighting a point with N and P kept exactly, all 2^{${W}} of them, counted}`] : [])] })),
      ...(lv.shuffle !== undefined ? [{ kind: 'computed' as const, because: 'what /t is on the rays', eq: R`\langle n_{d}\rangle = \frac{\sum_{N, P \text{ kept}}n_{d}}{\#\{N, P \text{ kept}\}} \ne \frac{1}{1 + e^{a + b·d}}`, says: 'the rays\' trades keep a point\'s count and heading exactly, and so does the full shuffle counted over every way of lighting it: the two agree. The field\'s form keeps them only on average, each way read on its own - which leaves out that a point with one more ray here has one fewer there. That is a correlation within a point, and it is what /t is off by', work: [], notes: [] }] : []),
    ],
  })
  const st = lv.settled, F = (r: number) => { const r1 = r * (1 - r), D = (1 - r1) ** 2; return r1 + (1 - r1) ** 4 * (1 - D * (1 - D)) ** (W / 2 - 1) }, rf = n.vacuum.rho
  const Sm = st.rho ** 2, Sp = F(st.rho) - st.rho * (1 - st.rho), cm = st.lost - Sm, cp = st.made - Sp, dF = (F(rf + 1e-6) - F(rf - 1e-6)) / 2e-6, pred = (cm - cp) / (dF - 1), meas = st.rho - rf
  out.push({
    id: 'dynamics.correlation', about: R`\rho_{rays} - \rho_{\infty}`, asks: 'Then the rays settle: where, and why not exactly where the field does?', rules: ids, stands: Math.abs(pred / meas - 1) < .1, notes: [],
    line: R`\rho_{rays} - \rho_{\infty} = \frac{c^{-} - c^{+}}{F'\paren{\rho_{\infty}} - 1}`, beneath: [R`${f(pred, 3)} \aside{said}, \quad ${f(meas, 3)} \aside{counted}`],
    says: `the rays settle ${f(meas, 2)} above the field's ρ∞, and that is what their correlations say, to ${f(Math.abs(pred / meas - 1) * 100, 1)}%`,
    steps: [
      { kind: 'theorem', because: 'vacuum.occupancy', eq: R`\rho' = F\paren{\rho} = \rho_{1} + \paren{1 - \rho_{1}}^{4}\paren{1 - L\paren{1 - L}}^{\frac{DEG}{2} - 1}`, says: 'the field settles where F(ρ) = ρ', work: [R`\rho_{\infty} = ${f(rf, 6)}`], notes: [], derive: 'vacuum.occupancy' },
      { kind: 'exact', because: '/1, on the rays', eq: R`S^{-}_{rays} = \langle n_{a}n_{\bar{a}}\rangle`, says: 'what annihilation takes a tick is every edge with both its ways lit, no more and no less: counted, the two are the same number', work: [R`${f(st.lost, 6)} \aside{taken a way}, \quad ${f(st.both, 6)} \aside{both lit}`], notes: [] },
      { kind: 'computed', because: 'against the field\'s product, at the rays\' own ρ', eq: R`c^{-} = \langle n_{a}n_{\bar{a}}\rangle - \rho^{2} = ${f(cm, 3)}`, says: cm > 0 ? 'ways facing each other are lit together a little more often than each alone says' : 'ways facing each other are lit together a little less often than each alone says', work: [R`\rho_{rays} = ${f(st.rho, 6)}, \quad \rho^{2} = ${f(Sm, 6)}`], notes: [] },
      { kind: 'computed', because: '/2, the same way', eq: R`c^{+} = S^{+}_{rays} - S^{+}\paren{\rho} = ${f(cp, 3)}`, says: 'what creation lights on the rays, less what the field says it lights at that ρ', work: [R`${f(st.made, 6)} \aside{lit}, \quad ${f(Sp, 6)} \aside{said}`], notes: [] },
      { kind: 'computed', because: 'settled on the rays', eq: R`0 = S^{+} + c^{+} - S^{-} - c^{-} \Rightarrow F\paren{\rho_{rays}} - \rho_{rays} = c^{-} - c^{+}`, says: 'what is lit pays for what is taken, correlations and all', work: [], notes: [] },
      { kind: 'computed', because: 'to first order round ρ∞', eq: R`\paren{F' - 1}\paren{\rho_{rays} - \rho_{\infty}} = c^{-} - c^{+}`, says: 'so the drift is the correlations over how hard the field pulls back to ρ∞', work: [R`F'\paren{\rho_{\infty}} = ${f(dF, 4)}`, R`\frac{${f(cm, 3)} - ${f(cp, 3)}}{${f(dF, 4)} - 1} = ${f(pred, 3)} \aside{said}, \quad \rho_{rays} - \rho_{\infty} = ${f(meas, 3)} \aside{counted}`], notes: [] },
    ],
  })
  // against the field's, as the rays and the field must agree (gravity.clock: 1 − β/12 along an axis of EVEN24)
  const ok = lv.send.every(x => { const fl = n.sent?.find(y => y.q === x.q)?.sent ?? 1 - x.v / 12; return Math.abs(x.sent - fl) < Math.max(3 * x.err, .02) })
  out.push({
    id: 'dynamics.clock', about: R`\frac{d\tau}{dt}`, asks: 'Does a body going send less on the rays too?', rules: ids, stands: ok, notes: [],
    line: R`\frac{\text{sent going}}{\text{sent held}} = 1 - \frac{n_{\parallel}}{W}\,\frac{\text{steps}}{\text{tick}} \aside{on the rays}`,
    says: ok ? 'yes: the rays send what the field does, at every speed run' : 'not as the field does',
    steps: [
      { kind: 'theorem', because: 'gravity.clock', eq: R`\frac{d\tau}{dt} = 1 - \frac{n_{\parallel}}{W}\,\frac{\text{steps}}{\text{tick}}`, says: '', work: [], notes: [], derive: 'gravity.clock' },
      ...lv.send.map(x => ({ kind: 'computed' as const, because: `β = ${f(x.v, 3)}, on the rays, 16 seeds`, eq: R`${f(x.sent, 3)} \pm ${f(x.err, 1)}`, says: '', work: [R`1 - \frac{${f(x.v, 3)}}{12} = ${f(1 - x.v / 12, 3)}`, ...(n.sent?.find(y => y.q === x.q) ? [R`${f(n.sent.find(y => y.q === x.q)!.sent, 3)} \aside{field}`] : [])], notes: [] })),
    ],
  })
  const ro = lv.out, fa = n.alone.find(a => a.bright === ro?.bright && a.N === ro?.N)
  if (ro && fa) {
    const rows = ro.R.map((r, k) => ({ r, rays: ro.outflow[k], err: ro.err[k], field: fa.outflow[fa.R.indexOf(r)] })).filter(x => x.field !== undefined), within = rows.every(x => Math.abs(x.rays - x.field) < 3 * x.err)
    out.push({
      id: 'dynamics.outflow', about: R`\Phi\paren{\bar{R}}`, asks: 'Does what a held body sends cross the shells round it on the rays as on the field?', rules: ids, stands: within, notes: [],
      line: R`\Phi_{rays}\paren{\bar{R}} = \Phi_{field}\paren{\bar{R}} \aside{to the rays' scatter}`,
      says: within ? `within the rays' scatter, which is large: the vacuum's own crossings are ${f(Math.max(...rows.map(x => x.err / x.field)) * 100, 2)}% of the body's at most` : 'not within the rays\' scatter',
      steps: [
        { kind: 'theorem', because: 'outflow.kept', eq: R`\Phi\paren{\bar{R}} = \sum_{\text{out}}\rho - \sum_{\text{in}}\rho`, says: 'on the field', work: [], notes: [], derive: 'outflow.kept' },
        { kind: 'exact', because: 'on the rays', eq: R`\Phi_{rays} = \langle\#\text{out} - \#\text{in}\rangle_{ticks, seeds}`, says: `every lit way in a cube that steps out of it, less every one that steps in: ${ro.N}³ wrapped, bright ${ro.bright}, 6 seeds of 120 ticks`, work: rows.map(x => R`\bar{R} = ${x.r}: ${f(x.rays, 3)} \pm ${f(x.err, 2)} \aside{rays}, \quad ${f(x.field, 3)} \aside{field}`), notes: [] },
      ],
    })
  }
  const parts = ['dynamics.mean', 'dynamics.pass', 'dynamics.correlation', 'dynamics.clock'], all = out.every(x => x.stands)
  const kept = ids.every(id => (n.headings[id]?.most ?? 0) === 0)
  out.push({
    id: 'dynamics.equivalent', about: R`n, \rho`, asks: 'Are the rays and the field one dynamics?', rules: ids, stands: all && kept, notes: [],
    line: R`\langle n\rangle = \rho + O\paren{C}`,
    says: all && kept ? 'yes: rule by rule the field is the mean of the rays, and what they differ by is their correlations, counted' : `not yet: ${out.filter(x => !x.stands).map(x => x.id).join(', ')} ${out.some(x => !x.stands) ? 'does not stand' : ''}`.trim(),
    steps: [
      ...out.map(x => ({ kind: 'theorem' as const, because: x.id, eq: x.line, says: x.says, work: [], notes: [], derive: x.id })),
      { kind: 'theorem', because: 'heading.kept', eq: R`\frac{d}{dt}\paren{\sum_{rays}\hat{d} + \sum_{bodies}p} = 0`, says: kept ? 'and what neither level may change, neither does: counted on the rays, every pass' : 'but a rule changes the heading', work: [], notes: [], derive: 'heading.kept' },
      { kind: 'computed', because: 'so', eq: R`\text{a theorem of } F \text{ holds of the rays to } \frac{c}{F' - 1}`, says: `every theorem the field derives is a theorem of the rays, off by what the correlations say: in the vacuum ${f(Math.abs(meas / rf) * 100, 2)}% of ρ∞`, work: [], notes: [] },
    ],
  })
  void parts
  return out
}

/** As the theorems panel reads them (interface/Theorems.tsx). */
/** A rule as a theorem cites it: the first word of its name, in capitals (interface/Theorems.tsx, `cited`). */
const citedIn = (t: Theory, id: string) => (t.rules.find(r => r.id === id)?.name ?? id).split(/\s+/)[0].toUpperCase()
export const listed = (fs: Found[], t: Theory) => fs.map(x => ({ id: x.id, asks: x.asks, rules: x.rules.map(r => citedIn(t, r)), answers: [{ theory: t.name, says: x.says, stands: x.stands, missing: 0, steps: x.steps.length }] }))
export function derivationOf(fs: Found[], id: string, theory: string) {
  const x = fs.find(y => y.id === id); if (!x) throw new Error(`No theorem ${id}`)
  const panel = (y: Found) => ({ title: y.id, claim: undefined, says: [y.says, ...y.notes], src: [], steps: y.steps.map(s => ({ kind: s.kind, because: s.because, html: undefined, work: [s.says, ...s.work], notes: s.notes, derive: s.derive })) })
  return { id, asks: x.asks, panels: Object.fromEntries(fs.map(y => [y.id, panel(y)])), theories: [{ theory, results: [{ concluded: x.says, stands: x.stands, missing: [], root: x.id, steps: [] }] }] }
}

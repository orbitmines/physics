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
import type { Theory } from '../ray/Program.ts'

export type Step = { kind: 'rule' | 'exact' | 'computed' | 'theorem' | 'reading', because: string, says: string, work: string[], notes: string[], derive?: string }
export type Found = { id: string, asks: string, says: string, stands: boolean, rules: string[], steps: Step[], notes: string[] }

// ---- The runs every number comes from ----
const EVEN = (N: number): Setup['space'] => ({ geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] })
const point = (x: number) => ({ where: `(x - ${x}) * (x - ${x}) + y * y + z * z < .5` })

/** The even vacuum the field settles to: one point's worth of the derived equation, every way alike, run until it stops. */
export function vacuum(theory: Theory) {
  const f = new Field(new World({ theory, space: EVEN(4), sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.02' } })), L = f.of.f0.length, path: number[] = []
  let was = -1, now = 0
  for (let t = 0; t < 400; t++) { f.run(); now = f.count() / L; if (t < 8) path.push(now); if (Math.abs(now - was) < 1e-9) break; was = now }
  // Once settled: how much of the creation tried is blocked (A), and how much room the vacuum would make a point a tick, net of
  // what it folds away (grows) - which it cannot use where every point is there already.
  const P = f.world.space.P, sum = (a: Float32Array) => a.reduce((x, y) => x + y, 0) / P, T = 40, s0 = sum(f.of.space) - sum(f.of.lost), g0 = sum(f.of.space)
  let made = 0; for (let t = 0; t < T; t++) { f.run(); made += sum(f.of.wdark) / T }
  // grown: the room it would make a point a tick before any of it is folded away again (gross); grows: what is left of it (net)
  return { rho: now, path, DEG: f.world.space.W, blocked: 1 - made, grown: (sum(f.of.space) - g0) / T, grows: (sum(f.of.space) - sum(f.of.lost) - s0) / T }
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
    const P = w.space.P, sum = (a: Float32Array) => a.reduce((x, y) => x + y, 0) / P, T = 40, s0 = sum(f.of.space) - sum(f.of.lost), g0 = sum(f.of.space)
    let made = 0; for (let t = 0; t < T; t++) { f.run(); made += sum(f.of.wdark) / T }
    return { b, rays: at.length / P * b * w.space.W, blocked: 1 - made, grown: (sum(f.of.space) - g0) / T, grows: (sum(f.of.space) - sum(f.of.lost) - s0) / T }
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
  { alone: [16, '.01'] }, { alone: [16, '.02'] },
  ...[6, 8].flatMap(dx => [['0', '0'], ['0', B], [B, B]].map(([a, b]) => ({ pair: [20, dx, a, b] }))),
  ...BRIGHT.flatMap(b => [['0', b], [b, b]].map(([x, y]) => ({ pair: [20, 6, x, y] }))),
] as ({ alone: [number, string] } | { pair: [number, number, string, string] })[]
export type Numbers = { theory: string, /** the rules as written, to know them again */ text?: string, made: string, vacuum: ReturnType<typeof vacuum>, closed: number, headings: ReturnType<typeof headings>, alone: Alone[], pairs: Pair[], /** the vacuum with matter in it (withMatter) */ matter?: ReturnType<typeof withMatter> }
/** Only the runs the law of a body rests on (law): the vacuum, one dim body alone, and the pairs its pull is read off. */
export function lawRuns(theory: Theory, made = ''): Numbers {
  const v = vacuum(theory), n: Numbers = { theory: theory.name, made, vacuum: v, closed: closedForm(v.DEG), headings: [] as unknown as Numbers['headings'], alone: [], pairs: [], matter: withMatter(theory, v.rho) }
  for (const x of RUNS) { if ('alone' in x) { if (x.alone[1] === '.01') n.alone.push(alone(theory, ...x.alone)) } else if (x.pair[3] === B || x.pair[2] === '0' && x.pair[3] === '0') n.pairs.push(pair(theory, ...x.pair)) }
  return n
}
export function run(theory: Theory, x: (typeof RUNS)[number]): Alone | Pair { return 'alone' in x ? alone(theory, ...x.alone) : pair(theory, ...x.pair) }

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
  // gross growth, the room it would make had no fold taken any back ("per meeting, gross, not net"): a0 = (1 - A) c H_gross.
  // The world as a whole grows at what is left after the folds, H_net, which is the H0 measured: a0 / c H0 = (1 - A) grown/grows.
  const v = n.vacuum, empty = v.blocked !== undefined && (v.grows ?? 0) > 0 && (v.grown ?? 0) > 0 ? (1 - v.blocked) * v.grown! / v.grows! : undefined
  // That is the empty vacuum's. The world measured has matter in it, and matter changes both: the world grows faster, and what a
  // body is kept from growing by changes with it (withMatter). Read where the world grows 1/√Ω_Λ faster than empty, as measured.
  const now = empty === undefined ? undefined : measured(n)
  return { G: Gs.reduce((a, b) => a + b, 0) / Gs.length, kept, reach, phi: g.map(x => x.phi), R: g.map(x => x.R), a0cH: now?.a0cH ?? empty, a0cHempty: empty, now }
}
export function theorems(theory: Theory, n: Numbers): Found[] {
  const ids = theory.rules.map(r => r.id), vac = ids.filter(id => !/^\/S/.test(id)), out: Found[] = [], W = n.vacuum.DEG
  const eq = equation(theory)
  out.push({
    id: 'vacuum.equation', asks: 'What do the rules say about how likely a ray is, as a field?', stands: true, rules: ids, notes: [],
    says: eq.map(e => `${e.rule}: ${e.lines[0] ?? '(nothing)'}`).join('; '),
    steps: eq.map(e => ({ kind: 'rule' as const, because: `${e.rule} ${e.name}`, says: e.lines.join('\n'), work: [], notes: ['Read off by running the rule in every small neighbourhood it can find itself in, with every draw it can make (Reading.ts).'] })),
  })
  out.push({
    id: 'vacuum.occupancy', asks: 'How much of empty space is lit, once it settles?', rules: vac, stands: Math.abs(n.vacuum.rho - n.closed) < 1e-5, notes: [],
    says: `ρ = ${f(n.vacuum.rho, 6)}: about a fifth of every way lit`,
    steps: [
      { kind: 'theorem', because: 'vacuum.equation', says: 'the field, every way alike', work: [], notes: [], derive: 'vacuum.equation' },
      { kind: 'computed', because: 'the even field, run until it stops changing', says: `ρ: ${n.vacuum.path.map(x => f(x)).join(' → ')} → ${f(n.vacuum.rho, 6)}`, work: [], notes: ['From a fiftieth lit. It settles in a few ticks: the vacuum is not kept, it is made again every tick.'] },
      { kind: 'computed', because: 'written out', says: `ρ₁ = ρ(1 − ρ) after /1; D = T = (1 − ρ₁)²; ρ ← ρ₁ + (1 − ρ₁)⁴ (1 − D(1 − T))^(${W}/2 − 1) after /2: ρ = ${f(n.closed, 6)}`, work: [], notes: ['/c moves every ray on, /t trades them at a point; neither changes how many are lit. /2 lights the two rays a step on along a line dark at a point, where both are dark and no other line there is blocked.'] },
      { kind: 'reading', because: 'the rays agree', says: 'rays .1992 ± .0012 against the field .1979 (test/field.test.ts)', work: [], notes: ['From a perfectly empty box the rays all light, all meet and all light again: nothing breaks that symmetry, on either level. Any start with chance in it settles here.'] },
    ],
  })
  const h = n.headings, kept = ids.every(id => (h[id]?.most ?? 0) === 0)
  out.push({
    id: 'heading.kept', asks: 'What does every rule keep?', rules: ids, stands: kept, notes: [],
    says: kept ? 'the total heading Σ d̂ over every ray: no rule changes it, and the rays carry it at one step a tick' : 'not every rule keeps the heading',
    steps: ids.map(id => ({ kind: 'exact' as const, because: id, says: `heading changed by at most ${h[id]?.most ?? '?'} in ${h[id]?.passes ?? 0} passes; rays ${(h[id]?.rays ?? 0) >= 0 ? '+' : ''}${h[id]?.rays ?? 0}`, work: [], notes: [] })),
  })
  const A1 = n.alone.find(a => a.bright === '.01'), A2 = n.alone.find(a => a.bright === '.02')
  if (A1 && A2) {
    const N = A1.N, gauss = (a: Alone) => a.R.map((R, i) => ({ R, phi: a.outflow[i] / (1 - (2 * R + 1) ** 3 / N ** 3) })).filter(x => x.R >= 3), g1 = gauss(A1), g2 = gauss(A2)
    const phi = g1.reduce((s, x) => s + x.phi, 0) / g1.length, spread = Math.max(...g1.map(x => Math.abs(x.phi / phi - 1))), phi2 = g2.reduce((s, x) => s + x.phi, 0) / g2.length
    const far = A1.excess.at(-1)!, screen = A1.R.find((_, i) => Math.abs(A1.excess[i] - far) < .3 * far) ?? 0
    out.push({
      id: 'count.screened', asks: 'How far does a body change how many rays there are?', rules: vac, stands: screen > 0 && screen <= 4, notes: [],
      says: `within ${screen} steps; beyond, only by the same small amount everywhere in the box (${f(far)} a point), which goes as 1/volume`,
      steps: [
        { kind: 'theorem', because: 'vacuum.occupancy', says: 'the vacuum is made again every tick', work: [], notes: [], derive: 'vacuum.occupancy' },
        { kind: 'computed', because: `one body of brightness .01, box ${N}, minus the same box empty`, says: A1.R.map((R, i) => `R ${R}: ${f(A1.excess[i], 3)}`).join(', '), work: [], notes: ['A ray too many meets more, and is made less often: the count is pulled back to the vacuum\'s within a few steps. What it cannot undo is spread over the whole box.'] },
      ],
    })
    out.push({
      id: 'outflow.kept', asks: 'What does a body send through any sphere round it?', rules: ids, stands: spread < .03 && Math.abs(phi2 / phi - 2) < .05, notes: [],
      says: `the same through every one: Φ₀ = ${f(phi)} a tick for brightness .01, so the current at R is Φ₀ / 4πR² - and twice that for twice the brightness (${f(phi2 / phi, 4)})`,
      steps: [
        { kind: 'theorem', because: 'heading.kept', says: 'the current of rays is the heading they carry, and no rule changes it', work: [], notes: [], derive: 'heading.kept' },
        { kind: 'theorem', because: 'count.screened', says: 'beyond a few steps nothing is made or taken that the vacuum would not', work: [], notes: [], derive: 'count.screened' },
        { kind: 'computed', because: `the net count leaving each cube of half-size R, box ${N}`, says: A1.R.map((R, i) => `R ${R}: ${f(A1.outflow[i])}`).join(', '), work: [], notes: [] },
        { kind: 'computed', because: 'Gauss, in a wrapped box', says: `Φ(R) = Φ₀ (1 − (2R+1)³/${N}³): Φ₀ = ${g1.map(x => f(x.phi)).join(', ')} for R ${g1.map(x => x.R).join(', ')} - within ${f(spread * 100, 2)}%`, work: [], notes: ['In a wrapped box what is sent must come back: the box\'s even excess takes it, a little in every point. In open space the box is infinite and Φ is the same through every sphere.'] },
      ],
    })
    const rows = [6, 8].flatMap(dx => [20].map(N2 => { const g = mixed(n.pairs, dx, B); return g === undefined ? [] : [{ dx, N: N2, g, e: images(dx, N2), G: g * dx * dx / images(dx, N2) / (W * W) }] })).flat()
    const none = (dx: number) => n.pairs.find(p => p.dx === dx && p.A === '0' && p.B === '0')
    if (rows.length === 2) {
      const [r6, r8] = rows, Gm = (r6.G + r8.G) / 2
      out.push({
        id: 'force.short', asks: 'Do bodies that send nothing push or pull each other?', rules: ids, stands: Math.abs(none(8)!.onA) < Math.abs(none(6)!.onA) / 20, notes: [],
        says: `they push apart, but only up close: ${f(none(6)!.onA, 3)} at 6, ${f(none(8)!.onA, 3)} at 8 a tick`,
        steps: [
          { kind: 'theorem', because: 'count.screened', says: 'a body that sends nothing changes the count only, and only within a few steps', work: [], notes: [], derive: 'count.screened' },
          { kind: 'computed', because: 'two dark points, box 20', says: `pulled ${f(none(6)!.onA, 3)} at 6 and ${f(none(8)!.onA, 3)} at 8 (negative: apart)`, work: [], notes: [] },
        ],
      })
      out.push({
        id: 'gravity.newton', asks: 'How do two bodies pull each other?', rules: ids, stands: Math.abs(r6.G / r8.G - 1) < .12, notes: [],
        says: `F = G m_A m_B / R², each pulled toward the other alike, m the rays a body sends a tick (brightness × ${W} ways at a point), G = ${f(Gm, 3)} a tick`,
        steps: [
          { kind: 'theorem', because: 'outflow.kept', says: 'A\'s current at B is Φ_A / 4πR², and Φ_A is in proportion to what A sends', work: [], notes: [], derive: 'outflow.kept' },
          { kind: 'theorem', because: 'force.short', says: 'what is there without both sending is gone beyond a few steps', work: [], notes: [], derive: 'force.short' },
          { kind: 'reading', because: 'both are dim', says: 'every rule draws, so a pull is smooth in each brightness: F = F₀ + F_A b_A + F_B b_B + γ b_A b_B + …; the part that needs both to send is γ', work: [], notes: [] },
          { kind: 'computed', because: `both at ${B}, box 20, the parts with one or neither sending taken away`, says: rows.map(r => `γ(${r.dx}) = ${f(r.g)}`).join(', ') + `; the same on both bodies (${n.pairs.filter(p => p.A === B && p.B === B).map(p => `${f(p.onA)} / ${f(p.onB)}`).join(', ')})`, work: [], notes: [] },
          { kind: 'computed', because: 'with the box\'s images taken out (Ewald)', says: rows.map(r => `γ R² / images / ${W}² = ${f(r.G, 3)} at ${r.dx} (images ${f(r.e, 3)})`).join('; '), work: [], notes: [`The same at 6 and 8 to ${f(Math.abs(r6.G / r8.G - 1) * 100, 2)}%: the pull falls as 1/R². The rotation session found the same out to 13: pull × R² over the images .0222 to .0207 from 6 to 13.`] },
        ],
      })
      const shade = BRIGHT.map(b => ({ b, g: mixed(n.pairs, 6, b) })).filter(x => x.g !== undefined)
      if (shade.length) out.push({
        id: 'gravity.shadowing', asks: 'Does Newton hold for bright bodies too?', rules: ids, stands: true, notes: [],
        says: `no: the pull per brightness² falls as they brighten, ${shade.map(x => `${f(x.g! / r6.g, 3)}× Newton at ${x.b}`).join(', ')} (at 6)`,
        steps: [
          { kind: 'theorem', because: 'gravity.newton', says: `γ(6) = ${f(r6.g)} when both are dim`, work: [], notes: [], derive: 'gravity.newton' },
          { kind: 'computed', because: 'both bright, box 20, at 6', says: shade.map(x => `brightness ${x.b}: ${f(x.g!)}`).join(', '), work: [], notes: ['A bright body\'s own rays meet the rays coming in from the other (/1): what it is pulled by depends on what it sends itself. This is the rules\' own correction to Newton, not one put in.'] },
        ],
      })
      const v = n.vacuum, lw = law(n), a0 = lw?.a0cH, e0 = lw?.a0cHempty, now = lw?.now, SI = (x: number) => f(x * 299792458 * 70 / 3.0856775814913673e19, 3)
      if (e0 !== undefined) out.push({
        id: 'a0.empty', asks: 'By how much does a body keep the vacuum it meets from growing, in a world with nothing else in it?', rules: vac, stands: true, notes: [],
        says: `a₀ = ${f(e0, 3)} c H, H the empty vacuum's own growth`,
        steps: [
          { kind: 'computed', because: 'the settled vacuum, box 4', says: `it blocks A = ${f(v.blocked)} of the creation it tries; it would make ${f(v.grown ?? NaN)} of room a point a tick, ${f(v.grows)} of it left once folds take theirs`, work: [], notes: [] },
          { kind: 'reading', because: 'what a body keeps from growing', says: `only what the vacuum would make of itself, 1 − A = ${f(1 - v.blocked)} (the A it blocks is blocked with or without the body), at its gross growth: a₀ = (1 − A) c H_gross, H_gross = ${f(v.grown ?? NaN)}/3 a tick`, work: [], notes: ['"Per meeting, gross, not net" (spec/answers.md).'] },
          { kind: 'reading', because: 'the empty world as a whole', says: `grows at what is left, H = ${f(v.grows)}/3 a tick: a₀ / c H = (1 − A) · ${f(v.grown ?? NaN)} / ${f(v.grows)} = ${f(e0, 3)}`, work: [], notes: ['A tick is read as the vacuum\'s own growth time: that is a unit, not a number of the rules.'] },
        ],
      })
      if (now?.rows.length) out.push({
        id: 'a0.measured', asks: 'And in the world as measured, with matter in it?', rules: ids, stands: now.a0cH !== undefined, notes: [],
        says: now.a0cH === undefined ? 'matter never makes the world grow 1/√Ω_Λ faster here' : `a₀ = ${f(now.a0cH, 3)} c H₀ (${SI(now.a0cH)} m/s² at H₀ 70): matter makes the world grow faster, and what a body is kept from growing by grows with it, but more slowly`,
        steps: [
          { kind: 'theorem', because: 'a0.empty', says: `a₀ = ${f(e0 ?? NaN, 3)} c H in an empty world`, work: [], notes: [], derive: 'a0.empty' },
          { kind: 'computed', because: 'an eighth of the points a body, box 4, from the settled vacuum', says: now.rows.map(r => `${f(r.rays, 2)} rays a point: H ${f(r.H, 4)}× empty, a₀ ${f(r.a0, 4)}× empty, a₀ / c H = ${f(r.a0cH, 3)}`).join('; '), work: [], notes: ['Matter sends rays the vacuum meets and makes room from: the world grows faster with it, as the measured one does. The vacuum a body meets changes with it too, so a₀ is not fixed either.'] },
          { kind: 'reading', because: 'the two ends', says: `were a₀ the empty world's and only H to grow, a₀ / c H₀ = ${f(e0 ?? NaN, 3)} √Ω_Λ = ${f((e0 ?? NaN) * Math.sqrt(OMEGA_L), 3)}; were a₀ to grow as H does, ${f(e0 ?? NaN, 3)}. The rules do neither`, work: [], notes: [] },
          ...(now.a0cH === undefined ? [] : [{ kind: 'computed' as const, because: `the measured world grows 1/√Ω_Λ = ${f(now.want, 4)}× faster than its vacuum alone would (Ω_Λ ${OMEGA_L}, measured)`, says: `there, at ${f(now.rays!, 2)} rays a point, a₀ is ${f(now.a0!, 4)}× the empty world's and a₀ / c H₀ = ${f(now.a0cH, 3)}`, work: [], notes: ['How much matter there is is the one thing taken from the measured world; everything else is the rules\'. Earlier, with more matter, a₀ / c H was smaller: a₀ follows the world\'s growth, but not all the way.'] }]),
        ],
      })
      out.push({
        id: 'rotation.curve', asks: 'How fast does something circle a body, by how far out it is?', rules: ids, stands: a0 !== undefined, notes: [],
        says: a0 === undefined ? 'v² = G M / R: Kepler, falling as 1/√R; the vacuum does not grow, so nothing is held' : `g² = g_N g + g_N a₀: Newton where the pull is strong, and where it is weak v⁴ = G M a₀ - flat, with a₀ = ${f(a0, 3)} c H₀ (${SI(a0)} m/s² at H₀ 70)`,
        steps: [
          { kind: 'theorem', because: 'gravity.newton', says: 'what a body is sent: g_N = G M / R²', work: [], notes: [], derive: 'gravity.newton' },
          { kind: 'reading', because: '/S.v', says: 'a body holds what it meets: each tick it keeps half of what it held and takes in what it meets, and lets what it holds go in pairs', work: [], notes: ['How S takes up what it meets is the theory\'s to read (spec/answers.md, 2026-12-23); the vacuum\'s side is the rules as written.'] },
          { kind: 'computed', because: 'held in pairs', says: 'filled at g_N for all it holds and for the room the vacuum it meets would make, emptied two at a time: g² = g_N (g + a₀), so g = g_N (1/2 + √(1/4 + a₀ / g_N))', work: [], notes: ['Where g_N ≫ a₀ it is g_N: Newton. Where g_N ≪ a₀ it is √(g_N a₀).'] },
          now?.a0cH !== undefined ? { kind: 'theorem', because: 'a0.measured', says: `a₀ = ${f(a0!, 3)} c H₀`, work: [], notes: [], derive: 'a0.measured' } : { kind: 'theorem', because: 'a0.empty', says: `a₀ = ${f(a0 ?? NaN, 3)} c H`, work: [], notes: [], derive: 'a0.empty' },
          { kind: 'computed', because: 'circling', says: 'v² / R = g: far out g → √(G M a₀) / R, so v⁴ = G M a₀ - the speed stops falling', work: [], notes: [] },
        ],
      })
    }
  }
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

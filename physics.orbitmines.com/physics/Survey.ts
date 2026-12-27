/*
 * THE DYNAMICS, SURVEYED (spec/dynamics-survey.md). What G's rules do in settings the theorems above don't run: bodies of many points,
 * a third body in the way, bodies sending only some ticks, the vacuum disturbed. Each is a run on the field, read off as the
 * theorems above are, and none is told what it should come to: where a law is read off, how well it holds is said beside it.
 */
import { World, AS_WRITTEN, type Setup } from './World.ts'
import { Field } from './Field.ts'
import type { Theory } from '../ray/Program.ts'
import type { Found, Step } from './Derivation.ts'
import type { Levels } from './Dynamics.ts'

const EVEN = (N: number): Setup['space'] => ({ geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] })
const DIM = '.04'
type Src = { name: string, at: string[], bright: string, when?: string }

/**
 * The mixed part of B's pull along x: what is there only because A and B both send - both, less A alone, less B alone, plus neither
 * (others there at their own brightness all four times) - a tick, over ticks 30 to 90, on the field, as sent (gravity.newton).
 */
function mixedOn(theory: Theory, N: number, A: Src, Bd: Src, others: Src[] = [], from = 30, to = 90) {
  const go = (a: boolean, b: boolean) => {
    const sources = [{ ...A, bright: a ? A.bright : '0' }, { ...Bd, bright: b ? Bd.bright : '0' }, ...others].map(s => ({ name: s.name, points: { at: s.at }, bright: s.bright, ...(s.when ? { when: s.when } : {}) }))
    const w = new World({ theory, space: EVEN(N), sources, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } })
    const f = new Field(w, true), p = () => w.of.momentum[3] + f.of.push[3]; f.run(from); const x = p(); f.run(to - from); return (p() - x) / (to - from)
  }
  return go(true, true) - go(true, false) - go(false, true) + go(false, false)
}

// ---- Newton in a wrapped box, any shape: the Ewald sum with the even background the box's vacuum is ----
function erfc(x: number) { const t = 1 / (1 + .5 * Math.abs(x)), y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (.37409196 + t * (.09678418 + t * (-.18628806 + t * (.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-.82215223 + t * .17087277))))))))); return x >= 0 ? y : 2 - y }
/** The pull at r (from a unit mass at the origin) in a wrapped box of side L, as a vector toward the mass, in units of 1/R². */
export function ewald(r: number[], L: number): number[] {
  const a = 5.6 / L, F = [0, 0, 0], n = [-3, -2, -1, 0, 1, 2, 3]
  for (const i of n) for (const j of n) for (const k of n) {
    const v = [r[0] - L * i, r[1] - L * j, r[2] - L * k], d = Math.hypot(...v); if (d < 1e-9) continue
    const g = erfc(a * d) + 2 * a * d / Math.sqrt(Math.PI) * Math.exp(-a * a * d * d); for (let m = 0; m < 3; m++) F[m] -= v[m] / d ** 3 * g
  }
  for (const i of n) for (const j of n) for (const k of n) {
    if (!i && !j && !k) continue; const kv = [i, j, k].map(c => 2 * Math.PI * c / L), k2 = kv[0] ** 2 + kv[1] ** 2 + kv[2] ** 2
    const g = 4 * Math.PI / L ** 3 / k2 * Math.exp(-k2 / (4 * a * a)) * Math.sin(kv[0] * r[0] + kv[1] * r[1] + kv[2] * r[2]); for (let m = 0; m < 3; m++) F[m] -= kv[m] * g
  }
  return F
}
const wrap = (v: number, L: number) => v - L * Math.round(v / L)
/** Newton's pull along x at `at` from a unit mass on every point of `from`, wrapped box L. */
export const newtonOf = (from: number[][], at: number[], L: number) => from.reduce((s, p) => s + ewald(at.map((v, i) => wrap(v - p[i], L)), L)[0], 0)

/** The points of each shape, in a wrapped box of side N. */
export function shapeOf(kind: string, N: number): number[][] {
  const R = Array.from({ length: N }, (_, i) => i - N / 2), out: number[][] = []
  if (kind === 'point') out.push([0, 0, 0])
  if (kind === 'line') for (const z of R) out.push([0, 0, z])
  if (kind === 'sheet') for (const y of R) for (const z of R) out.push([0, y, z])
  if (kind === 'shell') for (const x of R) for (const y of R) for (const z of R) { const r = Math.hypot(x, y, z); if (r >= 4.5 && r < 5.5) out.push([x, y, z]) }
  return out
}
const key = (p: number[]) => p.join(',')

/** RUN: a dim body of many points (a line, a sheet, a shell) and a dim point d along x: B's mixed pull, beside Newton summed over A's points. */
export type Shape = { survey: 'shape', N: number, kind: string, d: number, points: number, mixed: number, newton: number, centre: number }
export function shape(theory: Theory, N: number, kind: string, d: number): Shape {
  const pts = shapeOf(kind, N), m = mixedOn(theory, N, { name: 'A', at: pts.map(key), bright: DIM }, { name: 'B', at: [key([d, 0, 0])], bright: DIM }), b2 = Number(DIM) ** 2
  return { survey: 'shape', N, kind, d, points: pts.length, mixed: m, newton: b2 * newtonOf(pts, [d, 0, 0], N), centre: b2 * pts.length * newtonOf([[0, 0, 0]], [d, 0, 0], N) }
}

/** RUN: A at -4, B at +4 (dim), and a third body C at `at` with brightness `cb` there all along ('' for none): B's mixed pull. */
export type Shield = { survey: 'shield', N: number, cb: string, at: number[], mixed: number }
export function shield(theory: Theory, N: number, cb: string, at: number[]): Shield {
  return { survey: 'shield', N, cb, at, mixed: mixedOn(theory, N, { name: 'A', at: ['-4,0,0'], bright: DIM }, { name: 'B', at: ['4,0,0'], bright: DIM }, cb ? [{ name: 'C', at: [key(at)], bright: cb }] : []) }
}

/** RUN: A and B R apart, each sending every other tick: on the same ticks ('in') or on the others ('out'), or always ('on'). */
export type Phase = { survey: 'phase', R: number, which: 'on' | 'in' | 'out', mixed: number }
export function phase(theory: Theory, R: number, which: Phase['which']): Phase {
  const xa = -Math.floor(R / 2), xb = xa + R, wa = which === 'on' ? undefined : 't % 2 < 1', wb = which === 'on' ? undefined : which === 'in' ? 't % 2 < 1' : 't % 2 >= 1'
  return { survey: 'phase', R, which, mixed: mixedOn(theory, 20, { name: 'A', at: [`${xa},0,0`], bright: DIM, when: wa }, { name: 'B', at: [`${xb},0,0`], bright: DIM, when: wb }) }
}

/**
 * RUN: A sends P/2 ticks of every P, B dim R away, box N: the mixed part of B's pull tick by tick; its swing at the period over 2/π of
 * the always-on mixed pull (what it would swing by if the pull followed A at once), and its mean over half the always-on one.
 */
export type Pulse = { survey: 'pulse', N: number, R: number, P: number, still: number, swing: number, mean: number }
export function pulse(theory: Theory, N: number, R: number, P: number): Pulse { return pulses(theory, N, R, [P])[0] }
/** pulse at each of these periods, from one set of runs: what does not depend on the period (B alone, the empty box, the always-on
 * pair) is run once, as long as the longest period needs, and the same worlds give the same numbers as one run a period would. */
export function pulses(theory: Theory, N: number, R: number, Ps: number[]): Pulse[] {
  const xa = -Math.floor(R / 2), xb = xa + R
  const series = (A: string, Bb: string, when: string | undefined, T: number) => {
    const w = new World({ theory, space: EVEN(N), sources: [{ name: 'A', points: { at: [`${xa},0,0`] }, bright: A, ...(when ? { when } : {}) }, { name: 'B', points: { at: [`${xb},0,0`] }, bright: Bb }], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } })
    const f = new Field(w, true), p = () => w.of.momentum[3] + f.of.push[3], out: number[] = []; let was = p()
    for (let t = 0; t < T; t++) { f.run(1); const now = p(); out.push(now - was); was = now } return out
  }
  const warmOf = (P: number) => 60 + 2 * P - (60 % P), T = Math.max(90, ...Ps.map(P => warmOf(P) + 3 * P))
  // A dark sends nothing whenever it is said to: B alone and the empty box are the same worlds at every period
  const b = series('0', DIM, undefined, T), o = series('0', '0', undefined, T)
  const mixed = (ab: number[], a: number[]) => ab.map((v, t) => v - a[t] - b[t] + o[t])
  const still = mixed(series(DIM, DIM, undefined, 90), series(DIM, '0', undefined, 90)).slice(40).reduce((x, y) => x + y, 0) / 50
  return Ps.map(P => {
    const when = `t % ${P} < ${P / 2}`, warm = warmOf(P), tail = mixed(series(DIM, DIM, when, warm + 3 * P), series(DIM, '0', when, warm + 3 * P)).slice(warm)
    let c = 0, s = 0; tail.forEach((v, i) => { const t = warm + i; c += v * Math.cos(2 * Math.PI * t / P); s += v * Math.sin(2 * Math.PI * t / P) })
    return { survey: 'pulse' as const, N, R, P, still, swing: 2 * Math.hypot(c, s) / tail.length / (2 / Math.PI * Math.abs(still)), mean: tail.reduce((x, y) => x + y, 0) / tail.length / (still / 2) }
  })
}

/**
 * RUN: a body going at p/m = q (its mass held high, so it keeps its speed while it is pushed), held by nothing: what it gains a tick
 * along its way, from its 10th tick on. `own`: only movement, emission, transport and annihilation, from a dark start - so all it
 * meets is its own rays; `all`: every rule, in the settled vacuum. On the field (sent) or on the rays (seeds).
 */
export type Coast = { survey: 'coast', level: 'field' | 'rays', N: number, b: string, q: number, rules: 'own' | 'all', gain: number, err: number }
export function coast(theory: Theory, level: Coast['level'], N: number, b: string, q: number, rules: Coast['rules'], T = 30, seeds = 1): Coast {
  const M = 2000, th = rules === 'all' ? theory : { ...theory, rules: theory.rules.filter(r => ['/c', '/S.1', '/S.v', '/1'].includes(r.id)) }
  const mk = (seed: number) => new World({ theory: th, space: EVEN(N), sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: b, moves: true, mass: M, momentum: [Math.round(q * M), 0, 0] }], events: [], readings: AS_WRITTEN, seed, start: { lit: rules === 'all' ? '.197869' : '0' } })
  if (level === 'field') { const w = mk(1), f = new Field(w, true), p = () => w.of.momentum[0] + f.of.push[0]; f.run(10); const a = p(); f.run(T); return { survey: 'coast', level, N, b, q, rules, gain: (p() - a) / T, err: 0 } }
  const per = Array.from({ length: seeds }, (_, i) => { const w = mk((i + 1) * 977); w.run(10); const a = w.of.momentum[0]; w.run(T); return (w.of.momentum[0] - a) / T })
  const m = per.reduce((x, y) => x + y, 0) / per.length, e = Math.sqrt(per.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, per.length - 1) / per.length)
  return { survey: 'coast', level, N, b, q, rules, gain: m, err: e }
}

export type SurveyRun = { coast: [Coast['level'], number, string, number, Coast['rules'], number?, number?] } | { shape: [number, string, number] } | { shield: [number, string, number[]] } | { phase: [number, Phase['which']] } | { pulse: [number, number, number] } | { pulses: [number, number, number[]] }
export type Surveyed = Shape | Shield | Phase | Pulse | Coast
/** Every survey run, each independent of the others (`npm run derive` runs them beside the rest). */
export const SURVEY: SurveyRun[] = [
  { shape: [20, 'point', 4] }, { shape: [20, 'point', 6] }, { shape: [20, 'point', 8] },
  ...[4, 6, 8].flatMap(d => [{ shape: [20, 'line', d] as [number, string, number] }, { shape: [20, 'sheet', d] as [number, string, number] }]),
  { shape: [20, 'shell', 2] }, { shape: [20, 'shell', 3] }, { shape: [20, 'shell', 8] }, { shape: [20, 'shell', 9] },
  { shield: [24, '', [0, 0, 0]] }, ...['0', '.04', '.1', '.25', '1'].map(cb => ({ shield: [24, cb, [0, 0, 0]] as [number, string, number[]] })), { shield: [24, '1', [0, 4, 0]] }, { shield: [24, '1', [4, 4, 0]] },
  ...[4, 5, 6, 7].flatMap(R => (['on', 'in', 'out'] as const).map(which => ({ phase: [R, which] as [number, Phase['which']] }))),
  ...[.25, .5, 1, 2, -.5].map(q => ({ coast: ['field', 32, '.25', q, 'all'] as [Coast['level'], number, string, number, Coast['rules']] })), { coast: ['field', 20, '.25', .5, 'all'] },
  ...([['field', 16, '1', .5, 'own'], ['rays', 16, '1', .5, 'own', 2000, 8], ['rays', 16, '1', -.5, 'own', 2000, 8], ['field', 16, '1', .5, 'all'], ['rays', 16, '1', .5, 'all', 1000, 8]] as [Coast['level'], number, string, number, Coast['rules'], number?, number?][]).map(coast => ({ coast })),
  // every period at one R in one run (pulses): the derive puts them first, R 10 then R 6, each longest period first
  { pulses: [28, 6, [64, 32, 16, 8]] }, { pulses: [28, 10, [64, 32, 16]] },
]
export function surveyRun(theory: Theory, x: SurveyRun): Surveyed | Surveyed[] {
  if ('pulses' in x) return pulses(theory, ...x.pulses)
  return 'coast' in x ? coast(theory, ...x.coast) : 'shape' in x ? shape(theory, ...x.shape) : 'shield' in x ? shield(theory, ...x.shield) : 'phase' in x ? phase(theory, ...x.phase) : pulse(theory, ...x.pulse)
}

// ---- The theorems these runs give ----
const f = (x: number, d = 3) => Number(x.toPrecision(d)).toString()
const pct = (x: number, d = 2) => `${f(x * 100, d)}\\%`

export function surveyTheorems(sv: Surveyed[], ids: string[], ruleStep: (id: string, why: string, work?: string[]) => Step): Found[] {
  const R = String.raw, out: Found[] = []
  const shapes = sv.filter((x): x is Shape => x.survey === 'shape'), shields = sv.filter((x): x is Shield => x.survey === 'shield')
  const phases = sv.filter((x): x is Phase => x.survey === 'phase'), pulses = sv.filter((x): x is Pulse => x.survey === 'pulse')

  if (shapes.length) {
    // what each shape gives over Newton summed over its points; the shell's inside against the same mass all at its middle
    const K = (x: Shape) => x.mixed / x.newton, outside = shapes.filter(x => !(x.kind === 'shell' && x.d < 5)), inside = shapes.filter(x => x.kind === 'shell' && x.d < 5)
    const ks = outside.map(K), mean = ks.reduce((a, b) => a + b, 0) / ks.length, spread = Math.max(...ks.map(k => Math.abs(k / mean - 1)))
    const hollow = inside.map(x => Math.abs(x.mixed / x.centre)), most = Math.max(...hollow, 0)
    const row = (kind: string, name: string) => shapes.filter(x => x.kind === kind && (kind !== 'shell' || x.d > 5)).map(x => R`${name}, ${x.d} \aside{out}: ${f(K(x), 3)}`).join(R`, \quad `)
    const stands = spread < .1 && most < .03
    out.push({
      id: 'gravity.superposition', about: R`\vec{g}`, asks: 'A body of many points - a line, a sheet, a shell: does it pull as its points do, each by Newton, added up?', rules: ids, stands, notes: [],
      line: R`\vec{g}\paren{\vec{x}} = \sum_{i}\frac{\bar{G}\bar{m}_{i}}{|\vec{x} - \vec{x}_{i}|^{2}}\hat{e}_{i}`,
      beneath: [R`g_{sheet} = 2\pi\bar{G}\sigma, \quad g_{line} = \frac{2\bar{G}\lambda}{\bar{R}}, \quad g_{inside\ a\ shell} = 0`],
      says: stands ? `yes: a line, a sheet and a shell pull as Newton summed over their points, the same to ${f(spread * 100, 2)}% as one point does; inside the shell what is left is ${f(most * 100, 2)}% of the pull of the same mass at its middle` : `not to 10%: the shapes are off by up to ${f(spread * 100, 2)}%, the shell's inside by ${f(most * 100, 2)}%`,
      steps: [
        { kind: 'theorem', because: 'gravity.newton', eq: R`F_{g} = \frac{\bar{G}·\bar{m}·\bar{m}'}{\bar{R}^{2}}`, says: 'two points', work: [], notes: [], derive: 'gravity.newton' },
        { kind: 'reading', because: 'while every point is dim', eq: R`F = \ldots + \sum_{i}\gamma\paren{\bar{R}_{i}}b_{i}b' + \ldots`, says: 'every rule draws, so a pull changes smoothly with each point\'s brightness: what is there only because B and one of A\'s points send is that point\'s alone, and they add', work: [], notes: [] },
        { kind: 'computed', because: 'in a wrapped box', eq: R`K = \frac{F_{mixed}}{b^{2}\sum_{i}\vec{e}\paren{\vec{x} - \vec{x}_{i}}·\hat{x}}`, says: 'each point\'s pull with the box\'s copies of it, and the even background the box\'s vacuum is (Ewald): if the pull is Newton\'s, K is one number for every shape at every distance', work: [], notes: [] },
        { kind: 'computed', because: 'one point, box of 20, both at .04', eq: row('point', R`\text{point}`), says: '', work: [], notes: [] },
        { kind: 'computed', because: 'a line through the box, all its points at .04', eq: row('line', R`\text{line}`), says: 'Newton for a line falls as 1/R, and with the box\'s copies as the Ewald sum has it', work: [], notes: [] },
        { kind: 'computed', because: 'a sheet across the box', eq: row('sheet', R`\text{sheet}`), says: 'Newton for a sheet does not fall at all; with the box\'s even background it falls straight, as 1 − 2d/N - and so does this', work: [], notes: [] },
        { kind: 'computed', because: `a shell of radius 5, ${shapes.find(x => x.kind === 'shell')?.points ?? 0} points`, eq: row('shell', R`\text{shell}`), says: 'outside, as all of it at its middle', work: inside.map(x => R`${x.d} \aside{in}: F = ${f(x.mixed, 3)}, \quad \frac{F}{F_{all\ at\ the\ middle}} = ${pct(x.mixed / x.centre, 2)}`), notes: [] },
        { kind: 'computed', because: 'so', eq: R`K = ${f(mean, 3)} \pm ${pct(spread, 2)}`, says: 'one number for every shape: the pull is Newton\'s, point by point, added up - so a sheet pulls the same however far, a line as 1/R, and inside a shell there is none (Newton\'s shell theorem). That is what lets a galaxy be laid as its stars', work: [], notes: [] },
      ],
    })
  }

  const none = shields.find(x => !x.cb)
  if (none && shields.length > 1) {
    const between = shields.filter(x => x.cb && x.at.every(v => v === 0)).sort((a, b) => Number(a.cb) - Number(b.cb)), aside = shields.filter(x => x.cb && !x.at.every(v => v === 0))
    const by = (x: Shield) => x.mixed / none.mixed - 1, bright = between.find(x => x.cb === '1'), off = aside.map(by)
    const dim = between.filter(x => Number(x.cb) > 0 && Number(x.cb) <= .1).map(x => -by(x) / Number(x.cb)), slope = dim.length ? dim.reduce((a, b) => a + b, 0) / dim.length : NaN
    const stands = !!bright && by(bright) < -.1 && off.every(v => Math.abs(v) < Math.abs(by(bright)) / 3) && between.every((x, i) => i === 0 || by(x) <= by(between[i - 1]) + 1e-3)
    out.push({
      id: 'gravity.shielding', about: R`F_{AB}`, asks: 'A third body on the line between two others: does it take from their pull?', rules: ids, stands, notes: [],
      line: R`F_{AB}\paren{C} = F_{AB}\paren{1 - s\paren{b_{C}}}, \quad s \approx ${f(slope, 2)}\,b_{C} \aside{while C is dim}`,
      beneath: [bright ? R`s\paren{1} = ${pct(-by(bright), 2)}, \quad \text{off the line: } ${off.map(v => pct(v, 2)).join(', ')}` : ''],
      says: stands ? `yes, and only on the line between them: a body there takes ${f(slope, 2)} of its brightness from their pull while dim, ${f(-by(bright!) * 100, 2)}% at brightness 1; the same body beside the line changes it by ${off.map(v => `${f(v * 100, 2)}%`).join(' and ')}` : 'not as a screen: the pull between two bodies does not change more with a third between them than beside them',
      steps: [
        { kind: 'theorem', because: 'gravity.newton', eq: R`F_{g} = \frac{\bar{G}·\bar{m}·\bar{m}'}{\bar{R}^{2}}`, says: 'two bodies alone', work: [], notes: [], derive: 'gravity.newton' },
        ruleStep('/1', 'what A\'s rays do on their way to B is go a step a tick and meet what faces them: a body in the way sends rays that face them'),
        { kind: 'reading', because: 'three bodies', eq: R`F = \ldots + \gamma b_{A}b_{B} + \gamma_{3}b_{A}b_{B}b_{C} + \ldots`, says: 'the mixed part of A and B, run with C there all along, carries what is only there because all three send', work: [], notes: [] },
        { kind: 'computed', because: 'A at −4, B at +4, box of 24, both at .04; C at 0', eq: between.map(x => R`b_{C} = ${x.cb}: ${pct(by(x), 2)}`).join(R`, \quad `), says: 'B\'s pull from A, over what it is with nothing between', work: [], notes: [] },
        { kind: 'computed', because: 'C at brightness 1 off the line', eq: aside.map(x => R`\paren{${x.at.join(', ')}}: ${pct(by(x), 2)}`).join(R`, \quad `), says: 'beside the line it takes nothing: it is the rays on their way it meets, not the vacuum round B', work: [], notes: [] },
        { kind: 'computed', because: 'so', eq: R`s\paren{b_{C}} = ${f(slope, 2)}\,b_{C} + \ldots`, says: 'gravity is screened by what is in its way, in proportion to how bright that is while it is dim (Majorana\'s absorption, which on Earth is bounded below 10⁻²¹ m²/kg by lunar ranging: that bound needs the step and the tick in metres and seconds before it can be held to this)', work: [], notes: [] },
      ],
    })
  }

  const Rs = [...new Set(phases.map(x => x.R))].sort((a, b) => a - b)
  if (Rs.length) {
    const rows = Rs.map(r => { const at = (w: Phase['which']) => phases.find(x => x.R === r && x.which === w)?.mixed ?? NaN, on = at('on'); return { R: r, in: at('in') / on, out: at('out') / on } })
    const want = (x: typeof rows[number]) => (x.R - 1) % 2 === 0 ? 'in' : 'out', ok = rows.every(x => x[want(x)] > .3 && Math.abs(x[want(x) === 'in' ? 'out' : 'in']) < .2), sum = rows.map(x => x.in + x.out)
    out.push({
      id: 'gravity.phase', about: R`F_{AB}`, asks: 'Two bodies sending every other tick: does it matter whether they send on the same ticks?', rules: ids, stands: ok, notes: [],
      line: R`F_{AB} \ne 0 \aside{only when} t_{B} - t_{A} = \bar{R} - 1 \aside{give or take two}`,
      beneath: [R`F_{in} + F_{out} = \frac{1}{2}F_{on}`],
      says: ok ? 'yes: they pull only when B sends R − 1 ticks after A, give or take two: the rays A sent meet the ones B sends that tick, on B\'s edge. Bodies sending on the same ticks pull at odd distances, on opposite ticks at even ones' : 'not as the meeting says',
      steps: [
        ruleStep('/c', 'a ray goes a step a tick: what A sends at s is on the last edge before B at s + R − 1'),
        ruleStep('/1', 'it is taken there only by a ray facing it on that edge in that pass: one B sent out that tick'),
        { kind: 'computed', because: 'so', eq: R`F_{AB} \propto \sum_{s}b_{A}\paren{s}\,b_{B}\paren{s + \bar{R} - 1}`, says: 'the mixed part of the pull is where the two sendings coincide', work: [], notes: [] },
        { kind: 'computed', because: 'every other tick each, box of 20, both at .04', eq: rows.map(x => R`\bar{R} = ${x.R}: ${f(x.in, 3)} \aside{same ticks}, \quad ${f(x.out, 3)} \aside{opposite}`).join(R`; \quad `), says: 'over the pull of the two sending every tick', work: [R`F_{in} + F_{out} = ${sum.map(x => f(x, 3)).join(', ')} \aside{of} F_{on}`], notes: [] },
        { kind: 'computed', because: 'and summed', eq: R`F_{in} + F_{out} = \frac{1}{2}F_{on}`, says: 'each of A\'s ticks meets B on half of B\'s: half of what sending always meets. This is fact (1) of the rules, the vacuum out of phase with what a source sends, read off a pair: the pull is in the beat', work: [], notes: [] },
      ],
    })
  }

  const Ps = [...new Set(pulses.map(x => x.R))].sort((a, b) => a - b)
  if (pulses.length) {
    const at = (r: number, P: number) => pulses.find(x => x.R === r && x.P === P), common = [...new Set(pulses.map(x => x.P))].filter(P => Ps.every(r => at(r, P)))
    const below = pulses.every(x => x.swing < 1), falls = common.every(P => Ps.every((r, i) => i === 0 || at(r, P)!.swing < at(Ps[i - 1], P)!.swing)), mean = pulses.every(x => Math.abs(x.mean - 1) < .05)
    const depth = common.map(P => { const a = at(Ps[0], P)!, b = at(Ps.at(-1)!, P)!; return { P, l: (Ps.at(-1)! - Ps[0]) / Math.log(a.swing / b.swing) } })
    out.push({
      id: 'gravity.waves', about: R`\delta F\paren{\omega}`, asks: 'A source whose sending swings, on and off: does its pull swing with it far away, as a wave would?', rules: ids, stands: below && falls && mean, notes: [],
      line: R`\frac{|\delta F\paren{\omega, \bar{R}}|}{F\paren{\bar{R}}} = |\hat{g}\paren{\omega, \bar{R}}| < 1, \quad \propto e^{-\bar{R}/\ell\paren{P}}`,
      beneath: [depth.map(x => R`\ell\paren{${x.P}} = ${f(x.l, 2)}`).join(R`, \quad `)],
      says: below && falls ? `no: on average it pulls as it sends, but what swings is lost on the way, the more the further and the faster: a swing of period P keeps only within about ${f(Math.min(...depth.map(x => x.l / x.P)), 2)} to ${f(Math.max(...depth.map(x => x.l / x.P)), 2)} of P steps. Nothing a source does in time is sent on as a wave; only its mean is` : 'it swings with it',
      steps: [
        { kind: 'theorem', because: 'gravity.newton', eq: R`F_{B}\paren{t} = \sum_{s}b_{A}\paren{s}·g\paren{\bar{R}, t - s}`, says: 'while both are dim the pull is linear in what A sends, tick by tick: a kernel g that starts R − 1 ticks after', work: [], notes: [], derive: 'gravity.newton' },
        { kind: 'computed', because: 'at a period P', eq: R`\delta F\paren{\omega} = \hat{b}_{A}\paren{\omega}\,\hat{g}\paren{\omega, \bar{R}}, \quad \hat{g}\paren{0} = F\paren{\bar{R}}`, says: 'a swing in what A sends comes to B times the kernel\'s own swing at that period', work: [], notes: [] },
        { kind: 'computed', because: 'a wave, for comparison', eq: R`\phi = \frac{q\paren{t - \bar{R}}}{\bar{R}} \Rightarrow \frac{|\delta F|}{F} = \sqrt{1 + \paren{\omega\bar{R}}^{2}} \ge 1`, says: 'anything that travels as a wave at c gives back at least the swing, and more the faster: that is what radiates', work: [], notes: [] },
        { kind: 'computed', because: 'A on P/2 ticks of every P, B 6 and 10 away, box of 28, both at .04', eq: Ps.map(r => R`\bar{R} = ${r}: ${pulses.filter(x => x.R === r).sort((a, b) => a.P - b.P).map(x => R`${f(x.swing, 2)} \aside{at} P = ${x.P}`).join(', ')}`).join(R`; \quad `), says: 'what swings, over what would if the pull followed A at once', work: [R`\frac{\langle F\rangle}{F_{on}/2} = ${pulses.map(x => f(x.mean, 3)).join(', ')}`], notes: [] },
        { kind: 'computed', because: 'from 6 to 10', eq: R`\ell\paren{P} = \frac{4}{\ln\paren{\hat{g}_{6}/\hat{g}_{10}}}: \quad ${depth.map(x => R`${f(x.l, 2)} \aside{at} ${x.P}`).join(', ')}`, says: 'how far a swing of period P goes before it is lost: about a quarter of a period\'s steps. Every ray goes at c (G/c) - only the front: the rays that carry the pull are taken and remade on the way (G/1, G/2), and what they carry is kept only as a count made up, which forgets when', work: [], notes: [] },
      ],
    })
  }
  const coasts = sv.filter((x): x is Coast => x.survey === 'coast')
  if (coasts.length) {
    const scan = coasts.filter(x => x.level === 'field' && x.rules === 'all' && x.N === 32).sort((a, b) => a.q - b.q), beta = (q: number) => q / Math.sqrt(1 + q * q)
    const pos = scan.filter(x => x.q > 0), flip = pos.findIndex(x => x.gain < 0), mirror = scan.find(x => x.q === -.5), half = scan.find(x => x.q === .5)
    const at = (level: Coast['level'], rules: Coast['rules'], q: number) => coasts.find(x => x.level === level && x.rules === rules && x.q === q && x.N === 16)
    const small = coasts.find(x => x.level === 'field' && x.rules === 'all' && x.N === 20 && x.q === .5), ro = at('rays', 'own', .5), rn = at('rays', 'own', -.5), fo = at('field', 'own', .5), ra = at('rays', 'all', .5), fa = at('field', 'all', .5)
    const own = !!ro && !!rn && !!fo && ro.gain > 5 * ro.err && rn.gain < -5 * rn.err && fo.gain > 0
    const anti = !!mirror && !!half && Math.abs(mirror.gain + half.gain) <= 1e-6 * Math.abs(half.gain) + 1e-9
    const allSays = ra && fa ? (Math.abs(ra.gain) > 3 * ra.err ? (Math.sign(ra.gain) === Math.sign(fa.gain) ? `and in the settled vacuum too: ${f(ra.gain, 3)} ± ${f(ra.err, 1)} on the rays, ${f(fa.gain, 3)} on the field${Math.abs(ra.gain - fa.gain) > 3 * ra.err ? ` - the same way, but ${f(ra.gain / fa.gain, 2)} times as much on the rays (${f(Math.abs(ra.gain - fa.gain) / ra.err, 2)}σ apart)` : ''}` : `but in the settled vacuum the rays go the other way: ${f(ra.gain, 3)} ± ${f(ra.err, 1)} against the field's ${f(fa.gain, 3)}`) : `in the settled vacuum the rays can't tell yet: ${f(ra.gain, 3)} ± ${f(ra.err, 1)} against the field's ${f(fa.gain, 3)}`) : ''
    const stands = own && anti && pos.length > 0 && pos[0].gain > 0
    out.push({
      id: 'dynamics.selfpush', about: R`\frac{dp}{dt}`, asks: 'A body going, held by nothing and with nothing else there: does it keep its momentum?', rules: ids, stands, notes: [],
      line: R`\frac{dp}{dt} = h\paren{\beta}\,\hat{v}, \quad h > 0 \aside{for} \beta < \beta_{*}, \quad h < 0 \aside{above}`,
      beneath: flip > 0 ? [R`${f(beta(pos[flip - 1].q), 2)} < \beta_{*} < ${f(beta(pos[flip].q), 2)}`] : [],
      says: stands ? `no: it pushes itself along the way it goes, on the rays (${f(ro!.gain, 3)} ± ${f(ro!.err, 1)} a tick, the other way when it goes the other way) as on the field (${f(fo!.gain, 3)}), ${allSays}; faster than β* it pushes itself back, so a body left alone is driven to β*` : 'it is not pushed along on both levels',
      steps: [
        { kind: 'theorem', because: 'heading.kept', eq: R`\frac{d}{dt}\paren{\sum_{rays}\hat{d} + \sum_{bodies}p} = 0`, says: 'what the body gains, the rays round it lose: nothing is made, it is traded', work: [], notes: [], derive: 'heading.kept' },
        ruleStep('/S.1', 'what it sends it sends every way alike, and is pushed back by each: with only movement, emission and transport on, it gains nothing at any speed'),
        ruleStep('/1', 'a body is pushed toward the folds its rays take part in. Going, it sends a step a tick while it goes β of one: its rays bunch up ahead and thin out behind (the Doppler shift, gravity.metric), so more of them meet ahead'),
        { kind: 'computed', because: 'its own rays only, from a dark start, box of 16, brightness 1, β = 0.447', eq: R`${ro ? R`${f(ro.gain, 3)} \pm ${f(ro.err, 1)} \aside{rays}` : ''}, \quad ${rn ? R`${f(rn.gain, 3)} \pm ${f(rn.err, 1)} \aside{rays, going the other way}` : ''}, \quad ${fo ? R`${f(fo.gain, 3)} \aside{field}` : ''}`, says: 'a tick, along its way: the rays, 8 seeds of 2000 ticks, push it along as the field does, by less', work: ra && fa ? [R`${f(ra.gain, 3)} \pm ${f(ra.err, 1)} \aside{rays,} ${f(fa.gain, 3)} \aside{field, every rule on, in the settled vacuum}`] : [], notes: [] },
        { kind: 'computed', because: 'every rule on, the settled vacuum, box of 32, brightness .25, on the field', eq: scan.map(x => R`\beta = ${f(beta(x.q), 2)}: ${f(x.gain, 2)}`).join(R`, \quad `), says: small ? `in a box of 20 it is ${f(small.gain, 4)} against ${f(half!.gain, 4)}: not its own rays come round the box. It goes the other way at the other speed to the last digit` : 'it goes the other way at the other speed to the last digit', work: [], notes: [] },
        { kind: 'computed', because: 'so', eq: R`\frac{dp}{dt}\paren{\beta} = -\frac{dp}{dt}\paren{-\beta}, \quad \frac{dp}{dt}\paren{\beta_{*}} = 0`, says: 'a body at rest stays at rest, but one going is driven toward β*, from below and from above: there is a speed the rules prefer, and it is not nought. Newton\'s first law holds only at rest', work: [], notes: [] },
      ],
    })
  }
  return out
}

// ---- The vacuum disturbed, level against level (Dynamics.ts: attractor, wave, wind) ----
export function surveyDynamics(lv: Levels, rhoInf: number, ids: string[]): Found[] {
  const R = String.raw, out: Found[] = []
  const st = lv.starts, settled = lv.settled.rho
  if (st?.length) {
    const inner = st.filter(x => x.from > 0 && x.from < 1), full = st.find(x => x.from === 1)
    const ok = inner.every(x => Math.abs(x.field - rhoInf) < 1e-4 && Math.abs(x.rays - settled) < Math.max(4 * x.err, .004)) && (!full || Math.abs(full.field - 1) < 1e-9 && Math.abs(full.rays - 1) < 1e-9)
    // how far apart the rays' ends are, from start to start, in their own errors (a few seeds each: a rough σ)
    const apart = Math.max(0, ...inner.flatMap(a => inner.map(b => Math.abs(a.rays - b.rays) / Math.max(1e-9, Math.hypot(a.err, b.err))))), lo = Math.min(...inner.map(x => x.rays)), hi = Math.max(...inner.map(x => x.rays))
    const raysSay = apart > 3 ? `; the rays end between ${f(lo, 4)} and ${f(hi, 4)}, up to ${f(apart, 2)}σ apart from start to start by their own errors of 3 seeds, so whether they forget their start entirely is not resolved` : ''
    out.push({
      id: 'dynamics.attractor', about: R`\rho_{\infty}`, asks: 'Does the vacuum come to the same fifth from wherever it starts, on both levels?', rules: ids, stands: ok, notes: [],
      line: R`\rho\paren{0} \in \paren{0, 1} \Rightarrow \rho\paren{t} \to \rho_{\infty}`, beneath: [R`\rho = 0 \aside{and} \rho = 1 \aside{stay: nothing to remake, and the beat}`],
      says: ok ? `yes: from a fiftieth lit to nine tenths, the field comes to ρ∞ = ${f(rhoInf, 6)} and the rays to their own ${f(settled, 4)} within a few ticks${raysSay}; all dark stays dark, and all lit stays all lit - every way meets, every point is remade` : 'not from every start',
      steps: [
        { kind: 'theorem', because: 'vacuum.occupancy', eq: R`\rho' = F\paren{\rho}, \quad F\paren{\rho_{\infty}} = \rho_{\infty}`, says: '', work: [], notes: [], derive: 'vacuum.occupancy' },
        { kind: 'computed', because: 'every start, even; the field after 40 ticks, the rays over ticks 40 to 80 (3 seeds, box 12)', eq: inner.map(x => R`${x.from}: ${f(x.field, 5)}, \quad ${f(x.rays, 4)} \pm ${f(x.err, 1)}`).join(R`; \quad `), says: apart > 3 ? 'one fixed point between nought and one: on the field every start falls into it; on the rays every start comes within a few thousandths of it' : 'one fixed point between nought and one, and every start falls into it', work: [], notes: [] },
        { kind: 'exact', because: 'all lit', eq: R`\rho = 1 \Rightarrow S^{-} = 1, \quad L_{d} = 1 \Rightarrow S^{+} = 1`, says: 'every edge has both its ways lit, so every ray meets (G/1); then every line is dark, so every point lights them all again (G/2): the beat, on both levels' + (full ? ` (${f(full.field, 6)}, ${f(full.rays, 6)})` : ''), work: [], notes: [] },
        { kind: 'exact', because: 'all dark', eq: R`\rho = 0 \Rightarrow \Pi = \prod_{d}\paren{1 - L_{d}\paren{1 - T_{d}}} - \prod_{d}\paren{1 - L_{d}} = 0`, says: 'creation needs a line dark and its neighbours dark with none blocking: with everything dark every line blocks every other the same way, and nothing is ever made', work: [], notes: [] },
      ],
    })
  }
  const wv = lv.waves
  if (wv?.length) {
    // made up within a tick on both levels (at most 15% of the swing left), and the levels within 5% of the swing after
    const gap = Math.max(...wv.flatMap(w => [1, 2, 3].map(t => Math.abs(w.rays[t] - w.field[t])))), first = Math.max(...wv.flatMap(w => [Math.abs(w.rays[1]), Math.abs(w.field[1])]))
    const near = first < .15 && gap < .05
    const rate = (w: typeof wv[number]) => Math.log(Math.abs(w.field[5] / w.field[11])) / 6, k1 = wv.find(w => w.k === 1), k2 = wv.find(w => w.k === 2), ratio = k1 && k2 ? rate(k2) / rate(k1) : NaN
    const ok = near && ratio > 2.5 && ratio < 6
    out.push({
      id: 'dynamics.wave', about: R`\delta\rho_{k}`, asks: 'A swing in how much of the vacuum is lit, from place to place: how does it go, on both levels?', rules: ids, stands: ok, notes: [],
      line: R`\delta\rho_{k}\paren{1} \approx ${f(Math.max(...wv.map(w => w.field[1])), 2)}\,\delta\rho_{k}\paren{0}, \quad \delta\rho_{k}\paren{t} \propto e^{-Dk^{2}t} \aside{after}`,
      beneath: k1 && k2 ? [R`D = ${f(rate(k1) / (2 * Math.PI / k1.N) ** 2, 2)} \aside{steps² a tick}, \quad \frac{\Gamma\paren{2k}}{\Gamma\paren{k}} = ${f(ratio, 2)} \aside{against} 4`] : [],
      says: ok ? `the count is made up within a tick at every wavelength, on the rays as on the field: at most ${f(first * 100, 2)}% of the swing is left after one, and the levels stay within ${f(gap * 100, 2)}% of it after (most at the shortest wavelength, where the ways a ray meets know most of each other). What is left is a slow swing the other way, dying as k², not k: it diffuses. What lasts is the heading, which no rule changes, and it only spreads` : 'the levels part, or what is left does not spread as k²',
      steps: [
        { kind: 'computed', because: 'the start', eq: R`\rho\paren{x, d} = \rho_{\infty}\paren{1 + 0.5\cos\frac{2\pi kx}{N}}`, says: 'box of 24, the rays 6 seeds', work: [], notes: [] },
        ...wv.map(w => ({ kind: 'computed' as const, because: `k = ${w.k}, λ = ${f(w.N / w.k, 2)}`, eq: R`${w.field.slice(0, 5).map(v => f(v, 2)).join(R` \to `)} \aside{field}`, says: '', work: [R`${w.rays.slice(0, 5).map((v, t) => R`${f(v, 2)}${t ? R` \pm ${f(w.err[t], 1)}` : ''}`).join(R` \to `)} \aside{rays}`], notes: [] })),
        { kind: 'theorem', because: 'heading.kept', eq: R`\frac{d}{dt}\sum_{rays}\hat{d} = 0`, says: 'what /1 and /2 take and make is a count; the heading only moves with the rays that carry it, and is handed on when they are taken', work: [], notes: [], derive: 'heading.kept' },
        { kind: 'computed', because: 'what is left, ticks 5 to 11', eq: R`\Gamma\paren{k} = \frac{1}{6}\ln\frac{\delta\rho_{k}\paren{5}}{\delta\rho_{k}\paren{11}}`, says: 'a mode that is kept and only moves goes as Dk² when it spreads, as ck when it travels', work: k1 && k2 ? [R`\Gamma\paren{1} = ${f(rate(k1), 3)}, \quad \Gamma\paren{2} = ${f(rate(k2), 3)}, \quad \text{ratio } ${f(ratio, 2)}`] : [], notes: [] },
      ],
    })
  }
  const wd = lv.winds
  if (wd?.length) {
    const kept = wd.every(w => Math.abs(w.field.px - w.field.px0) <= 1e-4 * Math.abs(w.field.px0) && w.rays.px === w.rays.px0), denser = wd.every(w => w.field.rho > w.still.field)
    const raysDenser = wd.every(w => w.rays.rho - w.still.rays > 2 * Math.hypot(w.rays.err, w.still.err))
    out.push({
      id: 'dynamics.wind', about: R`P_{x}`, asks: 'A vacuum going one way as a whole: does it come to rest?', rules: ids, stands: kept && denser, notes: [],
      line: R`P_{x}\paren{t} = P_{x}\paren{0}, \quad \rho\paren{P} > \rho_{\infty}`,
      says: kept ? `no: a wind keeps every bit of its heading on both levels, so a vacuum going one way goes on going; and on the field it is lit more than one at rest (${wd.map(w => `${f(w.field.rho, 4)} against ${f(w.still.field, 4)} at a = ${w.a}`).join(', ')}), ${raysDenser ? 'and on the rays too' : 'which the rays cannot tell from their noise'} (${wd.map(w => `${f(w.rays.rho, 4)} ± ${f(w.rays.err, 1)} against ${f(w.still.rays, 4)} ± ${f(w.still.err, 1)}`).join(', ')}): on the field a vacuum at rest is the one with the least lit, and so a frame of its own` : 'it does not keep its heading',
      steps: [
        { kind: 'theorem', because: 'heading.kept', eq: R`\frac{d}{dt}\paren{\sum_{rays}\hat{d} + \sum_{bodies}p} = 0`, says: 'no body, so the rays\' heading alone', work: [], notes: [], derive: 'heading.kept' },
        ...wd.map(w => ({ kind: 'computed' as const, because: `ρ∞(1 + ${w.a} ûₓ), 40 ticks`, eq: R`P_{x}: ${f(w.field.px0, 5)} \to ${f(w.field.px, 5)} \aside{field}, \quad ${f(w.rays.px0, 5)} \to ${f(w.rays.px, 5)} \aside{rays}`, says: '', work: [R`\rho = ${f(w.field.rho, 4)} \aside{field, against} ${f(w.still.field, 4)} \aside{at rest}, \quad ${f(w.rays.rho, 4)} \pm ${f(w.rays.err, 1)} \aside{rays, against} ${f(w.still.rays, 4)} \pm ${f(w.still.err, 1)}`], notes: [] })),
        { kind: 'computed', because: 'so', eq: R`\rho\paren{P} - \rho_{\infty} \ge 0`, says: 'the rules tell a vacuum at rest from one going: whatever drift it starts with it keeps, and the least lit one is the one at rest', work: [], notes: [] },
      ],
    })
  }
  return out
}

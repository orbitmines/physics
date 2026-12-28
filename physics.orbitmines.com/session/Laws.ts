// WHAT PHYSICS NEEDS, AGAINST WHAT A THEORY GIVES. Every known law or observation a theory of physics has to meet, by area: what physics
// says (a line, with what is observed, and where), the measurement that tests it on a theory's own rules - a world and an ask of
// Measure.ts, judged with its checks - or none yet, and what is known of each theory from research (research/2026-12-25/), marked so
// until the background runner (server/Laws.ts) has measured it on this engine.
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, type Setup, type Event } from '../physics/World.ts'
import type { Edit } from '../physics/Space.ts'
import { space } from '../physics/Space.ts'
import type { Readings } from '../physics/Kernel.ts'
import * as Kit from './Measure.ts'
import { measure, checked, plateau, type Ask, type Check, type CheckName, type Measured } from './Measure.ts'
import type { Preset } from './Session.ts'
import THEORIES from './theories.ts'
import { doppler as dopplerRun, sends as sendsRun, pair as pairRun, vacuum as vacuumOf } from '../physics/Derivation.ts'
import { made } from '../physics/Card.ts'
import { World } from '../physics/World.ts'
import { Field } from '../physics/Field.ts'
import * as H from './Harnesses.ts'

export type Area = 'gravity' | 'electromagnetism' | 'quantum' | 'atoms' | 'chemistry' | 'matter' | 'nuclear' | 'particles' | 'relativity' | 'thermodynamics' | 'conservation' | 'consistency'
export const AREAS: Area[] = ['gravity', 'electromagnetism', 'quantum', 'atoms', 'chemistry', 'matter', 'nuclear', 'particles', 'relativity', 'thermodynamics', 'conservation', 'consistency']
export const THEORY_NAMES = ['G', 'XOR', 'XOR+XOR']
/**
 * holds; fails (with what came out); partial (holds in a limit, or part of it); not measurable (the theory has nothing it could be
 * read off); unchecked (measured, but a check of the measurement failed, so no verdict); unknown (nothing known yet).
 */
export type State = 'holds' | 'fails' | 'partial' | 'not measurable' | 'unchecked' | 'unknown'
/** What is known from research: not yet measured on this engine. */
export type Known = { state: State, says: string, research: string }
/** What the runner measured: the verdict, the numbers it rests on (drawn on the world as any measurement is), and its checks. */
/** The ghosts a law can be drawn with. Built: drawn by interface/Ghosts.tsx; the rest are named, to be built. */
/** The ghosts a law can be drawn with, by name. Built: drawn by interface/Handles.tsx (LawPicture); the rest are named, to be built. */
export type Ghost = string
export const BUILT: Ghost[] = ['equal-flux', 'sum-ring', 'even-churn', 'loglog-slope']
/** What a law's picture draws over its world: what the law expects, and what was measured, in one visual language. */
export type Overlay = { kind: 'loglog', /** x and y of each point, its spread, and whether its checks held */ x: number[], y: number[], err?: number[], ok?: boolean[], /** the law's slope, and where its line passes (through the points' mean of y x^-slope) */ slope: number, at: number, xlabel: string, ylabel: string, /** the points the law is judged and fitted on */ fit?: number[], /** a calibration's reading of the same, drawn as a ghost beside the theory's */ cal?: { name: string, y: number[] } } | { kind: 'track', /** the body's place along x, look by look, and where the ghost (its first speed kept) would be */ t: number[], x: number[], ghost: number[] , /** beside it, a sweep read the same way: one point each */ sweep?: { x: number[], y: number[], law: { x: number[], y: number[], name: string }[], xlabel: string, ylabel: string } } | { kind: 'aim', /** per look: the tick, where the source is, where it was when what arrives now left it, and where the test body's pull points (all on the source's line) */ looks: { t: number, present: number, retarded: number, aimed: number }[] } | { kind: 'sum', /** the sum, tick by tick */ series: number[], expect: number, /** what is summed: its + and − are in the rows */ sign?: string } | { kind: 'level', /** how much is lit, tick by tick, and its spread over seeds */ series: number[], spread: number, expect: number } | { kind: 'flux', /** whole shells: radius, and what the body sends through each against its twin */ r: number[], flux: number[], /** what the law has every shell carry */ expect: number , /** the same before the kit's shell weights were taken off: the calibration's ghost */ raw?: number[] }
  | { kind: 'curve', /** measured points against the law's curve, on linear axes */ x: number[], y: number[], ys?: { name: string, y: number[] }[], law: { x: number[], y: number[], name: string }[], xlabel: string, ylabel: string }
  | { kind: 'bars', /** one value each, against what the law says of it */ names: string[], y: number[], expect?: number[], ylabel: string }
  | { kind: 'g2', /** g²(τ) of two detectors' clicks, run-averaged, with its spread; a calibration's beside it */ tau: number[], g2: number[], err: number[], cal?: { name: string, g2: number[] } }
export type Verdict = { /** the kept run it is (server/Runs.ts): DATA/laws/runs/<this> */ run?: string, state: State, says: string, value?: number, checks: Check[], m?: Measured, overlay?: Overlay, /** everything the verdict was read from, to keep (server/Runs.ts): each world's setup (its theory left out: the text is kept apart) and ask, what each measured, and the calibrations */ raw?: Raw }
export type Raw = { worlds: { name: string, setup: Omit<Setup, 'theory'>, ask: Ask, m: Measured }[], cal: Record<string, Calibrated> }
export type Test = {
  /** The world, as a preset is written (its theory is set to the one tested), and what is asked of it. */
  world: Omit<Preset, 'id' | 'group' | 'name' | 'about' | 'theory'>, ask: Ask
  /** The same world otherwise: what the law is read against (a body's twin without it). */
  twin?: Partial<Preset>
  /** More worlds, each the world otherwise (as `twin` is), measured by the same ask and handed to the judge by name: a calibration, another box. */
  also?: Record<string, Partial<Preset> & { ask?: Partial<Ask> }>
  /** Under a theory that carries charge (XOR+XOR), the world over the test's own (its start merged, not replaced): charged vacuum rays,
   *  charged bodies, charged probes - so XOR+XOR is not XOR digit for digit (the critic's W13, W34). */
  charged?: Partial<Preset> & { start?: Record<string, string> }
  /** A theory measured the same as another, digit for digit, as nothing in the test reads what it adds (its charge): not run, the other's
   *  verdict shown as its own, saying why. */
  sameAs?: Record<string, { as: string, why: string }>
  /** Its own measure passes Ask.nudge on to the kit's (a wrapper of `measure`): the chaos check runs on it too. */
  nudges?: true
  /** A measurement of its own in place of Measure.ts's (a harness's reading, such as tags followed through the rules): given each world's setup and the ask. */
  measure?: (setup: Setup, ask: Ask) => Measured
  /** 'state': keep each run's last state with the result (server/Runs.ts), to go on from it; runs over 10 minutes keep it anyway. */
  keep?: 'state'
  /** How long a measurement may take on the background runner (30 minutes where left out). */
  minutes?: number
  /**
   * The known answers the kit must read right before any verdict of this test counts (research/test-audit.md, the `calibrated`
   * check): each run (or computed) as declared, and what it gives handed to the judge as `cal[name]`. Without one, every verdict of
   * the test is unchecked ("uncalibrated").
   */
  calibrate?: Calibration[]
  judge: (m: Measured, twin: Measured | undefined, theory: string, more: Record<string, Measured>, cal: Record<string, Calibrated>) => { state: State, says: string, value?: number, /** its own checks, in place of the world's of the same name */ checks?: Check[], overlay?: Overlay }
  /** The checks a verdict needs to hold (all asked of it, where left out): what is kept need not have settled. */
  needs?: CheckName[]
  /** Raised whenever a test is changed in a way its cached results don't show. */
  version: number
  /** What it reads is an exact count (a sum kept to the ray): it needs no plateau and no twin to be read. */
  exact?: true
  /** Not run in the background, and why (a test too heavy until the engine is faster): its row says so. */
  held?: string
}
/** What a calibration gave: did the kit read the known answer, and what it hands the judge (a bias to take off, weights, a floor). */
export type Calibrated = { ok: boolean, says: string, value: number, hand?: Record<string, number | number[]> }
/** A known-answer case of a test (research/test-audit.md). */
export type Calibration = {
  /** what it is, for the says: "an exact 1/R² field", "transport alone", "a held source at x -4" */
  name: string
  /**
   * the known-answer world, over the test's world as `also` entries are; `rules` keeps only those rules of the theory (`[]`: none;
   * `['/S.v']`: transport alone); `theory: 'G'` fixes the theory (then it does not depend on the theory tested, and is measured once
   * an engine), else the theory under test
   */
  world?: Partial<Preset> & { ask?: Partial<Ask>, rules?: string[], theory?: 'G' | 'tested' }
  twin?: Partial<Preset> & { ask?: Partial<Ask> }
  /** in place of a world: a reading computed on the test's own space and ask, no engine (the flux's shell weights) */
  analytic?: (setup: Setup, ask: Ask) => Measured
  /** the known answer: did the kit read it */
  expect: (m: Measured, twin: Measured | undefined) => Calibrated
}
export type Law = {
  id: string, area: Area, name: string, physics: string, ref: string
  /** What of a theory's rules it needs: polarity (XOR and XOR+XOR have it), charge (XOR+XOR). The theories it is asked of follow
   * from it (`ofLaw`): every theory that has what it needs, each measured on its own, since each changes G's rules. */
  needs?: ('polarity' | 'charge')[]
  known?: Record<string, Known>
  test?: Test
  /**
   * What clicking it shows: the effect itself in the world, one effect, minimal, no text - not a graph. `preset`: a world already
   * written that shows it (session/Presets.ts); `test`: the law's own world with its measurement drawn on it, so the picture and the
   * verdict are the same run (every law with a test is pictured so); neither: not built yet,
   * and `shows` says what it is to be.
   */
  picture: { shows: string, preset?: string, test?: true,
    /**
     * What is set beside the world to make the effect understood (research/visualizations.md), decided per law, never by default:
     * a physicist's graph where one would draw one, a diagram where a picture of the mechanism explains it, or nothing where the
     * world itself shows it (then it takes the whole stage, a small chip saying the verdict). `type` names the graph or diagram.
     */
    companion?: { kind: 'graph' | 'diagram' | 'none', type?: string, why: string }, /** more worlds it takes to show it, after the first: clicked again, the next */ then?: string[]
    /** (a) what the law says, drawn as a ghost over the world: its kind (a drawing in interface/Ghosts.tsx) and a hover line */
    expect: { kind: Ghost, line: string }
    /** (b) what the theory does, drawn over the ghost in the same language: the overlay its test gives (Verdict.overlay) */
    measure?: Overlay['kind'] }
  /** How much it matters, now (research/catalogue.md): 1 central and testable with a harness there is, 2 with a new one, 3 not yet testable. */
  priority?: 1 | 2 | 3
  /** The theorem of the derive (derivations/G.md) that answers it too: a second source, beside the measurement and research. */
  theorem?: string
  /** The right panel opens with it: its test has settings worth changing there (size, distance, seeds, readings). Else it is hidden. */
  configurable?: true
}

// ---- The tests ----
/**
 * One mass everywhere (the researcher, 2026-12-28): a body's mass is m = DEG·b (24·b on EVEN24), for inertia and for being pulled;
 * what it pulls with is m(1 − ρ)κ, the vacuum's share the same for every body (derivations/G.md: ρ .197869, κ .346), folded into
 * Ḡ_eff = Ḡ(1 − ρ)κ. The derive's numbers for G: a magnitude read against them is consistency with the derive, not an independent check.
 */
export const DEG = 24, RHO = .197869, KAPPA = .346, G_BAR = .000446, ACTIVE_SHARE = (1 - RHO) * KAPPA, G_EFF = G_BAR * ACTIVE_SHARE
export const massOf = (b: number) => DEG * b

/**
 * A sweep (research/visualizations.md §3): the same test at several values of one setting, each its own world, handed to the judge
 * as `more['<name> <value>']` (and its twin as `more['<name> <value> twin']` where `twin` gives one). One point of the graph each.
 */
export const sweep = (name: string, values: number[], world: (v: number) => Partial<Preset> & { ask?: Partial<Ask> }, twin?: (v: number) => Partial<Preset> & { ask?: Partial<Ask> }): NonNullable<Test['also']> =>
  Object.fromEntries(values.flatMap(v => [[`${name} ${v}`, world(v)], ...(twin ? [[`${name} ${v} twin`, twin(v)]] : [])]))
const cube = (n: number, end: 'open' | 'closed' = 'closed') => ({ geometry: 'EVEN24', size: [n, n, n] as [number, number, number], ends: [end, end, end] as ['open', 'open', 'open'] })
/** A named theory as read, what its rays carry, and the vacuum its own rules settle to (Derivation.ts vacuum: no theory's value by name). */
const readTheory = new Map<string, ReturnType<typeof read.theory>>(), theoryRead = (name: string) => { if (!readTheory.has(name)) readTheory.set(name, read.theory((THEORIES as Record<string, string>)[name] ?? name)); return readTheory.get(name)! }
const carries = (name: string, field: string) => { try { return theoryRead(name).fields.some(f => f.name === field) } catch { return false } }
const vacua = new Map<string, number>(), vacuumRho = (name: string) => { if (!vacua.has(name)) { let v = NaN; try { v = vacuumOf(theoryRead(name) as Parameters<typeof vacuumOf>[0]).rho } catch { /* not a theory the derive reads */ } vacua.set(name, v) } return vacua.get(name)! }
const pct = (x: number) => `${(x * 100).toFixed(x < .01 ? 2 : 1)}%`
const series = (m: Measured, k: string) => m.rows.map(r => r[k]).filter(x => x !== undefined)

/**
 * Empty space settles: from a fiftieth lit at random, how much is lit comes to one value, the same over seeds and the same
 * everywhere (research/test-audit.md, matter.vacuum). Three seeds, each its own world, read every 2 ticks:
 *  - steady: each seed's lit averaged over the plateau (ticks 80-160, 40 reads), its error from 8 batch means (so the reads'
 *    correlation in time is in it); the seeds' means one value by χ² against their own errors (p > .01);
 *  - the value: inside 3 standard errors of the field level of the same theory (a calibration), and for G of the derived .197869;
 *  - the same everywhere: 3-step cubes spread across space as one cube spreads across the seeds (a homogeneous vacuum gives 1,
 *    whatever its correlations: pairs made along a line correlate ways, so the binomial is the wrong bar), within .8 to 1.25.
 */
const VAC_SEEDS = [1, 1 + 7919, 1 + 2 * 7919]
const batch = (xs: number[], k = 8) => { const n = Math.floor(xs.length / k), ms = Array.from({ length: k }, (_, i) => xs.slice(i * n, (i + 1) * n).reduce((a, x) => a + x, 0) / n), m = ms.reduce((a, x) => a + x, 0) / k
  return { mean: m, se: Math.sqrt(ms.reduce((a, x) => a + (x - m) ** 2, 0) / (k - 1) / k) } }
const plateauOf = (m: Measured, from = 80) => m.rows.filter(r => r.tick > from).map(r => r.lit)
/** Spatial spread of cells against their spread over runs (the ergodic ratio): `runs` is the cells of each run, the same cells in the same order. */
const ergodic = (runs: { lit: number }[][]) => { const n = Math.min(...runs.map(r => r.length)); if (runs.length < 2 || n < 2) return NaN
  const space = runs.map(r => { const m = r.slice(0, n).reduce((a, c) => a + c.lit, 0) / n; return r.slice(0, n).reduce((a, c) => a + (c.lit - m) ** 2, 0) / (n - 1) }).reduce((a, x) => a + x, 0) / runs.length
  let time = 0; for (let c = 0; c < n; c++) { const xs = runs.map(r => r[c].lit), m = xs.reduce((a, x) => a + x, 0) / xs.length; time += xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1) } time /= n
  return Math.sqrt(space / time) }
const vacuum: Test = {
  version: 7, world: { space: cube(12), start: { lit: '.02' }, seed: VAC_SEEDS[0] }, ask: { ticks: 160, every: 2, cells: 3 },
  // XOR+XOR: its vacuum rays charged, + and − on alternate columns (else it is XOR's to the digit, the critic's W34)
  charged: { start: { charge: 'sign(mod(x, 2) - .5)' } }, 
  // from any start (the critic's W11): lit .5 and .9 as well as .02 must come to the same value
  also: { 'seed 2': { seed: VAC_SEEDS[1] }, 'seed 3': { seed: VAC_SEEDS[2] }, 'from .5': { start: { lit: '.5' } }, 'from .9': { start: { lit: '.9' } } },
  calibrate: [
    // the kit's spread statistic on a vacuum known to be even: no rules, lit .2 at random, nothing moves
    { name: 'no rules, lit at random', world: { rules: [], theory: 'G', start: { lit: '.2' }, ask: { ticks: 4, every: 2, cells: 3, seeds: 1 } }, expect: m => {
      const cs = m.cells ?? [], p = cs.reduce((a, c) => a + c.lit, 0) / Math.max(1, cs.length), sd = Math.sqrt(cs.reduce((a, c) => a + (c.lit - p) ** 2, 0) / Math.max(1, cs.length - 1)), bin = Math.sqrt(cs.reduce((a, c) => a + p * (1 - p) / c.ways, 0) / Math.max(1, cs.length)), r = sd / bin
      return { ok: Math.abs(r - 1) <= .1 * Math.max(1, Math.sqrt(60 / Math.max(1, cs.length))), says: `${cs.length} cubes spread ${r.toFixed(3)} of the binomial (1 ± .1 wanted)`, value: r } } },
    // the field level of the same theory: what the rays' plateau must agree with
    { name: 'the field level', world: { level: 'field', ask: { level: 'field' } }, expect: m => { const xs = plateauOf(m), st = plateau(m.rows.map(r => r.lit)), v = xs.reduce((a, x) => a + x, 0) / Math.max(1, xs.length)
      return { ok: st.ok === true && Number.isFinite(v), says: `the field settles at ${v.toFixed(5)} (${st.says})`, value: v, hand: { lit: v } } } },
  ],
  judge(m, _t, theory, more, cal) {
    const runs = [m, more['seed 2'], more['seed 3']].filter(Boolean), each = runs.map(r => batch(plateauOf(r)))
    if (each.some(e => !Number.isFinite(e.mean) || !(e.se > 0))) return { state: 'unknown', says: 'too few reads on the plateau' }
    const w = each.map(e => 1 / e.se ** 2), mean = each.reduce((a, e, i) => a + e.mean * w[i], 0) / w.reduce((a, x) => a + x, 0), se = 1 / Math.sqrt(w.reduce((a, x) => a + x, 0))
    const chi = each.reduce((a, e) => a + ((e.mean - mean) / e.se) ** 2, 0), one = chi < 9.21 /* χ²(2), p = .01 */
    const field = cal['the field level']?.hand?.lit as number | undefined, derived = Number.isFinite(vacuumRho(theory)) ? vacuumRho(theory) : undefined
    const within = (x: number | undefined) => x === undefined || !Number.isFinite(x) ? null : Math.abs(mean - x) <= 3 * se
    const ratio = ergodic(runs.map(r => r.cells ?? [])), even: Check = { name: 'identity', ok: Number.isFinite(ratio) ? ratio >= .8 && ratio <= 1.25 : null, says: Number.isFinite(ratio) ? `the same everywhere: ${(m.cells ?? []).length} cubes of 3 steps spread across space ${ratio.toFixed(3)} times as one cube across seeds (.8 to 1.25)` : 'no cells read', value: ratio }
    const settled: Check = { ...plateau(m.rows.map(r => r.lit)), name: 'plateau' }
    // the other starts: each one's plateau against the seeds' value, within 3 of their joint standard error
    const starts = ['from .5', 'from .9'].filter(n => more[n]).map(n => { const b = batch(plateauOf(more[n])); return { n, ...b, ok: Number.isFinite(b.mean) && Math.abs(b.mean - mean) <= 3 * Math.hypot(b.se, se) } })
    const any: Check = { name: 'identity', ok: starts.length ? starts.every(x => x.ok) : null, says: starts.length ? `from any start: ${starts.map(x => `${x.n} it settles at ${x.mean.toFixed(5)} ± ${x.se.toFixed(5)}`).join(', ')} (${starts.every(x => x.ok) ? 'the same value' : 'not the same value'} as from .02, within 3 SE)` : 'no other start run', value: starts.length ? Math.max(...starts.map(x => Math.abs(x.mean - mean))) : NaN }
    const vf = within(field), vd = within(derived), ok = one && vf !== false && vd !== false && even.ok !== false && any.ok !== false
    const says = `settles at ${mean.toFixed(5)} ± ${se.toFixed(5)} lit over ${runs.length} seeds (each from 8 batch means of ticks 80-160), ${one ? 'one value' : 'not one value'} (χ² ${chi.toFixed(2)} of 9.21)` +
      `${field !== undefined ? `; the field ${field.toFixed(5)}: ${vf ? 'within' : 'outside'} 3 SE` : ''}${derived !== undefined ? `; derived ${derived}: ${vd ? 'within' : 'outside'} 3 SE` : ''}; ${even.says}; ${any.says}`
    // steady and even, but not where the field settles: the vacuum is steady; it is the two levels that disagree (consistency.rays-field)
    const levels = one && even.ok !== false && (vf === false || vd === false), gap = field !== undefined ? (mean - field) / se : NaN
    return { state: ok ? 'holds' : levels ? 'partial' : 'fails', says: `${says}${levels && Number.isFinite(gap) ? `; steady and even, but the rays settle ${pct(Math.abs(mean / field! - 1))} ${mean > field! ? 'above' : 'below'} the field (${Math.abs(gap).toFixed(1)} SE): the levels disagree` : ''}`, value: mean, checks: [even, settled, any],
      overlay: { kind: 'level', series: series(m, 'lit').slice(Math.floor(m.rows.length / 2)), spread: 3 * se, expect: field ?? mean } }
  },
}
/** What the rays carry is kept: the sum of a sign over every lit way stays where it began, with nothing sending it. */
/**
 * The landing a world is lowered with (Kernel.ts `landOf`, env LAND): the theory's own unless a world names one (`readings.land`),
 * for the one measurement - a reading of the lowering permuted beside the theory's (two alike rays onto one way: merged into one,
 * or the one a merge would drop put on a dark way, darkc).
 */
const landed = (setup: Setup, ask: Ask) => { const land = (setup.readings as { land?: string }).land, env = (globalThis as any).process?.env, was = env?.LAND
  if (!land || !env) return measure(setup, ask); env.LAND = land; try { return measure(setup, ask) } finally { if (was === undefined) delete env.LAND; else env.LAND = was } }
const sumOff = (m: Measured, sign: string) => { const xs = series(m, sign); return xs.length ? Math.max(...xs.map(x => Math.abs(x - xs[0]))) / Math.max(...xs.map(Math.abs), 1e-9) : NaN }
// The starts (cube(10) closed: x runs -5 to 4, ten columns of 100 points): neutral is + on the even columns and - on the odd (five
// each, well mixed, so the net is the lighting's noise alone: ±√(lit)/ways); a known net is + on six columns and - on four. The
// first version's start, sign(sin(τx/7) + .1), leaned + by .044 a way: a bias of the setup, not of the rules (2026-12-28).
const NEUTRAL = 'sign(mod(x, 2) - .5)', NET = 'sign(x + 1.5)'
// a body's own sign is judged by whether what it makes is taken elsewhere (spec/answers.md 2026-12-28): over BODY_T ticks, the
// growth of Σ in the last quarter against the first; bounded when the late rate is within a tenth of the early one, or within the counts' noise
const BODY_T = 1200
const boundedOf = (xs: number[], ways: number) => { const q = Math.max(2, Math.floor(xs.length / 4)), rate = (a: number[]) => (a.at(-1)! - a[0]) / Math.max(1, a.length - 1)
  const early = rate(xs.slice(0, q)), late = rate(xs.slice(-q)), noise = Math.sqrt(Math.max(1, Math.abs(xs.at(-1)!) * ways)) / ways / Math.max(1, q - 1)
  return { early, late, bounded: Math.abs(late) <= Math.max(.1 * Math.abs(early), 3 * noise), max: Math.max(...xs.map(Math.abs)) } }
const kept = (sign: 'polarity' | 'charge'): Test => ({
  // as written (no carried reading: with no body it changes nothing), beside the darkc landing for the reading that loses it
  version: sign === 'charge' ? 11 : 9, exact: true, world: { space: cube(10), start: { lit: '.2', [sign]: NEUTRAL } }, ask: { ticks: 120, every: 2, signs: true }, needs: ['matched', 'edges', ...(sign === 'polarity' ? ['active' as const] : [])],
  also: { 'darkc landing': { readings: { land: 'darkc' } as Partial<Readings> }, 'a known net': { start: { lit: '.2', [sign]: NET } },
    // the same start with every sign the other way: rules with no preferred sign give Σ+ and Σ- swapped, tick by tick
    mirrored: { start: { lit: '.2', [sign]: `-(${NEUTRAL})` } },
    // the law's own world has bodies in it: one held dim body sending its sign (a + charge; its polarity the engine's coin a way)
    // run long (the user 2026-12-28: a body may make its sign locally, the law is that it is annihilated elsewhere: bounded, not pumped)
    'a body sending it': { sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.02', [sign]: '1' }], ask: { ticks: BODY_T, every: 20 } },
    // the control: the same body sending + on half its ways and − on the opposite half (a sign odd in the way's heading: no net)
    'a neutral body': { sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.02', [sign]: 'sign(x + .5 * y + .25 * z)' }], ask: { ticks: BODY_T, every: 20 } } },
  measure: landed,
  // the known violation: open ends, where signed rays leave the box - the kit must see a sum that is not kept
  calibrate: [{ name: 'open ends lose it', world: { space: cube(10, 'open') }, expect: m => { const off = sumOff(m, sign); return Number.isNaN(off) ? { ok: true, says: `no ${sign} carried: nothing to lose`, value: 0 } : { ok: off > 1e-3, says: off > 1e-3 ? `the kit reads the loss: Σ ${sign} moved ${(off * 100).toFixed(1)}% as rays left` : `open ends and yet Σ ${sign} stood still: the kit cannot see a loss`, value: off } } }],
  judge(m, _t, theory, more) {
    const xs = series(m, sign); if (!xs.length) return { state: 'not measurable', says: `${theory}'s rays carry no ${sign}` }
    const ways = m.points * m.ways, off = Math.max(...xs.map(x => Math.abs(x - xs[0]))), scale = Math.max(...xs.map(Math.abs), 1e-9)
    // kept is only a test where the signs come and go: + and - each changing (pairs made and taken), their difference not
    const up = series(m, `${sign}+`), down = series(m, `${sign}-`), swing = up.length ? Math.max(...up.map(x => Math.abs(x - up[0]))) : 0
    // made: both signs rise over one read at least once (a pair made); taken: both fall. Kept is a test of the making only where pairs are made (the critic, 2026-12-28)
    const made = up.some((x, i) => i > 0 && x > up[i - 1] && down[i] > down[i - 1]), taken = up.some((x, i) => i > 0 && x < up[i - 1] && down[i] < down[i - 1])
    const pairs: Check = { name: 'active', ok: made, says: made ? `pairs made and taken: Σ+ went ${up[0]} to ${up.at(-1)}, Σ- ${down[0]} to ${down.at(-1)}` : swing > 1e-6 ? `pairs only taken, never made (both signs never rise together): Σ+ went ${up[0]} to ${up.at(-1)}, Σ- ${down[0]} to ${down.at(-1)}` : 'no pair made or taken: Σ+ and Σ- each stood still, so being kept says nothing' }
    // the start is neutral: its net inside 3 of the lighting's noise (√ of the signed rays, of every way)
    const noise = Math.sqrt((up[0] + down[0]) * ways) / ways, neutral = Math.abs(xs[0]) <= 3 * noise
    const net = more['a known net'], ns = net ? series(net, sign) : [], nOff = ns.length ? Math.max(...ns.map(x => Math.abs(x - ns[0]))) : NaN, nUp = net ? series(net, `${sign}+`) : [], nDown = net ? series(net, `${sign}-`) : []
    const netHeld = ns.length > 0 && nOff <= 1e-6 * Math.max(...ns.map(Math.abs), 1e-9)
    // no preferred sign: the mirrored start's Σ+ runs as this one's Σ-, within the counts' noise (4σ at every read). Not to the bit:
    // creation lays its pair one way round on the lattice, so a sign flip alone is no exact symmetry of a run (measured 2026-12-28)
    const mi = more.mirrored, mUp = mi ? series(mi, `${sign}+`) : [], zs = mUp.length === down.length ? mUp.map((x, i) => Math.abs(x - down[i]) * ways / Math.sqrt(Math.max(1, (x + down[i]) * ways))) : [], mir = zs.length ? Math.max(...zs) : NaN
    const mirror: Check = { name: 'identity', ok: Number.isFinite(mir) ? mir <= 4 : null, says: Number.isFinite(mir) ? `${mir <= 4 ? 'no preferred sign' : 'a preferred sign'}: with every ${sign} the other way, Σ+ runs as Σ- did within ${mir.toFixed(1)}σ of the counts at every read (4 wanted; ${mUp.at(-1)} against ${down.at(-1)} at the end)` : 'not run mirrored', value: mir }
    const held = off <= 1e-6 * scale, d = more['darkc landing'], dOff = d ? sumOff(d, sign) : NaN
    // where it is lost, by what: the lowering's merge landing (a reading of how two rays onto one way are settled), not a rule's text
    const why = held ? '' : dOff <= 1e-6 ? `; lost by the lowering's merge landing (two alike rays onto one way become one: a reading of the lowering, not the rules' text) - with the darkc landing it is kept` : `; lost with the darkc landing too (most off ${(dOff * 100).toFixed(2)}%)`
    const fell = (a: number[], b: number[]) => a.length ? `Σ+ ${a[0]} to ${a.at(-1)} and Σ- ${b[0]} to ${b.at(-1)}` : ''
    const minority = net && nDown.length && nDown.at(-1)! < nDown[0] / 4 ? `: the minority annihilates away and the excess is what is left, as pairs taken leave a net (the rules have no preferred sign: ${mirror.ok ? 'the mirrored start runs mirrored' : 'see the mirror'})` : ''
    // with a body sending it: is the sum kept where something sends a sign? (/S.1 lights a way with the body's sign, nothing debited)
    const src = more['a body sending it'], ss = src ? series(src, sign) : [], pumped = ss.length ? ss.at(-1)! - ss[0] : NaN, pump = Number.isFinite(pumped) && Math.abs(pumped) > 1e-6
    const bb = ss.length ? boundedOf(ss, ways) : undefined, pumping = pump && !bb!.bounded
    const body = !ss.length ? '' : pump ? `; one held dim body sending + (b .02) makes it locally, as the user allows (a body makes rays; its sign is a region's imbalance, taken elsewhere): over ${BODY_T} ticks Σ ${sign} went ${ss[0]} to ${ss.at(-1)} a way (most ${bb!.max.toPrecision(3)}), ${(bb!.early * ways / 20).toFixed(2)} a tick in the first quarter and ${(bb!.late * ways / 20).toFixed(2)} in the last: ${bb!.bounded ? 'it saturates, what the body makes is annihilated elsewhere' : `still pumped, not taken elsewhere: the law fails where a body is${!made ? ` - and the vacuum never makes ${sign} in pairs here (no pair creation of it written in the rules yet), so nothing of the opposite ${sign} meets what the body sends` : ''}`}` : `; with one held dim body sending + it is kept too (Σ ${ss[0]} to ${ss.at(-1)})`
    const nb = more['a neutral body'], ns2 = nb ? series(nb, sign) : [], nOff2 = ns2.length ? Math.max(...ns2.map(x => Math.abs(x - ns2[0]))) : NaN
    const control = !ns2.length ? '' : `; the control, the same body sending + on half its ways and − on the opposite half: Σ ${sign} ${nOff2 <= 1e-6 ? `kept (${ns2[0]} throughout), so it is a net-signed body that makes it, not any body` : `went ${ns2[0]} to ${ns2.at(-1)} (most off ${nOff2.toPrecision(3)}${Number.isFinite(pumped) && pumped ? `, ${pct(nOff2 / Math.abs(pumped))} of what the + body made` : ''}): a neutral body changes it too - it sends only onto dark ways, so its + and − sends are not made in pairs and their difference walks`}`
    const drifts = (xs0: number[]) => xs0.length > 8 && !boundedOf(xs0, ways).bounded
    // charge (the user, 2026-12-28, research 2483bd6d): /1's gate asks the charges to cancel only when both rays carry one, so a charged
    // ray takes a neutral one of the other polarity and Σq is no longer exact: from a neutral start it must stay within the lighting's
    // noise (3σ of the signed rays), and a known net may be taken down but must not grow
    const within = Math.max(...xs.map(x => Math.abs(x - xs[0]))) <= 3 * noise, netGrows = ns.length > 0 && Math.abs(ns.at(-1)!) > Math.abs(ns[0]) * (1 + 1e-6) + 3 * noise
    const both = sign === 'charge' ? (held || within) && (netHeld || (!netGrows && !drifts(ns))) : held && netHeld
    // the law is the aggregate (spec/answers.md 2026-12-28: a charged region is a disproportion in space or in time): where Σ is not kept
    // exactly it fails only if it drifts without bound, not if it walks and is taken back
    // charge (the critic, 2026-12-28, reading A): the vacuum makes no charge, so pairs made are not asked of it: kept from a neutral start
    // (Σq exact), a known net kept, and a charge-sending body's region bounded in time; polarity still asks that pairs come and go
    return { state: pumping || (!held && drifts(xs)) || (!netHeld && drifts(ns)) ? 'fails' : !both ? 'partial' : sign === 'polarity' && !pairs.ok ? 'unchecked' : 'holds',
      says: `${!held && sign === 'charge' ? `(not exact by /1's gate, charges cancelling only when both carry one: judged bounded) ${within ? `from a neutral start Σ ${sign} stayed within 3 × the lighting's noise ${noise.toPrecision(2)} of ${xs[0]} (most off ${off.toPrecision(3)}); ` : ''}${netGrows ? 'a known net grew; ' : ns.length && !netHeld ? `a known net ${ns[0]} was taken down to ${ns.at(-1)}, not grown; ` : ''}` : ''}${held ? `from a neutral start (net ${xs[0]} a way, ${neutral ? 'inside' : 'outside'} 3 × the lighting's noise ${noise.toPrecision(2)}) Σ ${sign} is kept every tick for ${m.ticks}: ${fell(up, down)}` : `from a neutral start Σ ${sign} went from ${xs[0]} to ${xs.at(-1)} a way (most off ${off.toPrecision(3)})${why}`}; from a known net of ${ns[0] ?? '?'} a way ${netHeld ? `it is kept: ${fell(nUp, nDown)}${minority}` : `it is not kept (most off ${Number.isFinite(nOff) ? nOff.toPrecision(3) : '?'})`}; ${mirror.says}${sign === 'charge' && !made ? '; no charge is ever made in pairs (what the vacuum makes has no charge, reading A): not asked of it - kept here is pairs taken, and the net held' : ''}${body}${control}`,
      checks: [pairs, mirror], overlay: { kind: 'sum', series: xs, expect: xs[0], sign } }
  },
})
/** Inverse square: what a dim body sends, against its twin without it, crosses every whole shell alike. */
/**
 * Aberration (Laplace 1805; Carlip 2000; critic-round11 A2; research/harness/aberration.ts, smaller): a source driven along x at a
 * tenth of a ray's speed (a hand mass so big its own pull and push leave its speed as set), past two held dim test bodies abeam of
 * x = 0, one along y and one along z. Each ten ticks, each test body's pull (momentum + push, against its twin without the source)
 * is followed back to the source's line: where it lands is read against where the source is now, and where it was when what
 * arrives now left it (one step a tick). A pull at the present place is what an orbit needs; one at the retarded place grows orbits.
 */
// research/test-audit.md, gravity.aberration: test bodies outside the near zone (R 12, where pull@R's R²F is flat and central), a
// box with 11 to every end; c from the pull's own front at the test body's R (not √2, not one step: the field's difference front
// runs at 3√2); the held source's miss read at five places along the path; and the share asked at two speeds, which must agree
const TA = { name: 'A', points: { at: ['0,12,0'] }, bright: '.01' }, TB = { name: 'B', points: { at: ['0,0,-12'] }, bright: '.01' }
const HELD_AT = [-6, -3, 0, 3, 6], ABER_ASK: Ask = { ticks: 200, every: 10, level: 'field', sent: true, track: true }
const mover = (beta: number) => ({ name: 'S', points: { at: [`${-Math.round(120 * beta)},0,0`] }, bright: '.05', moves: true, mass: 20000, velocity: [beta, 0, 0] as [number, number, number] })
type Track = NonNullable<Measured['track']>
/** Where a pull lands on the source's line (y = z = 0): look i, body b (1 along y, 2 along z), net of the twin. */
const aimOf = (k: Track, tw: Track, i: number, b: 1 | 2) => { const F = [0, 1, 2].map(q => (k[i].pull[b][q] - k[i - 1].pull[b][q] - (tw[i].pull[b - 1][q] - tw[i - 1].pull[b - 1][q]))), at = k[i].at[b]; return Math.abs(F[b]) > 1e-12 ? at[0] - at[b] * F[0] / F[b] : NaN }
const aberration: Test = {
  version: 4, minutes: 480, held: 'about 15 worlds of 48³ for 200 ticks: until the card is in Measure (made()), then on the card', world: { space: cube(48, 'open'), start: { lit: '.197869' }, level: 'field', sources: [mover(.1), TA, TB] },
  twin: { sources: [TA, TB] },
  also: { slow: { sources: [mover(.05), TA, TB] } },
  ask: ABER_ASK, needs: ['matched', 'edges'],
  calibrate: [
    // a held source at each of five places along the path: where its pull lands, tick by tick - the bias a look there takes off
    ...HELD_AT.map(x => ({ name: `held at x ${x}`, world: { sources: [{ name: 'S', points: { at: [`${x},0,0`] }, bright: '.05' }, TA, TB] }, twin: { sources: [TA, TB] },
      expect: (a: Measured, b: Measured | undefined): Calibrated => { if (!a.track || !b?.track) return { ok: false, says: 'no pulls followed', value: NaN }
        const miss = (q: 1 | 2) => a.track!.map((_, i) => i ? aimOf(a.track!, b.track!, i, q) - x : NaN), m1 = miss(1), m2 = miss(2), late = [...m1, ...m2].filter((v, i) => Number.isFinite(v) && a.track![i % a.track!.length].tick >= 60)
        const mean = late.reduce((u, v) => u + Math.abs(v), 0) / Math.max(1, late.length)
        return { ok: late.length > 0, says: `a held source at x ${x}: its pull misses its place by ${mean.toFixed(2)} on average from tick 60 (taken off)`, value: mean, hand: { ticks: a.track.map(l => l.tick), m1, m2 } } } })),
    // the pull's front: a source laid at tick 0, held; when half of its settled pull has reached each test body - c, as the rules give it
    { name: 'the pull front', world: { sources: [{ name: 'S', points: { at: ['0,0,0'] }, bright: '.05' }, TA, TB], ask: { ticks: 100, every: 1 } }, twin: { sources: [TA, TB], ask: { ticks: 100, every: 1 } },
      expect: (a, b) => { if (!a.track || !b?.track) return { ok: false, says: 'no pulls followed', value: NaN }
        const tr = a.track, tw = b.track, cum = (q: 1 | 2) => tr.map((l, i) => { const p = l.pull[q].map((v, k) => v - tr[0].pull[q][k] - (tw[i].pull[q - 1][k] - tw[0].pull[q - 1][k])), x = l.at[q], r = Math.hypot(...x); return -(p[0] * x[0] + p[1] * x[1] + p[2] * x[2]) / r })
        const t50 = (q: 1 | 2) => { const c = cum(q), rate = tr.map((_, i) => i ? c[i] - c[i - 1] : 0), end = rate.slice(-10).reduce((u, v) => u + v, 0) / 10, k = rate.findIndex(v => end > 0 && v >= end / 2); return k > 0 ? tr[k].tick : NaN }
        const c1 = 12 / t50(1), c2 = 12 / t50(2), ok = Number.isFinite(c1) && Number.isFinite(c2)
        return { ok, says: ok ? `the pull's front reaches R 12 at half strength by ticks ${t50(1)} and ${t50(2)}: c ${c1.toFixed(2)} and ${c2.toFixed(2)} a tick` : 'the front was not read', value: (c1 + c2) / 2, hand: { c: [c1, c2] } } } },
  ],
  judge(m, t, _theory, more, cal) {
    const tw = t?.track; if (!m.track || !tw || m.track.length < 3) return { state: 'unknown', says: 'no pulls followed' }
    const c = (cal['the pull front']?.hand?.c as number[] | undefined) ?? [1, 1]
    const held = HELD_AT.map(x => ({ x, h: cal[`held at x ${x}`]?.hand })).filter(y => y.h) as { x: number, h: Record<string, number[]> }[]
    // the bias at place x, tick k, body b: between the held places either side of x
    const bias = (x: number, tick: number, b: 1 | 2) => { const at = (y: typeof held[0]) => { const i = y.h.ticks.indexOf(tick); return i >= 0 ? (b === 1 ? y.h.m1 : y.h.m2)[i] : NaN }
      const k = held.findIndex(y => y.x >= x); if (k <= 0) return at(held[Math.max(0, k)] ?? held[held.length - 1]); const a = held[k - 1], z = held[k], u = (x - a.x) / (z.x - a.x); return at(a) + u * (at(z) - at(a)) }
    const read = (tr: Track, beta: number) => {
      const xs = (i: number) => tr[i].at[0][0], ts = tr.map(x => x.tick)
      const was = (u: number) => { if (u <= ts[0]) return xs(0) + (u - ts[0]) * (xs(1) - xs(0)) / (ts[1] - ts[0]); for (let i = 1; i < ts.length; i++) if (u <= ts[i]) return xs(i - 1) + (u - ts[i - 1]) / (ts[i] - ts[i - 1]) * (xs(i) - xs(i - 1)); return xs(ts.length - 1) }
      const looks: { t: number, present: number, retarded: number, aimed: number }[] = []
      for (let i = 1; i < tr.length; i++) { if (tr[i].tick < 60) continue
        const u = (tr[i].tick + tr[i - 1].tick) / 2, x = was(u)
        for (const b of [1, 2] as const) { let aimed = aimOf(tr, tw, i, b); const off = bias(x, tr[i].tick, b); if (!Number.isFinite(aimed) || !Number.isFinite(off)) continue; aimed -= off
          const at = tr[i].at[b]; let r = u; for (let k = 0; k < 60; k++) r = u - Math.hypot(at[0] - was(r), at[b]) / c[b - 1]
          looks.push({ t: u, present: +x.toFixed(3), retarded: +was(r).toFixed(3), aimed: +aimed.toFixed(3) }) } }
      if (!looks.length) return undefined
      const mean = (f: (l: typeof looks[0]) => number) => looks.reduce((a, l) => a + f(l), 0) / looks.length, lag = mean(l => l.present - l.retarded), off = mean(l => l.aimed - l.present)
      return { looks, lag, off, share: off / -lag, tau: -off / beta }
    }
    const fast = read(m.track, .1), slow = more.slow?.track && read(more.slow.track, .05)
    if (!fast) return { state: 'unknown', says: 'no pull read after the source settled' }
    const same: Check = { name: 'identity', ok: slow ? Math.abs(slow.share / fast.share - 1) <= .1 || Math.abs(slow.share - fast.share) <= .05 : null, says: slow ? `the share at β .05 is ${(slow.share * 100).toFixed(0)}% against ${(fast.share * 100).toFixed(0)}% at β .1 (the same within 10% wanted: a lag is linear in v)` : 'not read at β .05', value: slow ? slow.share / fast.share : NaN }
    const state = same.ok === false ? 'unchecked' : Math.abs(fast.share) < .25 ? 'holds' : fast.share > .75 ? 'fails' : 'partial'
    return { state, says: `at β .1 the pull points ${Math.abs(fast.off).toFixed(2)} ${fast.off < 0 ? 'behind' : 'ahead of'} the source's present place (a delay of ${fast.tau.toFixed(1)} ticks), where the place retarded by the pull's own front (c ${c.map(v => v.toFixed(2)).join(', ')}) is ${fast.lag.toFixed(2)} behind: ${(fast.share * 100).toFixed(0)}% of the way to it, ${fast.looks.length} looks from tick 60, each against a held source at five places; ${same.says}`, value: fast.share,
      checks: [same], overlay: { kind: 'aim', looks: fast.looks } }
  },
}

/**
 * The first law (Galileo 1638; Newton 1687): a free dim body let go at a tenth of a ray's speed along x, alone in the settled
 * vacuum, on the field; its twin is the same body let go at rest (its self-push, read alike). What it keeps of its speed is read
 * over the second half of the run, against the twin's drift: coasting is the speed kept, at no more drift than at rest.
 */
const BODY = (p?: number, x = -24) => ({ name: 'A', points: { at: [`${x},0,0`] }, bright: '.1', moves: true, ...(p ? { momentum: [p, 0, 0] as [number, number, number] } : {}) })
const KICKS = [1, 2, 4, 8]
const RAY_SEEDS = Array.from({ length: 30 }, (_, k) => 1 + k * 104729)
const rayWorld = (seed: number, p?: number) => ({ space: cube(24, 'open'), seed, sources: [BODY(p, -10)], ask: { level: 'rays' as const, ticks: 40, every: 2 } })
const coasting: Test = {
  // a body of brightness .1 at its natural mass (24 b = 2.4 of a ray) given one whole kick (the rules' momentum is whole kicks:
  // /S.1 s.momentum - x.ray.along): p < m, so it goes p/√(m² + p²) = .385 of a step a tick, a step now and then as it earns one
  // (/S.v; the user, 12-27: aggregate, keep whole kicks). Its twin is the same body at rest.
  // research/test-audit.md: the law's quantity is the momentum kept (p, momentum + push), the speed second, against transport
  // alone (the calibration: the kit's own staircase reads .369, not .385); 120 ticks on the field in a 56-box (past the ~60-tick
  // switch-on, still 8 from the far end); on the rays 30 seeds of a 24-box, the mean displacement against the at-rest twins'.
  version: 6, minutes: 150, world: { space: cube(56, 'open'), start: { lit: '.197869' }, level: 'field', sources: [BODY(1)] },
  twin: { sources: [BODY()] },
  also: { ...Object.fromEntries(RAY_SEEDS.flatMap((sd, k) => [[`rays ${k}`, rayWorld(sd, 1)], [`rays ${k} twin`, rayWorld(sd)]])),
    // the speed against p/m (a sweep, research/visualizations.md §3): kicks of 1 to 8 on the same body, the field, a 24-box, 40 ticks
    ...sweep('kick', KICKS, p => ({ space: cube(24, 'open'), sources: [BODY(p, -10)], ask: { ticks: 40, every: 2 } })) },
  ask: { ticks: 120, every: 2, level: 'field', track: true }, needs: ['matched', 'edges'],
  calibrate: [{ name: 'transport alone', world: { rules: ['/S.v'], theory: 'G', start: { lit: '0' } }, twin: { sources: [BODY()] }, expect: a => {
    const tr = a.track; if (!tr || tr.length < 6) return { ok: false, says: 'no track', value: NaN }
    const x = tr.map(l => l.at[0][0]), ts = tr.map(l => l.tick), v = slopeOf(ts, x), p = tr.map(l => l.pull[0][0]), kept = p.at(-1)! / p[0], law = 1 / Math.hypot(2.4, 1)
    return { ok: Math.abs(kept - 1) <= .01 && Math.abs(v / law - 1) <= .05, says: `transport alone keeps p ${pct(kept)} and goes ${v.toFixed(3)} a tick (p/√(m²+p²) = ${law.toFixed(3)})`, value: v, hand: { v } } } }],
  judge(m, t, _theory, more, cal) {
    const tr = m.track, tw = t?.track; if (!tr || !tw || tr.length < 10) return { state: 'unknown', says: 'no track' }
    const ts = tr.map(l => l.tick), x = tr.map(l => l.at[0][0]), late = ts.map((u, k) => k).filter(k => ts[k] >= 60)
    // the momentum kept, net of the same body at rest (what the vacuum does to any body there)
    const p = tr.map((l, k) => l.pull[0][0] - (tw[k]?.pull[0][0] ?? 0)), pl = late.map(k => p[k]), pm = pl.reduce((a, v) => a + v, 0) / pl.length, kept = pm / 1
    const v = slopeOf(late.map(k => ts[k]), late.map(k => x[k])), ref = (cal['transport alone']?.hand?.v as number | undefined) ?? 1 / Math.hypot(2.4, 1), vk = v / ref
    // the rays: 30 seeds, the mean displacement over the at-rest twins', with its standard error
    const ray = RAY_SEEDS.map((_, k) => { const a = more[`rays ${k}`]?.track, b = more[`rays ${k} twin`]?.track; return a && b ? (a.at(-1)!.at[0][0] - a[0].at[0][0]) - (b.at(-1)!.at[0][0] - b[0].at[0][0]) : NaN }).filter(Number.isFinite)
    const rest = RAY_SEEDS.map((_, k) => { const b = more[`rays ${k} twin`]?.track; return b ? b.at(-1)!.at[0][0] - b[0].at[0][0] : NaN }).filter(Number.isFinite)
    const mean = (xs: number[]) => xs.reduce((a, v) => a + v, 0) / Math.max(1, xs.length), se = (xs: number[]) => Math.sqrt(xs.reduce((a, v) => a + (v - mean(xs)) ** 2, 0) / Math.max(1, xs.length - 1) / Math.max(1, xs.length))
    const T = 40, want = ref * T, rm = mean(ray), rs = se(ray), restC: Check = { name: 'floor', ok: rest.length >= 30 ? Math.abs(mean(rest)) <= 3 * se(rest) : null, says: `at rest on the rays the body drifts ${mean(rest).toFixed(2)} ± ${se(rest).toFixed(2)} over ${T} ticks (${rest.length} seeds; 0 within 3 SE wanted)`, value: se(rest) }
    const rayOk = ray.length >= 30 && Math.abs(rm - want) <= 3 * rs
    // both levels must keep it: the rays are the rules, the field their mean (the critic's W34: XOR's field keeps 104% while its rays lose the kick)
    const fieldState = Math.abs(kept - 1) <= .05 && Math.abs(vk - 1) <= .05 ? 'holds' : Math.abs(kept - 1) <= .3 ? 'partial' : 'fails'
    const state = ray.length >= 30 && !rayOk ? 'fails' : fieldState
    return { state, says: `${ray.length >= 30 && !rayOk ? `fails on the rays: the kicked body goes ${rm.toFixed(2)} ± ${rs.toFixed(2)} beyond its twin at rest against ${want.toFixed(2)} by transport, so the levels disagree${fieldState !== 'fails' ? ' (the field alone would read ' + fieldState + ')' : ''}${restC.ok === false ? '; and at rest the body drifts past its floor (' + restC.says + ')' : ''}. ` : ''}one whole kick on a body of natural mass 2.4: on the field it keeps ${pct(kept)} of its momentum from tick 60 to 120 (net of the same body at rest) and goes ${v.toFixed(3)} a tick, ${pct(vk)} of transport alone (${ref.toFixed(3)}); on the rays, over ${ray.length} seeds it went ${rm.toFixed(2)} ± ${rs.toFixed(2)} beyond its twin at rest in ${T} ticks against ${want.toFixed(2)} by transport (${rayOk ? 'within' : 'outside'} 3 SE); a dimmer body at natural mass is faster under one whole kick (b .01: .97 a tick), so slow and dim can't be set by one kick`, value: kept,
      checks: [restC], overlay: { kind: 'track', t: ts, x, ghost: ts.map(u => x[0] + ref * (u - ts[0])), sweep: { x: KICKS.map(p => p / 2.4), y: KICKS.map(p => { const tr = more[`kick ${p}`]?.track; return tr && tr.length > 4 ? slopeOf(tr.map(l => l.tick).slice(2), tr.map(l => l.at[0][0]).slice(2)) : NaN }), law: [{ name: 'v = q/√(1+q²)', x: Array.from({ length: 40 }, (_, i) => i * 3.4 / 39), y: Array.from({ length: 40 }, (_, i) => { const q = i * 3.4 / 39; return q / Math.sqrt(1 + q * q) }) }], xlabel: 'p/m', ylabel: 'speed, of a step a tick' } } }
  },
}
const slopeOf = (T: number[], X: number[]) => { const mt = T.reduce((u, v) => u + v, 0) / T.length, mx = X.reduce((u, v) => u + v, 0) / X.length; let num = 0, den = 0; T.forEach((u, k) => { num += (u - mt) * (X[k] - mx); den += (u - mt) ** 2 }); return den ? num / den : 0 }

/**
 * Newton's 1/R² as a force (pull@R): one held dim source at the middle of an open box, and five held dim test bodies at R 4, 6, 8,
 * 10 and 12, each along its own axis so none stands between another and the source. Each test body's pull (momentum + push) is
 * read as a rate over ticks 120-180 and 180-240, net of its twin (the test bodies alone: their own pull on the box and on each
 * other), along the line to the source. Newton: R² F the same at every R. The plateau is the two windows agreeing.
 */
// test bodies on the axes at each R, and on diagonals beside them (research/test-audit.md: the near zone is not central, so a
// direction decides R up to ~6): the law is judged on the axis points past the crossover, the diagonals telling which R are isotropic
const AXIS = [[4, '4,0,0'], [6, '0,6,0'], [8, '0,0,8'], [10, '-10,0,0'], [12, '0,-12,0'], [16, '0,0,-16']] as const
const DIAG = [[6, '0,-6,8'], [8, '6,6,0'], [12, '-8,-8,4'], [16, '-8,8,-12'], [20, '12,16,0']] as const
const PROBES = [...AXIS, ...DIAG].map(([, at]) => ({ at, R: Math.hypot(...at.split(',').map(Number)), axis: AXIS.some(x => x[1] === at) }))
const RS = AXIS.map(([r]) => r)
const probeSources = PROBES.map((p, i) => ({ name: `T${i}`, points: { at: [p.at] }, bright: '.01' }))
const S = (b: string) => ({ name: 'S', points: { at: ['0,0,0'] }, bright: b })
/** Each probe's pull toward the source, a tick, over ticks a..z: body b+1 of `m` (the source is 0), net of its own in the twin (body b). */
const pullsOf = (m: Measured, t: Measured, a: number, z: number) => { const tr = m.track!, tw = t.track!, at = (k: number) => tr.findIndex(l => l.tick === k)
  return PROBES.map((_, b) => { const i = at(a), j = at(z); if (i < 0 || j < 0) return NaN; const p = tr[j].pull[b + 1].map((v, q) => v - tr[i].pull[b + 1][q] - (tw[j].pull[b][q] - tw[i].pull[b][q])), x = tr[j].at[b + 1], r = Math.hypot(...x); return -(p[0] * x[0] + p[1] * x[1] + p[2] * x[2]) / r / (z - a) }) }
const PULL_ASK: Ask = { ticks: 300, every: 60, level: 'field', sent: true, track: true }, W1 = [180, 240] as const, W2 = [240, 300] as const
/**
 * Newton's law is the long range: a dim test body at R is pulled toward a held source as 1/R². Read on the field in an open 52-box,
 * test bodies at R 4 to 20 on axes and diagonals, every pull net of the twin without the source, in two windows late (pulls take
 * ~40/60/140 ticks to settle at R 8/12/20), every body 8+ from the open ends (`edges` on each).
 *  - Never fitted through a change of sign: the axis points pulled away (the short-range push, its own row) are said apart.
 *  - Judged on the axis points past the crossover, where R²F must be one value; the diagonals say which R are isotropic.
 *  - Calibrated: the source at half the brightness must pull half as much at every far R (the twin takes off only the source's
 *    part, and the source is dim); the floor - the windows must resolve the 10% bar.
 *  - Beside it, R²F against Ḡ m̄ m̄′: G's derived Ḡ, the masses what crosses the shells far out (a calibration, on the theory tested).
 */
const pullAt: Test = {
  version: 5, minutes: 300, world: { space: cube(52, 'open'), start: { lit: '.197869' }, level: 'field', sources: [S('.05'), ...probeSources] },
  twin: { sources: probeSources },
  ask: PULL_ASK, needs: ['matched', 'twin', 'edges'],
  calibrate: [
    { name: 'half the source, half the pull', world: { sources: [S('.025'), ...probeSources] }, twin: { sources: probeSources },
    expect: (a, b) => { if (!a.track || !b?.track) return { ok: false, says: 'no pulls followed', value: NaN }
      const y = pullsOf(a, b, W1[0], W2[1]), f = y.filter(Number.isFinite); return { ok: f.length > 0, says: `read at half the source at ${f.length} R (the ratio is the judge's linearity check)`, value: f.length ? f.reduce((u, v) => u + v, 0) / f.length : NaN, hand: { y } } } }],
  judge(m, t, _theory, _more, cal) {
    if (!m.track || !t?.track || m.track.length < 6) return { state: 'unknown', says: 'no pulls followed' }
    const early = pullsOf(m, t, ...W1), late = pullsOf(m, t, ...W2), y = early.map((v, b) => (v + late[b]) / 2), R2F = y.map((v, b) => v * PROBES[b].R ** 2)
    if (!y.every(Number.isFinite)) return { state: 'unknown', says: 'a pull not read' }
    const ax = PROBES.map((p, b) => b).filter(b => PROBES[b].axis), moved = Math.max(...ax.map(b => Math.abs(late[b] - early[b]) / Math.max(1e-12, Math.abs(y[b]))))
    const wl = `ticks ${W1.join('-')} and ${W2.join('-')}`
    const settled: Check = { name: 'plateau', ok: moved < .03, says: moved < .03 ? `settled: each pull within ${pct(moved)} between ${wl}` : `still moving: a pull changed ${pct(moved)} between ${wl} (3% wanted)`, value: moved }
    const pushed = ax.filter(b => !(y[b] > 0)), last = Math.max(-1, ...ax.map((b, k) => y[b] > 0 ? -1 : k))
    // judged only where it is isotropic (the critic's W21: the near zone reaches about R 9, R 8.5's diagonal reads 1.175 of the axis):
    // from the first R past which every diagonal within the judged range agrees with the axis within 5%; and only to R 12, as R 16 sits
    // 9-10 steps from the open end, where reads are still moving with the box (it counts once a box of 64 or 72 agrees)
    const MOST = 12, pos = ax.filter(b => y[b] > 0 && PROBES[b].R <= MOST), axR0 = pos.map(b => PROBES[b].R), axV0 = pos.map(b => R2F[b])
    const at0 = (r: number) => { for (let k = 1; k < axR0.length; k++) if (r >= axR0[k - 1] && r <= axR0[k]) { const u = Math.log(r / axR0[k - 1]) / Math.log(axR0[k] / axR0[k - 1]); return axV0[k - 1] + u * (axV0[k] - axV0[k - 1]) } return NaN }
    const diags = PROBES.map((p, b) => ({ R: p.R, b, axis: p.axis })).filter(x => !x.axis && x.R <= MOST).map(x => ({ R: x.R, ratio: R2F[x.b] / at0(x.R) })).filter(x => Number.isFinite(x.ratio)).sort((a, z) => a.R - z.R)
    let iso0 = 0; for (const d of diags) if (Math.abs(d.ratio - 1) > .05) iso0 = Math.max(iso0, d.R + 1e-9)
    const far = ax.filter((b, k) => k > last + 1 && y[b] > 0 && PROBES[b].R >= iso0 && PROBES[b].R <= MOST)
    const push = pushed.length ? `; pushed apart at R ${pushed.map(b => PROBES[b].R).join(', ')} (the short-range push, its own row)` : ''
    const overlay: Extract<Overlay, { kind: 'loglog' }> = { kind: 'loglog' as const, x: ax.map(b => PROBES[b].R), y: ax.map(b => Math.abs(y[b])), err: ax.map(b => Math.abs(late[b] - early[b]) / 2), ok: ax.map(b => y[b] > 0), slope: -2, at: far.length ? far.reduce((a, b) => a + R2F[b], 0) / far.length : 0, xlabel: 'R', ylabel: 'pull a tick', fit: far.map(b => ax.indexOf(b)) }
    if (far.length < 2) return { state: pushed.length === ax.length ? 'fails' : 'unknown', says: `pulled toward the source at too few far points: R²F = ${ax.map(b => R2F[b].toPrecision(3)).join(', ')} at R ${ax.map(b => PROBES[b].R).join(', ')}${push}`, checks: [settled], overlay }
    const lx = far.map(b => Math.log(PROBES[b].R)), ly = far.map(b => Math.log(y[b])), mx = lx.reduce((a, b) => a + b, 0) / lx.length, my = ly.reduce((a, b) => a + b, 0) / ly.length
    const slope = lx.reduce((a, x, i) => a + (x - mx) * (ly[i] - my), 0) / lx.reduce((a, x) => a + (x - mx) ** 2, 0)
    const mean = overlay.at, dev = Math.max(...far.map(b => Math.abs(R2F[b] / mean - 1))), noise = Math.max(...far.map(b => Math.abs(late[b] - early[b]) / 2 / Math.abs(y[b])))
    // the floor: the windows must resolve the 10% bar, whatever the points' spread
    const floorC: Check = { name: 'floor', ok: noise < .3 * Math.max(dev, .1), says: `the windows' noise ${pct(noise)} against the bar 10% (it must be under a third of it)`, value: noise }
    // isotropy: each diagonal's R²F against the axis R²F at its R (interpolated on log R), where the axis is far
    const axR = far.map(b => PROBES[b].R), axV = far.map(b => R2F[b]), interp = (r: number) => { if (r < axR[0] || r > axR.at(-1)!) return NaN; for (let k = 1; k < axR.length; k++) if (r <= axR[k]) { const u = Math.log(r / axR[k - 1]) / Math.log(axR[k] / axR[k - 1]); return axV[k - 1] + u * (axV[k] - axV[k - 1]) } return NaN }
    const iso = PROBES.map((p, b) => ({ p, b })).filter(x => !x.p.axis).map(x => ({ R: x.p.R, ratio: R2F[x.b] / interp(x.p.R) })).filter(x => Number.isFinite(x.ratio))
    const isoC: Check = { name: 'identity', ok: iso.length ? iso.every(x => Math.abs(x.ratio - 1) <= .05) : null, says: iso.length ? `isotropic: a diagonal's R²F over the axis' at R ${iso.map(x => `${x.R.toFixed(1)} ${x.ratio.toFixed(3)}`).join(', ')} (1 ± 5%)` : 'no diagonal among the far R', value: iso.length ? Math.max(...iso.map(x => Math.abs(x.ratio - 1))) : NaN }
    // linearity: half the source must pull half as much at every far R
    const half = cal['half the source, half the pull']?.hand?.y as number[] | undefined, lin = half ? far.map(b => y[b] / half[b]) : []
    const linOk = lin.length ? lin.every(x => Math.abs(x / 2 - 1) <= .05) : null
    const linC: Check = { name: 'calibrated', ok: linOk, says: lin.length ? `linear: the pull at b .05 over b .025 at R ${far.map(b => PROBES[b].R).join(', ')}: ${lin.map(x => x.toFixed(3)).join(', ')} (2 ± 5%)` : 'not read at half the source', value: lin.length ? Math.max(...lin.map(x => Math.abs(x / 2 - 1))) : NaN }
    if (half) overlay.cal = { name: 'twice the pull at half the source (linearity)', y: ax.map(b => Math.abs(2 * half[b])) }
    // its size against the derive's: R²F over Ḡ_eff·m_S·m_T, one mass everywhere (24·b); consistency with the derive's Ḡ, not judged
    const vsG = mean / (G_EFF * massOf(.05) * massOf(.01)) // against the derive's Ḡ_eff (derivations/: G's rules), on every theory alike
    const from = PROBES[far[0]].R, span = PROBES[far.at(-1)!].R / from
    const state = linOk === false ? 'unchecked' : dev < .1 ? (pushed.length ? 'partial' : 'holds') : dev < .3 ? 'partial' : 'fails'
    return { state, says: `Newton from R ${from}: R²F = ${far.map(b => R2F[b].toPrecision(3)).join(', ')} at R ${far.map(b => PROBES[b].R).join(', ')}, one value within ${pct(dev)} (windows' noise ${pct(noise)}), ${span >= 1.5 ? `slope ${slope.toFixed(2)} against -2 over a factor ${span.toFixed(1)} in R` : `no slope read: R spans a factor ${span.toFixed(1)} only (a box of 64 widens it)`}${pushed.length ? `; inside R ${PROBES[ax[last + 1]].R} not: R²F = ${ax.slice(0, last + 2).map(b => R2F[b].toPrecision(3)).join(', ')}` : ''}${push}; ${isoC.says}; judged past R ${iso0 ? iso0.toFixed(1) : "-"}, the last diagonal off the axis by more than 5% (the near zone), to R ${MOST}: R 16 is 9-10 steps from the open end, not judged until a box of 64 agrees (R²F there ${(() => { const b = ax.find(q => PROBES[q].R === 16); return b === undefined ? '?' : R2F[b].toPrecision(3) })()})${Number.isFinite(vsG) ? `; consistency with the derive's Ḡ (not an independent check): R²F is ${vsG.toFixed(3)} of Ḡ_eff·m_S·m_T, with m = 24·b and Ḡ_eff = Ḡ(1 − ρ)κ = ${G_EFF.toExponential(3)}` : ''}${linOk === false ? `; calibration failed: ${linC.says}` : ''}`,
      checks: [settled, floorC, isoC, linC], overlay }
  },
}

/**
 * The kit's shells on an exact 1/R² radial current (research/test-audit.md, the flux's analytic calibration): what each whole shell
 * the kit reads (round(R / step) round the centre) sums of 1/R² over its points, against their mean - the weight the kit itself
 * puts on each shell, ±4.5% on EVEN24, with no engine. Each shell's flux is divided by it.
 */
const weightsHad = new Map<string, Map<number, { r: number, w: number }>>()
export function shellWeights(sp: NonNullable<Preset['space']>) {
  const key = JSON.stringify(sp), had = weightsHad.get(key); if (had) return had
  const s = space(sp), o = s.index('0,0,0'), c = [...s.at.subarray(o * 3, o * 3 + 3)], by = new Map<number, { r: number, n: number, w: number }>()
  for (let n = 0; n < s.P; n++) { const R = Math.hypot(s.at[n * 3] - c[0], s.at[n * 3 + 1] - c[1], s.at[n * 3 + 2] - c[2]); if (!R) continue; const k = Math.round(R / s.step), x = by.get(k) ?? { r: 0, n: 0, w: 0 }; x.r += R; x.n++; x.w += 1 / R ** 2; by.set(k, x) }
  const out = new Map([...by.entries()].sort((a, b) => a[0] - b[0]).map(([k, x]) => [k, { r: x.r / x.n, w: x.w }])); weightsHad.set(key, out); return out
}
const weightAt = (sp: NonNullable<Preset['space']>, r: number) => { const ws = shellWeights(sp), mean = [...ws.values()].slice(2, 8).reduce((a, x) => a + x.w, 0) / 6; for (const x of ws.values()) if (Math.abs(x.r - r) < .02) return x.w / mean; return NaN }
/**
 * Net flux from one dim body through whole shells round it (Gauss; Newton's 1/R² is its consequence), read on the field
 * (research/test-audit.md, gravity.gauss):
 *  - each shell's flux divided by the kit's own weight on it (`shellWeights`: the analytic calibration);
 *  - from the third shell out (R ≥ 4.26): the first two are inside the near zone where a body changes the count;
 *  - open ends: only shells whose every point is 8 or more from an open end (`reach`); the box at 36, and again at 30: an R counts
 *    only where the two agree within 2% (converged); the verdict is the converged open box's;
 *  - ends joined (wrapped), its images taken off as q(1 - V(<r)/V) (a uniform sink): set beside, as a test of that model.
 * The rays can't be read to this: a shell's flux on the rays is noise of ~0.08 against 0.03 at 3 seeds (about 100 seeds are needed).
 */
const flux = (field: boolean): Test => {
  const level = field ? 'field' as const : 'rays' as const, A = { name: 'A', points: { at: ['0,0,0'] }, bright: '.05' }, n = 56, n2 = 52, margin = 8, RMIN = 10
  const wrapped = { space: cube(24, 'closed') }, smaller = { space: cube(n2, 'open') }
  const ws = (k: number) => { const s = cube(k, 'open'); return [...shellWeights(s).values()] }
  return {
    // the critic's W22 (2026-12-28): shells from R 10 only (R 4.3 to 8.5 are all in the near zone), a box of 56 against 52, the source dim (b .05)
    version: 7, minutes: 720, world: { space: cube(n, 'open'), start: { lit: '.197869' }, sources: [A], ...(field ? { level: 'field' } : {}) },
    twin: { sources: [] },
    also: { smaller, 'smaller twin': { ...smaller, sources: [] }, wrapped, 'wrapped twin': { ...wrapped, sources: [] } },
    ask: { ticks: 240, around: '0,0,0', from: 120, windows: 2, level }, needs: ['edges', 'matched', 'twin', 'plateau'],
    calibrate: [
      // the kit's shells on an exact 1/R² current: computed, no engine - its weights, handed to the judge
      { name: 'the shells on an exact 1/R²', analytic: () => ({ ticks: 0, points: 0, ways: 0, level: 'field', rows: [], bodies: [], seconds: 0, runs: 0, checks: [] }) as unknown as Measured,
        expect: () => { const all = ws(n).filter(x => x.r >= RMIN && x.r <= n / 2 - 1 - margin), w = all.map(x => x.w), m = w.reduce((a, x) => a + x, 0) / w.length, dev = Math.max(...w.map(x => Math.abs(x / m - 1)))
          return { ok: dev < .15, says: `the kit's own weight on each shell R ${all[0]?.r.toFixed(1)} to ${all.at(-1)?.r.toFixed(1)} (Σ 1/R² over its points: ${w.map(x => x.toFixed(2)).join(', ')}) spreads ${pct(dev)}, taken off`, value: dev, hand: { w } } } },
      // transport, trades and emission only (theory G): nothing is made or lost, and /t spreads what the body sends over every way (with /c and
      // /S.1 alone it is 24 straight beams, which shells weighted for a smooth 1/R² read alternating: the critic's W22) - one value through every shell
      { name: 'nothing made or lost', world: { rules: ['/c', '/S.1', '/t'], theory: 'G' }, twin: { sources: [] }, expect: (a, b) => {
        const f = readFlux(a, b, cube(n, 'open'), margin, false, RMIN); if (!f) return { ok: false, says: 'too few whole shells read', value: NaN }
        return { ok: f.dev <= .02, says: `transport, trades and emission alone: ${f.f.map(v => v.toPrecision(3)).join(', ')} at R ${f.rs.map(r => r.toFixed(2)).join(', ')}, ${pct(f.dev)} off one value (2% wanted)`, value: f.dev } } },
    ],
    judge(m, t, _theory, more) {
      const open = readFlux(m, t, cube(n, 'open'), margin, false, RMIN), small = more.smaller && readFlux(more.smaller, more['smaller twin'], cube(n2, 'open'), margin, false, RMIN), wrap = more.wrapped && readFlux(more.wrapped, more['wrapped twin'], cube(24, 'closed'), 0, true)
      if (!open) return { state: 'unknown', says: 'too few whole shells read' }
      // converged: an R read in both boxes agreeing within 2%
      const conv = open.rs.map((r, k) => { const j = small ? small.rs.findIndex(x => Math.abs(x - r) < .05) : -1; return j >= 0 && Math.abs(small!.f[j] / open.f[k] - 1) <= .02 }), keepI = open.rs.map((_, k) => k).filter(k => conv[k])
      const cf = keepI.map(k => open.f[k]), mean = cf.length ? cf.reduce((a, x) => a + x, 0) / cf.length : NaN, dev = cf.length ? Math.max(...cf.map(x => Math.abs(x / mean - 1))) : NaN
      const line = (name: string, x?: ReturnType<typeof readFlux>) => x ? `${name}: ${x.f.map(v => v.toPrecision(3)).join(', ')} at R ${x.rs.map(r => r.toFixed(2)).join(', ')} (${pct(x.dev)} off one value)` : `${name}: not read`
      const w = windowsSaid(this.ask)
      // the body's flux falling with R, fitted two ways (the critic's W34: a uniform volume sink of the excess, Q − sR³, matching the
      // wrapped box's; against screening, Q e^(−R/λ)): which fits, said; not the verdict
      const fits = (() => { const R = open.rs, f = open.f; if (R.length < 3) return ''
        let a = 0, b = 0, c = 0, d = 0, e = 0; R.forEach((r, k) => { const x = r ** 3; a += 1; b += x; c += x * x; d += f[k]; e += f[k] * x }); const det = a * c - b * b, Q = (d * c - b * e) / det, sl = -(a * e - b * d) / det
        const rv = R.map((r, k) => f[k] - (Q - sl * r ** 3)), chi = Math.sqrt(rv.reduce((u, v) => u + v * v, 0) / R.length)
        const pos = R.map((r, k) => [r, f[k]] as const).filter(([, v]) => v > 0), mx = pos.reduce((u, [r]) => u + r, 0) / pos.length, my = pos.reduce((u, [, v]) => u + Math.log(v), 0) / pos.length
        const k1 = pos.reduce((u, [r, v]) => u + (r - mx) * (Math.log(v) - my), 0) / pos.reduce((u, [r]) => u + (r - mx) ** 2, 0), Qe = Math.exp(my - k1 * mx), lam = -1 / k1, re = pos.map(([r, v]) => v - Qe * Math.exp(-r / lam)), che = Math.sqrt(re.reduce((u, v) => u + v * v, 0) / Math.max(1, re.length))
        return `; fitted over R ${R[0].toFixed(1)}-${R.at(-1)!.toFixed(1)}: Q − sR³ with Q ${Q.toPrecision(3)}, s ${sl.toPrecision(2)} (rms ${chi.toPrecision(2)}), Q e^(−R/λ) with Q ${Qe.toPrecision(3)}, λ ${lam.toPrecision(3)} (rms ${che.toPrecision(2)}): ${chi < che ? 'a volume sink fits better' : 'screening fits better'}${wrap ? `, against the wrapped box's ${wrap.mean.toPrecision(3)}` : ''}` })()
      const settled: Check = { name: 'plateau', ok: open.moved < .01, says: open.moved < .01 ? `settled: each shell's flux within ${pct(open.moved)} between ${w}` : `still moving: a shell's flux changed ${pct(open.moved)} between ${w}`, value: open.moved }
      const said = `flux from the body through whole shells, each divided by the kit's weight on it, ${margin}+ from the open ends: ${line(`box ${n}`, open)}; ${line(`box ${n2}`, small)}; converged at R ${keepI.map(k => open.rs[k].toFixed(2)).join(', ') || 'none'}; ${line('ends joined, images off (a uniform sink)', wrap)}${fits}`
      if (cf.length < 2) return { state: 'unknown', says: `${said}: fewer than two converged shells`, checks: [settled], overlay: { kind: 'flux', r: open.rs, flux: open.f, expect: open.mean } }
      return { state: !(mean > 0) ? 'fails' : dev < .05 ? 'holds' : dev < .3 ? 'partial' : 'fails', says: `${said}: ${pct(dev)} off one value over the converged`, value: dev,
        checks: [settled], overlay: { kind: 'flux', r: keepI.map(k => open.rs[k]), flux: cf, expect: mean, raw: keepI.map(k => open.raw[k]) } }
    },
  }
}
/** The windows an ask reads, as said: `from` to `ticks` in `windows` equal parts. */
export const windowsSaid = (a: Ask) => { const from = a.from ?? Math.floor(a.ticks / 2), k = Math.max(1, a.windows ?? 1), d = (a.ticks - from) / k; return Array.from({ length: k }, (_, i) => `${Math.round(from + i * d)}-${Math.round(from + (i + 1) * d)}`).map((x, i, xs) => i === xs.length - 1 && xs.length > 1 ? `and ${x}` : x).join(', ').replace(', and', ' and').replace(/^/, 'ticks ') }
/** One box's shells read: net of its twin, window by window, each divided by its weight; `images`: and by the share outside the shell. */
function readFlux(a: Measured, b: Measured | undefined, sp: NonNullable<Preset['space']>, margin: number, images: boolean, rmin = 4) {
  if (!a.windows || !b?.windows || !a.shells) return undefined
  const half = sp.size.map(x => x / 2), open = sp.ends.map(e => e === 'open'), room = (r: number) => Math.min(...half.map((h, i) => open[i] ? h - 1 - r : Infinity))
  const keep = a.shells.map((x, i) => ({ r: x.r, i })).filter(x => x.r >= rmin).filter(x => images ? x.r <= Math.min(...half) - 1 : room(x.r) >= margin)
  const inside = (k: number) => { let c = 0; for (let q = 0; q < k; q++) c += a.shells![q].points; return (c + a.shells![k].points / 2) / a.points }
  const net = (w: number) => keep.map(x => { const p = a.windows![w]?.find(y => Math.abs(y.r - x.r) < .01), q = b.windows![w]?.find(y => Math.abs(y.r - x.r) < .01); return p && q ? (p.flux - q.flux) / weightAt(sp, x.r) / (images ? 1 - inside(x.i) : 1) : NaN })
  const early = net(0), f = net(1), mean = f.reduce((x, y) => x + y, 0) / f.length, dev = Math.max(...f.map(x => Math.abs(x / mean - 1))), moved = Math.max(...f.map((x, k) => Math.abs(x - early[k]) / Math.max(1e-12, Math.abs(x))))
  return f.length >= 2 && Number.isFinite(dev) ? { rs: keep.map(x => x.r), f, mean, dev, moved, raw: f.map((v, k) => v * weightAt(sp, keep[k].r)) } : undefined
}

/**
 * g²(τ) of two detectors' clicks (Hanbury Brown and Twiss): ⟨n_a(t) n_b(t+τ)⟩ / (⟨n_a⟩⟨n_b⟩), each run on its own from tick
 * `from`, then the runs' mean and its standard error. 1 is clicks independent of each other (a laser), 2 thermal light's bunching,
 * under 1 one emitter's antibunching. Two detectors on one mode (`same`) read n(n − 1) at τ = 0, so a click is never counted with
 * itself: a mode that holds at most one ray reads 0 there (exclusion).
 */
export function g2Of(runs: number[][][], from: number, most = 20, /** both detectors read one mode: at τ = 0 the normal order n(n − 1), a click not counted with itself */ same = false) {
  const per = runs.map(([a, b]) => { const A = a.slice(from), B = b.slice(from), ma = A.reduce((u, v) => u + v, 0) / A.length, mb = B.reduce((u, v) => u + v, 0) / B.length
    return Array.from({ length: most + 1 }, (_, tau) => { let c = 0, n = 0; for (let t = 0; t + tau < A.length; t++) { c += A[t] * (B[t + tau] - (same && tau === 0 ? 1 : 0)); n++ } return ma > 0 && mb > 0 ? c / n / (ma * mb) : NaN }) })
  const tau = Array.from({ length: most + 1 }, (_, k) => k), g2 = tau.map(k => per.reduce((u, r) => u + r[k], 0) / per.length)
  const err = tau.map(k => per.length > 1 ? Math.sqrt(per.reduce((u, r) => u + (r[k] - g2[k]) ** 2, 0) / (per.length - 1) / per.length) : NaN)
  return { tau, g2, err }
}
/** A seeded draw, for the estimator's known answers. */
const draw = (seed: number) => { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296 } }
/** Known answers for g²: clicks drawn independently (g² = 1) and clicks under a thermal intensity, one shared exponential intensity each tick, held a few ticks (g²(0) = 2). */
const G2_CAL = (ticks: number, rate: number): Calibration[] => [
  { name: 'a mode of two slots lit at random', analytic: () => { const runs = [0, 1, 2, 3].map(k => { const r = draw(71 + k), a = Array.from({ length: ticks }, () => (r() < rate ? 1 : 0) + (r() < rate ? 1 : 0)); return [a, a] }); return { clicks: runs } as unknown as Measured },
    expect: m => { const g = g2Of(m.clicks!, 0, 20, true); return { ok: Math.abs(g.g2[0] - .5) < .06, says: `a mode of two slots, each lit at random: g²(0) ${g.g2[0].toFixed(3)} (½ wanted: what two slots lit independently give)`, value: g.g2[0] } } },
  { name: 'one mode, one ray at most', analytic: () => { const runs = [0, 1, 2, 3].map(k => { const r = draw(53 + k), a = Array.from({ length: ticks }, () => (r() < rate ? 1 : 0)); return [a, a] }); return { clicks: runs } as unknown as Measured },
    expect: m => { const g = g2Of(m.clicks!, 0, 20, true); return { ok: g.g2[0] === 0 && Math.abs(g.g2[1] - 1) < .15, says: `a mode lit at random, at most one ray, read by both detectors: g²(0) ${g.g2[0].toFixed(3)} (0 wanted), g²(1) ${g.g2[1].toFixed(3)} (1 wanted)`, value: g.g2[0] } } },
  { name: 'independent clicks', analytic: () => { const runs = [0, 1, 2, 3].map(k => { const r = draw(17 + k); return [0, 1].map(() => Array.from({ length: ticks }, () => (r() < rate ? 1 : 0))) }); return { clicks: runs } as unknown as Measured },
    expect: m => { const g = g2Of(m.clicks!, 0); const off = Math.abs(g.g2[0] - 1); return { ok: off <= Math.max(.05, 3 * g.err[0]), says: `independent clicks read g²(0) ${g.g2[0].toFixed(3)} ± ${g.err[0].toFixed(3)} (1 wanted)`, value: g.g2[0], hand: { g2: g.g2 } } } },
  { name: 'thermal clicks', analytic: () => { const runs = [0, 1, 2, 3].map(k => { const r = draw(91 + k), I: number[] = []; let i = 0; for (let t = 0; t < ticks; t++) { if (t % 3 === 0) i = -Math.log(1 - r()); I.push(i) } return [0, 1].map(() => I.map(v => (r() < Math.min(1, rate * v) ? 1 : 0))) }); return { clicks: runs } as unknown as Measured },
    expect: m => { const g = g2Of(m.clicks!, 0); return { ok: g.g2[0] > 1.6 && g.g2[0] < 2.2, says: `thermal clicks read g²(0) ${g.g2[0].toFixed(3)} ± ${g.err[0].toFixed(3)} (about 2 wanted; the intensity capped at one click a tick)`, value: g.g2[0], hand: { g2: g.g2 } } } },
]
/**
 * Clicks (research/visualizations.md, the `clicks` recording), every tick on the rays, of ONE mode: the +x mode at one point, read
 * by both detectors (a beam split in two, as HBT had it). On EVEN24 a mode is two parallel slots (ways 6 and 7, both +x: research
 * §10.46), so the detector reads both (`@6+7`): one slot alone holds one ray at most and reads 0 by construction. Summed over a
 * point's ways, M modes give at most 1 + 1/M: that is not the law either.
 *  - thermal: the vacuum's own churn (light with no single emitter) - physics has it bunch, g²(0) = 2;
 *  - one emitter: a held dim body, the detectors either side of it 3.2 out - physics has it antibunch, g²(0) < 1.
 * (EVEN24 has a point only where x + y + z is even: the detectors sit on such points.)
 * Four seeds, read from tick 80 (settled) to 480.
 */
const clicksTest = (one: boolean): Test => ({
  version: 3, minutes: 40, world: { space: cube(16), start: { lit: '.197869' }, ...(one ? { sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.1' }] } : {}) },
  charged: { start: { charge: 'sign(mod(x, 2) - .5)' }, ...(one ? { sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.1', charge: '1' }] } : {}) },
  ask: { ticks: 480, every: 40, seeds: 4, clicks: one ? ['3,1,0@6+7', '3,1,0@6+7'] : ['0,0,0@6+7', '0,0,0@6+7'], reads: ['lit'] }, needs: ['matched'],
  calibrate: G2_CAL(4000, .2),
  judge(m, _t, _theory, _more, cal) {
    if (!m.clicks?.length) return { state: 'unknown', says: 'no clicks read' }
    const g = g2Of(m.clicks, 80, 20, true), z = g.g2[0], e = g.err[0], tail = g.g2.slice(10).reduce((u, v) => u + v, 0) / g.g2.slice(10).length
    const mean = m.clicks.flat().flat().reduce((u, v) => u + v, 0) / m.clicks.flat().flat().length
    // one way holds one ray at most, so EVERY mode reads g²(0) = 0, the vacuum's as much as the emitter's: under 1 is exclusion, not yet one emitter's light (research §10.46)
    const state = one ? (z < 1 - 3 * e ? 'partial' : 'fails') : (Math.abs(z - 2) <= Math.max(.2, 3 * e) ? 'holds' : z > 1 + 3 * e ? 'partial' : 'fails')
    const calG = cal[one ? 'independent clicks' : 'thermal clicks']?.hand?.g2 as number[] | undefined
    return { state, says: `${z < 1 ? `a mode is two slots of one ray each, so it can hold two rays at most: independent slots read ½, these ${z.toFixed(2)} (exclusion; the vacuum\'s modes as much as the emitter\'s, so not yet one emitter\'s light). ` : ''}${one ? 'one emitter, its +x mode 3.2 out (both slots)' : 'the vacuum\'s own light, the +x mode at one point (both slots)'}: g²(0) = ${z.toFixed(3)} ± ${e.toFixed(3)} (${one ? 'under 1 wanted' : '2 wanted'}), g² far out ${tail.toFixed(3)}; ${mean.toFixed(2)} rays in that mode a tick, ${m.clicks.length} seeds, ticks 80-480`, value: z,
      overlay: { kind: 'g2', tau: g.tau, g2: g.g2, err: g.err, ...(calG ? { cal: { name: one ? 'independent clicks (the kit)' : 'thermal clicks (the kit)', g2: calG } } : {}) } }
  },
})

/**
 * The derive's runs as a law's measurement (Test.measure): physics/Derivation.ts runs them on the field, and its rows are what
 * the judge reads - one row a run. The world is only what the stage shows; what is run is the derive's own setup, on the theory tested.
 */
const ran = (rows: Row[], t0: number, level: 'rays' | 'field' = 'field'): Measured => ({ ticks: 0, points: 0, ways: 0, level, rows, bodies: [], seconds: (Date.now() - t0) / 1000, runs: rows.length })
type Row = Record<string, number>
/** A body going at p/m = q (mass 2000, brightness .5, only /c, /S.1 and /S.v on, as gravity.clock): the derive's runs. */
const GOING_STAGE = { space: { geometry: 'EVEN24' as const, size: [64, 8, 8] as [number, number, number], ends: ['open', 'closed', 'closed'] as ['open', 'closed', 'closed'] }, start: { lit: '0' }, level: 'field' as const, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.5', moves: true, mass: 2000, momentum: [2000, 0, 0] as [number, number, number] }] }
// Derivation.doppler (a .5 emitter): past v ≈ .5 ahead falls short (v .71: 2.12 for 2.41; v .89: 2.11 for 4.24). Not the window
// (planes at 26 read the same, the perf agent): occupancy at .5, and above v .707 the diagonal ways' x-speed (see the judge's says).
// The speeds run are those below both.
const QS = [.25, .4, .55]
/**
 * Doppler: what of a moving body's rays crosses a plane 14 ahead and one 14 behind a tick, over what a held body's cross
 * (Derivation.doppler), at three speeds, v .24 to .48. Physics: √((1 + v)/(1 − v)) ahead, its inverse behind; without the moving clock's own
 * slowing (Doppler's 1842, no relativity) 1/(1 − v) and 1/(1 + v): which the rays follow tells whether the clock slows too.
 */
const dopplerTest: Test = {
  version: 3, minutes: 20, world: GOING_STAGE, ask: { ticks: 60, every: 10 }, needs: [],
  measure: setup => { const t0 = Date.now(); return ran(QS.map(q => { const d = dopplerRun(setup.theory, q); return { q, v: d.v, fore: d.fore, aft: d.aft } }), t0) },
  calibrate: [{ name: 'a held body reads 1', analytic: setup => { const t0 = Date.now(), d = dopplerRun(setup.theory, 0); return ran([{ q: 0, v: 0, fore: d.fore, aft: d.aft }], t0) },
    expect: m => { const r = m.rows[0], off = Math.max(Math.abs(r.fore - 1), Math.abs(r.aft - 1)); return { ok: off < .05, says: `held, its rays cross the planes at ${r.fore.toFixed(3)} ahead and ${r.aft.toFixed(3)} behind its steady rate (1 wanted: the windows read arrival, not the start)`, value: off } } }],
  judge(m) {
    const rel = (r: Row) => Math.max(Math.abs(r.fore / Math.sqrt((1 + r.v) / (1 - r.v)) - 1), Math.abs(r.aft / Math.sqrt((1 - r.v) / (1 + r.v)) - 1))
    const cls = (r: Row) => Math.max(Math.abs(r.fore * (1 - r.v) - 1), Math.abs(r.aft * (1 + r.v) - 1))
    const worst = Math.max(...m.rows.map(rel)), worstC = Math.max(...m.rows.map(cls))
    // the clock's part of the factor is the lowering's stand (Kernel.ts deciding: m/√(m² + p²)), gating what a body sends: built in, not
    // derived (the critic's test-accuracy.md W1). So relativity's factor is never 'holds' here: what is measured is the bunching ahead
    const state = worst <= .15 || worstC <= .05 ? 'partial' : 'fails'
    const each = m.rows.map(r => `v ${r.v.toFixed(2)}: ${r.fore.toFixed(3)} ahead (${Math.sqrt((1 + r.v) / (1 - r.v)).toFixed(3)}), ${r.aft.toFixed(3)} behind (${Math.sqrt((1 - r.v) / (1 + r.v)).toFixed(3)})`).join('; ')
    return { state, says: `${each}. Off relativity's by at most ${pct(worst)}, off Doppler's without a slowed clock by ${pct(worstC)}. Partial at best: the moving clock's √(1 − v²) is the transport's stand (Kernel.ts deciding), which gates the sends, so relativity's factor is the definition read back, not derived (the critic, 2026-12-28); the clock must emerge (relativity.internal-clock). Ahead falls short as v grows because one way holds one ray: a .5 emitter packs its forward rays into ways already lit (peak .68 of a way at v .48, .92 at v .89), and the boost saturates at about 2×. A dim emitter follows SR ahead (.05: 1.739 for 1.691 at v .48, 2.37 for 2.41 at v .71), until v passes .707, the speed along x of the diagonal ways, past which only the axis ways outrun the body and ahead stops near 2.5 at any brightness (2026-12-27, scratch dop.ts; the planes at 26 change nothing, the perf agent)`, value: worst,
      overlay: { kind: 'curve', x: m.rows.map(r => r.v), y: m.rows.map(r => r.fore), ys: [{ name: 'behind', y: m.rows.map(r => r.aft) }], law: [{ name: 'ahead √((1+v)/(1−v))', x: vs(40).slice(0, 34), y: vs(40).slice(0, 34).map(v => Math.sqrt((1 + v) / (1 - v))) }, { name: 'behind √((1−v)/(1+v))', x: vs(40), y: vs(40).map(v => Math.sqrt((1 - v) / (1 + v))) }, { name: 'no slowed clock: 1/(1∓v)', x: vs(40).slice(0, 30), y: vs(40).slice(0, 30).map(v => 1 / (1 - v)) }], xlabel: 'v (of c)', ylabel: 'rays crossing a tick, of held' } }
  },
}
/**
 * E = mc² as a trade (the user's reading, memory clock-is-internal-update): a body's update inside and its motion through space
 * add to c, so what it sends a tick (its inside) over what it sends held, squared, plus v², is 1 - E = γmc² read off a clock.
 * Derivation.sends at five speeds; v = p/√(m² + p²).
 */
const QS_E = [.25, .5, 1, 2, 3]
const massEnergyTest: Test = {
  held: 'circular: it reads a body\'s stand, which Kernel.ts deciding writes as m/√(m² + p²), so inside² + v² = 1 is the definition of v read back (its calibration says so; the critic\'s test-accuracy.md W1, 2026-12-28). Replaced by relativity.internal-clock, on a body made of the rules',
  version: 2, minutes: 10, world: GOING_STAGE, ask: { ticks: 10, every: 5 }, needs: [],
  measure: setup => { const t0 = Date.now(); return ran(QS_E.map(q => { const r = sendsRun(setup.theory, q); return { q, v: r.v, sent: r.sent, stood: r.stood ?? NaN } }), t0) },
  calibrate: [{ name: 'what it stands of its step', analytic: setup => { const t0 = Date.now(); return ran([1, 3].map(q => { const r = sendsRun(setup.theory, q); return { q, v: r.v, sent: r.sent, stood: r.stood ?? NaN } }), t0) },
    expect: m => { const off = Math.max(...m.rows.map(r => Math.abs(r.stood - Math.sqrt(1 - r.v * r.v)))); return Number.isNaN(off) ? { ok: false, says: 'the stand is not read', value: NaN } : { ok: off < .01, says: `the kit reads a body's stand m/√(m² + p²) as √(1 − v²) to ${off.toExponential(1)} (exact by the definition of v: the reading is right)`, value: off } } }],
  judge(m) {
    const sum = m.rows.map(r => r.sent * r.sent + r.v * r.v), worst = Math.max(...sum.map(x => Math.abs(x - 1)))
    return { state: worst <= .03 ? 'holds' : worst <= .1 ? 'partial' : 'fails', says: `inside² + v² = ${sum.map((x, i) => `${x.toFixed(3)} at v ${m.rows[i].v.toFixed(2)}`).join(', ')} (1 wanted); off by at most ${pct(worst)}. The inside is what it sends a tick over held: the run gravity.clock reads`, value: worst,
      overlay: { kind: 'curve', x: m.rows.map(r => r.v), y: m.rows.map(r => r.sent), ys: [{ name: 'inside² + v²', y: sum }], law: [{ name: 'inside: √(1 − v²)', x: vs(40), y: vs(40).map(v => Math.sqrt(1 - v * v)) }, { name: 'the sum: 1', x: vs(40), y: vs(40).map(() => 1) }], xlabel: 'v (of c)', ylabel: 'inside, of held' } }
  },
}
/**
 * Active = passive (Kreuzer 1968): two bodies of unlike brightness held 8 apart in a wrapped 20-box; the pull each is sent
 * (Derivation.pair, ticks 30-90). F on A ∝ passive_A·active_B and F on B ∝ passive_B·active_A, so they are equal for every pair
 * only if active ∝ passive. Inertial mass is not read: momentum comes in whole kicks (the user's 'aggregate, keep whole kicks').
 */
// 8 apart, not 6: at 6 the pair sits where the pull is still a short push (gravity.no-short-push; two .01s are pushed apart there),
// and the ratio reads .65 for .01 with .04 (1.53 swapped, the same late) against 1.018 at 8 (measured 2026-12-27)
const MASS_DX = 8, MASS_PAIRS: [string, string][] = [['.01', '.04'], ['.02', '.04'], ['.04', '.1']]
const massesTest: Test = {
  version: 3, minutes: 30, world: { space: cube(20, 'closed'), start: { lit: '.197869' }, level: 'field', sources: [{ name: 'A', points: { at: ['-4,0,0'] }, bright: '.02' }, { name: 'B', points: { at: ['4,0,0'] }, bright: '.04' }] }, ask: { ticks: 90, every: 30 }, needs: [],
  sameAs: { 'XOR+XOR': { as: 'XOR', why: 'the pair is read by the derive (Derivation.ts pair), which sends no charge' } },
  measure: setup => { const t0 = Date.now(); return ran(MASS_PAIRS.map(([A, B]) => { const p = pairRun(setup.theory, 20, MASS_DX, A, B); return { a: Number(A), b: Number(B), onA: p.onA, onB: p.onB } }), t0) },
  calibrate: [{ name: 'two alike', analytic: setup => { const t0 = Date.now(), p = pairRun(setup.theory, 20, MASS_DX, '.04', '.04'); return ran([{ a: .04, b: .04, onA: p.onA, onB: p.onB }], t0) },
    expect: m => { const r = m.rows[0], off = Math.abs(r.onA / r.onB - 1); return { ok: off < .02 && r.onA !== 0, says: `two alike bodies are sent ${r.onA.toExponential(3)} and ${r.onB.toExponential(3)}: ${pct(off)} apart (by symmetry 0 wanted)`, value: off } } }],
  judge(m) {
    // judged on dim pairs (both b ≤ .04: memory ordinary-bodies-are-dim); a bright one's is a prediction, said beside
    const ratio = m.rows.map(r => r.onA / r.onB), dim = m.rows.map(r => Math.max(r.a, r.b) <= .04), worst = Math.max(...ratio.filter((_, i) => dim[i]).map(x => Math.abs(x - 1)))
    const sign = m.rows.every(r => r.onA > 0 && r.onB > 0) ? '' : ' (some pulls are pushes)'
    return { state: worst <= .05 ? 'holds' : worst <= .15 ? 'partial' : 'fails', says: `the pull on the dimmer one over the pull on the brighter: ${m.rows.map((r, i) => `${ratio[i].toFixed(3)} for b ${r.a} and ${r.b}`).join(', ')} (1 wanted: active ∝ passive)${sign}; the dim pairs off by at most ${pct(worst)}, the bright pairs (a prediction for bright bodies, not judged) by ${pct(Math.max(0, ...ratio.filter((_, i) => !dim[i]).map(x => Math.abs(x - 1))))}. Inertial mass not read: momentum comes in whole kicks`, value: worst,
      overlay: { kind: 'bars', names: m.rows.map(r => `${r.a} with ${r.b}`), y: ratio, expect: ratio.map(() => 1), ylabel: 'pull on A over pull on B (1 if active = passive)' } }
  },
}

/**
 * Bending, as tagged trains of light on the rays (research/harness/l1.mjs, with identity through /t): a held dim source at the
 * origin, settled 100 ticks; then every tick the +x way of each train's start (x −8, y = ±4, ±6, ±8, z 0) is lit and its ray tagged.
 * A tag follows its ray through /c (the same way, a point on) and through /t by identity (World `follow`: where the ray now on a
 * slot was as /t began); where its slot goes dark otherwise, it dies. At the plane x 8 each arrival's heading across (u_y) and
 * place are read. The bend is −sign(y₀)·u_y: toward the source positive, the source's run less its sourceless twin (the same seed).
 * Only tags are read, so the vacuum's own churn is not (the plane of detectors read it at 4× the beam, 2026-12-27).
 * On the processor: tags are read pass by pass, which the card does not hand back.
 */
const TRAIN_YS = [-8, -6, -4, 4, 6, 8], TRAIN_X0 = -8, TRAIN_XP = 8, TRAIN_SETTLE = 100, TRAIN_T = 120
const BEND_BODY = { name: 'S', points: { at: ['0,0,0'] }, bright: '.05' }
/**
 * How a tag passes on where its ray goes dark (`readings.tagPass`; through /t it always follows by identity): light is aggregate
 * (memory light-is-aggregate), so a ray ending is not a train ending. A tag whose slot went dark waits at its point for the rest of
 * the tick, and passes to a way lit there since, by the reading:
 *  - 'die': it ends (the reading the first run used: no train reached the plane);
 *  - 'a': only onto its own heading;
 *  - 'b': onto the newly lit way whose heading is nearest its own;
 *  - 'c': split evenly over every newly lit way, as a weight (the aggregate): the train read by weight;
 *  - 'd': as G.ray's /1 words it, "each ray leaves the point behind it": onto its own way at the point behind it, where lit.
 */
type TagPass = 'die' | 'a' | 'b' | 'c' | 'd'
function trains(setup: Setup): Measured {
  const t0 = Date.now(), how = ((setup.readings as { tagPass?: TagPass }).tagPass ?? 'die') as TagPass
  const w = made({ ...setup, follow: true }, 'rays', false, { card: false }) as World, s = w.space, W = s.W, rules = setup.theory.rules
  const un = Array.from({ length: W }, (_, d) => { const o = [0, 1, 2].map(j => s.offset[d * 3 + j]), l = Math.hypot(...o) || 1; return o.map(c => c / l) })
  let D = 0; for (let d = 1; d < W; d++) if (un[d][0] > un[D][0] + 1e-9) D = d
  const starts = TRAIN_YS.map(y => { const n = s.index(`${TRAIN_X0},${y},0`); if (n < 0) throw new Error(`a train at y ${y} is on no point`); return n })
  const next = (r: number) => { const a = s.across[r]; return a < 0 ? -1 : Math.floor(a / W) * W + (r % W) }
  const behind = (r: number) => { const a = s.across[s.opposite[r]]; return a < 0 ? -1 : Math.floor(a / W) * W + (r % W) }
  w.run(TRAIN_SETTLE)
  type Tag = { r: number, k: number, born: number, trades: number, wt: number, wait?: number }
  let tags: Tag[] = []; const rows: Row[] = [], diedAt: Record<string, number> = {}; let died = 0, born = 0, farthest = -Infinity, passed = 0
  const before = new Uint8Array(w.of.active.length), MIN = 1e-3
  const die = (g: Tag, id: string) => { died += g.wt; diedAt[id] = (diedAt[id] ?? 0) + g.wt }
  for (let t = 0; t < TRAIN_T; t++) {
    starts.forEach((n, k) => { const r = n * W + D; w.of.active[r] = 1; tags.push({ r, k, born: w.tick, trades: 0, wt: 1 }); born++ })
    for (let p = 0; p < rules.length; p++) {
      const id = rules[w.pass].id; for (let q = 0; q < before.length; q++) before[q] = w.of.active[q] ? 1 : 0
      w.step(); const act = w.of.active, fol = w.of.follow, last = p === rules.length - 1
      let to: Map<number, number> | undefined
      if (id === '/t' && fol) { to = new Map(); for (let q = 0; q < fol.length; q++) if (fol[q]) to.set(fol[q] - 1, q) }
      const keep: Tag[] = []
      // a waiting tag (its ray went dark earlier this tick) takes a way newly lit at its point, by the reading
      const pass = (g: Tag): Tag[] => {
        const n = Math.floor(g.r / W), d0 = g.r % W, lit: number[] = []
        if (how === 'd') { const q = behind(g.r); return q >= 0 && act[q] ? [{ ...g, r: q, wait: undefined }] : [] }
        for (let e = 0; e < W; e++) { const q = n * W + e; if (act[q] && !before[q]) lit.push(q) }
        if (!lit.length) return []
        if (how === 'a') return lit.includes(n * W + d0) ? [{ ...g, r: n * W + d0, wait: undefined }] : []
        if (how === 'b') { let best = lit[0], bd = -9; for (const q of lit) { const e = q % W, dot = un[e][0] * un[d0][0] + un[e][1] * un[d0][1] + un[e][2] * un[d0][2]; if (dot > bd) { bd = dot; best = q } } return [{ ...g, r: best, wait: undefined }] }
        return lit.map(q => ({ ...g, r: q, wt: g.wt / lit.length, wait: undefined })).filter(x => x.wt >= MIN)
      }
      for (const g of tags) {
        if (g.wait !== undefined) { const got = pass(g); if (got.length) { passed++; keep.push(...got) } else if (last) die(g, `waiting since ${g.wait}`); else keep.push(g); continue }
        if (id === '/c') { const q = next(g.r); if (q >= 0 && act[q]) { g.r = q; keep.push(g); continue } if (how === 'die' || q < 0) { die(g, id); continue } g.r = q; g.wait = p; keep.push(g); continue }
        const moved = to?.get(g.r); if (moved !== undefined) { if (moved !== g.r) g.trades++; g.r = moved; keep.push(g); continue }
        if (act[g.r]) { keep.push(g); continue }
        if (how === 'die') { die(g, id); continue }
        g.wait = p; if (last) die(g, id); else keep.push(g)
      }
      tags = []
      for (const g of keep) { const n = Math.floor(g.r / W); if (g.wait === undefined && s.at[n * 3] >= TRAIN_XP - 1e-9) { const d = g.r % W, y0 = TRAIN_YS[g.k]; rows.push({ y0, y: s.at[n * 3 + 1], z: s.at[n * 3 + 2], uy: un[d][1], ux: un[d][0], took: w.tick - g.born, trades: g.trades, wt: g.wt, bend: -Math.sign(y0) * un[d][1] }) } else { tags.push(g); farthest = Math.max(farthest, s.at[n * 3]) } }
    }
  }
  const m = ran(rows, t0, 'rays'); (m as Measured & { tagged?: Row }).tagged = { born, died, alive: tags.reduce((u, g) => u + g.wt, 0), arrived: rows.reduce((u, r) => u + r.wt, 0), passed, farthest, ...Object.fromEntries(Object.entries(diedAt).map(([k, v]) => [`died ${k}`, v])) }; return m
}
// by weight (reading c splits a tag): the mean bend, its standard error over the effective count, the count
const bendOf = (m: Measured) => { const r = m.rows, wt = r.map(x => x.wt ?? 1), W1 = wt.reduce((u, v) => u + v, 0), W2 = wt.reduce((u, v) => u + v * v, 0), n = r.length
  const mean = r.reduce((u, x, i) => u + wt[i] * x.bend, 0) / Math.max(1e-12, W1), sd = Math.sqrt(r.reduce((u, x, i) => u + wt[i] * (x.bend - mean) ** 2, 0) / Math.max(1e-12, W1)), neff = W2 > 0 ? W1 * W1 / W2 : 0
  const speed = r.reduce((u, x, i) => u + wt[i] * ((TRAIN_XP - TRAIN_X0) / Math.max(1, x.took)), 0) / Math.max(1e-12, W1), dy = r.reduce((u, x, i) => u + wt[i] * Math.abs(x.y - x.y0), 0) / Math.max(1e-12, W1)
  return { mean, se: sd / Math.sqrt(Math.max(1, neff)), n, neff, weight: W1, speed, dy } }
const bendingTest: Test = {
  // held: the readings of how a tag passes on, permuted (box 40×32×24, 720 trains, no body / with the .05 body, 2026-12-27):
  //  - die (its ray goes dark, it ends): 0 of 720 reach x 8 / 0; 682-692 die at /1, where rays meet;
  //  - a (onto its own heading): 0 / 1; d (onto its way at the point behind, G.ray's /1 "leaving"): 0 / 2;
  //  - b (nearest heading among the newly lit): 37 / 52 arrive, bend 0 ± .047 / .014 ± .045, but 62 ticks for 16 steps (.26 a tick);
  //  - c (split over all newly lit, by weight): 1% of the weight arrives (neff 454 / 263), bend .022 ± .019 / .015 ± .026, 39 ticks (.41 a tick).
  //  - e (no tags, the aggregate: lit at the plane, the trains' run less its train-less twin, exact as G is deterministic): the
  //    excess is 0 until tick 8 (news 2 steps a tick, faster than a ray), then swings ±100-200 rays a tick across the half-plane
  //    with either sign (thresh. 3σ ≈ 113), its total negative (−258, −932 without the body): the vacuum's chaotic answer to the
  //    trains, no packet; its 'edge' is that noise crossing, not light (trains at y ±6, box 40×32×24, scratch agg.ts).
  // b and c arrive straight with no bend (within 3 SE), but none arrives at about a step a tick: no reading passes the calibration,
  // and with the body neither reads a bend apart from its twin (b +.014 ± .064, c −.006 ± .032). Brought to the coordinator.
  held: 'on G as written light is diffusive: of six readings, tags passed on by nearest heading or by weight arrive straight but at .26 and .41 steps a tick, the others never arrive, and the aggregate (lit less its twin) is the vacuum\'s chaotic answer, no packet (2026-12-27). Bending cannot be read until light propagates (research: metric-from-rules, light diffuses)',
  version: 3, minutes: 60, world: { space: { geometry: 'EVEN24', size: [40, 32, 24], ends: ['open', 'open', 'open'] }, start: { lit: '.197869' }, sources: [BEND_BODY] },
  twin: { sources: [] }, ask: { ticks: TRAIN_SETTLE + TRAIN_T, every: 20 }, needs: [], measure: trains,
  // the known answer: the same trains with no body arrive straight (mean bend 0 within 3 standard errors), at about a step a tick, enough of them to read
  calibrate: [{ name: 'the trains with no body', world: { sources: [] },
    expect: m => { const b = bendOf(m); return { ok: b.neff > 20 && Math.abs(b.mean) <= 3 * b.se && b.speed >= .8, says: `with no body ${b.weight.toFixed(1)} of the trains' weight arrives (${b.n} arrivals): bend ${b.mean.toExponential(2)} ± ${b.se.toExponential(2)} (0 wanted, by symmetry), at ${b.speed.toFixed(2)} steps a tick along x (about 1 wanted: light's speed)`, value: b.mean } } }],
  judge(m, t) {
    if (!t) return { state: 'unknown', says: 'the twin is not measured' }
    const tg0 = (m as Measured & { tagged?: Row }).tagged
    if (m.rows.length < 20 || t.rows.length < 20) return { state: 'unknown', says: `too few trains reach the plane (${m.rows.length} with the source, ${t.rows.length} without)${tg0 ? `: of ${tg0.born} tagged, ${tg0.died} died (${Object.entries(tg0).filter(([k]) => k.startsWith('died ')).map(([k, v]) => `${v} at ${k.slice(5)}`).join(', ')}), none past x ${tg0.farthest}` : ''}` }
    const a = bendOf(m), b = bendOf(t), d = a.mean - b.mean, se = Math.hypot(a.se, b.se), tg = (m as Measured & { tagged?: Row }).tagged
    const rs = 2 * G_BAR * massOf(.05) * ACTIVE_SHARE, want = 2 * rs / 6
    const state = !(Math.abs(d) > 3 * se) ? 'unknown' : d > 0 ? 'partial' : 'fails'
    const says = `${a.n} tagged arrivals at x ${TRAIN_XP} with the source, ${b.n} without (${tg ? `${tg.born} tagged, ${tg.died} died on the way` : ''}): the bend toward it is ${d.toExponential(2)} ± ${se.toExponential(2)} rad (${state === 'unknown' ? 'not resolved: under 3 standard errors' : d > 0 ? 'toward, GR\'s sign; its size not read against GR' : 'away from the body: against GR'}); GR's 2 r_s/b at b ≈ 6 is ${want.toExponential(1)} (r_s = 2Ḡ·24b(1 − ρ)κ, one mass everywhere)`
    const ys = [...new Set(TRAIN_YS)], per = (x: Measured) => ys.map(y => { const r = x.rows.filter(q => q.y0 === y); return r.length ? r.reduce((u, q) => u + q.uy, 0) / r.length : NaN })
    return { state, says, value: d, overlay: { kind: 'curve', x: ys, y: per(m), ys: [{ name: 'no body', y: per(t) }], law: [], xlabel: 'the train\'s y at the start (the body at 0)', ylabel: 'mean heading across at the plane (u_y)' } }
  },
}

/**
 * The speed of news (relativity.c; research §10.18, the critic's missing-tests.md B3): two copies of one settled world, one ray
 * lit at the middle of one of them; tick by tick, how far from it the two differ anywhere (any list a point keeps: rays, folds,
 * space). Its front over ticks is the speed of news, in hops (a way's length, √2 on EVEN24) a tick, against a ray's 1. On the
 * rays, two seeds; on the field, the same with .01 put on one way (any difference counts: the field's is never rounded away).
 * Read only while the front is 2 hops or more from the open ends. Calibrated with /c alone: exactly 1 hop a tick on both levels.
 */
// the fold sector settles by t ~20 at every box size (standing 42% of the points at 12, 16 and 24; measured 2026-12-28): 40 to be safe
const NEWS_SETTLE = 40, NEWS_T = 10
function news(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), level = ask.level ?? 'rays', seeds = level === 'field' ? 1 : Math.max(1, ask.seeds ?? 1), rows: Row[] = []
  for (let k = 0; k < seeds; k++) {
    const of = { ...setup, seed: (setup.seed + k * 7919) | 0 }, a = made(of, level, false, { card: false }), b = made(of, level, false, { card: false })
    const wa = a instanceof Field ? a.world : a as World, sp = wa.space, W = sp.W, o = sp.index('0,0,0')
    let hop = 0; for (let d = 0; d < W; d++) hop = Math.max(hop, Math.hypot(sp.offset[d * 3], sp.offset[d * 3 + 1], sp.offset[d * 3 + 2]))
    const half = Math.min(...[0, 1, 2].map(i => { let lo = Infinity, hi = -Infinity; for (let n = 0; n < sp.P; n++) { lo = Math.min(lo, sp.at[n * 3 + i]); hi = Math.max(hi, sp.at[n * 3 + i]) } return Math.min(sp.at[o * 3 + i] - lo, hi - sp.at[o * 3 + i]) })), room = half - 2 * hop
    a.run(NEWS_SETTLE); (b as { load: (s: unknown) => void }).load((a as { save: () => unknown }).save()) // the settle run once, its state loaded (bit-identical)
    const lists = (x: World | Field) => Object.entries(x.of as Record<string, unknown>).filter(([, v]) => ArrayBuffer.isView(v) && (v as unknown as ArrayLike<number>).length % sp.P === 0).map(([n, v]) => [n, v as unknown as ArrayLike<number>] as const)
    if (b instanceof Field) b.of[b.species[0].name][o * W] += .01
    else { const w = b as World; let r = -1; for (let d = 0; d < W; d++) { const q = o * W + d, f = sp.across[q]; if (!w.of.active[q] && (f < 0 || !w.of.active[f])) { r = q; break } } if (r < 0) throw new Error('no dark way at the middle with none facing it to light')
      // lit as a light edit lights (polarity +, charge 0), on a way no ray faces across this tick (the critic's W37: else it is taken at once)
      w.of.active[r] = 1; for (const f of setup.theory.fields) w.of[f.name][r] = f.name === 'polarity' ? 1 : 0 }
    for (let t = 1; t <= ask.ticks; t++) {
      a.run(1); b.run(1); const la = lists(a), lb = new Map(lists(b)); let R = 0
      for (const [n, x] of la) { const y = lb.get(n)!, per = x.length / sp.P; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) { const q = Math.floor(i / per), d = Math.hypot(sp.at[q * 3] - sp.at[o * 3], sp.at[q * 3 + 1] - sp.at[o * 3 + 1], sp.at[q * 3 + 2] - sp.at[o * 3 + 2]); if (d > R) R = d } }
      rows.push({ seed: k, tick: t, R: R / hop, room: room / hop })
      if (R > room) break
    }
  }
  return ran(rows, t0, level)
}
/** The front's speed: its slope against tick over the later half of the reads inside the room, seed by seed; and its mean, R/t at the last read inside. */
const frontOf = (m: Measured) => { const by = new Map<number, Row[]>(); for (const r of m.rows) by.set(r.seed, [...(by.get(r.seed) ?? []), r])
  const each = [...by.values()].map(rs => { const ok = rs.filter(r => r.R <= r.room), late = ok.slice(Math.floor(ok.length / 2)); return { v: late.length >= 2 ? slopeOf(late.map(r => r.tick), late.map(r => r.R)) : NaN, mean: ok.length ? ok.at(-1)!.R / ok.at(-1)!.tick : NaN, ticks: ok.length, erased: rs.at(-1)!.R === 0 } })
  // a seed whose two worlds are the same again (the lit ray taken at once and nothing else changed) carries no news: said, not averaged
  const live = each.filter(e => !e.erased)
  const sorted = live.map(e => e.v).filter(Number.isFinite).sort((a, b) => a - b), median = sorted.length ? (sorted[(sorted.length - 1) >> 1] + sorted[sorted.length >> 1]) / 2 : NaN
  return { each, erased: each.length - live.length, v: live.reduce((u, e) => u + e.v, 0) / Math.max(1, live.length), median, near: live.filter(e => e.v < .2).length, mean: live.reduce((u, e) => u + e.mean, 0) / Math.max(1, live.length) } }
const newsTest: Test = {
  version: 3, minutes: 60, world: { space: cube(48, 'open'), start: { lit: '.197869' } }, charged: { start: { charge: 'sign(mod(x, 2) - .5)' } },  ask: { ticks: NEWS_T, seeds: 8, level: 'rays' }, needs: [], measure: news,
  also: { field: { space: cube(40, 'open'), ask: { level: 'field', ticks: 6 } } },
  calibrate: [
    { name: '/c alone on the rays', world: { rules: ['/c'], theory: 'G', space: cube(24, 'open'), ask: { ticks: 6, seeds: 1 } }, expect: m => { const f = frontOf(m); return { ok: Math.abs(f.v - 1) < .02 && Math.abs(f.mean - 1) < .02, says: `a ray moved by /c alone: news at ${f.v.toFixed(3)} hops a tick (1 wanted)`, value: f.v } } },
    { name: '/c alone on the field', world: { rules: ['/c'], theory: 'G', space: cube(24, 'open'), ask: { ticks: 5, level: 'field' } }, expect: m => { const f = frontOf(m); return { ok: Math.abs(f.v - 1) < .02 && Math.abs(f.mean - 1) < .02, says: `the field moved by /c alone: news at ${f.v.toFixed(3)} hops a tick (1 wanted)`, value: f.v } } },
  ],
  judge(m, _t, theory, more) {
    const r = frontOf(m), f = more.field ? frontOf(more.field) : undefined
    if (!r.each.every(e => e.ticks >= 4)) return { state: 'unknown', says: 'too few reads before the front reached the room\'s edge' }
    const vs = r.each.filter(e => !e.erased).map(e => e.v), spread = vs.length ? Math.max(...vs) - Math.min(...vs) : NaN
    const edges: Check = { name: 'edges', ok: true, says: `read only while the front was 2 hops or more from the open ends (${r.each.map(e => `${e.ticks} ticks`).join(', ')}${f ? `; the field ${f.each[0]?.ticks} ticks` : ''})` }
    // judged on the median of the live seeds (the critic's W37: a near-null seed, front under .2 a tick, pulls the mean down)
    const v = Number.isFinite(r.median) ? r.median : r.v, state = Math.abs(v - 1) <= .05 ? 'holds' : v > 1.05 ? 'fails' : 'partial'
    const fs = f ? `; on the field news runs ${f.mean.toFixed(2)} hops a tick on average to tick ${f.each[0]?.ticks} (${f.v.toFixed(2)} over its later reads): the field's lowering reads neighbours several passes a tick, so its form is not causal at a ray's speed - a fault of the continuous form, not of the rules (research/test-audit.md, kit finding 4)` : ''
    const s0 = m.rows.filter(x => x.seed === 0)
    return { state, value: r.v, checks: [edges],
      says: `${theory} as written: one ray lit in a settled world (on a dark way no ray faces), the difference it makes spreads at ${v.toFixed(2)} hops a tick over its later reads, the median of the live seeds (mean ${r.v.toFixed(2)}${r.near ? `; ${r.near} near-null, under .2 a tick` : ''}) (${r.each.map(e => e.erased ? 'erased' : e.v.toFixed(2)).join(', ')} on ${r.each.length} seeds${r.erased ? `; in ${r.erased} the lit ray was taken at once and the two worlds were the same again, so no news to read` : ''}, spread ${spread.toFixed(2)}; ${r.mean.toFixed(2)} on average from the flip) against a ray's 1: ${state === 'fails' ? 'news outruns light' : state === 'holds' ? 'no faster than a ray' : 'slower than a ray'}${fs}. Own-ways creation (a dark line relights its own ways) gave exactly 1 in research (§10.18), but it is held ("Fix first", 12-26) and is no reading of the engine, so it is not run here; the verdict stands on the rules as written`,
      overlay: { kind: 'curve', x: s0.map(x => x.tick), y: s0.map(x => x.R), ys: f ? [{ name: 'the field', y: s0.map(x => more.field.rows.find(q => q.tick === x.tick)?.R ?? NaN) }] : [], law: [{ name: 'a ray: 1 hop a tick', x: [0, NEWS_T], y: [0, NEWS_T] }], xlabel: 'ticks since the flip', ylabel: 'how far the difference reaches (hops)' } }
  },
}
/**
 * Like charges repel, unlike attract (em.signs; the critic's test-accuracy.md W3, missing-tests.md B2): two held dim bodies 10 apart
 * on the field, A at x −5 and B at +5 in an open 28-box (r8/coul/one.ts's set-up, dimmed to b .02), each sending + polarity; under
 * XOR+XOR A's charge is + (like) or − (unlike) and B's +, under XOR the same is A's polarity. B's pull along x (momentum + push) a
 * tick over ticks 120-180 and 180-240, net of its twin (B alone): + is away from A. Judged on the odd part, (like − unlike)/2, the part
 * that follows the sign; the even part, (like + unlike)/2, said apart (a box term in a fixed box, §10.25). Calibrated: A at half the
 * brightness must give half the odd part (odd ∝ b_A b_B).
 */
// 240 ticks, judged over 120-180 and 180-240 (the critic's W34: at 120 the odd part still moved 29.6%)
const SIGN_ASK: Ask = { ticks: 240, every: 30, level: 'field', sent: true, track: true }, SIGN_W = [[120, 180], [180, 240]] as const
const signBody = (name: string, x: number, b: string, q: string) => ({ name, points: { at: [`${x},0,0`] }, bright: b, polarity: '1', charge: q })
const SB = signBody('B', 5, '.02', '1'), likeA = (b: string) => signBody('A', -5, b, '1'), unlikeA = (b: string) => signBody('A', -5, b, '-1')
/** Under a theory with no charge, A's sign is its polarity (B's stays +). */
const signed = (setup: Setup, ask: Ask) => measure(setup.theory.carried.includes('charge') ? setup : { ...setup, sources: setup.sources.map(s => ({ ...s, polarity: (s as { charge?: string }).charge ?? s.polarity })) }, ask)
/** B's pull along x a tick over ticks a..z, net of its twin (B alone: body 0 there). */
const pullB = (m: Measured, t: Measured, a: number, z: number) => { const tr = m.track!, tw = t.track!, i = tr.findIndex(l => l.tick === a), j = tr.findIndex(l => l.tick === z), b = tr[0].at.length - 1
  return i < 0 || j < 0 ? NaN : (tr[j].pull[b][0] - tr[i].pull[b][0] - (tw[j].pull[0][0] - tw[i].pull[0][0])) / (z - a) }
const oddOf = (like: Measured, unlike: Measured, twin: Measured) => { const w = SIGN_W, l = w.map(([a, z]) => pullB(like, twin, a, z)), u = w.map(([a, z]) => pullB(unlike, twin, a, z))
  return { like: (l[0] + l[1]) / 2, unlike: (u[0] + u[1]) / 2, odd: ((l[0] - u[0]) / 2 + (l[1] - u[1]) / 2) / 2, oddW: [(l[0] - u[0]) / 2, (l[1] - u[1]) / 2], even: ((l[0] + u[0]) / 2 + (l[1] + u[1]) / 2) / 2 } }
const signsTest: Test = {
  version: 2, minutes: 720, world: { space: cube(28, 'open'), start: { lit: '.197869' }, level: 'field', sources: [likeA('.02'), SB] }, twin: { sources: [SB] },
  // A charged, B neutral (charge 0, polarity +): the even part's own arm, a push from charged rays on charge-0 ones (the critic's W34)
  also: { unlike: { sources: [unlikeA('.02'), SB] }, 'B neutral': { sources: [likeA('.02'), signBody('B', 5, '.02', '0')] } }, ask: SIGN_ASK, measure: signed, nudges: true, needs: ['matched', 'edges', 'twin', 'plateau'],
  calibrate: [{ name: 'A at half the brightness', world: { sources: [likeA('.01'), SB] }, twin: { sources: [unlikeA('.01'), SB] },
    expect: (a, b) => { if (!a.track || !b?.track) return { ok: false, says: 'no pulls followed', value: NaN }
      const w = SIGN_W, own = (m: Measured, x: number, z: number) => { const tr = m.track!, i = tr.findIndex(l => l.tick === x), j = tr.findIndex(l => l.tick === z); return (tr[j].pull[1][0] - tr[i].pull[1][0]) / (z - x) }
      const odd = w.map(([x, z]) => (own(a, x, z) - own(b, x, z)) / 2).reduce((u, v) => u + v, 0) / 2
      return { ok: Number.isFinite(odd), says: `the odd part with A at b .01: ${odd.toExponential(3)}`, value: odd, hand: { odd } } } }],
  judge(m, t, theory, more, cal) {
    if (!m.track || !t?.track || !more.unlike?.track) return { state: 'unknown', says: 'no pulls followed' }
    const r = oddOf(m, more.unlike, t), sign = carries(theory, 'charge') ? 'charge' : 'polarity'
    const nb = carries(theory, 'charge') && more['B neutral']?.track ? SIGN_W.map(([a, z]) => pullB(more['B neutral'], t, a, z)).reduce((u, v) => u + v, 0) / SIGN_W.length : NaN
    const moved = Math.abs(r.oddW[1] - r.oddW[0]) / Math.max(1e-30, Math.abs(r.odd))
    const settled: Check = { name: 'plateau', ok: moved < .1, says: `the odd part ${r.oddW.map(x => x.toExponential(2)).join(' then ')} over ticks 120-180 and 180-240: ${moved < .1 ? 'settled' : 'still moving'} (${pct(moved)}; 10% wanted)`, value: moved }
    const half = cal['A at half the brightness']?.hand?.odd as number | undefined, lin = half ? r.odd / half : NaN
    const linC: Check = { name: 'calibrated', ok: Number.isFinite(lin) ? Math.abs(lin / 2 - 1) <= .15 : null, says: Number.isFinite(lin) ? `linear: the odd part at b_A .02 over b_A .01 is ${lin.toFixed(3)} (2 ± 15% wanted: odd ∝ b_A b_B)` : 'not read at half', value: lin }
    const coulomb = r.odd > 0, both = r.like > 0 && r.unlike < 0
    const state = linC.ok === false ? 'unchecked' : !coulomb ? 'fails' : both ? 'holds' : 'partial'
    return { state, value: r.odd, checks: [settled, linC],
      says: `B (+ ${sign}) 10 from A, both dim (b .02), on the field: with A like it is pushed ${r.like.toExponential(2)} a tick, with A unlike ${r.unlike.toExponential(2)} (+ away from A, net of B alone); the odd part, (like − unlike)/2, is ${r.odd.toExponential(2)}: ${coulomb ? 'Coulomb\'s sign (like pushed away more than unlike)' : 'against Coulomb\'s sign'}; the even part, (like + unlike)/2, ${r.even.toExponential(2)} (${Math.abs(r.even / r.odd).toFixed(1)} times the odd, ${r.even < 0 ? 'toward A' : 'away'}: the part that does not follow the sign, said apart, not judged - in a fixed box it holds a box term, §10.25); ${both ? 'like pushed apart and unlike pulled together by sign alone' : 'not by sign alone: the even part decides the direction of both'}; ${linC.says}${Number.isFinite(nb) ? `. With B neutral (charge 0) and A charged +: B is pushed ${nb.toExponential(2)} a tick (net of B + alone), against the even part ${r.even.toExponential(2)}: ${Math.abs(nb - r.even) < Math.abs(r.even) / 2 ? 'the even part is there without B\'s charge - a push from charged rays on charge-0 ones, not Coulomb\'s' : 'not the even part'}` : ''}`,
      overlay: { kind: 'bars', names: ['like', 'unlike', 'odd', 'even'], y: [r.like, r.unlike, r.odd, r.even], expect: [Math.abs(r.odd), -Math.abs(r.odd), Math.abs(r.odd), 0], ylabel: 'B\'s push a tick, away from A (net of B alone)' } }
  },
}
/**
 * Heading kept (conservation.heading; research A8, §10.47): Σ over every lit way of its heading (the way's offset, whole numbers),
 * read before and after every rule's pass, in a box with its ends joined (no ray leaves) and no body. Each rule's change is summed
 * over the run: a rule that keeps heading changes it by exactly 0 at every pass. Under XOR+XOR the start carries charge (+ and − on
 * alternate columns), so /c's steering by charge is in it. Calibrated: open ends lose heading as rays leave.
 */
/**
 * /c's change split by what each ray was handed onto (Kernel.ts `went`, a measurement's hook): for each ray lit before the pass, its
 * old way, the way it was handed onto (intended: straight on, behind it where it bounced, or steered), and what the landing then made
 * of all of them (final). Δ = Σ(intended − old) + Σ(final − intended): the first by kind - straight (0 for heading and L, a check),
 * bounce (0 over each pair, a check; a bounce whose partner left at an open end is an end term), steered - the second is the landing alone; rays handed onto nothing left at an open end.
 */
function moveParts(w: World, before: Uint8Array, add: (r: number, into: number[], k: number) => void) {
  const s = w.space, W = s.W, O = s.offset, PW = s.P * W, part = () => [0, 0, 0], out = { straight: part(), bounce: part(), steer: part(), land: part(), left: part(), bounces: 0 }
  for (let r = 0; r < PW; r++) {
    if (w.of.active[r]) add(r, out.land, 1)
    if (!before[r]) continue; const g = w.of.went[r]; if (!g) { add(r, out.left, -1); continue }
    const to = g - 1, d = r % W, e = to % W; add(to, out.land, -1)
    const kind = e === d ? out.straight : O[d * 3] === -O[e * 3] && O[d * 3 + 1] === -O[e * 3 + 1] && O[d * 3 + 2] === -O[e * 3 + 2] ? out.bounce : out.steer
    // a bounce whose partner across the edge was handed off the box (an open end) has nothing to cancel it: an end term
    const p = s.across[r], end = kind === out.bounce && p >= 0 && before[p] && !w.of.went[p]
    if (kind === out.bounce) out.bounces++; add(to, end ? out.left : kind, 1); add(r, end ? out.left : kind, -1)
  }
  return out
}
function ledger(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), w = made({ ...setup, follow: true }, 'rays', false, { card: false }) as World, s = w.space, W = s.W, P = s.P, rules = setup.theory.rules, rows: Row[] = [], before = new Uint8Array(P * W)
  const sum = () => { const h = [0, 0, 0]; let n = 0; for (let r = 0; r < P * W; r++) if (w.of.active[r]) { const d = r % W; n++; for (let i = 0; i < 3; i++) h[i] += s.offset[d * 3 + i] } return { h, n } }
  const u = (r: number, into: number[], k: number) => { const d = r % W; for (let i = 0; i < 3; i++) into[i] += k * s.offset[d * 3 + i] }
  let was = sum()
  for (let t = 0; t < ask.ticks; t++) for (let p = 0; p < rules.length; p++) {
    const id = rules[w.pass].id; before.set(w.of.active.subarray(0, P * W)); w.of.went.fill(0); w.step(); const now = sum(), c = id === '/c' ? moveParts(w, before, u) : undefined
    rows.push({ tick: w.tick, pass: p, dx: now.h[0] - was.h[0], dy: now.h[1] - was.h[1], dz: now.h[2] - was.h[2], ...(c ? partsRow(c) : {}), dn: now.n - was.n, rays: now.n, ...{ [`rule ${id}`]: 1 } }); was = now
  }
  const m = ran(rows, t0, 'rays'); (m as Measured & { ids?: string[] }).ids = rules.map(r => r.id); return m
}
const PARTS = ['straight', 'bounce', 'steer', 'land', 'left'] as const
const partsRow = (c: ReturnType<typeof moveParts>) => Object.fromEntries([...PARTS.map(k => [k, Math.hypot(...c[k])]), ['bounces', c.bounces]])
const partsOf = (rs: Row[]) => Object.fromEntries(PARTS.map(k => [k, Math.max(0, ...rs.map(r => r[k] ?? 0))])) as Record<(typeof PARTS)[number], number>
/** /c's parts said: what each changes at most in one pass, the two checks first. */
const partsSaid = (b: { most: number } & Record<string, number>, what: string, bounces: number) => `/c split ray by ray: straight on ${b.straight ? `${b.straight.toFixed(1)} (should be 0)` : '0'}, bounces ${b.bounce ? `${b.bounce.toFixed(1)} (should be 0)` : `0 over ${bounces} bounces`}, steered up to ${b.steer.toFixed(1)}, the landing up to ${b.land.toFixed(1)}${b.left ? `, left at the ends up to ${b.left.toFixed(1)}` : ''} a pass of ${what}`
const headingOf = (m: Measured) => { const ids = (m as Measured & { ids?: string[] }).ids ?? [], by = ids.map((id, p) => { const rs = m.rows.filter(r => r.pass === p)
  return { id, most: Math.max(0, ...rs.map(r => Math.hypot(r.dx, r.dy, r.dz))), ...partsOf(rs), net: [rs.reduce((u, r) => u + r.dx, 0), rs.reduce((u, r) => u + r.dy, 0), rs.reduce((u, r) => u + r.dz, 0)], rays: rs.reduce((u, r) => u + Math.abs(r.dn), 0) / Math.max(1, rs.length) } })
  return { by, total: Math.max(0, ...by.map(b => b.most)), rays: m.rows.at(-1)?.rays ?? 0 } }
const headingTest: Test = {
  version: 3, minutes: 20, exact: true, world: { space: cube(12), start: { lit: '.2', charge: NEUTRAL } }, ask: { ticks: 40 }, needs: [], measure: ledger,
  calibrate: [{ name: 'open ends lose it', world: { space: cube(12, 'open'), ask: { ticks: 10 } }, expect: m => { const h = headingOf(m), c = h.by.find(b => b.id === '/c'); return { ok: !!c && c.most > 0, says: c && c.most > 0 ? `the kit reads the loss: with open ends /c changes Σ heading by up to ${c.most.toFixed(1)} a pass as rays leave` : 'open ends and yet no pass changed Σ heading: the kit cannot see a loss', value: c?.most ?? NaN } } }],
  judge(m, _t, theory) {
    // under XOR+XOR /c's change on the charged rays is steering's (a Lorentz-like turn: the charges' mechanical heading alone, the field's
    // momentum not counted - no such momentum, a polarity current × B, is defined in the rules or the engine) and is not judged here
    const h = headingOf(m), off = h.by.filter(b => b.most > 0)
    const c = h.by.find(b => b.id === '/c') as (typeof h.by)[0] & Record<string, number> | undefined, bounces = m.rows.reduce((u, r) => u + (r.bounces ?? 0), 0)
    const kit = !c || (c.straight === 0 && c.bounce === 0), steer = c && c.steer > 0 ? c : undefined, onlyC = off.every(b => b.id === '/c')
    const each = h.by.map(b => `${b.id} ${b.most > 0 ? `changes it by up to ${b.most.toFixed(1)} a pass (net ${b.net.map(x => x.toFixed(0)).join(', ')} over the run)` : 'keeps it exactly'}`).join('; ')
    return { state: !kit ? 'unchecked' : !off.length ? 'holds' : onlyC ? 'partial' : 'fails', value: h.total,
      says: `${theory}, the ends joined, no body, ${m.rows.length / Math.max(1, h.by.length)} ticks (${h.rays} rays lit at the end; ${carries(theory, 'charge') ? 'charge + and − on alternate columns' : 'no charge'}): Σ heading over every lit way, before and after each pass: ${each}${off.length ? `. Heading is not kept by ${off.map(b => b.id).join(', ')}` : '. Every rule keeps Σ heading, exactly'}${off.some(b => b.id === '/c') && theory !== 'G' ? ': where turned-back rays and others come onto one way, the landing settles them, and it loses heading under every landing reading (darkc, the theory\'s; merge; bounce: up to 39, 40 and 52 a pass on XOR, measured 2026-12-28) - the lowering\'s landing, not a rule\'s words' : ''}${c ? `. ${partsSaid(c, 'heading', bounces)}${!kit ? ': a check is off, so the kit is wrong here' : ''}${steer ? `. Steering by charge rotates the charged rays\' heading (zero-mean over a set, §10.44): ${theory} does not keep momentum by steering - no rule or store holds a field\'s momentum` : ''}${c.land ? '. The landing\'s loss is a lowering reading, not the rules\' words (the alike-pass fix: two identical alike rays bouncing are the same state as passing)' : ''}${onlyC && off.length ? '; partial: only /c changes it' : ''}` : ''}; what a body sends (/S.1) is not in this world`,
      overlay: { kind: 'bars', names: h.by.map(b => b.id), y: h.by.map(b => b.most), expect: h.by.map(() => 0), ylabel: 'most Σ heading changes in one pass' } }
  },
}
/**
 * The zeroth law, as the vacuum has it (thermo.zeroth; catalogue): two halves of a box with its ends joined, started apart - lit .05
 * on x < 0 and .5 on x ≥ 0 - left to the rules. Tick by tick, how much of each half is lit. They must come to one value, the same
 * as the vacuum settles at from an even start (matter.vacuum), within the seeds' spread. Calibrated: with no rules the halves stay
 * apart (the kit sees two values where there are two).
 */
const HALF_SEEDS = 3
function halves(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = []
  for (let k = 0; k < (ask.seeds ?? HALF_SEEDS); k++) {
    const w = made({ ...setup, seed: (setup.seed + k * 7919) | 0 }, 'rays', false, { card: false }) as World, s = w.space, W = s.W
    const read = () => { let a = 0, an = 0, b = 0, bn = 0; for (let n = 0; n < s.P; n++) { if (!w.of.there[n]) continue; let c = 0; for (let d = 0; d < W; d++) c += w.of.active[n * W + d]; if (s.at[n * 3] < 0) { a += c; an += W } else { b += c; bn += W } } return { lo: a / an, hi: b / bn } }
    for (let t = 0; t <= ask.ticks; t += ask.every ?? 4) { if (t) w.run(ask.every ?? 4); const h = read(); rows.push({ seed: k, tick: w.tick, lo: h.lo, hi: h.hi }) }
  }
  return ran(rows, t0, 'rays')
}
const halvesOf = (m: Measured, from: number) => { const seeds = [...new Set(m.rows.map(r => r.seed))], late = (k: number, q: 'lo' | 'hi') => { const xs = m.rows.filter(r => r.seed === k && r.tick >= from).map(r => r[q]); return xs.reduce((u, v) => u + v, 0) / Math.max(1, xs.length) }
  const lo = seeds.map(k => late(k, 'lo')), hi = seeds.map(k => late(k, 'hi')), d = lo.map((x, i) => hi[i] - x), mean = (xs: number[]) => xs.reduce((u, v) => u + v, 0) / xs.length, se = (xs: number[]) => Math.sqrt(xs.reduce((u, v) => u + (v - mean(xs)) ** 2, 0) / Math.max(1, xs.length - 1) / xs.length)
  return { lo: mean(lo), hi: mean(hi), d: mean(d), dse: se(d), all: mean([...lo, ...hi]), allse: se(lo.map((x, i) => (x + hi[i]) / 2)) } }
const zerothTest: Test = {
  version: 2, minutes: 15, world: { space: cube(12), start: { lit: '.05 + .45 * step(x + .5)' } }, ask: { ticks: 160, every: 4 }, needs: [], measure: halves,
  calibrate: [{ name: 'no rules, the halves stay apart', world: { rules: [], theory: 'G', ask: { ticks: 8, every: 4, seeds: 1 } }, expect: m => { const h = halvesOf(m, 0); return { ok: Math.abs(h.lo - .05) < .01 && Math.abs(h.hi - .5) < .02, says: `with no rules the halves read ${h.lo.toFixed(3)} and ${h.hi.toFixed(3)} (.05 and .5 wanted). Partial at best: one ρ for both halves is ρ∞ being unique, not the zeroth law, which needs a temperature two bodies in contact with the vacuum agree on, transitively; per §10.15 a body heats without bound, so none may exist (the critic\'s W31)`, value: h.hi - h.lo } } }],
  judge(m, _t, theory) {
    const h = halvesOf(m, 80), first = m.rows.filter(r => r.seed === 0), met = first.find(r => Math.abs(r.hi - r.lo) < .01)
    const one = Math.abs(h.d) <= Math.max(3 * h.dse, .002), vac = vacuumRho(theory), atVac = Number.isFinite(vac) ? Math.abs(h.all - vac) <= Math.max(3 * h.allse, .003) : null
    const settled: Check = { ...plateau(first.map(r => r.hi - r.lo), { scale: first.map(r => r.hi) }), name: 'plateau' }
    // two halves coming to one ρ is ρ∞ unique, not the zeroth law: that needs a temperature two bodies each in contact with the vacuum
    // agree on, transitively, and per §10.15 a body heats without bound (the critic's test-accuracy.md W31): partial at best
    return { state: one ? 'partial' : 'fails', value: h.d, checks: [settled],
      says: `two halves started at lit .05 and .5, the ends joined, ${HALF_SEEDS} seeds: they ${met ? `meet within .01 by tick ${met.tick}` : 'do not meet within .01'}, and over ticks 80-160 read ${h.lo.toFixed(4)} and ${h.hi.toFixed(4)} (apart by ${h.d.toExponential(2)} ± ${h.dse.toExponential(1)}: ${one ? 'one value' : 'two values'}, within 3 SE or .002, 1% of lit; G's seeds differ only in how the lit is shared, so its spread is small)${Number.isFinite(vac) ? `; together ${h.all.toFixed(4)} ± ${h.allse.toFixed(4)}, ${atVac ? 'the vacuum\'s own value' : 'not the vacuum\'s'} (the derived ${vac}, within 3 SE or .003)` : `; together ${h.all.toFixed(4)}`}. What comes to one value is how much is lit; that it is a temperature is not shown: the vacuum is driven, not thermal (§10.29)`,
      overlay: { kind: 'curve', x: first.map(r => r.tick), y: first.map(r => r.lo), ys: [{ name: 'x ≥ 0', y: first.map(r => r.hi) }], law: [], xlabel: 'tick', ylabel: 'lit, each half (x < 0 and x ≥ 0)' } }
  },
}
/**
 * Angular momentum kept (conservation.angular; the critic's test-accuracy.md W6, missing-tests.md B4): L = Σ r × u over every lit
 * way (r its point from the box's middle, u its heading), read before and after every pass, in an open box with no body, the ends'
 * terms counted exactly: under /c a ray keeps its r × u along its step (a step is along u), so what /c changes is the rays that leave
 * at an open end (taken off), and under creation the lone ray lit where its partner's way runs off the box (taken off). What is left
 * of each rule's change is what that rule does to L in the bulk: 0 where it keeps it. Under XOR+XOR the start carries charge.
 * Calibrated: the open ends' terms are real (left in, the kit reads them), and a box with its ends joined has seam terms the kit sees.
 */
function angular(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), w = made({ ...setup, follow: true }, 'rays', false, { card: false }) as World, s = w.space, W = s.W, PW = s.P * W, rules = setup.theory.rules, rows: Row[] = [], raw = !!(setup.readings as { endsLeftIn?: boolean }).endsLeftIn
  const Lr = (r: number, l: number[], k = 1) => { const n = Math.floor(r / W), d = r % W, x = s.at[n * 3], y = s.at[n * 3 + 1], z = s.at[n * 3 + 2], u0 = s.offset[d * 3], u1 = s.offset[d * 3 + 1], u2 = s.offset[d * 3 + 2]; l[0] += k * (y * u2 - z * u1); l[1] += k * (z * u0 - x * u2); l[2] += k * (x * u1 - y * u0) }
  const before = new Uint8Array(PW)
  for (let t = 0; t < ask.ticks; t++) for (let p = 0; p < rules.length; p++) {
    const id = rules[w.pass].id, across = Int32Array.from(s.across); before.set(w.of.active.subarray(0, PW)); w.of.went.fill(0)
    w.step(); const d = [0, 0, 0]; let ends = 0, lit = 0, c: ReturnType<typeof moveParts> | undefined
    // /c: a ray keeps r × u straight on; what is left is bounce, steering and the landing, and the rays that left at an end (taken off)
    if (id === '/c') { c = moveParts(w, before, Lr); for (const k of ['straight', 'bounce', 'steer', 'land', ...(raw ? ['left'] as const : [])] as const) for (let i = 0; i < 3; i++) d[i] += c[k][i]; for (let r = 0; r < PW; r++) if (before[r]) { lit++; if (!w.of.went[r]) ends++ } }
    else for (let r = 0; r < PW; r++) { const a = before[r], b = w.of.active[r]; if (a === b) continue; Lr(r, d, b - a)
      if (!raw && b > a && /^\/(2|M\.2)$/.test(id)) { const back = across[s.opposite[r]]; if (back >= 0 && across[Math.floor(back / W) * W + (s.opposite[r] % W)] < 0) { ends++; Lr(r, d, -1) } } }
    rows.push({ tick: w.tick, pass: p, lx: d[0], ly: d[1], lz: d[2], ...(c ? partsRow(c) : {}), ends, lit })
  }
  const m = ran(rows, t0, 'rays'); (m as Measured & { ids?: string[] }).ids = rules.map(r => r.id); return m
}
const angularOf = (m: Measured) => { const ids = (m as Measured & { ids?: string[] }).ids ?? []
  return ids.map((id, p) => { const rs = m.rows.filter(r => r.pass === p); return { id, most: Math.max(0, ...rs.map(r => Math.hypot(r.lx, r.ly, r.lz))), ...partsOf(rs), net: [rs.reduce((u, r) => u + r.lx, 0), rs.reduce((u, r) => u + r.ly, 0), rs.reduce((u, r) => u + r.lz, 0)], ends: rs.reduce((u, r) => u + r.ends, 0) } }) }
const angularTest: Test = {
  version: 4, minutes: 30, exact: true, world: { space: cube(16, 'open'), start: { lit: '.2', charge: NEUTRAL } }, ask: { ticks: 20 }, needs: [], measure: angular,
  also: { 'a box of 24, 40 ticks': { space: cube(24, 'open'), ask: { ticks: 40 } } },
  calibrate: [{ name: 'the open ends\' terms, left in', world: { readings: { endsLeftIn: true } as unknown as Partial<Readings>, ask: { ticks: 4 } }, expect: m => { const a = angularOf(m), off = a.filter(x => x.most > 0)
    return { ok: off.length > 0, says: off.length ? `with the ends' terms left in the kit reads L change under ${off.map(x => `${x.id} (up to ${x.most.toFixed(0)} a pass)`).join(', ')}` : 'the ends\' terms left in and yet no change read: the kit cannot see one', value: Math.max(0, ...a.map(x => x.most)) } } }],
  judge(m0, _t, theory, more) {
    // judged on both boxes: past the start's transients, and with the ends farther off
    const big = more['a box of 24, 40 ticks'], m = m0, a = angularOf(m).map((x, i) => { const y = big ? angularOf(big)[i] : undefined; return y ? { ...x, most: Math.max(x.most, y.most), ...Object.fromEntries(PARTS.map(k => [k, Math.max((x as unknown as Record<string, number>)[k] ?? 0, (y as unknown as Record<string, number>)[k] ?? 0)])) } : x }), off = a.filter(x => x.most > 0), c = a.find(x => x.id === '/c') as (typeof a)[0] & Record<string, number> | undefined, bounces = m.rows.reduce((u, r) => u + (r.bounces ?? 0), 0), kit = !c || (c.straight === 0 && c.bounce === 0), steer = c && c.steer > 0 ? c : undefined, onlyC = off.every(x => x.id === '/c'), endShare = (() => { const rs = m.rows.filter(r => r.lit), lit = rs.reduce((u, r) => u + r.lit, 0); return lit ? rs.reduce((u, r) => u + r.ends, 0) / lit : NaN })(), each = a.map(x => `${x.id} ${x.most > 0 ? `changes it by up to ${x.most.toFixed(1)} a pass (net ${x.net.map(v => v.toFixed(0)).join(', ')})` : 'keeps it exactly'}${x.ends ? ` (${x.ends} end terms counted)` : ''}`).join('; ')
    return { state: !kit ? 'unchecked' : !off.length ? 'holds' : onlyC ? 'partial' : 'fails', value: Math.max(0, ...a.map(x => x.most)),
      says: `${theory}, an open box of 16, no body, ${m.rows.length / Math.max(1, a.length)} ticks: L = Σ r × u over every lit way, each pass's change with the open ends' terms counted exactly (rays leaving under /c, lone rays lit at the ends by creation): ${each}${off.length ? `. L is not kept by ${off.map(x => x.id).join(', ')}${off.some(x => x.id === '/c') ? `: the landing that settles two rays onto one way, as for heading (conservation.heading)` : ''}${c ? `. ${partsSaid(c, 'L', bounces)}${!kit ? ': a check is off, so the kit is wrong here' : ''}${steer ? `. Steering by charge rotates the charged rays (zero-mean over a set, §10.44): ${theory} does not keep L by steering - no rule or store holds a field\'s momentum` : ''}${c.land ? '. The landing\'s loss is a lowering reading, not the rules\' words' : ''}${onlyC && off.length ? '; partial: only /c changes it' : ''}` : ''}` : '. Every rule keeps L exactly in the bulk: the vortex ring\'s loss (§39) is a loss of coherence, not of L'}${Number.isFinite(endShare) ? `; rays leaving at the ends: ${pct(endShare)} of those /c moved` : ''}${big ? `; judged on this and a box of 24 for 40 ticks (most there: ${angularOf(big).map(x => `${x.id} ${x.most.toFixed(1)}`).join(', ')})` : ''}; folds and space growing change no ray's place here`,
      overlay: { kind: 'bars', names: a.map(x => x.id), y: a.map(x => x.most), expect: a.map(() => 0), ylabel: 'most L changes in one pass, ends counted' } }
  },
}
/**
 * Charge kept locally (conservation.charge-continuity; the critic's missing-tests.md A2): ∂q/∂t + ∇·j = 0 at every point, pass by
 * pass, on XOR+XOR's rays in a box with its ends joined. q is the charge on a point's lit ways; j is what rays carry across edges:
 * under /c each lit ray came from the point behind it along its way, and under /M.1 a pair taken across an edge carries one's charge
 * to the other. The residual is what is left at a point, per rule: 0 where the rule keeps charge there. Two worlds: no body, and one
 * held dim body (b .02) sending charge +: where the residual sits says where charge is made; and a start of charges + and 0, whose
 * unequal pairs bounce. Under /c j follows each ray to the way it was handed onto (Kernel.ts `went`), so the landing's part is in the point.
 * Calibrated: with the body, what /S.1 leaves at the body's point is the whole rise of Σ q.
 */
function continuity(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), w = made({ ...setup, follow: true }, 'rays', false, { card: false }) as World, s = w.space, W = s.W, P = s.P, PW = P * W, rules = setup.theory.rules, rows: Row[] = []
  if (!w.of.charge) return ran([], t0, 'rays')
  const src = setup.sources.flatMap(x => x.points.at ?? []).map(k => s.index(k))
  const qOf = () => { const q = new Float64Array(P); for (let r = 0; r < PW; r++) if (w.of.active[r]) q[Math.floor(r / W)] += w.of.charge[r]; return q }
  for (let t = 0; t < ask.ticks; t++) for (let p = 0; p < rules.length; p++) {
    const id = rules[w.pass].id, q0 = qOf(), act0 = Uint8Array.from(w.of.active.subarray(0, PW)), ch0 = Int8Array.from(w.of.charge.subarray(0, PW)), across = Int32Array.from(s.across)
    w.of.went.fill(0); w.step(); const q1 = qOf(), div = new Float64Array(P)
    // /c: each ray's charge carried from its point to the point of the way it was handed onto (Kernel.ts `went`); what the landing
    // then does stays within that point, so a residual left is the landing making or losing charge there
    if (id === '/c') for (let r = 0; r < PW; r++) { if (!act0[r] || !ch0[r]) continue; const g = w.of.went[r]; if (!g) continue; div[Math.floor(r / W)] += ch0[r]; div[Math.floor((g - 1) / W)] -= ch0[r] }
    if (id === '/M.1') for (let r = 0; r < PW; r++) { if (!act0[r] || w.of.active[r] || !ch0[r]) continue; const a = across[r]; if (a < 0 || !act0[a] || w.of.active[a] || ch0[a] !== -ch0[r]) continue; div[Math.floor(r / W)] += ch0[r] / 2; div[Math.floor(a / W)] -= ch0[r] / 2 }
    let most = 0, sum = 0, n = 0, atBody = 0, total = 0
    for (let k = 0; k < P; k++) { const e = q1[k] - q0[k] + div[k]; total += q1[k] - q0[k]; if (Math.abs(e) < 1e-9) continue; n++; sum += e; most = Math.max(most, Math.abs(e)); if (src.includes(k)) atBody += e }
    rows.push({ tick: w.tick, pass: p, most, sum, n, atBody, total })
  }
  const m = ran(rows, t0, 'rays'); (m as Measured & { ids?: string[] }).ids = rules.map(r => r.id); return m
}
const continuityOf = (m: Measured) => { const ids = (m as Measured & { ids?: string[] }).ids ?? []
  return ids.map((id, p) => { const rs = m.rows.filter(r => r.pass === p); return { id, most: Math.max(0, ...rs.map(r => r.most)), sum: rs.reduce((u, r) => u + r.sum, 0), n: rs.reduce((u, r) => u + r.n, 0), atBody: rs.reduce((u, r) => u + r.atBody, 0), total: rs.reduce((u, r) => u + r.total, 0) } }) }
const continuityTest: Test = {
  version: 3, minutes: 20, exact: true, world: { space: cube(10), start: { lit: '.2', charge: NEUTRAL } }, ask: { ticks: 30 }, needs: [], measure: continuity,
  also: { 'a body sending charge': { sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.02', charge: '1' }] }, 'charges + and 0': { start: { lit: '.2', charge: 'step(mod(x, 2) - .5)' } } },
  calibrate: [{ name: 'the body\'s sends, at its point', world: { sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.02', charge: '1' }], ask: { ticks: 10 } }, expect: m => { const c = continuityOf(m), s1 = c.find(x => x.id === '/S.1'), all = c.reduce((u, x) => u + x.total, 0)
    return { ok: !!s1 && s1.atBody > 0 && Math.abs(s1.atBody - all) < 1e-9, says: s1 ? `the kit finds what the body makes where it is: /S.1 leaves ${s1.atBody} at the body's point, the whole rise of Σ q (${all})` : 'no /S.1 read', value: s1?.atBody ?? NaN } } }],
  judge(m, _t, theory, more) {
    if (!m.rows.length) return { state: 'not measurable', says: `${theory}'s rays carry no charge` }
    const line = (c: ReturnType<typeof continuityOf>) => c.map(x => `${x.id} ${x.most ? `${x.n} residuals, up to ${x.most} at a point, ${x.sum} over the box${x.atBody ? ` (${x.atBody} at the body)` : ''}` : 'none'}`).join('; ')
    const a = continuityOf(m), b = more['a body sending charge'] ? continuityOf(more['a body sending charge']) : undefined
    const mixed = more['charges + and 0'] ? continuityOf(more['charges + and 0']) : undefined
    // /1's gate (the user, 2026-12-28): a charged ray takes a neutral one of the other polarity, so /1 leaves charge where it does that:
    // judged bounded, its sum over box and run within 3√ of its residuals' count (as much + taken as −), every other rule exactly none
    const gateOk = (c: ReturnType<typeof continuityOf>) => c.every(x => x.most === 0 || (x.id === '/1' && Math.abs(x.sum) <= 3 * Math.sqrt(Math.max(1, x.n))))
    const exact = [a, ...(mixed ? [mixed] : [])].every(c => c.every(x => x.most === 0)), none = exact || [a, ...(mixed ? [mixed] : [])].every(gateOk)
    // the body's arm (the critic's W43): it makes charge at its point (/S.1) and /1 takes it, one-signed; any other rule making it fails,
    // and what /S.1 made must be taken by /1 within 3√ of the made count (else made locally and not yet taken over the run: partial)
    const sent = b?.find(x => x.id === '/S.1'), took = b?.find(x => x.id === '/1'), made = b ? b.filter(x => x.sum !== 0 && x.id !== '/1' && x.id !== '/S.1') : []
    const left = (sent?.sum ?? 0) + (took?.sum ?? 0), balanced = !sent || Math.abs(left) <= 3 * Math.sqrt(Math.max(1, Math.abs(sent.sum))), opposite = !sent || !took || took.sum === 0 || Math.sign(took.sum) === -Math.sign(sent.sum)
    const state = !none || made.length || !opposite ? 'fails' : balanced ? 'holds' : 'partial'
    return { state, value: b ? b.reduce((u, x) => u + x.sum, 0) : 0,
      says: `${theory}, ends joined, ${a.length ? m.rows.length / a.length : 0} ticks, ∂q/∂t + ∇·j at every point, pass by pass. No body: ${line(a)}${none ? ' - charge kept at every point by every rule, /c with j followed ray by ray to the way each was handed onto (its landing keeps charge within the point)' : ''}${mixed ? `. Charges + and 0 (pairs of unequal charge bounce): ${line(mixed)}` : ''}.${b ? ` With one held dim body sending charge + (b .02): ${line(b)}${made.length ? ` - charge is made by ${made.map(x => x.id).join(', ')}${made.some(x => x.id === '/S.1') ? `, all of it at the body's point: the body is a source of charge with nothing debited (what a body's charge is, is the user's open decision)` : ''}` : ''}` : ''}${sent ? `. With the body: /S.1 made ${sent.sum} at its point, /1 took ${took?.sum ?? 0}, ${left} left in the box (${balanced ? 'taken within 3√ of the made count' : 'made locally and not yet taken over the run'}; the user: a body makes its sign locally, annihilated elsewhere)` : ''}`,
      overlay: { kind: 'bars', names: [...a.map(x => x.id), ...(b ? b.map(x => `${x.id}, body`) : [])], y: [...a.map(x => x.sum), ...(b ? b.map(x => x.sum) : [])], expect: [...a.map(() => 0), ...(b ? b.map(() => 0) : [])], ylabel: 'charge made, summed over the box and the run' } }
  },
}
/**
 * CHSH across joins (quantum.tsirelson; the critic's missing-tests.md A1, from hyd §36.2's two-mouth harness, without a nucleus):
 * two mouths far apart on the lattice (x = ∓4 in a closed box of 16, 8 steps apart) whose points are joined by hand, each to its
 * twin across, so news crosses in one tick. After the vacuum settles (20 ticks) each mouth's setting is put in by lighting its
 * points' ways that lean one way (A: +z or +y, B: +(y + z) or +(z − y)), and each mouth's outcome, K ticks on, is whether its lit ways
 * are above their median over every run at that K. The same seeds in every setting pair. Read: E(a, b), S, and the four
 * marginal shifts (A's on b, B's on a) against their noise. Quantum allows 2 < |S| ≤ 2√2; no signalling allows up to 4 (a PR box,
 * which a join handing both mouths an XOR would be); a graph-local automaton read before news crosses is a local model, ≤ 2.
 */
const MOUTH = [-4, 0, 0], ACROSS = 8, BELL_K = [1, 2, 3, 6, 9, 12], BELL_SETTLE = 40 // past the fold sector's transient (~20 ticks, NEWS_SETTLE)
const SETTINGS = { a: ['step(z - .1)', 'step(y - .1)'], b: ['step(y + z - .1)', 'step(z - y - .1)'] }
const mouthPoints = () => { const out: string[] = []; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if ((x + y + z) % 2 === 0 && x * x + y * y + z * z <= 2) out.push(`${MOUTH[0] + x},${y},${z}`); return out }
const twinOf = (k: string) => { const [x, y, z] = k.split(',').map(Number); return `${x + ACROSS},${y},${z}` }
function bell(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), A = mouthPoints(), B = A.map(twinOf), seeds = ask.seeds ?? 24, joined = !(setup.readings as { unjoined?: boolean }).unjoined, probe = (setup.readings as { probeCharge?: number }).probeCharge
  const joins: Event[] = joined ? A.map((k, i) => ({ tick: 0, edit: { do: 'join', from: k, to: B[i] } as Edit })) : []
  // THE SETTLE SHARED. What a run is before its settings are put in (tick BELL_SETTLE) is the same for all four pairs of one seed: it
  // is run once and taken up again for each, the settings lit as the run would have lit them at that tick (World.ts act). The
  // same rows as four runs from the start, to the bit; in the order they were read before.
  const rows: Row[] = [], got = new Map<string, Row[]>()
  for (let k = 0; k < seeds; k++) {
    const w = made({ ...setup, events: joins, seed: (setup.seed + k * 7919) | 0 }, 'rays', false, { card: false }) as World, s = w.space, W = s.W
    const ia = A.map(p => s.index(p)), ib = B.map(p => s.index(p)), lit = (ix: number[]) => { let n = 0; for (const p of ix) for (let d = 0; d < W; d++) n += w.of.active[p * W + d]; return n }
    w.run(BELL_SETTLE); const settled = w.save()
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
      if (a || b) w.load(settled); w.edit({ do: 'light', points: { at: A }, ways: SETTINGS.a[a], ...(probe ? { charge: probe } : {}) }); w.edit({ do: 'light', points: { at: B }, ways: SETTINGS.b[b], ...(probe ? { charge: probe } : {}) }); let at = 0; const out: Row[] = []
      for (const K of BELL_K) { w.run(K - at); at = K; out.push({ tick: w.tick, K, a, b, seed: k, A: lit(ia), B: lit(ib) }) }
      got.set(`${a} ${b} ${k}`, out)
    }
  }
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let k = 0; k < seeds; k++) rows.push(...got.get(`${a} ${b} ${k}`)!)
  return ran(rows, t0, 'rays')
}
/** CHSH from ±1 outcomes by setting pair: E, |S| (the largest of the four sign choices), and each marginal's shift on the far setting over its noise. */
export function chsh(rows: { a: number, b: number, x: number, y: number }[]) {
  const E = [0, 1].map(a => [0, 1].map(b => { const r = rows.filter(q => q.a === a && q.b === b); return r.reduce((u, q) => u + q.x * q.y, 0) / Math.max(1, r.length) }))
  const S = Math.max(...[[1, 1, 1, -1], [1, 1, -1, 1], [1, -1, 1, 1], [-1, 1, 1, 1]].map(c => Math.abs(c[0] * E[0][0] + c[1] * E[0][1] + c[2] * E[1][0] + c[3] * E[1][1])))
  const mean = (z: number[]) => z.reduce((u, t) => u + t, 0) / Math.max(1, z.length)
  const shift = (side: 'x' | 'y', fixed: 'a' | 'b', far: 'a' | 'b', v: number) => { const of = (f: number) => rows.filter(q => q[fixed] === v && q[far] === f).map(q => q[side]), p = of(0), q = of(1)
    const se = Math.sqrt(Math.max(1e-9, 1 - mean(p) ** 2) / Math.max(1, p.length) + Math.max(1e-9, 1 - mean(q) ** 2) / Math.max(1, q.length)); return Math.abs(mean(p) - mean(q)) / se }
  // A's marginal at a = 0 and 1 on Bob's setting b; Bob's at b = 0 and 1 on Alice's a
  const shifts = [shift('x', 'a', 'b', 0), shift('x', 'a', 'b', 1), shift('y', 'b', 'a', 0), shift('y', 'b', 'a', 1)]
  return { E, S, shifts, signals: Math.max(...shifts) }
}
const bellOf = (m: Measured) => BELL_K.map(K => { const rs = m.rows.filter(r => r.K === K), med = (k: 'A' | 'B') => { const v = rs.map(r => r[k]).sort((p, q) => p - q); return v[Math.floor(v.length / 2)] }, ma = med('A'), mb = med('B')
  // a tie at the median goes by the run's place in the list, alternately, so neither outcome is favoured
  const sg = (v: number, md: number, i: number) => v > md ? 1 : v < md ? -1 : (i % 2 ? 1 : -1)
  return { K, ...chsh(rs.map((r, i) => ({ a: r.a, b: r.b, x: sg(r.A, ma, i), y: sg(r.B, mb, i + 1) }))) } })
/** Common random numbers: every setting pair runs the same seeds, so a mouth's raw count differs between the far setting's two values
 *  only where news of it has arrived. Per K: of the seeds × own settings, how many have Alice's count moved by Bob's setting, and Bob's
 *  by Alice's (causal influence, with no noise floor; the critic, W26). */
const pairedOf = (m: Measured) => BELL_K.map(K => { const rs = m.rows.filter(r => r.K === K), at = (a: number, b: number, k: number) => rs.find(r => r.a === a && r.b === b && r.seed === k)
  const seeds = [...new Set(rs.map(r => r.seed))]; let A = 0, B = 0, n = 0; const dA: number[] = [], dB: number[] = []
  for (const k of seeds) for (const v of [0, 1]) { const p = at(v, 0, k), q = at(v, 1, k), u = at(0, v, k), w = at(1, v, k); if (!p || !q || !u || !w) continue; n++; if (p.A !== q.A) A++; if (u.B !== w.B) B++; dA.push(q.A - p.A); dB.push(w.B - u.B) }
  // the full-power signalling test (the critic's W34): the paired mean of the raw count's change with the far setting, over its paired SE
  const z = (d: number[]) => { const m = d.reduce((u, x) => u + x, 0) / Math.max(1, d.length), se = Math.sqrt(d.reduce((u, x) => u + (x - m) ** 2, 0) / Math.max(1, d.length - 1) / Math.max(1, d.length)); return { m, z: se > 0 ? m / se : 0 } }
  return { K, A, B, n, zA: z(dA), zB: z(dB) } })
const fake = (f: (a: number, b: number, l: number) => [number, number]) => { const rows = []; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let k = 0; k < FAKE_N; k++) { const [x, y] = f(a, b, k % 2); rows.push({ a, b, x, y }) } return chsh(rows) }
let FAKE_N = 400
const BELL_SEEDS = 96
const none = () => ({ rows: [] }) as unknown as Measured
// the user, 2026-12-28 ("keep both"): a join read as a line carried on (line) and as one more way in /t and creation (coupled), each
// its own arm beside the world as the engine has it by default; a law across joins holds only if no arm fails
const JOIN_ARMS = { 'join line': { readings: { join: 'line' } as unknown as Partial<Readings> }, 'join coupled': { readings: { join: 'coupled' } as unknown as Partial<Readings> } }
const RANK: Record<string, number> = { fails: 0, unknown: 1, 'not measurable': 1, unchecked: 1, partial: 2, holds: 3 }
/** One verdict over the join arms: any arm failing fails; else the best arm's (both readings kept, neither the default yet). */
type V1 = ReturnType<Test["judge"]>
const overArms = (main: V1, arms: [string, V1][]): V1 => { const all = [main, ...arms.map(a => a[1])], worst = all.reduce((u, v) => RANK[v.state] < RANK[u.state] ? v : u), best = all.reduce((u, v) => RANK[v.state] > RANK[u.state] ? v : u)
  return { ...main, state: worst.state === 'fails' ? 'fails' : best.state, says: `${main.says}${arms.map(([n, v]) => `. With the ${n.replace('join ', '')} reading of a join: ${v.state}, ${v.says.split(': ').slice(1).join(': ').slice(0, 600)}`).join('')}` } }
const tsirelsonTest: Test = {
  version: 4, minutes: 360, world: { space: cube(16), start: { lit: '.197869' } }, charged: { start: { charge: 'sign(mod(x, 2) - .5)' }, readings: { probeCharge: -1 } as unknown as Partial<Readings> }, ask: { ticks: BELL_SETTLE + 12, seeds: BELL_SEEDS }, needs: [], measure: bell,
  calibrate: [
    { name: 'a PR box reads 4', analytic: none, expect: () => { const c = fake((a, b, l) => [l ? 1 : -1, (l ^ (a & b)) ? 1 : -1]); return { ok: Math.abs(c.S - 4) < 1e-9 && c.signals < 3, says: `outcomes x = λ, y = λ ⊕ ab read |S| ${c.S.toFixed(2)}, signalling ${c.signals.toFixed(1)}σ`, value: c.S } } },
    { name: 'a shared coin reads 2', analytic: none, expect: () => { const c = fake((_a, _b, l) => [l ? 1 : -1, l ? 1 : -1]); return { ok: Math.abs(c.S - 2) < 1e-9 && c.signals < 3, says: `outcomes x = y = λ read |S| ${c.S.toFixed(2)}`, value: c.S } } },
    { name: 'a far setting read here signals', analytic: none, expect: () => { const c = fake((a, b, l) => [(l & b) ? 1 : -1, (l & a) ? 1 : -1]); return { ok: c.shifts.every(x => x > 3), says: `outcomes x = λ ∧ b, y = λ ∧ a shift every marginal on the far setting (${c.shifts.map(x => x.toFixed(1)).join(', ')}σ)`, value: Math.min(...c.shifts) } } },
    { name: 'a 30% flip at this many seeds signals', analytic: none, expect: () => { FAKE_N = BELL_SEEDS; let k = 0; const c = fake((_a, b, l) => { k++; const flip = b === 1 && (k * 2654435761 >>> 0) % 10 < 3; return [(l ? 1 : -1) * (flip && l ? -1 : 1), l ? 1 : -1] }); FAKE_N = 400
      return { ok: c.shifts[0] > 3 || c.shifts[1] > 3, says: `at ${BELL_SEEDS} seeds a pair, Alice's outcome flipped on 30% of + outcomes when Bob sets 1 shifts her marginal by ${Math.max(c.shifts[0], c.shifts[1]).toFixed(1)}σ: smaller signals are under the floor`, value: Math.max(c.shifts[0], c.shifts[1]) } } },
  ],
  also: { 'not joined': { readings: { unjoined: true } as unknown as Partial<Readings> }, ...JOIN_ARMS },
  judge(m, t, theory, more) { return overArms(tsirelsonOne(m, more['not joined'], theory), Object.keys(JOIN_ARMS).filter(k => more[k]).map(k => [k, tsirelsonOne(more[k], more['not joined'], theory)])) },
}
function tsirelsonOne(m: Measured, unjoined: Measured | undefined, theory: string): V1 {
  const more: Record<string, Measured> = unjoined ? { 'not joined': unjoined } : {}
  {
    const by = bellOf(m), un = more['not joined'] ? bellOf(more['not joined']) : undefined, top = by.reduce((u, x) => x.S > u.S ? x : u, by[0]), sig = by.filter(x => x.signals > 3), n = m.rows.length / BELL_K.length / 4
    const pj = pairedOf(m), pu = more['not joined'] ? pairedOf(more['not joined']) : undefined
    // what the joins carry: a mouth moved by the far setting at a K where, unjoined, nothing has arrived yet
    const carried = pj.filter((x, i) => (x.A || x.B) && pu && !pu[i].A && !pu[i].B)
    // the critic's W41: a join that carries nothing (no mouth moved by the far setting before, unjoined, news could arrive) is inert,
    // and what is read across it is read across no connection: never more than partial (inert join) until the join's reading is settled
    const inert = pu !== undefined && carried.length === 0
    const state0 = sig.length || top.S > 2 * Math.SQRT2 + 2 / Math.sqrt(n) ? 'fails' : top.S > 2 + 2 / Math.sqrt(n) ? 'holds' : 'partial', state = inert && state0 === 'holds' ? 'partial' : state0
    const paired = `Seed by seed (the same draws in every setting pair, so a raw count moves with the far setting only once news of it arrives): joined, Alice's count moved by Bob's setting / Bob's by Alice's in ${pj.map(x => `${x.A}/${x.B} of ${x.n} at K ${x.K} (paired mean change ${x.zA.m.toFixed(2)}, ${x.zA.z.toFixed(1)}σ / ${x.zB.m.toFixed(2)}, ${x.zB.z.toFixed(1)}σ)`).join(', ')}${pu ? `; not joined ${pu.map(x => `${x.A}/${x.B} at K ${x.K}`).join(', ')}` : ''}${carried.length ? `: the joins carry the far setting from K ${carried[0].K}, before the lattice does - influence, which shows in the marginals only past the floor below` : ''}`
    const line = (x: (typeof by)[0]) => `K ${x.K}: E ${x.E.flat().map(e => (e >= 0 ? '+' : '') + e.toFixed(2)).join(' ')}, |S| ${x.S.toFixed(2)}; Alice's marginal on Bob's setting ${x.shifts[0].toFixed(1)}, ${x.shifts[1].toFixed(1)}σ, Bob's on Alice's ${x.shifts[2].toFixed(1)}, ${x.shifts[3].toFixed(1)}σ`
    return { state, value: top.S,
      says: `${theory}, two mouths of ${mouthPoints().length} points 8 steps apart on the lattice, each point joined to its twin, settings lit at tick ${BELL_SETTLE}, ${n} seeds a setting pair (|S| noise about ±${(2 / Math.sqrt(n)).toFixed(2)}): ${by.map(line).join('; ')}. ${paired}. ${sig.length ? `It signals: a marginal moves with the far setting past 3σ at K ${sig.map(x => x.K).join(', ')}, through the joins` : `No marginal moves with the far setting past 3σ, at a floor of about ${(3 * Math.sqrt(2 / n)).toFixed(2)} in a sign's mean (H6's signal, §10.39, is under it binarised at this size: not resolved, not excluded)`}; largest |S| ${top.S.toFixed(2)} at K ${top.K}${top.S > 2 + 2 / Math.sqrt(n) ? ', past 2' : ', within the local bound 2 (a graph-local automaton is a local model until news crosses, hyd §36.2)'}${un ? `. Not joined: largest |S| ${Math.max(...un.map(x => x.S)).toFixed(2)}, largest shift ${Math.max(...un.map(x => x.signals)).toFixed(1)}σ (the lattice alone: 8 steps, news crosses only from K ~5)` : ''}. Holds needs 2 < |S| ≤ 2√2 with nothing signalling; partial is |S| ≤ 2 with nothing signalling${inert ? '. The joins carried nothing a mouth could see before news arrived unjoined: an inert join (its way a line alone), so this is partial until the join\'s reading is settled' : ''}`,
      overlay: { kind: 'curve', x: by.map(x => x.K), y: by.map(x => x.S), ys: [{ name: 'most marginal shift, σ', y: by.map(x => x.signals) }], law: [{ name: '2√2 (quantum)', x: BELL_K, y: BELL_K.map(() => 2 * Math.SQRT2) }, { name: '2 (local)', x: BELL_K, y: BELL_K.map(() => 2) }], xlabel: 'ticks after the settings', ylabel: '|S|' } }
  }
}
/**
 * A free packet spreads (quantum.ballistic-spread; the critic's missing-tests.md A12, from §10.36): on the field (the ensemble mean,
 * exact; on the rays packet − twin decorrelates in ~10 ticks), a box 32 × 20 × 20 with its ends joined, settled 40 ticks; then the
 * +x ways' shares are raised by (1 + 3 e^{−r²/2σ₀²}) about the middle, against an unraised twin, and the excess's transverse width
 * σ⊥² (mean of y² and z² over the excess) read every tick for 30 ticks, for σ₀ 1 and 2.5. Fitted σ⊥² − σ⊥²(0) = a t + b t²:
 * Schrödinger's (and a lattice quantum walk's) packet spreads ballistically, b t² dominant late, at a rate falling as 1/σ₀²; plain
 * diffusion is linear, at a rate independent of σ₀. Calibrated on /c alone: rays fanning out from a point on the four +x-leaning
 * diagonal ways spread exactly ballistically (read 8 ticks, before they wrap), and rays on the +x ways alone do not spread at all.
 * What is followed is the excess heading along x (Σ share × u_x a point), which is kept; the excess of rays the vacuum takes back.
 */
const SPREAD_SETTLE = 40, SPREAD_T = 30, SIGMAS = [1, 2.5]
const fitAB = (t: number[], y: number[]) => { // least squares y = a t + b t², through the origin
  let s2 = 0, s3 = 0, s4 = 0, y1 = 0, y2 = 0; for (let i = 0; i < t.length; i++) { s2 += t[i] ** 2; s3 += t[i] ** 3; s4 += t[i] ** 4; y1 += y[i] * t[i]; y2 += y[i] * t[i] ** 2 }
  const det = s2 * s4 - s3 * s3; return { a: (y1 * s4 - y2 * s3) / det, b: (s2 * y2 - s3 * y1) / det } }
function spread(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = [], fan = (setup.readings as { fan?: 'diagonal' | 'axis' }).fan, sigmas = fan ? [0] : SIGMAS
  const twin = fan ? undefined : made(setup, 'field', false, { card: false }) as Field
  twin?.run(SPREAD_SETTLE)
  const tw: Float64Array[] = []
  for (const s0 of sigmas) {
    const f = made(setup, 'field', false, { card: false }) as Field, sp = f.world.space, W = sp.W, P = sp.P, O = sp.offset, o = sp.index('0,0,0'), names = f.species.map(x => x.name)
    const L = setup.space.size, near = (v: number, i: number) => setup.space.ends[i] === 'open' ? v : v - L[i] * Math.round(v / L[i])
    const ways = [...Array(W).keys()].filter(d => fan === 'diagonal' ? O[d * 3] > 0 && O[d * 3 + 1] ** 2 + O[d * 3 + 2] ** 2 === 1 : O[d * 3] > 0 && O[d * 3 + 1] === 0 && O[d * 3 + 2] === 0)
    // what is followed is the packet's heading along x, a point's Σ share × u_x (kept, §10.36), not its rays (the vacuum takes an excess of those back)
    const dens = (x: Field) => { const out = new Float64Array(P); for (const nm of names) { const a = x.of[nm]; for (let r = 0; r < P * W; r++) out[Math.floor(r / W)] += a[r] * O[(r % W) * 3] } return out }
    if (!fan) f.run(SPREAD_SETTLE)
    for (let n = 0; n < P; n++) { const dx = sp.at[n * 3] - sp.at[o * 3], dy = sp.at[n * 3 + 1] - sp.at[o * 3 + 1], dz = sp.at[n * 3 + 2] - sp.at[o * 3 + 2], r2 = dx * dx + dy * dy + dz * dz
      const g = fan ? (r2 === 0 ? 1 : 0) : 3 * Math.exp(-r2 / (2 * s0 * s0)); if (g < 1e-6) continue
      for (const d of ways) for (const nm of fan ? names.slice(0, 1) : names) { const a = f.of[nm], r = n * W + d; a[r] = fan ? .5 : a[r] * (1 + g) } }
    for (let t = 0; t <= (fan ? 8 : SPREAD_T); t++) {
      if (t > 0) { f.run(1); if (twin && s0 === sigmas[0]) twin.run(1) }
      if (twin && s0 === sigmas[0]) tw[t] = dens(twin)
      const a = dens(f), b = tw[t]; let m = 0, mx = 0, myz = 0
      for (let n = 0; n < P; n++) { const e = a[n] - (b ? b[n] : 0); if (!e) continue; const dx = sp.at[n * 3] - sp.at[o * 3], dy = near(sp.at[n * 3 + 1] - sp.at[o * 3 + 1], 1), dz = near(sp.at[n * 3 + 2] - sp.at[o * 3 + 2], 2); m += e; mx += e * dx; myz += e * (dy * dy + dz * dz) / 2 }
      rows.push({ tick: t, sigma0: s0, excess: m, x: mx / m, perp: myz / m })
    }
  }
  return ran(rows, t0, 'field')
}
const spreadOf = (m: Measured) => [...new Set(m.rows.map(r => r.sigma0))].map(s0 => { const rs = m.rows.filter(r => r.sigma0 === s0), t = rs.map(r => r.tick).slice(1), y = rs.slice(1).map(r => r.perp - rs[0].perp)
  const { a, b } = fitAB(t, y), late = t.at(-1)!, half = rs[Math.floor(rs.length / 2)]
  return { s0, a, b, ballistic: b * late * late / Math.max(1e-12, Math.abs(a * late) + Math.abs(b * late * late)), rateLate: (rs.at(-1)!.perp - half.perp) / (rs.at(-1)!.tick - half.tick), speed: (rs.at(-1)!.x - rs[0].x) / late, kept: rs.at(-1)!.excess / rs[0].excess } })
const spreadTest: Test = {
  version: 1, minutes: 20, world: { space: { geometry: 'EVEN24', size: [32, 20, 20], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.197869' } }, charged: { start: { charge: 'sign(mod(x, 2) - .5)' } }, ask: { ticks: SPREAD_SETTLE + SPREAD_T, level: 'field' }, needs: [], measure: spread,
  calibrate: [
    { name: 'rays fanning, straight on', world: { rules: ['/c'], start: {}, readings: { fan: 'diagonal' } as unknown as Partial<Readings> }, expect: m => { const [x] = spreadOf(m); return { ok: x.ballistic > .99, says: `/c alone, a point lit on the four +x-leaning diagonals: σ⊥² = ${x.a.toFixed(3)} t + ${x.b.toFixed(3)} t², ballistic share ${pct(x.ballistic)}`, value: x.ballistic } } },
    { name: 'rays on one axis, straight on', world: { rules: ['/c'], start: {}, readings: { fan: 'axis' } as unknown as Partial<Readings> }, expect: m => { const [x] = spreadOf(m); return { ok: Math.abs(x.a) + Math.abs(x.b) < 1e-9, says: `/c alone, a point lit on the +x ways: σ⊥² moves by ${(x.a * SPREAD_T + x.b * SPREAD_T ** 2).toExponential(1)} over ${SPREAD_T} ticks`, value: x.a } } },
  ],
  judge(m, _t, theory) {
    const by = spreadOf(m), [p, q] = by, ratio = p.rateLate / q.rateLate, qm = (q.s0 / p.s0) ** 2
    const ballistic = by.every(x => x.ballistic > .5), diffusive = by.every(x => x.ballistic < .2) && Math.abs(ratio - 1) < .3
    return { state: ballistic && ratio > qm / 2 ? 'holds' : ballistic ? 'partial' : 'fails', value: ratio,
      says: `${theory} on the field, settled ${SPREAD_SETTLE} ticks, a heading packet on the +x ways against an unraised twin, ${SPREAD_T} ticks: ${by.map(x => `σ₀ ${x.s0}: σ⊥² − σ⊥²(0) = ${x.a.toFixed(3)} t + ${x.b.toFixed(4)} t² (ballistic share at the end ${pct(Math.max(0, x.ballistic))}), late rate ${x.rateLate.toFixed(3)} a tick, centre moving at ${x.speed.toFixed(2)} c, excess kept ${pct(x.kept)}`).join('; ')}. The late rates' ratio σ₀ ${p.s0} to ${q.s0} is ${ratio.toFixed(2)}, against Schrödinger's (σ₀ ${q.s0}/${p.s0})² = ${qm.toFixed(1)} and diffusion's 1. ${diffusive ? 'Plain diffusion: no wave spreading (§10.36)' : ballistic ? 'Ballistic' : 'Mostly linear: diffusion, not a free wave'}`,
      overlay: { kind: 'curve', x: m.rows.filter(r => r.sigma0 === p.s0).map(r => r.tick), y: m.rows.filter(r => r.sigma0 === p.s0).map(r => r.perp), ys: by.slice(1).map(x => ({ name: `σ₀ ${x.s0}`, y: m.rows.filter(r => r.sigma0 === x.s0).map(r => r.perp) })), law: [{ name: `ballistic from σ₀ ${p.s0}, ∝ 1/σ₀²`, x: m.rows.filter(r => r.sigma0 === p.s0).map(r => r.tick), y: m.rows.filter(r => r.sigma0 === p.s0).map(r => m.rows.find(z => z.sigma0 === p.s0)!.perp + p.rateLate * r.tick ** 2 / (2 * SPREAD_T)) }], xlabel: 'ticks', ylabel: 'σ⊥² of the excess' } }
  },
}
/**
 * Waves on a disordered graph (matter.anderson; the critic's missing-tests.md A11, holes.md H1): the settled field in a box of 20 with
 * its ends joined, a fraction f of its points joined by hand, each to another drawn at random (a fixed, balanced draw), and the
 * §10.36 packet (+x ways raised by 1 + 3 e^{−r²/2}) against an unraised twin on the same graph. Read: the excess heading's ⟨r²⟩
 * (nearest image) every tick, its late rate d⟨r²⟩/dt. Ballistic: the rate grows; diffusive: steady;
 * localised (Anderson): it falls to 0. The rays on a join carry no heading along x, so what is read is the lattice's. Calibrated: f 0
 * gives back the free packet's diffusion (quantum.ballistic-spread).
 */
const ANDERSON_F = [0, .2, 1], ANDERSON_T = 16 // up to two joins a point on average
const randomJoins = (keys: string[], f: number) => { const n = Math.round(f * keys.length), out: Event[] = []
  for (let i = 0; i < n; i++) { const a = (i * 2654435761 + 12345) % keys.length, b = (i * 40503 + 7919 * (i + 1) * 31) % keys.length; if (a !== b) out.push({ tick: 0, edit: { do: 'join', from: keys[a], to: keys[b] } as Edit }) } return out }
function anderson(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = [], fs = (setup.readings as { fs?: number[] }).fs ?? ANDERSON_F, L = setup.space.size
  const keysOf = (() => { const w = made(setup, 'rays', false, { card: false }) as World; return [...Array(w.space.P).keys()].map(n => w.space.key(n)) })()
  for (const f of fs) {
    const of = { ...setup, events: randomJoins(keysOf, f) }, twin = made(of, 'field', false, { card: false }) as Field, x = made(of, 'field', false, { card: false }) as Field
    const sp = x.world.space, W = sp.W, P = sp.P, O = sp.offset, o = sp.index('0,0,0'), names = x.species.map(q => q.name), lat = sp.WAYS ?? W
    const near = (v: number, i: number) => setup.space.ends[i] === 'open' ? v : v - L[i] * Math.round(v / L[i])
    const head = (q: Field) => { const out = new Float64Array(P); for (const nm of names) { const a = q.of[nm]; for (let n = 0; n < P; n++) for (let d = 0; d < lat; d++) out[n] += a[n * W + d] * O[(sp.extra ? n * W + d : d) * 3] } return out }
    twin.run(SPREAD_SETTLE); x.run(SPREAD_SETTLE)
    for (let n = 0; n < P; n++) { const r2 = [0, 1, 2].reduce((u, i) => u + near(sp.at[n * 3 + i] - sp.at[o * 3 + i], i) ** 2, 0), g = 3 * Math.exp(-r2 / 2); if (g < 1e-6) continue
      for (let d = 0; d < lat; d++) { const u = (sp.extra ? n * W + d : d) * 3; if (!(O[u] > 0 && O[u + 1] === 0 && O[u + 2] === 0)) continue; for (const nm of names) x.of[nm][n * W + d] *= 1 + g } }
    for (let t = 0; t <= ANDERSON_T; t++) {
      if (t > 0) { x.run(1); twin.run(1) }
      const a = head(x), b = head(twin); let m = 0, r2 = 0
      for (let n = 0; n < P; n++) { const e = a[n] - b[n]; if (!e) continue; m += e; r2 += e * [0, 1, 2].reduce((u, i) => u + near(sp.at[n * 3 + i] - sp.at[o * 3 + i], i) ** 2, 0) }
      rows.push({ tick: t, f, excess: m, r2: r2 / m, joins: of.events.length })
    }
  }
  return ran(rows, t0, 'field')
}
const andersonOf = (m: Measured) => [...new Set(m.rows.map(r => r.f))].map(f => { const rs = m.rows.filter(r => r.f === f), h = Math.floor(rs.length / 2), q = Math.floor(rs.length * 3 / 4)
  return { f, joins: rs[0].joins, early: (rs[h].r2 - rs[0].r2) / (rs[h].tick - rs[0].tick), late: (rs.at(-1)!.r2 - rs[q].r2) / (rs.at(-1)!.tick - rs[q].tick), kept: rs.at(-1)!.excess / rs[0].excess } })
const andersonTest: Test = {
  version: 1, minutes: 30, world: { space: cube(20), start: { lit: '.197869' } }, ask: { ticks: SPREAD_SETTLE + ANDERSON_T, level: 'field' }, needs: [], measure: anderson,
  calibrate: [{ name: 'no joins: the free packet diffuses', world: { readings: { fs: [0] } as unknown as Partial<Readings> }, expect: m => { const [x] = andersonOf(m); return { ok: x.late > 0 && Math.abs(x.late / x.early - 1) < .5, says: `f 0: d⟨r²⟩/dt ${x.early.toFixed(3)} early, ${x.late.toFixed(3)} late: steady, a diffusion`, value: x.late } } }],
  judge(m, _t, theory) {
    const by = andersonOf(m), free = by.find(x => x.f === 0)!, most = by.at(-1)!, loc = most.late < .2 * free.late, helps = most.late > 1.2 * free.late
    return { state: loc ? 'holds' : 'partial', value: most.late / free.late,
      says: `${theory} on the field, a box of 20 with its ends joined, settled ${SPREAD_SETTLE} ticks, the §10.36 packet against an unraised twin on the same graph, ${ANDERSON_T} ticks: ${by.map(x => `f ${pct(x.f)} (${x.joins} joins): d⟨r²⟩/dt ${x.early.toFixed(4)} early, ${x.late.toFixed(4)} late, excess heading kept ${pct(x.kept)}`).join('; ')}. ${loc ? 'Disorder localises it: the late rate falls toward 0 as joins are added' : helps ? 'Random joins speed the spreading: more non-trivial space carries the packet faster (holes.md H1), no localisation' : 'Random joins change the spreading little: no localisation at these f'}; Anderson localisation is a wave's (interference), and the field spreads as a diffusion (quantum.ballistic-spread), so holds is not expected here`,
      overlay: { kind: 'curve', x: m.rows.filter(r => r.f === by[0].f).map(r => r.tick), y: m.rows.filter(r => r.f === by[0].f).map(r => r.r2), ys: by.slice(1).map(x => ({ name: `f ${pct(x.f)}`, y: m.rows.filter(r => r.f === x.f).map(r => r.r2) })), law: [], xlabel: 'ticks', ylabel: '⟨r²⟩ of the excess heading' } }
  },
}
/**
 * Recession between bodies (gravity.hubble; the critic's test-accuracy.md W27, W32): a box of 16 with its ends joined, two free dim
 * bodies (b .01) 8 apart on x and two marks 8 apart off their line, read every 20 ticks to 600 (the fold sector settles slowly: a
 * lit-settled start begins it at zero). A fold's hub takes over the folded point's edges and none is cut (spec/answers.md §7), so a
 * ray keeps its line through a hub, and the distance is RADAR's: a ray lit at one mark, the ticks until the other mark first differs
 * from the same world without it, both ways, at four times. The verdict is radar's; beside it, as readings to compare:
 *  - room as a link's length: hops weighted by the two ends' mean density; room as a volume: by density^(1/3);
 *  - room as parallel ways: the effective resistance between the marks, each link's conductance its ends' mean density;
 *  - hops on the graph with each folded point counted as its hub (a topological count);
 *  - how many points stand, how much is lit, and the density in shells around a body.
 * Beside it the same world with no creation (/2, /M.2), so only annihilation's grow is left. Calibrated: /c alone keeps every distance.
 */
const HUB = { ticks: 600, every: 60, radar: [60, 200, 400, 580], seeds: 8 } // radar from t 60, past the fold transient (the critic's W36)
function hops(setup0: Setup, ask: Ask): Measured {
  const without = (setup0.readings as { without?: string[] }).without ?? [], setup = without.length ? { ...setup0, theory: { ...setup0.theory, rules: setup0.theory.rules.filter(r => !without.includes(r.id)) } } : setup0
  const t0 = Date.now(), w = made(setup, 'rays', false, { card: false }) as World, s = w.space, W = s.W, P = s.P, rows: Row[] = [], marks = ['-4,4,0', '4,4,0'].map(k => s.index(k)), ticks = ask.ticks, every = ask.every ?? HUB.every
  const nb = (n: number) => { const out: number[] = []; for (let e = 0; e < W; e++) { const o = s.across[n * W + e]; if (o >= 0) out.push(Math.floor(o / W)) } return out }
  const root = (n: number) => { let k = n; for (let i = 0; i < 64 && w.of.into[k] >= 0; i++) k = w.of.into[k]; return k }
  // a folded point's room is its hub's (the hub takes over its edges, spec/answers.md §7)
  const dens = (n: number) => w.of.density[root(n)]
  const weighted = (a: number, b: number, f: (u: number, v: number) => number) => { const d = new Float64Array(P).fill(Infinity), done = new Uint8Array(P); d[a] = 0
    for (;;) { let u = -1, best = Infinity; for (let n = 0; n < P; n++) if (!done[n] && d[n] < best) { best = d[n]; u = n } if (u < 0 || u === b) return d[b]; done[u] = 1; for (const v of nb(u)) { const x = d[u] + f(u, v); if (x < d[v]) d[v] = x } } }
  const resistance = (a: number, b: number) => { const g = (u: number, v: number) => (dens(u) + dens(v)) / 2, L = (x: Float64Array) => { const y = new Float64Array(P); for (let u = 0; u < P; u++) { if (u === b) continue; let acc = 0; for (const v of nb(u)) acc += g(u, v) * (x[u] - (v === b ? 0 : x[v])); y[u] = acc } return y }
    const x = new Float64Array(P), r = new Float64Array(P); r[a] = 1; const p = r.slice(); let rr = 1
    for (let i = 0; i < 3000 && rr > 1e-20; i++) { const Ap = L(p); let pAp = 0; for (let k = 0; k < P; k++) pAp += p[k] * Ap[k]; if (!(pAp > 0)) break; const al = rr / pAp; let nr = 0; for (let k = 0; k < P; k++) { x[k] += al * p[k]; r[k] -= al * Ap[k]; nr += r[k] * r[k] } for (let k = 0; k < P; k++) p[k] = r[k] + nr / rr * p[k]; rr = nr }
    return x[a] }
  const hubHops = (a: number, b: number) => { const d = new Int32Array(P).fill(-1), members = new Map<number, number[]>(); for (let n = 0; n < P; n++) { const r = root(n); if (r !== n) { const m = members.get(r); if (m) m.push(n); else members.set(r, [n]) } }
    const q = [root(a)]; d[q[0]] = 0; for (let i = 0; i < q.length; i++) { const r = q[i]; if (r === root(b)) return d[r]; for (const n of [r, ...(members.get(r) ?? [])]) for (const m0 of nb(n)) { const m = root(m0); if (d[m] < 0) { d[m] = d[r] + 1; q.push(m) } } } return NaN }
  const bodyAt = (b: number) => { for (let n = 0; n < P; n++) if (w.of.source[n] === b) return n; return -1 }
  const shells = (c: number) => { if (c < 0) return [NaN, NaN, NaN]; const sum = [0, 0, 0], cnt = [0, 0, 0]; for (let n = 0; n < P; n++) { const r = Math.hypot(...[0, 1, 2].map(i => { const v = s.at[n * 3 + i] - s.at[c * 3 + i], L = setup.space.size[i]; return v - L * Math.round(v / L) })), k = r < 2 ? 0 : r < 4 ? 1 : r < 6 ? 2 : -1; if (k >= 0) { sum[k] += dens(n); cnt[k]++ } } return sum.map((v, i) => v / Math.max(1, cnt[i])) }
  const read = () => { let standing = 0, room = 0, lit = 0; for (let n = 0; n < P; n++) if (w.of.into[n] < 0) { standing++; room += w.of.density[n] } for (let r = 0; r < P * W; r++) lit += w.of.active[r]
    const [a, b] = marks, A = shells(bodyAt(0))
    rows.push({ tick: w.tick, standing, room, lit: lit / (P * W), lattice: weighted(a, b, () => 1), length: weighted(a, b, (u, v) => (dens(u) + dens(v)) / 2), volume: weighted(a, b, (u, v) => Math.cbrt((dens(u) + dens(v)) / 2)), resistance: resistance(a, b), hub: hubHops(a, b), near: A[0], mid: A[1], far: A[2] }) }
  read(); while (w.tick < ticks) { w.run(Math.min(every, ticks - w.tick)); read() }
  // radar, seed by seed (8: the critic's W36), between the marks 8 apart and a ruler of two marks 5 apart across (on y; 2 would read in 1-2 whole ticks, W37): news
  // speed is the vacuum's, so a change in it lengthens both alike, the ruler's ratio says which
  const pairs = { long: marks, ruler: ['6,-2,0', '6,3,0'].map(k => s.index(k)) } as Record<string, number[]>
  // each seed run once, its state saved at each radar time; every radar loads it into two worlds and runs at most 40 ticks (bit-identical
  // to running both from tick 0, the perf agent's 8f6483f1 trick)
  for (let sd = 0; sd < (ask.seeds ?? 1); sd++) {
    const one = { ...setup, seed: (setup.seed + sd * 7919) | 0 }, base = made(one, 'rays', false, { card: false }) as World, x = made(one, 'rays', false, { card: false }) as World, y = made(one, 'rays', false, { card: false }) as World
    for (const at of HUB.radar.filter(t => t < ticks)) { base.run(at - base.tick); const snap = base.save()
      for (const [pair, ms] of Object.entries(pairs)) for (const [from, to] of [[0, 1], [1, 0]]) {
        x.load(snap); y.load(snap)
        const m = ms[from]; let r = -1; for (let d = 0; d < W; d++) if (!y.of.active[m * W + d]) { r = m * W + d; break } if (r < 0) continue; y.of.active[r] = 1
        let k = 0; for (; k < 40; k++) { x.run(1); y.run(1); let differs = false; for (let d = 0; d < W && !differs; d++) differs = x.of.active[ms[to] * W + d] !== y.of.active[ms[to] * W + d]; if (differs) break }
        rows.push({ tick: at, radar: k + 1, from, seed: sd, ruler: pair === 'ruler' ? 1 : 0 })
      } }
  }
  return ran(rows, t0, 'rays')
}
const hopsOf = (m: Measured) => { const r = m.rows.filter(x => x.radar === undefined), a = r[0], z = r.at(-1)!, radar = m.rows.filter(x => x.radar !== undefined)
  const mean = (xs: Row[]) => xs.reduce((u, x) => u + x.standing, 0) / Math.max(1, xs.length), q = Math.max(2, Math.floor(r.length / 4)), late = mean(r.slice(-q)), before = mean(r.slice(-2 * q, -q))
  const plateau = { settled: Math.abs(late - before) <= .02 * late, from: r.find(x => Math.abs(x.standing - late) <= .03 * late)?.tick }
  // a seed's radar at a time: its two ways' mean; then the mean over seeds and its standard error
  const at = (t: number, ruler: number) => { const x = radar.filter(q => q.tick === t && (q.ruler ?? 0) === ruler), sds = [...new Set(x.map(q => q.seed ?? 0))].map(k => { const y = x.filter(q => (q.seed ?? 0) === k); return y.reduce((u, q) => u + q.radar, 0) / y.length })
    const mu = sds.reduce((u, v) => u + v, 0) / Math.max(1, sds.length), se = sds.length > 1 ? Math.sqrt(sds.reduce((u, v) => u + (v - mu) ** 2, 0) / (sds.length - 1) / sds.length) : NaN; return { ticks: sds.length ? mu : NaN, se, n: sds.length } }
  const ts = [...new Set(radar.map(q => q.tick))]
  return { a, z, plateau, radar: ts.map(t => ({ t, ...at(t, 0) })), ruler: ts.map(t => ({ t, ...at(t, 1) })), series: r } }
const hubbleTest: Test = {
  version: 4, minutes: 60, world: { space: cube(16), start: { lit: '.197869' }, sources: [{ name: 'A', points: { at: ['-4,0,0'] }, bright: '.01', moves: true }, { name: 'B', points: { at: ['4,0,0'] }, bright: '.01', moves: true }] }, ask: { ticks: HUB.ticks, every: HUB.every, seeds: HUB.seeds }, needs: [], measure: hops,
  also: { 'no creation': { readings: { without: ['/2', '/M.2'] } as unknown as Partial<Readings>, ask: { seeds: 1 } } },
  calibrate: [{ name: '/c alone keeps every distance', world: { rules: ['/c'], sources: [], ask: { ticks: 40, every: 20 } }, expect: m => { const h = hopsOf(m), keys = ['lattice', 'length', 'volume', 'resistance', 'hub'], off = Math.max(...keys.map(k => Math.abs(h.z[k] - h.a[k]))); return { ok: off < 1e-6 && h.a.lattice > 0, says: `nothing folds or grows: the marks stay ${h.a.lattice} hops apart and every weighted distance where it was (off by ${off.toExponential(1)})`, value: h.a.lattice } } }],
  judge(m, _t, theory, more) {
    const h = hopsOf(m), t = more['no creation'] ? hopsOf(more['no creation']) : undefined, { a, z } = h, g = (k: string) => z[k] / a[k]
    const radar = h.radar.filter(x => Number.isFinite(x.ticks)), grow = radar.length > 1 ? radar.at(-1)!.ticks - radar[0].ticks : NaN, gse = radar.length > 1 ? Math.hypot(radar.at(-1)!.se || 0, radar[0].se || 0) : NaN
    const recedes = Number.isFinite(grow) && grow > 3 * Math.max(gse, .25), ru = h.ruler.filter(x => Number.isFinite(x.ticks)), ratio = (i: number) => radar[i] && ru[i] ? radar[i].ticks / ru[i].ticks : NaN
    const line = (x: Row) => `t ${x.tick}: standing ${x.standing}, lit ${x.lit.toFixed(4)}, room ${x.room}, as-length ${x.length.toFixed(1)}, as-volume ${x.volume.toFixed(2)}, resistance ${x.resistance.toFixed(4)}, through hubs ${x.hub}`
    const pick = h.series.filter((_, i) => i % 6 === 0 || i === h.series.length - 1)
    return { state: radar.length < 2 ? 'unchecked' : recedes ? 'partial' : 'fails', value: radar.length ? radar.at(-1)!.ticks - radar[0].ticks : NaN,
      says: `${theory}, a box of 16 with its ends joined, two free dim bodies and two marks 8 apart, to t ${z.tick}. Radar between the marks, the ticks to first news both ways, the mean of ${radar[0]?.n ?? 0} seeds: ${radar.map(x => `${x.ticks.toFixed(2)} ± ${Number.isFinite(x.se) ? x.se.toFixed(2) : '-'} at t ${x.t}`).join(', ')}; a ruler 5 apart across ${ru.map(x => `${x.ticks.toFixed(2)} ± ${Number.isFinite(x.se) ? x.se.toFixed(2) : '-'}`).join(', ')}, the marks over the ruler ${radar.map((_, i) => ratio(i).toFixed(2)).join(', ')}${recedes ? `: it lengthens by ${grow.toFixed(2)} ± ${gse.toFixed(2)}, the marks recede${Math.abs(ratio(radar.length - 1) / ratio(0) - 1) < .05 ? ', but the ruler lengthens alike: news slows, nothing recedes' : ''}` : `: it does not lengthen past 3 SE (${grow.toFixed(2)} ± ${gse.toFixed(2)}), so there is no recession, and no v = H d: growth below ${(100 * 3 * Math.max(gse, .25) / radar[0].ticks).toFixed(0)}% over ${radar.at(-1)!.t - radar[0].t} ticks, H < ${(3 * Math.max(gse, .25) / radar[0].ticks / (radar.at(-1)!.t - radar[0].t)).toExponential(1)} a tick`}. Radar is not proportional to hops (the marks over the ruler is ${ratio(0).toFixed(2)} against 8/5 = 1.6: news speeds up with distance), but the ratio is steady, so the verdict stands. ${!recedes ? `Radar excludes room as distance: links lengthening with room would have grown it ×${g('length').toFixed(0)} (as a length) or ×${g('volume').toFixed(1)} (as a volume), and it grew ×${(radar.at(-1)!.ticks / radar[0].ticks).toFixed(2)}. ` : ''}Other readings: over the run room ×${g('room').toFixed(1)}; as parallel ways (resistance) ×${g('resistance').toFixed(3)}; hops through hubs ${a.hub} → ${z.hub}. The standing count ${h.plateau.settled ? `settles, within 3% of its late mean from t ${h.plateau.from}` : 'has not settled by the end: every fold-dependent reading is on a transient'}. Around body A, mean density at r < 2, 2–4, 4–6: ${[z.near, z.mid, z.far].map(v => v.toFixed(1)).join(', ')}. ${pick.map(line).join('; ')}${t ? `. Without creation: room ×${(t.z.room / t.a.room).toFixed(1)}, standing ${t.a.standing} → ${t.z.standing}, radar ${t.radar.map(x => x.ticks.toFixed(1)).join(', ')}` : ''}`,
      overlay: { kind: 'curve', x: h.series.map(r => r.tick), y: h.series.map(r => r.length / a.length), ys: [{ name: 'as a volume', y: h.series.map(r => r.volume / a.volume) }, { name: 'resistance', y: h.series.map(r => r.resistance / a.resistance) }, { name: 'standing points', y: h.series.map(r => r.standing / a.standing) }], law: [{ name: 'radar', x: radar.map(x => x.t), y: radar.map(x => x.ticks / radar[0].ticks) }], xlabel: 'ticks', ylabel: 'distance between the marks, over its start' } }
  },
}
/**
 * Two slits with an alternating-polarity train (em.diffraction on the rays; the critic's test-accuracy.md W29): XOR's /M.1 takes
 * opposite polarities that meet, which is the one way in the rules a wave could cancel. A box 60 × 48 × 4, open in x, joined in y and z,
 * settled; from tick 40 (past the fold sector's transient) the plane x = −28 (|y| < 20) lights its +x-leaning ways every tick, + for λ/2 ticks and − for λ/2 (period λ);
 * a wall of two removed planes at x = −10, −9 with two slits of width 2 at y = ±4 (d = 8); the screen is x = 10 (L = 20). Read per
 * y: the +x-leaning rays lit on the screen, ticks 80–160, against the same world with no beam (the same seed). Beside it the same
 * train all alike. Fringes from the train would put minima at y_n = (n + ½)λL/d; the alternating train's profile less the alike one's
 * is where they would show. Calibrated: /c alone (nothing meets), the alternating and the alike trains light the screen identically.
 */
const SLIT = { x0: -28, wall: -10, screen: 10, d: 8, w: 2, on: 40, from: 80, to: 160, lambda: 8 } // the beam on past the fold sector's transient
function slits(setup0: Setup, ask: Ask): Measured {
  const t0 = Date.now(), r = setup0.readings as { train?: 'alike' | 'none', lambda?: number }, lam = r.lambda ?? SLIT.lambda, rows: Row[] = []
  const wall = { tick: 0, edit: { do: 'remove', points: { where: `step(x - ${SLIT.wall - .5}) * step(${SLIT.wall + 1.5} - x) * (1 - step(${SLIT.w / 2} - abs(y - ${SLIT.d / 2}))) * (1 - step(${SLIT.w / 2} - abs(y + ${SLIT.d / 2})))` } } } as Event
  const beam = (pol: number, t: number): Event => ({ tick: t, edit: { do: 'light', points: { where: `step(.5 - abs(x - ${SLIT.x0})) * step(20 - abs(y))` }, ways: 'step(x - .1)', polarity: pol } })
  const seeds = ask.seeds ?? 2
  for (let k = 0; k < seeds; k++) {
    const of = (train: 'alt' | 'alike' | 'none') => { const events: Event[] = [wall]; if (train !== 'none') for (let t = SLIT.on; t < SLIT.to; t++) events.push(beam(train === 'alike' || (t % lam) < lam / 2 ? 1 : -1, t))
      return made({ ...setup0, events, seed: (setup0.seed + k * 7919) | 0 }, 'rays', false, { card: false }) as World }
    const ws = { alt: of('alt'), alike: of('alike'), none: of('none') }, s = ws.alt.space, W = s.W, O = s.offset, ys = [...new Set([...Array(s.P).keys()].map(n => s.at[n * 3 + 1]))].sort((a, b) => a - b)
    const prof = Object.fromEntries(Object.keys(ws).map(n => [n, new Map(ys.map(y => [y, 0]))])) as Record<'alt' | 'alike' | 'none', Map<number, number>>
    for (let t = 0; t < SLIT.to; t++) for (const [n, w] of Object.entries(ws) as ['alt' | 'alike' | 'none', World][]) { w.run(1); if (w.tick < SLIT.from) continue
      for (let p = 0; p < s.P; p++) { if (s.at[p * 3] !== SLIT.screen) continue; let c = 0; for (let d = 0; d < W; d++) if (O[d * 3] > 0) c += w.of.active[p * W + d]; const y = s.at[p * 3 + 1]; prof[n].set(y, prof[n].get(y)! + c) } }
    for (const y of ys) rows.push({ seed: k, y, alt: prof.alt.get(y)! - prof.none.get(y)!, alike: prof.alike.get(y)! - prof.none.get(y)!, lambda: lam })
  }
  return ran(rows, t0, 'rays')
}
const slitsOf = (m: Measured) => { const ys = [...new Set(m.rows.map(r => r.y))].sort((a, b) => a - b), mean = (y: number, k: 'alt' | 'alike') => { const rs = m.rows.filter(r => r.y === y); return rs.reduce((u, r) => u + r[k], 0) / rs.length }
  const alt = ys.map(y => mean(y, 'alt')), alike = ys.map(y => mean(y, 'alike')), diff = alt.map((v, i) => v - alike[i]), lam = m.rows[0]?.lambda ?? SLIT.lambda
  const half = Math.max(...ys.map(Math.abs)), minima = [0, 1].map(n => (n + .5) * lam * (SLIT.screen - SLIT.wall - 1) / SLIT.d).filter(y => y < half - 1), at = (y0: number) => { const i = ys.findIndex(y => Math.abs(Math.abs(y) - y0) < .75); return i }
  const total = alike.reduce((u, v) => u + Math.max(0, v), 0), spread = Math.sqrt(m.rows.reduce((u, r) => u + (r.alt - r.alike) ** 2, 0) / Math.max(1, m.rows.length))
  const band = ys.filter(y => Math.abs(y) < 12), reach = band.reduce((u, y) => u + alike[ys.indexOf(y)], 0), floor = 3 * spread * Math.sqrt(band.length / Math.max(1, new Set(m.rows.map(r => r.seed)).size))
  return { ys, alt, alike, diff, minima, reach, floor, dips: minima.map(y0 => ({ y0, alt: ys.filter(y => Math.abs(Math.abs(y) - y0) < 1).reduce((u, y) => u + alt[ys.indexOf(y)], 0), alike: ys.filter(y => Math.abs(Math.abs(y) - y0) < 1).reduce((u, y) => u + alike[ys.indexOf(y)], 0) })), total, spread, at }
}
const slitsTest: Test = {
  version: 1, minutes: 10, world: { space: { geometry: 'EVEN24', size: [60, 48, 4], ends: ['open', 'closed', 'closed'] }, start: { lit: '.197869' } }, ask: { ticks: SLIT.to, seeds: 2 }, needs: [], measure: slits,
  calibrate: [{ name: '/c alone: the trains light the screen alike', world: { rules: ['/c'], start: {}, ask: { seeds: 1 } }, expect: m => { const s = slitsOf(m), off = Math.max(...s.diff.map(Math.abs)); return { ok: off === 0 && s.total > 0, says: `nothing meets: the alternating train's screen differs from the alike one's by at most ${off} (of ${s.total.toFixed(0)} lit)`, value: off } } }],
  judge(m, _t, theory) {
    const s = slitsOf(m), weak = s.reach < s.floor, cut = s.dips.map(d => d.alike > 0 ? 1 - d.alt / d.alike : NaN), dark = !weak && cut.some(c => c > .5), big = Math.max(...s.diff.map(Math.abs))
    return { state: weak ? 'unchecked' : dark ? 'partial' : 'fails', value: Math.max(...cut.filter(Number.isFinite), 0),
      says: `${theory} on the rays, two slits ${SLIT.d} apart, the screen ${SLIT.screen - SLIT.wall - 1} on, a train of period ${s.minima.length ? m.rows[0].lambda : SLIT.lambda} against the same train all alike, ${[...new Set(m.rows.map(r => r.seed))].length} seeds, screen lit over ticks ${SLIT.from}–${SLIT.to} less the no-beam world's: ${s.dips.map((d, i) => `at |y| ${d.y0.toFixed(1)} (the ${i ? 'second' : 'first'} minimum the train would make) the alternating train lights ${d.alt.toFixed(0)}, the alike ${d.alike.toFixed(0)}${Number.isFinite(cut[i]) && !weak ? `: ${pct(cut[i])} darker` : ''}`).join('; ')}; the two profiles differ by at most ${big.toFixed(0)} at any y, against a seed spread of about ${s.spread.toFixed(0)}. the alike train's excess over |y| < 12 is ${s.reach.toFixed(0)} against a noise floor of ${s.floor.toFixed(0)}${weak ? ' - the beam does not reach the screen above the vacuum\'s churn, so nothing is read (unchecked)' : ''}. ${weak ? 'More seeds or a nearer screen are needed. Expected either way: every +x-leaning way advances x by one a tick, so rays from both slits reach a screen point from one emission tick at one polarity, and /M.1 takes only head-on pairs' : dark ? 'Dark where the train would put them' : 'No dark bands: every +x-leaning way advances x by one a tick, so rays from the two slits reach a screen point together, from one emission tick, at one polarity - none meet opposite, and /M.1 takes only head-on pairs. The alternation could only show through the vacuum\'s rays they meet'}`,
      overlay: { kind: 'curve', x: s.ys, y: s.alt, ys: [{ name: 'all alike', y: s.alike }], law: [{ name: 'the train\'s minima', x: s.minima.flatMap(y => [-y, y]), y: s.minima.flatMap(() => [0, 0]) }], xlabel: 'y on the screen', ylabel: 'rays lit, less the no-beam world' } }
  },
}
/**
 * One speed at every energy (em.nondispersion; the critic's missing-tests.md, §10.1): on the field (the ensemble mean, exact), a box
 * 128 × 6 × 6 with its ends joined, settled 40 ticks; then the plane x = −50 adds to its +x way's share (the first species) a train of
 * four pulses, one every s ticks, s 2, 4, 8 and 16, at a fixed fill (each pulse .02 s: the same added a tick at every spacing, so a
 * train's spacing is its energy, §10.1's dense and sparse beams). Read net of the same world with no train, over the 30 ticks after
 * the last pulse: the excess heading along x (Σ share × u_x), its centroid's speed and its front's (the farthest x at 5% of its
 * peak), each the slope over the last two thirds. Light in vacuum has one speed at every energy: every spacing's speeds alike.
 * Calibrated: /c alone, every spacing reads both speeds 1 exactly.
 */
const DISP = { x0: -50, S: [2, 4, 8, 16], pulses: 4, fill: .02, settle: 40, after: 30 }
function dispersion(setup: Setup, _ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = [], bare = !!(setup.readings as { bare?: boolean }).bare, fill = (setup.readings as { fill?: number }).fill ?? DISP.fill
  const of = () => { const f = made(setup, 'field', false, { card: false }) as Field; if (!bare) f.run(DISP.settle); return f }
  const twin = of(), T = DISP.pulses * Math.max(...DISP.S) + DISP.after, sp = twin.world.space, W = sp.W, P = sp.P, O = sp.offset, names = twin.species.map(x => x.name)
  const src = [...Array(P).keys()].filter(n => Math.abs(sp.at[n * 3] - DISP.x0) < .01), way = [...Array(W).keys()].filter(d => O[d * 3] > 0 && O[d * 3 + 1] === 0 && O[d * 3 + 2] === 0)
  // the heading along x (Σ share × u_x) at each x, summed over y and z
  const xs = [...new Set([...Array(P).keys()].map(n => sp.at[n * 3]))].sort((a, b) => a - b), xi = new Map(xs.map((x, k) => [x, k]))
  const prof = (f: Field) => { const out = new Float64Array(xs.length); for (let n = 0; n < P; n++) { let h = 0; for (const nm of names) for (let d = 0; d < W; d++) h += f.of[nm][n * W + d] * O[d * 3]; out[xi.get(sp.at[n * 3])!] += h } return out }
  const tw: Float64Array[] = []; for (let t = 0; t <= T; t++) { if (t) twin.run(1); tw.push(prof(twin)) }
  for (const s of DISP.S) { const f = of(), last = (DISP.pulses - 1) * s
    for (let t = 0; t <= T; t++) {
      if (t) f.run(1)
      if (t % s === 0 && t <= last) { const add = fill * s; for (const n of src) for (const d of way) { const a = f.of[names[0]], r = n * W + d; a[r] = Math.min(1, a[r] + add) } }
      if (t <= last) continue
      const e = prof(f).map((v, k) => v - tw[t][k]); let m = 0, mx = 0, top = 0; e.forEach((v, k) => { m += v; mx += v * xs[k]; top = Math.max(top, v) })
      let front = DISP.x0; e.forEach((v, k) => { if (v >= .05 * top && xs[k] > front) front = xs[k] })
      rows.push({ s, tick: t - last, excess: m, x: mx / m, front }) } }
  return ran(rows, t0, 'field')
}
const dispOf = (m: Measured) => DISP.S.map(s => { const rs = m.rows.filter(r => r.s === s), late = rs.filter(r => r.tick >= DISP.after / 3)
  return { s, centroid: slopeOf(late.map(r => r.tick), late.map(r => r.x)), front: slopeOf(late.map(r => r.tick), late.map(r => r.front)), kept: rs.at(-1)!.excess / rs[0].excess } })
const dispTest: Test = {
  version: 1, minutes: 15, world: { space: { geometry: 'EVEN24', size: [128, 6, 6], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.197869' } }, charged: { start: { charge: 'sign(mod(y, 2) - .5)' } },
  // the same at half the fill: a speed that moves with the fill is the beam's own density acting (nonlinear), not dispersion by spacing
  also: { 'half fill': { readings: { fill: DISP.fill / 2 } as unknown as Partial<Readings> } },
  ask: { ticks: DISP.settle + DISP.pulses * 16 + DISP.after, level: 'field' }, needs: [], measure: dispersion,
  calibrate: [{ name: '/c alone: one speed', world: { rules: ['/c'], start: {}, readings: { bare: true } as unknown as Partial<Readings> }, expect: m => { const d = dispOf(m), off = Math.max(...d.flatMap(x => [Math.abs(x.front - 1), Math.abs(x.centroid - 1)]))
    return { ok: off < 1e-9, says: `every spacing's front and centroid at ${d.map(x => `${x.front.toFixed(3)}/${x.centroid.toFixed(3)}`).join(', ')} c (1 wanted)`, value: off } } }],
  judge(m, _t, theory, more) {
    const h = more['half fill'] ? dispOf(more['half fill']) : []
    const d = dispOf(m).filter(x => Number.isFinite(x.centroid) && Number.isFinite(x.front)), cs = d.map(x => x.centroid), spread = cs.length ? (Math.max(...cs) - Math.min(...cs)) / Math.max(1e-9, Math.abs(cs.reduce((u, v) => u + v, 0) / cs.length)) : NaN, fs = d.map(x => x.front), fspread = fs.length ? (Math.max(...fs) - Math.min(...fs)) / Math.max(...fs) : NaN
    if (d.length < 3) return { state: 'unknown', says: `too few trains arrive (${d.length} of ${DISP.S.length})` }
    return { state: spread <= .02 ? 'holds' : spread <= .2 ? 'partial' : 'fails', value: spread,
      says: `${theory} on the field, settled ${DISP.settle} ticks, trains of ${DISP.pulses} pulses at spacing ${DISP.S.join(', ')} ticks at one fill, net of the same world without them, over the ${DISP.after} ticks after each train's last pulse: ${d.map(x => `s ${x.s}: centroid ${x.centroid.toFixed(3)} c, excess kept ${pct(x.kept)}`).join('; ')}. The centroid speeds spread ${pct(spread)} across the spacings (2% wanted for one speed; the verdict's).${h.length ? `. At half the fill the centroids are ${h.map(x => x.centroid.toFixed(3)).join(', ')} c: ${h.every((x, i) => Math.abs(x.centroid / (dispOf(m)[i].centroid) - 1) < .02) ? 'the same, so the spread is by spacing (dispersion)' : 'they move with the fill, so the beam\'s own density sets its speed (nonlinear)'}` : ''}${cs.every(c => c < .5) ? `. What a train carries moves at ${(cs.reduce((u, v) => u + v, 0) / cs.length).toFixed(2)} c, not c, at every spacing (em.light\'s finding: energy here goes well under one step a tick); the longest spacing\'s lower read may be its window (its pulses span ${3 * Math.max(...DISP.S)} ticks of the ${DISP.after} read after)` : ''}`,
      overlay: { kind: 'curve', x: d.map(x => x.s), y: cs, law: [{ name: 'one speed', x: d.map(x => x.s), y: d.map(() => cs[0]) }], xlabel: 'train spacing, ticks', ylabel: 'speed, c' } }
  },
}
/**
 * The angle of reflection (em.reflection; the critic's missing-tests.md): on the rays, a box 40 × 40 × 4 with its ends joined, a wall
 * of two planes at x 8 and 9 held lit on every way each tick at the beam's polarity (a removed point absorbs a ray, as an open end
 * does; what can turn a ray back is another ray). Settled 40 ticks; then for 8 ticks a beam of tagged rays on the (+1, +1) way
 * (45° to the wall's normal) from the points x 3, y −9 to −5 (5 steps from it). A tag follows its ray through /c by `went` (where /c handed it),
 * through /t by identity (`follow`), and stays where any other rule leaves its slot lit; where its slot goes dark it waits at its point
 * for the rest of the tick and takes the newly lit way nearest its heading (bending's reading b), else it dies. Read 28
 * ticks from the beam's start: each living tag that has been at the wall and is off it again, by its heading's signs. Equal angles
 * send it back −x and +y (specular); −x and −y is straight back (retro). 4 seeds. Only tags are read, so the vacuum's churn is not.
 * Calibrated: /c alone with no wall, every tag still on (+1, +1), 28 steps on (the follower checked).
 */
const REFL = { wall: 8, x0: 3, ys: [-9, -8, -7, -6, -5], settle: 40, on: 8, T: 28, seeds: 4 }
function reflection(setup0: Setup, ask: Ask): Measured {
  const t0 = Date.now(), r0 = setup0.readings as { bare?: boolean, noWall?: boolean, wallAt?: number }, X = r0.wallAt ?? REFL.wall, rows: Row[] = [], seeds = ask.seeds ?? REFL.seeds
  const slab = `step(x - ${X - .5}) * step(${X + 1.5} - x)`, total = REFL.settle + REFL.T + 1
  const held = r0.bare || r0.noWall ? [] : Array.from({ length: total }, (_, t) => ({ tick: t, edit: { do: 'light', points: { where: slab }, ways: '1', polarity: 1 } }) as Event)
  for (let k = 0; k < seeds; k++) {
    const w = made({ ...setup0, events: [...setup0.events, ...held], seed: (setup0.seed + k * 7919) | 0, follow: true }, 'rays', false, { card: false }) as World, s = w.space, W = s.W, O = s.offset, rules = setup0.theory.rules
    const wayOf = (x: number, y: number) => [...Array(W).keys()].filter(d => O[d * 3] === x && O[d * 3 + 1] === y && O[d * 3 + 2] === 0)
    const D = wayOf(1, 1)[0], starts = REFL.ys.map(y => s.index(`${REFL.x0},${y},0`)).filter(n => n >= 0)
    if (!r0.bare) w.run(REFL.settle)
    type Tag = { r: number, met: boolean }
    let tags: Tag[] = [], born = 0, died = 0, passed = 0, back = 0; const diedBy: Record<string, number> = {}, waiting: Tag[] = [], before = new Uint8Array(w.of.active.length)
    const xOf = (r: number) => s.at[Math.floor(r / W) * 3]
    for (let t = 0; t < REFL.T; t++) {
      // lit as a light edit lights (polarity +, charge 0), so a polarity theory's /c carries it
      if (t < REFL.on) for (const n of starts) { const r = n * W + D; w.of.active[r] = 1; for (const f of setup0.theory.fields) w.of[f.name][r] = f.name === 'polarity' ? 1 : 0; tags.push({ r, met: false }); born++ }
      for (let p = 0; p < rules.length; p++) {
        const id = rules[w.pass].id; for (let q = 0; q < before.length; q++) before[q] = w.of.active[q]; w.step(); const act = w.of.active, next: Tag[] = [], last = p === rules.length - 1
        let to: Map<number, number> | undefined
        if (id === '/t' && w.of.follow) { to = new Map(); const f = w.of.follow; for (let q = 0; q < f.length; q++) if (f[q]) to.set(f[q] - 1, q) }
        // a tag whose slot went dark waits at its point for the rest of the tick and takes the way newly lit there whose heading is
        // nearest its own (bending's reading b: the only one under which tags on G live past where rays meet, /1)
        const nearest = (r: number) => { const n = Math.floor(r / W), d0 = r % W; let best = -1, bd = -9; for (let e = 0; e < W; e++) { const q = n * W + e; if (act[q] && !before[q]) { const dot = O[e * 3] * O[d0 * 3] + O[e * 3 + 1] * O[d0 * 3 + 1] + O[e * 3 + 2] * O[d0 * 3 + 2]; if (dot > bd) { bd = dot; best = q } } } return best }
        for (const g of waiting.splice(0)) { const q = nearest(g.r); if (q >= 0) { next.push({ r: q, met: g.met }); passed++; if (O[(q % W) * 3] < 0 && O[(g.r % W) * 3] > 0) back++ } else if (last) { died++; diedBy.waiting = (diedBy.waiting ?? 0) + 1 } else waiting.push(g) }
        for (const g of tags) { const q = id === '/c' ? w.of.went[g.r] - 1 : to?.has(g.r) ? to.get(g.r)! : g.r; if (q >= 0 && act[q]) next.push({ r: q, met: g.met }); else if (q < 0 || last) { died++; diedBy[id] = (diedBy[id] ?? 0) + 1 } else waiting.push({ r: q, met: g.met }) }
        // two tags onto one slot are one ray: kept once (met if either had)
        const by = new Map<number, Tag>(); for (const g of next) { const h = by.get(g.r); if (h) h.met ||= g.met; else by.set(g.r, { ...g }) }
        tags = [...by.values()]; for (const g of tags) if (xOf(g.r) >= REFL.wall - 1.5) g.met = true
      }
      // the tags' mean x tick by tick (the critic's W35: do they advance at all?) and where /c alone would have them
      rows.push({ path: 1, seed: k, tick: t + 1, x: tags.length ? tags.reduce((u, g) => u + xOf(g.r), 0) / tags.length : NaN, n: tags.length })
    }
    const off = tags.filter(g => g.met && xOf(g.r) < REFL.wall - .5), sgn = (g: Tag) => [Math.sign(O[(g.r % W) * 3]), Math.sign(O[(g.r % W) * 3 + 1])]
    const cnt = (f: (x: number, y: number) => boolean) => off.filter(g => { const [x, y] = sgn(g); return f(x, y) }).length
    rows.push({ seed: k, born, died, passed, back, alive: tags.length, met: tags.filter(g => g.met).length, specular: cnt((x, y) => x < 0 && y > 0), retro: cnt((x, y) => x < 0 && y < 0), on: cnt(x => x > 0), side: cnt((x, y) => x < 0 && y === 0), other: cnt((x, y) => x === 0),
      reach: tags.length ? Math.max(...tags.map(g => xOf(g.r))) : NaN, meanX: tags.reduce((u, g) => u + xOf(g.r), 0) / Math.max(1, tags.length), meanY: tags.reduce((u, g) => u + s.at[Math.floor(g.r / W) * 3 + 1], 0) / Math.max(1, tags.length), headX: tags.filter(g => O[(g.r % W) * 3] > 0).length, ...Object.fromEntries(Object.entries(diedBy).map(([i, c]) => [`died ${i}`, c])) })
  }
  return ran(rows, t0, 'rays')
}
const reflSum = (m: Measured) => { const k = ['born', 'died', 'passed', 'back', 'alive', 'met', 'headX', 'specular', 'retro', 'on', 'side', 'other'] as const; return Object.fromEntries(k.map(x => [x, m.rows.filter(r => !r.path).reduce((u, r) => u + (r[x] ?? 0), 0)])) as Record<typeof k[number], number> }
const reflTest: Test = {
  version: 1, minutes: 20, world: { space: { geometry: 'EVEN24', size: [40, 40, 4], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.197869' } }, charged: { start: { charge: 'sign(mod(y, 2) - .5)' } },
  // no wall, and the same wall far off (x −16, 21 behind the beam, 39 ahead past the joined end): if the tags stall there too, it is the walled arm's set-up, not the wall's news (W37)
  also: { 'no wall': { readings: { noWall: true } as unknown as Partial<Readings> }, 'far wall': { readings: { wallAt: -16 } as unknown as Partial<Readings> } },
  ask: { ticks: REFL.settle + REFL.T, seeds: REFL.seeds }, needs: [], measure: reflection,
  calibrate: [{ name: '/c alone: tags go straight on', world: { rules: ['/c'], start: {}, readings: { bare: true } as unknown as Partial<Readings>, ask: { seeds: 1 } }, expect: m => { const z = reflSum(m)
    return { ok: z.born > 0 && z.alive === z.born && z.died === 0 && z.passed === 0, says: `${z.born} tags lit, ${z.alive} still going and ${z.died} lost after ${REFL.T} ticks, none passed on`, value: z.alive / Math.max(1, z.born) } } }],
  judge(m, _t, theory, more) {
    const z = reflSum(m), off = z.specular + z.retro, spec = off ? z.specular / off : NaN, n = m.rows.filter(r => !r.path).length, reach = Math.max(...m.rows.filter(r => !r.path).map(r => Number.isFinite(r.reach) ? r.reach : -Infinity))
    // no wall: the tags' mean x against t (seed-averaged), against /c alone's x₀ + t, and the share of hand-offs that turned them back
    const nw = more['no wall'], path = nw ? [...new Set(nw.rows.filter(r => r.path).map(r => r.tick))].map(t => { const rs = nw.rows.filter(r => r.path && r.tick === t && Number.isFinite(r.x)); return { t, x: rs.reduce((u, r) => u + r.x, 0) / Math.max(1, rs.length) } }) : [], zn = nw ? reflSum(nw) : undefined
    const moved = path.length > 4 ? slopeOf(path.slice(4).map(p => p.t), path.slice(4).map(p => p.x)) : NaN
    const fw = more['far wall'], fpath = fw ? fw.rows.filter(r => r.path && r.tick === REFL.T && Number.isFinite(r.x)) : [], fx = fpath.length ? fpath.reduce((u, r) => u + r.x * r.n, 0) / Math.max(1, fpath.reduce((u, r) => u + r.n, 0)) : NaN
    const free = path.length ? `. With no wall the tags' mean x goes ${path.filter((_, i) => i % 7 === 0 || i === path.length - 1).map(p => `${p.x.toFixed(1)} at ${p.t}`).join(', ')} (${Number.isFinite(moved) ? moved.toFixed(2) : '-'} a tick from tick 5; one step a tick on the diagonal would be ${(1).toFixed(2)}), ${zn!.passed} hand-offs of which ${pct(zn!.back / Math.max(1, zn!.passed))} turned a +x tag to −x${Number.isFinite(fx) ? `; with the wall far off (x −16) their mean x at tick ${REFL.T} is ${fx.toFixed(1)}${(() => { const near = m.rows.filter(r => r.path && r.tick === REFL.T && Number.isFinite(r.x)), nx = near.reduce((u, r) => u + r.x * r.n, 0) / Math.max(1, near.reduce((u, r) => u + r.n, 0)); return Number.isFinite(nx) && Number.isFinite(fx) && nx < fx - 1 ? `, and with it 5 ahead ${nx.toFixed(1)}: the near wall turns the beam back before any tag touches it, which the far wall does not - the wall acts at a distance through the vacuum (its news), so what comes back is not a bounce off it` : '' })()}` : ''}` : ''

    if (!(reach >= REFL.wall - 1) || z.met < 20) return { state: 'not measurable', value: reach, says: `${theory} on the rays, ${n} seeds, a 45° beam of ${z.born} tagged rays toward a wall at x ${REFL.wall}: after ${REFL.T} ticks ${z.met} reached it, the farthest living tag at x ${Number.isFinite(reach) ? reach : '-'} (from x ${REFL.x0}; ${z.passed} times passed on to the nearest newly lit heading, ${z.died} died with none); of ${z.alive} living tags ${z.headX} still head +x, their mean x ${(() => { const last = m.rows.filter(r => r.path && r.tick === REFL.T && Number.isFinite(r.x)); return (last.reduce((u, r) => u + r.x * r.n, 0) / Math.max(1, last.reduce((u, r) => u + r.n, 0))).toFixed(1) })()}${free ? ' (against the no-wall run\'s below)' : ''}: the tags' headings scatter in the vacuum (through /t by identity, and where rays meet) before they reach the wall, so the beam does not arrive as rays (as in gravity.bending: light on the rays is diffusive here), and no angle off it can be read${free}` }
    const se = off ? Math.sqrt(spec * (1 - spec) / off) : NaN
    return { state: off < 20 ? 'unknown' : spec >= .9 ? 'holds' : spec >= .5 ? 'partial' : 'fails', value: spec,
      says: `${theory} on the rays, ${n} seeds, a 45° beam of ${z.born} tagged rays on a wall held lit (alike), ${REFL.T} ticks from its start: ${z.alive} tags live (${z.passed} times passed on to the nearest newly lit heading, ${z.died} died with none), ${z.met} of them have been at the wall; of those now back off it, ${z.specular} head −x and +y, the equal angle; ${z.retro} −x and −y, straight back; ${z.side} −x along the wall's normal; ${z.on} +x (into it again); ${z.other} along the wall. Of those going back off it on either side of the normal, ${off ? `${pct(spec)} ± ${pct(se)} at the equal angle` : 'none'}${off < 20 ? ' - too few come off the wall to read' : spec < .5 ? ': the wall sends a ray back the way it came (retro-reflection), not at the equal angle' : ''}${free}`,
      overlay: { kind: 'bars', names: ['equal angle', 'straight back', 'along the normal', 'into it', 'along it'], y: [z.specular, z.retro, z.side, z.on, z.other], expect: [off, 0, 0, 0, 0], ylabel: 'tags on the way, all seeds' } }
  },
}
/**
 * The second law, coarse-grained (conservation.second-law; the critic's test-accuracy.md W31): on the rays, a box of 16 with its ends
 * joined, cut into 64 cells of 4³ points. For each cell and way, the share ρ of its 64 slots lit; D = Σ 64 [ρ ln(ρ/ρ∞) + (1 − ρ)
 * ln((1 − ρ)/(1 − ρ∞))], the relative entropy to the share ρ∞ the rules settle to (the Markov H-theorem: D(p_t ‖ π) never rises;
 * the critic's W35 - the plain Σ h(ρ) is relative to the uniform measure, which the rules don't keep). Read every 2 ticks for 120, 4 seeds, from three starts far from the settled vacuum: half the box lit
 * .4 and half dark (order in place), every point lit .4 on its +x-leaning ways only (order in heading), and all lit .5 (the density
 * far off). The second law: S rises to its settled value and does not fall back, past its own settled fluctuation (3σ of the late
 * reads' spread). The rules are not a permutation (creation and annihilation merge states, §10.21), so S may fall where the vacuum's
 * settling takes it below where it began; that is said. Calibrated: /c alone (a permutation; every way's offset is −1, 0 or 1 on
 * each axis) from the half start, in a box of 16: S rises, and at tick 16 every ray is back, so S(16) = S(0) exactly (recurrence).
 */
const ENT = { cell: 4, T: 120, every: 2, seeds: 16 }
function entropy(setup0: Setup, ask: Ask): Measured {
  const t0 = Date.now(), how = (setup0.readings as { order?: 'place' | 'heading' | 'dense' }).order ?? 'place', rows: Row[] = [], T = ask.ticks ?? ENT.T, every = ask.every ?? ENT.every
  // the settled share the rules drive to (the chain's own measure, the critic's W35): a uniform start run 120 ticks, its last 40 read
  const ref = made({ ...setup0, start: { ...setup0.start, lit: '.197869' } }, 'rays', false, { card: false }) as World; let rinf = 0
  for (let t = 1; t <= 120; t++) { ref.run(1); if (t > 80) { let c = 0; for (let r = 0; r < ref.of.active.length; r++) c += ref.of.active[r] ? 1 : 0; rinf += c / ref.of.active.length / 40 } }
  const L0 = Math.log(rinf), L1 = Math.log(1 - rinf)
  for (let k = 0; k < (ask.seeds ?? ENT.seeds); k++) {
    const w = made({ ...setup0, seed: (setup0.seed + k * 7919) | 0 }, 'rays', false, { card: false }) as World, s = w.space, W = s.W, P = s.P, O = s.offset, L = setup0.space.size
    const cellOf = new Int32Array(P); for (let n = 0; n < P; n++) { const c = [0, 1, 2].map(i => Math.floor((s.at[n * 3 + i] + L[i] / 2) / ENT.cell)), m = L.map(x => Math.ceil(x / ENT.cell)); cellOf[n] = (c[0] * m[1] + c[1]) * m[2] + c[2] }
    const C = Math.max(...cellOf) + 1
    let h = 2166136261; const coin = (r: number, p: number) => { h = Math.imul(h ^ (r + k * 977), 16777619); return ((h >>> 0) % 100000) / 100000 < p }
    if (how === 'heading') for (let r = 0; r < P * W; r++) { w.of.active[r] = O[(r % W) * 3] > 0 && coin(r, .4) ? 1 : 0; for (const f of setup0.theory.fields) w.of[f.name][r] = w.of.active[r] && f.name === 'polarity' ? (coin(r + 1, .5) ? 1 : -1) : 0 }
    const S = () => { const lit = new Float64Array(C * W), all = new Float64Array(C * W); for (let r = 0; r < P * W; r++) { const i = cellOf[Math.floor(r / W)] * W + r % W; all[i]++; if (w.of.active[r]) lit[i]++ }
      // the relative entropy to the settled measure, D = Σ n [ρ ln(ρ/ρ∞) + (1 − ρ) ln((1 − ρ)/(1 − ρ∞))]: the Markov H-theorem's D(p_t ‖ π), coarse
      let e = 0, n = 0; for (let i = 0; i < C * W; i++) { if (!all[i]) continue; const q = lit[i] / all[i]; e += all[i] * ((q > 0 ? q * (Math.log(q) - L0) : 0) + (q < 1 ? (1 - q) * (Math.log(1 - q) - L1) : 0)); n += lit[i] } return { e, lit: n / (P * W) } }
    for (let t = 0; t <= T; t++) { if (t) w.run(1); if (t % every === 0 || t === 16) { const x = S(); rows.push({ seed: k, tick: t, S: x.e, lit: x.lit, rinf }) } }
  }
  return ran(rows, t0, 'rays')
}
const entOf = (m: Measured) => { const ts = [...new Set(m.rows.map(r => r.tick))].sort((a, b) => a - b), mean = ts.map(t => { const rs = m.rows.filter(r => r.tick === t); return { t, S: rs.reduce((u, r) => u + r.S, 0) / rs.length, lit: rs.reduce((u, r) => u + r.lit, 0) / rs.length } })
  const late = mean.filter(x => x.t >= ts.at(-1)! / 2), lm = late.reduce((u, x) => u + x.S, 0) / late.length, sd = Math.sqrt(late.reduce((u, x) => u + (x.S - lm) ** 2, 0) / Math.max(1, late.length - 1))
  let low = Infinity, rise = 0, riseAt = 0; for (const x of mean) { low = Math.min(low, x.S); if (x.S - low > rise) { rise = x.S - low; riseAt = x.t } }
  return { mean, start: mean[0].S, end: lm, sd, rise, riseAt, least: Math.min(...mean.map(x => x.S)), rinf: m.rows[0]?.rinf ?? NaN } }
const entropyTest: Test = {
  version: 2, minutes: 45, world: { space: cube(16), start: { lit: '.4 * step(x + .25)' } }, charged: { start: { charge: 'sign(mod(x, 2) - .5)' } },
  also: { heading: { start: { lit: '0' }, readings: { order: 'heading' } as unknown as Partial<Readings> }, dense: { start: { lit: '.5' }, readings: { order: 'dense' } as unknown as Partial<Readings> } },
  ask: { ticks: ENT.T, every: ENT.every, seeds: ENT.seeds }, needs: [], measure: entropy,
  calibrate: [{ name: '/c alone recurs', world: { rules: ['/c'], ask: { ticks: 16, every: 1, seeds: 1 } }, expect: m => { const rs = m.rows, a = rs[0].S, z = rs.find(r => r.tick === 16)!.S, mid = Math.max(...rs.map(r => r.S))
    return { ok: Math.abs(z - a) < 1e-9 && mid !== a, says: `/c alone from the half start: D ${a.toFixed(1)} at tick 0, ${mid.toFixed(1)} at most between, ${z.toFixed(1)} at tick 16 (every ray back: equal wanted)`, value: z - a } } }],
  judge(m, _t, theory, more) {
    const arms = [['half the box lit', m], ['lit on +x headings only', more.heading], ['all lit .5', more.dense]] as const, rs = arms.filter(([, x]) => x).map(([n, x]) => ({ n, ...entOf(x!) }))
    const ok = rs.map(r => r.rise <= 3 * r.sd + 1e-9)
    const line = (r: typeof rs[0], i: number) => `${r.n}: D ${r.start.toFixed(0)} → ${r.end.toFixed(0)} ± ${r.sd.toFixed(0)} (lit ${pct(r.mean[0].lit)} → ${pct(r.mean.at(-1)!.lit)}), least ${r.least.toFixed(0)}, its largest rise above its running least ${r.rise.toFixed(0)} by tick ${r.riseAt}${ok[i] ? '' : ' - past its settled fluctuation'}`
    // a coarse D may ring (W35): a rise past the noise is partial where D still falls most of the way from every start, fails where it ends above its start
    const falls = rs.every(r => r.end <= r.start / 2), state = falls ? 'partial' : 'unknown'
    return { state, value: Math.max(...rs.map(r => r.rise / Math.max(1e-9, r.sd))),
      says: `${theory} on the rays, a box of 16 joined, 64 cells of 4³, D the cells' lit shares by way against the settled share ρ∞ ${pct(rs[0].rinf)} (Σ n [ρ ln(ρ/ρ∞) + (1 − ρ) ln((1 − ρ)/(1 − ρ∞))], the Markov H-theorem's relative entropy, coarse; the critic's W35), the mean of ${ENT.seeds} seeds, ${ENT.T} ticks: ${rs.map(line).join('; ')}. ${ok.every(Boolean) ? 'From every start D falls to its settled value and does not climb back past its noise' : falls ? `From every start D falls by ${pct(1 - Math.max(...rs.map(r => r.end / r.start)))} or more, but climbs back past its noise on the way (${rs.filter((_, i) => !ok[i]).map(r => `${r.n} by ${r.rise.toFixed(0)}, ${(r.rise / Math.max(1e-9, r.sd)).toFixed(0)}× its late spread`).join('; ')}): a ring, or the coarse cells\' blind spot` : 'D ends above where it began from some start'}. A coarse marginal can ring without the full state's H-theorem breaking (the cells see only shares; the critic's W37), so this observable cannot give holds or fails, only how far D falls and how much it rings; the +x start, which overshoots ρ∞, is the one that rings`,
      overlay: { kind: 'curve', x: rs[0].mean.map(x => x.t), y: rs[0].mean.map(x => x.S), ys: rs.slice(1).map(r => ({ name: r.n, y: r.mean.map(x => x.S) })), law: [{ name: 'never rising', x: rs[0].mean.map(x => x.t), y: rs[0].mean.map((_, i) => Math.min(...rs[0].mean.slice(0, i + 1).map(x => x.S))) }], xlabel: 'ticks', ylabel: 'coarse relative entropy D' } }
  },
}
/**
 * Gallavotti–Cohen under a held gradient (thermo.fluctuation-theorem): on the rays, a bar 32 × 4 × 4, open in x, joined in y and z;
 * the plane at its −x end held lit on every way each tick, the +x end held dark. Past 200 ticks the net count of rays across the
 * middle plane (each tick, rays there on a +x-leaning way less those on a −x-leaning one: /c moves every ray one point), summed
 * over windows of τ 2, 4 and 8 ticks, 6000 ticks, 2 seeds. The fluctuation theorem: ln P(J_τ = j)/P(J_τ = −j) = A j, a line through
 * 0, its slope A the same at every τ (the affinity; what a window adds is the current, not the law). Read where both j and −j were
 * seen 5 times or more. Calibrated: /c alone (no vacuum), the held end alone sends its +x-leaning ways' rays straight through: J a
 * tick is 6 ways × 16 points = 96, never less.
 */
const GC = { T: 5000, settle: 200, taus: [2, 4, 8], seeds: 4 }
function fluct(setup0: Setup, ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = [], T = ask.ticks ?? GC.T
  for (let k = 0; k < (ask.seeds ?? GC.seeds); k++) {
    const total = GC.settle + T + 1, hold: Event[] = []
    for (let t = 0; t < total; t++) hold.push({ tick: t, edit: { do: 'light', points: { where: 'step(-14.9 - x)' }, ways: '1', polarity: 1 } } as Event, { tick: t, edit: { do: 'darken', points: { where: 'step(x - 14.9)' }, ways: '1' } } as Event)
    const w = made({ ...setup0, events: [...setup0.events, ...hold], seed: (setup0.seed + k * 7919) | 0 }, 'rays', false, { card: false }) as World, s = w.space, W = s.W, P = s.P, O = s.offset
    const xs = [...new Set([...Array(P).keys()].map(n => s.at[n * 3]))], mid = xs.reduce((u, x) => Math.abs(x) < Math.abs(u) ? x : u, Infinity), plane = [...Array(P).keys()].filter(n => s.at[n * 3] === mid)
    w.run(GC.settle)
    for (let t = 0; t < T; t++) { w.run(1); let j = 0; for (const n of plane) for (let d = 0; d < W; d++) if (w.of.active[n * W + d]) j += Math.sign(O[d * 3]); rows.push({ seed: k, tick: t, j }) }
  }
  return ran(rows, t0, 'rays')
}
const gcOf = (m: Measured, only?: number) => GC.taus.map(tau => { const hist = new Map<number, number>(); let n = 0, sum = 0
  for (const k of new Set(m.rows.map(r => r.seed))) { if (only !== undefined && k !== only) continue; const js = m.rows.filter(r => r.seed === k).map(r => r.j); for (let i = 0; i + tau <= js.length; i += tau) { let J = 0; for (let q = 0; q < tau; q++) J += js[i + q]; hist.set(J, (hist.get(J) ?? 0) + 1); n++; sum += J } }
  const pts = [...hist.keys()].filter(j => j > 0 && (hist.get(j) ?? 0) >= 5 && (hist.get(-j) ?? 0) >= 5).map(j => ({ j, y: Math.log(hist.get(j)! / hist.get(-j)!), w: 1 / (1 / hist.get(j)! + 1 / hist.get(-j)!) }))
  // weighted least squares through 0: A = Σ w j y / Σ w j², SE 1/√(Σ w j²); the line's χ² per point
  const sjj = pts.reduce((u, p) => u + p.w * p.j * p.j, 0), A = sjj ? pts.reduce((u, p) => u + p.w * p.j * p.y, 0) / sjj : NaN, se = sjj ? 1 / Math.sqrt(sjj) : NaN, chi = pts.length > 1 ? pts.reduce((u, p) => u + p.w * (p.y - A * p.j) ** 2, 0) / (pts.length - 1) : NaN
  const neg = [...hist.entries()].filter(([j]) => j < 0).reduce((u, [, c]) => u + c, 0) / Math.max(1, n)
  return { tau, A, se, chi, pts, mean: sum / Math.max(1, n) / tau, neg, n } })
const gcTest: Test = {
  version: 2, minutes: 40, world: { space: { geometry: 'EVEN24', size: [32, 4, 4], ends: ['open', 'closed', 'closed'] }, start: { lit: '.197869' } }, charged: { start: { charge: 'sign(mod(y, 2) - .5)' } },
  // a wider bar (the critic's W35: lanes in a 4 × 4 cross-section the vacuum keeps relit could fix a seed's current)
  also: { wide: { space: { geometry: 'EVEN24', size: [32, 8, 8], ends: ['open', 'closed', 'closed'] } } },
  ask: { ticks: GC.T, seeds: GC.seeds }, needs: [], measure: fluct,
  calibrate: [{ name: '/c alone: the held end streams through', world: { rules: ['/c'], start: {}, ask: { ticks: 200, seeds: 1 } }, expect: m => { const js = m.rows.map(r => r.j), lo = Math.min(...js), hi = Math.max(...js)
    return { ok: lo === 96 && hi === 96, says: `J a tick from ${lo} to ${hi} over ${js.length} ticks (96 wanted, every tick)`, value: lo } } }],
  judge(m, _t, theory, more) {
    // each seed on its own: the steady state is a seed's (seeds can settle to different currents, which pooled would be no one state)
    const seeds = [...new Set(m.rows.map(r => r.seed))], per = seeds.map(k => ({ k, g: gcOf(m, k) }))
    const cur = per.map(p => p.g[0].mean), cm = cur.reduce((u, v) => u + v, 0) / cur.length, cs = Math.sqrt(cur.reduce((u, v) => u + (v - cm) ** 2, 0) / Math.max(1, cur.length - 1))
    const judged = per.map(p => { const read = p.g.filter(x => x.pts.length >= 3 && Number.isFinite(x.A)); if (read.length < 2) return { ...p, z: NaN, linear: false, read }
      const [a, b] = read.slice(-2); return { ...p, z: Math.abs(a.A - b.A) / Math.hypot(a.se, b.se), linear: read.every(x => !(x.chi > 3)), read } })
    const ok = judged.filter(x => Number.isFinite(x.z)), line = (x: typeof judged[0]) => `seed ${x.k}: current ${x.g[0].mean.toFixed(2)} a tick, ${pct(x.g.at(-1)!.neg)} of τ ${x.g.at(-1)!.tau} windows backward, A ${x.g.map(y => Number.isFinite(y.A) ? `${y.A.toFixed(4)} ± ${y.se.toFixed(4)}` : '-').join(', ')} at τ ${GC.taus.join(', ')}${Number.isFinite(x.z) ? ` (τ ${x.read.at(-2)!.tau} and ${x.read.at(-1)!.tau} ${x.z.toFixed(1)}σ apart${x.linear ? '' : ', not a line in j'})` : ''}`
    const many = cs > 0 && Math.max(...cur) - Math.min(...cur) > 5 * Math.max(...per.map(p => { const js = m.rows.filter(r => r.seed === p.k).map(r => r.j), mu = js.reduce((u, v) => u + v, 0) / js.length; return Math.sqrt(js.reduce((u, v) => u + (v - mu) ** 2, 0) / js.length / (js.length / 8)) }))
    // stationary within a seed: its first half's current against its second's; and the seeds' spread, in a 4 × 4 and an 8 × 8 bar
    const halves = (x: Measured) => [...new Set(x.rows.map(r => r.seed))].map(k => { const js = x.rows.filter(r => r.seed === k).map(r => r.j), h = js.length >> 1, mu = (a: number[]) => a.reduce((u, v) => u + v, 0) / Math.max(1, a.length); return [mu(js.slice(0, h)), mu(js.slice(h))] })
    const hm = halves(m), hw = more.wide ? halves(more.wide) : [], drift = Math.max(...hm.map(([a, b]) => Math.abs(a - b) / Math.max(1, Math.abs(a + b) / 2)))
    const stat: Check = { name: 'plateau', ok: drift <= .1, says: `each seed's current, first half then second: ${hm.map(([a, b]) => `${a.toFixed(1)} → ${b.toFixed(1)}`).join(', ')} (${pct(drift)} at most; 10% wanted)`, value: drift }
    const wide = hw.length ? `. In a bar 8 × 8 across the seeds' currents a tick (per 16 points of the middle plane) are ${hw.map(([a, b]) => `${(a / 4).toFixed(1)} → ${(b / 4).toFixed(1)}`).join(', ')}: ${(() => { const c = hw.map(([a, b]) => (a + b) / 8), sp = Math.max(...c) - Math.min(...c), mu = c.reduce((u, v) => u + v, 0) / c.length, c4 = hm.map(([a, b]) => (a + b) / 2), s4 = Math.max(...c4) - Math.min(...c4), m4 = c4.reduce((u, v) => u + v, 0) / c4.length; return `their spread ${pct(sp / Math.abs(mu))} of their mean, against ${pct(s4 / Math.abs(m4))} in the 4 × 4 bar; each stationary within itself, so the seeds keep apart (broken ergodicity) where the spread is past what one seed\'s halves move` })()}` : ''
    const head = `${theory} on the rays, a bar held lit at one end and dark at the other, the net rays across its middle, ${GC.T} ticks a seed: ${judged.map(line).join('; ')}${many ? `. The seeds settle to different currents (${cur.map(c => c.toFixed(1)).join(', ')} a tick): the held gradient has more than one steady state, so each seed is judged on its own` : ''}${wide}`
    if (ok.length < 2) return { state: 'not measurable', value: NaN, checks: [stat], says: `${head}: too few seeds go backward often enough to read the ratio at two τ` }
    const pass = ok.filter(x => x.z <= 2 && x.linear).length, state = pass === ok.length ? 'holds' : pass > 0 ? 'partial' : 'fails', best = ok[0].read.at(-1)!
    return { state, value: Math.max(...ok.map(x => x.z)), checks: [stat],
      says: `${head}. In ${pass} of ${ok.length} seeds read, ln P(j)/P(−j) is a line in j with one slope at the two longest τ (the theorem: the affinity, the same at every τ)${ok.some(x => x.read.length >= 2 && Math.abs(x.read.at(-1)!.A) < Math.abs(x.read[0].A) * .7) ? '; where it is not, the slope falls with τ: at these τ the windows are not yet long against the current\'s correlation, or there is no one affinity' : ''}`,
      overlay: { kind: 'curve', x: best.pts.map(p => p.j), y: best.pts.map(p => p.y), law: [{ name: `A j, A ${best.A.toFixed(4)}`, x: best.pts.map(p => p.j), y: best.pts.map(p => best.A * p.j) }], xlabel: `net rays across the middle in τ ${best.tau} (seed ${ok[0].k})`, ylabel: 'ln P(j)/P(−j)' } }
  },
}
/**
 * A vacuum of charged rays must not screen (em.vacuum-screening; the critic's missing-tests.md 10): under XOR+XOR, the settled
 * vacuum's rays charged + and − on alternate columns (neutral), and a held dim source of charge + (b .05) at the middle of an open
 * box of 34, on the field, against its twin without the source (the same start). Read: the charge on each shell's rays, per point,
 * over ticks 100-160, less the twin's; times R², from R 3 to 10 (6 from the ends). Unscreened, what the source sends streams out
 * as 1/R²: R²q flat. A plasma screens: R²q falls as e^{−R/λ_D}. QED's vacuum runs only logarithmically. Fitted flat, and
 * Q e^{−R/λ}, both said. Calibrated: transport, trades and emission alone (/c, /S.1, /t: nothing made or lost, nothing meets):
 * R²q flat within 10%.
 */
const SCREEN = { n: 34, from: 100, T: 160, rmin: 3, margin: 6 }
const screenOf = (m: Measured, t: Measured, key: 'charge' | 'polarity' = 'charge') => { const rmax = SCREEN.n / 2 - 1 - SCREEN.margin, sh = (m.shells ?? []).filter(x => x.r >= SCREEN.rmin && x.r <= rmax)
  const rows = sh.map(x => { const y = t.shells?.find(z => Math.abs(z.r - x.r) < .3); return y ? { r: x.r, q: x[key] - y[key], y: (x[key] - y[key]) * x.r * x.r } : undefined }).filter((x): x is { r: number, q: number, y: number } => !!x)
  const mean = rows.reduce((u, x) => u + x.y, 0) / Math.max(1, rows.length), dev = Math.max(...rows.map(x => Math.abs(x.y / mean - 1)))
  const pos = rows.filter(x => x.y > 0), mx = pos.reduce((u, x) => u + x.r, 0) / Math.max(1, pos.length), my = pos.reduce((u, x) => u + Math.log(x.y), 0) / Math.max(1, pos.length)
  const k = pos.reduce((u, x) => u + (x.r - mx) * (Math.log(x.y) - my), 0) / Math.max(1e-12, pos.reduce((u, x) => u + (x.r - mx) ** 2, 0)), lam = k < 0 ? -1 / k : Infinity
  return { rows, mean, dev, lam, span: rows.length ? rows.at(-1)!.r - rows[0].r : 0 } }
const screenTest: Test = {
  version: 1, minutes: 300, world: { space: cube(SCREEN.n, 'open'), start: { lit: '.197869', charge: 'sign(mod(x, 2) - .5)' }, level: 'field', sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.05', polarity: '1', charge: '1' }] },
  twin: { sources: [] }, ask: { ticks: SCREEN.T, around: '0,0,0', from: SCREEN.from, level: 'field' }, needs: ['edges', 'matched', 'twin', 'plateau'],
  calibrate: [{ name: 'nothing made or lost', world: { rules: ['/c', '/S.1', '/t'] }, twin: { sources: [] }, expect: (a, b) => { if (!b) return { ok: false, says: 'no twin', value: NaN }; const x = screenOf(a, b)
    return { ok: x.rows.length >= 4 && x.dev <= .1, says: `transport, trades and emission alone: R²q ${x.rows.map(r => r.y.toPrecision(3)).join(', ')} at R ${x.rows.map(r => r.r.toFixed(1)).join(', ')}, ${pct(x.dev)} off one value (10% wanted)`, value: x.dev } } }],
  judge(m, t) {
    if (!t) return { state: 'unknown', says: 'no twin' }
    const x = screenOf(m, t); if (x.rows.length < 4) return { state: 'unknown', says: 'too few whole shells read' }
    const screened = Number.isFinite(x.lam) && x.lam < 2 * x.span && x.dev > .1
    return { state: x.mean > 0 && x.dev <= .1 ? 'holds' : screened ? 'fails' : 'partial', value: x.dev,
      says: `XOR+XOR on the field, a neutral charged vacuum and a dim + source, the charge on each shell's rays less the twin's, times R²: ${x.rows.map(r => r.y.toPrecision(3)).join(', ')} at R ${x.rows.map(r => r.r.toFixed(1)).join(', ')}; ${pct(x.dev)} off one value${Number.isFinite(x.lam) ? `, as e^{−R/λ} with λ ${x.lam.toFixed(1)} over a span of ${x.span.toFixed(1)}` : ', not falling'}: ${x.mean > 0 && x.dev <= .1 ? 'unscreened, the 1/R² of what streams out' : screened ? 'screened, as a plasma screens (Debye)' : 'neither flat nor a plain exponential'}`,
      overlay: { kind: 'curve', x: x.rows.map(r => r.r), y: x.rows.map(r => r.y), law: [{ name: 'unscreened (flat)', x: x.rows.map(r => r.r), y: x.rows.map(() => x.mean) }], xlabel: 'R', ylabel: 'R² × charge on the shell, less the twin' } }
  },
}
/** em.unscreened: the same harness on polarity - a neutral vacuum of + and − rays (alternate columns) and a dim + source, R² × the shell's polarity less the twin's. */
const polScreenTest: Test = {
  version: 1, minutes: 120, world: { space: cube(SCREEN.n, 'open'), start: { lit: '.197869', polarity: 'sign(mod(x, 2) - .5)' }, level: 'field', sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.05', polarity: '1' }] },
  twin: { sources: [] }, ask: { ticks: SCREEN.T, around: '0,0,0', from: SCREEN.from, level: 'field' }, needs: ['edges', 'matched', 'twin', 'plateau'],
  calibrate: [{ name: 'nothing made or lost', world: { rules: ['/c', '/S.1', '/t'] }, twin: { sources: [] }, expect: (a, b) => { if (!b) return { ok: false, says: 'no twin', value: NaN }; const x = screenOf(a, b, 'polarity')
    return { ok: x.rows.length >= 4 && x.dev <= .1, says: `transport, trades and emission alone: R²p ${x.rows.map(r => r.y.toPrecision(3)).join(', ')} at R ${x.rows.map(r => r.r.toFixed(1)).join(', ')}, ${pct(x.dev)} off one value (10% wanted)`, value: x.dev } } }],
  judge(m, t, theory) {
    if (!t) return { state: 'unknown', says: 'no twin' }
    const x = screenOf(m, t, 'polarity'); if (x.rows.length < 4) return { state: 'unknown', says: 'too few whole shells read' }
    const screened = Number.isFinite(x.lam) && x.lam < 2 * x.span && x.dev > .1
    return { state: x.mean > 0 && x.dev <= .1 ? 'holds' : screened ? 'fails' : 'partial', value: x.dev,
      says: `${theory} on the field, a neutral vacuum of + and − rays and a dim + source, the polarity on each shell's rays less the twin's, times R²: ${x.rows.map(r => r.y.toPrecision(3)).join(', ')} at R ${x.rows.map(r => r.r.toFixed(1)).join(', ')}; ${pct(x.dev)} off one value${Number.isFinite(x.lam) ? `, as e^{−R/λ} with λ ${x.lam.toFixed(1)} over a span of ${x.span.toFixed(1)}` : ', not falling'}: ${x.mean > 0 && x.dev <= .1 ? 'unscreened, the 1/R² of what streams out' : screened ? 'screened: the vacuum\'s pairs take it up within λ' : 'neither one value nor a clean fall'}`,
      overlay: { kind: 'curve', x: x.rows.map(r => r.r), y: x.rows.map(r => r.y), law: [{ name: 'unscreened (flat)', x: x.rows.map(r => r.r), y: x.rows.map(() => x.mean) }], xlabel: 'R', ylabel: 'R² × polarity on the shell, less the twin' } }
  },
}
/**
 * Transport through a bar between two reservoirs (matter.diffusion, matter.conductors, thermo.onsager): on the rays, a bar L × 8 × 8,
 * open in x, joined in y and z. Each tick the plane at each end is re-lit as a reservoir: every way lit with the reservoir's chance,
 * its heading uniform (so no current is imposed: the critic's W38 - holding an end's +x ways lit forced a laminar beam, every +x way
 * lit and every −x dark), with the reservoir's polarity (+, −, or either at even odds) and charge. Past 300 ticks, 1500 ticks a seed,
 * 4 seeds: through the middle plane each tick the net rays (on a +x-leaning way less a −x-leaning one: /c moves every ray one point a
 * tick), and the net polarity and charge they carry. Every law read so has a seeds-agree check (W35/W37): the seeds' mean currents
 * within their 100-tick-block errors of one another.
 */
type End = { rho: number, polarity?: 'mixed' | 1 | -1, charge?: 1 | -1 | 0 }
const BAR = { settle: 300, T: 1500, seeds: 8, block: 100, rho: .197869, delta: .1 }
function bar(setup0: Setup, ask: Ask): Measured {
  const t0 = Date.now(), r0 = setup0.readings as { left?: End, right?: End }, left = r0.left ?? { rho: BAR.rho + BAR.delta, polarity: 'mixed' }, right = r0.right ?? { rho: BAR.rho - BAR.delta, polarity: 'mixed' }, rows: Row[] = [], T = ask.ticks ?? BAR.T, settle = ask.settle ?? BAR.settle
  for (let k = 0; k < (ask.seeds ?? BAR.seeds); k++) {
    const w = made({ ...setup0, seed: (setup0.seed + k * 7919) | 0 }, 'rays', false, { card: false }) as World, s = w.space, W = s.W, P = s.P, O = s.offset
    const xs = [...new Set([...Array(P).keys()].map(n => s.at[n * 3]))], mid = xs.reduce((u, x) => Math.abs(x) < Math.abs(u) ? x : u, Infinity), plane = [...Array(P).keys()].filter(n => s.at[n * 3] === mid)
    // the end planes by the points' own extent (EVEN24's x runs −L/2 … L/2 − 1: a threshold at ± (L/2 − .6) found no +x plane)
    const x0 = Math.min(...xs), x1 = Math.max(...xs), ends = [[[...Array(P).keys()].filter(n => s.at[n * 3] === x0), left], [[...Array(P).keys()].filter(n => s.at[n * 3] === x1), right]] as const
    const pol = w.of.polarity as ArrayLike<number> & { [i: number]: number } | undefined, chg = w.of.charge as ArrayLike<number> & { [i: number]: number } | undefined
    let h = (2166136261 ^ (k * 977)) >>> 0; const coin = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296 }
    const refill = () => { for (const [pts, e] of ends) for (const n of pts) for (let d = 0; d < W; d++) { const r = n * W + d, on = coin() < e.rho; w.of.active[r] = on ? 1 : 0
      if (pol) pol[r] = on ? (e.polarity === 'mixed' || e.polarity === undefined ? (coin() < .5 ? 1 : -1) : e.polarity) : 0; if (chg) chg[r] = on ? (e.charge ?? 0) : 0 } }
    // the ends re-imposed AFTER the rules run each tick (the coordinator 2026-12-28: before, a tick's rules moved them off their target), so
    // what the interior sees at each tick's start is the reservoir's density and isotropy
    refill(); for (let t = 0; t < settle; t++) { w.run(1); refill() }
    // the lit share a way along the bar, plane by plane (the reservoirs' own planes first and last), read every 10 ticks: whether the ends sit at ρ∞ ± δ
    // and plane by plane the net rays leaning +x (the current there) and /2's creation at its points (World made), a point a tick: in a steady
    // bar a plane's current less the one before it is what the slab between makes less what it takes (the reaction-current reading, tested)
    const xsSorted = [...xs].sort((u, v) => u - v), planeOf = new Map(xsSorted.map((x, i) => [x, i])), NP = xsSorted.length, prof = new Float64Array(NP), cnt = new Float64Array(NP), jx = new Float64Array(NP), cx = new Float64Array(NP), pts = new Float64Array(NP); let reads = 0
    const made0 = Float64Array.from(w.of.made as ArrayLike<number>); for (let n = 0; n < P; n++) pts[planeOf.get(s.at[n * 3])!]++
    for (let t = 0; t < T; t++) { w.run(1); refill(); let j = 0, jp = 0, jq = 0
      for (let n = 0; n < P; n++) { const i = planeOf.get(s.at[n * 3])!; for (let d = 0; d < W; d++) if (w.of.active[n * W + d]) jx[i] += Math.sign(O[d * 3]) }
      for (const n of plane) for (let d = 0; d < W; d++) { const r = n * W + d; if (!w.of.active[r]) continue; const sg = Math.sign(O[d * 3]); j += sg; if (pol) jp += sg * pol[r]; if (chg) jq += sg * chg[r] }
      if (t % 10 === 0) { reads++; for (let n = 0; n < P; n++) { const i = planeOf.get(s.at[n * 3])!; let a = 0; for (let d = 0; d < W; d++) a += w.of.active[n * W + d] ? 1 : 0; prof[i] += a / W; cnt[i]++ } }
      rows.push({ seed: k, tick: t, j, jp, jq, points: plane.length }) }
    for (let n = 0; n < P; n++) cx[planeOf.get(s.at[n * 3])!] += (w.of.made[n] as number) - made0[n]
    rows.push({ seed: k, tick: -1, profile: 1, ...Object.fromEntries([...prof].map((v, i) => [`n${i}`, v / Math.max(1, cnt[i])])), ...Object.fromEntries([...jx].map((v, i) => [`j${i}`, v / pts[i] / T])), ...Object.fromEntries([...cx].map((v, i) => [`c${i}`, v / pts[i] / T])), planes: NP } as unknown as Row)
  }
  return ran(rows, t0, 'rays')
}
/** A current's mean a tick through the middle plane, per point of it, seed by seed with its 100-tick-block error, and whether the seeds agree. */
const profOf = (m: Measured, key = 'n') => { const ps = m.rows.filter(r => r.profile), n = ps[0]?.planes ?? 0; return Array.from({ length: n }, (_, i) => ps.reduce((u, r) => u + (r[`${key}${i}`] ?? NaN), 0) / Math.max(1, ps.length)) }
const barOf = (m: Measured, key: 'j' | 'jp' | 'jq') => { const seeds = [...new Set(m.rows.filter(r => !r.profile).map(r => r.seed))], per = seeds.map(k => { const xs = m.rows.filter(r => r.seed === k && !r.profile).map(r => r[key] / r.points), B = Math.floor(xs.length / BAR.block)
    const bm = Array.from({ length: B }, (_, b) => xs.slice(b * BAR.block, (b + 1) * BAR.block).reduce((u, v) => u + v, 0) / BAR.block), mu = bm.reduce((u, v) => u + v, 0) / Math.max(1, B)
    return { mu, se: B > 1 ? Math.sqrt(bm.reduce((u, v) => u + (v - mu) ** 2, 0) / (B - 1) / B) : NaN } })
  const mu = per.reduce((u, x) => u + x.mu, 0) / Math.max(1, per.length), se = per.length > 1 ? Math.sqrt(per.reduce((u, x) => u + (x.mu - mu) ** 2, 0) / (per.length - 1) / per.length) : NaN
  const chi = per.reduce((u, x) => u + (x.mu - mu) ** 2 / Math.max(1e-30, x.se * x.se), 0) / Math.max(1, per.length - 1)
  return { per, mu, se, chi, agree: per.length > 1 && chi <= 3 } }
const seedsAgree = (name: string, xs: ReturnType<typeof barOf>[]): Check => ({ name: 'seeds' as CheckName, ok: xs.every(x => x.agree), value: Math.max(...xs.map(x => x.chi)),
  says: `the seeds agree on ${name} (each seed's mean current within its block errors of the others: χ² a seed ${xs.map(x => x.chi.toFixed(1)).join(', ')}, 3 at most wanted; seed means ${xs.map(x => x.per.map(p => p.mu.toFixed(3)).join('/')).join('; ')})` })
const barWorld = (L: number) => ({ space: { geometry: 'EVEN24', size: [L, 8, 8], ends: ['open', 'closed', 'closed'] } as NonNullable<Preset['space']> })
const barCal = (key: 'j' | 'jq', want: (l: End, r: End) => number, what: string, ends?: { left: End, right: End }): Calibration => ({ name: '/c alone: each reservoir streams straight', world: { rules: ['/c'], start: {}, ask: { ticks: 400, settle: 40, seeds: 1 } as Partial<Ask>, ...(ends ? { readings: ends as unknown as Partial<Readings> } : {}) },
  expect: m => { const x = barOf(m, key), l = ends?.left ?? { rho: BAR.rho + BAR.delta, polarity: 'mixed' as const }, r = ends?.right ?? { rho: BAR.rho - BAR.delta, polarity: 'mixed' as const }, w = want(l, r)
    return { ok: Math.abs(x.mu - w) <= 3 * Math.max(x.per[0]?.se ?? 0, 1e-3), says: `${what} per point a tick ${x.mu.toFixed(4)} ± ${(x.per[0]?.se ?? NaN).toFixed(4)} (${w.toFixed(4)} wanted: the reservoirs' +x- and −x-leaning ways carried straight, 6 (ρ_left − ρ_right))`, value: x.mu } } })
/** Fick: a bar between reservoirs at ρ∞ ± δ, at L 16 and 32: J = D Δn / L, so the shorter bar carries twice the current. */
const POL_ENDS = { left: { rho: BAR.rho, polarity: 1 }, right: { rho: BAR.rho, polarity: -1 } } as unknown as Partial<Readings>
const fickTest: Test = {
  // Fick needs a conserved density (the critic's W40): where the rays carry polarity, its current between reservoirs at ρ∞ held + and −;
  // the rays themselves are made and taken (/1, /2), so their gradient is screened by reaction: read as the vacuum's screening length ℓ
  version: 5, minutes: 90, world: { ...barWorld(32), start: { lit: '.197869' } },
  also: { short: barWorld(16), polarity: { readings: POL_ENDS }, 'polarity short': { ...barWorld(16), readings: POL_ENDS } }, ask: { ticks: BAR.T, settle: BAR.settle, seeds: BAR.seeds } as Ask, needs: ['seeds' as CheckName], measure: bar,
  calibrate: [barCal('j', (l, r) => 6 * (l.rho - r.rho), 'net rays')],
  judge(m, _t, theory, more) {
    const a = barOf(m, 'j'), b = more.short ? barOf(more.short, 'j') : undefined; if (!b) return { state: 'unknown', says: 'no short bar' }
    const pr = profOf(m), endOff = Math.max(Math.abs(pr[0] / (BAR.rho + BAR.delta) - 1), Math.abs(pr.at(-1)! / (BAR.rho - BAR.delta) - 1))
    const held: Check = { name: 'seeds' as CheckName, ok: endOff <= .01, says: `the reservoirs hold: their planes read ${pr[0].toFixed(4)} and ${pr.at(-1)!.toFixed(4)} a way after each tick's re-imposing (${(BAR.rho + BAR.delta).toFixed(4)} and ${(BAR.rho - BAR.delta).toFixed(4)} set, ${pct(endOff)} off; 1% wanted)`, value: endOff }
    // the screening length: how fast the reservoir's excess falls into the bar, from each end over its first four planes (log |n − n_mid| against the plane)
    const mid = pr[pr.length >> 1], fall = (xs: number[]) => { const d = xs.map(v => v - mid), ok0 = d.every(v => Math.sign(v) === Math.sign(d[0]) && v !== 0); const k = ok0 ? slopeOf(d.map((_, i) => i), d.map(v => Math.log(Math.abs(v)))) : NaN; return k < 0 ? -1 / k : NaN }
    const ellL = fall(pr.slice(0, 4)), ellR = fall(pr.slice(-4).reverse()), J = profOf(m, 'j'), C = profOf(m, 'c'), div = J.slice(1).map((v, i) => v - J[i]), pick = (xs: number[]) => xs.filter((_, i, a0) => i < 3 || i >= a0.length - 3 || i === a0.length >> 1).map(v => v.toFixed(3)).join(', ')
    const rays = `the rays between reservoirs at ρ∞ ± ${BAR.delta} (re-lit after each tick, headings uniform): through the middle ${a.mu.toFixed(4)} ± ${a.se.toFixed(4)} a point a tick at L 32 and ${b.mu.toFixed(4)} ± ${b.se.toFixed(4)} at L 16; the lit share plane by plane ${pick(pr)}, the reservoirs' excess falling into the bar over ℓ ${Number.isFinite(ellL) ? ellL.toFixed(2) : '-'} planes from the dense end and ${Number.isFinite(ellR) ? ellR.toFixed(2) : '-'} from the sparse (the vacuum's density screening length: creation and annihilation heal a density back to ρ∞); plane by plane the current ${pick(J)}, its rise across each slab ${pick(div)}, and /2's creation a point a tick ${pick(C)}`
    const p = more.polarity, q = more['polarity short']
    if (!carries(theory, 'polarity') || !p || !q) return { state: 'not measurable', value: Number.isFinite(ellL) ? ellL : NaN, checks: [held], says: `${theory} carries no conserved density for Fick's law: its rays are made and taken. Read instead, ${rays}` }
    const pa = barOf(p, 'jp'), pb = barOf(q, 'jp'), ratio = pb.mu / pa.mu, rse = Math.abs(ratio) * Math.hypot(pa.se / pa.mu, pb.se / pb.mu), ok = Math.abs(ratio - 2) <= Math.max(.4, 2 * rse), carried = pa.mu > 3 * pa.se && pb.mu > 3 * pb.se
    return { state: !carried ? 'fails' : ok ? 'holds' : Math.abs(ratio - 2) <= 1 ? 'partial' : 'fails', value: ratio, checks: [seedsAgree('the polarity current', [pa, pb]), held],
      says: `${theory} on the rays, polarity (kept by every rule) between reservoirs at ρ∞ held + at one end and − at the other: its net current through the middle ${pa.mu.toFixed(4)} ± ${pa.se.toFixed(4)} a point a tick at L 32 and ${pb.mu.toFixed(4)} ± ${pb.se.toFixed(4)} at L 16, ratio ${ratio.toFixed(2)} ± ${rse.toFixed(2)} (Fick's J = D Δp/L: 2). Beside it, ${rays}`,
      overlay: { kind: 'bars', names: ['L 32', 'L 16'], y: [pa.mu, pb.mu], expect: [pa.mu, 2 * pa.mu], ylabel: 'net polarity through the middle, per point a tick' } }
  },
}
/** Ohm: a bar between reservoirs at ρ∞, charge + at the −x end and − at the +x end, at L 16 and 32: J_q = σ ΔV / L. */
const ohmTest: Test = {
  version: 4, minutes: 45, world: { ...barWorld(32), start: { lit: '.197869', charge: 'sign(mod(x, 2) - .5)' }, readings: { left: { rho: BAR.rho, polarity: 'mixed', charge: 1 }, right: { rho: BAR.rho, polarity: 'mixed', charge: -1 } } as unknown as Partial<Readings> },
  also: { short: barWorld(16) }, ask: { ticks: BAR.T, settle: BAR.settle, seeds: BAR.seeds } as Ask, needs: ['seeds' as CheckName], measure: bar,
  // charged rays are steered by the polarities about them even under /c alone, so the harness is calibrated on uncharged reservoirs: the rays stream straight and carry no charge
  calibrate: [(c => ({ ...c, expect: (m: Measured, _t?: Measured) => { const r = (c.expect as (a: Measured, b?: Measured) => unknown)(m) as { ok: boolean, says: string, value: number }, q = Math.max(...m.rows.filter(x => !x.profile).map(x => Math.abs(x.jq))); return { ...r, ok: r.ok && q === 0, says: `${r.says}; the charge they carry through the middle at most ${q} (0 wanted)` } } }))(barCal('j', (l, r) => 6 * (l.rho - r.rho), 'uncharged, net rays', { left: { rho: BAR.rho + BAR.delta, polarity: 'mixed', charge: 0 }, right: { rho: BAR.rho - BAR.delta, polarity: 'mixed', charge: 0 } }))],
  judge(m, _t, theory, more) {
    const a = barOf(m, 'jq'), b = more.short ? barOf(more.short, 'jq') : undefined, n = barOf(m, 'j'); if (!b) return { state: 'unknown', says: 'no short bar' }
    const ratio = b.mu / a.mu, rse = Math.abs(ratio) * Math.hypot(a.se / a.mu, b.se / b.mu), ok = Math.abs(ratio - 2) <= Math.max(.4, 2 * rse), carried = a.mu > 3 * a.se && b.mu > 3 * b.se
    return { state: !carried ? 'fails' : ok ? 'holds' : Math.abs(ratio - 2) <= 1 ? 'partial' : 'fails', value: ratio, checks: [seedsAgree('the net charge', [a, b])],
      says: `${theory} on the rays, a bar 8 × 8 across between reservoirs at ρ∞, charge + at one and − at the other (headings uniform): the net charge through its middle, per point a tick, ${a.mu.toFixed(4)} ± ${a.se.toFixed(4)} at L 32 and ${b.mu.toFixed(4)} ± ${b.se.toFixed(4)} at L 16, ratio ${ratio.toFixed(2)} ± ${rse.toFixed(2)} (Ohm's J = σ ΔV/L: 2)${carried ? '' : ': no charge current past 3 SE - the bar does not conduct'}; the net rays meanwhile ${n.mu.toFixed(4)} ± ${n.se.toFixed(4)} (0 by symmetry)`,
      overlay: { kind: 'bars', names: ['L 32', 'L 16'], y: [a.mu, b.mu], expect: [a.mu, 2 * a.mu], ylabel: 'net charge through the middle, per point a tick' } }
  },
}
/** Onsager: the cross coefficients. A density gradient (reservoirs at ρ∞ ± δ, polarity either at even odds) drives a polarity current L_pn;
 *  a polarity gradient (both at ρ∞, + at one and − at the other) drives a ray current L_np. Each over its own force. */
const onsagerTest: Test = {
  version: 4, minutes: 45, world: { ...barWorld(32), start: { lit: '.197869' } },
  also: { 'polarity gradient': { readings: { left: { rho: BAR.rho, polarity: 1 }, right: { rho: BAR.rho, polarity: -1 } } as unknown as Partial<Readings> } },
  ask: { ticks: BAR.T, settle: BAR.settle, seeds: BAR.seeds } as Ask, needs: ['seeds' as CheckName], measure: bar,
  calibrate: [barCal('j', (l, r) => 6 * (l.rho - r.rho), 'net rays')],
  judge(m, _t, theory, more) {
    const pg = more['polarity gradient']; if (!pg) return { state: 'unknown', says: 'no polarity gradient' }
    const nn = barOf(m, 'j'), pn = barOf(m, 'jp'), pp = barOf(pg, 'jp'), np = barOf(pg, 'j'), dn = 2 * BAR.delta, dp = 2 * BAR.rho, Lpn = { mu: pn.mu / dn, se: pn.se / dn }, Lnp = { mu: np.mu / dp, se: np.se / dp }
    const z = Math.abs(Lpn.mu - Lnp.mu) / Math.hypot(Lpn.se, Lnp.se), trivial = Math.abs(Lpn.mu) < 3 * Lpn.se && Math.abs(Lnp.mu) < 3 * Lnp.se
    // a polarity gradient held as + at one end and − at the other is a density gradient too: + rays reaching the held − end are taken (/M.1),
    // so the bar empties toward it; a ray current there is that, not a cross effect - the force is not clean, so the ratio is not read
    const mixed = Math.abs(np.mu) > 3 * np.se
    return { state: mixed ? 'not measurable' : z <= 2 ? (trivial ? 'partial' : 'holds') : 'fails', value: z, checks: [seedsAgree('the currents', [nn, pn, pp, np])],
      says: `${theory} on the rays, a bar 32 × 8 × 8: under a density gradient the rays flow ${nn.mu.toFixed(4)} ± ${nn.se.toFixed(4)} and carry polarity ${pn.mu.toFixed(4)} ± ${pn.se.toFixed(4)} (L_pn); under a polarity gradient polarity flows ${pp.mu.toFixed(4)} ± ${pp.se.toFixed(4)} and the rays ${np.mu.toFixed(4)} ± ${np.se.toFixed(4)} (over their forces, Δn ${(2 * BAR.delta).toFixed(2)} and Δp ${(2 * BAR.rho).toFixed(2)}: L_pn ${Lpn.mu.toFixed(4)}, L_np ${Lnp.mu.toFixed(4)}). ${mixed ? 'The rays flow under the polarity gradient, but a + end facing a held − end is also a sink of rays there (opposite polarities meeting are taken, /M.1): the arm drives density as well, so its ray current is not L_np and the reciprocity is not read; a clean polarity force needs ends that hold polarity without taking rays' : `The cross coefficients are ${z.toFixed(1)}σ apart`}${!mixed && trivial ? ', both zero within 3 SE: symmetric, but only as the rules\' + ↔ − symmetry makes them, not a test of Onsager\'s reciprocity' : ''}`,
      overlay: { kind: 'bars', names: ['L_pn', 'L_np'], y: [Lpn.mu, Lnp.mu], expect: [Lpn.mu, Lpn.mu], ylabel: 'cross current over its force, per point a tick' } }
  },
}
/**
 * More vacuum near mass (matter.more-vacuum-near-mass; the user's own picture, memory more-vacuum-near-mass; the critic's W36 saw 2284
 * at r < 2 against 1808-1955 further out on one seed): on the rays, a box of 16 with its ends joined, a held dim body at the middle,
 * b .01, .02 and .04, against the same world without it, 8 seeds each (common seeds: the body's run and its twin share the draws).
 * The room a point holds is its hub's density (a folded point's room is its hub's, spec/answers.md §7), read every 10 ticks over
 * 120-240 (past the fold transient) in shells of 1 about the body. Excess(r) = room with the body less without, its standard error
 * over seeds. Read: the excess near (r < 2) and its sign, its range (the farthest shell where it stands 2 SE clear of 0), and how
 * the near excess scales with b (the log-log slope; the user's fit to SPARC wanted √M). Calibrated: /c alone, nothing folds or grows,
 * so the room is 1 everywhere with and without the body: excess 0 exactly.
 */
const ROOM = { bs: ['.01', '.02', '.04'], seeds: 8, from: 120, to: 240, every: 10, shells: 7 }
function roomNear(setup0: Setup, ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = [], bs = (setup0.readings as { bs?: string[] }).bs ?? ROOM.bs, to = ask.ticks ?? ROOM.to, from = Math.min(ROOM.from, Math.floor(to / 2))
  const profile = (one: Setup) => { const w = made(one, 'rays', false, { card: false }) as World, s = w.space, P = s.P, L = one.space.size, o = s.index('0,0,0')
    const root = (n: number) => { let k = n; for (let i = 0; i < 64 && w.of.into[k] >= 0; i++) k = w.of.into[k]; return k }
    const shell = Int32Array.from({ length: P }, (_, n) => Math.floor(Math.hypot(...[0, 1, 2].map(i => { const v = s.at[n * 3 + i] - s.at[o * 3 + i]; return v - L[i] * Math.round(v / L[i]) }))))
    const sum = new Float64Array(ROOM.shells), cnt = new Float64Array(ROOM.shells), gross = new Float64Array(ROOM.shells), pts = new Float64Array(ROOM.shells)
    w.run(from); const m0 = Float64Array.from(w.of.made as ArrayLike<number>)
    for (let t = from; t <= to; t += ROOM.every) { if (t > from) w.run(ROOM.every); for (let n = 0; n < P; n++) { const k = shell[n]; if (k < ROOM.shells) { sum[k] += w.of.density[root(n)]; cnt[k]++ } } }
    // the user's vacuum: gross creation, /2's events at each point (made counts every one, kept or returned), a point a tick
    for (let n = 0; n < P; n++) { const k = shell[n]; if (k < ROOM.shells) { gross[k] += (w.of.made[n] as number) - m0[n]; pts[k]++ } }
    return { room: [...sum].map((v, k) => v / Math.max(1, cnt[k])), made: [...gross].map((v, k) => v / Math.max(1, pts[k]) / (to - from)) } }
  for (let k = 0; k < (ask.seeds ?? ROOM.seeds); k++) { const seed = (setup0.seed + k * 7919) | 0, base = profile({ ...setup0, sources: [], seed })
    for (const b of bs) { const with_ = profile({ ...setup0, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: b }], seed }); with_.room.forEach((v, r) => rows.push({ seed: k, b: Number(b), r, room: v, twin: base.room[r], excess: v - base.room[r], made: with_.made[r], madeTwin: base.made[r], extra: with_.made[r] - base.made[r] })) } }
  return ran(rows, t0, 'rays')
}
const roomOf = (m: Measured, key: 'excess' | 'extra' = 'excess') => [...new Set(m.rows.map(r => r.b))].map(b => { const by = Array.from({ length: ROOM.shells }, (_, r) => { const xs = m.rows.filter(q => q.b === b && q.r === r).map(q => q[key]), mu = xs.reduce((u, v) => u + v, 0) / Math.max(1, xs.length)
    const tw = m.rows.filter(q => q.b === b && q.r === r).map(q => key === 'excess' ? q.twin : q.madeTwin), tm = tw.reduce((u, v) => u + v, 0) / Math.max(1, tw.length)
    return { r, mu, se: xs.length > 1 ? Math.sqrt(xs.reduce((u, v) => u + (v - mu) ** 2, 0) / (xs.length - 1) / xs.length) : NaN, twin: tm } })
  const near = { mu: (by[0].mu + by[1].mu) / 2, se: Math.hypot(by[0].se, by[1].se) / 2 }, range = by.filter(x => Math.abs(x.mu) > 2 * x.se).map(x => x.r).reduce((u, v) => Math.max(u, v), -1)
  return { b, by, near, range } })
const roomTest: Test = {
  // XOR+XOR's vacuum rays charged (else it is XOR's to the digit, the critic's W13/W34: both read the same numbers on 12-28)
  version: 2, minutes: 40, world: { space: cube(16), start: { lit: '.197869' } }, charged: { start: { charge: 'sign(mod(x, 2) - .5)' } }, ask: { ticks: ROOM.to, seeds: ROOM.seeds }, needs: [], measure: roomNear,
  calibrate: [{ name: '/c alone: nothing made, room 1', world: { rules: ['/c'], ask: { ticks: 40, seeds: 1 }, readings: { bs: ['.04'] } as unknown as Partial<Readings> }, expect: m => { const off = Math.max(...m.rows.map(r => Math.abs(r.excess) + Math.abs(r.made) + Math.abs(r.madeTwin))), one = m.rows.every(r => r.twin === 1)
    return { ok: off === 0 && one, says: `nothing folds, grows or is made: room and creation differ by at most ${off}, and the twin's room is ${one ? '1 at every shell' : 'not 1'}`, value: off } } }],
  judge(m, _t, theory) {
    // the user's vacuum is the rayless vacuum's growth, gross (the critic's W38): judged on /2's events a point a tick; room (the net store) said beside it
    const read = (key: 'extra' | 'excess') => { const rs = roomOf(m, key), sig = rs.map(x => x.near.mu / Math.max(1e-30, x.near.se)), sgn = rs.every(x => x.near.mu < 0) ? -1 : 1, fit = rs.filter(x => sgn * x.near.mu > 0)
      return { rs, sig, sgn, sl: fit.length >= 2 ? slopeOf(fit.map(x => Math.log(x.b)), fit.map(x => Math.log(sgn * x.near.mu))) : NaN } }
    const c = read('extra'), room = read('excess'), pos = c.sig.filter(z => z > 3).length, neg = c.sig.filter(z => z < -3).length
    const state = pos === c.rs.length ? 'holds' : neg ? 'fails' : pos ? 'partial' : 'unknown', f = (v: number) => v.toExponential(1)
    const line = (r: ReturnType<typeof read>, fmt: (v: number) => string) => r.rs.map((x, i) => `b ${x.b}: by shell r 0-${ROOM.shells - 1} ${x.by.map(y => `${fmt(y.mu)} ± ${fmt(y.se)}`).join(', ')}; near (r < 2) ${r.sig[i].toFixed(1)}σ, range ${x.range >= 0 ? `to r ${x.range}` : 'none past 2 SE'}`).join('; ')
    return { state, value: c.rs.at(-1)!.near.mu,
      says: `${theory} on the rays, a box of 16 joined, a held dim body against its twin, ${ROOM.seeds} seeds, ticks ${ROOM.from}-${ROOM.to}. Creation (the vacuum made, gross: /2's events a point a tick, the twin's ${c.rs[0].by.at(-1)!.twin.toFixed(3)}), body less twin - ${line(c, f)}. ${Number.isFinite(c.sl) ? `The near ${c.sgn < 0 ? 'deficit' : 'excess'} of creation goes as b^${c.sl.toFixed(2)} (√M would be ½)` : 'No near change of one sign to scale'}. ${state === 'holds' ? 'More vacuum made near the body at every b: the user\'s picture' : state === 'fails' ? 'Less vacuum made near the body' : 'Not clear of the seeds\' noise at every b'}. Beside it, room (a point's hub's density, the net store): ${line(room, v => v.toFixed(0))}${Number.isFinite(room.sl) ? `, its near ${room.sgn < 0 ? 'deficit' : 'excess'} as b^${room.sl.toFixed(2)}` : ''}`,
      overlay: { kind: 'curve', x: c.rs[0].by.map(y => y.r), y: c.rs.at(-1)!.by.map(y => y.mu), ys: c.rs.slice(0, -1).map(x => ({ name: `b ${x.b}`, y: x.by.map(y => y.mu) })), law: [{ name: 'no change', x: c.rs[0].by.map(y => y.r), y: c.rs[0].by.map(() => 0) }], xlabel: 'r from the body', ylabel: `vacuum made a point a tick, with the body less without (b ${c.rs.at(-1)!.b})` } }
  },
}
/**
 * The redshift a fall implies (gravity.redshift-fall; the critic's missing-tests.md 1): GR's clock round a mass runs slow by the
 * potential the fall measures, Δrate/rate = Φ/c². Both read here on the field in gravity.inverse-square's world: an open box of 52,
 * a held source b .05 at the middle. The fall: inverse-square's own kit run (dim test bodies on axes and diagonals, each pull net of
 * its twin, ticks 180-300), its far R²F the potential's GM (a pull is momentum a tick; a test body of b .01 has the natural mass 24 b,
 * gravity.mass's m̄ said beside). The clock: a body's clock is its internal update (spec: clock-is-internal-update), so the vacuum's
 * own update rate, read as /2's creation a point a tick (the field's wdark; research §10.43: /1's extra removal offsets ~30% of the
 * deficit, so this bounds the total's shift from above), in shells about the source over ticks 200-260, against the same world with
 * no body. Δrate/rate is fitted as −K/r over r 6-20 (the fit is said with its slope); the law is K = GM (c = 1 hop a tick).
 * Calibrated: /c alone, nothing is made anywhere, so the clock reads 0 with and without the body.
 */
const RSF = { from: 200, to: 260, rmin: 6, rmax: 20, mass: 24 * .01, mbar: .277 }
function redshiftFall(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), body = setup.sources.find(x => x.name === 'S')
  const kit = (setup.readings as { clockOnly?: boolean }).clockOnly ? undefined : measure(setup, ask)
  const clock = (one: Setup) => { const f = made({ ...one, sources: one.sources.filter(x => x.name === 'S') }, 'field', false, { card: false }) as Field, s = f.world.space, P = s.P, o = s.index('0,0,0')
    const sum = new Float64Array(RSF.rmax + 1), cnt = new Float64Array(RSF.rmax + 1), R = Int32Array.from({ length: P }, (_, n) => Math.round(Math.hypot(...[0, 1, 2].map(i => s.at[n * 3 + i] - s.at[o * 3 + i]))))
    f.run(RSF.from); for (let t = RSF.from; t < RSF.to; t++) { f.run(1); const wd = f.of.wdark as ArrayLike<number>; for (let n = 0; n < P; n++) if (R[n] <= RSF.rmax) { sum[R[n]] += wd[n]; cnt[R[n]]++ } }
    return [...sum].map((v, r) => v / Math.max(1, cnt[r])) }
  const rows = clock(setup).map((rate, r) => ({ r, rate, body: body ? 1 : 0 }))
  return { ...(kit ?? ran([], t0)), rows: [...(kit?.rows ?? []), ...rows], seconds: (Date.now() - t0) / 1000 }
}
const rsfTest: Test = {
  version: 1, minutes: 330, world: { space: cube(52, 'open'), start: { lit: '.197869' }, level: 'field', sources: [S('.05'), ...probeSources] },
  twin: { sources: probeSources }, ask: PULL_ASK, needs: [], measure: redshiftFall,
  calibrate: [{ name: '/c alone: no clock runs', world: { rules: ['/c'], readings: { clockOnly: true } as unknown as Partial<Readings> }, twin: { sources: probeSources, readings: { clockOnly: true } as unknown as Partial<Readings> },
    expect: (a, b) => { const off = Math.max(...[...a.rows, ...(b?.rows ?? [])].filter(r => r.rate !== undefined).map(r => Math.abs(r.rate))); return { ok: off === 0, says: `nothing is made: the clock reads at most ${off} with and without the body`, value: off } } }],
  judge(m, t, theory) {
    if (!t) return { state: 'unknown', says: 'no twin' }
    const rate = (x: Measured) => x.rows.filter(r => r.rate !== undefined).sort((u, v) => u.r - v.r), a = rate(m), z = rate(t)
    const rs = a.filter(x => x.r >= RSF.rmin && x.r <= RSF.rmax).map(x => x.r), d = rs.map(r => (a[r].rate - z[r].rate) / z[r].rate)
    // −K/r by least squares through the origin in 1/r; the slope of log|d| on log r says whether it is 1/r at all
    const K = -rs.reduce((u, r, i) => u + d[i] / r, 0) / rs.reduce((u, r) => u + 1 / r ** 2, 0), sl = d.every(v => v < 0) ? slopeOf(rs.map(Math.log), d.map(v => Math.log(-v))) : NaN
    if (!m.track || !t.track) return { state: 'unknown', says: `no fall read; the clock ${d.map((v, i) => `${v.toExponential(2)} at r ${rs[i]}`).join(', ')}` }
    const y = pullsOf(m, t, W1[0], W2[1]), far = PROBES.map((p, b) => ({ p, b })).filter(({ p, b }) => p.axis && p.R >= 8 && p.R <= 12 && y[b] > 0)
    if (!far.length) return { state: 'unknown', says: 'no pull toward the source at R 8-12' }
    const R2F = far.reduce((u, { p, b }) => u + y[b] * p.R ** 2, 0) / far.length, GM = R2F / RSF.mass, ratio = K / GM, ok = Math.abs(ratio - 1) <= .2
    return { state: ok ? 'holds' : ratio > 0 ? 'fails' : 'fails', value: ratio,
      says: `${theory} on the field, an open box of 52, a held source b .05: the fall gives R²F ${R2F.toExponential(2)} at R ${far.map(x => x.p.R).join(', ')}, so GM ${GM.toExponential(2)} a test body's natural mass 24 b (${(R2F / (RSF.mass * RSF.mbar)).toExponential(2)} with m̄). The clock (creation a point a tick, against no body) runs ${K > 0 ? 'slow' : 'fast'} near it: Δrate/rate ${d.map((v, i) => `${v.toExponential(2)} at r ${rs[i]}`).filter((_, i) => i % 3 === 0).join(', ')}${Number.isFinite(sl) ? `, as r^${sl.toFixed(2)}` : ''}; fitted −K/r, K ${K.toExponential(2)}. The clock's shift is ${ratio.toFixed(3)} of the fall's potential (${(K / (GM / RSF.mbar)).toFixed(3)} with m̄); GR's Φ/c² is 1${ok ? '' : K > 0 ? ': the sign is GR\'s, the size is not' : ': the clock runs the wrong way'}`,
      overlay: { kind: 'curve', x: rs, y: d, law: [{ name: 'GR: −GM/r', x: rs, y: rs.map(r => -GM / r) }], xlabel: 'r from the source', ylabel: 'the clock\'s Δrate/rate against no body' } }
  },
}
/** Every list a world keeps per ray or per point (rays, folds, space, carried fields), for comparing two worlds state for state. */
const listsOf = (x: World) => { const P = x.space.P; return Object.entries(x.of as Record<string, unknown>).filter(([, v]) => ArrayBuffer.isView(v) && (v as unknown as ArrayLike<number>).length % P === 0).map(([n, v]) => [n, v as unknown as ArrayLike<number>] as const) }
const sameState = (a: World, b: World) => { const lb = new Map(listsOf(b)); for (const [n, x] of listsOf(a)) { const y = lb.get(n); if (!y) continue; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false } return true }
const lightOne = (w: World, setup: Setup, n: number) => { const sp = w.space, W = sp.W; for (let d = 0; d < W; d++) { const q = n * W + d, f = sp.across[q]; if (!w.of.active[q] && (f < 0 || !w.of.active[f])) { w.of.active[q] = 1; for (const x of setup.theory.fields) w.of[x.name][q] = x.name === 'polarity' ? 1 : 0; return true } } return false }
/**
 * Unitarity as no merging (quantum.unitarity): a reversible evolution never takes two different states to one. On the rays, a closed
 * box of 12: a settled world (40 ticks) and its copy with one more ray lit (a dark way at a point picked by the seed, none facing it);
 * tick by tick to 100 whether the two are again the same state, list for list. 16 seeds. Merged copies are information lost: the
 * rule that took the ray left no trace of it. Calibrated: /c alone is a permutation of the rays, so no copy ever merges.
 */
const UNI = { settle: 40, T: 100, seeds: 16 }
function merges(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = []
  for (let k = 0; k < (ask.seeds ?? UNI.seeds); k++) { const of = { ...setup, seed: (setup.seed + k * 7919) | 0 }, a = made(of, 'rays', false, { card: false }) as World, b = made(of, 'rays', false, { card: false }) as World
    a.run(ask.settle ?? UNI.settle); (b as unknown as { load: (s: unknown) => void }).load((a as unknown as { save: () => unknown }).save())
    let n = ((k * 2654435761) >>> 0) % b.space.P, tries = 0; while (!lightOne(b, setup, n) && tries++ < b.space.P) n = (n + 1) % b.space.P
    let at = -1; for (let t = 1; t <= (ask.ticks ?? UNI.T); t++) { a.run(1); b.run(1); if (sameState(a, b)) { at = t; break } }
    rows.push({ seed: k, merged: at >= 0 ? 1 : 0, at }) }
  return ran(rows, t0, 'rays')
}
const unitarityTest: Test = {
  version: 1, minutes: 20, world: { space: cube(12), start: { lit: '.197869' } }, charged: { start: { charge: 'sign(mod(x, 2) - .5)' } }, ask: { ticks: UNI.T, seeds: UNI.seeds, settle: UNI.settle } as Ask, needs: [], measure: merges,
  calibrate: [{ name: '/c alone: no copy merges', world: { rules: ['/c'], ask: { seeds: 4 } }, expect: m => { const k = m.rows.filter(r => r.merged).length; return { ok: k === 0, says: `${k} of ${m.rows.length} copies merged (0 wanted: /c is a permutation)`, value: k } } }],
  judge(m, _t, theory) {
    const k = m.rows.filter(r => r.merged), ats = k.map(r => r.at).sort((a, b) => a - b)
    return { state: k.length === 0 ? 'holds' : 'fails', value: k.length / m.rows.length,
      says: `${theory} on the rays, a closed box of 12 settled 40 ticks, the same world with one more ray: ${k.length} of ${m.rows.length} copies became the same state again within ${UNI.T} ticks${ats.length ? ` (at ticks ${ats.join(', ')}): the ray's difference is erased, two states taken to one - information lost, not unitary` : ': no two states merged, as a reversible rule needs (necessary, not sufficient)'}`,
      overlay: { kind: 'bars', names: ['merged', 'kept apart'], y: [k.length, m.rows.length - k.length], expect: [0, m.rows.length], ylabel: 'copies, of the seeds' } }
  },
}
/**
 * Momentum (conservation.momentum): the sum of every lit ray's unit heading. On the rays, a closed box of 12 (joined: nothing leaves),
 * lit at random, 200 ticks, 4 seeds; each tick the total, and its largest change from the start against the noise of the lit count
 * (√(rays)). Calibrated: /c alone carries every ray straight, so the total is kept exactly; with open ends it is not.
 */
function momentum(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = []
  for (let k = 0; k < (ask.seeds ?? 4); k++) { const w = made({ ...setup, seed: (setup.seed + k * 7919) | 0 }, 'rays', false, { card: false }) as World, sp = w.space, W = sp.W
    const un = Array.from({ length: W }, (_, d) => { const o = [0, 1, 2].map(j => sp.offset[d * 3 + j]), l = Math.hypot(...o) || 1; return o.map(c => c / l) })
    // a moving start: only the ways leaning +x lit, at the vacuum's density over them (a stream: the total heading large and along x)
    if ((setup.readings as { moving?: boolean }).moving) { let h = (k * 977 + 13) >>> 0; const coin = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296 }
      for (let r = 0; r < w.of.active.length; r++) { w.of.active[r] = sp.offset[(r % W) * 3] > 0 && coin() < .4 ? 1 : 0; for (const f of setup.theory.fields) w.of[f.name][r] = w.of.active[r] ? (f.name === 'polarity' ? (coin() < .5 ? 1 : -1) : f.name === 'charge' ? 0 : 0) : 0 } }
    for (let t = 0; t <= (ask.ticks ?? 200); t++) { if (t) w.run(1); const p = [0, 0, 0]; let n = 0; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { const d = r % W; p[0] += un[d][0]; p[1] += un[d][1]; p[2] += un[d][2]; n++ }
      rows.push({ seed: k, tick: t, px: p[0], py: p[1], pz: p[2], n }) } }
  return ran(rows, t0, 'rays')
}
const driftOf = (m: Measured) => { const seeds = [...new Set(m.rows.map(r => r.seed))]; return seeds.map(k => { const rs = m.rows.filter(r => r.seed === k), a = rs[0]
  const off = Math.max(...rs.map(r => Math.hypot(r.px - a.px, r.py - a.py, r.pz - a.pz))), noise = Math.sqrt(Math.max(...rs.map(r => r.n)))
  return { off, noise, z: off / Math.max(1e-9, noise), start: Math.hypot(a.px, a.py, a.pz), end: Math.hypot(rs.at(-1)!.px, rs.at(-1)!.py, rs.at(-1)!.pz) } }) }
const momentumTest: Test = {
  version: 1, minutes: 15, world: { space: cube(12), start: { lit: '.197869' } }, charged: { start: { charge: 'sign(mod(x, 2) - .5)' } }, ask: { ticks: 200, seeds: 4 }, needs: [], measure: momentum,
  also: { 'a moving start': { readings: { moving: true } as unknown as Partial<Readings> } },
  calibrate: [{ name: '/c alone keeps it exactly', world: { rules: ['/c'], ask: { ticks: 40, seeds: 1 } }, expect: m => { const d = driftOf(m)[0]; return { ok: d.off < 1e-9, says: `the total heading moved by ${d.off.toExponential(1)} (0 wanted)`, value: d.off } } },
    { name: 'open ends lose it', world: { rules: ['/c'], space: cube(12, 'open'), ask: { ticks: 40, seeds: 1 } }, expect: m => { const d = driftOf(m)[0]; return { ok: d.off > 1, says: `rays leaving: the total moved by ${d.off.toFixed(1)}`, value: d.off } } }],
  judge(m, _t, theory, more) {
    const d = driftOf(m), ms = more['a moving start'] ? driftOf(more['a moving start']) : [], exact = [...d, ...ms].every(x => x.off < 1e-6), small = [...d, ...ms].every(x => x.z <= 3)
    const line = (xs: typeof d) => xs.map(x => `${x.off.toFixed(2)} (${x.z.toFixed(1)}× √rays)`).join(', ')
    // the stream's total heading along x, kept at the end as a share of its start (the decisive read: a random start's total is itself only ~√rays)
    const mv = more['a moving start'], kept = mv ? [...new Set(mv.rows.map(r => r.seed))].map(k => { const rs = mv.rows.filter(r => r.seed === k); return rs.at(-1)!.px / rs[0].px }) : [], least = kept.length ? Math.min(...kept) : NaN
    const state = exact ? 'holds' : Number.isFinite(least) && least < .9 ? 'fails' : small ? 'partial' : 'fails'
    return { state, value: least,
      says: `${theory} on the rays, a joined box of 12, 200 ticks: the sum of the lit rays' unit headings moved at most ${line(d)} a seed from a random start${ms.length ? `; from a stream (only +x-leaning ways lit) the total ${ms[0].start.toFixed(0)} ends at ${ms[0].end.toFixed(0)}, ${kept.map(v => pct(v)).join(', ')} of its x part kept a seed` : ''}. ${exact ? 'Kept exactly' : state === 'fails' ? 'Not kept: the stream\'s momentum is lost to the vacuum' : 'Not kept exactly, but within the lit count\'s noise'}`,
      overlay: { kind: 'curve', x: m.rows.filter(r => r.seed === 0).map(r => r.tick), y: m.rows.filter(r => r.seed === 0).map(r => Math.hypot(r.px, r.py, r.pz)), law: [{ name: 'kept', x: [0, 200], y: [Math.hypot(m.rows[0].px, m.rows[0].py, m.rows[0].pz), Math.hypot(m.rows[0].px, m.rows[0].py, m.rows[0].pz)] }], xlabel: 'tick', ylabel: '|total heading|' } }
  },
}
/**
 * A symmetry of the rules (chemistry.chirality: mirror; conservation.homogeneity: a shift): a start and its image under the symmetry,
 * each lit for certain (no draw, so the images are exact), run 120 ticks on 8 seeds; the images' lit count and total heading (mirrored
 * back) against the original's, as ensemble means a tick within 3 standard errors. The rules draw per point, so one seed's image is not
 * the original's image, only the ensemble's. Calibrated: /c alone has no draws, so the image runs as the original's image, tick for tick.
 */
const SYM = { T: 120, seeds: 8, every: 10 }
function imaged(setup: Setup, ask: Ask): Measured {
  // place as a phase round the joined x (raw x is not mirrored or shifted with the box's wrap): the image's turned back by its symmetry
  const t0 = Date.now(), rows: Row[] = [], flip = (setup.readings as { flip?: number }).flip ?? 1, shift = (setup.readings as { shift?: number }).shift ?? 0, L = setup.space.size[0], back = -2 * Math.PI * shift / L
  for (let k = 0; k < (ask.seeds ?? SYM.seeds); k++) { const w = made({ ...setup, seed: (setup.seed + k * 7919) | 0 }, 'rays', false, { card: false }) as World, sp = w.space, W = sp.W
    const un = Array.from({ length: W }, (_, d) => { const o = [0, 1, 2].map(j => sp.offset[d * 3 + j]), l = Math.hypot(...o) || 1; return o.map(c => c / l) })
    for (let t = 0; t <= (ask.ticks ?? SYM.T); t += SYM.every) { if (t) w.run(SYM.every); let px = 0, n = 0, c = 0, sn = 0; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { px += un[r % W][0]; n++; const ph = 2 * Math.PI * sp.at[Math.floor(r / W) * 3] / L; c += Math.cos(ph); sn += Math.sin(ph) }
      const cr = c * Math.cos(back) - sn * Math.sin(back), sr = c * Math.sin(back) + sn * Math.cos(back)
      rows.push({ seed: k, tick: t, n, px: flip * px, c: cr / Math.max(1, n), s: flip * sr / Math.max(1, n) }) } }
  return ran(rows, t0, 'rays')
}
const symOf = (a: Measured, b: Measured) => { const ts = [...new Set(a.rows.map(r => r.tick))]; return ts.map(t => { const st = (m: Measured, k: 'n' | 'px' | 'c' | 's') => { const xs = m.rows.filter(r => r.tick === t).map(r => r[k]), mu = xs.reduce((u, v) => u + v, 0) / xs.length; return { mu, se: Math.sqrt(xs.reduce((u, v) => u + (v - mu) ** 2, 0) / Math.max(1, xs.length - 1) / xs.length) } }
  const z = (k: 'n' | 'px' | 'c' | 's') => { const p = st(a, k), q = st(b, k), d = Math.abs(p.mu - q.mu); return d < 1e-9 ? 0 : d / Math.max(1e-9, Math.hypot(p.se, q.se)) }
  return { t, zn: z('n'), zp: z('px'), zx: Math.max(z('c'), z('s')) } }) }
const symTest = (what: 'mirror' | 'shift'): Test => {
  const START = 'step(x - .5) * step(3.5 - x) * step(y + .5) * step(4.5 - y)', img = what === 'mirror' ? 'step(-x - .5) * step(3.5 + x) * step(y + .5) * step(4.5 - y)' : 'step(x - 4.5) * step(7.5 - x) * step(y + .5) * step(4.5 - y)', SH = what === 'mirror' ? 0 : 4
  const world = { space: { geometry: 'EVEN24', size: [20, 12, 12], ends: ['closed', 'closed', 'closed'] } as NonNullable<Preset['space']>, start: { lit: START } }
  const image = { start: { lit: img }, readings: (what === 'mirror' ? { flip: -1 } : { shift: SH }) as unknown as Partial<Readings> }
  return {
    version: 2, minutes: 20, world, twin: image, ask: { ticks: SYM.T, seeds: SYM.seeds }, needs: [], measure: imaged,
    calibrate: [{ name: '/c alone: the image runs as the image, tick for tick', world: { rules: ['/c'], ask: { seeds: 1, ticks: 40 } }, twin: { ...image, rules: ['/c'] },
      expect: (a, b) => { const off = b ? Math.max(...a.rows.map((r, i) => Math.abs(r.n - b.rows[i].n) + Math.abs(r.px - b.rows[i].px) + Math.abs(r.c - b.rows[i].c) + Math.abs(r.s - b.rows[i].s))) : NaN; return { ok: off < 1e-6, says: `the image's lit count, heading and place off the original's by ${off.toExponential(1)} at most (0 wanted, to rounding)`, value: off } } }],
    judge(m, b, theory) {
      if (!b) return { state: 'unknown', says: 'no image' }
      const zs = symOf(m, b), worst = Math.max(...zs.flatMap(z => [z.zn, z.zp, z.zx]))
      return { state: worst <= 3.5 ? 'holds' : worst <= 5 ? 'partial' : 'fails', value: worst,
        says: `${theory} on the rays, a joined box 20 × 12 × 12, a slab lit for certain and its ${what === 'mirror' ? 'mirror image (x → −x)' : 'image shifted 4 along x'}, ${SYM.seeds} seeds, ${SYM.T} ticks: the image's lit count, total heading${what === 'mirror' ? ' (mirrored back)' : ''} and place round the joined x (as a phase, ${what === 'shift' ? 'turned back by the shift' : 'mirrored back'}) against the original's, the largest gap ${worst.toFixed(1)} standard errors (lit count ${Math.max(...zs.map(z => z.zn)).toFixed(1)}, heading ${Math.max(...zs.map(z => z.zp)).toFixed(1)}, place ${Math.max(...zs.map(z => z.zx)).toFixed(1)}; 3.5 at most over ${zs.length} reads × 3 wanted). ${worst <= 3.5 ? `The rules treat ${what === 'mirror' ? 'left and right' : 'every place'} alike` : `The rules ${what === 'mirror' ? 'prefer a hand' : 'prefer a place'}`}`,
        overlay: { kind: 'curve', x: zs.map(z => z.t), y: zs.map(z => Math.max(z.zn, z.zp, z.zx)), law: [{ name: '3.5 σ', x: [0, SYM.T], y: [3.5, 3.5] }], xlabel: 'tick', ylabel: 'the image against the original, standard errors' } }
    },
  }
}
const mirrorTest = symTest('mirror'), shiftTest = symTest('shift')
/** Gravity attracts at every range (gravity.no-short-push) and its strength does not drift (conservation.constants): inverse-square's world and reads, judged otherwise. */
const shortPushTest: Test = { ...pullAt, version: 1,
  judge(m, t) {
    if (!m.track || !t?.track) return { state: 'unknown', says: 'no pulls followed' }
    const y = pullsOf(m, t, W1[0], W2[1]), push = PROBES.map((p, b) => ({ R: p.R, v: y[b], axis: p.axis })).filter(x => Number.isFinite(x.v)), bad = push.filter(x => !(x.v > 0))
    return { state: bad.length ? 'fails' : 'holds', value: bad.length, says: `the pull toward a held source b .05 on dim test bodies at R ${push.map(x => x.R.toFixed(1)).join(', ')}: ${push.map(x => x.v.toExponential(2)).join(', ')} a tick${bad.length ? `; pushed apart at R ${bad.map(x => x.R.toFixed(1)).join(', ')}` : '; toward it at every R'}`,
      overlay: { kind: 'bars', names: push.map(x => `R ${x.R.toFixed(1)}`), y: push.map(x => x.v), expect: push.map(x => Math.abs(x.v)), ylabel: 'pull toward the source a tick' } }
  } }
const constantsTest: Test = { ...pullAt, version: 1,
  judge(m, t) {
    if (!m.track || !t?.track) return { state: 'unknown', says: 'no pulls followed' }
    const e = pullsOf(m, t, ...W1), l = pullsOf(m, t, ...W2), ax = PROBES.map((p, b) => b).filter(b => PROBES[b].axis && PROBES[b].R >= 8 && PROBES[b].R <= 12 && e[b] > 0 && l[b] > 0)
    if (!ax.length) return { state: 'unknown', says: 'no pull toward the source at R 8-12' }
    const ge = ax.reduce((u, b) => u + e[b] * PROBES[b].R ** 2, 0) / ax.length, gl = ax.reduce((u, b) => u + l[b] * PROBES[b].R ** 2, 0) / ax.length, dr = (gl - ge) / ge / (W2[0] - W1[0])
    return { state: Math.abs(gl / ge - 1) <= .03 ? 'holds' : Math.abs(gl / ge - 1) <= .1 ? 'partial' : 'fails', value: dr,
      says: `G's strength as R²F at R 8-12 of a held source b .05: ${ge.toExponential(3)} over ticks ${W1.join('-')} and ${gl.toExponential(3)} over ${W2.join('-')}, a drift of ${(100 * (gl / ge - 1)).toFixed(1)}% in ${W2[0] - W1[0]} ticks (Ġ/G ${dr.toExponential(1)} a tick; 3% wanted, the plateau's bar)`,
      overlay: { kind: 'bars', names: ['early', 'late'], y: [ge, gl], expect: [ge, ge], ylabel: 'R²F' } }
  } }
/**
 * Superposition (gravity.superposition): the pull of two bodies is the sum of each one's. On the field, inverse-square's reads in an
 * open box of 40: two held sources b .05 at x ∓6, dim test bodies off their line; the pull on each (net of the test bodies alone)
 * with both sources, with A alone and with B alone, over ticks 180-300. Superposed: pull(A and B) = pull(A) + pull(B), vector for
 * vector, within 5% of the sum's size. Calibrated: /c alone, nothing sends, so every pull is 0 in every world.
 */
const SUP_PROBES = ['0,8,0', '0,-10,0', '0,0,12', '8,8,0', '-8,0,8'], SUP_A = { name: 'A', points: { at: ['-6,0,0'] }, bright: '.05' }, SUP_B = { name: 'B', points: { at: ['6,0,0'] }, bright: '.05' }
const pullVec = (m: Measured, idx: number, a: number, z: number) => { const tr = m.track!, i = tr.findIndex(l => l.tick === a), j = tr.findIndex(l => l.tick === z); if (i < 0 || j < 0) return [NaN, NaN, NaN]; return tr[j].pull[idx].map((v, q) => (v - tr[i].pull[idx][q]) / (z - a)) }
const supOf = (m: Measured, t: Measured, more: Record<string, Measured>, PR: string[]) => PR.map((_, i) => { const net = (x: Measured, k: number) => { const p = pullVec(x, k + i, W1[0], W2[1]), q = pullVec(t, i, W1[0], W2[1]); return p.map((v, c) => v - q[c]) }
  const ab = net(m, 2), a = more['A alone'] ? net(more['A alone'], 1) : [NaN, NaN, NaN], b = more['B alone'] ? net(more['B alone'], 1) : [NaN, NaN, NaN], sum = a.map((v, c) => v + b[c])
  return { at: PR[i], ab, sum, off: Math.hypot(...ab.map((v, c) => v - sum[c])) / Math.max(1e-30, Math.hypot(...sum)) } })
const supFor = (PR: string[], A: Setup['sources'][number], B: Setup['sources'][number], what: string, wanted = .05): Test => { const supProbes = PR.map((at, i) => ({ name: `T${i}`, points: { at: [at] }, bright: '.01' })); return {
  version: 1, minutes: 300, world: { space: cube(40, 'open'), start: { lit: '.197869' }, level: 'field', sources: [A, B, ...supProbes] },
  twin: { sources: supProbes }, also: { 'A alone': { sources: [A, ...supProbes] }, 'B alone': { sources: [B, ...supProbes] } },
  ask: PULL_ASK, needs: ['matched', 'twin', 'edges'],
  calibrate: [{ name: '/c alone: no pull anywhere', world: { rules: ['/c'] }, twin: { sources: supProbes, rules: ['/c'] }, expect: (a, b) => { if (!a.track || !b?.track) return { ok: false, says: 'no pulls followed', value: NaN }
    const off = Math.max(...PR.map((_, i) => Math.hypot(...pullVec(a, 2 + i, W1[0], W2[1])))); return { ok: off === 0, says: `nothing sends: the largest pull ${off}`, value: off } } }],
  judge(m, t, theory, more) {
    if (!m.track || !t?.track) return { state: 'unknown', says: 'no pulls followed' }
    const xs = supOf(m, t, more, PR); if (xs.some(x => !Number.isFinite(x.off))) return { state: 'unknown', says: 'a pull not read' }
    const worst = Math.max(...xs.map(x => x.off))
    return { state: worst <= wanted ? 'holds' : worst <= 3 * wanted ? 'partial' : 'fails', value: worst,
      says: `${theory} on the field, ${what}: on each test body the pull with both against the sum of each alone, ${xs.map(x => `at ${x.at} |both| ${Math.hypot(...x.ab).toExponential(2)}, |sum| ${Math.hypot(...x.sum).toExponential(2)}, off ${pct(x.off)}`).join('; ')} (${pct(wanted)} wanted)`,
      overlay: { kind: 'bars', names: xs.map(x => x.at), y: xs.map(x => Math.hypot(...x.ab)), expect: xs.map(x => Math.hypot(...x.sum)), ylabel: 'pull with both bodies (bars) against the sum of each alone' } }
  },
} }
const supTest = supFor(SUP_PROBES, SUP_A, SUP_B, 'two held sources b .05 at x ∓6')
// no shielding: a held body between a source and a test body takes nothing from the source's pull, beyond adding its own
const shieldTest = supFor(['10,0,0', '12,2,0'], { name: 'A', points: { at: ['-10,0,0'] }, bright: '.05' }, { name: 'B', points: { at: ['0,0,0'] }, bright: '.05' }, 'a held source b .05 at x −10 and a held body b .05 between it and the test bodies, at the origin')
/**
 * The shell theorem (gravity.shell-theorem): outside a round shell it pulls as a point at its centre; inside, not at all. On the field,
 * an open box of 44, a held shell of radius 6 (every point within half a step of it, b .002 each), dim test bodies inside at R 0, 2
 * and 3 and outside at R 10 and 14, each net of the test bodies alone, ticks 180-300. Outside: R²F the same at both R (within 10%);
 * inside: each pull under a tenth of the shell's own at its surface (R²F/36). Calibrated: /c alone, no pull anywhere.
 */
const SH_IN = ['0,0,0', '2,0,0', '0,3,0'], SH_OUT = ['10,0,0', '0,-14,0'], SH_ALL = [...SH_IN, ...SH_OUT]
const shProbes = SH_ALL.map((at, i) => ({ name: `T${i}`, points: { at: [at] }, bright: '.01' })), SHELL = { name: 'S', points: { where: 'step(.5 - abs(sqrt(x * x + y * y + z * z) - 6))' }, bright: '.002' }
const shellTest: Test = {
  version: 1, minutes: 200, world: { space: cube(44, 'open'), start: { lit: '.197869' }, level: 'field', sources: [SHELL, ...shProbes] },
  twin: { sources: shProbes }, ask: PULL_ASK, needs: ['matched', 'twin', 'edges'],
  calibrate: [{ name: '/c alone: no pull anywhere', world: { rules: ['/c'] }, twin: { sources: shProbes, rules: ['/c'] }, expect: (a, b) => { if (!a.track || !b?.track) return { ok: false, says: 'no pulls followed', value: NaN }
    const off = Math.max(...SH_ALL.map((_, i) => Math.hypot(...pullVec(a, 1 + i, W1[0], W2[1])))); return { ok: off === 0, says: `nothing sends: the largest pull ${off}`, value: off } } }],
  judge(m, t, theory) {
    if (!m.track || !t?.track) return { state: 'unknown', says: 'no pulls followed' }
    const net = SH_ALL.map((at, i) => { const p = pullVec(m, 1 + i, W1[0], W2[1]), q = pullVec(t, i, W1[0], W2[1]), v = p.map((x, c) => x - q[c]), x = at.split(',').map(Number), R = Math.hypot(...x)
      return { at, R, v, toward: R > 0 ? -(v[0] * x[0] + v[1] * x[1] + v[2] * x[2]) / R : NaN, size: Math.hypot(...v) } })
    const out = net.filter(x => SH_OUT.includes(x.at)), inn = net.filter(x => SH_IN.includes(x.at)), r2f = out.map(x => x.toward * x.R ** 2), mean = r2f.reduce((u, v) => u + v, 0) / r2f.length
    if (!(mean > 0)) return { state: 'fails', says: `outside the shell the test bodies are not pulled toward it: R²F ${r2f.map(v => v.toExponential(2)).join(', ')}` }
    const point = Math.max(...r2f.map(v => Math.abs(v / mean - 1))), surface = mean / 36, inside = Math.max(...inn.map(x => x.size / surface)), ok = point <= .1 && inside <= .1
    return { state: ok ? 'holds' : point <= .2 && inside <= .3 ? 'partial' : 'fails', value: inside,
      says: `${theory} on the field, a held shell of radius 6: outside, R²F ${r2f.map((v, i) => `${v.toExponential(2)} at R ${out[i].R}`).join(', ')}, ${pct(point)} apart (as a point: 10% wanted); inside, |F| ${inn.map(x => `${x.size.toExponential(2)} at R ${x.R}`).join(', ')}, at most ${pct(inside)} of the shell's pull at its surface (10% wanted)`,
      overlay: { kind: 'bars', names: net.map(x => `R ${x.R}`), y: net.map(x => x.size), expect: net.map(x => SH_IN.includes(x.at) ? 0 : mean / x.R ** 2), ylabel: 'pull on the test body (bars) against a point inside nothing' } }
  },
}
/**
 * Time reversal (conservation.time-reversal): run a world 20 ticks, turn every ray round on its own point (each lit way onto the way
 * opposite it, its carried fields with it), run 20 more and turn them round again: reversible rules give back the start, ray for ray.
 * On the rays, a closed box of 12 lit at random, 8 seeds; read the share of the start's lit ways lit again, and of the lit ways that
 * were not lit at the start. Calibrated: /c alone returns every ray to its place and heading.
 */
const TR = { T: 20, seeds: 8 }
function reversed(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = [], T = ask.ticks ?? TR.T
  for (let k = 0; k < (ask.seeds ?? TR.seeds); k++) { const w = made({ ...setup, seed: (setup.seed + k * 7919) | 0 }, 'rays', false, { card: false }) as World, sp = w.space, R = w.of.active.length
    const start = Uint8Array.from(w.of.active as ArrayLike<number>), lists = [w.of.active, ...setup.theory.fields.map(f => w.of[f.name])] as unknown as { [i: number]: number, length: number }[]
    // CPT (readings.cpt): as well as turned round, every ray mirrored in x (its point to the mirror point round the joined box, its way to
    // the mirrored way) and its signs negated; T alone otherwise
    const cpt = !!(setup.readings as { cpt?: boolean }).cpt, W = sp.W, L = setup.space.size[0]
    const wayOf = new Map(Array.from({ length: W }, (_, d) => [[0, 1, 2].map(j => sp.offset[d * 3 + j]).join(','), d])), mirrorWay = Array.from({ length: W }, (_, d) => wayOf.get([-sp.offset[d * 3], sp.offset[d * 3 + 1], sp.offset[d * 3 + 2]].join(',')) ?? d)
    const wrap = (x: number) => { let v = x; const lo = Math.min(...Array.from({ length: sp.P }, (_, n) => sp.at[n * 3])); while (v < lo) v += L; while (v >= lo + L) v -= L; return v }
    const mirrorPoint = cpt ? Array.from({ length: sp.P }, (_, n) => sp.index(`${wrap(-sp.at[n * 3])},${sp.at[n * 3 + 1]},${sp.at[n * 3 + 2]}`)) : []
    const signed = setup.theory.fields.map(f => f.name === 'polarity' || f.name === 'charge')
    const to = (r: number) => { const o = sp.opposite[r]; if (!cpt) return o; const n = Math.floor(o / W), d = o % W, m = mirrorPoint[n]; return m < 0 ? o : m * W + mirrorWay[d] }
    const turn = () => lists.forEach((a, i) => { const c = Array.from({ length: R }, (_, r) => a[r]), neg = cpt && i > 0 && signed[i - 1] ? -1 : 1; for (let r = 0; r < R; r++) a[to(r)] = neg * c[r] || 0 })
    w.run(T); turn(); w.run(T); turn()
    let back = 0, was = 0, extra = 0, now = 0; for (let r = 0; r < R; r++) { if (start[r]) { was++; if (w.of.active[r]) back++ } else if (w.of.active[r]) extra++; if (w.of.active[r]) now++ }
    rows.push({ seed: k, back: back / Math.max(1, was), extra: extra / Math.max(1, now), was, now }) }
  return ran(rows, t0, 'rays')
}
const reversalTest: Test = {
  version: 1, minutes: 10, world: { space: cube(12), start: { lit: '.197869' } }, charged: { start: { charge: 'sign(mod(x, 2) - .5)' } }, ask: { ticks: TR.T, seeds: TR.seeds }, needs: [], measure: reversed,
  calibrate: [{ name: '/c alone runs back', world: { rules: ['/c'], ask: { seeds: 2 } }, expect: m => { const b = Math.min(...m.rows.map(r => r.back)), e = Math.max(...m.rows.map(r => r.extra)); return { ok: b === 1 && e === 0, says: `${pct(b)} of the start's rays back, ${pct(e)} others`, value: b } } }],
  judge(m, _t, theory) {
    const b = m.rows.reduce((u, r) => u + r.back, 0) / m.rows.length, e = m.rows.reduce((u, r) => u + r.extra, 0) / m.rows.length, chance = m.rows[0].was / Math.max(1, m.rows[0].was) * .197869
    return { state: b >= .99 && e <= .01 ? 'holds' : b >= .5 ? 'partial' : 'fails', value: b,
      says: `${theory} on the rays, a closed box of 12, ${TR.T} ticks on, every ray turned round, ${TR.T} ticks back, turned again: ${pct(b)} of the start's lit ways are lit again and ${pct(e)} of what is lit was not, ${m.rows.length} seeds (all and none wanted; about the vacuum's density, ~20%, is chance)`,
      overlay: { kind: 'bars', names: ['back', 'new'], y: [b, e], expect: [1, 0], ylabel: 'share of the lit ways' } }
  },
}
/** CPT (particles.cpt): the same run on, turned round, mirrored in x and every sign negated, run back and turned so again: CPT-symmetric rules give back the start. */
const cptTest: Test = { ...reversalTest, version: 1, world: { ...reversalTest.world, readings: { cpt: true } as unknown as Partial<Readings> },
  judge(m, t, theory, more, cal) { const v = reversalTest.judge(m, t, theory, more, cal); return { ...v, says: v.says.replace('every ray turned round', 'every ray turned round, mirrored in x and its signs negated (CPT)').replace(', turned again:', ', CPT again:') } } }
/**
 * Antimatter and gravity (particles.antimatter, particles.antimatter-gravity): with polarity, a body of the other polarity must pull and
 * fall alike. On the field, an open box of 40, a held source b .05 and dim test bodies at R 8 and 12 on two axes, net of the test
 * bodies alone; against the same with the source's polarity turned (antimatter) or the test bodies' (antimatter falling). Alike: each
 * pull within 5% of the same pull's. Calibrated: /c alone, no pull anywhere.
 */
const AN_PR = ['8,0,0', '0,12,0', '0,0,-8', '-12,0,0']
const anTest = (turn: 'source' | 'bodies'): Test => { const pr = (p: string) => AN_PR.map((at, i) => ({ name: `T${i}`, points: { at: [at] }, bright: '.01', polarity: p })), src = (p: string) => ({ name: 'S', points: { at: ['0,0,0'] }, bright: '.05', polarity: p })
  return {
    version: 1, minutes: 240, world: { space: cube(40, 'open'), start: { lit: '.197869', polarity: 'sign(mod(x, 2) - .5)' }, level: 'field', sources: [src('1'), ...pr('1')] }, twin: { sources: pr('1') },
    also: turn === 'source' ? { turned: { sources: [src('-1'), ...pr('1')] } } : { turned: { sources: [src('1'), ...pr('-1')] }, 'turned twin': { sources: pr('-1') } },
    ask: PULL_ASK, needs: ['matched', 'twin', 'edges'],
    calibrate: [{ name: '/c alone: no pull anywhere', world: { rules: ['/c'] }, twin: { sources: pr('1'), rules: ['/c'] }, expect: (a, b) => { if (!a.track || !b?.track) return { ok: false, says: 'no pulls followed', value: NaN }
      const off = Math.max(...AN_PR.map((_, i) => Math.hypot(...pullVec(a, 1 + i, W1[0], W2[1])))); return { ok: off === 0, says: `nothing sends: the largest pull ${off}`, value: off } } }],
    judge(m, t, theory, more) {
      const u = more.turned, tw = turn === 'source' ? t : more['turned twin']; if (!m.track || !t?.track || !u?.track || !tw?.track) return { state: 'unknown', says: 'no pulls followed' }
      const toward = (x: Measured, y: Measured) => AN_PR.map((at, i) => { const p = pullVec(x, 1 + i, W1[0], W2[1]), q = pullVec(y, i, W1[0], W2[1]), r = at.split(',').map(Number), R = Math.hypot(...r); return -[0, 1, 2].reduce((s0, c) => s0 + (p[c] - q[c]) * r[c], 0) / R })
      const a = toward(m, t), b = toward(u, tw), off = Math.max(...a.map((v, i) => Math.abs(b[i] - v) / Math.max(1e-30, Math.abs(v)))), same = a.every((v, i) => Math.sign(v) === Math.sign(b[i]))
      return { state: same && off <= .05 ? 'holds' : same && off <= .2 ? 'partial' : 'fails', value: off,
        says: `${theory} on the field, a held source b .05 and dim test bodies, ${turn === 'source' ? 'the source\'s polarity turned' : 'the test bodies\' polarity turned'}: the pull toward the source ${AN_PR.map((at, i) => `at ${at} ${a[i].toExponential(2)} against ${b[i].toExponential(2)}`).join(', ')}, at most ${pct(off)} apart${same ? '' : ', of opposite sign somewhere'} (5% wanted)`,
        overlay: { kind: 'bars', names: AN_PR, y: b, expect: a, ylabel: `pull toward the source, ${turn} turned (bars) against as they were` } }
    },
  } }
const antimatterTest = anTest('source'), antiFallTest = anTest('bodies')
/**
 * Isotropy (relativity.isotropy): news spreads alike every way. On the field, an open box of 40 settled 40 ticks and its copy with
 * .01 put on every way of the middle point (no way favoured); tick by tick the farthest point where the two differ, in three cones
 * (within 15° of an axis, of a face diagonal (1,1,0), of a body diagonal (1,1,1)), each front's speed its slope over the later half
 * of the ticks the front stays 2 hops from the ends. Isotropic: the three speeds within 5%. Calibrated: /c alone carries the news only
 * along the lattice's ways, at their own lengths: 1 a tick along an axis, √2 along a face diagonal, and none in the body-diagonal cone
 * (no way within 15° of it) - the harness sees the lattice's own anisotropy.
 */
const ISO_T = 14
function isoNews(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = [], a = made(setup, 'field', false, { card: false }) as Field, b = made(setup, 'field', false, { card: false }) as Field, sp = a.world.space, W = sp.W, o = sp.index('0,0,0')
  a.run(ask.settle ?? NEWS_SETTLE); (b as unknown as { load: (s: unknown) => void }).load((a as unknown as { save: () => unknown }).save())
  for (let d = 0; d < W; d++) b.of[b.species[0].name][o * W + d] += .01
  const half = Math.min(...[0, 1, 2].map(i => { let lo = Infinity, hi = -Infinity; for (let n = 0; n < sp.P; n++) { lo = Math.min(lo, sp.at[n * 3 + i]); hi = Math.max(hi, sp.at[n * 3 + i]) } return Math.min(sp.at[o * 3 + i] - lo, hi - sp.at[o * 3 + i]) })) - 3
  const dirs = { axis: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], face: [[1, 1, 0], [1, 0, 1], [0, 1, 1], [1, -1, 0], [1, 0, -1], [0, 1, -1]], body: [[1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1]] } as const, cos15 = Math.cos(Math.PI / 12)
  const cls = Int8Array.from({ length: sp.P }, (_, n) => { const v = [0, 1, 2].map(i => sp.at[n * 3 + i] - sp.at[o * 3 + i]), R = Math.hypot(...v); if (!R) return -1
    let k = -1; Object.values(dirs).forEach((ds, j) => { for (const d of ds) if (Math.abs(v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / R / Math.hypot(...d) >= cos15) k = j }); return k })
  const lists = (x: Field) => Object.entries(x.of as Record<string, unknown>).filter(([, v]) => ArrayBuffer.isView(v) && (v as unknown as ArrayLike<number>).length % sp.P === 0).map(([n, v]) => [n, v as unknown as ArrayLike<number>] as const)
  for (let t = 1; t <= (ask.ticks ?? ISO_T); t++) { a.run(1); b.run(1); const R = [0, 0, 0], lb = new Map(lists(b)); let far = 0
    for (const [nm, x] of lists(a)) { const y = lb.get(nm)!, per = x.length / sp.P; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) { const q = Math.floor(i / per), d = Math.hypot(sp.at[q * 3] - sp.at[o * 3], sp.at[q * 3 + 1] - sp.at[o * 3 + 1], sp.at[q * 3 + 2] - sp.at[o * 3 + 2]); far = Math.max(far, d); if (cls[q] >= 0) R[cls[q]] = Math.max(R[cls[q]], d) } }
    rows.push({ tick: t, axis: R[0], face: R[1], body: R[2], far, room: half }); if (far > half) break }
  return ran(rows, t0, 'field')
}
const isoOf = (m: Measured) => { const ok = m.rows.filter(r => r.far <= r.room), late = ok.slice(Math.floor(ok.length / 2)); const v = (k: 'axis' | 'face' | 'body') => late.length >= 2 ? slopeOf(late.map(r => r.tick), late.map(r => r[k])) : NaN; return { axis: v('axis'), face: v('face'), body: v('body'), ticks: ok.length } }
const isoTest: Test = {
  version: 1, minutes: 30, world: { space: cube(40, 'open'), start: { lit: '.197869' }, level: 'field' }, ask: { ticks: ISO_T, level: 'field' }, needs: [], measure: isoNews,
  calibrate: [{ name: '/c alone: news only along the ways', world: { rules: ['/c'] }, expect: m => { const x = isoOf(m), ok = Math.abs(x.axis - 1) < .05 && Math.abs(x.face - Math.SQRT2) < .05 && !(x.body > .05)
    return { ok, says: `fronts ${x.axis.toFixed(3)} along an axis, ${x.face.toFixed(3)} along a face diagonal, ${x.body.toFixed(3)} in the body-diagonal cone (1, √2 and 0 wanted)`, value: x.face } } }],
  judge(m, _t, theory) {
    const x = isoOf(m), vs = [x.axis, x.face, x.body]; if (!vs.every(Number.isFinite) || x.ticks < 4) return { state: 'unknown', says: `too few ticks inside the box (${x.ticks})` }
    const mean = vs.reduce((u, v) => u + v, 0) / 3, off = Math.max(...vs.map(v => Math.abs(v / mean - 1)))
    return { state: off <= .05 ? 'holds' : off <= .15 ? 'partial' : 'fails', value: off,
      says: `${theory} on the field, a settled vacuum and its copy with .01 more on every way of one point: news spreads ${x.axis.toFixed(2)} a tick along an axis, ${x.face.toFixed(2)} along a face diagonal and ${x.body.toFixed(2)} along a body diagonal, ${pct(off)} off their mean (5% wanted)${off > .05 ? ': the lattice\'s directions show through' : ''}`,
      overlay: { kind: 'bars', names: ['axis', 'face diagonal', 'body diagonal'], y: vs, expect: [mean, mean, mean], ylabel: 'news front, distance a tick' } }
  },
}
/** No signalling (quantum.no-signalling): tsirelson's world and runs; Alice's count against Bob's setting, paired by seed, each K. */
const noSignalTest: Test = { ...tsirelsonTest, version: 3,
  judge(m, _t, theory, more) { return overArms(noSignalOne(m, more, theory), Object.keys(JOIN_ARMS).filter(k => more[k]).map(k => [k, noSignalOne(more[k], more, theory)])) } }
function noSignalOne(m: Measured, more: Record<string, Measured>, theory: string): V1 {
  {
    const p = pairedOf(m), worst = Math.max(...p.flatMap(x => [Math.abs(x.zA.z), Math.abs(x.zB.z)]))
    // inert joins (the critic's W41): nothing carried that unjoined could not, so no signal is trivially none
    const pu = more['not joined'] ? pairedOf(more['not joined']) : undefined, inert = pu !== undefined && !p.some((x, i) => (x.A || x.B) && !pu[i].A && !pu[i].B)
    return { state: worst <= 3 ? (inert ? 'partial' : 'holds') : 'fails', value: worst,
      says: `${theory} on the rays, two joined mouths, ${BELL_SEEDS} seeds a setting pair: each side's lit count against the far side's setting, paired by seed, ${p.map(x => `K ${x.K}: Alice ${x.zA.m.toFixed(2)} (${x.zA.z.toFixed(1)}σ), Bob ${x.zB.m.toFixed(2)} (${x.zB.z.toFixed(1)}σ); moved in ${x.A} and ${x.B} of ${x.n}`).join('; ')}. ${worst <= 3 ? 'No signal past 3σ: what is seen on one side does not depend on the other\'s setting' : 'A signal: one side\'s count follows the other\'s setting'}${inert ? '. The joins carried nothing a mouth could see before news arrived unjoined: an inert join, so no signal is trivially none (partial until the join\'s reading is settled)' : ''}`,
      overlay: { kind: 'bars', names: p.flatMap(x => [`A K${x.K}`, `B K${x.K}`]), y: p.flatMap(x => [x.zA.z, x.zB.z]), expect: p.flatMap(() => [0, 0]), ylabel: 'paired shift with the far setting, σ' } }
  }
}
/** EM superposition (em.superposition): supFor with two held + sources; where the rays carry polarity it is their pull and push together, where not gravity's. */
const emSupTest = supFor(SUP_PROBES, { ...SUP_A, polarity: '1' } as Setup['sources'][number], { ...SUP_B, polarity: '1' } as Setup['sources'][number], 'two held + sources b .05 at x ∓6')
/**
 * Clocks slow near mass (relativity.gravitational-dilation): redshift-fall's clock alone (creation a point a tick, against no body)
 * round a held source at b .02 and .05. Judged on the shape: slower near it, as 1/r (the log slope within ±.25 of −1 over r 6-20) and
 * linear in b (the shift at .05 over .02 within 20% of 2.5); its size against the fall's potential is gravity.redshift-fall's.
 * Calibrated: /c alone, no clock runs.
 */
const gdTest: Test = {
  version: 1, minutes: 60, world: { space: cube(52, 'open'), start: { lit: '.197869' }, level: 'field', sources: [S('.05')], readings: { clockOnly: true } as unknown as Partial<Readings> },
  twin: { sources: [] }, also: { 'b .02': { sources: [S('.02')] } }, ask: { ticks: RSF.to, level: 'field' }, needs: [], measure: redshiftFall,
  calibrate: [{ name: '/c alone: no clock runs', world: { rules: ['/c'] }, twin: { sources: [], rules: ['/c'] }, expect: (a, b) => { const off = Math.max(...[...a.rows, ...(b?.rows ?? [])].filter(r => r.rate !== undefined).map(r => Math.abs(r.rate))); return { ok: off === 0, says: `nothing is made: the clock reads at most ${off}`, value: off } } }],
  judge(m, t, theory, more) {
    if (!t || !more['b .02']) return { state: 'unknown', says: 'no twin' }
    const d = (x: Measured) => { const a = x.rows.filter(r => r.rate !== undefined), z = t.rows.filter(r => r.rate !== undefined), rs = a.filter(q => q.r >= RSF.rmin && q.r <= RSF.rmax).map(q => q.r); return { rs, d: rs.map(r => (a[r].rate - z[r].rate) / z[r].rate) } }
    const hi = d(m), lo = d(more['b .02']), slower = hi.d.every(v => v < 0), sl = slower ? slopeOf(hi.rs.map(Math.log), hi.d.map(v => Math.log(-v))) : NaN
    const ratio = hi.d.reduce((u, v) => u + v, 0) / lo.d.reduce((u, v) => u + v, 0), shape = Math.abs(sl + 1) <= .25, linear = Math.abs(ratio / 2.5 - 1) <= .2
    return { state: slower && shape && linear ? 'holds' : slower ? 'partial' : 'fails', value: sl,
      says: `${theory} on the field, a held source in an open box of 52: the vacuum's clock (creation a point a tick) against no body, Δrate/rate ${hi.d.filter((_, i) => i % 4 === 0).map((v, i) => `${v.toExponential(2)} at r ${hi.rs[i * 4]}`).join(', ')} at b .05; ${slower ? 'slower near it everywhere' : 'not slower everywhere'}${Number.isFinite(sl) ? `, as r^${sl.toFixed(2)} (−1 wanted)` : ''}; b .05 over b .02 ${ratio.toFixed(2)} (2.5 if linear). Its size against the potential: gravity.redshift-fall`,
      overlay: { kind: 'curve', x: hi.rs, y: hi.d, ys: [{ name: 'b .02', y: lo.d }], law: [], xlabel: 'r from the source', ylabel: 'Δrate/rate against no body' } }
  },
}
/**
 * The field is the rays' mean (consistency.rays-field): the same world, a closed box of 16 lit at random, on the rays (8 seeds) and on
 * the field, its lit share a way read every 10 ticks to 120; each read the field's against the rays' mean within 3 of their standard
 * errors (or 1% of it). Calibrated: /c alone keeps the lit share where the start put it on both levels.
 */
function levels(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = [], T = ask.ticks ?? 120, every = 10
  const f = made(setup, 'field', false, { card: false }) as Field, sp = f.world.space, L = sp.P * sp.W
  for (let t = 0; t <= T; t += every) { if (t) f.run(every); rows.push({ level: 1, seed: 0, tick: t, lit: f.count() / L }) }
  for (let k = 0; k < (ask.seeds ?? 8); k++) { const w = made({ ...setup, seed: (setup.seed + k * 7919) | 0 }, 'rays', false, { card: false }) as World
    for (let t = 0; t <= T; t += every) { if (t) w.run(every); let n = 0; for (let r = 0; r < L; r++) n += w.of.active[r] ? 1 : 0; rows.push({ level: 0, seed: k, tick: t, lit: n / L }) } }
  return ran(rows, t0, 'rays')
}
const levelsOf = (m: Measured) => [...new Set(m.rows.map(r => r.tick))].map(t => { const xs = m.rows.filter(r => r.tick === t && r.level === 0).map(r => r.lit), mu = xs.reduce((u, v) => u + v, 0) / xs.length, se = Math.sqrt(xs.reduce((u, v) => u + (v - mu) ** 2, 0) / Math.max(1, xs.length - 1) / xs.length), fl = m.rows.find(r => r.tick === t && r.level === 1)!.lit
  return { t, rays: mu, se, field: fl, ok: Math.abs(fl - mu) <= Math.max(3 * se, .01 * mu) } })
const levelsTest: Test = {
  version: 1, minutes: 20, world: { space: cube(16), start: { lit: '.197869' } }, charged: { start: { charge: 'sign(mod(x, 2) - .5)' } }, ask: { ticks: 120, seeds: 8 }, needs: [], measure: levels,
  calibrate: [{ name: '/c alone keeps the lit share on both levels', world: { rules: ['/c'], ask: { ticks: 20, seeds: 2 } }, expect: m => { const x = levelsOf(m), off = Math.max(...x.map(r => Math.abs(r.field - x[0].field))) + Math.max(...x.map(r => Math.abs(r.rays - x[0].rays)))
    return { ok: off < 1e-6, says: `the lit share moved by ${off.toExponential(1)} (0 wanted): field ${x[0].field.toFixed(4)}, rays ${x[0].rays.toFixed(4)}`, value: off } } }],
  judge(m, _t, theory) {
    const x = levelsOf(m), bad = x.filter(r => !r.ok), late = x.slice(-4), gap = late.reduce((u, r) => u + (r.field - r.rays), 0) / late.length, mean = late.reduce((u, r) => u + r.rays, 0) / late.length
    return { state: !bad.length ? 'holds' : bad.length <= 2 ? 'partial' : 'fails', value: gap / mean,
      says: `${theory}, a closed box of 16 lit at random: the lit share a way on the field against the rays' mean (8 seeds), ${x.filter((_, i) => i % 3 === 0).map(r => `t ${r.t}: ${r.field.toFixed(4)} against ${r.rays.toFixed(4)} ± ${r.se.toFixed(4)}`).join(', ')}; ${bad.length ? `apart at ${bad.length} of ${x.length} reads` : 'together at every read'}; settled, the field is ${pct(gap / mean)} ${gap >= 0 ? 'above' : 'below'} the rays`,
      overlay: { kind: 'curve', x: x.map(r => r.t), y: x.map(r => r.rays), ys: [{ name: 'field', y: x.map(r => r.field) }], law: [], xlabel: 'tick', ylabel: 'lit share a way' } }
  },
}
/**
 * The weak equivalence principle (gravity.wep; gravity.strong-equivalence for a brighter, self-pulling body): bodies of other make fall
 * alike. On the field, an open box of 40, a held source b .05 and test bodies at R 8 and 12 on two axes, net of the test bodies alone;
 * once at b .01 and once at a heavier b (.02 for the weak principle, .04 for the strong). A body's mass is what it sends (24 b, the
 * natural mass; gravity.masses): its fall, pull over mass, the same at both within 5%. Calibrated: /c alone, no pull anywhere.
 */
const WEP_PR = ['8,0,0', '0,12,0', '0,0,-8', '-12,0,0']
const wepTest = (heavy: string, what: string): Test => { const pr = (b: string) => WEP_PR.map((at, i) => ({ name: `T${i}`, points: { at: [at] }, bright: b }))
  return {
    version: 1, minutes: 240, world: { space: cube(40, 'open'), start: { lit: '.197869' }, level: 'field', sources: [S('.05'), ...pr('.01')] }, twin: { sources: pr('.01') },
    also: { heavier: { sources: [S('.05'), ...pr(heavy)] }, 'heavier twin': { sources: pr(heavy) } }, ask: PULL_ASK, needs: ['matched', 'twin', 'edges'],
    calibrate: [{ name: '/c alone: no pull anywhere', world: { rules: ['/c'] }, twin: { sources: pr('.01'), rules: ['/c'] }, expect: (a, b) => { if (!a.track || !b?.track) return { ok: false, says: 'no pulls followed', value: NaN }
      const off = Math.max(...WEP_PR.map((_, i) => Math.hypot(...pullVec(a, 1 + i, W1[0], W2[1])))); return { ok: off === 0, says: `nothing sends: the largest pull ${off}`, value: off } } }],
    judge(m, t, theory, more) {
      const u = more.heavier, tw = more['heavier twin']; if (!m.track || !t?.track || !u?.track || !tw?.track) return { state: 'unknown', says: 'no pulls followed' }
      const fall = (x: Measured, y: Measured, b: number) => WEP_PR.map((at, i) => { const p = pullVec(x, 1 + i, W1[0], W2[1]), q = pullVec(y, i, W1[0], W2[1]), r = at.split(',').map(Number), R = Math.hypot(...r); return -[0, 1, 2].reduce((s0, c) => s0 + (p[c] - q[c]) * r[c], 0) / R / (24 * b) })
      const a = fall(m, t, .01), b = fall(u, tw, Number(heavy)), off = Math.max(...a.map((v, i) => Math.abs(b[i] / v - 1)))
      return { state: a.every(v => v > 0) && off <= .05 ? 'holds' : off <= .2 ? 'partial' : 'fails', value: off,
        says: `${theory} on the field, a held source b .05: test bodies of b .01 and ${heavy} (${what}), each one's fall (pull over its mass 24 b) ${WEP_PR.map((at, i) => `at ${at} ${a[i].toExponential(2)} against ${b[i].toExponential(2)}`).join(', ')}, at most ${pct(off)} apart (5% wanted; η ${off.toExponential(1)})`,
        overlay: { kind: 'bars', names: WEP_PR, y: b, expect: a, ylabel: `fall at b ${heavy} (bars) against at b .01` } }
    },
  } }
const wepWeak = wepTest('.02', 'bodies of other make, both dim'), wepStrong = wepTest('.04', 'the heavier pulling itself more')
/**
 * Coulomb (em.coulomb): between polarities, the inverse square. On the field, an open box of 52, a held + source b .05 and dim test
 * bodies of polarity + (one world) and − (another) at inverse-square's places, each net of its own test bodies alone; the polar part
 * of the pull is half the − bodies' pull less the + bodies' (attraction of unlike, positive), what gravity adds alike cancelling.
 * Coulomb: R² × that the same on the axis at R 8-16 within 10%. Calibrated: /c alone, no pull anywhere.
 */
const coulombTest: Test = (() => { const pr = (p: string) => PROBES.map((q, i) => ({ name: `T${i}`, points: { at: [q.at] }, bright: '.01', polarity: p })), src = { ...S('.05'), polarity: '1' }
  return {
    version: 1, minutes: 400, world: { space: cube(52, 'open'), start: { lit: '.197869', polarity: 'sign(mod(x, 2) - .5)' }, level: 'field', sources: [src, ...pr('1')] }, twin: { sources: pr('1') },
    also: { unlike: { sources: [src, ...pr('-1')] }, 'unlike twin': { sources: pr('-1') } }, ask: PULL_ASK, needs: ['matched', 'twin', 'edges'],
    calibrate: [{ name: '/c alone: no pull anywhere', world: { rules: ['/c'] }, twin: { sources: pr('1'), rules: ['/c'] }, expect: (a, b) => { if (!a.track || !b?.track) return { ok: false, says: 'no pulls followed', value: NaN }
      const off = Math.max(...PROBES.map((_, i) => Math.hypot(...pullVec(a, 1 + i, W1[0], W2[1])))); return { ok: off === 0, says: `nothing sends: the largest pull ${off}`, value: off } } }],
    judge(m, t, theory, more) {
      const u = more.unlike, tw = more['unlike twin']; if (!m.track || !t?.track || !u?.track || !tw?.track) return { state: 'unknown', says: 'no pulls followed' }
      const like = pullsOf(m, t, W1[0], W2[1]), unlike = pullsOf(u, tw, W1[0], W2[1]), ax = PROBES.map((p, b) => b).filter(b => PROBES[b].axis)
      const odd = ax.map(b => ({ R: PROBES[b].R, v: (unlike[b] - like[b]) / 2, even: (unlike[b] + like[b]) / 2 })), far = odd.filter(x => x.R >= 8 && x.R <= 16 && x.v > 0), r2 = far.map(x => x.v * x.R ** 2), mean = r2.reduce((u0, v) => u0 + v, 0) / Math.max(1, r2.length)
      if (far.length < 2) return { state: odd.every(x => !(x.v > 0)) ? 'fails' : 'unknown', says: `the polar part is not an attraction of unlike at R 8-16: ${odd.map(x => `${x.v.toExponential(2)} at R ${x.R}`).join(', ')}` }
      const dev = Math.max(...r2.map(v => Math.abs(v / mean - 1))), sl = slopeOf(far.map(x => Math.log(x.R)), far.map(x => Math.log(x.v)))
      return { state: dev <= .1 ? 'holds' : dev <= .3 ? 'partial' : 'fails', value: dev,
        says: `${theory} on the field, a held + source b .05, + and − test bodies: the polar part (unlike less like, halved) ${odd.map(x => `${x.v.toExponential(2)} at R ${x.R}`).join(', ')}; R² × it at R 8-16 ${r2.map(v => v.toExponential(2)).join(', ')}, ${pct(dev)} off one value (10% wanted), slope ${sl.toFixed(2)} (−2); the part alike to both (gravity's) ${odd.map(x => x.even.toExponential(2)).join(', ')}`,
        overlay: { kind: 'loglog', x: odd.map(x => x.R), y: odd.map(x => Math.abs(x.v)), ok: odd.map(x => x.v > 0), slope: -2, at: mean, xlabel: 'R', ylabel: 'polar part of the pull', fit: odd.map((x, i) => i).filter(i => odd[i].R >= 8 && odd[i].R <= 16) } as Extract<Overlay, { kind: 'loglog' }> }
    },
  } })()
// ---- The catalogue ----
// ---- Tests on the general harnesses (session/Harnesses.ts): waves, slits, orbits, clouds ----
/**
 * Plane waves (em.light, quantum.dispersion): the field settled 40 ticks in a box 64 × 4 × 4 with its ends joined, then the +x ways'
 * shares raised by 1 + ½ cos(kx), k = 2πm/64 for m 1-4, against the unraised field; for every signed field the theory's species carry
 * (polarity, charge), the same mode of that sign (+ up where − is down). Read 40 ticks: each mode's frequency ω (its phase's turn a
 * tick) and damping γ (its amplitude's loss), on the heading along x (Σ share u_x, kept by the rules). A wave turns faster than it
 * dies (ω > γ); diffusion keeps its phase (ω ≈ 0) and dies at γ = D k². Calibrated: /c alone transports the mode at ω = c k exactly,
 * with no loss.
 */
const WAVE = { modes: [1, 2, 3, 4], ways: 'axis' as const, settle: 40, ticks: 40 }
const waveCal: Calibration = { name: 'transport alone: ω = c k, undamped', world: { rules: ['/c'], theory: 'G' }, expect: m => {
  const ms = H.modesOf(m), off = Math.max(...ms.map(x => Math.abs(x.omega / x.k - 1))), g = Math.max(...ms.map(x => Math.abs(x.gamma)))
  return { ok: off < 1e-6 && g < 1e-9, says: `/c alone: ω/k = 1 within ${off.toExponential(1)} on every mode, γ at most ${g.toExponential(1)}`, value: off, hand: { c: 1 } } } }
const wavesRead = (m: Measured) => { const sg = H.waveSigns(m)
  return [0, ...sg.map((_, j) => j + 1)].map(f => { const ms = H.modesOf(m, { field: f }).filter(x => Number.isFinite(x.omega)), d = H.dispersionOf(ms)
    return { name: f ? sg[f - 1] : 'lit', ms, d, under: ms.filter(x => x.omega > x.gamma), D: ms.length ? ms.reduce((a, x) => a + x.gamma / x.k ** 2, 0) / ms.length : NaN } }) }
const modesSaid = (r: ReturnType<typeof wavesRead>[number]) => `${r.name}: ${r.ms.map(x => `k ${x.k.toFixed(3)} ω ${x.omega.toFixed(4)} γ ${x.gamma.toFixed(4)}`).join(', ')}${r.ms.length >= 2 && Number.isFinite(r.d.gammaPower) ? ` (γ ∝ k^${r.d.gammaPower.toFixed(2)}, D = γ/k² ≈ ${r.D.toFixed(3)})` : ''}`
const waveOverlay = (rs: ReturnType<typeof wavesRead>): Overlay => ({ kind: 'curve', x: rs[0].ms.map(x => x.k), y: rs[0].ms.map(x => x.omega), ys: [{ name: 'γ (lit)', y: rs[0].ms.map(x => x.gamma) }, ...rs.slice(1).map(r => ({ name: `ω (${r.name})`, y: r.ms.map(x => x.omega) }))], law: [{ name: 'ω = c k', x: rs[0].ms.map(x => x.k), y: rs[0].ms.map(x => x.k) }], xlabel: 'k', ylabel: 'ω and γ a tick' })
const waveTest = (judge: Test['judge']): Test => ({ version: 2, minutes: 30, world: { space: { geometry: 'EVEN24', size: [64, 4, 4], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.197869' }, readings: { wave: WAVE } as unknown as Partial<Readings> },
  charged: { start: { charge: 'sign(mod(x, 2) - .5)' } }, ask: { ticks: 80, level: 'field' }, needs: [], measure: H.waves, calibrate: [waveCal], judge })
const lightTest = waveTest((m, _t, theory) => { const rs = wavesRead(m), wave = rs.filter(r => r.ms.length >= 2 && r.under.length === r.ms.length)
  const atC = wave.filter(r => r.ms.every(x => Math.abs(x.omega / x.k - 1) <= .05) && Math.abs(r.d.group - 1) <= .05)
  return { state: atC.length ? 'partial' : 'fails', value: Math.max(...rs.flatMap(r => r.ms.map(x => x.omega / Math.max(1e-30, x.gamma)))),
    says: `${theory} as written today (its /t a random trade; the state-chosen reversible /t and the two-phase tick are to be run on the same harness), on the field, plane modes on the +x ways in a box 64 × 4 × 4 joined, against the unraised field, 40 ticks: ${rs.map(modesSaid).join('; ')}. ${atC.length ? `The ${atC.map(r => r.name).join(' and ')} mode${atC.length > 1 ? 's' : ''} propagate at c undamped; transversality is not read by this harness (a mode along x on the +x ways has no polarisation to show), so partial` : wave.length ? `The ${wave.map(r => r.name).join(', ')} modes turn faster than they die, but not at c` : 'No mode turns faster than it dies: every one decays in place (ω ≪ γ), as diffusion does: no propagating wave, so no light as a wave on this field'}`,
    overlay: waveOverlay(rs) } })
const dispersionTest = waveTest((m, _t, theory) => { const rs = wavesRead(m), schr = rs.filter(r => r.ms.length >= 3 && r.under.length === r.ms.length && r.d.quadraticShare > .8)
  const diff = rs.filter(r => r.ms.length >= 3 && r.under.length === 0 && Math.abs(r.d.gammaPower - 2) < .3)
  return { state: schr.length ? 'holds' : 'fails', value: rs[0].d.gammaPower,
    says: `${theory} as written today (its /t a random trade), on the field, plane modes in a box 64 × 4 × 4 joined: ${rs.map(modesSaid).join('; ')}. ${schr.length ? `ω ∝ k² undamped on ${schr.map(r => r.name).join(', ')}: Schrödinger's free dispersion` : diff.length ? `On ${diff.map(r => r.name).join(', ')} the phase stands still and the amplitude dies as D k² - diffusion (∂ₜn = D∇²n), the same equation as Schrödinger's but with a real coefficient, so no ω ∝ k²` : 'No mode turns as ω ∝ k² without dying'}`,
    overlay: waveOverlay(rs) } })

/**
 * Slits (quantum.interference, quantum.born, em.diffraction): the field settled 40 ticks in a slab 24 × 32 × 2 with its ends joined,
 * then at x = −8 the +x ways' shares doubled within the open apertures (bands of y), against the unraised field; what arrives at
 * x = 6 (the excess heading along x, kept by the rules) summed over 20 ticks, by y. Three apertures, each subset its own world: the
 * second-order term I₂ = P_AB − P_A − P_B (interference) and Sorkin's third-order I₃ = P_ABC − ΣP_pairs + ΣP_singles (zero under
 * Born's rule). Calibrated: /c alone carries every aperture straight to the screen, so I₂ = I₃ = 0 exactly and each pattern is its
 * aperture.
 */
const SLITS = { apertures: [[-6, -5], [-1, 0], [4, 5]] as [number, number][], at: -8, screen: 6, settle: 40, ticks: 20 }, SETS = ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC']
const slitWorld = (s: object) => ({ space: { geometry: 'EVEN24', size: [24, 32, 2] as [number, number, number], ends: ['closed', 'closed', 'closed'] as ['closed', 'closed', 'closed'] }, start: { lit: '.197869' }, readings: { slits: s } as unknown as Partial<Readings> })
const slitCal: Calibration = { name: 'transport alone: straight through, I₂ = I₃ = 0', world: { rules: ['/c'], theory: 'G' }, expect: m => { const s = H.slitsOf(m, SETS), a = s.P('A'), out = a.reduce((u, v, i) => u + (s.ys[i] < -6 || s.ys[i] > -5 ? Math.abs(v) : 0), 0)
  return { ok: s.i2 === 0 && s.i3abs === 0 && out === 0 && a.some(v => v > 0), says: `/c alone: I₂ ${s.i2}, I₃ ${s.i3abs}, aperture A's pattern ${out === 0 ? 'only behind A' : `spills ${out.toExponential(1)}`}`, value: s.i2 } } }
const slitTest = (judge: Test['judge']): Test => ({ version: 2, minutes: 30, world: slitWorld({ ...SLITS, sets: SETS }), charged: { start: { charge: 'sign(mod(x, 2) - .5)' } }, ask: { ticks: 60, level: 'field' }, needs: [], measure: H.slits, calibrate: [slitCal], judge })
const slitOverlay = (s: ReturnType<typeof H.slitsOf>): Overlay => ({ kind: 'curve', x: s.ys, y: s.P('AB'), ys: [{ name: 'P_A + P_B', y: s.ys.map((_, i) => s.P('A')[i] + s.P('B')[i]) }, ...(s.I2 ? [{ name: 'I₂', y: s.I2 }] : [])], law: [{ name: 'fringes: P_AB ≠ P_A + P_B', x: s.ys, y: s.ys.map(() => 0) }], xlabel: 'y on the screen', ylabel: 'heading arrived' })
const slitSaid = (theory: string, s: ReturnType<typeof H.slitsOf>) => `${theory} as written today (its /t a random trade), on the field, a slab 24 × 32 × 2 joined, three apertures at x −8 (y −6..−5, −1..0, 4..5), the screen at x 6, 20 ticks of arrivals, each set of open apertures its own world: I₂ (two open less each alone) is ${pct(s.i2)} of the singles' sum${s.fringes ? `, changing sign ${s.fringes} times across the screen` : ''}; I₃ is ${pct(s.i3abs)} of the three open, ${Number.isFinite(s.i3) ? `${s.i3.toFixed(2)} of I₂` : ''}`
const interferenceTest = slitTest((m, _t, theory) => { const s = H.slitsOf(m, SETS), fr = s.i2 > .1 && s.fringes >= 2
  return { state: fr ? 'holds' : s.i2 > .01 ? 'partial' : 'fails', value: s.i2, says: `${slitSaid(theory, s)}. ${fr ? 'Fringes: two open is not the sum of each alone' : `What arrives from two open apertures is the sum of each alone to ${pct(s.i2)}: the field adds as a density, no fringes`}`, overlay: slitOverlay(s) } })
const bornTest = slitTest((m, _t, theory) => { const s = H.slitsOf(m, SETS)
  if (!(s.i2 > .01)) return { state: 'not measurable', value: s.i3abs, says: `${slitSaid(theory, s)}. Born's rule (no third-order term) is a test only where there is second-order interference to read it against, and here the apertures add (I₂ ${pct(s.i2)}): I₃ ≈ 0 holds trivially, as it does for any density`, overlay: slitOverlay(s) }
  return { state: s.i3 <= .1 ? 'holds' : 'fails', value: s.i3, says: `${slitSaid(theory, s)}. ${s.i3 <= .1 ? 'No third-order interference beside the second: Born\'s rule' : 'A third-order term as large as a tenth of the second: not Born\'s rule'}`, overlay: slitOverlay(s) } })
const DIFF_SETS = ['A', 'B', 'C'], DIFF = { ...SLITS, apertures: [[0, 0], [-1, 1], [-3, 3]] as [number, number][], sets: DIFF_SETS }
const diffractionTest: Test = { version: 2, minutes: 30, world: slitWorld(DIFF), charged: { start: { charge: 'sign(mod(x, 2) - .5)' } }, ask: { ticks: 60, level: 'field' }, needs: [], measure: H.slits,
  calibrate: [{ name: 'transport alone: each aperture arrives its own width', world: { rules: ['/c'], theory: 'G' }, expect: m => { const s = H.slitsOf(m, DIFF_SETS), ws = DIFF_SETS.map(x => s.width(s.P(x))), want = DIFF.apertures.map(([a, b]) => Math.sqrt(((b - a + 1) ** 2 - 1) / 12)), off = Math.max(...ws.map((w, i) => Math.abs(w - want[i])))
    return { ok: off < 1e-9, says: `/c alone: widths at the screen ${ws.map(w => w.toFixed(3)).join(', ')} against the apertures' own ${want.map(w => w.toFixed(3)).join(', ')}`, value: off } } }],
  judge(m, _t, theory) { const s = H.slitsOf(m, DIFF_SETS), ws = DIFF.apertures.map(([a, b]) => b - a + 1), own = ws.map(w => (w * w - 1) / 12), sig = DIFF_SETS.map(x => s.width(s.P(x)) ** 2), extra = sig.map((v, i) => v - own[i]), ratio = extra[0] / Math.max(1e-30, extra[2])
    const state = ratio > 2 && extra[0] > extra[1] ? 'holds' : ratio > 1.2 ? 'partial' : 'fails'
    return { state, value: ratio, says: `${theory} as written today (its /t a random trade), on the field, one aperture at a time (widths ${ws.join(', ')}) at x −8, the screen at x 6, 20 ticks of arrivals: the spread at the screen beyond the aperture's own, σ² − σ²_aperture, is ${extra.map(v => v.toFixed(2)).join(', ')}; the narrowest spreads ${ratio.toFixed(2)} times the widest's. Diffraction spreads a narrower aperture more (θ ~ λ/a); a density diffusing spreads every aperture alike (ratio 1)${state === 'fails' ? ': it diffuses, it does not diffract' : ''}`,
      overlay: { kind: 'bars', names: ws.map(w => `width ${w}`), y: extra, ylabel: 'σ² at the screen beyond the aperture\'s' } } } }

/**
 * Orbits (gravity.kepler, gravity.perihelion): on the field, an open box of 24, a held dim source S of b .05 at the middle and a dim
 * body A of b .04 four steps off along x, let go with one whole kick along y (the least the rules give: p 1, so A goes 1/√(m² + 1) a
 * tick at its natural mass m = 24 b, .72). Its track over 300 ticks, read for an orbit about S (session/Harnesses.ts orbitOf): the angle swept, the
 * periods, the eccentricity, the periapsis's turn, the swept area's rate. No orbit is possible where one kick's speed exceeds
 * √(F R / m) (said with the pull read). Calibrated on an exact Kepler orbit (a 4, e .3, T 200, periapsis
 * turning .1 an orbit): the reader must give them back.
 */
const ORBIT = { ticks: 300, every: 5 }
const orbitCal: Calibration = { name: 'an exact Kepler orbit read back', analytic: () => ({ ticks: 600, points: 0, ways: 0, level: 'field', rows: [], bodies: [], seconds: 0, runs: 1, track: H.keplerTrack({ a: 4, e: .3, T: 200, prec: .1, ticks: 600, every: 5 }) }),
  expect: m => { const o = H.orbitOf(m.track!, { body: 1 }), ok = Math.abs(o.ecc - .3) < .01 && Math.abs(o.period - 200) < 2 && Math.abs(o.precession - .1) < .03 && o.arealSpread < .05
    return { ok, says: `e ${o.ecc.toFixed(3)} (.3), T ${o.period.toFixed(1)} (200), periapsis ${o.precession.toFixed(3)} an orbit (.1), swept area's spread ${pct(o.arealSpread)}`, value: o.ecc } } }
// dim (the critic's W41: bright pairs are black-hole predictions): S b .05, A b .04, A sending only from tick 60 (S's field settled at
// R 4-8 by then, read-pulls-settled); the engine places every body at tick 0, so A moves from the start: said in the verdict
const orbitTest = (judge: Test['judge']): Test => ({ version: 3, minutes: 90, world: { space: cube(24, 'open'), start: { lit: '.197869' }, level: 'field', sources: [{ name: 'S', points: { at: ['0,0,0'] }, bright: '.05' }, { name: 'A', points: { at: ['4,0,0'] }, bright: '.04', when: 't >= 60', moves: true, momentum: [0, 1, 0] }] },
  ask: { ticks: ORBIT.ticks, every: ORBIT.every, level: 'field', track: true }, needs: [], calibrate: [orbitCal], judge })
const orbitRead = (m: Measured) => { const tr = m.track ?? [], o = H.orbitOf(tr, { body: 1 }), early = tr.filter(l => l.tick <= 60)
  // the pull toward S over the first 60 ticks: the radial momentum's rate (A starts on +x, so −p_x is toward S)
  const F = early.length >= 3 ? -slopeOf(early.map(l => l.tick), early.map(l => l.pull[1][0])) : NaN, m0 = massOf(.04), R0 = 4, need = Math.sqrt(Math.max(0, F) * R0 / m0), kick = 1 / Math.hypot(m0, 1)
  // the box's ends turn a body back (an open end still reflects a body, measured): an orbit that touches them is the box's, not S's
  const wall = tr.some(l => Math.max(...l.at[1].map(Math.abs)) >= 10.5); if (wall) o.bound = false
  return { o, F, need, kick, wall, said: `A's track about S over ${m.track?.at(-1)?.tick ?? 0} ticks: ${o.turns.toFixed(2)} turns, r from ${o.rmin.toFixed(1)} to ${o.rmax.toFixed(1)} (began at 4)${o.periods.length ? `, periods ${o.periods.map(p => p.toFixed(0)).join(', ')}` : ''}; the pull toward S read over the first 60 ticks ${Number.isFinite(F) ? F.toExponential(2) : '?'} a tick, so a circular orbit at R 4 wants ${need.toExponential(2)} a tick against the one kick's ${kick.toFixed(3)}${wall ? '; A reached the box\'s ends, which turned it back' : ''}; A moves from tick 0 (the engine places bodies at the start only), sending from tick 60` } }
/**
 * Kepler's third law by free fall (the critic's W41b: the rules' kick is whole, so a dim orbit at R 4 needs ~.012 a tick against one
 * kick's .72, and one turn there ~2100 ticks): A let go from rest at R 4, 6 and 8 from S (each its own world, the same dim pair), its
 * track read for the pull's rate (the radial momentum a tick, over its mass: a(R)) and the tick it reaches S. Newton: a ∝ R⁻², and the
 * fall's time ∝ R^{3/2} (the third law with e → 1).
 */
const FALL_R = [4, 6, 8], FALL_T = 500
const fallWorld = (R: number) => ({ sources: [{ name: 'S', points: { at: ['0,0,0'] }, bright: '.05' }, { name: 'A', points: { at: [`${R},0,0`] }, bright: '.04', when: 't >= 60', moves: true }] })
// the pull read over two halves of ticks 60-200 (the field is deterministic, so seeds agree to the digit: the halves are the error),
// at A's mean distance over the window (A moves from tick 0, the critic's W42)
const fallOf = (m: Measured, R0: number) => { const tr = m.track ?? [], mA = massOf(.04), r = tr.map(l => Math.hypot(...l.at[1].map((v, i) => v - l.at[0][i])))
  const rate = (a: number, z: number) => { const w = tr.filter(l => l.tick >= a && l.tick <= z); return w.length >= 3 ? -slopeOf(w.map(l => l.tick), w.map(l => l.pull[1][0])) / mA : NaN }
  const a1 = rate(60, 130), a2 = rate(130, 200), a = (a1 + a2) / 2, se = Math.abs(a1 - a2) / 2, iw = tr.map((l, i) => l.tick >= 60 && l.tick <= 200 ? i : -1).filter(i => i >= 0)
  const R = iw.length ? iw.reduce((u, i) => u + r[i], 0) / iw.length : R0, early = iw.length ? Math.abs(r[iw[0]] - R0) : NaN
  const k = r.findIndex(x => x <= 1.5), arrive = k >= 0 ? tr[k].tick : NaN, moved = r.length ? Math.max(...r.map(x => Math.abs(x - R0))) : NaN
  return { R, R0, a, se, arrive, moved, early } }
const keplerTest: Test = { version: 4, minutes: 180, world: { space: cube(40, 'open'), start: { lit: '.197869' }, level: 'field', ...fallWorld(FALL_R[0]) },
  also: Object.fromEntries(FALL_R.slice(1).map(R => [`R ${R}`, fallWorld(R)])), ask: { ticks: FALL_T, every: 5, level: 'field', track: true }, needs: [], calibrate: [orbitCal],
  judge(m, _t, theory, more) {
    const fs = [fallOf(m, FALL_R[0]), ...FALL_R.slice(1).map(R => fallOf(more[`R ${R}`], R))], ok = fs.filter(f => f.a > 0)
    const lg = (fs: typeof ok, d: number[]) => slopeOf(fs.map(f => Math.log(f.R)), fs.map((f, i) => Math.log(f.a + d[i])))
    const aSlope = ok.length >= 2 ? lg(ok, ok.map(() => 0)) : NaN, aSe = ok.length >= 2 ? Math.max(...ok.map((_, j) => Math.abs(lg(ok, ok.map((f, i) => i === j ? f.se : 0)) - aSlope))) * Math.sqrt(ok.length) : NaN
    // only real arrivals at two R or more (a fall time worked from the pull read would give 3/2 back whenever a ∝ R⁻²: circular, W42)
    const came = fs.filter(f => Number.isFinite(f.arrive)), tSlope = came.length >= 2 ? slopeOf(came.map(f => Math.log(f.R0)), came.map(f => Math.log(f.arrive - 60))) : NaN
    // where A never reached S, the fall's time Newton gives from the pull read: t = (π/2)√(R/(2a)) for a pull a at R
    const want = fs.map(f => f.a > 0 ? Math.PI / 2 * Math.sqrt(f.R / (2 * f.a)) : NaN)
    const third = Number.isFinite(tSlope) && Math.abs(tSlope - 1.5) <= .2, inv = Number.isFinite(aSlope) && Math.abs(aSlope + 2) <= .3 + (Number.isFinite(aSe) ? aSe : 0)
    return { state: ok.length < 2 ? 'not measurable' : inv ? (Number.isFinite(tSlope) ? (third ? 'holds' : 'partial') : 'partial') : 'fails', value: aSlope,
      says: `${theory} on the field, an open box of 40 (R 8 is 12 from its ends), a dim held S (b .05) and a dim A (b .04, sending from tick 60) let go from rest at R ${FALL_R.join(', ')}, ${FALL_T} ticks: ${fs.map((f, i) => `R ${f.R0} (read at A's mean R ${f.R.toFixed(2)} over ticks 60-200, ${f.early.toFixed(2)} moved by tick 60): pull ${Number.isFinite(f.a) ? f.a.toExponential(2) : '?'} a tick over A's mass, ${Number.isFinite(f.arrive) ? `reached S at tick ${f.arrive}` : `not at S (moved ${f.moved.toFixed(1)}; Newton's fall from that pull takes ${Number.isFinite(want[i]) ? want[i].toFixed(0) : '?'} ticks)`}`).join('; ')}. ${Number.isFinite(aSlope) ? `The pull goes as R^${aSlope.toFixed(2)} ± ${Number.isFinite(aSe) ? aSe.toFixed(2) : '?'} (Newton −2; the error is the drift between the window's two halves, not chance: the field is deterministic)` : 'No pull toward S to read at two R'}${Number.isFinite(tSlope) ? `; the fall's time as R^${tSlope.toFixed(2)} (Kepler's third law with e → 1: 3/2)` : `; the fall's time not measured (fewer than two falls reached S in ${FALL_T} ticks; one worked from the pull would be circular)`}. Ellipses and equal areas need a bound orbit, which one whole kick cannot give a dim pair (at R 4 a circle wants ~${Number.isFinite(fs[0].a) ? Math.sqrt(Math.max(0, fs[0].a) * 4).toExponential(1) : '?'} a tick, the least kick ${(1 / Math.hypot(massOf(.04), 1)).toFixed(2)}): not posed`,
      overlay: { kind: 'loglog', x: ok.map(f => f.R), y: ok.map(f => f.a), slope: -2, at: ok.length ? ok[0].a * ok[0].R ** 2 : 1, xlabel: 'R from S', ylabel: 'pull on A over its mass, a tick' } }
  } }
const perihelionTest = orbitTest((m, _t, theory) => { const r = orbitRead(m), o = r.o
  if (!o.bound || !Number.isFinite(o.precession)) return { state: 'not measurable', value: o.turns, says: `${theory} on the field: no bound orbit with two periapses, so no precession to read. ${r.said}${r.need > 0 ? `; one turn at R 4 at that speed would take ~${(2 * Math.PI * 4 / r.need).toFixed(0)} ticks, against ${ORBIT.ticks} run` : ''}`, overlay: { kind: 'curve', x: o.t, y: o.r, law: [], xlabel: 'tick', ylabel: 'r from S' } }
  return { state: o.precession > 0 ? 'partial' : 'fails', value: o.precession, says: `${theory} on the field: the periapsis turns ${o.precession.toFixed(3)} rad an orbit (GR: +6πGM/(c²a(1 − e²)), forward). ${r.said}`, overlay: { kind: 'curve', x: o.t, y: o.r, law: [], xlabel: 'tick', ylabel: 'r from S' } } })
/**
 * Joins are local (consistency.joins-local; the critic's W40: distance must be hops counted through the join): a closed box of 12,
 * a dim held body (b .04) one step from one end of a join between −4,0,0 and 4,0,0, against the same world with no join (the same
 * start, body and seed). Each point's lit ways (its own ways only), averaged over ticks 40-120: the difference by hops from the
 * join's ends, counted over the joined space's own ways (the join one hop), on the rays (8 seeds: the error over seeds) and on the
 * field (exact). Local: no shell beyond 2 hops differs by more than 3 standard errors (the field: by more than 1e-9 of its lit).
 * Run by run the two are not compared: on the rays a join widens every point's ways, and the draws are keyed by a way's index, so
 * the two runs differ everywhere from tick 0 (said, measured). Calibrated: the hops (the join's far end 1 hop away, 8 on the
 * lattice) and the reader on a planted difference, at 1 hop (local) and at 5 (not).
 */
const JOIN_EV = [{ tick: 0, edit: { do: 'join' as const, from: '-4,0,0', to: '4,0,0' } }], JOIN_SEEDS = 8
const joinWorld = { space: cube(12), start: { lit: '.197869' }, events: JOIN_EV, sources: [{ name: 'S', points: { at: ['-4,1,0'] }, bright: '.04' }] }
const planted = (at: number): Measured => { const rows: Row[] = []; for (let s = 0; s < JOIN_SEEDS; s++) for (let d = 0; d <= 8; d++) for (let i = 0; i < 20; i++) { const noise = Math.sin(1 + s * 37 + d * 11 + i * 7) * .01; rows.push({ kind: 1, seed: s, n: d * 20 + i, d, dl: d, a: 1 + noise + (d === at ? .1 : 0), b: 1 + Math.sin(2 + s * 13 + d * 5 + i * 3) * .01 }) } return { ticks: 0, points: 0, ways: 0, level: 'rays', rows, bodies: [], seconds: 0, runs: 1 } }
const farOff = (j: ReturnType<typeof H.joinedOf>, exact: boolean) => j.by.filter(x => x.d >= 3 && (exact ? Math.abs(x.mu) > 1e-9 * Math.max(1e-30, Math.abs(x.base)) : x.se > 0 && Math.abs(x.mu) > 3 * x.se))
const joinsTest: Test = { version: 2, minutes: 90, world: joinWorld, charged: { start: { charge: 'sign(mod(x, 2) - .5)' } }, ask: { ticks: 120, from: 40, level: 'rays', seeds: JOIN_SEEDS }, needs: [], measure: H.joined,
  also: { field: { level: 'field', ask: { level: 'field', seeds: 1 } }, ...JOIN_ARMS },
  calibrate: [
    { name: 'hops through the join', analytic: () => { const s = space(cube(12), JOIN_EV.map(e => e.edit)), p = space(cube(12)), a = s.index('-4,0,0'), b = s.index('4,0,0'), dj = H.hops(s, [a]), dl = H.hops(p, [a]); return { ticks: 0, points: 0, ways: 0, level: 'rays', rows: [{ dj: dj[b], dl: dl[b] }], bodies: [], seconds: 0, runs: 1 } },
      expect: m => { const r = m.rows[0]; return { ok: r.dj === 1 && r.dl >= 4, says: `the join's far end is ${r.dj} hop away through it and ${r.dl} on the lattice`, value: r.dj } } },
    { name: 'a planted difference read where it is', analytic: () => planted(1), expect: m => { const near = farOff(H.joinedOf(m), false).length === 0, far = farOff(H.joinedOf(planted(5)), false).map(x => x.d)
      return { ok: near && far.length === 1 && far[0] === 5, says: `planted at 1 hop: ${near ? 'read as local' : 'read as far'}; planted at 5: flagged at ${far.join(', ') || 'none'}`, value: far.length } } }],
  judge(m, _t, theory, more) { return overArms(joinsOne(m, more.field, theory), Object.keys(JOIN_ARMS).filter(k => more[k]).map(k => [k, joinsOne(more[k], undefined, theory)])) },
}
function joinsOne(m: Measured, field: Measured | undefined, theory: string): V1 {
  const more: Record<string, Measured> = field ? { field } : {}
  {
    const r = H.joinedOf(m), f = more.field ? H.joinedOf(more.field) : undefined, offR = farOff(r, false), offF = f ? farOff(f, true) : []
    const said = (j: ReturnType<typeof H.joinedOf>, exact: boolean) => j.by.map(x => `${x.d}: ${x.mu.toExponential(1)}${exact ? '' : ` ± ${x.se.toExponential(1)}`}`).join(', ')
    const fieldNone = f ? f.by.every(x => x.mu === 0) : false, startDiff = r.start.filter(x => x > 0).length
    // inert: nothing differs on the field and no shell on the rays, near or far: plain everywhere, so locality is not put to the test
    const inert = fieldNone && r.by.every(x => !(x.se > 0 && Math.abs(x.mu) > 3 * x.se))
    return { state: offR.length || offF.length ? 'fails' : inert ? 'partial' : 'holds', value: offR.length + offF.length,
      says: `${theory}, a closed box of 12, a join from −4,0,0 to 4,0,0 and a dim held body (b .04) beside its first end, against the same world unjoined, lit a point (its own ways) over ticks 40-120 by hops from the join's ends (through the join): on the rays, ${JOIN_SEEDS} seeds, ${said(r, false)}${offR.length ? `; beyond 2 hops shells ${offR.map(x => x.d).join(', ')} differ past 3 SE` : '; beyond 2 hops every shell is plain within 3 SE'}${f ? `; on the field ${fieldNone ? 'nothing differs anywhere, not even beside the join: the join\'s way is a line alone (paired with itself), so what it holds goes to its other end and back and never onto the lattice\'s ways' : said(f, true)}` : ''}${startDiff ? `. Run by run the rays cannot be compared: in ${startDiff} of ${r.start.length} seeds they differ everywhere from tick 0, as a join widens every point's ways and the draws are keyed by a way's index - the aggregate is what is read` : ''}${inert ? '. Plain everywhere, near the join too: the join carries nothing onto the lattice, so locality holds only as nothing happens (partial)' : ''}`,
      overlay: { kind: 'curve', x: r.by.map(x => x.d), y: r.by.map(x => x.mu), ys: f ? [{ name: 'field', y: f.by.map(x => x.mu) }] : [], law: [{ name: 'plain beyond the join', x: r.by.map(x => x.d), y: r.by.map(() => 0) }], xlabel: 'hops from the join\'s ends (through it)', ylabel: 'lit a point, joined less plain' } }
  }
}
/**
 * An atom (atoms.bohr-radius, matter.stability, atoms.spectral-lines, atoms.lifetimes, quantum.discrete-spectrum): on the field, a
 * closed box of 12, a held nucleus at the middle sending + in every signed field the theory carries (b .04), against the same world
 * without it; settled 80 ticks, its cloud (the excess by shell) read over the last 20. Then the cloud kicked (every share within 3
 * of the nucleus raised by half) against the unkicked world, its ring-down read 40 ticks (session/Harnesses.ts cloud). The cloud of
 * an atom is the opposite sign round the nucleus (the electron is the cloud): read on the last signed field the theory carries
 * (charge where there is charge, else polarity, else lit). Calibrated on planted answers: a 1s cloud e^{−2r/a} (a 2), whose mean
 * radius is 1.5 of its radial peak, and a ring cos(.3t)e^{−.02t}, whose line the reader must give back.
 */
const ATOM = { settle: 80, window: 20, shells: 6, ring: 40, kick: { r: 3, amp: .5 } }
const atomSigns = (theory: string) => ['polarity', 'charge'].filter(f => carries(theory, f))
const atomWorld = (n = 12) => ({ space: cube(n), start: { lit: '.197869' }, level: 'field' as const, readings: { cloud: ATOM } as unknown as Partial<Readings>,
  sources: [{ name: 'N', points: { at: ['0,0,0'] }, bright: '.04', polarity: '1', charge: '1' }] })
const plantedCloud = (): Measured => { const rows: Row[] = []; for (let t = 0; t < 20; t++) for (let r = 0; r <= 12; r++) rows.push({ kind: 0, tick: t, r, n: r === 0 ? 1 : 4 * Math.PI * r * r, lit: r === 0 ? 0 : -Math.exp(-2 * r / 2) }); return { ticks: 0, points: 0, ways: 0, level: 'field', rows, bodies: [], seconds: 0, runs: 1 } }
const plantedRing = (): Measured => { const rows: Row[] = []; for (let t = 1; t <= 60; t++) rows.push({ kind: 1, tick: t, r: 0, n: 1, lit: Math.cos(.3 * t) * Math.exp(-.02 * t) }); return { ticks: 0, points: 0, ways: 0, level: 'field', rows, bodies: [], seconds: 0, runs: 1 } }
// what the whole box shifts by (a closed box: what the nucleus sends raises every shell alike, its outermost shell's excess) is taken off first
const oppositeOf = (c: ReturnType<typeof H.cloudOf>, of: string) => { const base = c.rho[c.R], held = c.rho.map((v, r) => (v - base) * c.n[r]), opp = held.map((v, r) => r < 1 ? 0 : of === 'lit' ? Math.max(0, v) : Math.max(0, -v)), tot = opp.reduce((a, v) => a + v, 0)
  return { opp, tot, peak: opp.reduce((b, v, r) => v > opp[b] ? r : b, 1), meanR: opp.reduce((a, v, r) => a + v * r, 0) / Math.max(1e-300, tot) } }
const atomCal: Calibration[] = [
  { name: 'a planted 1s cloud', analytic: plantedCloud, expect: m => { const o = oppositeOf(H.cloudOf(m), 'charge'), ratio = o.meanR / o.peak; return { ok: Math.abs(ratio - 1.5) < .1, says: `e^{−r}: mean radius ${o.meanR.toFixed(2)} over the peak's ${o.peak}, ${ratio.toFixed(2)} (1.5)`, value: ratio } } },
  { name: 'a planted 1s cloud cut at r 6 under a uniform shift', analytic: () => { const m = plantedCloud(); m.rows = m.rows.filter(r => r.r <= 6).map(r => ({ ...r, lit: r.lit + .01 })); return m },
    expect: m => { const o = oppositeOf(H.cloudOf(m), 'charge'), ratio = o.meanR / o.peak, outer = 36 * Math.exp(-6) / Array.from({ length: 60 }, (_, r) => r * r * Math.exp(-r)).reduce((a, v) => a + v, 0)
      return { ok: Math.abs(ratio - cutRatio(2, 6)) < .02 && o.peak === 2, says: `the outermost shell taken off: mean radius ${o.meanR.toFixed(2)} over the peak's ${o.peak}, ${ratio.toFixed(2)} (${cutRatio(2, 6).toFixed(2)} cut so, 1.5 uncut; ${pct(outer)} of the cloud sits in the shell taken off, and the cut at r 6 lowers the mean)`, value: ratio, hand: { outer } } } },
  { name: 'a planted line', analytic: plantedRing, expect: m => { const r = H.ringOf(m); return { ok: Math.abs(r.omega - .3) < .01 && Math.abs(r.gamma - .02) < .005, says: `cos(.3t)e^{−.02t}: ω ${r.omega.toFixed(3)}, γ ${r.gamma.toFixed(4)}, Q ${r.Q.toFixed(1)}`, value: r.omega } } }]
const atomTest = (judge: Test['judge'], also?: Test['also']): Test => ({ version: 1, minutes: 120, world: atomWorld(), charged: { start: { charge: 'sign(mod(x, 2) - .5)' } }, ask: { ticks: ATOM.settle + ATOM.ring, level: 'field' }, needs: [], measure: H.cloud, calibrate: atomCal, ...(also ? { also } : {}), judge })
const atomRead = (m: Measured, theory: string) => { const of = atomSigns(theory).at(-1) ?? 'lit', c = H.cloudOf(m, of), ring = H.ringOf(m, of), o = oppositeOf(c, of)
  return { of, c, ring, ...o, said: `on ${of}: the excess by shell ${c.rho.map(v => v.toExponential(1)).join(', ')} (r 0-${c.R}; the outermost's taken off as the box's own shift), ${o.tot > 0 ? `the ${of === 'lit' ? 'excess' : 'opposite sign'} round it peaking at r ${o.peak} with mean radius ${o.meanR.toFixed(2)}` : `no ${of === 'lit' ? 'excess' : 'opposite sign'} round it`}; it moved ${pct(c.drift)} over its window; kicked, its ring ${ring.zeros >= 2 ? `turns at ω ${ring.omega.toFixed(3)} and dies at γ ${ring.gamma.toFixed(3)} (Q ${ring.Q.toFixed(1)})` : `crosses zero ${ring.zeros} time${ring.zeros === 1 ? '' : 's'} and dies at γ ${ring.gamma.toFixed(3)}: overdamped`}` } }
const atomSaid = (theory: string) => `${theory} as written today, on the field, a held nucleus (b .04, + in every sign) in a closed box of 12 against none, settled ${ATOM.settle} ticks`
const atomOverlay = (a: ReturnType<typeof atomRead>): Overlay => ({ kind: 'curve', x: a.c.rho.map((_, r) => r), y: a.c.rho, law: [{ name: 'no cloud', x: a.c.rho.map((_, r) => r), y: a.c.rho.map(() => 0) }], xlabel: 'r from the nucleus', ylabel: `${a.of} a point, with the nucleus less without` })
const ringOverlay = (a: ReturnType<typeof atomRead>): Overlay => ({ kind: 'curve', x: a.ring.ticks, y: a.ring.x, law: [{ name: 'no ring', x: a.ring.ticks, y: a.ring.ticks.map(() => 0) }], xlabel: 'ticks after the kick', ylabel: 'the kick\'s excess within 4' })
// what a 1s cloud whose radial peak is at `a` reads as, cut at shell R with the outermost shell taken off (the reading's own bias: the
// critic's W41c, in a box of 12 a cut 1s of a 2 reads 1.26, not 1.5)
const cutRatio = (a: number, R: number) => { const rho = Array.from({ length: R + 1 }, (_, r) => -Math.exp(-2 * r / a)), w = rho.map((v, r) => r < 1 ? 0 : Math.max(0, -(v - rho[R])) * r * r), tot = w.reduce((u, v) => u + v, 0), mr = w.reduce((u, v, r) => u + v * r, 0) / tot, pk = w.reduce((b, v, r) => v > w[b] ? r : b, 1); return mr / pk }
const bohrTest = atomTest((m, _t, theory) => { const a = atomRead(m, theory), ratio = a.meanR / a.peak, want = cutRatio(a.peak, a.c.R)
  if (!(a.tot > 0)) return { state: 'fails', value: NaN, says: `${atomSaid(theory)}, ${a.said}: no cloud of the opposite sign to have a size`, overlay: atomOverlay(a) }
  const big = a.peak >= 2, oneS = Math.abs(ratio - want) <= .15, edge = a.c.R - a.peak <= 1
  return { state: big && oneS && !edge ? 'holds' : (big || oneS) && !edge ? 'partial' : 'fails', value: ratio, says: `${atomSaid(theory)}, ${a.said}; mean radius over peak ${ratio.toFixed(2)} (1s: 1.5; a 1s cloud peaking there reads ${want.toFixed(2)} on this cut), the peak ${big ? 'beyond' : 'at'} the nucleus's own neighbours${edge ? ' - at the read\'s edge, so the box sets it' : ''}`, overlay: atomOverlay(a) } })
const stabilityTest = atomTest((m, _t, theory) => { const a = atomRead(m, theory), steady = a.c.drift < .02, bound = a.tot > 0 && a.peak < a.c.R - 1
  return { state: steady && bound ? 'holds' : steady ? 'partial' : 'fails', value: a.c.drift, says: `${atomSaid(theory)}, ${a.said}: ${steady ? 'steady' : 'still moving'}${bound ? ', held inside the read' : a.tot > 0 ? ', but reaching the read\'s edge' : ', and with no cloud to hold'}`, overlay: atomOverlay(a) } })
const linesTest = atomTest((m, _t, theory) => { const a = atomRead(m, theory), sharp = a.ring.zeros >= 2 && a.ring.Q >= 5
  return { state: sharp ? 'holds' : a.ring.zeros >= 2 ? 'partial' : 'fails', value: a.ring.Q, says: `${atomSaid(theory)}, ${a.said}. ${sharp ? 'A sharp line' : a.ring.zeros >= 2 ? 'A broad line' : 'No line: the kick dies away without ringing'}`, overlay: ringOverlay(a) } })
const lifetimesTest = atomTest((m, _t, theory) => { const a = atomRead(m, theory), decays = a.ring.gamma > 0, expo = a.ring.straight < .25
  return { state: decays && expo ? 'holds' : decays ? 'partial' : 'fails', value: a.ring.gamma, says: `${atomSaid(theory)}, ${a.said}; the raised cloud ${decays ? `decays at ${a.ring.gamma.toFixed(3)} a tick (a lifetime of ${(1 / a.ring.gamma).toFixed(1)} ticks), ${expo ? 'exponentially' : `not as one exponential (its log ${a.ring.straight.toFixed(2)} off a line)`}` : 'stays raised'}`, overlay: ringOverlay(a) } })
const discreteTest = atomTest((m, _t, theory, more) => { const a = atomRead(m, theory), b = more['box 16'] ? atomRead(more['box 16'], theory) : undefined
  // the critic's W41: with no signed field there is no charge to bind a cloud (a nucleus on G is only gravity's hole): not posed
  if (!atomSigns(theory).length) return { state: 'not measurable', value: NaN, says: `${theory} carries no signed field, so a nucleus binds no cloud of the opposite sign (what is round it is gravity's hole): no bound system to have lines. ${atomSaid(theory)}, ${a.said} - a "before" for the state-chosen /t`, overlay: ringOverlay(a) }
  if (!(a.ring.zeros >= 2) || !b || !(b.ring.zeros >= 2)) return { state: 'fails', value: a.ring.zeros, says: `${atomSaid(theory)}, ${a.said}${b ? `; in a box of 16 its ring crosses zero ${b.ring.zeros} times` : ''}: no line to place, so no spectrum set by the binding`, overlay: ringOverlay(a) }
  const same = Math.abs(b.ring.omega / a.ring.omega - 1) <= .05
  return { state: same ? 'holds' : 'fails', value: b.ring.omega / a.ring.omega, says: `${atomSaid(theory)}: the line at ω ${a.ring.omega.toFixed(3)} in a box of 12 and ${b.ring.omega.toFixed(3)} in a box of 16: ${same ? 'set by the binding' : 'set by the box'}`, overlay: ringOverlay(a) } }, { 'box 16': { space: cube(16) } })
/**
 * Tides (gravity.tides; Newton 1687): the difference of the pull across a body, read on four dim test bodies (b .01) about R 12 from a
 * held dim source (b .05), on the field in an open box of 44: two along the line to the source (R 10 and 14) and two across it
 * (12, ±2). Each pull net of its twin (the test bodies alone), along x for the pair on the line and along y for the pair across, over
 * ticks 180-300 (settled by ~140 at R 12). Newton: stretched along the line and squeezed across it, the first difference −2 times
 * the second (∂F_x/∂x = 2GM/R³, ∂F_y/∂y = −GM/R³). Calibrated: the same read on an exact 1/R² pull gives −2.
 */
const TIDE = [['T+', '14,0,0'], ['T-', '10,0,0'], ['Ty+', '12,2,0'], ['Ty-', '12,-2,0']] as const
const tideProbes = TIDE.map(([name, at]) => ({ name, points: { at: [at] }, bright: '.01' }))
const tideOf = (pull: (b: number) => number[]): { along: number, across: number, ratio: number } => { const [p, q, u, v] = [0, 1, 2, 3].map(pull), along = p[0] - q[0], across = u[1] - v[1]; return { along, across, ratio: along / across } }
// Newton's ratio for these probes exactly (finite spread: −2.2-ish, not −2; the critic's W42)
const TIDE_EXACT = (() => { const f = TIDE.map(([, at]) => { const x = at.split(',').map(Number), r = Math.hypot(...x); return [-x[0] / r ** 3, -x[1] / r ** 3] }); return (f[0][0] - f[1][0]) / (f[2][1] - f[3][1]) })()
const tidesTest: Test = { version: 2, minutes: 300, world: { space: cube(44, 'open'), start: { lit: '.197869' }, level: 'field', sources: [S('.05'), ...tideProbes] }, twin: { sources: tideProbes },
  ask: { ticks: 300, every: 60, level: 'field', sent: true, track: true }, needs: ['matched', 'twin', 'edges'],
  calibrate: [{ name: 'an exact 1/R² pull', analytic: () => ({ ticks: 0, points: 0, ways: 0, level: 'field', rows: TIDE.map(([, at]) => { const x = at.split(',').map(Number), r = Math.hypot(...x); return { fx: -x[0] / r ** 3, fy: -x[1] / r ** 3 } }), bodies: [], seconds: 0, runs: 1 }),
    expect: m => { const t = tideOf(b => [m.rows[b].fx, m.rows[b].fy]); return { ok: Math.abs(t.ratio - TIDE_EXACT) < .01, says: `on −r̂/R², the difference along the line over across it: ${t.ratio.toFixed(3)} (−2 with δ → 0; the probes' finite spread makes it ${TIDE_EXACT.toFixed(3)})`, value: t.ratio } } }],
  judge(m, t, theory) {
    if (!m.track || !t?.track) return { state: 'unknown', says: 'no pulls followed' }
    const at = (x: Measured, k: number) => x.track!.findIndex(l => l.tick === k), [a, z] = [180, 300], i = at(m, a), j = at(m, z), ti = at(t, a), tj = at(t, z)
    if (i < 0 || j < 0 || ti < 0 || tj < 0) return { state: 'unknown', says: 'the window was not read' }
    const pull = (b: number) => [0, 1, 2].map(q => ((m.track![j].pull[b + 1][q] - m.track![i].pull[b + 1][q]) - (t.track![tj].pull[b][q] - t.track![ti].pull[b][q])) / (z - a))
    const r = tideOf(pull), want = TIDE_EXACT, near = Math.abs(r.ratio - want) <= .3, sign = r.along > 0 && r.across < 0
    return { state: near && sign ? 'holds' : sign ? 'partial' : 'fails', value: r.ratio,
      says: `${theory} on the field, a dim held source (b .05) and four dim test bodies about R 12, each pull net of its twin over ticks ${a}-${z}: along the line the far one is pulled ${r.along > 0 ? 'less' : 'more'} than the near one by ${Math.abs(r.along).toExponential(2)} a tick (${r.along > 0 ? 'stretched' : 'not stretched'}), across it the pair is pulled ${r.across < 0 ? 'together' : 'apart'} by ${Math.abs(r.across).toExponential(2)}; their ratio ${r.ratio.toFixed(2)} (Newton ${want.toFixed(2)} for these probes, −2 as their spread → 0)`,
      overlay: { kind: 'bars', names: ['along the line', 'across it'], y: [r.along, r.across], expect: [r.along, r.along / want], ylabel: 'difference of the pull across the body, a tick' } }
  } }
const superpositionQTest = slitTest((m, _t, theory) => { const s = H.slitsOf(m, SETS), lin = s.i2 <= .01, fr = s.i2 > .1 && s.fringes >= 2
  return { state: fr ? 'holds' : 'fails', value: s.i2, says: `${slitSaid(theory, s)}. ${fr ? 'Phases between the two paths make fringes: amplitudes add, not intensities' : lin ? 'What arrives adds as intensities (a real density, no phase): the superposition is of probabilities, not of complex amplitudes' : 'Two open differs from the sum a little, without fringes: no phase'}`, overlay: slitOverlay(s) } })
/**
 * Brownian motion (matter.brownian; Einstein 1905): a dim free body (b .02) in the settled vacuum on the rays, a box of 24 with its
 * ends joined, tracked over 240 ticks in 8 seeds (each its own world). Its mean squared displacement from where it began, over the
 * seeds, against time: a random walk goes as t¹ (⟨x²⟩ = 2Dt a direction), a coasting body as t², a body the vacuum never moves stays
 * at 0. Calibrated: the same read on a planted ±1 walk gives slope 1.
 */
const BROWN_SEEDS = 8, BROWN_T = 240
const brownBody = { name: 'A', points: { at: ['0,0,0'] }, bright: '.02', moves: true }
const msdOf = (tracks: number[][][]) => { const ticks = tracks[0].map((_, i) => i), out = ticks.slice(1).map(i => ({ i, m: tracks.reduce((u, tr) => u + (tr[i] ? tr[i].reduce((a, v, q) => a + (v - tr[0][q]) ** 2, 0) : 0), 0) / tracks.length })); return out }
const brownTest: Test = { version: 1, minutes: 90, world: { space: cube(24), start: { lit: '.197869' }, sources: [brownBody] },
  also: Object.fromEntries(Array.from({ length: BROWN_SEEDS - 1 }, (_, k) => [`seed ${k + 2}`, { seed: k + 2 }])), ask: { ticks: BROWN_T, every: 10, track: true }, needs: [],
  calibrate: [{ name: 'a planted ±1 walk', analytic: () => { let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, tracks = Array.from({ length: 64 }, () => { const p = [0, 0, 0], tr: number[][] = [[0, 0, 0]]; for (let t = 1; t <= BROWN_T; t++) { p[Math.floor(rnd() * 3)] += rnd() < .5 ? -1 : 1; if (t % 10 === 0) tr.push([...p]) } return tr })
      return { ticks: BROWN_T, points: 0, ways: 0, level: 'rays', rows: msdOf(tracks).map(x => ({ t: x.i * 10, msd: x.m })), bodies: [], seconds: 0, runs: 1 } as Measured },
    expect: m => { const k = slopeOf(m.rows.map(r => Math.log(r.t)), m.rows.map(r => Math.log(r.msd))); return { ok: Math.abs(k - 1) < .15, says: `⟨r²⟩ of a ±1 walk goes as t^${k.toFixed(2)} (1)`, value: k } } }],
  judge(m, _t, theory, more) {
    const runs = [m, ...Object.values(more)].filter(x => x?.track?.length), tracks = runs.map(x => x.track!.map(l => l.at[0]))
    if (tracks.length < 2) return { state: 'unknown', says: 'no tracks read' }
    const n = Math.min(...tracks.map(t => t.length)), cut = tracks.map(t => t.slice(0, n)), msd = msdOf(cut).filter(x => x.m > 0), moved = Math.max(0, ...msd.map(x => x.m))
    if (moved === 0) return { state: 'fails', value: 0, says: `${theory} on the rays: a dim free body (b .02) in the vacuum, ${tracks.length} seeds, ${BROWN_T} ticks: it never moved, so no random walk (a body's kicks come only from its own sending)` }
    const late = msd.filter(x => x.i * 10 >= 40), k = late.length >= 3 ? slopeOf(late.map(x => Math.log(x.i * 10)), late.map(x => Math.log(x.m))) : NaN
    const D = late.length ? late.at(-1)!.m / (6 * late.at(-1)!.i * 10) : NaN
    return { state: Math.abs(k - 1) <= .25 ? 'holds' : Number.isFinite(k) ? 'fails' : 'unknown', value: k,
      says: `${theory} on the rays: a dim free body (b .02) in the settled vacuum of a joined box of 24, ${tracks.length} seeds, ${BROWN_T} ticks: ⟨r²⟩ from its start reached ${moved.toFixed(2)}, going as t^${Number.isFinite(k) ? k.toFixed(2) : '?'} from tick 40 (a random walk 1, coasting 2)${Number.isFinite(D) ? `, D ≈ ${D.toExponential(2)} a tick` : ''}`,
      overlay: { kind: 'loglog', x: msd.map(x => x.i * 10), y: msd.map(x => x.m), slope: 1, at: msd.length ? msd[0].m / (msd[0].i * 10) : 1, xlabel: 'ticks', ylabel: '⟨r²⟩ over seeds' } }
  } }
const k = (state: State, says: string, research: string): Known => ({ state, says, research })
export const LAWS: Law[] = [
  // gravity
  { id: 'gravity.inverse-square', area: 'gravity', priority: 1, name: 'Inverse-square attraction (Newton)', physics: 'F = G m₁m₂/r², tested from 50 μm to the planets', ref: 'Kapner et al. 2007; Adelberger et al. 2003',
    known: { G: k('partial', 'Newton in the dim limit to 5% out to R 14 on the trade model; R8/R12 as 1/R²; bright bodies drag', 'memory flat-curves-need-no-draws; loop2/research.md R5') }, test: pullAt,
    picture: { companion: { kind: 'graph', type: 'loglog', why: 'the force law is a power: on log-log axes a slope, R²F flat where it holds; the world can only show arrows getting shorter' }, shows: 'a held body and dim test bodies at R 4 to 12, each pulled toward it; beside it the pull against R on log-log axes, a line of slope -2', test: true, expect: { kind: 'loglog-slope', line: 'the pull falls as 1/R²: on log-log axes a line of slope -2, R² F flat' }, measure: 'loglog' } },
  { id: 'gravity.no-short-push', area: 'gravity', priority: 2, name: 'Masses do not push apart up close', physics: 'gravity attracts at every range measured: no repulsion, and no Yukawa-like change of 1/r², down to 52 μm', ref: 'Kapner et al. 2007; Lee et al. 2020',
    theorem: 'force.short',
    test: shortPushTest,
    picture: { test: true, measure: 'bars', shows: 'a held body and dim bodies near it: inside a few steps they are pushed away rather than pulled', expect: { kind: 'loglog-slope', line: 'the pull at short R: with the law, toward the body at every R' } } },
  { id: 'gravity.gauss', area: 'gravity', priority: 1, name: 'What a body sends obeys Gauss', physics: 'the flux of a point source through any closed shell is the same', ref: 'Gauss 1813', test: flux(true),
    known: { G: k('holds', 'Gauss’s law and superposition hold for what a body sends', 'REPORT-2026-12-26.md §1') },
    picture: { companion: { kind: 'graph', type: 'loglog', why: 'what crosses each shell is a number per R, flat where Gauss holds; nothing in the world shows a flux' }, shows: 'the shells round a dim body glowing alike, each ring as bright as the next (field, open and joined box; rays, joined box, 3 seeds)', test: true, expect: { kind: 'equal-flux', line: 'what a body sends crosses every shell alike: each ring as thick as the first' }, measure: 'flux' }, configurable: true },
  { id: 'gravity.wep', area: 'gravity', priority: 1, name: 'Equivalence: all bodies fall alike', physics: 'η < 10⁻¹⁵ between materials', ref: 'MICROSCOPE, Touboul et al. 2022',
    test: wepWeak, known: { G: k('partial', 'dim bodies fall alike under reading A (not adopted); as written WEP fails', 'REPORT-2026-12-26.md §1, §6; memory critic-findings') },
    picture: { test: true, measure: 'bars', shows: 'a heavy and a light body let go side by side, falling together', expect: { kind: 'falling-pair', line: 'a heavy and a light body fall together' } } },
  { id: 'gravity.bending', area: 'gravity', priority: 1, name: 'Light bends twice Newton’s (γ = 1)', physics: '1.75″ at the Sun’s limb; γ − 1 = (2.1 ± 2.3)×10⁻⁵', ref: 'Bertotti, Iess, Tortora 2003',
    known: { G: k('fails', 'fails by the measured sign: a heading packet bends away from a held dim source, α ∝ 1/b on the field (§10.3, its sign confirmed with a settled source by the §42 audit); the rules give B = A (γ = −1). The derive\'s holds rests on the held metric\'s B = 1/A, found invalid (the critic\'s test-accuracy.md W2, 2026-12-28)', 'loop2/research.md §10.3; hyd/why.md §40, §42'), 'XOR+XOR': k('partial', 'past an intact closed space a beam bends toward it', 'hyd/why.md §40') },
    test: bendingTest,
    picture: { measure: 'curve', companion: { kind: 'diagram', type: 'lens', why: 'the lens geometry shows what bends and by how much against Newton, and the deflection against the impact parameter b is the law (α ∝ 1/b)' }, shows: 'a beam\'s path past a body, beside its straight twin', expect: { kind: 'bent-path', line: 'the straight path, Newton\'s half bend, and GR\'s full bend' } } },
  { id: 'gravity.shapiro', area: 'gravity', priority: 1, name: 'Shapiro delay', physics: 'an echo past the Sun is delayed, up to ~200 μs', ref: 'Shapiro 1964; Cassini 2003',
    known: { G: k('fails', 'fails by the measured sign: an advance on the field, not a delay (γ < 0, as light bending away and B = A); its range and b law not read. The derive\'s holds rests on the held metric\'s B = 1/A, found invalid (the critic\'s test-accuracy.md W2, 2026-12-28)', 'loop2/research.md R2; hyd/why.md §42') },
    picture: { shows: 'two pulses sent together, one past the body, arriving apart', expect: { kind: 'delayed-pulse', line: 'the pulse past the body arrives late by GR\'s delay' } } },
  { id: 'gravity.perihelion', area: 'gravity', priority: 3, name: 'Perihelion precession', physics: 'Mercury’s 43″ a century beyond Newton', ref: 'Le Verrier 1859; Einstein 1915',
    known: { G: k('not measurable', 'no orbit: a dim body is kicked off at its first step', 'loop2/research.md R3') },
    picture: { shows: 'an orbit\'s nearest point turning round, tick by tick', preset: 'solar.inner', expect: { kind: 'turning-ellipse', line: 'the ellipse turning by its precession each orbit' } } },
  { id: 'gravity.redshift', area: 'gravity', priority: 1, name: 'Gravitational redshift', physics: 'Δf/f = gh/c², to 10⁻⁴ (Gravity Probe A)', ref: 'Pound, Rebka 1960; Vessot 1980',
    test: rsfTest, known: { G: k('fails', 'no redshift on the rays; a clock as the internal share of motion is still to be read by identity', 'loop2/research.md R2; hyd/why.md §45') },
    picture: { test: true, measure: 'curve', shows: 'a clock low by a body and one high, beating apart', expect: { kind: 'beating-clocks', line: 'the clock low by the body beats slower by gh/c²' } } },
  { id: 'gravity.ppn-gamma', area: 'gravity', priority: 1, name: 'PPN γ = 1: space curves as much as time', physics: 'light is deflected (1 + γ)/2 times twice Newton\'s, γ = 1 to 2×10⁻⁵ (Cassini)', ref: 'Bertotti, Iess, Tortora 2003 (Cassini); Will 2014',
    known: { G: k('not measurable', 'γ is light\'s deflection over a slow body\'s in the same pull, less 1; the slow half is read (gravity.inverse-square, Newton in the dim limit), but light\'s is not: on the rays light is diffusive and no train reads a bend apart from its twin (gravity.bending held, 2026-12-27). The field\'s metric reading gives B = A, γ = −1, light bending away (memory metric-from-rules; gravity.shapiro), but that is the held metric, not light measured. To pose once light propagates: bending\'s trains against inverse-square\'s GM, α_light b / 2GM − 1', 'the critic\'s missing-tests.md 2; gravity.bending held') },
    picture: { shows: 'ghost: light bent past a body twice as much as a slow stone', expect: { kind: 'catalogue', line: 'light bent twice as much as a slow stone' } } },
  { id: 'gravity.redshift-fall', area: 'gravity', priority: 1, name: 'The redshift a fall implies', physics: 'a clock low in a potential runs slow by the potential the fall measures, Δf/f = ΔΦ/c² (the equivalence principle\'s redshift: Einstein 1907)', ref: 'Einstein 1907; Pound, Rebka 1960; Vessot 1980',
    known: { G: k('fails', 'the update rate falls as b/r round a held source, GR\'s sign and shape, at ~5% of the potential (~1.5% with m̄)', 'loop2/research.md §10.43') }, test: rsfTest,
    picture: { shows: 'a held body; the vacuum\'s ticking shaded, slower near it; beside it the shift against the fall\'s potential', test: true, expect: { kind: 'catalogue', line: 'the clock near the body slow by the potential the fall measures' }, measure: 'curve' } },
  { id: 'gravity.flat-curves', area: 'gravity', priority: 1, name: 'Flat rotation curves (a₀)', physics: 'v⁴ = G M a₀ below a₀ ≈ 1.2×10⁻¹⁰ m/s²', ref: 'McGaugh, Lelli, Schombert 2016 (SPARC)',
    known: { G: k('fails', 'drawing and settling rules give no root; flat only from a typed factor', 'memory flat-curves-need-no-draws, small-scale-g-as-is') },
    picture: { companion: { kind: 'diagram', type: 'rotation', why: 'a rotation curve - speed against radius, Kepler falling, the observed flat - is how the effect is seen and was found' }, shows: 'bodies circling a galaxy at one speed however far out', preset: 'galaxy.curves', expect: { kind: 'flat-curve', line: 'Kepler\'s falling speeds against the flat speeds observed' } } },
  { id: 'gravity.waves', area: 'gravity', priority: 2, name: 'Gravitational waves at c', physics: 'the speed of gravity is c to 10⁻¹⁵', ref: 'LIGO/Virgo GW170817',
    known: { G: k('fails', 'a ripple spreads, it does not travel', 'loop2/research.md R1') },
    picture: { shows: 'a ripple sent by a moving body, travelling out at c', expect: { kind: 'ripple-front', line: 'a ripple travelling out at c' } } },
  { id: 'gravity.cosmology', area: 'gravity', priority: 1, name: 'Accelerating expansion', physics: 'q₀ ≈ −0.55, Ω_Λ ≈ 0.69', ref: 'Riess et al. 1998; Planck 2018',
    known: { G: k('fails', 'the expansion decelerates', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'space growing from a point, faster as it goes', preset: 'space.expansion', expect: { kind: 'growing-space', line: 'space growing faster and faster' } } },
  // electromagnetism
  { id: 'em.coulomb', area: 'electromagnetism', needs: ['polarity'], priority: 1, name: 'Coulomb: inverse square between charges', physics: 'F = k q₁q₂/r²; the photon’s mass < 10⁻⁵⁴ kg', ref: 'Williams, Faller, Hill 1971',
    test: coulombTest, known: { XOR: k('partial', 'polarity is an unscreened 1/r on the field', 'memory em-on-new-g'), 'XOR+XOR': k('partial', 'Coulomb’s odd part read on the rays', 'hyd/why.md §31, §37') },
    picture: { test: true, measure: 'loglog', shows: 'an unlike pair drifting together beside a like pair drifting apart, side by side', expect: { kind: 'drift-arrows', line: 'unlike drift together, like apart, as 1/R²' } } },
  { id: 'em.signs', area: 'electromagnetism', needs: ['polarity'], priority: 1, name: 'Like charges repel, unlike attract', physics: 'by sign alone, at every distance', ref: 'Coulomb 1785',
    known: { XOR: k('unknown', 'read at R ≤ 8 in box 24, inside the near zone where a pull\'s sign depends on direction (research/test-audit.md, kit finding 5): not settled (the critic, 2026-12-28)', 'loop2/research.md R4'), 'XOR+XOR': k('partial', 'the field\'s odd part, (like − unlike)/2, has Coulomb\'s sign at R 10, 14 and 20 (3.05e-6, 1.97e-6, 1.20e-6), falling as R^−1.35; the even part, 100-300 times it and growing with R in a fixed box, is a box term, and is what read as "both attract". Bright bodies (b .1), rays unresolved (the critic\'s test-accuracy.md W3, the researcher agreeing, 2026-12-28)', 'loop2/research.md §10.45, §10.50, §10.25') },
    test: signsTest,
    picture: { test: true, measure: 'bars', companion: { kind: 'graph', type: 'bars', why: 'the push on B with A like and unlike, and their odd and even parts: the odd part\'s sign is the law, the even part is what does not follow the sign' }, shows: 'two opposite pulling together, then two alike pushing apart', preset: 'xor.opposite', then: ['xor.alike'], expect: { kind: 'drift-arrows', line: 'unlike drift together, like apart' } } },
  { id: 'em.charge', area: 'electromagnetism', needs: ['charge'], priority: 1, name: 'Charge is conserved', physics: 'no violation seen: τ(e → νγ) > 6.6×10²⁸ yr', ref: 'Borexino 2015', test: kept('charge'),
    known: { 'XOR+XOR': k('holds', 'charge kept by every rule, on the rays exactly', 'test/field.test.ts') },
    picture: { companion: { kind: 'diagram', type: 'ledger', why: 'as polarity: + and − made together, their difference held' }, shows: 'one ring for the sum of every charge, staying whole while rays meet and part (its world for now: the rays meeting and parting)', test: true, expect: { kind: 'sum-ring', line: 'the sum of every charge: a ring that stays whole' }, measure: 'sum' }, configurable: true },
  { id: 'conservation.charge-continuity', area: 'conservation', needs: ['charge'], priority: 1, name: 'Charge is kept locally', physics: '∂ρ_q/∂t + ∇·J_q = 0 in every volume, not only over the whole', ref: 'Maxwell 1865; Borexino 2015', test: continuityTest,
    picture: { test: true, measure: 'bars', companion: { kind: 'graph', type: 'bars', why: 'one bar a rule, without and with a body: the charge each makes, 0 where it is kept; where it is made is the body\'s point' }, shows: 'the charge on each point and what crosses each edge, adding up everywhere but at a body sending charge', expect: { kind: 'sum-ring', line: 'what a place gains is what crossed into it' } } },
  { id: 'em.polarity', area: 'electromagnetism', needs: ['polarity'], priority: 1, name: 'What is made in pairs adds to nothing', physics: 'pair creation and annihilation keep every charge', ref: 'Dirac 1931; Anderson 1933', test: kept('polarity'),
    known: { XOR: k('holds', 'polarity conserved exactly on both levels under the coin-flip dark landing', 'REPORT-2026-12-26.md §1') },
    picture: { companion: { kind: 'diagram', type: 'ledger', why: 'pairs are made and annihilated while + less − stays where it began: the + and the − there, mirrored, swelling and shrinking together, with their difference held, is the mechanism; a flat line is not' }, shows: 'pairs made and annihilated, + and − always even', test: true, expect: { kind: 'sum-ring', line: 'the sum of + and −: a ring that stays whole' }, measure: 'sum' }, configurable: true },
  { id: 'em.light', area: 'electromagnetism', priority: 1, name: 'Light: a transverse wave at c', physics: 'Maxwell’s equations in vacuum', ref: 'Maxwell 1865; Hertz 1887',
    known: { G: k('fails', 'no propagating mode: the vacuum’s response is damped', 'loop2/research.md R1') },
    picture: { shows: 'a pulse of light leaving a source as a front at c', expect: { kind: 'light-front', line: 'a front leaving at c, one step a tick' } } },
  // quantum
  { id: 'quantum.rydberg', area: 'quantum', needs: ['charge'], priority: 1, name: 'Hydrogen’s spectrum (Rydberg, 1/n²)', physics: 'Eₙ = −13.6 eV/n²', ref: 'Balmer 1885; Bohr 1913',
    known: { 'XOR+XOR': k('fails', 'the nucleus makes a sink, not a well; its rungs are evenly spaced', 'hyd/why.md §30; REPORT-2026-12-26.md §4') },
    picture: { companion: { kind: 'diagram', type: 'ladder', why: 'a level ladder shows the 1/n² crowding that the spectrum\'s series come from' }, preset: 'hydrogen.electron', shows: 'the levels of a nucleus, closer and closer as they rise', expect: { kind: 'level-ladder', line: 'levels at −1/n²: closer and closer as they rise' } } },
  { id: 'quantum.orbitals', area: 'quantum', needs: ['charge'], priority: 1, name: 'Orbital shapes (l, m)', physics: '(l + 1)² states to a shell, shaped as Y_lm', ref: 'Schrödinger 1926',
    known: { 'XOR+XOR': k('partial', 'isotropy gives l and m; radial nodes only near the nucleus', 'hyd/why.md; memory hydrogen-from-emission') },
    picture: { shows: 'the cloud round a nucleus taking its l, m shape', preset: 'hydrogen.electron', expect: { kind: 'orbital-shape', line: 'the Y_lm lobes of the state' } } },
  { id: 'quantum.interference', area: 'quantum', priority: 2, name: 'Interference: the double slit', physics: 'fringes at λ = h/p, one particle at a time', ref: 'Young 1802; Tonomura et al. 1989',
    known: { G: k('fails', 'no interference: nothing travels as a wave', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'one ray at a time through two slits, fringes building on a screen', expect: { kind: 'fringes', line: 'fringes at λ = h/p on the screen' } } },
  { id: 'quantum.uncertainty', area: 'quantum', priority: 1, name: 'The uncertainty relation', physics: 'σₓ σₚ ≥ ħ/2', ref: 'Heisenberg 1927; Kennard 1927' ,
    picture: { shows: 'a packet squeezed in place, spreading in heading', expect: { kind: 'spread-packet', line: 'the narrower in place, the wider in heading' } } },
  { id: 'quantum.dispersion', area: 'quantum', priority: 1, name: 'A free packet spreads as ω ∝ k²', physics: 'ω = ħk²/2m (Schrödinger)', ref: 'Schrödinger 1926',
    known: { G: k('fails', 'damped, not ω ∝ k²', 'loop2/research.md R1') },
    picture: { shows: 'a free packet spreading, its short waves outrunning its long', expect: { kind: 'spread-packet', line: 'the packet\'s width growing as ω ∝ k² has it' } } },
  { id: 'quantum.bell', area: 'quantum', priority: 2, name: 'Bell: CHSH beyond 2', physics: 'S up to 2√2; loophole-free violations', ref: 'Aspect 1982; Hensen et al. 2015',
    known: { G: k('fails', 'can’t exceed 2 on a lattice; across joins (two mouths) still open', 'loop2/research.md R7; hyd/why.md §36') },
    picture: { shows: 'two far detectors whose clicks agree more than any local plan allows', expect: { kind: 'chsh-dial', line: 'the dial at 2√2, past the classical 2' } } },
  { id: 'quantum.tsirelson', area: 'quantum', priority: 1, name: 'Correlations across joins stay within 2√2', physics: 'CHSH |S| ≤ 2√2 (Cirel\'son 1980); no signalling alone allows 4 (Popescu, Rohrlich 1994)', ref: 'Cirel\'son 1980; Popescu, Rohrlich 1994; Hensen et al. 2015', test: tsirelsonTest,
    picture: { test: true, measure: 'curve', companion: { kind: 'graph', type: 'curve', why: '|S| by ticks after the settings, against 2 (local) and 2√2 (quantum)' }, shows: 'two mouths joined by hand, each set one of two ways, their outcomes compared', expect: { kind: 'chsh-dial', line: 'the dial between 2 and 2√2, never past it, and neither side\'s rate moved by the other\'s setting' } } },
  { id: 'quantum.ballistic-spread', area: 'quantum', priority: 1, name: 'A free packet spreads ballistically', physics: 'σ² = σ₀² + (ħt/2mσ₀)²: linear in t late, faster for narrower packets; lattice quantum walks too', ref: 'Schrödinger 1926; Aharonov, Davidovich, Zagury 1993', test: spreadTest,
    picture: { test: true, measure: 'curve', companion: { kind: 'graph', type: 'curve', why: 'the packet\'s width² against time for two starting widths, against a ballistic t² from the narrow one' }, shows: 'a packet of heading let go in the settled vacuum, its width growing', expect: { kind: 'loglog-slope', line: 'width² against time: slope 2 late, the narrow packet spreading faster' } } },
  { id: 'matter.anderson', area: 'matter', priority: 2, name: 'Waves localise on a disordered graph', physics: 'past a disorder strength a wave\'s spreading stops (Anderson localisation); light too', ref: 'Anderson 1958; Wiersma et al. 1997', test: andersonTest,
    picture: { test: true, measure: 'curve', companion: { kind: 'graph', type: 'curve', why: 'the packet\'s ⟨r²⟩ against time, one line for each fraction of random joins: rising steadily is diffusion, flattening is localisation' }, shows: 'a packet let go in a vacuum with random joins, spreading or held', expect: { kind: 'loglog-slope', line: '⟨r²⟩ against time flattening once the joins are many enough' } } },
  { id: 'quantum.no-signalling', area: 'quantum', priority: 2, name: 'No signalling', physics: 'what is seen here does not depend on the setting there', ref: 'Ghirardi, Rimini, Weber 1980' ,
    test: noSignalTest,
    picture: { test: true, measure: 'bars', shows: 'one detector\'s clicks unchanged whatever is set at the other', expect: { kind: 'steady-clicks', line: 'one side\'s click rate the same whatever the other is set to' } } },
  { id: 'quantum.bunching', area: 'quantum', priority: 1, name: 'Thermal light bunches (g² = 2)', physics: 'g²(0) = 2 for thermal light, 1 for a laser', ref: 'Hanbury Brown, Twiss 1956',
    known: { G: k('not measurable', 'not posed: the stored runs read the vacuum\'s own churn through one mode, and the vacuum is no thermal light (it is driven, §10.29; in physics the vacuum gives no clicks). To be posed with N independent dim emitters and a detector over one packet spacing (the critic\'s test-accuracy.md W4, 2026-12-28). The vacuum\'s .78 is antibunched churn (exclusion), kept under quantum.antibunching', 'loop2/research.md §10.46, §10.29') },
    test: { ...clicksTest(false), held: 'not posed: it reads the vacuum\'s own churn, which is no thermal light (the critic\'s test-accuracy.md W4, 2026-12-28); to be posed with N independent dim emitters and a detector over one packet spacing' },
    picture: { test: true, companion: { kind: 'graph', type: 'g2', why: 'the correlation of two detectors\' clicks against the delay: thermal light at 2, a laser at 1, one emitter below 1 at τ = 0 - the graph HBT drew' }, shows: 'two detectors\' clicks, coming in pairs from thermal light', measure: 'g2', expect: { kind: 'bunched-clicks', line: 'thermal light: clicks in pairs, twice as often together' } } },
  { id: 'quantum.exclusion', area: 'quantum', needs: ['charge'], priority: 1, name: 'Exclusion and the periodic table', physics: 'two to an orbital; noble gases at Z = 2, 10, 18, 36, 54, 86', ref: 'Pauli 1925; Madelung 1936',
    known: { 'XOR+XOR': k('partial', 'a twin 3-sphere and one sign: 88 of 108 configurations, every noble gas (Rumer–Fet); spin’s 2 is put in', 'elements/elements-report.md') },
    picture: { shows: 'shells filling two at a time, the noble gases closing them', expect: { kind: 'shell-filling', line: 'two to a place, shells closing at the noble gases' } } },
  // relativity
  { id: 'relativity.c', area: 'relativity', priority: 1, name: 'Nothing outruns light', physics: 'one speed c for every observer, the limit of news', ref: 'Michelson, Morley 1887',
    known: { G: k('fails', 'news crosses about 3 steps a tick against a ray’s 1', 'loop2/research.md R6') }, test: newsTest,
    picture: { measure: 'curve', test: true, companion: { kind: 'graph', type: 'curve', why: 'an x-t diagram: how far a single flip\'s difference reaches against ticks, beside the light cone - nothing outside it if no news outruns a ray' }, shows: 'the front of what a body can know, never ahead of a ray', expect: { kind: 'news-cone', line: 'nothing ahead of the light cone' } } },
  { id: 'relativity.lorentz', area: 'relativity', priority: 1, name: 'No rest frame (Lorentz invariance)', physics: 'no preferred frame, to 10⁻¹⁸', ref: 'Kostelecký, Russell, Data Tables',
    known: { G: k('fails', 'the vacuum has a rest frame', 'loop2/research.md R6') },
    picture: { shows: 'the same pulse in a resting and a drifting vacuum, alike', expect: { kind: 'drifting-pulse', line: 'the same pulse in a drifting vacuum, alike' } } },
  { id: 'relativity.dilation', area: 'relativity', priority: 1, name: 'Moving clocks run slow', physics: 'by √(1 − v²/c²)', ref: 'Ives, Stilwell 1938; Bailey et al. 1977',
    known: { G: k('unknown', 'the derive\'s holds is circular: Kernel.ts `deciding` writes stand = m/√(m² + p²), so √(1 − v²) is the transport\'s definition, not derived (the critic\'s test-accuracy.md W1, 2026-12-28). The emergent readings disagree: a packet\'s turns a tick flat in speed (1.01 against .35, on a nearest-heading tag), and the driven 600-cell\'s sending falls linearly in β (§10.48). What must show it is relativity.internal-clock', 'hyd/why.md §45; loop2/research.md §10.48') },
    picture: { shows: 'a moving clock\'s beats spreading apart beside a resting one', expect: { kind: 'beating-clocks', line: 'the moving clock beats slower by √(1 − v²/c²)' } } },
  { id: 'relativity.mansouri-sexl', area: 'relativity', priority: 2, name: 'Round-trip light is isotropic in a moving frame (Mansouri–Sexl)', physics: 'an apparatus moving at β through the vacuum sees light\'s round trip along and across its motion take the same time (α, β, δ of Mansouri–Sexl at their Lorentz values), to 10⁻¹⁰', ref: 'Mansouri, Sexl 1977; Michelson, Morley 1887; Herrmann et al. 2009',
    known: { G: k('not measurable', 'not measurable on G as written: there is no apparatus to move (a dim body is kicked off at its first step, gravity.perihelion; a held one cannot move at β), and light has no round trip to time (it is diffusive, gravity.bending held: tags arrive straight at .26-.41 steps a tick, or not at all). The vacuum\'s rest frame (relativity.lorentz) predicts an anisotropy the size of β² once both exist; to pose then, joins carried at β, round-trip news counts along and across', 'the critic\'s missing-tests.md 3; gravity.bending held 2026-12-27') },
    picture: { shows: 'ghost: an apparatus drifting, light\'s two round trips ending together', expect: { kind: 'catalogue', line: 'two round trips in a moving apparatus ending together' } } },
  { id: 'relativity.isotropy', area: 'relativity', priority: 1, name: 'Space is the same every way', physics: 'no preferred direction, to 10⁻¹⁷', ref: 'Herrmann et al. 2009',
    test: isoTest, known: { G: k('partial', 'flux read in cones round axes and diagonals differs by /t reading', 'research/harness flux-field') },
    picture: { test: true, measure: 'bars', shows: 'a pulse from a point growing round, no way favoured', expect: { kind: 'round-pulse', line: 'a pulse growing round, no way favoured' } } },
  // conservation
  { id: 'conservation.momentum', area: 'conservation', priority: 1, name: 'Momentum: action equals reaction', physics: 'total momentum kept; Newton’s third law', ref: 'Newton 1687',
    test: momentumTest, known: { G: k('partial', 'the third law under reading A; as written a body drives itself', 'loop2/research.md R5, C1') },
    picture: { test: true, measure: 'curve', shows: 'two bodies passing, each turned as much as the other', preset: 'gravity.pass', expect: { kind: 'balanced-turns', line: 'each body turned as much as the other' } } },
  { id: 'conservation.heading', area: 'conservation', priority: 1, name: 'Heading kept exactly, numbers on the mean', physics: 'what moves keeps its momentum', ref: 'Noether 1918',
    known: { G: k('holds', 'Σ heading exact through every trade; the count on the mean only', 'loop2/research.md A8') }, test: headingTest,
    picture: { test: true, measure: 'bars', companion: { kind: 'graph', type: 'bars', why: 'one bar a rule: how much it changes Σ heading in one pass, 0 where it keeps it' }, shows: 'the sum of every ray\'s heading, one arrow that never moves', expect: { kind: 'fixed-arrow', line: 'the sum of every heading: an arrow that never moves' } } },
  { id: 'conservation.energy', area: 'conservation', priority: 1, name: 'Energy is conserved', physics: 'no violation seen', ref: 'Noether 1918' ,
    picture: { shows: 'one bar for everything there is, never changing', expect: { kind: 'fixed-bar', line: 'everything there is: a bar that never changes' } } },
  { id: 'conservation.angular', area: 'conservation', priority: 1, name: 'Angular momentum is conserved', physics: 'no violation seen', ref: 'Noether 1918',
    known: { G: k('unknown', 'pending the per-pass L ledger: §39 read a vortex ring\'s circulation on the field, gone in about 7 ticks at every size - a loss of coherence, not of L (viscous spreading would go as R²). A8 has L exact under /t, and under /1 in the open box; /c, /2 and folds unreported (the critic\'s test-accuracy.md W6, 2026-12-28)', 'hyd/why.md §39; loop2/research.md §10.47') },
    test: angularTest,
    picture: { test: true, measure: 'bars', companion: { kind: 'graph', type: 'bars', why: 'one bar a rule: how much it changes L in one pass, the ends counted, 0 where it keeps it' }, shows: 'a ring of rays turning, still turning', expect: { kind: 'turning-ring', line: 'a ring of rays turning, still turning' } } },
  { id: 'conservation.second-law', area: 'conservation', priority: 1, name: 'The second law', physics: 'a closed system’s entropy does not fall', ref: 'Clausius 1865',
    test: entropyTest, known: { G: k('unknown', 'not posed: "the vacuum settles from any start" is not entropy non-decrease. To be read: a coarse-grained Shannon entropy over local way patterns, tick by tick from far-off starts, checked for a monotone rise; the near-injective tick map (§10.21) keeps a fine-grained one nearly constant (the critic\'s test-accuracy.md W31, 2026-12-28)', 'REPORT-2026-12-26.md §1; loop2/research.md §10.21; the critic\'s test-accuracy.md W31') },
    picture: { shows: 'a world started in order, coming to an even churn', preset: 'vacuum', test: true, expect: { kind: 'ordering-churn', line: 'from order to an even churn, never back' }, measure: 'curve' } },
  // matter
  { id: 'matter.more-vacuum-near-mass', area: 'matter', priority: 1, name: 'More vacuum near mass', physics: 'the user\'s picture: a body holds more room (vacuum) about it than empty space does, falling off with distance; fitted to SPARC it wanted √M/R² of extra vacuum', ref: 'the user, 2026-12 (memory more-vacuum-near-mass); McGaugh, Lelli, Schombert 2016 for the curves',
    known: { G: k('unknown', 'one seed of gravity.hubble\'s world read 2284 at r < 2 against 1808 and 1955 further out (the critic\'s W36); the settled vacuum held extra only within ~5 steps (memory more-vacuum-near-mass)', 'the critic\'s test-accuracy.md W36') }, test: roomTest,
    picture: { shows: 'a dim body with the vacuum made about it shaded, more near, against the same space without it', test: true, expect: { kind: 'catalogue', line: 'more room near the body, falling off outward' }, measure: 'curve' } },
  { id: 'matter.vacuum', area: 'matter', priority: 1, name: 'Empty space is steady', physics: 'the vacuum is the same everywhere and always', ref: '—', test: vacuum,
    known: { G: k('holds', 'settles from any start, rays and field agreeing', 'REPORT-2026-12-26.md §1') },
    picture: { companion: { kind: 'none', why: 'a calm box is the effect: the world shows it whole; a trace of a flat number adds nothing beyond its chip' }, shows: 'empty space churning evenly, never still and never different', test: true, expect: { kind: 'even-churn', line: 'the same churn everywhere, always' }, measure: 'level' }, configurable: true },
  { id: 'matter.stability', area: 'matter', needs: ['charge'], priority: 1, name: 'Matter is stable', physics: 'atoms don’t collapse; bulk matter has a floor', ref: 'Dyson, Lenard 1967; Lieb 1976',
    known: { 'XOR+XOR': k('partial', 'an intact nucleus of closed space holds its level in every seed', 'hyd/why.md §45; hyd/nucleus-report.md') },
    picture: { shows: 'a nucleus of closed space taking electrons and holding its level', expect: { kind: 'held-level', line: 'the nucleus holding its level' } } },
  // gravity, more
  { id: 'gravity.first-law', area: 'conservation', priority: 1, name: 'A free body coasts', physics: 'with no force on it a body keeps its speed and heading', ref: 'Newton 1687 (first law)', theorem: 'dynamics.selfpush',
    known: { G: k('unknown', 'withdrawn (research/test-audit.md): the v1 holds was a hand mass (drag made ~8000 times smaller); the "momentum rounds to 0 at natural mass" fail was the harness laying round(m v), not the body; the v3 rays "0% kept" was one seed of whole kicks. Re-measured as v4: momentum kept on the field past the switch-on, the rays over 30 seeds', 'research/test-audit.md (gravity.first-law)') },
    test: coasting, picture: { companion: { kind: 'graph', type: 'track', why: 'a body coasting is x against t, a straight line of slope v; its staircase of earned steps is seen there' }, shows: 'a body let go at a speed, alone in the vacuum, beside its ghost going straight on', test: true, expect: { kind: 'coasting-body', line: 'the ghost goes on at the same speed, straight' }, measure: 'track' } },
  { id: 'gravity.superposition', area: 'gravity', priority: 1, name: 'Pulls add', physics: 'the pull of many bodies is the sum of each one’s', ref: 'Newton 1687', theorem: 'gravity.superposition',
    test: supTest, known: { G: k('holds', 'superposition holds for what a body sends', 'REPORT-2026-12-26.md §1; derivations/G.md gravity.superposition') },
    picture: { test: true, measure: 'bars', shows: 'two bodies’ arrows of pull at a point, and their sum', expect: { kind: 'adding-arrows', line: 'the pull at a point is the two pulls added' } } },
  { id: 'gravity.no-shielding', area: 'gravity', priority: 1, name: 'Nothing shields gravity', physics: 'a body between two others takes nothing from their pull (Majorana: h < 10⁻²¹ m²/kg)', ref: 'Majorana 1920; Unnikrishnan, Gillies 2000', theorem: 'gravity.shielding',
    test: shieldTest, known: { G: k('fails', 'a third body on the line takes s ≈ 0.52 b of the pull, 32% when bright', 'derivations/G.md gravity.shielding') },
    picture: { test: true, measure: 'bars', shows: 'two bodies pulling across a third set between them, the pull unchanged', expect: { kind: 'unshielded', line: 'the pull across the middle body is as without it' } } },
  { id: 'gravity.shell-theorem', area: 'gravity', priority: 2, name: 'Newton’s shell theorem', physics: 'outside a round shell it pulls as a point; inside it, not at all', ref: 'Newton 1687 (Principia I.70–71)', theorem: 'gravity.superposition',
    test: shellTest, known: { G: k('holds', 'g inside a shell = 0, from superposition (derived, not measured)', 'derivations/G.md gravity.superposition') },
    picture: { test: true, measure: 'bars', shows: 'a hollow shell of bodies: test points inside drift nowhere, outside fall to its middle', expect: { kind: 'hollow-shell', line: 'still inside, falling to the middle outside' } } },
  { id: 'gravity.horizon', area: 'gravity', priority: 3, name: 'Black holes have horizons', physics: 'within r = 2GM/c² nothing gets out; seen by the EHT and in mergers', ref: 'Schwarzschild 1916; EHT 2019', theorem: 'gravity.horizon',
    known: { G: k('unknown', 'bright bodies are the theory’s black-hole limit; not measured', 'spec/dim-bodies.md; derivations/G.md gravity.horizon') },
    picture: { shows: 'rays sent round a bright body: inside a radius none come out', expect: { kind: 'horizon', line: 'inside the ring nothing gets out' } } },
  // electromagnetism, more
  { id: 'em.magnetism', area: 'electromagnetism', needs: ['charge'], priority: 2, name: 'Moving charge makes magnetism', physics: 'currents attract or repel; F = q v × B (Ampère, Lorentz)', ref: 'Ampère 1820; Lorentz 1895',
    known: { 'XOR+XOR': k('unknown', 'currents not measured (listed missing by critic round 11)', 'loop2/research.md, critic round 11') },
    picture: { shows: 'two parallel streams of charge, drawn together when alike, apart when opposite', expect: { kind: 'current-pull', line: 'parallel currents pull together, opposite push apart' } } },
  { id: 'em.quantized', area: 'electromagnetism', needs: ['charge'], priority: 1, name: 'Charge comes in units', physics: 'every charge is a whole multiple of e', ref: 'Millikan 1913',
    known: { 'XOR+XOR': k('unknown', 'a ray carries ±1, but what a body holds is not yet read as whole units', 'physics/theories/XOR+XOR.ray') },
    picture: { shows: 'a body’s charge read tick by tick, stepping in whole units', expect: { kind: 'charge-steps', line: 'it steps one unit at a time' } } },
  { id: 'em.radiation-pressure', area: 'electromagnetism', priority: 2, name: 'Light pushes', physics: 'light carries momentum E/c', ref: 'Lebedev 1901; Nichols, Hull 1903',
    picture: { shows: 'a beam on a free body, the body pushed along it', expect: { kind: 'pushed-body', line: 'the body is pushed along the beam' } } },
  { id: 'em.refraction', area: 'electromagnetism', priority: 2, name: 'Refraction (Snell’s law)', physics: 'n₁ sin θ₁ = n₂ sin θ₂ at a boundary', ref: 'Snell 1621; Descartes 1637',
    known: { G: k('unknown', '/t is refraction at a point; its field forms are approximate (the rays spread headings 1.4× more under one a point)', 'refraction/; research/harness/flux-field.ts') },
    picture: { shows: 'a beam crossing into a denser region, bending toward the normal', expect: { kind: 'snell', line: 'the beam bends as Snell’s law has it' } } },
  { id: 'em.energy-frequency', area: 'electromagnetism', priority: 2, name: 'Light’s energy goes with its frequency (E = hν)', physics: 'one quantum carries hν', ref: 'Planck 1900; Einstein 1905',
    known: { G: k('partial', 'the self-push per unit pull is ordered by the spectral slope (the dose test)', 'hyd/why.md §43') },
    picture: { shows: 'two trains of light, the denser one pushing harder', expect: { kind: 'frequency-dose', line: 'the push grows with the frequency' } } },
  // quantum, more
  { id: 'quantum.born', area: 'quantum', priority: 2, name: 'The Born rule: no third-order interference', physics: 'Sorkin’s κ = 0, to 10⁻²', ref: 'Sorkin 1994; Sinha et al. 2010',
    known: { G: k('unknown', 'on the rays not resolvable at feasible cost; on the field the mean is not additive, a weak nonlinearity, not interference', 'loop2/research.md §10.38, §10.42') },
    picture: { shows: 'three slits, each pair and all three open: all three is the pairs added, less the singles', expect: { kind: 'no-third-order', line: 'all three open is the pairs added, less the singles' } } },
  { id: 'quantum.lines', area: 'quantum', needs: ['charge'], priority: 1, name: 'Atoms jump between levels', physics: 'discrete lines: an atom absorbs and emits only between its levels', ref: 'Kirchhoff, Bunsen 1859; Franck, Hertz 1914',
    known: { 'XOR+XOR': k('partial', 'each electron steps the nucleus down one rung and the rung holds; hand-back refills; nothing from outside lifts it', 'REPORT-2026-12-26.md §4; films atom.form.*') },
    picture: { shows: 'a nucleus hit by rays, jumping a rung up and falling back', expect: { kind: 'level-jumps', line: 'it jumps whole rungs, never between' } } },
  { id: 'quantum.spin', area: 'quantum', needs: ['charge'], priority: 3, name: 'Spin ½ and spin-statistics', physics: 'an electron returns only after 720°; half-integer spins exclude', ref: 'Stern, Gerlach 1922; Pauli 1940',
    known: { 'XOR+XOR': k('fails', 'spin’s factor 2 is put in, not derived (the user’s call)', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'a body turned once, not yet as it was; turned twice, back', expect: { kind: 'spin-turn', line: 'back only after two whole turns' } } },
  { id: 'quantum.tunnelling', area: 'quantum', priority: 2, name: 'Tunnelling', physics: 'a packet crosses a barrier above its energy, falling off as e^(−2κa)', ref: 'Gamow 1928; Esaki 1958',
    picture: { shows: 'a packet at a wall, part of it found beyond', expect: { kind: 'tunnel', line: 'some gets through, less the thicker the wall' } } },
  { id: 'quantum.blackbody', area: 'quantum', priority: 2, name: 'Planck’s spectrum', physics: 'thermal light peaks at ν ∝ T and falls off as e^(−hν/kT)', ref: 'Planck 1900; COBE 1990',
    known: { G: k('fails', 'the vacuum as written is equipartition: the same power in every mode', 'loop2/research.md §10.37') },
    picture: { shows: 'the vacuum’s power per mode, against Planck’s curve', expect: { kind: 'planck-curve', line: 'power rises, peaks, and falls away' } } },
  { id: 'quantum.antibunching', area: 'quantum', priority: 1, name: 'One emitter antibunches (g² < 1)', physics: 'a single atom never gives two clicks at once', ref: 'Kimble, Dagenais, Mandel 1977',
    known: { G: k('partial', 'exclusion antibunches a mode on the rays; the source’s own light not resolved', 'loop2/research.md §10.46') },
    test: clicksTest(true),
    picture: { test: true, companion: { kind: 'graph', type: 'g2', why: 'the correlation of two detectors\' clicks against the delay: thermal light at 2, a laser at 1, one emitter below 1 at τ = 0 - the graph HBT drew' }, shows: 'two detectors on one emitter, never clicking together', measure: 'g2', expect: { kind: 'antibunched-clicks', line: 'never two clicks at once' } } },
  // relativity, more
  { id: 'relativity.aberration', area: 'relativity', priority: 2, name: 'Aberration', physics: 'a moving observer sees light come in tilted forward by v/c', ref: 'Bradley 1729',
    picture: { shows: 'rays falling on a body at rest and on one moving: tilted toward the motion', expect: { kind: 'tilted-rain', line: 'the moving one sees them tilted by v/c' } } },
  { id: 'relativity.doppler', area: 'relativity', priority: 1, name: 'Doppler shift', physics: 'f′ = f √((1 + β)/(1 − β)) for a source coming near', ref: 'Doppler 1842; Ives, Stilwell 1938',
    test: dopplerTest,
    picture: { measure: 'curve', companion: { kind: 'graph', type: 'curve', why: 'the rays crossing a plane ahead and behind against the speed, beside relativity\'s √((1±v)/(1∓v)) and Doppler\'s without a slowed clock: which line they follow is the law' }, shows: 'a moving source’s light bunched ahead, spread behind', expect: { kind: 'shifted-pulses', line: 'closer ahead, wider behind' } } },
  { id: 'relativity.mass-energy', area: 'relativity', priority: 1, name: 'E = mc²: mass trades with motion', physics: 'what moves gains in mass; a body’s energy is mc²', ref: 'Einstein 1905',
    known: { G: k('unknown', 'withdrawn as circular: the test read a body\'s stand, which Kernel.ts `deciding` writes as m/√(m² + p²), so inside² + v² = 1 is the definition of v read back (its own calibration says "exact by the definition"; the critic\'s test-accuracy.md W1, 2026-12-28). A body\'s clock as its internal motion traded against its motion through space (the user\'s idea) is to emerge: relativity.internal-clock', 'memory clock-is-internal-update; research/harness/clock.mjs') },
    test: massEnergyTest,
    picture: { measure: 'curve', companion: { kind: 'graph', type: 'curve', why: 'the inside rate against the speed, and inside² + v² beside 1: the trade is the flat line' }, shows: 'a body’s turning inside slowing as it moves faster, the two adding to c', expect: { kind: 'mass-trade', line: 'inside and through space add to c' } } },
  { id: 'relativity.gravitational-dilation', area: 'relativity', priority: 1, name: 'Clocks run slow near mass', physics: 'dτ/dt = √(1 − 2GM/rc²); GPS corrects 45 μs a day', ref: 'Hafele, Keating 1972; Chou et al. 2010', theorem: 'gravity.clock',
    test: gdTest, known: { G: k('partial', 'round a held dim source the update rate falls as b/r, the Newtonian shape, at ~5% of GR’s size', 'loop2/research.md §10.43; research/harness/nucprof.mjs') },
    picture: { test: true, measure: 'curve', shows: 'clocks at rings round a body, the nearer beating slower', expect: { kind: 'slowed-clocks', line: 'the nearer the body, the slower it beats' } } },
  // conservation, more
  { id: 'conservation.detailed-balance', area: 'thermodynamics', priority: 2, name: 'Equilibrium is time-symmetric', physics: 'at equilibrium every process is balanced by its reverse', ref: 'Boltzmann 1872; Onsager 1931',
    known: { G: k('fails', 'the vacuum is not in detailed balance: its cross-correlation is not time-symmetric', 'loop2/research.md §10.29') },
    picture: { shows: 'the vacuum run forward beside it run back, alike', expect: { kind: 'balanced-flows', line: 'forward and back look the same' } } },
  // consistency: the theory's own checks
  { id: 'consistency.rays-field', area: 'consistency', name: 'The rays and the field are one dynamics', physics: 'the continuous form is the rays’ mean, pass by pass', ref: 'derivations/G.md dynamics.equivalent', theorem: 'dynamics.equivalent',
    test: levelsTest, known: { G: k('partial', 'equal on the mean; under /t one a point the rays spread headings 1.4× more than the field', 'refraction/; derivations/G.md dynamics.equivalent') },
    picture: { test: true, measure: 'curve', shows: 'the rays and the field side by side, the same', expect: { kind: 'side-by-side', line: 'the two halves look alike' } } },
  { id: 'consistency.discrete-continuum', area: 'consistency', name: 'The discrete world agrees with the continuum', physics: 'a reading on the rays agrees with its derivation', ref: 'memory discrete-move-order-dependence',
    known: { G: k('partial', 'residual 5–8%, a correlation', 'memory discrete-move-order-dependence') },
    picture: { shows: 'the rays’ density beside the derived value', expect: { kind: 'side-by-side', line: 'the two halves look alike' } } },
  { id: 'consistency.readings-act', area: 'consistency', name: 'Every reading acts', physics: 'what the rules leave open changes the world when chosen', ref: 'test/trades.test.ts',
    known: { G: k('holds', 'every /t reading changes the hash, all distinct', 'test/trades.test.ts') },
    picture: { shows: 'one world under each reading, side by side, each different', expect: { kind: 'side-by-side', line: 'each reading, a different world' } } },
  { id: 'consistency.joins-local', area: 'consistency', name: 'Far from joins, the lattice is plain', physics: 'a join changes only what is near it', ref: 'test/trades.test.ts',
    known: { G: k('holds', 'far from the joins the field matches a plain space to 4×10⁻⁵ of its spread', 'test/trades.test.ts') },
    picture: { shows: 'a joined space beside a plain one, alike away from the joins', expect: { kind: 'side-by-side', line: 'alike away from the joins' } } },
  // ---- from research/catalogue.md (2026-12-27): what physics has to meet, each with its status from research ----
  { id: 'gravity.masses', area: 'gravity', name: 'Inertial, passive and active gravitational mass are one quantity', physics: 'inertial, passive and active gravitational mass are one quantity. Active = passive to 4×10⁻¹² (Kreuzer 1968; lunar ranging, Bartlett & van Buren 1986).', ref: 'Kreuzer 1968; lunar ranging, Bartlett & van Buren 1986', known: { G: k('unknown', 'inertial against gravitational is not posed: inertia is the lowering\'s mass (24·b or by hand), so comparing it tests a definition; active = passive (the test) is read at R 8 along one axis, at the edge of the anisotropic near zone, so it is unknown until read along more directions (the critic\'s test-accuracy.md W9, W10, 2026-12-28). The mass definitions in use disagree: hand-set 2000, natural 24·b, and m̄ = 0.277·24·b (`loop2/critic-round11.md` B4). "5% of GR" becomes 1.5% with m̄ (§10.43).', 'research/catalogue.md (gravity.masses); loop2/critic-round11.md, §10.43') }, priority: 1,
    test: massesTest,
    picture: { measure: 'bars', companion: { kind: 'graph', type: 'bars', why: 'one bar a pair of unlike bodies: the pull on each over the other\'s, at 1 when active and passive mass are one' }, shows: 'ghost: one body with three equal bars (kicked, falling, pulling). Live: the three measured bars.', expect: { kind: 'catalogue', line: 'one body with three equal bars (kicked, falling, pulling)' } } },
  { id: 'gravity.strong-equivalence', area: 'gravity', name: 'Self-gravitating bodies fall alike too', physics: 'self-gravitating bodies fall alike too (Nordtvedt effect). Lunar ranging gives η_N ≈ 10⁻⁴, and the triple pulsar gives Δ < 2.6×10⁻⁶ (Archibald et al. 2018; Voisin et al. 2020).', ref: 'Archibald et al. 2018; Voisin et al. 2020', test: wepStrong, known: { G: k('partial', 'prediction (violated). - The fall ratio depends on composition and size, at 1.7–2.4 for radius 1–2.5 (`critic/round6.md` l.43). - WEP breaks above b ≈ .02 (`loop2/state.md` predictions). - Confronting it needs brightness mapped to compactness.', 'research/catalogue.md (gravity.strong-equivalence); critic/round6.md, loop2/state.md') }, priority: 2,
    picture: { test: true, measure: 'bars', shows: 'ghost: a bright and a dim body falling together. Live: the bright one\'s measured track peeling off.', expect: { kind: 'catalogue', line: 'a bright and a dim body falling together' } } },
  { id: 'gravity.kepler', area: 'gravity', name: 'Bound orbits are ellipses, sweep equal areas and have T² ∝ a³', physics: 'bound orbits are ellipses, sweep equal areas and have T² ∝ a³ (Kepler 1609, 1619).', ref: 'Kepler 1609, 1619', known: { G: k('not measurable', 'not posed. No orbit exists: a dim body is kicked off at its first step, including under reading A with fractional momentum (`loop2/research.md` R3; REPORT §7; round 2 §2.3).', 'research/catalogue.md (gravity.kepler); loop2/research.md, §7, §2.3') }, priority: 3,
    picture: { shows: 'ghost: a closed ellipse with equal-area wedges. Live: the body\'s measured track.', expect: { kind: 'catalogue', line: 'a closed ellipse with equal-area wedges' } } },
  { id: 'gravity.aberration', area: 'gravity', name: 'The pull points at the source\'s present position, not its retarded one', physics: 'the pull points at the source\'s present position, not its retarded one. Laplace\'s bound is c_g > 7×10⁶ c for a retarded Newtonian pull. GR cancels the aberration to O(v²) (Laplace 1805; Carlip 2000).', ref: 'Laplace 1805; Carlip 2000', known: { G: k('unknown', 'not measured as written: the v3 "182% of the way to the retarded place" is withdrawn (research/test-audit.md: c taken as √2, test bodies in the near zone, a calibration larger than the effect); the old field\'s 2-3.6× (memory gravity-critique-audit) is to be re-read the same way', 'research/test-audit.md (gravity.aberration)') }, priority: 1,
    test: aberration, picture: { companion: { kind: 'none', why: 'the pull arrows on the world point at where the source is now, not where it was: the arrows are the effect; a light-cone diagram would add the retarded place (to build)' }, shows: 'ghost: the source moving, with a faint mark at its present place and one at its retarded place. Live: the test body\'s pull arrow, pointing at one of them.', test: true, expect: { kind: 'catalogue', line: 'the source moving, with a faint mark at its present place and one at its retarded place' }, measure: 'aim' } },
  { id: 'gravity.tides', area: 'gravity', name: 'Tidal acceleration is 2GMr/R³, which stretches a body along the…', physics: 'tidal acceleration is 2GMr/R³, which stretches a body along the line to the source (Newton 1687).', ref: 'Newton 1687', known: { G: k('unknown', 'not measured. It follows from 1/R² where that holds (critic-round11 A9: cheap, low information).', 'research/catalogue.md (gravity.tides)') }, priority: 2,
    picture: { shows: 'ghost: a round body stretched into an ellipse toward the source. Live: the measured pull arrows on its near and far points.', expect: { kind: 'catalogue', line: 'a round body stretched into an ellipse toward the source' } } },
  { id: 'gravity.lensing', area: 'gravity', name: 'Mass lenses the light behind it', physics: 'mass lenses the light behind it: Einstein rings, multiple images, and weak-lensing mass maps (Walsh, Carswell, Weymann 1979; Clowe et al. 2006).', ref: 'Walsh, Carswell, Weymann 1979; Clowe et al. 2006', known: { G: k('fails', 'fails by implication. It follows gravity.bending, which bends away on G.', 'research/catalogue.md (gravity.lensing)') }, priority: 3,
    picture: { shows: 'ghost: parallel rays converging to a focus behind a body. Live: the measured trains, diverging.', expect: { kind: 'catalogue', line: 'parallel rays converging to a focus behind a body' } } },
  { id: 'gravity.frame-dragging', area: 'gravity', name: 'A rotating mass drags inertial frames', physics: 'a rotating mass drags inertial frames: 37.2 ± 7.2 mas/yr against GR\'s 39.2 (Gravity Probe B, Everitt et al. 2011; LAGEOS, Ciufolini & Pavlis 2004).', ref: 'Gravity Probe B, Everitt et al. 2011; LAGEOS, Ciufolini & Pavlis 2004', known: { G: k('unknown', 'not measured. A vortex ring of heading is gone in ~7 ticks (hyd §39), so a rotating source can\'t yet be held.', 'research/catalogue.md (gravity.frame-dragging); §39') }, priority: 3,
    picture: { shows: 'ghost: a spinning body with the space around it swirling the same way. Live: the measured vacuum heading round it.', expect: { kind: 'catalogue', line: 'a spinning body with the space around it swirling the same way' } } },
  { id: 'gravity.geodetic', area: 'gravity', name: 'A gyroscope in orbit precesses geodetically', physics: 'a gyroscope in orbit precesses geodetically: 6601.8 ± 18.3 mas/yr against GR\'s 6606.1 (Everitt et al. 2011).', ref: 'Everitt et al. 2011', known: { G: k('not measurable', 'not posed. There is no orbit.', 'research/catalogue.md (gravity.geodetic)') }, priority: 3,
    picture: { shows: 'ghost: an arrow carried round an orbit, slowly turning. Live: the carried set\'s heading.', expect: { kind: 'catalogue', line: 'an arrow carried round an orbit, slowly turning' } } },
  { id: 'gravity.wave-emission', area: 'gravity', name: 'Binaries lose energy to quadrupole radiation', physics: 'binaries lose energy to quadrupole radiation. Hulse–Taylor\'s orbital decay agrees with GR to 0.9983 ± 0.0016 (Weisberg & Huang 2016). The double pulsar agrees to 1.3×10⁻⁴ (Kramer et al. 2021). Mergers chirp (GW150914, Abbott et al. 2016).', ref: 'GW150914, Abbott et al. 2016', known: { G: k('not measurable', 'not posed. There is no orbit.', 'research/catalogue.md (gravity.wave-emission)') }, priority: 3,
    picture: { shows: 'ghost: a binary spiralling in with rings leaving it. Live: the measured separation.', expect: { kind: 'catalogue', line: 'a binary spiralling in with rings leaving it' } } },
  { id: 'gravity.birkhoff', area: 'gravity', name: 'A spherically pulsating mass sends no monopole radiation outside it', physics: 'a spherically pulsating mass sends no monopole radiation outside it (Birkhoff 1923).', ref: 'Birkhoff 1923', known: { G: k('unknown', 'not measured. Since mass is emission here, an outgoing monopole wave at the vacuum\'s sound speed is expected: a prediction, not a failure (`loop2/critic-round11.md` A5b).', 'research/catalogue.md (gravity.birkhoff); loop2/critic-round11.md') }, priority: 2,
    picture: { shows: 'ghost: a breathing shell with still space outside it. Live: the measured outside field, rippling or still.', expect: { kind: 'catalogue', line: 'a breathing shell with still space outside it' } } },
  { id: 'gravity.hubble', area: 'gravity', name: 'Recession speed is proportional to distance, v = H₀d', physics: 'recession speed is proportional to distance, v = H₀d. H₀ = 67.4 ± 0.5 (Planck 2018) against 73.0 ± 1.0 km/s/Mpc (Riess et al. 2022). H₀t₀ ≈ 0.95 (Hubble 1929; Lemaître 1927).', ref: 'Hubble 1929; Lemaître 1927', known: { G: k('not measurable', 'no recession is measured between bodies. The "coasting" L ∝ t (§9.5) is a cloud spreading from one point into an empty box: its edge moves with the light front at EVEN24\'s mean step, 1.17 a tick, which is no Hubble flow. In a filled box (§10.26\'s bulk phase) room grows by a constant amount a tick; read as volume that is a ∝ t^(1/3), H = 1/3t, q = +2, which decelerates (gravity.cosmology). To be posed: two free dim bodies in a settled wrapped box, their graph distance in hops against t beside the room\'s growth (the critic\'s test-accuracy.md W27, 2026-12-28)', 'loop2/research.md §9.5, §10.26; the critic\'s test-accuracy.md W27') }, priority: 1,
    test: hubbleTest,
    picture: { test: true, measure: 'curve', companion: { kind: 'graph', type: 'curve', why: 'links between two marks and between two bodies against ticks, beside what coasting from the room\'s growth would give' }, shows: 'ghost: dots on a grid spreading, the far ones faster. Live: the measured separation of marked points.', expect: { kind: 'catalogue', line: 'dots on a grid spreading, the far ones faster' } } },
  { id: 'gravity.cmb', area: 'gravity', name: 'The cosmic background is a blackbody at 2.72548 ± 0.00057 K, with…', physics: 'the cosmic background is a blackbody at 2.72548 ± 0.00057 K, with deviations under 50 ppm and anisotropies with acoustic peaks (Mather et al. 1994; Fixsen 2009; Planck 2018).', ref: 'Mather et al. 1994; Fixsen 2009; Planck 2018', known: { G: k('fails', 'fails via quantum.blackbody. The power per mode is flat as written and ω^0.8 under own-ways (§10.37).', 'research/catalogue.md (gravity.cmb); §10.37') }, priority: 3,
    picture: { shows: 'ghost: a Planck curve. Live: the measured power per mode.', expect: { kind: 'catalogue', line: 'a Planck curve' } } },
  { id: 'gravity.bbn', area: 'gravity', name: 'Light elements formed in the first minutes', physics: 'light elements formed in the first minutes: Y_p ≈ 0.245, D/H = (2.527 ± 0.030)×10⁻⁵ (Alpher, Bethe, Gamow 1948; Cooke, Pettini, Steidel 2018).', ref: 'Alpher, Bethe, Gamow 1948; Cooke, Pettini, Steidel 2018', priority: 3,
    picture: { shows: 'ghost: a falling temperature line, with abundance bars freezing in. Live: none yet.', expect: { kind: 'catalogue', line: 'a falling temperature line, with abundance bars freezing in' } } },
  { id: 'gravity.structure', area: 'gravity', name: 'Large-scale structure has the baryon acoustic scale of ~150 Mpc', physics: 'large-scale structure has the baryon acoustic scale of ~150 Mpc (Eisenstein et al. 2005; Cole et al. 2005).', ref: 'Eisenstein et al. 2005; Cole et al. 2005', known: { G: k('unknown', 'not measured', 'research/catalogue.md (gravity.structure)') }, priority: 3,
    picture: { shows: 'ghost: a web of filaments. Live: the measured density field.', expect: { kind: 'catalogue', line: 'a web of filaments' } } },
  { id: 'gravity.rar', area: 'gravity', name: 'One radial acceleration relation for all galaxies, g_obs = g_bar/', physics: 'one radial acceleration relation for all galaxies, g_obs = g_bar/(1 − e^{−√(g_bar/a₀)}), with a₀ = 1.20 ± 0.02 ± 0.24×10⁻¹⁰ m/s² and scatter ~0.1 dex (McGaugh, Lelli, Schombert 2016).', ref: 'McGaugh, Lelli, Schombert 2016', known: { G: k('fails', 'fails. (as gravity.flat-curves). The hand hold fit SPARC at 0.089 dex, but it is hand-coded and withdrawn (memory:gravity-critique-audit).', 'research/catalogue.md (gravity.rar); memory:gravity-critique-audit') }, priority: 2,
    picture: { shows: 'ghost: the one RAR curve. Live: the measured (g_N, g) points.', expect: { kind: 'catalogue', line: 'the one RAR curve' } } },
  { id: 'gravity.btfr', area: 'gravity', name: 'Baryonic Tully–Fisher: M_b ∝ v_f⁴', physics: 'the baryonic mass of a disc galaxy goes as the fourth power of its flat rotation speed, slope 3.85 ± 0.09', ref: 'McGaugh et al. 2000; Lelli et al. 2019',
    known: { G: k('not measurable', 'not measurable until the rules give flat rotation curves: under G as written a body pulls as Newton in the dim limit with no a₀ (gravity.flat-curves), so there is no flat speed v_f to fit log M against; data/sparc-btfr is ready for the fit once a mechanism gives one', 'the critic\'s missing-tests.md 7; memory flat-curves-need-no-draws') },
    picture: { shows: 'ghost: galaxies on one line of slope 4 in log M against log v', expect: { kind: 'catalogue', line: 'galaxies on one line of slope 4' } } },
  { id: 'gravity.efe', area: 'gravity', name: 'The external field effect', physics: 'in an a₀ theory a system\'s internal dynamics depend on the uniform external field it falls in', ref: 'Chae et al. 2020; Chae 2023; Banik et al. 2024',
    known: { G: k('not measurable', 'not measurable until the rules give an a₀: with Newton\'s pull and no flat curves (gravity.flat-curves) there is no low-acceleration regime for an external field to switch off; to pose then, a pair with and without a uniform outside pull', 'the critic\'s missing-tests.md 8') },
    picture: { shows: 'ghost: a pair orbiting, flatter alone than in a strong outside pull', expect: { kind: 'catalogue', line: 'a pair orbiting, flatter alone than in a strong outside pull' } } },
  { id: 'gravity.a0-cosmic', area: 'gravity', name: 'A₀ ≈ cH₀/2π', physics: 'a₀ ≈ cH₀/2π (Milgrom 1983).', ref: 'Milgrom 1983', known: { G: k('unknown', 'withdrawn. - a₀ = .151 cH₀ on the continuous chain rested on the hand-coded hold (memory:holding-on-the-lattice, memory:gravity-critique-audit). - Every rate the rules make is O(1) a tick, so a₀ fixes a tick at ≈ 1.3 Gyr (`loop2/research.md` "#13").', 'research/catalogue.md (gravity.a0-cosmic); memory:holding-on-the-lattice, memory:gravity-critique-audit, loop2/research.md') }, priority: 3,
    picture: { shows: 'ghost: two bars, a₀ and cH₀/2π, of equal length. Live: the measured bars.', expect: { kind: 'catalogue', line: 'two bars, a₀ and cH₀/2π, of equal length' } } },
  { id: 'gravity.solar-a0', area: 'gravity', name: 'There is no a₀-sized anomaly inside the Solar System', physics: 'there is no a₀-sized anomaly inside the Solar System. The bound is ~10⁻³″/cy on Saturn\'s perihelion (Pitjeva & Pitjev 2013).', ref: 'Pitjeva & Pitjev 2013', known: { G: k('fails', 'fails for the hand hold:. Saturn ~6.9″/cy (memory:gravity-critique-audit; `loop2/state.md`). Not posed without a root mechanism.', 'research/catalogue.md (gravity.solar-a0); memory:gravity-critique-audit, loop2/state.md') }, priority: 2,
    picture: { shows: 'ghost: Newton\'s pull line at high g, untouched. Live: the measured residual.', expect: { kind: 'catalogue', line: 'Newton\'s pull line at high g, untouched' } } },
  { id: 'gravity.bullet-cluster', area: 'gravity', name: 'In colliding clusters the lensing mass is offset from the gas', physics: 'in colliding clusters the lensing mass is offset from the gas (Clowe et al. 2006). It is a challenge to dark-matter-free laws.', ref: 'Clowe et al. 2006', known: { G: k('not measurable', 'not posed. (needs lensing and flat curves).', 'research/catalogue.md (gravity.bullet-cluster)') }, priority: 3,
    picture: { shows: 'ghost: two passing crowds with the pull lumps ahead of them. Live: the measured pull centres.', expect: { kind: 'catalogue', line: 'two passing crowds with the pull lumps ahead of them' } } },
  { id: 'em.unscreened', area: 'electromagnetism', needs: ['polarity'], name: 'The field of a charge reaches without limit', physics: 'the field of a charge reaches without limit (a massless photon): m_γ < 10⁻¹⁸ eV (PDG; Ryutov 2007).', ref: 'PDG; Ryutov 2007', test: polScreenTest, known: { XOR: k('holds', 'holds (polarity). The flux is constant through every shell to r 13, with p ∝ 1/r grounded at the open ends. Screening is withdrawn everywhere (§10.4; `loop2/state.md` Audit). Under merge or bounce landings it is massive (`loop2/state.md`).', 'research/catalogue.md (em.unscreened); §10.4, loop2/state.md, loop2/state.md') }, priority: 1,
    picture: { test: true, measure: 'curve', shows: 'ghost: shells round a charge, each as bright as the next. Live: the measured polarity flux per shell.', expect: { kind: 'catalogue', line: 'shells round a charge, each as bright as the next' } } },
  { id: 'em.hierarchy', area: 'electromagnetism', needs: ['polarity'], name: 'Electric repulsion between two protons is 1.24×10³⁶ times their…', physics: 'electric repulsion between two protons is 1.24×10³⁶ times their gravity (CODATA).', ref: 'research/catalogue.md', known: { XOR: k('unknown', 'unsupported: the ratio ~0.06–0.1 divided the odd part by the even part, which is the box term, not gravity (the critic\'s test-accuracy.md W3, 2026-12-28). That nothing in the rules sets a 10³⁶ may still stand, but it is not measured: to be read as the odd force over the measured pull between the same two bodies at one R', 'research/catalogue.md (em.hierarchy); loop2/research.md, §7') }, priority: 1,
    picture: { shows: 'ghost: a huge electric bar beside a tiny gravity bar. Live: the two measured bars.', expect: { kind: 'catalogue', line: 'a huge electric bar beside a tiny gravity bar' } } },
  { id: 'em.superposition', area: 'electromagnetism', name: 'Electromagnetic fields superpose linearly in vacuum', physics: 'electromagnetic fields superpose linearly in vacuum. Light-by-light scattering appears only at QED order (ATLAS 2017).', ref: 'ATLAS 2017', test: emSupTest, known: { G: k('partial', 'partial. On the field the mean is not additive: it is a weak nonlinearity, I₃ ≈ I₂²/P (§10.42).', 'research/catalogue.md (em.superposition); §10.42') }, priority: 1,
    picture: { test: true, measure: 'bars', shows: 'ghost: two sources\' fields adding. Live: the measured joint field minus the sum.', expect: { kind: 'catalogue', line: 'two sources\' fields adding' } } },
  { id: 'em.lorentz-force', area: 'electromagnetism', needs: ['charge'], name: 'F = qv × B, which turns a moving charge and does no work', physics: 'F = qv × B, which turns a moving charge and does no work (Lorentz 1895).', ref: 'Lorentz 1895', known: { 'XOR+XOR': k('partial', 'partial. |h| is kept and the rotation averages to zero, with no bias along the charges or the motion (§10.44). Steering breaks Σheading per event (§10.40).', 'research/catalogue.md (em.lorentz-force); §10.44, §10.40') }, priority: 2,
    picture: { shows: 'ghost: a charge curling on a circle. Live: the measured heading\'s turn.', expect: { kind: 'catalogue', line: 'a charge curling on a circle' } } },
  { id: 'em.induction', area: 'electromagnetism', needs: ['charge'], name: 'A changing flux induces an opposing EMF', physics: 'a changing flux induces an opposing EMF (Faraday 1831; Lenz 1834).', ref: 'Faraday 1831; Lenz 1834', known: { 'XOR+XOR': k('not measurable', 'not posed', 'research/catalogue.md (em.induction)') }, priority: 3,
    picture: { shows: 'ghost: a moving magnet with a current answering in a loop. Live: none yet.', expect: { kind: 'catalogue', line: 'a moving magnet with a current answering in a loop' } } },
  { id: 'em.nondispersion', area: 'electromagnetism', name: 'Light in vacuum has one speed at every energy', physics: 'light in vacuum has one speed at every energy: E_QG,1 > 1.2 E_Planck (Fermi GRB 090510, Abdo et al. 2009).', ref: 'Fermi GRB 090510, Abdo et al. 2009', known: { G: k('fails', 'fails as measured. Dense beams drift at 0.18 c (0.26 under own-ways) and sparse ones at ~0.02 c, so the mean speed depends on energy (`loop2/state.md` Audit, §10.1).', 'research/catalogue.md (em.nondispersion); loop2/state.md, §10.1') }, priority: 1, test: dispTest,
    picture: { shows: 'a dense and a sparse train racing side by side; beside it each spacing\'s speed', test: true, expect: { kind: 'catalogue', line: 'a dense and a sparse train racing side by side' }, measure: 'curve' } },
  { id: 'em.vacuum-screening', area: 'electromagnetism', needs: ['charge'], priority: 1, name: 'A charged vacuum does not screen', physics: 'a plasma screens a charge as e^{−r/λ_D}; the real vacuum only runs α, from 1/137.036 to 1/127.95 at M_Z', ref: 'Debye & Hückel 1923; Uehling 1935; PDG 2024',
    known: { 'XOR+XOR': k('unknown', 'not measured: §10.4 has polarity unscreened under XOR; charge under XOR+XOR not read', 'the critic\'s missing-tests.md 10') }, test: screenTest,
    picture: { shows: 'a charged source in a vacuum of charged rays, the shells round it alike out to the edge; beside it R² × the charge on each shell', test: true, expect: { kind: 'equal-flux', line: 'what a charge sends crosses every shell alike: no screening' }, measure: 'curve' } },
  { id: 'em.radiation', area: 'electromagnetism', needs: ['charge'], name: 'An accelerated charge radiates P = q²a²/', physics: 'an accelerated charge radiates P = q²a²/(6πε₀c³), with a 1/R far field (Larmor 1897; Hertz 1888).', ref: 'Larmor 1897; Hertz 1888', known: { 'XOR+XOR': k('unknown', 'not measured', 'research/catalogue.md (em.radiation)') }, priority: 2,
    picture: { shows: 'ghost: a shaken charge shedding rings. Live: the measured excess flux.', expect: { kind: 'catalogue', line: 'a shaken charge shedding rings' } } },
  { id: 'em.polarisation', area: 'electromagnetism', needs: ['polarity'], name: 'Light is transverse', physics: 'light is transverse. A polariser passes cos²θ (Malus 1809; Fresnel & Arago 1819).', ref: 'Malus 1809; Fresnel & Arago 1819', known: { XOR: k('not measurable', 'not posed. (needs a rule: a polarisation label ⊥ the way; `loop2/critic-round11.md` A3).', 'research/catalogue.md (em.polarisation); loop2/critic-round11.md') }, priority: 3,
    picture: { shows: 'ghost: a beam through two turned filters, dimming as cos². Live: none yet.', expect: { kind: 'catalogue', line: 'a beam through two turned filters, dimming as cos²' } } },
  { id: 'em.reflection', area: 'electromagnetism', name: 'The angle of incidence equals the angle of reflection, with…', physics: 'the angle of incidence equals the angle of reflection, with Fresnel\'s coefficients (Fresnel 1823).', ref: 'Fresnel 1823', known: { G: k('unknown', 'not measured', 'research/catalogue.md (em.reflection)') }, priority: 2, test: reflTest,
    picture: { shows: 'a beam bouncing off a wall; beside it how much leaves at the equal angle and how much straight back', test: true, expect: { kind: 'catalogue', line: 'a beam bouncing at equal angles' }, measure: 'bars' } },
  { id: 'em.diffraction', area: 'electromagnetism', name: 'Waves bend round edges', physics: 'waves bend round edges. A single slit gives sinc² fringes, and a disc\'s shadow has a bright centre (Fresnel 1818; Arago 1818).', ref: 'Fresnel 1818; Arago 1818', known: { G: k('fails', 'on G\'s field two slits give exactly the sum of two singles, to 0.2–2.3% (§10.17): intensities add, with no amplitude to cancel, so no interference. The one route in the rules that can cancel is XOR\'s /M.1 (opposite polarities annihilate), on the rays, with an alternating-polarity train through two slits: untested (the critic\'s test-accuracy.md W29, 2026-12-28)', 'loop2/research.md §10.17; the critic\'s test-accuracy.md W29') }, priority: 2,
    picture: { shows: 'ghost: a fringe pattern behind a slit. Live: the measured flux per row.', expect: { kind: 'catalogue', line: 'a fringe pattern behind a slit' } } },
  { id: 'em.two-slit', area: 'electromagnetism', needs: ['polarity'], priority: 1, name: 'Two slits make fringes', physics: 'two slits give dark bands where the paths differ by half a wavelength, y_n = (n + ½)λL/d (Young 1804); single particles too (Jönsson 1961; Tonomura et al. 1989)', ref: 'Young 1804; Jönsson 1961; Tonomura et al. 1989', test: slitsTest,
    picture: { test: true, measure: 'curve', companion: { kind: 'graph', type: 'curve', why: 'the screen\'s rays against y for the alternating train and the alike one, with where the dark bands would be' }, shows: 'a train of + and − packets through two slits onto a screen', expect: { kind: 'even-churn', line: 'dark bands where the paths differ by half a period' } } },
  { id: 'em.aharonov-bohm', area: 'electromagnetism', needs: ['charge'], name: 'An enclosed flux shifts interference with no local field', physics: 'an enclosed flux shifts interference with no local field (Aharonov & Bohm 1959; Tonomura et al. 1986).', ref: 'Aharonov & Bohm 1959; Tonomura et al. 1986', known: { 'XOR+XOR': k('not measurable', 'not posed', 'research/catalogue.md (em.aharonov-bohm)') }, priority: 3,
    picture: { shows: 'ghost: fringes shifting round a hidden core. Live: none yet.', expect: { kind: 'catalogue', line: 'fringes shifting round a hidden core' } } },
  { id: 'em.monopoles', area: 'electromagnetism', needs: ['charge'], name: 'No magnetic monopoles have been found', physics: 'no magnetic monopoles have been found (Cabrera 1982 candidate unconfirmed; MoEDAL 2016 onward).', ref: 'Cabrera 1982 candidate unconfirmed; MoEDAL 2016 onward', known: { 'XOR+XOR': k('not measurable', 'not posed', 'research/catalogue.md (em.monopoles)') }, priority: 3,
    picture: { shows: 'ghost: field lines that always close. Live: none yet.', expect: { kind: 'catalogue', line: 'field lines that always close' } } },
  { id: 'quantum.superposition', area: 'quantum', name: 'States add linearly with complex amplitudes, and phases make the…', physics: 'states add linearly with complex amplitudes, and phases make the interference (Dirac 1930).', ref: 'Dirac 1930', priority: 2,
    picture: { shows: 'ghost: two waves adding to one. Live: the measured mean label.', expect: { kind: 'catalogue', line: 'two waves adding to one' } } },
  { id: 'quantum.de-broglie', area: 'quantum', name: 'Matter has a wavelength λ = h/p', physics: 'matter has a wavelength λ = h/p (de Broglie 1924; Davisson & Germer 1927).', ref: 'de Broglie 1924; Davisson & Germer 1927', priority: 3,
    picture: { shows: 'ghost: a moving body with a wave whose wavelength shortens as it speeds up. Live: none yet.', expect: { kind: 'catalogue', line: 'a moving body with a wave whose wavelength shortens as it speeds up' } } },
  { id: 'quantum.discrete-spectrum', area: 'quantum', name: 'Bound systems have discrete lines set by the binding, not by the box', physics: 'bound systems have discrete lines set by the binding, not by the box (Bohr 1913; Schrödinger 1926).', ref: 'Bohr 1913; Schrödinger 1926', known: { G: k('partial', 'partial. A ring cavity rings at its allowed k, ω_n = c_s k_n with c_s ≈ .93 and Q 3–6: a box of sound, linear in n/L, not 1/n² (§10.34). A broken nucleus emits no line (hyd §36.1).', 'research/catalogue.md (quantum.discrete-spectrum); §10.34, §36.1') }, priority: 2,
    picture: { shows: 'ghost: a ladder of sharp lines. Live: the measured spectrum.', expect: { kind: 'catalogue', line: 'a ladder of sharp lines' } } },
  { id: 'quantum.zero-point', area: 'quantum', name: 'The ground state keeps ħω/2 a mode, and the vacuum\'s fluctuation…', physics: 'the ground state keeps ħω/2 a mode, and the vacuum\'s fluctuation spectrum is ∝ ω³ (Planck 1912; Casimir 1948).', ref: 'Planck 1912; Casimir 1948', known: { G: k('fails', 'fails. There is no ω³ zero-point branch (§10.23).', 'research/catalogue.md (quantum.zero-point); §10.23') }, priority: 2,
    picture: { shows: 'ghost: an ω³ rise. Live: the measured spectrum.', expect: { kind: 'catalogue', line: 'an ω³ rise' } } },
  { id: 'quantum.casimir', area: 'quantum', name: 'Two plates attract with pressure −π²ħc/', physics: 'two plates attract with pressure −π²ħc/(240 d⁴), measured to 5% (Lamoreaux 1997) and to 15% for parallel plates (Bressi et al. 2002).', ref: 'Bressi et al. 2002', known: { G: k('fails', 'fails. From g 5 on the attraction is constant (Gauss for planes). At g ≤ 4 it alternates in sign. It is not 1/g⁴ (§10.9).', 'research/catalogue.md (quantum.casimir); §10.9') }, priority: 2,
    picture: { shows: 'ghost: two plates drawn in with force ∝ 1/g⁴. Live: the measured force at each g.', expect: { kind: 'catalogue', line: 'two plates drawn in with force ∝ 1/g⁴' } } },
  { id: 'quantum.photoelectric', area: 'quantum', needs: ['charge'], name: 'Emission has a threshold in frequency, with E = hν − φ independent…', physics: 'emission has a threshold in frequency, with E = hν − φ independent of intensity (Einstein 1905; Millikan 1916).', ref: 'Einstein 1905; Millikan 1916', known: { 'XOR+XOR': k('not measurable', 'not posed. It needs bound levels (`loop2/critic-round11.md` A5).', 'research/catalogue.md (quantum.photoelectric); loop2/critic-round11.md') }, priority: 3,
    picture: { shows: 'ghost: dim fast light knocking a charge out while bright slow light doesn\'t. Live: none yet.', expect: { kind: 'catalogue', line: 'dim fast light knocking a charge out while bright slow light doesn\'t' } } },
  { id: 'quantum.compton', area: 'quantum', name: 'Scattering shifts the wavelength by Δλ =', physics: 'scattering shifts the wavelength by Δλ = (h/mc)(1 − cos θ) (Compton 1923).', ref: 'Compton 1923', priority: 3,
    picture: { shows: 'ghost: a packet glancing off a body, redder after. Live: none yet.', expect: { kind: 'catalogue', line: 'a packet glancing off a body, redder after' } } },
  { id: 'quantum.hom', area: 'quantum', name: 'Two identical photons on a beam splitter leave together, a…', physics: 'two identical photons on a beam splitter leave together, a coincidence dip (Hong, Ou, Mandel 1987).', ref: 'Hong, Ou, Mandel 1987', priority: 3,
    picture: { shows: 'ghost: two packets meeting and leaving side by side. Live: none yet.', expect: { kind: 'catalogue', line: 'two packets meeting and leaving side by side' } } },
  { id: 'quantum.bose-condensation', area: 'quantum', name: 'Bosons below a critical temperature crowd into one state', physics: 'bosons below a critical temperature crowd into one state (Anderson et al. 1995; Davis et al. 1995).', ref: 'Anderson et al. 1995; Davis et al. 1995', priority: 3,
    picture: { shows: 'ghost: a cloud collapsing into one sharp peak. Live: none yet.', expect: { kind: 'catalogue', line: 'a cloud collapsing into one sharp peak' } } },
  { id: 'quantum.fermi-dirac', area: 'quantum', name: 'Fermion occupancy is 1/', physics: 'fermion occupancy is 1/(e^{(E−μ)/kT} + 1), a degenerate gas (Fermi 1926; DeMarco & Jin 1999).', ref: 'Fermi 1926; DeMarco & Jin 1999', known: { G: k('fails', 'fails. The occupancy is flat, with no energy ordering (§10.22).', 'research/catalogue.md (quantum.fermi-dirac); §10.22') }, priority: 2,
    picture: { shows: 'ghost: a step-like occupancy edge. Live: the measured occupancy.', expect: { kind: 'catalogue', line: 'a step-like occupancy edge' } } },
  { id: 'quantum.contextuality', area: 'quantum', name: 'Outcomes can\'t be assigned independently of the measurement context', physics: 'outcomes can\'t be assigned independently of the measurement context (Kochen & Specker 1967; Kirchmair et al. 2009).', ref: 'Kochen & Specker 1967; Kirchmair et al. 2009', priority: 3,
    picture: { shows: 'ghost: a grid of ±1 marks that can\'t all fit. Live: none yet.', expect: { kind: 'catalogue', line: 'a grid of ±1 marks that can\'t all fit' } } },
  { id: 'quantum.measurement', area: 'quantum', name: 'A repeated measurement gives the same result, and outcomes are…', physics: 'a repeated measurement gives the same result, and outcomes are single events with Born frequencies (von Neumann 1932).', ref: 'von Neumann 1932', priority: 3,
    picture: { shows: 'ghost: two filters in a row, the second passing all. Live: none yet.', expect: { kind: 'catalogue', line: 'two filters in a row, the second passing all' } } },
  { id: 'quantum.decoherence', area: 'quantum', name: 'Coupling to the environment destroys interference, at a rate…', physics: 'coupling to the environment destroys interference, at a rate rising with the separation (Zurek 1981; Brune et al. 1996).', ref: 'Zurek 1981; Brune et al. 1996', priority: 3,
    picture: { shows: 'ghost: fringes fading as a gas is let in. Live: none yet.', expect: { kind: 'catalogue', line: 'fringes fading as a gas is let in' } } },
  { id: 'quantum.zeno', area: 'quantum', name: 'Frequent measurement freezes a transition', physics: 'frequent measurement freezes a transition (Misra & Sudarshan 1977; Itano et al. 1990).', ref: 'Misra & Sudarshan 1977; Itano et al. 1990', priority: 3,
    picture: { shows: 'ghost: a state held by repeated flashes. Live: none yet.', expect: { kind: 'catalogue', line: 'a state held by repeated flashes' } } },
  { id: 'quantum.unitarity', area: 'quantum', name: 'Evolution is reversible and information is kept', physics: 'evolution is reversible and information is kept (von Neumann 1932; \'t Hooft\'s deterministic reading).', ref: 'von Neumann 1932; \'t Hooft\'s deterministic reading', test: unitarityTest, known: { G: k('partial', 'partial. It is nearly injective with room counted (§10.21). /1 has no reverse (§10.29).', 'research/catalogue.md (quantum.unitarity); §10.21, §10.29') }, priority: 2,
    picture: { test: true, measure: 'bars', shows: 'ghost: two different starts that never merge. Live: the measured distance between twin runs.', expect: { kind: 'catalogue', line: 'two different starts that never merge' } } },
  { id: 'quantum.lamb-shift', area: 'quantum', needs: ['charge'], name: 'Hydrogen\'s 2S₁/₂ lies 1057.8446', physics: 'hydrogen\'s 2S₁/₂ lies 1057.8446(29) MHz above 2P₁/₂ (Lamb & Retherford 1947; Bezginov et al. 2019).', ref: 'Lamb & Retherford 1947; Bezginov et al. 2019', known: { 'XOR+XOR': k('not measurable', 'not posed (prediction). If a screened pull ever binds, it puts 2s below 2p, far beyond the Lamb shift (Rogers et al. 1970; `loop2/state.md` predictions).', 'research/catalogue.md (quantum.lamb-shift); loop2/state.md') }, priority: 3,
    picture: { shows: 'ghost: two levels a hair apart. Live: none yet.', expect: { kind: 'catalogue', line: 'two levels a hair apart' } } },
  { id: 'quantum.electron-g2', area: 'quantum', needs: ['charge'], name: 'The electron\'s magnetic moment is g/2 = 1.00115965218059', physics: 'the electron\'s magnetic moment is g/2 = 1.00115965218059(13), to 0.13 ppt (Fan et al. 2023).', ref: 'Fan et al. 2023', priority: 3,
    picture: { shows: 'ghost: a spinning charge precessing a hair faster than it turns. Live: none yet.', expect: { kind: 'catalogue', line: 'a spinning charge precessing a hair faster than it turns' } } },
  { id: 'quantum.muon-g2', area: 'quantum', name: 'A_μ = 116 592 070.5', physics: 'a_μ = 116 592 070.5(14.8)×10⁻¹¹, to 127 ppb (Fermilab Muon g−2, 2025).', ref: 'Fermilab Muon g−2, 2025', priority: 3,
    picture: { shows: 'ghost: as for the electron. Live: none yet.', expect: { kind: 'catalogue', line: 'as for the electron' } } },
  { id: 'atoms.degeneracy', area: 'atoms', needs: ['charge'], name: 'Hydrogen\'s n-th level holds n² states, from its hidden SO', physics: 'hydrogen\'s n-th level holds n² states, from its hidden SO(4) symmetry (Fock 1935; Bargmann 1936).', ref: 'Fock 1935; Bargmann 1936', known: { 'XOR+XOR': k('holds', 'holds (shape). - The 3-sphere gives Fock\'s n² counting (REPORT §4). - The 600-cell\'s modes are 1, 4, 9, 16, 25, 36, 9, 16, 4 (`loop2/state.md` 27). - The field follows the rays\' ladder with the loop closure (REPORT §4).', 'research/catalogue.md (atoms.degeneracy); §4, loop2/state.md, §4') }, priority: 1,
    picture: { shows: 'ghost: n² dots a level. Live: the measured mode counts.', expect: { kind: 'catalogue', line: 'n² dots a level' } } },
  { id: 'atoms.madelung', area: 'atoms', needs: ['charge'], name: 'Subshells fill in n + l order, then n', physics: 'subshells fill in n + l order, then n (Madelung 1936; Klechkowski 1962).', ref: 'Madelung 1936; Klechkowski 1962', known: { 'XOR+XOR': k('holds', 'holds (shape); partial (dynamics). - The shape gives the Madelung order to 7p with zero fitted numbers (`elements/elements-report.md` §3). - The motion gives 8/8 shell ends with the uniform state read apart, which the user adopted; 6/8 counted as a state (§5). - The order inside an n + l group…', 'research/catalogue.md (atoms.madelung); elements/elements-report.md, §3, §5') }, priority: 1,
    picture: { shows: 'ghost: the diagonal arrows of the Madelung chart. Live: the measured order.', expect: { kind: 'catalogue', line: 'the diagonal arrows of the Madelung chart' } } },
  { id: 'atoms.exceptions', area: 'atoms', needs: ['charge'], name: '20 ground configurations break Madelung', physics: '20 ground configurations break Madelung (Cr, Cu, Nb, Mo, Ru, Rh, Pd, Ag, La, Ce, Gd, Pt, Au, Ac, Th, Pa, U, Np, Cm, Lr; NIST ASD, Kramida et al.).', ref: 'research/catalogue.md', known: { 'XOR+XOR': k('partial', 'partial. - The 20 misses are exactly the known exceptions (`elements/elements-report.md` §3). - But the largest gaps fall after the alkaline earths, and the exception boundaries are reversed (`loop2/state.md` 27b). - Prediction: 4d/5s and 5f/6d are the fragile boundaries.', 'research/catalogue.md (atoms.exceptions); elements/elements-report.md, §3, loop2/state.md') }, priority: 2,
    picture: { shows: 'ghost: the table with the exceptions marked. Live: the twin\'s gap per element.', expect: { kind: 'catalogue', line: 'the table with the exceptions marked' } } },
  { id: 'atoms.ionization', area: 'atoms', needs: ['charge'], name: 'First ionization energies form a sawtooth that peaks at the noble…', physics: 'first ionization energies form a sawtooth that peaks at the noble gases (He 24.587 eV, Li 5.392 eV; NIST).', ref: 'research/catalogue.md', known: { 'XOR+XOR': k('not measurable', 'not posed. No cloud holds on the rules (`elements/elements-report.md` §7.1). Thomas–Fermi from Z alone, not the rules, is 41% low.', 'research/catalogue.md (atoms.ionization); elements/elements-report.md, §7.1') }, priority: 2,
    picture: { shows: 'ghost: the sawtooth. Live: none yet.', expect: { kind: 'catalogue', line: 'the sawtooth' } } },
  { id: 'atoms.radii', area: 'atoms', needs: ['charge'], name: 'Atoms shrink across a period and jump at each alkali', physics: 'atoms shrink across a period and jump at each alkali (Slater 1964; Clementi, Raimondi, Reinhardt 1967).', ref: 'Slater 1964; Clementi, Raimondi, Reinhardt 1967', known: { 'XOR+XOR': k('not measurable', 'not posed. There is no cloud (§7.1). Thomas–Fermi, not the rules, gives inner orbitals within 2% and outer ones 27% large.', 'research/catalogue.md (atoms.radii); §7.1') }, priority: 2,
    picture: { shows: 'ghost: atoms drawn to scale along a period. Live: none yet.', expect: { kind: 'catalogue', line: 'atoms drawn to scale along a period' } } },
  { id: 'atoms.bohr-radius', area: 'atoms', needs: ['charge'], name: 'Hydrogen\'s size is set by a₀ = 0.529 Å, with ⟨r⟩₁ₛ = 1.5 a₀', physics: 'hydrogen\'s size is set by a₀ = 0.529 Å, with ⟨r⟩₁ₛ = 1.5 a₀ (Bohr 1913).', ref: 'Bohr 1913', known: { 'XOR+XOR': k('fails', 'fails. The − halo round a broken nucleus is made by hand-back, not captured, and spreads through the box (hyd §29; `loop2/state.md`). The `pulled` prototype gives a classical Boltzmann atmosphere in 1/r (`loop2/state.md` 27).', 'research/catalogue.md (atoms.bohr-radius); §29, loop2/state.md, loop2/state.md') }, priority: 1,
    picture: { shows: 'ghost: a small nucleus inside a much larger cloud. Live: the measured cloud.', expect: { kind: 'catalogue', line: 'a small nucleus inside a much larger cloud' } } },
  { id: 'atoms.spectral-lines', area: 'atoms', needs: ['charge'], name: 'Atoms emit sharp lines', physics: 'atoms emit sharp lines (Hα 656.28 nm), with Balmer\'s ratios (Balmer 1885; NIST ASD).', ref: 'Balmer 1885; NIST ASD', known: { 'XOR+XOR': k('fails', 'fails. A broken nucleus emits no rung-dependent period (hyd §36.1, B3). There are no lines, only a red trickle (`loop2/state.md` round 8). A dim emitter\'s gaps are random (§10.1).', 'research/catalogue.md (atoms.spectral-lines); §36.1, loop2/state.md, §10.1') }, priority: 1,
    picture: { shows: 'ghost: a few sharp lines. Live: the measured spectrum.', expect: { kind: 'catalogue', line: 'a few sharp lines' } } },
  { id: 'atoms.fine-structure', area: 'atoms', needs: ['charge'], name: 'Levels split by α²', physics: 'levels split by α² (2p₃/₂ − 2p₁/₂ = 10.97 GHz in H) (Sommerfeld 1916; Dirac 1928).', ref: 'Sommerfeld 1916; Dirac 1928', priority: 3,
    picture: { shows: 'ghost: one line splitting in two. Live: none yet.', expect: { kind: 'catalogue', line: 'one line splitting in two' } } },
  { id: 'atoms.hyperfine', area: 'atoms', needs: ['charge'], name: 'The 21 cm line is 1420.405751768 MHz', physics: 'the 21 cm line is 1420.405751768 MHz (Hellwig et al. 1970).', ref: 'Hellwig et al. 1970', priority: 3,
    picture: { shows: 'ghost: a level split by a hair. Live: none yet.', expect: { kind: 'catalogue', line: 'a level split by a hair' } } },
  { id: 'atoms.selection-rules', area: 'atoms', needs: ['charge'], name: 'Dipole transitions have Δl = ±1, with parity changing', physics: 'dipole transitions have Δl = ±1, with parity changing (Laporte 1924).', ref: 'Laporte 1924', known: { 'XOR+XOR': k('not measurable', 'not posed. (needs levels and lines).', 'research/catalogue.md (atoms.selection-rules)') }, priority: 3,
    picture: { shows: 'ghost: allowed arrows between levels. Live: none yet.', expect: { kind: 'catalogue', line: 'allowed arrows between levels' } } },
  { id: 'atoms.lifetimes', area: 'atoms', needs: ['charge'], name: 'Excited states decay spontaneously', physics: 'excited states decay spontaneously; H 2p → 1s has τ = 1.596 ns (Einstein 1917).', ref: 'Einstein 1917', known: { 'XOR+XOR': k('partial', 'partial. A raised nucleus stays raised (REPORT §4, "+ on its own ways lifts it higher, and it stays"), so it has no spontaneous decay. Broken modes fall onto an attractor in 10–20 ticks (hyd §45a).', 'research/catalogue.md (atoms.lifetimes); §4, §45') }, priority: 1,
    picture: { shows: 'ghost: an excited level emptying exponentially. Live: the measured rung against tick.', expect: { kind: 'catalogue', line: 'an excited level emptying exponentially' } } },
  { id: 'atoms.zeeman', area: 'atoms', needs: ['charge'], name: 'A magnetic field splits lines into triplets, ΔE = μ_B B m', physics: 'a magnetic field splits lines into triplets, ΔE = μ_B B m (Zeeman 1897).', ref: 'Zeeman 1897', priority: 3,
    picture: { shows: 'ghost: one line becoming three. Live: none yet.', expect: { kind: 'catalogue', line: 'one line becoming three' } } },
  { id: 'atoms.stark', area: 'atoms', needs: ['charge'], name: 'An electric field splits and shifts levels', physics: 'an electric field splits and shifts levels; hydrogen n = 2 splits linearly by 3ea₀E (Stark 1913).', ref: 'Stark 1913', known: { 'XOR+XOR': k('not measurable', 'not posed. (needs levels).', 'research/catalogue.md (atoms.stark)') }, priority: 3,
    picture: { shows: 'ghost: levels fanning out with field. Live: none yet.', expect: { kind: 'catalogue', line: 'levels fanning out with field' } } },
  { id: 'atoms.moseley', area: 'atoms', needs: ['charge'], name: '√ν', physics: '√ν(Kα) ∝ Z − 1 (Moseley 1913).', ref: 'Moseley 1913', known: { 'XOR+XOR': k('not measurable', 'not posed. The shape has no Z and no repulsion (`loop2/ideas-ledger.md` B5; `loop2/critic-round11.md` B7).', 'research/catalogue.md (atoms.moseley); loop2/ideas-ledger.md, loop2/critic-round11.md') }, priority: 3,
    picture: { shows: 'ghost: a straight line of √ν against Z. Live: none yet.', expect: { kind: 'catalogue', line: 'a straight line of √ν against Z' } } },
  { id: 'atoms.hund', area: 'atoms', needs: ['charge'], name: 'A partly filled subshell takes maximum multiplicity', physics: 'a partly filled subshell takes maximum multiplicity (Hund 1925).', ref: 'Hund 1925', known: { 'XOR+XOR': k('not measurable', 'not posed. Sheets are shells, not spin, and it is anti-Hund if forced (`loop2/ideas-ledger.md` B5).', 'research/catalogue.md (atoms.hund); loop2/ideas-ledger.md') }, priority: 3,
    picture: { shows: 'ghost: arrows spread one to a box before pairing. Live: none yet.', expect: { kind: 'catalogue', line: 'arrows spread one to a box before pairing' } } },
  { id: 'atoms.helium', area: 'atoms', needs: ['charge'], name: 'Helium\'s ground state binds 79.005 eV in all, and its first…', physics: 'helium\'s ground state binds 79.005 eV in all, and its first ionization is 24.587 eV (Hylleraas 1929; NIST).', ref: 'Hylleraas 1929; NIST', known: { 'XOR+XOR': k('not measurable', 'not posed. (no cloud holds).', 'research/catalogue.md (atoms.helium)') }, priority: 3,
    picture: { shows: 'ghost: two electrons sharing a shell. Live: none yet.', expect: { kind: 'catalogue', line: 'two electrons sharing a shell' } } },
  { id: 'chemistry.h2', area: 'chemistry', needs: ['charge'], name: 'Two hydrogen atoms bond', physics: 'two hydrogen atoms bond: r_e = 0.741 Å, D₀ = 36118.0696 cm⁻¹ (4.478 eV) (Heitler & London 1927; Hölsch et al. 2019).', ref: 'Heitler & London 1927; Hölsch et al. 2019', known: { 'XOR+XOR': k('fails', 'fails so far. Two held closed spaces feel nothing of each other at 1% (§10.33).', 'research/catalogue.md (chemistry.h2); §10.33') }, priority: 2,
    picture: { shows: 'ghost: two nuclei settling at one distance inside one cloud. Live: the measured force against separation.', expect: { kind: 'catalogue', line: 'two nuclei settling at one distance inside one cloud' } } },
  { id: 'chemistry.valence', area: 'chemistry', needs: ['charge'], name: 'Atoms bond in fixed numbers', physics: 'atoms bond in fixed numbers (H 1, O 2, N 3, C 4) (Frankland 1852; Lewis 1916).', ref: 'Frankland 1852; Lewis 1916', known: { 'XOR+XOR': k('not measurable', 'not posed', 'research/catalogue.md (chemistry.valence)') }, priority: 3,
    picture: { shows: 'ghost: atoms with their bond stubs. Live: none yet.', expect: { kind: 'catalogue', line: 'atoms with their bond stubs' } } },
  { id: 'chemistry.bond-angles', area: 'chemistry', needs: ['charge'], name: 'H₂O is bent at 104.5°, NH₃ at 106.7°, CH₄ at 109.47°', physics: 'H₂O is bent at 104.5°, NH₃ at 106.7°, CH₄ at 109.47° (Gillespie & Nyholm 1957).', ref: 'Gillespie & Nyholm 1957', known: { 'XOR+XOR': k('not measurable', 'not posed', 'research/catalogue.md (chemistry.bond-angles)') }, priority: 3,
    picture: { shows: 'ghost: a water molecule\'s angle. Live: none yet.', expect: { kind: 'catalogue', line: 'a water molecule\'s angle' } } },
  { id: 'chemistry.ionic', area: 'chemistry', needs: ['charge'], name: 'Ions bind in lattices', physics: 'ions bind in lattices; NaCl\'s lattice energy is 787 kJ/mol (Born & Landé 1918).', ref: 'Born & Landé 1918', known: { 'XOR+XOR': k('not measurable', 'not posed. em.signs fails, since like and unlike both attract.', 'research/catalogue.md (chemistry.ionic)') }, priority: 3,
    picture: { shows: 'ghost: a checkerboard of ± bodies. Live: none yet.', expect: { kind: 'catalogue', line: 'a checkerboard of ± bodies' } } },
  { id: 'chemistry.van-der-waals', area: 'chemistry', needs: ['polarity'], name: 'Neutral atoms attract as −C₆/r⁶', physics: 'neutral atoms attract as −C₆/r⁶ (London 1930).', ref: 'London 1930', known: { XOR: k('unknown', 'not measured. The short-range alternation between plates at g ≤ 4 is the nearest result (§10.9).', 'research/catalogue.md (chemistry.van-der-waals); §10.9') }, priority: 2,
    picture: { shows: 'ghost: two neutral bodies drifting together at short range. Live: the measured force.', expect: { kind: 'catalogue', line: 'two neutral bodies drifting together at short range' } } },
  { id: 'chemistry.chirality', area: 'chemistry', name: 'Mirror molecules have identical energies', physics: 'mirror molecules have identical energies (up to tiny weak-force effects), and life uses one hand (Pasteur 1848; van \'t Hoff 1874; Le Bel 1874).', ref: 'Pasteur 1848; van \'t Hoff 1874; Le Bel 1874', test: mirrorTest, known: { G: k('unknown', 'not measured', 'research/catalogue.md (chemistry.chirality)') }, priority: 2,
    picture: { test: true, measure: 'curve', shows: 'ghost: a pattern and its mirror side by side. Live: their measured evolutions.', expect: { kind: 'catalogue', line: 'a pattern and its mirror side by side' } } },
  { id: 'chemistry.electronegativity', area: 'chemistry', needs: ['charge'], name: 'Atoms pull bonding electrons by a periodic scale', physics: 'atoms pull bonding electrons by a periodic scale (F highest) (Pauling 1932).', ref: 'Pauling 1932', known: { 'XOR+XOR': k('not measurable', 'not posed', 'research/catalogue.md (chemistry.electronegativity)') }, priority: 3,
    picture: { shows: 'ghost: a shared cloud leaning toward one atom. Live: none yet.', expect: { kind: 'catalogue', line: 'a shared cloud leaning toward one atom' } } },
  { id: 'chemistry.arrhenius', area: 'chemistry', needs: ['charge'], name: 'Reaction rates follow k = A e^{−E_a/kT}', physics: 'reaction rates follow k = A e^{−E_a/kT} (Arrhenius 1889).', ref: 'Arrhenius 1889', priority: 3,
    picture: { shows: 'ghost: a rate climbing with heat. Live: none yet.', expect: { kind: 'catalogue', line: 'a rate climbing with heat' } } },
  { id: 'matter.extensivity', area: 'matter', needs: ['charge'], name: 'Energy and volume grow in proportion to N', physics: 'energy and volume grow in proportion to N: stability of the second kind (Lieb & Thirring 1975).', ref: 'Lieb & Thirring 1975', known: { 'XOR+XOR': k('not measurable', 'not posed. (no binding between closed spaces, §10.33).', 'research/catalogue.md (matter.extensivity); §10.33') }, priority: 3,
    picture: { shows: 'ghost: matter growing in proportion as it\'s added. Live: none yet.', expect: { kind: 'catalogue', line: 'matter growing in proportion as it\'s added' } } },
  { id: 'matter.sound', area: 'matter', name: 'Media carry sound at c_s = √', physics: 'media carry sound at c_s = √(K/ρ): 343 m/s in air (Laplace 1816).', ref: 'Laplace 1816', known: { G: k('partial', 'partial. There is a damped sound branch at c_s ≈ .93 c under own-ways, with Q ≤ 5.5. As written it is overdamped except near the zone edge (§10.28, §10.34). There is no Landau gap.', 'research/catalogue.md (matter.sound); §10.28, §10.34') }, priority: 2,
    picture: { shows: 'ghost: a compression wave crossing a box. Live: the measured heading current.', expect: { kind: 'catalogue', line: 'a compression wave crossing a box' } } },
  { id: 'matter.viscosity', area: 'matter', name: 'Fluids resist shear with a viscosity', physics: 'fluids resist shear with a viscosity; a gas\'s viscosity is independent of pressure (Navier 1822; Stokes 1845; Maxwell 1860).', ref: 'Navier 1822; Stokes 1845; Maxwell 1860', known: { G: k('holds', 'holds (as a fluid). - ν ≈ .14–.15 and D ≈ 1, with rays and field within 15% (`loop2/state.md`; `refraction/why.md` §3). - ν moves under /t readings (R1 .26; R3 frozen at .707). - There is no transverse branch, so it is a fluid, not a solid (§10.34).', 'research/catalogue.md (matter.viscosity); loop2/state.md, refraction/why.md, §3, §10.34') }, priority: 1,
    picture: { shows: 'ghost: a sheared flow smoothing out. Live: the measured shear profile.', expect: { kind: 'catalogue', line: 'a sheared flow smoothing out' } } },
  { id: 'matter.turbulence', area: 'matter', name: 'At high Reynolds number energy cascades as k^−5/3', physics: 'at high Reynolds number energy cascades as k^−5/3 (Kolmogorov 1941).', ref: 'Kolmogorov 1941', known: { G: k('not measurable', 'not posed. Re ≈ 7, and the ring is dead in ~7 ticks (hyd §39).', 'research/catalogue.md (matter.turbulence); §39') }, priority: 3,
    picture: { shows: 'ghost: eddies breaking into smaller eddies. Live: none yet.', expect: { kind: 'catalogue', line: 'eddies breaking into smaller eddies' } } },
  { id: 'matter.brownian', area: 'matter', name: 'A body in a medium random-walks, ⟨x²⟩ = 2Dt, with D = kT/', physics: 'a body in a medium random-walks, ⟨x²⟩ = 2Dt, with D = kT/(6πηa) (Einstein 1905; Perrin 1909).', ref: 'Einstein 1905; Perrin 1909', known: { G: k('fails', 'fails. It heats without bound, reaching 0.8–1 c in 300 ticks with no relaxation (§10.15, §10.19; `loop2/state.md` 27).', 'research/catalogue.md (matter.brownian); §10.15, §10.19, loop2/state.md') }, priority: 1,
    picture: { shows: 'ghost: a jittering body whose spread grows as √t. Live: the measured track.', expect: { kind: 'catalogue', line: 'a jittering body whose spread grows as √t' } } },
  { id: 'matter.diffusion', area: 'matter', name: 'Concentrations relax by Fick\'s law, J = −D∇n', physics: 'concentrations relax by Fick\'s law, J = −D∇n (Fick 1855; Fourier 1822).', ref: 'Fick 1855; Fourier 1822', known: { G: k('holds', 'holds. Heading diffuses with D ≈ 1 on both levels (`loop2/state.md`; `loop2/research.md` R1).', 'research/catalogue.md (matter.diffusion); loop2/state.md, loop2/research.md') }, priority: 1, test: fickTest,
    picture: { shows: 'a bar lit at one end and dark at the other, rays flowing down it; beside it the current at two lengths', test: true, expect: { kind: 'catalogue', line: 'a blob spreading smooth' }, measure: 'bars' } },
  { id: 'matter.phase-transitions', area: 'matter', name: 'Matter changes phase sharply, with critical points of universal…', physics: 'matter changes phase sharply, with critical points of universal exponents; 3D Ising β = 0.3265(3) (Landau 1937; Pelissetto & Vicari 2002).', ref: 'Landau 1937; Pelissetto & Vicari 2002', known: { G: k('unknown', 'not measured. The vacuum settles to one value from any start (`loop2/state.md`).', 'research/catalogue.md (matter.phase-transitions); loop2/state.md') }, priority: 2,
    picture: { shows: 'ghost: a curve with a kink at a critical point. Live: the measured ρ∞.', expect: { kind: 'catalogue', line: 'a curve with a kink at a critical point' } } },
  { id: 'matter.crystals', area: 'matter', needs: ['charge'], name: 'Solids are periodic lattices that diffract X-rays by Bragg\'s law', physics: 'solids are periodic lattices that diffract X-rays by Bragg\'s law (von Laue 1912; Bragg 1913).', ref: 'von Laue 1912; Bragg 1913', known: { 'XOR+XOR': k('not measurable', 'not posed. (no binding between closed spaces, §10.33).', 'research/catalogue.md (matter.crystals); §10.33') }, priority: 3,
    picture: { shows: 'ghost: a lattice of nuclei. Live: none yet.', expect: { kind: 'catalogue', line: 'a lattice of nuclei' } } },
  { id: 'matter.heat-capacity', area: 'matter', name: 'Solids have C = 3R at high T and C ∝ T³ at low T', physics: 'solids have C = 3R at high T and C ∝ T³ at low T (Dulong & Petit 1819; Debye 1912).', ref: 'Dulong & Petit 1819; Debye 1912', priority: 3,
    picture: { shows: 'ghost: a rising curve flattening at 3R. Live: none yet.', expect: { kind: 'catalogue', line: 'a rising curve flattening at 3R' } } },
  { id: 'matter.conductors', area: 'matter', needs: ['charge'], name: 'J = σE', physics: 'J = σE (Ohm 1827). Metals, insulators and semiconductors differ by band gap, Si 1.12 eV (Drude 1900; Bloch 1928; Wilson 1931).', ref: 'Drude 1900; Bloch 1928; Wilson 1931', known: { 'XOR+XOR': k('not measurable', 'not posed. Charge sources no field (`loop2/state.md` 27), and no mobile charge carriers are defined.', 'research/catalogue.md (matter.conductors); loop2/state.md') }, priority: 3, test: ohmTest,
    picture: { shows: 'a bar of charged rays held + at one end and − at the other, charge drifting down it; beside it the current at two lengths', test: true, expect: { kind: 'catalogue', line: 'charges drifting through a slab' }, measure: 'bars' } },
  { id: 'matter.superconductivity', area: 'matter', needs: ['charge'], name: 'Zero resistance below T_c, field expulsion, and a flux quantum h/2e', physics: 'zero resistance below T_c, field expulsion, and a flux quantum h/2e (Onnes 1911; Meissner & Ochsenfeld 1933; BCS 1957; Deaver & Fairbank 1961).', ref: 'Onnes 1911; Meissner & Ochsenfeld 1933; BCS 1957; Deaver & Fairbank 1961', priority: 3,
    picture: { shows: 'ghost: a magnet floating over a cold disc. Live: none yet.', expect: { kind: 'catalogue', line: 'a magnet floating over a cold disc' } } },
  { id: 'matter.superfluidity', area: 'matter', name: 'He-II flows without viscosity below a critical velocity set by its…', physics: 'He-II flows without viscosity below a critical velocity set by its roton gap (Kapitsa 1938; Allen & Misener 1938; Landau 1941).', ref: 'Kapitsa 1938; Allen & Misener 1938; Landau 1941', known: { G: k('fails', 'fails (vacuum). There is no Landau gap (§10.28).', 'research/catalogue.md (matter.superfluidity); §10.28') }, priority: 3,
    picture: { shows: 'ghost: a flow passing an obstacle undisturbed. Live: none yet.', expect: { kind: 'catalogue', line: 'a flow passing an obstacle undisturbed' } } },
  { id: 'matter.quantum-hall', area: 'matter', needs: ['charge'], name: 'Hall resistance is quantised at h/', physics: 'Hall resistance is quantised at h/(νe²) (von Klitzing 1980; Tsui, Störmer, Gossard 1982).', ref: 'von Klitzing 1980; Tsui, Störmer, Gossard 1982', priority: 3,
    picture: { shows: 'ghost: a staircase of plateaus. Live: none yet.', expect: { kind: 'catalogue', line: 'a staircase of plateaus' } } },
  { id: 'matter.magnetic-materials', area: 'matter', needs: ['charge'], name: 'Materials are dia-, para- or ferromagnetic, with the Curie law and…', physics: 'materials are dia-, para- or ferromagnetic, with the Curie law and Curie points (Fe at 1043 K). Classical physics gives none (Curie 1895; Weiss 1907; Heisenberg 1928; Bohr–van Leeuwen 1911/1919).', ref: 'Curie 1895; Weiss 1907; Heisenberg 1928; Bohr–van Leeuwen 1911/1919', priority: 3,
    picture: { shows: 'ghost: domains aligning in a field. Live: none yet.', expect: { kind: 'catalogue', line: 'domains aligning in a field' } } },
  { id: 'nuclear.binding', area: 'nuclear', needs: ['charge'], name: 'Binding per nucleon peaks at ~8.79 MeV near ⁶²Ni/⁵⁶Fe, following…', physics: 'binding per nucleon peaks at ~8.79 MeV near ⁶²Ni/⁵⁶Fe, following the semi-empirical formula (Weizsäcker 1935; Wang et al. 2021, AME2020).', ref: 'Weizsäcker 1935; Wang et al. 2021, AME2020', known: { 'XOR+XOR': k('not measurable', 'not posed. (no binding between closed spaces, §10.33).', 'research/catalogue.md (nuclear.binding); §10.33') }, priority: 3,
    picture: { shows: 'ghost: the binding curve rising to iron and falling. Live: none yet.', expect: { kind: 'catalogue', line: 'the binding curve rising to iron and falling' } } },
  { id: 'nuclear.magic-numbers', area: 'nuclear', needs: ['charge'], name: 'Nuclei are extra stable at 2, 8, 20, 28, 50, 82, 126', physics: 'nuclei are extra stable at 2, 8, 20, 28, 50, 82, 126 (Goeppert Mayer 1949; Haxel, Jensen, Suess 1949).', ref: 'Goeppert Mayer 1949; Haxel, Jensen, Suess 1949', known: { 'XOR+XOR': k('unknown', 'not measured. The twin gives atomic closures (2, 10, 18, 36…), not nuclear ones.', 'research/catalogue.md (nuclear.magic-numbers)') }, priority: 2,
    picture: { shows: 'ghost: shells closing at the magic numbers. Live: a candidate space\'s closures.', expect: { kind: 'catalogue', line: 'shells closing at the magic numbers' } } },
  { id: 'nuclear.valley', area: 'nuclear', name: 'Stable nuclei have N ≈ Z when light and N/Z → ~1.5 when heavy', physics: 'stable nuclei have N ≈ Z when light and N/Z → ~1.5 when heavy (Weizsäcker 1935).', ref: 'Weizsäcker 1935', priority: 3,
    picture: { shows: 'ghost: a valley of stability on an N–Z chart. Live: none yet.', expect: { kind: 'catalogue', line: 'a valley of stability on an N–Z chart' } } },
  { id: 'nuclear.range', area: 'nuclear', needs: ['charge'], name: 'The strong force is short-range, ~1.4 fm', physics: 'the strong force is short-range, ~1.4 fm. Nuclei have R = r₀A^{1/3}, with r₀ ≈ 1.2 fm and saturated density .16 fm⁻³ (Yukawa 1935; Hofstadter 1956).', ref: 'Yukawa 1935; Hofstadter 1956', known: { 'XOR+XOR': k('partial', 'partial / under review. The pull falls as ~R⁻³ and is polarity-blind on the field (hyd §37). With real trades it is ~12× weaker (hyd §45c). B9 needs R 8–20 in open boxes.', 'research/catalogue.md (nuclear.range); §37, §45') }, priority: 1,
    picture: { shows: 'ghost: a pull that switches off sharply past a range. Live: the measured pull against R.', expect: { kind: 'catalogue', line: 'a pull that switches off sharply past a range' } } },
  { id: 'nuclear.decay-law', area: 'nuclear', needs: ['charge'], name: 'Decay is exponential and memoryless, with half-lives from 10⁻²² s…', physics: 'decay is exponential and memoryless, with half-lives from 10⁻²² s to 2×10²⁴ yr (¹²⁸Te) (Rutherford & Soddy 1902; XENON 2019 for ¹²⁴Xe at 1.8×10²² yr).', ref: 'Rutherford & Soddy 1902; XENON 2019 for ¹²⁴Xe at 1.8×10²² yr', known: { 'XOR+XOR': k('unknown', 'not measured as a law. Modes fall onto one broken attractor within 10–20 ticks, ordered by parity: 11.6σ, and it survives trades (hyd §41, §45).', 'research/catalogue.md (nuclear.decay-law); §41, §45') }, priority: 1,
    picture: { shows: 'ghost: a population halving each period. Live: the measured survivors.', expect: { kind: 'catalogue', line: 'a population halving each period' } } },
  { id: 'nuclear.decay-types', area: 'nuclear', name: 'Nuclei decay by α, β and γ', physics: 'nuclei decay by α, β and γ (Rutherford 1899; Villard 1900; Fermi 1934).', ref: 'Rutherford 1899; Villard 1900; Fermi 1934', priority: 3,
    picture: { shows: 'ghost: three kinds of tracks leaving a nucleus. Live: none yet.', expect: { kind: 'catalogue', line: 'three kinds of tracks leaving a nucleus' } } },
  { id: 'nuclear.geiger-nuttall', area: 'nuclear', name: 'Α half-life falls steeply with decay energy, log τ ∝ Z/√Q', physics: 'α half-life falls steeply with decay energy, log τ ∝ Z/√Q (Geiger & Nuttall 1911; Gamow 1928).', ref: 'Geiger & Nuttall 1911; Gamow 1928', priority: 3,
    picture: { shows: 'ghost: a straight line on a log plot. Live: none yet.', expect: { kind: 'catalogue', line: 'a straight line on a log plot' } } },
  { id: 'nuclear.fission', area: 'nuclear', needs: ['charge'], name: 'Heavy nuclei split, releasing ~200 MeV', physics: 'heavy nuclei split, releasing ~200 MeV (Hahn & Strassmann 1939; Meitner & Frisch 1939).', ref: 'Hahn & Strassmann 1939; Meitner & Frisch 1939', known: { 'XOR+XOR': k('not measurable', 'not posed', 'research/catalogue.md (nuclear.fission)') }, priority: 3,
    picture: { shows: 'ghost: a drop pinching in two. Live: none yet.', expect: { kind: 'catalogue', line: 'a drop pinching in two' } } },
  { id: 'nuclear.fusion', area: 'nuclear', needs: ['charge'], name: 'Light nuclei fuse, powering stars by the pp chain and CNO cycle', physics: 'light nuclei fuse, powering stars by the pp chain and CNO cycle (Bethe 1939).', ref: 'Bethe 1939', known: { 'XOR+XOR': k('not measurable', 'not posed. No rule moves or joins a closed space (`loop2/state.md` 27e).', 'research/catalogue.md (nuclear.fusion); loop2/state.md') }, priority: 3,
    picture: { shows: 'ghost: two drops merging with a flash. Live: none yet.', expect: { kind: 'catalogue', line: 'two drops merging with a flash' } } },
  { id: 'nuclear.deuteron', area: 'nuclear', needs: ['charge'], name: 'The deuteron is the only bound two-nucleon state, with B = 2.2246 MeV', physics: 'the deuteron is the only bound two-nucleon state, with B = 2.2246 MeV (Urey 1932; Chadwick & Goldhaber 1934).', ref: 'Urey 1932; Chadwick & Goldhaber 1934', known: { 'XOR+XOR': k('fails', 'fails. They feel nothing of each other at 1% (§10.33).', 'research/catalogue.md (nuclear.deuteron); §10.33') }, priority: 2,
    picture: { shows: 'ghost: two nuclei held together. Live: their measured separation.', expect: { kind: 'catalogue', line: 'two nuclei held together' } } },
  { id: 'nuclear.isospin', area: 'nuclear', name: 'The proton and neutron are nearly one particle', physics: 'the proton and neutron are nearly one particle: m_n − m_p = 1.293 MeV, and mirror nuclei match (Heisenberg 1932).', ref: 'Heisenberg 1932', priority: 3,
    picture: { shows: 'ghost: two near-identical twins. Live: none yet.', expect: { kind: 'catalogue', line: 'two near-identical twins' } } },
  { id: 'particles.spectrum', area: 'particles', name: 'Three generations of quarks and leptons, gauge bosons and a Higgs…', physics: 'three generations of quarks and leptons, gauge bosons and a Higgs at 125.20 ± 0.11 GeV; N_ν = 2.9963 ± 0.0074 (PDG 2024; ATLAS and CMS 2012; Janot & Jadach 2020).', ref: 'PDG 2024; ATLAS and CMS 2012; Janot & Jadach 2020', priority: 3,
    picture: { shows: 'ghost: the particle table. Live: none yet.', expect: { kind: 'catalogue', line: 'the particle table' } } },
  { id: 'particles.mass-ratio', area: 'particles', needs: ['charge'], name: 'M_p/m_e = 1836.15267343', physics: 'm_p/m_e = 1836.15267343(11) (CODATA 2018).', ref: 'CODATA 2018', known: { 'XOR+XOR': k('not measurable', 'not posed. (no electron body; memory:electron-is-the-cloud).', 'research/catalogue.md (particles.mass-ratio); memory:electron-is-the-cloud') }, priority: 3,
    picture: { shows: 'ghost: two bars in that ratio. Live: none yet.', expect: { kind: 'catalogue', line: 'two bars in that ratio' } } },
  { id: 'particles.charges', area: 'particles', needs: ['charge'], name: 'Quarks carry 2/3 and −1/3, and leptons −1', physics: 'quarks carry 2/3 and −1/3, and leptons −1; no free fractional charge is seen (Gell-Mann 1964; Perl, Lee, Loomba 2009).', ref: 'Gell-Mann 1964; Perl, Lee, Loomba 2009', priority: 3,
    picture: { shows: 'ghost: thirds summing to whole charges. Live: none yet.', expect: { kind: 'catalogue', line: 'thirds summing to whole charges' } } },
  { id: 'particles.antimatter', area: 'particles', needs: ['polarity'], name: 'Every particle has an antiparticle of equal mass and opposite charge', physics: 'every particle has an antiparticle of equal mass and opposite charge. Antihydrogen\'s 1S–2S matches hydrogen to 2×10⁻¹², and p/p̄ charge-to-mass to 16 ppt (Anderson 1933; Ahmadi et al. 2018; Borchert et al. 2022).', ref: 'Anderson 1933; Ahmadi et al. 2018; Borchert et al. 2022', test: antimatterTest, known: { XOR: k('unknown', 'not measured as a test. Creation pairs are opposite and em.polarity holds (REPORT §1).', 'research/catalogue.md (particles.antimatter); §1') }, priority: 1,
    picture: { test: true, measure: 'bars', shows: 'ghost: a world and its photographic negative, moving alike. Live: the two measured runs.', expect: { kind: 'catalogue', line: 'a world and its photographic negative, moving alike' } } },
  { id: 'particles.antimatter-gravity', area: 'particles', needs: ['polarity'], name: 'Antimatter falls down', physics: 'antimatter falls down: antihydrogen\'s acceleration is (0.75 ± 0.13 ± 0.16) g (ALPHA-g, Anderson et al. 2023).', ref: 'ALPHA-g, Anderson et al. 2023', test: antiFallTest, known: { XOR: k('partial', 'partial. The intact closed space\'s pull is polarity-blind (hyd §37). Ordinary bodies are not tested.', 'research/catalogue.md (particles.antimatter-gravity); §37') }, priority: 1,
    picture: { test: true, measure: 'bars', shows: 'ghost: matter and antimatter falling together. Live: the two measured falls.', expect: { kind: 'catalogue', line: 'matter and antimatter falling together' } } },
  { id: 'particles.cpt', area: 'particles', name: 'CPT is exact', physics: 'CPT is exact: |m(K⁰) − m(K̄⁰)|/m < 6×10⁻¹⁹ (PDG; Lüders 1954; Pauli 1955).', ref: 'PDG; Lüders 1954; Pauli 1955', test: cptTest, known: { G: k('unknown', 'not measured. T alone is broken: /1 has no reverse (§10.29).', 'research/catalogue.md (particles.cpt); §10.29') }, priority: 2,
    picture: { test: true, measure: 'bars', shows: 'ghost: a run beside its CPT mirror. Live: the two measured runs.', expect: { kind: 'catalogue', line: 'a run beside its CPT mirror' } } },
  { id: 'particles.parity-violation', area: 'particles', name: 'The weak force violates mirror symmetry maximally', physics: 'the weak force violates mirror symmetry maximally (Lee & Yang 1956; Wu et al. 1957).', ref: 'Lee & Yang 1956; Wu et al. 1957', priority: 2,
    picture: { shows: 'ghost: a spinning nucleus emitting preferentially one way. Live: none yet.', expect: { kind: 'catalogue', line: 'a spinning nucleus emitting preferentially one way' } } },
  { id: 'particles.cp-violation', area: 'particles', name: 'CP is violated in kaons and B mesons', physics: 'CP is violated in kaons and B mesons; baryon asymmetry η ≈ 6.1×10⁻¹⁰ (Christenson, Cronin, Fitch, Turlay 1964; Planck 2018).', ref: 'Christenson, Cronin, Fitch, Turlay 1964; Planck 2018', priority: 3,
    picture: { shows: 'ghost: a tiny surplus of matter left after annihilation. Live: none yet.', expect: { kind: 'catalogue', line: 'a tiny surplus of matter left after annihilation' } } },
  { id: 'particles.weak', area: 'particles', name: 'A weak force with G_F = 1.1663787', physics: 'a weak force with G_F = 1.1663787(6)×10⁻⁵ GeV⁻², carried by W and Z (Fermi 1934; UA1, Arnison et al. 1983; MuLan 2013).', ref: 'Fermi 1934; UA1, Arnison et al. 1983; MuLan 2013', priority: 3,
    picture: { shows: 'ghost: a neutron turning into a proton. Live: none yet.', expect: { kind: 'catalogue', line: 'a neutron turning into a proton' } } },
  { id: 'particles.neutron-lifetime', area: 'particles', name: 'A free neutron decays with τ = 878.4 ± 0.5 s', physics: 'a free neutron decays with τ = 878.4 ± 0.5 s (PDG 2024).', ref: 'PDG 2024', priority: 3,
    picture: { shows: 'ghost: a population of neutrons halving. Live: none yet.', expect: { kind: 'catalogue', line: 'a population of neutrons halving' } } },
  { id: 'particles.neutrino-oscillation', area: 'particles', name: 'Neutrinos change flavour', physics: 'neutrinos change flavour: Δm²₂₁ ≈ 7.4×10⁻⁵ eV², |Δm²₃₁| ≈ 2.5×10⁻³ eV², and m_ν < 0.45 eV (Super-Kamiokande, Fukuda et al. 1998; SNO, Ahmad et al. 2002; KATRIN 2025).', ref: 'Super-Kamiokande, Fukuda et al. 1998; SNO, Ahmad et al. 2002; KATRIN 2025', priority: 3,
    picture: { shows: 'ghost: one flavour beating into another along a path. Live: none yet.', expect: { kind: 'catalogue', line: 'one flavour beating into another along a path' } } },
  { id: 'particles.baryon-number', area: 'particles', needs: ['charge'], name: 'Protons don\'t decay', physics: 'protons don\'t decay: τ(p → e⁺π⁰) > 2.4×10³⁴ yr (Super-Kamiokande 2020).', ref: 'Super-Kamiokande 2020', known: { 'XOR+XOR': k('holds', 'holds (intact). An intact nucleus holds jw 1440 in every seed, with and without trades (hyd §45a).', 'research/catalogue.md (particles.baryon-number); §45') }, priority: 1,
    picture: { shows: 'ghost: a nucleus that never fades. Live: its measured jw.', expect: { kind: 'catalogue', line: 'a nucleus that never fades' } } },
  { id: 'particles.lepton-number', area: 'particles', name: 'Lepton number is conserved', physics: 'lepton number is conserved: 0νββ in ¹³⁶Xe has T½ > 2.3×10²⁶ yr, and μ → eγ < 1.5×10⁻¹³ (KamLAND-Zen 2023; MEG II 2025).', ref: 'KamLAND-Zen 2023; MEG II 2025', priority: 3,
    picture: { shows: 'ghost: a tally that never changes. Live: none yet.', expect: { kind: 'catalogue', line: 'a tally that never changes' } } },
  { id: 'particles.alpha', area: 'particles', needs: ['polarity'], name: 'Α⁻¹ = 137.035999084', physics: 'α⁻¹ = 137.035999084(21) (CODATA 2018); 137.035999166(15) from g−2 (Fan et al. 2023).', ref: 'Fan et al. 2023', known: { XOR: k('unknown', 'not measured. Every ratio the rules make is O(1) a tick (`loop2/research.md` "#13").', 'research/catalogue.md (particles.alpha); loop2/research.md') }, priority: 2,
    picture: { shows: 'ghost: a 1/137 bar. Live: the measured ratio.', expect: { kind: 'catalogue', line: 'a 1/137 bar' } } },
  { id: 'particles.confinement', area: 'particles', name: 'Quarks are never free, and α_s', physics: 'quarks are never free, and α_s(M_Z) = 0.1180(9) with asymptotic freedom (Gross & Wilczek 1973; Politzer 1973; PDG).', ref: 'Gross & Wilczek 1973; Politzer 1973; PDG', priority: 3,
    picture: { shows: 'ghost: a string snapping into new pairs. Live: none yet.', expect: { kind: 'catalogue', line: 'a string snapping into new pairs' } } },
  { id: 'relativity.source-independence', area: 'relativity', name: 'Light\'s speed doesn\'t depend on its source\'s motion', physics: 'light\'s speed doesn\'t depend on its source\'s motion. k < 2×10⁻⁹ from binaries, and π⁰ photons at 0.99975 c run at c (de Sitter 1913; Alväger et al. 1964; Brecher 1977).', ref: 'de Sitter 1913; Alväger et al. 1964; Brecher 1977', known: { G: k('partial', 'partial. /c steps every ray 1 a tick regardless of source, by construction, but a train\'s mean speed depends on its density (§10.1).', 'research/catalogue.md (relativity.source-independence); §10.1') }, priority: 1,
    picture: { shows: 'ghost: two pulses from a moving and a resting lamp, side by side. Live: the measured fronts.', expect: { kind: 'catalogue', line: 'two pulses from a moving and a resting lamp, side by side' } } },
  { id: 'relativity.momentum', area: 'relativity', name: 'P = γmv, so pushed bodies approach c without reaching it', physics: 'p = γmv, so pushed bodies approach c without reaching it (Bucherer 1908; Bertozzi 1964).', ref: 'Bucherer 1908; Bertozzi 1964', known: { G: k('unknown', 'not measured as such, and p = γmv is the transport\'s definition (Kernel.ts `deciding`: v = p/√(m² + p²)), so a test on it would read the definition back (the critic\'s test-accuracy.md W1). There is a terminal speed ≈ .8 under the vacuum\'s own push, and .57 under A (`loop2/state.md` 27b; §10.19).', 'research/catalogue.md (relativity.momentum); loop2/state.md, §10.19') }, priority: 2,
    picture: { shows: 'ghost: speed curving toward a c line. Live: the measured speed.', expect: { kind: 'catalogue', line: 'speed curving toward a c line' } } },
  { id: 'relativity.velocity-addition', area: 'relativity', name: 'Velocities compose relativistically', physics: 'velocities compose relativistically: Fresnel drag 1 − 1/n² in moving water (Fizeau 1851).', ref: 'Fizeau 1851', known: { G: k('not measurable', 'not posed. (no medium that moves).', 'research/catalogue.md (relativity.velocity-addition)') }, priority: 3,
    picture: { shows: 'ghost: light through flowing water, nudged only partly. Live: none yet.', expect: { kind: 'catalogue', line: 'light through flowing water, nudged only partly' } } },
  { id: 'relativity.sagnac', area: 'relativity', name: 'Counter-rotating beams round a turning loop differ by 4AΩ/c²', physics: 'counter-rotating beams round a turning loop differ by 4AΩ/c² (Sagnac 1913).', ref: 'Sagnac 1913', known: { G: k('unknown', 'not measured', 'research/catalogue.md (relativity.sagnac)') }, priority: 2,
    picture: { shows: 'ghost: two beams round a turning ring, one arriving first. Live: the measured arrivals.', expect: { kind: 'catalogue', line: 'two beams round a turning ring, one arriving first' } } },
  { id: 'thermo.zeroth', area: 'thermodynamics', name: 'Systems in equilibrium with a third are in equilibrium with each…', physics: 'systems in equilibrium with a third are in equilibrium with each other, which defines temperature (Fowler 1939).', ref: 'Fowler 1939', known: { G: k('partial', 'partial. ρ∞ is unique (matter.vacuum), but the vacuum is driven rather than thermal (§10.29).', 'research/catalogue.md (thermo.zeroth); §10.29') }, priority: 1,
    test: zerothTest,
    picture: { test: true, measure: 'curve', companion: { kind: 'graph', type: 'curve', why: 'how much each half is lit against ticks: two lines coming to one' }, shows: 'ghost: two boxes coming to one shade. Live: the measured shades.', expect: { kind: 'catalogue', line: 'two boxes coming to one shade' } } },
  { id: 'thermo.third-law', area: 'thermodynamics', name: 'Entropy goes to a constant as T → 0', physics: 'entropy goes to a constant as T → 0 (Nernst 1906).', ref: 'Nernst 1906', priority: 3,
    picture: { shows: 'ghost: entropy flattening at zero. Live: none yet.', expect: { kind: 'catalogue', line: 'entropy flattening at zero' } } },
  { id: 'thermo.equipartition', area: 'thermodynamics', name: 'Each quadratic degree of freedom holds ½kT', physics: 'each quadratic degree of freedom holds ½kT (Maxwell 1860; Boltzmann 1876).', ref: 'Maxwell 1860; Boltzmann 1876', known: { G: k('fails', 'fails as written. There is no relaxation: bodies heat without bound (§10.15). The "meets what it crosses" prototype gives drag ∝ β and equipartition, but it kills orbits and is not in the rules (`loop2/state.md` 27b, §10.24).', 'research/catalogue.md (thermo.equipartition); §10.15, loop2/state.md, §10.24') }, priority: 1,
    picture: { shows: 'ghost: light and heavy bodies with equal energy bars. Live: the measured bars.', expect: { kind: 'catalogue', line: 'light and heavy bodies with equal energy bars' } } },
  { id: 'thermo.maxwell-boltzmann', area: 'thermodynamics', name: 'Gas speeds follow the Maxwell–Boltzmann distribution', physics: 'gas speeds follow the Maxwell–Boltzmann distribution (Maxwell 1860; Miller & Kusch 1955).', ref: 'Maxwell 1860; Miller & Kusch 1955', known: { G: k('unknown', 'not measured. Bodies run away (§10.15), so it is not expected.', 'research/catalogue.md (thermo.maxwell-boltzmann); §10.15') }, priority: 2,
    picture: { shows: 'ghost: the M–B curve. Live: the measured histogram.', expect: { kind: 'catalogue', line: 'the M–B curve' } } },
  { id: 'thermo.fluctuation-dissipation', area: 'thermodynamics', name: 'Response equals equilibrium fluctuation', physics: 'response equals equilibrium fluctuation: Johnson noise and the Einstein relation D = μkT (Johnson 1928; Nyquist 1928; Callen & Welton 1951).', ref: 'Johnson 1928; Nyquist 1928; Callen & Welton 1951', known: { G: k('fails', 'by implication: a body in the vacuum is kicked without bound (§10.15) and feels no drag (§10.19). Noise without dissipation is the relation\'s violation (an infinite effective temperature), not its absence: Einstein\'s D = μkT cannot hold with μ = ∞ and D finite (the critic\'s test-accuracy.md W31, 2026-12-28)', 'loop2/research.md §10.15, §10.19; the critic\'s test-accuracy.md W31') }, priority: 2,
    picture: { shows: 'ghost: a jitter and a drag bar in balance. Live: the measured pair.', expect: { kind: 'catalogue', line: 'a jitter and a drag bar in balance' } } },
  { id: 'thermo.onsager', area: 'thermodynamics', needs: ['polarity'], name: 'Cross-transport coefficients are symmetric', physics: 'cross-transport coefficients are symmetric (Onsager 1931).', ref: 'Onsager 1931', priority: 3, test: onsagerTest, // G carries one quantity (the rays): no cross coefficient, so posed under XOR's rays and polarity
    picture: { shows: 'a bar driven two ways, each current crossing into the other', test: true, expect: { kind: 'catalogue', line: 'two crossed arrows of equal size' }, measure: 'bars' } },
  { id: 'thermo.fluctuation-theorem', area: 'thermodynamics', name: 'Entropy production obeys P', physics: 'entropy production obeys P(σ)/P(−σ) = e^{σt}, checked on RNA pulling (Evans, Cohen, Morriss 1993; Gallavotti & Cohen 1995; Jarzynski 1997; Crooks 1999; Liphardt et al. 2002; Collin et al. 2005).', ref: 'Evans, Cohen, Morriss 1993; Gallavotti & Cohen 1995; Jarzynski 1997; Crooks 1999; Liphardt et al. 2002; Collin et al. 2005', known: { G: k('unknown', 'not measured', 'research/catalogue.md (thermo.fluctuation-theorem)') }, priority: 2, test: gcTest,
    picture: { shows: 'a bar held lit at one end and dark at the other, rays crossing its middle both ways; beside it ln P(j)/P(−j) against j', test: true, expect: { kind: 'catalogue', line: 'a two-sided histogram whose sides keep a fixed ratio' }, measure: 'curve' } },
  { id: 'thermo.landauer', area: 'thermodynamics', name: 'Erasing a bit costs at least kT ln 2', physics: 'erasing a bit costs at least kT ln 2 (Landauer 1961; Bérut et al. 2012).', ref: 'Landauer 1961; Bérut et al. 2012', priority: 3,
    picture: { shows: 'ghost: a bit reset with a puff of heat. Live: none yet.', expect: { kind: 'catalogue', line: 'a bit reset with a puff of heat' } } },
  { id: 'conservation.time-reversal', area: 'conservation', name: 'Microscopic laws are reversible, up to a tiny T violation', physics: 'microscopic laws are reversible, up to a tiny T violation (BaBar, Lees et al. 2012).', ref: 'BaBar, Lees et al. 2012', test: reversalTest, known: { G: k('fails', 'fails (driven). /1 has no reverse and detailed balance fails (§10.29). The tick map is nearly injective (§10.21).', 'research/catalogue.md (conservation.time-reversal); §10.29, §10.21') }, priority: 2,
    picture: { test: true, measure: 'bars', shows: 'ghost: a film played backward, landing on its start. Live: the measured return.', expect: { kind: 'catalogue', line: 'a film played backward, landing on its start' } } },
  { id: 'conservation.constants', area: 'conservation', name: 'The constants don\'t drift', physics: 'the constants don\'t drift: α̇/α = (1.0 ± 1.1)×10⁻¹⁸/yr and Ġ/G = (7.1 ± 7.6)×10⁻¹⁴/yr (Lange et al. 2021; Hofmann & Müller 2018).', ref: 'Lange et al. 2021; Hofmann & Müller 2018', test: constantsTest, known: { G: k('holds', 'holds by construction. for the rules; any age-dependent reading is excluded by data.', 'research/catalogue.md (conservation.constants)') }, priority: 1,
    picture: { test: true, measure: 'bars', shows: 'ghost: a flat line in time. Live: a measured coupling (pull per b) at early and late ticks.', expect: { kind: 'catalogue', line: 'a flat line in time' } } },
  { id: 'conservation.homogeneity', area: 'conservation', name: 'Physics is the same everywhere, which keeps momentum', physics: 'physics is the same everywhere, which keeps momentum; a lattice keeps it only up to umklapp (Noether 1918).', ref: 'Noether 1918', test: shiftTest, known: { G: k('unknown', 'not measured. across sublattices. The pull is isotropic to 0.3% (memory:critic-findings).', 'research/catalogue.md (conservation.homogeneity); memory:critic-findings') }, priority: 1,
    picture: { test: true, measure: 'curve', shows: 'ghost: one experiment repeated across space, alike. Live: the measured results.', expect: { kind: 'catalogue', line: 'one experiment repeated across space, alike' } } },
]
// the tests on the general harnesses, put on their laws (each law's entry keeps its research; the test is what the runner measures)
const ON_HARNESS: Record<string, { test: Test, measure: NonNullable<Law['picture']['measure']>, shows: string }> = {
  'em.light': { test: lightTest, measure: 'curve', shows: 'ghost: a plane wave keeping its height as it moves at c. Live: each mode\'s measured turn ω and loss γ.' },
  'quantum.dispersion': { test: dispersionTest, measure: 'curve', shows: 'ghost: ω rising as k². Live: each mode\'s measured ω and γ.' },
  'quantum.interference': { test: interferenceTest, measure: 'curve', shows: 'ghost: fringes behind two apertures. Live: what arrives with two open against the sum of each alone.' },
  'quantum.born': { test: bornTest, measure: 'curve', shows: 'ghost: three apertures adding as pairs. Live: the measured third-order term.' },
  'em.diffraction': { test: diffractionTest, measure: 'bars', shows: 'ghost: a narrow aperture spreading more. Live: the spread at the screen by width.' },
  'gravity.kepler': { test: keplerTest, measure: 'curve', shows: 'ghost: an ellipse about the source. Live: the body\'s measured distance from it.' },
  'consistency.joins-local': { test: joinsTest, measure: 'curve', shows: 'ghost: a joined space alike a plain one away from the join. Live: the measured difference by hops through the join.' },
  'atoms.bohr-radius': { test: bohrTest, measure: 'curve', shows: 'ghost: a cloud of the opposite sign, peaking past the nucleus. Live: the measured excess by shell.' },
  'matter.stability': { test: stabilityTest, measure: 'curve', shows: 'ghost: a cloud that holds its shape. Live: the measured excess by shell.' },
  'atoms.spectral-lines': { test: linesTest, measure: 'curve', shows: 'ghost: a kicked cloud ringing at one frequency. Live: the measured ring-down.' },
  'atoms.lifetimes': { test: lifetimesTest, measure: 'curve', shows: 'ghost: a raised cloud decaying exponentially. Live: the measured ring-down.' },
  'quantum.discrete-spectrum': { test: discreteTest, measure: 'curve', shows: 'ghost: one line in a small box and a large one. Live: the measured ring-down.' },
  'matter.brownian': { test: brownTest, measure: 'loglog', shows: 'ghost: a body jostled by the vacuum, its spread growing as the root of time. Live: its mean squared distance over seeds.' },
  'gravity.tides': { test: tidesTest, measure: 'bars', shows: 'ghost: a body stretched along the line to the mass and squeezed across it. Live: the measured differences of the pull.' },
  'quantum.superposition': { test: superpositionQTest, measure: 'curve', shows: 'ghost: two paths adding as amplitudes, with fringes. Live: what arrives with two open against the sum of each alone.' },
  'gravity.perihelion': { test: perihelionTest, measure: 'curve', shows: 'ghost: an ellipse turning forward. Live: the body\'s measured distance from the source.' },
}
for (const [id, h] of Object.entries(ON_HARNESS)) { const l = LAWS.find(x => x.id === id); if (l && !l.test) { l.test = h.test; l.picture = { ...l.picture, test: true, measure: h.measure, shows: h.shows } } }
export const lawOf = (id: string) => LAWS.find(l => l.id === id)
/**
 * The derive's theorems that are measurements of a law (derivations/<theory>.md: physics/Derivation.ts runs their worlds): each
 * read as that law's verdict, a source beside the background's own measurement and research's. `reads` turns what the theorem
 * answers into the law's state: `stands` is whether the derive found its answer (not whether the law holds); `says` its answer.
 */
const yes = (x: string) => /^yes\b/i.test(x), no = (x: string) => /^no\b/i.test(x)
/**
 * The world a theorem was found on, as a law's picture where the law has no test of its own: the derive's own run (physics/Derivation.ts)
 * put on the stage, and its numbers (derivations/G.json) drawn beside it against what physics says. `of` names the run.
 */
type Nums = Record<string, any>
const one = (b: string, n: number) => ({ space: cube(n, 'closed'), start: { lit: '.197869' }, level: 'field' as const, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: b }] })
const ALONE = one('.01', 16)
const PAIR = { space: cube(20, 'closed'), start: { lit: '.197869' }, level: 'field' as const, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.04' }, { name: 'B', points: { at: ['6,0,0'] }, bright: '.04' }] }
// what the derive moves a body with: brightness .5, mass 2000, one p/m = 1 along x, from an empty start, so its own rays are what is seen
const GOING = { space: { geometry: 'EVEN24' as const, size: [64, 8, 8] as [number, number, number], ends: ['open', 'closed', 'closed'] as ['open', 'closed', 'closed'] }, start: { lit: '0' }, level: 'field' as const, sources: [{ name: 'A', points: { at: ['-20,0,0'] }, bright: '.5', moves: true, mass: 2000, momentum: [2000, 0, 0] as [number, number, number] }] }
const vs = (k: number) => Array.from({ length: k }, (_, i) => i / (k - 1) * .95)
const outflow = (n: Nums): Overlay | null => { const a = n.alone?.[0]; return a ? { kind: 'flux', r: a.R, flux: a.outflow } as Overlay : null }
const clock = (n: Nums): Overlay | null => n.sent?.length ? { kind: 'curve', x: n.sent.map((x: Nums) => x.v), y: n.sent.map((x: Nums) => x.sent), ys: [{ name: 'stood', y: n.sent.map((x: Nums) => x.stood) }], law: [{ name: '√(1 - v²)', x: vs(40), y: vs(40).map(v => Math.sqrt(1 - v * v)) }], xlabel: 'v (of c)', ylabel: 'sent, of what it sends held' } : null
export const dopplerPlot = (n: Nums): Overlay | null => n.doppler?.length ? { kind: 'curve', x: n.doppler.map((x: Nums) => x.v), y: n.doppler.map((x: Nums) => x.fore), ys: [{ name: 'behind', y: n.doppler.map((x: Nums) => x.aft) }], law: [{ name: 'ahead √((1+v)/(1-v))', x: vs(40).slice(0, 34), y: vs(40).slice(0, 34).map(v => Math.sqrt((1 + v) / (1 - v))) }, { name: 'behind √((1-v)/(1+v))', x: vs(40), y: vs(40).map(v => Math.sqrt((1 - v) / (1 + v))) }], xlabel: 'v (of c)', ylabel: 'rays crossing a tick, of held' } : null
const pairs = (n: Nums): Overlay | null => n.pairs?.length ? { kind: 'bars', names: n.pairs.map((x: Nums) => `A ${x.A || '0'}, B ${x.B || '0'}`), y: n.pairs.map((x: Nums) => x.onA), ylabel: 'pull on A toward B a tick (− is away)' } : null
const swept = (n: Nums): Overlay | null => { const o = n.offs?.[0]; return o ? { kind: 'curve', x: o.after.map((_: number, i: number) => o.T0 + i * 10), y: o.after, law: [{ name: 'gone at once', x: [o.T0, o.T0, o.T0 + 10 * o.after.length], y: [1, 0, 0] }], xlabel: 'tick (A dark from T0)', ylabel: "B's pull, of before" } : null }
type Companion = NonNullable<Law['picture']['companion']>
const G_ = (type: string, why: string): Companion => ({ kind: 'graph', type, why }), NONE = (why: string): Companion => ({ kind: 'none', why })
export const THEOREM_PICTURE: Record<string, { world: Partial<Preset>, shows: string, plot?: (n: Nums) => Overlay | null, companion: Companion }> = {
  'force.short': { world: { ...PAIR, sources: PAIR.sources.map(x => ({ ...x, bright: '0' })) }, shows: 'two bodies that send nothing, 6 apart: the pull each feels of the other, for each brightness the derive ran', plot: pairs , companion: G_('bars', 'the pull of one dark body on another, for each brightness the derive ran: the sign is the effect, one bar each') },
  'gravity.fall': { world: ALONE, shows: 'one body in its box, the field it holds round it; what it sends through each shell', plot: outflow , companion: NONE('the fall speed is read off the held field; its graph (β² against R) is not built yet, so the world alone') },
  'gravity.equivalence': { world: PAIR, shows: 'two bodies 6 apart, the pull on each by what each sends', plot: pairs , companion: G_('bars', 'the pull on each body of a pair, side by side: equal where pulling and being pulled are one mass') },
  'gravity.deflection': { world: ALONE, shows: 'the body whose held field light passes; what it sends through each shell, the field the deflection is read off', plot: outflow , companion: NONE('a lens diagram is what explains it (to build); the flux through shells is not the deflection') },
  'gravity.metric': { world: ALONE, shows: 'the body whose held field sets clocks and rulers near it', plot: outflow , companion: NONE('clocks and rulers near a body want a diagram of A(r), B(r) (to build)') },
  'gravity.clock': { world: GOING, shows: 'a body going at p/m = 1: it sends less than held, by √(1 - v²)', plot: clock , companion: G_('curve', 'the rate a body sends at against its speed, beside √(1 - v²): the curve physics draws') },
  'gravity.horizon': { world: one('.1', 16), shows: 'a bright body: how close one can get, read off its held field', plot: outflow , companion: NONE('the horizon wants an effective-potential diagram (to build)') },
  'a0.empty': { world: ALONE, shows: 'one body in the vacuum, the growth it keeps from happening', plot: outflow , companion: NONE('a single number of the vacuum; its chip says it') },
  'a0.measured': { world: ALONE, shows: 'one body in the vacuum, the growth it keeps from happening, with matter', plot: outflow , companion: NONE('a single number of the vacuum with matter; its chip says it') },
  'rotation.curve': { world: ALONE, shows: 'one body: what goes round it, read off its field', plot: outflow , companion: NONE('a rotation curve (v against R) is the graph, not built from the derive yet') },
  'gravity.superposition': { world: PAIR, shows: 'two bodies: their pulls add', plot: pairs , companion: G_('bars', 'the pulls of one and of two bodies, side by side: they add') },
  'gravity.shielding': { world: PAIR, shows: 'two bodies: does one between shield', plot: pairs , companion: G_('bars', 'the pull with and without a body between') },
  'gravity.waves': { world: PAIR, shows: 'two held bodies 6 apart; at tick 60 one goes dark, and the other\'s pull is followed as the change reaches it', plot: swept , companion: G_('curve', "B's pull after A goes dark, against ticks: when the change arrives and how much of it") },
  'heading.kept': { world: ALONE, shows: 'the rays\' headings summed: none of the rules changes it' , companion: NONE('a sum no rule changes: its chip says it') },
  'dynamics.equivalent': { world: ALONE, shows: 'the rays and the field, one body each' , companion: NONE('the rays and the field side by side are the world itself') },
}
/** Laws read off one of the derive's runs that no theorem states: the run as their picture. */
export const RUN_PICTURE: Record<string, { world: Partial<Preset>, shows: string, plot: (n: Nums) => Overlay | null, companion: Companion }> = {
  // moving clocks: the derive's moving body, its sending against √(1 - v²)
  'relativity.dilation': { world: GOING, shows: 'a body going at p/m = 1: it sends less than held, by √(1 - v²) (the derive\'s sends run)', plot: clock, companion: G_('curve', 'the rate a moving body sends at against its speed, beside √(1 - v²): the curve physics draws') },
  // clocks near mass: read off the held field (gravity.clock's metric part); the moving-body curve is not this law's
  'relativity.gravitational-dilation': { world: ALONE, shows: 'one body and the field it holds: a clock held near it runs as the field there', plot: () => null, companion: NONE('a clock rate against R (A(r)) is the graph, to build from the metric numbers') },
  'gravity.redshift': { world: ALONE, shows: 'one body and the field it holds: light climbing out of it is read at a clock far off', plot: () => null, companion: NONE('a redshift against R graph, to build from the metric numbers') },
  'relativity.doppler': { world: GOING, shows: 'a body going at p/m = 1 sends its rays ahead bunched and behind spread: what crosses a plane 14 ahead and 14 behind, of what a held body\'s rays cross', plot: dopplerPlot , companion: G_('curve', 'what crosses ahead and behind against the speed, beside the relativistic Doppler factors') },
}
export const DERIVED: { theorem: string, law: string, reads: (stands: boolean, says: string) => State }[] = [
  { theorem: 'gravity.newton', law: 'gravity.inverse-square', reads: st => st ? 'holds' : 'unknown' },
  // the rules push apart up close; physics doesn't
  { theorem: 'force.short', law: 'gravity.no-short-push', reads: st => st ? 'fails' : 'unknown' },
  { theorem: 'outflow.kept', law: 'gravity.gauss', reads: st => st ? 'holds' : 'unknown' },
  { theorem: 'gravity.fall', law: 'gravity.wep', reads: st => st ? 'holds' : 'unknown' },
  { theorem: 'gravity.equivalence', law: 'gravity.masses', reads: st => st ? 'holds' : 'fails' },
  // from the held metric's B = 1/A, found invalid (the rules give B = A): no verdict of the rules' (the critic's test-accuracy.md W2)
  { theorem: 'gravity.deflection', law: 'gravity.bending', reads: () => 'unknown' },
  { theorem: 'gravity.metric', law: 'gravity.shapiro', reads: () => 'unknown' },
  { theorem: 'gravity.clock', law: 'relativity.gravitational-dilation', reads: st => st ? 'holds' : 'unknown' },
  { theorem: 'gravity.clock', law: 'gravity.redshift', reads: st => st ? 'holds' : 'unknown' },
  { theorem: 'gravity.horizon', law: 'gravity.horizon', reads: st => st ? 'holds' : 'unknown' },
  // a₀ found from the rules is a part of flat curves; the curves themselves are rotation.curve's
  { theorem: 'a0.empty', law: 'gravity.a0-cosmic', reads: st => st ? 'partial' : 'unknown' },
  { theorem: 'a0.measured', law: 'gravity.rar', reads: st => st ? 'holds' : 'unknown' },
  { theorem: 'rotation.curve', law: 'gravity.flat-curves', reads: st => st ? 'holds' : 'unknown' },
  { theorem: 'gravity.superposition', law: 'gravity.superposition', reads: (st, x) => !st ? 'unknown' : yes(x) ? 'holds' : 'fails' },
  // the theorem asks whether a body between shields: "yes" is the law (nothing shields) failing
  { theorem: 'gravity.shielding', law: 'gravity.no-shielding', reads: (st, x) => !st ? 'unknown' : yes(x) ? 'fails' : no(x) ? 'holds' : 'partial' },
  // "does what swings reach far": no, it is lost on the way
  { theorem: 'gravity.waves', law: 'gravity.waves', reads: (st, x) => !st ? 'unknown' : no(x) ? 'fails' : yes(x) ? 'holds' : 'partial' },
  { theorem: 'heading.kept', law: 'conservation.heading', reads: st => st ? 'holds' : 'unknown' },
  // "does a body going keep its momentum": no, it pushes itself
  { theorem: 'dynamics.selfpush', law: 'gravity.first-law', reads: (st, x) => !st ? 'unknown' : no(x) ? 'fails' : yes(x) ? 'holds' : 'partial' },
  // the transport's definition (Kernel.ts deciding: stand = m/√(m² + p²)) read back: circular (the critic's test-accuracy.md W1)
  { theorem: 'dynamics.clock', law: 'relativity.dilation', reads: () => 'unknown' },
  { theorem: 'dynamics.equivalent', law: 'consistency.rays-field', reads: (st, x) => !st ? 'unknown' : yes(x) ? 'holds' : 'partial' },
]
/** What each theory has of what a law may need. */
export const HAS: Record<string, ('polarity' | 'charge')[]> = { G: [], XOR: ['polarity'], 'XOR+XOR': ['polarity', 'charge'] }
/** The theories a law is asked of: those that have what it needs. */
export const ofLaw = (l: Law) => THEORY_NAMES.filter(t => (l.needs ?? []).every(n => HAS[t]?.includes(n)))
/** Why a law is not asked of a theory: what it needs that the theory has not. */
export const lacks = (l: Law, theory: string) => (l.needs ?? []).filter(n => !HAS[theory]?.includes(n))
export const asked = (l: Law, theory: string) => ofLaw(l).includes(theory)

/** The world a law is tested on, under one theory's rules, and its twin. */
export function setups(l: Law, theoryText: string, readings: Partial<Readings> = {}): Setup[] {
  const t = l.test!, of = (p: Partial<Preset>): Setup => ({ theory: read.theory(theoryText), space: p.space!, sources: p.sources ?? [], events: p.events ?? [], start: p.start ?? {}, seed: p.seed ?? 1, readings: { ...AS_WRITTEN, ...readings, ...p.readings } })
  const q = t.charged && read.theory(theoryText).carried.includes('charge') ? t.charged : undefined
  const world = q ? { ...t.world, ...q, start: { ...(t.world.start ?? {}), ...(q.start ?? {}) }, readings: { ...(t.world.readings ?? {}), ...(q.readings ?? {}) } } as Preset : t.world
  return [of(world), ...(t.twin ? [of({ ...world, ...t.twin })] : []), ...Object.values(t.also ?? {}).map(x => of({ ...world, ...x, ...(q && x.start ? { start: { ...(q.start ?? {}), ...x.start } } : {}), ...(q && x.readings ? { readings: { ...(world.readings ?? {}), ...x.readings } } : {}) }))]
}
/** The setup a calibration runs: the test's world with its own over it, its rules kept to those it names, its theory G where fixed. */
export function calibrationSetups(l: Law, c: Calibration, theoryText: string, readings: Partial<Readings> = {}): Setup[] {
  const t = l.test!, text = c.world?.theory === 'G' ? THEORIES.G : theoryText
  const of = (p: Partial<Preset>): Setup => { const th = read.theory(text), keep = c.world?.rules; return { theory: keep ? { ...th, rules: th.rules.filter(r => keep.includes(r.id)) } : th, space: p.space!, sources: p.sources ?? [], events: p.events ?? [], start: p.start ?? {}, seed: p.seed ?? 1, readings: { ...AS_WRITTEN, ...readings, ...p.readings } } }
  const w = { ...t.world, ...(c.world ?? {}) }; return [of(w), ...(c.twin ? [of({ ...w, ...c.twin })] : t.twin && !c.world?.sources ? [of({ ...w, ...t.twin })] : [])]
}
/** What a calibration depends on, for its cache: the law, the test's version, the calibration as written, and the theory unless it is fixed to G. */
export const calibrationKey = (l: Law, c: Calibration, theoryText: string) => JSON.stringify([l.id, l.test!.version, c.name, JSON.stringify(c.world ?? null), JSON.stringify(c.twin ?? null), String(c.expect), String(c.analytic ?? ''), c.world?.theory === 'G' ? '' : theoryText])
/** Run one calibration (or compute it): what the background runner keeps a calibration as. */
export function runCalibration(l: Law, c: Calibration, theoryText: string, readings: Partial<Readings> = {}): Calibrated {
  const t = l.test!, run = t.measure ?? measure
  if (c.analytic) { const [a] = setups(l, theoryText, readings); return c.expect(c.analytic(a, t.ask), undefined) }
  const [a, b] = calibrationSetups(l, c, theoryText, readings), ask = { ...t.ask, ...(c.world?.ask ?? {}) }
  return c.expect(run(a, ask), b && run(b, { ...ask, ...(c.twin?.ask ?? {}) }))
}
/**
 * The twin as a check (the critic's W34.3: an open box's vacuum is a net ray source, still growing at t 240): in a closed box the twin
 * is the same world without the body, said so; with an open end, the twin's own lit drifts, and the read is only net of it where the
 * world's lit less the twin's has stopped moving while the twin's still moves - over the second half, the difference's drift under a
 * fifth of the twin's (or both under .1% of lit). Only rows that both runs read count.
 */
export function twinCheck(a: Setup, m: Measured, t: Measured): Check {
  const open = a.space.ends.some(e => e === 'open'), said = 'read against the same world without the body (same seed and start)'
  if (!open) return { name: 'twin', ok: true, says: said }
  // what crossed each shell, window by window, where read (the drift lives there: the lit density is flat to 1e-6, W34.3)
  const W = m.windows, T = t.windows
  if (W && T && W.length >= 2 && T.length >= 2) {
    const z = W.length - 1, rs = T[0].map(x => x.r).filter(r => [W[0], W[z], T[z]].every(w => w.some(y => Math.abs(y.r - r) < .01)))
    const f = (w: typeof W[0], r: number) => w.find(y => Math.abs(y.r - r) < .01)!.flux
    const tw = rs.map(r => f(T[z], r) - f(T[0], r)), net = rs.map(r => (f(W[z], r) - f(T[z], r)) - (f(W[0], r) - f(T[0], r))), size = rs.map(r => Math.abs(f(W[z], r) - f(T[z], r)))
    const k = tw.map((x, q) => q).sort((p, q) => Math.abs(tw[q]) - Math.abs(tw[p]))[0], big = Math.max(1e-30, ...size), worst = net.map(x => Math.abs(x) / big).reduce((u, v) => Math.max(u, v), 0)
    const twinShare = Math.abs(tw[k]) / Math.max(1e-30, Math.abs(f(T[z], rs[k]))), ok = worst <= .02 || twinShare <= .02
    return { name: 'twin', ok, value: worst, says: `${said}; open ends: between the first and last windows the twin's own flux moved ${pct(twinShare)} (most at R ${rs[k]?.toFixed(1)}), the body's excess over it moved ${pct(worst)} of its largest at most: ${ok ? 'the twin cancels the open box\'s drift' : 'the open box\'s drift is not cancelled - the excess still moves with it'}` }
  }
  const rows = m.rows.filter(r => Number.isFinite(r.lit) && t.rows.some(q => q.tick === r.tick)), half = rows.filter(r => r.tick >= rows.at(-1)!.tick / 2)
  if (half.length < 2) return { name: 'twin', ok: true, says: `${said}; too few rows to see the open box's drift` }
  const tw = (r: Row) => t.rows.find(q => q.tick === r.tick)!.lit, x = half[0], z = half.at(-1)!, twinMoved = tw(z) - tw(x), diffMoved = (z.lit - tw(z)) - (x.lit - tw(x)), lit = Math.max(1e-12, Math.abs(tw(z)))
  const ok = Math.abs(diffMoved) <= Math.abs(twinMoved) / 5 || (Math.abs(diffMoved) / lit < 1e-3 && Math.abs(twinMoved) / lit < 1e-3)
  return { name: 'twin', ok, value: diffMoved, says: `${said}; open ends: from tick ${x.tick} to ${z.tick} the twin's lit moved ${pct(Math.abs(twinMoved) / lit)} and the world's less the twin's ${pct(Math.abs(diffMoved) / lit)} of lit: ${ok ? 'the twin cancels the open box\'s drift (in the box\'s mean; flux not read)' : 'the twin does not cancel the open box\'s drift'}` }
}
/**
 * Measure a law on a theory: what the background runner does, one law at a time. Its calibrations first (each from `cache` where it
 * holds one), then the test; `calibrated` is always needed (research/test-audit.md): with no calibration declared, one pending or
 * one failed, a verdict is unchecked whatever the judge says, and with all passed it stands, naming them.
 */
export function testLaw(id: string, theoryText: string, theoryName: string, readings: Partial<Readings> = {}, cache?: { get: (key: string) => Calibrated | undefined, set: (key: string, c: Calibrated) => void }): Verdict {
  const l = lawOf(id); if (!l?.test) return { state: 'unknown', says: 'no measurement yet', checks: [] }
  const cal: Record<string, Calibrated> = {}
  for (const c of l.test.calibrate ?? []) { const k = calibrationKey(l, c, theoryText), had = cache?.get(k); if (had) { cal[c.name] = had; continue }
    try { cal[c.name] = runCalibration(l, c, theoryText, readings) } catch (e) { cal[c.name] = { ok: false, says: `it could not be run: ${(e as Error).message}`, value: NaN } }
    cache?.set(k, cal[c.name]) }
  const all = setups(l, theoryText, readings), [a] = all, b = l.test.twin ? all[1] : undefined, run = l.test.measure ?? measure, m = run(a, l.test.ask), twin = b && run(b, { ...l.test.ask })
  const names = Object.keys(l.test.also ?? {}), more = Object.fromEntries(names.map((n, i) => [n, run(all[(b ? 2 : 1) + i], { ...l.test!.ask, ...l.test!.also![n].ask })]))
  const bare = (x: Setup) => { const { theory: _, ...rest } = x; return rest }
  const raw: Raw = { cal, worlds: [{ name: 'world', setup: bare(a), ask: l.test.ask, m }, ...(b && twin ? [{ name: 'twin', setup: bare(b), ask: { ...l.test.ask }, m: twin }] : []), ...names.map((n, i) => ({ name: n, setup: bare(all[(b ? 2 : 1) + i]), ask: { ...l.test!.ask, ...l.test!.also![n].ask }, m: more[n] }))] }
  const v = l.test.judge(m, twin, theoryName, more, cal), own = v.checks ?? []
  // the field's own chaos (the perf agent, 2026-12-28: on XOR's field one ulp at tick 1 moves pull@R up to 3.15%): where the theory
  // has polarity and the test reads the kit's field, the same world nudged one ulp, judged again; the value's move is its floor
  const chaos: Check[] = (() => { if (!(Kit as { NUDGES?: boolean }).NUDGES || !(HAS[theoryName] ?? []).includes('polarity') || (l.test!.measure && !l.test!.nudges) || (l.test!.ask.level ?? (l.test!.world as { level?: string }).level) !== 'field' || !Number.isFinite(v.value)) return []
    const n = l.test!.judge(run(a, { ...l.test!.ask, nudge: true } as Ask), twin, theoryName, more, cal), moved = Math.abs((n.value ?? NaN) - v.value!) / Math.max(1e-30, Math.abs(v.value!))
    return [{ name: 'chaos' as CheckName, ok: Number.isFinite(moved) ? moved <= .02 : null, value: moved, says: `one ulp on every real at tick 1 moves the verdict's value ${pct(moved)} (${(n.value ?? NaN).toPrecision(4)} against ${v.value!.toPrecision(4)}; 2% wanted)${n.state !== v.state ? `, and its verdict to ${n.state}` : ''}` }] })()
  const calChecks: Check[] = Object.entries(cal).map(([n, c]) => ({ name: 'calibrated', ok: c.ok, says: `${n}: ${c.says}`, value: c.value }))
  const checks = (m.checks ?? []).filter(x => !own.some(y => y.name === x.name)).concat(own, chaos, twin ? [twinCheck(a, m, twin)] : [], calChecks)
  const c = checked(v.value, checks.filter(x => x.name !== 'calibrated' && (!l.test!.needs || l.test!.needs.includes(x.name) || (x.name as string) === 'chaos')))
  const state = v.state === 'not measurable' || v.state === 'unknown' || c.ok ? v.state : 'unchecked', says = c.ok ? v.says : `${v.says}; unchecked: ${c.failed.map(n => checks.find(x => x.name === n)!.says).join('; ')}`
  if (state !== 'holds' && state !== 'fails' && state !== 'partial') return { ...v, state, says, checks, m, raw }
  const declared = l.test.calibrate ?? [], failed = calChecks.filter(x => x.ok !== true)
  if (!declared.length) return { ...v, state: 'unchecked', says: `${says}; uncalibrated: no known-answer case (would be ${state})`, checks, m, raw }
  if (failed.length) return { ...v, state: 'unchecked', says: `${says}; calibration failed: ${failed.map(x => x.says).join('; ')} (would be ${state})`, checks, m, raw }
  return { ...v, state, says: `${says} (calibrated: ${declared.map(x => x.name).join(', ')})${brightOf(l)}`, checks, m, raw }
}
/** A test whose world has a body brighter than b .04 says so: what it shows of that body is a prediction for bright bodies (spec/dim-bodies.md; the critic, 2026-12-28). */
const brightOf = (l: Law) => { const bs = (l.test?.world.sources ?? []).map(x => Number(x.bright)).filter(b => Number.isFinite(b) && b > .04)
  return bs.length ? `; bright (b ${Math.max(...bs)} > .04): what it shows of that body is a prediction for bright bodies, not the dim limit` : '' }

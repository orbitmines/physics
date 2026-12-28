// A world: a theory's rules running in a space, with what was put into it. The setup is all there is to say about one: the
// same setup gives the same world at every tick, in every browser and every language, so a run can be left, taken over by
// someone else's machine, gone back in, and picked up again.
import { formula, place, counting } from './Formula.ts'
import { empty, hold } from './Calm.ts'
import { space, selected, nearest, structural, type Edit, type Selection, type Space, type SpaceSetup } from './Space.ts'
import { AS_WRITTEN, fixed, lists, lower, MASS, type Kernel, type Lowered, type Readings } from './Kernel.ts'
import { COUNTING } from '../languages/JavaScript.ts'
import { Fast, HELPERS, LEAST, make, sharedOf, threads } from './Threads.ts'
import type { Run } from '../languages/Language.ts'
import { write, type Theory } from '../ray/Program.ts'

/** A body: which points it is, and what it does. How bright, and with which signs, is said per way: x, y, z, θ and φ are the way's. */
export type SourceSetup = {
  name?: string, points: Selection, bright: string, polarity?: string, charge?: string
  /** When it sends: `t % 4 < 2`. Always, where it isn't said. */
  when?: string
  /**
   * A script instead: at tick t (from 0) it lights the ways `plan[t]` names, `+` those heading the way x grows and `-` the
   * others, each surely; after its last, none. As the repository's Scripted source chooses (Source.ray).
   */
  plan?: string[]
  /** Left out: how often it sends a ray a tick. */ mass?: number, moves?: boolean, momentum?: [number, number, number]
  /**
   * Not one body but a crowd of them (stars): `count` bodies of one point each, laid on the points `points` names, each drawn
   * with a chance as `weigh` says over places (alike, where it isn't said), and none on another; each set going at the speed
   * `motion` says where it is laid, a share of c a way (x, y, z), as momentum on its mass. Every one of them is a body as any
   * other: it sends, is pushed and goes as the rules have it.
   */
  crowd?: { count: number, weigh?: string, motion?: [string, string, string], seed?: number }
  /** Where it was laid as one of a crowd: how fast it goes, a share of c a way; its momentum is made from its mass. */
  velocity?: [number, number, number]
}
/**
 * Every body there is: a crowd stands for as many bodies as it lays. `of[k]` is which of the sources body k came from.
 * The same for the same space and sources, so whoever draws a world can tell whose each body is.
 */
export function bodiesOf(sp: Space, sources: SourceSetup[], seed = 0): { bodies: SourceSetup[], of: number[] } {
  const key = JSON.stringify([seed, sources.map(s => s.crowd ? [s.points, s.crowd] : 0)]), had = laid.get(sp)?.get(key)
  const crowds = had ?? sources.map((s, k) => {
    if (!s.crowd) return null
    const on = selected(sp, s.points), flat = sp.D < 3, f = s.crowd.weigh?.trim() ? formula(s.crowd.weigh, undefined, sp.step / 2) : null
    const motion = s.crowd.motion?.map(m => m?.trim() ? formula(m, undefined, sp.step / 2) : null)
    const where: number[] = [], weight: number[] = []; let total = 0
    for (let n = 0; n < sp.P; n++) if (on[n] && !sp.holes?.[n]) { const w = f ? Math.max(0, f.of(...place(sp.at[n * 3], sp.at[n * 3 + 1], sp.at[n * 3 + 2], flat, 0, n)) || 0) : 1; if (w > 0) { where.push(n); total += w; weight.push(total) } }
    // Drawn without putting back, each by its weight: a point once drawn is not drawn again.
    let x = ((s.crowd.seed ?? seed) * 2654435761 + k * 40503 + 1) >>> 0; const next = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296 }
    const taken = new Uint8Array(where.length), out: { n: number, v?: [number, number, number] }[] = [], want = Math.min(Math.max(0, Math.floor(s.crowd.count)), where.length)
    for (let tries = 0; out.length < want && tries < want * 40; tries++) {
      const u = next() * total; let lo = 0, hi = where.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (weight[mid] < u) lo = mid + 1; else hi = mid }
      if (taken[lo]) continue; taken[lo] = 1; const n = where[lo], p = place(sp.at[n * 3], sp.at[n * 3 + 1], sp.at[n * 3 + 2], flat, 0, n)
      out.push({ n, v: motion ? motion.map(m => m ? m.of(...p) || 0 : 0) as [number, number, number] : undefined })
    }
    return out
  })
  if (!had) (laid.get(sp) ?? laid.set(sp, new Map()).get(sp)!).set(key, crowds)
  const bodies: SourceSetup[] = [], of: number[] = []
  sources.forEach((s, k) => {
    const c = crowds[k]; if (!c) { bodies.push(s); of.push(k); return }
    const { crowd: _, ...one } = s; void _
    for (const [i, b] of c.entries()) { bodies.push({ ...one, name: `${s.name ?? 'a crowd'} ${i + 1}`, points: { at: [sp.key(b.n)] }, ...(b.v ? { velocity: b.v, moves: s.moves ?? true } : {}) }); of.push(k) }
  })
  return { bodies, of }
}
const laid = new WeakMap<Space, Map<string, ({ n: number, v?: [number, number, number] }[] | null)[]>>()
export type Event = { tick: number, edit: Edit }
export type Setup = {
  theory: Theory, space: SpaceSetup, sources: SourceSetup[], events: Event[], readings: Readings, seed: number
  /** How likely each ray is there at the start, and with which signs: formulas over places. Dark, where it isn't said. */
  start?: { lit?: string, polarity?: string, charge?: string }
  /** Run beside it as well: the first body alone, the rest alone, and none - the others there but dark - so a film can tell whose is whose. */
  parts?: boolean
  /** A measurement's hook, not a rule: keep `follow`, where each ray /t moved this tick came from (Kernel.ts lists). */
  follow?: boolean
}
export type State = { tick: number, pass: number, state: Int32Array, twin?: State }
export type Layout = Record<string, { at: number, length: number }>

const chance = (p: number) => Math.max(0, Math.min(2147483647, Math.round((Number.isFinite(p) ? p : 0) * 2147483648)))
export class World {
  readonly setup: Setup
  readonly space: Space
  readonly lowered: Lowered
  readonly kernels: { kernel: Kernel, run: () => void, rule: number }[]
  readonly state: Int32Array
  readonly fixed: Int32Array
  readonly layout: Layout = {}
  readonly fixedLayout: Layout = {}
  /** Each list by its name. */
  readonly of: Record<string, Int32Array> = {}
  readonly S: number
  tick = 0
  /** What each body laid with a speed (one of a crowd) was given: the speed asked, its momentum in whole kicks, and the speed that is (p = m v / √(1 - v²)). */
  readonly laid: { asked: number[], p: number[], speed: number }[] = []
  /** How many of the rules of this tick have run already. */
  pass = 0
  private setTick: (t: number) => void
  private rnd: (k: number, i: number) => number
  private events: Event[]

  /** `draws`: what every draw answers instead of its own, for a reading that goes through all of them. */
  constructor(setup: Setup, draws?: (k: number, i: number) => number) {
    this.space = space(setup.space, setup.events.filter(e => structural(e.edit)).map(e => e.edit))
    // A crowd is as many bodies as it lays: from here on each is a source of its own.
    this.setup = setup.sources.some(s => s.crowd) ? { ...setup, sources: bodiesOf(this.space, setup.sources).bodies } : setup
    this.events = setup.events.filter(e => !structural(e.edit)).sort((a, b) => a.tick - b.tick)
    this.S = Math.max(1, this.setup.sources.length)
    const { P, W, extra, D } = this.space, { theory } = setup
    const when = this.setup.sources.map(s => s.when?.trim() ? counting(s.when) ?? (() => { throw new Error(`When "${s.name ?? 'a source'}" sends is a question about t in whole numbers: \`t % 4 < 2\``) })() : '')
    // A scripted source: its ways are made bright or dark at the start of each tick, as its plan says.
    const begins = this.setup.sources.map(s => {
      if (!s.plan?.length) return this.timed(s); const sign = (d: number) => d < this.space.WAYS ? Math.sign(this.space.unit[d * 3]) : 0, all = 2147483647
      void all; return [`Array.range(W).for(d => {\ngate[s * W + d] = 0\n})`, ...s.plan.map((p, t) => { const on = [...Array(W).keys()].filter(d => (sign(d) > 0 && p.includes('+')) || (sign(d) < 0 && p.includes('-'))); return on.length ? `if tick == ${t} {\n${on.map(d => `gate[s * W + ${d}] = 1`).join('\n')}\n}` : '' })].filter(Boolean).join('\n')
    })
    this.lowered = lower(theory, { ...AS_WRITTEN, ...setup.readings }, { extra, flat: D < 3, dims: D, when, begins, trades: tradesOf(this.space), lattice: extra ? this.space.WAYS : 0, follow: !!setup.follow })

    // Large enough, and its draws its own: on every thread there is (Threads.ts), its lists on memory they all see.
    const many = draws || P * W < LEAST ? 1 : threads(), ints = (n: number) => many > 1 ? sharedOf(Int32Array, n) : new Int32Array(n)
    let at = 0; const each = { ray: P * W, point: P, source: this.S, 'source way': this.S * W }
    for (const [name, shape] of Object.entries(lists(theory, { follow: !!setup.follow }))) { const length = each[shape.over] * shape.each; this.layout[name] = { at, length }; at += length }
    this.state = ints(at)
    at = 0; const sizes = { ray: P * W, way: (extra ? P * W : W) * 3, source: this.S, 'source way': this.S * W }
    for (const [name, over] of Object.entries(fixed(theory))) { this.fixedLayout[name] = { at, length: sizes[over] }; at += sizes[over] }
    this.fixed = ints(at)
    for (const [name, l] of Object.entries(this.layout)) this.of[name] = this.state.subarray(l.at, l.at + l.length)
    for (const [name, l] of Object.entries(this.fixedLayout)) this.of[name] = this.fixed.subarray(l.at, l.at + l.length)
    if (this.of.trade_of) this.of.trade_of.set(tradesOf(this.space).flat().slice(0, this.of.trade_of.length)); this.of.across.set(this.space.across); this.of.opposite.set(this.space.opposite); this.of.unit.set(this.space.unit); this.of.offset.set(this.space.offset)

    const js = new Fast(), all: { kernel: Kernel, rule: number }[] = [...this.lowered.begin.map(kernel => ({ kernel, rule: -1 })), ...this.lowered.passes.flatMap((p, rule) => p.kernels.map(kernel => ({ kernel, rule })))]
    const names = Object.keys(this.of); js.keyed = !draws; js.threaded = many > 1; js.ints = new Set(names)
    const code = `'use strict'; const P = ${P}, W = ${W}, S = ${this.S}, WAYS = ${this.space.WAYS}, FINE = ${this.space.fine ?? 1}, seed = ${setup.seed | 0}; let tick = 0
${names.map(n => `const ${n} = lists.${n}`).join('\n')}\n${draws ? COUNTING('').replace(/function rnd\(.*/, 'const rnd = draws') : COUNTING('')}\n${HELPERS}\n${all.map(x => js.kernel(x.kernel)).join('\n')}
return { set(t) { tick = t }, rnd, runs: [${all.map(x => x.kernel.name).join(', ')}] }`
    const made = make(this, code, this.of, all.map(x => x.kernel), { P, W, S: this.S }, many, draws)
    this.setTick = made.set; this.rnd = made.rnd!; this.kernels = all.map((x, i) => ({ ...x, run: made.runs[i] }))
    this.begin()
    if (this.space.calm) { this.twin = new World(empty(this.setup), draws); this.perPoint = Object.entries(lists(theory, { follow: !!setup.follow })).filter(([, sh]) => sh.over === 'ray' || sh.over === 'point').map(([n, sh]) => [this.layout[n].at, this.twin!.layout[n].at, (sh.over === 'ray' ? W : 1) * sh.each]); this.calm() }
  }
  /**
   * A source whose sending or signs are told in t: what it is on each tick is worked out here, once, over the ticks the formulas
   * take to come round (at most `TIMED`, after which they are read again from the start), and written at the start of each tick: a
   * way sends (`gate`) or not, and sends the sign it was told at t = 0 or the other (`flip_`). A sign can turn round, not go to
   * nothing: a way told 0 at the start stays 0.
   */
  static TIMED = [...Array(1024).keys()]
  private timed(s: SourceSetup): string {
    const { W, WAYS, D } = this.space, { theory } = this.setup, flat = D < 3, fields = theory.carried.filter(f => s[f as 'polarity']?.trim() && formula(s[f as 'polarity']!).names.includes('t'))
    const lit = !!s.bright?.trim() && formula(s.bright).names.includes('t')
    if (!fields.length && !lit) return ''
    const at = (d: number, t: number) => d < WAYS ? place(...[0, 1, 2].map(i => this.space.unit[d * 3 + i] / 256) as [number, number, number], flat, t, d) : place(0, 0, 0, flat, t, d)
    const row = (t: number) => [...Array(W).keys()].map(d => [lit ? Math.round(Math.max(0, formula(s.bright!, undefined, 0.01).of(...at(d, t))) * 1e4) / 1e4 : 1, ...fields.map(f => { const vs = theory.fields.find(x => x.name === f)!.values, none = Math.min(...vs) < 0 && !vs.includes(0) ? 1 : 0, of = (t: number) => Math.round(formula(s[f as 'polarity']!, undefined, 0.01).of(...at(d, t))) || none, v = of(t), v0 = of(0)
      if (v && !v0) throw new Error(`"${s.name ?? 'a source'}" sends ${f} 0 at the start on a way and something else later: a sign can turn round, not come from nothing`); return +(v0 !== 0 && Math.sign(v) !== Math.sign(v0)) })].join(','))
    const raw = World.TIMED.map(t => row(t).join(",")), n = raw.length, p = World.TIMED.slice(1, n / 2 + 1).find(q => raw.every((r, t) => t + q >= n || r === raw[t + q])) ?? n
    // How much a way sends, told in t, is how often it sends: over the ticks the formula takes to come round, on as often as the
    // most it ever sends allows (its \`bright\`), each tick's shortfall carried to the next.
    const each = 1 + fields.length, cells = raw.slice(0, p).map(r => r.split(',').map(Number))
    if (lit) for (let d = 0; d < W; d++) { const most = Math.max(...cells.map(c => c[d * each])); let owed = 0
      for (let k = 0; k < 2 * p; k++) { const c = cells[k % p], want = most > 0 ? c[d * each] / most : 0; owed += want; const on = owed >= .5 ? 1 : 0; owed -= on; if (k >= p) c[d * each] = on } }
    const rows = cells.map(c => c.join(','))
    const out: string[] = []
    for (let a = 0; a < p;) { let b = a + 1; while (b < p && rows[b] === rows[a]) b++
      const vals = rows[a].split(',').map(Number)
      out.push(`if tick % ${p} >= ${a} & tick % ${p} < ${b} {\n${[...Array(W).keys()].map(d => [`gate[s * W + ${d}] = ${vals[d * each]}`, ...fields.map((f, i) => `flip_${f}[s * W + ${d}] = ${vals[d * each + 1 + i]}`)].join('\n')).join('\n')}\n}`); a = b }
    return out.join('\n')
  }
  /** The empty run beside the box, where an end is `vacuum`. */
  twin?: World
  private perPoint: [number, number, number][] = []
  /** The shell holds what the empty run holds. */
  calm() { if (this.twin && this.space.calm) hold(this.state, this.twin.state, this.perPoint, this.space.calm, this.tick * 64 + this.pass) }

  private begin() {
    const { P, W, WAYS, at, D } = this.space, { of } = this, { theory, sources, start } = this.setup, flat = D < 3
    of.into.fill(-1); of.source.fill(-1); of.density.fill(1); of.gate.fill(1)
    const there = this.setup.space.there?.trim() ? selected(this.space, { where: this.setup.space.there }) : undefined
    for (let n = 0; n < P; n++) of.there[n] = this.space.holes?.[n] ? 0 : there ? there[n] : 1
    const least = (f: string) => Math.min(...theory.fields.find(x => x.name === f)!.values), most = (f: string) => Math.max(...theory.fields.find(x => x.name === f)!.values)
    sources.forEach((s, k) => {
      // A body named by its points alone is laid there at once; one chosen by a formula is looked for over the whole space.
      const lay = (n: number) => { if (n >= 0 && of.source[n] < 0 && !this.space.holes?.[n]) { of.source[n] = k; of.there[n] = 1 } }
      if (!s.points.where?.trim()) for (const key of s.points.at ?? []) lay(nearest(this.space, key))
      else { const on = selected(this.space, s.points); for (let n = 0; n < P; n++) if (on[n]) lay(n) }
      of.mass[k] = Math.max(0, Math.min(20000 * MASS, Math.round((s.mass ?? 1) * MASS))); of.moves[k] = s.moves ? 1 : 0; of.stand[k] = 1024
      s.momentum?.forEach((p, i) => { of.momentum[k * 3 + i] = Math.max(-20000, Math.min(20000, Math.round(p) || 0)) })
      for (let d = 0; d < W; d++) {
        const v = d < WAYS ? place(...[0, 1, 2].map(i => this.space.unit[d * 3 + i] / 256) as [number, number, number], flat, 0, d) : place(0, 0, 0, flat, 0, d)
        of.bright[k * W + d] = s.plan?.length ? 2147483647 : chance(Math.max(...(formula(s.bright || '0').names.includes('t') ? World.TIMED : [0]).map(t => formula(s.bright || '0', undefined, 0.01).of(...v.map((x, i) => i === 6 ? t : x)))))
        for (const f of theory.carried) of[`choose_${f}`][k * W + d] = Math.max(least(f), Math.min(most(f), Math.round(formula(s[f as 'polarity'] ?? (f === 'charge' ? '0' : '1'), undefined, 0.01).of(...v)) || (least(f) < 0 && !theory.fields.find(x => x.name === f)!.values.includes(0) ? 1 : 0)))
      }
    })
    // A body's mass is how often it sends a ray a tick (the Physics page: "mass is simply how many of these rays we're able to emit
    // from a source ... how often per tick we would emit a ray"): the chance of each way out of it, summed over every way of every point
    // of it. /S.1 lights the ways that lead into the body as well, and a source is transparent (G/S.2: "its inner body works the exact
    // same as the vacuum"), so what it sends inward goes through and out the far side. A mass given by hand stands instead for how
    // it steps (`mass`); what it sends (`weighs`) is kept beside it, for the hold (Kernel.ts holding).
    // Each body's points as a list, first to last, which it carries along as it steps (Kernel.ts move): what is gathered over a body goes over its own points only.
    of.body_head.fill(-1); of.body_next.fill(-1); of.body_size.fill(0)
    for (let n = P - 1; n >= 0; n--) { const k = of.source[n]; if (k >= 0) { of.body_next[n] = of.body_head[k]; of.body_head[k] = n; of.body_size[k]++ } }
    const sends = new Float64Array(sources.length)
    for (let n = 0; n < P; n++) { const k = of.source[n]; if (k < 0) continue; for (let d = 0; d < W; d++) sends[k] += of.bright[k * W + d] / 2147483647 }
    sources.forEach((s, k) => { of.weighs[k] = Math.min(20000 * MASS, Math.round(sends[k] * MASS)); if (s.mass == null) of.mass[k] = of.weighs[k] })
    // One of a crowd goes at the speed it was laid with: p = m v / √(1 - v²), as the step rule (Kernel.ts move) reads a speed off a momentum.
    // A body's momentum is whole kicks (a ray sent or taken is one): what is asked is laid to the nearest whole kick, and a speed
    // asked for is never laid as none, at least one kick its way (a dim body then goes as fast as one kick takes it: see `laid`).
    sources.forEach((s, k) => { const v = s.velocity; if (!v) return; const q = Math.min(.999, Math.hypot(...v)), g = 1 / Math.sqrt(1 - q * q), u = Math.hypot(...v) || 1, m = of.mass[k] / MASS
      v.forEach((x, i) => { const want = m * g * q * x / u; let p = Math.round(want); if (p === 0 && want !== 0) p = Math.sign(want); of.momentum[k * 3 + i] = Math.max(-20000, Math.min(20000, p)) })
      const p = [0, 1, 2].map(i => of.momentum[k * 3 + i]), at = Math.hypot(...p); this.laid[k] = { asked: v, p, speed: m > 0 ? at / Math.sqrt(m * m + at * at) : at > 0 ? 1 : 0 } })
    // what a body was laid with is not a push it met (Kernel.ts holding)
    if (of.was_p) of.was_p.set(of.momentum.subarray(0, of.was_p.length))
    if (start?.lit?.trim()) {
      const lit = formula(start.lit, undefined, this.space.step / 2), signs = theory.carried.map(f => ({ f, of: start[f as 'polarity']?.trim() ? formula(start[f as 'polarity']!, undefined, 0.01) : undefined }))
      for (let n = 0; n < P; n++) if (of.there[n] && of.source[n] < 0) {
        const p = place(at[n * 3], at[n * 3 + 1], at[n * 3 + 2], flat, 0, n), c = chance(lit.of(...p))
        const one = this.rnd(3, n) & 1 ? 1 : -1
        // only ways that lead somewhere: a join's spare slot or a parted link is no way, and nothing starts on it (2026-12-28)
        for (let d = 0; d < W; d++) if (this.rnd(1, n * W + d) < c && this.space.across[n * W + d] >= 0) { of.active[n * W + d] = 1; for (const s of signs) of[s.f][n * W + d] = s.of ? Math.max(least(s.f), Math.min(most(s.f), Math.round(s.of.of(...p)))) : s.f === 'charge' ? 0 : one }
      }
    }
    this.act()
  }
  /** What was done by hand at this tick. */
  private act() { for (const e of this.events) if (e.tick === this.tick) this.edit(e.edit) }
  edit(e: Edit) {
    const { of } = this, { W, P, D, unit, extra } = this.space
    if (e.do === 'add') selected(this.space, e.points, this.tick).forEach((on, n) => { if (on && !this.space.holes?.[n]) of.there[n] = 1 })
    if (e.do === 'light' || e.do === 'darken') {
      const ways = e.ways?.trim() ? formula(e.ways, undefined, 0.2) : undefined
      selected(this.space, e.points, this.tick).forEach((on, n) => {
        if (!on || !of.there[n]) return
        for (let d = 0; d < W; d++) {
          const r = n * W + d, u = (extra ? r : d) * 3
          if (ways && !ways.of(...place(unit[u] / 256, unit[u + 1] / 256, unit[u + 2] / 256, D < 3, this.tick, d))) continue
          of.active[r] = e.do === 'light' ? 1 : 0
          for (const f of this.setup.theory.fields) of[f.name][r] = e.do === 'light' ? f.name === 'polarity' ? e.polarity ?? 1 : f.name === 'charge' ? e.charge ?? 0 : 0 : 0
        }
      })
    }
    if (e.do === 'fold' || e.do === 'unfold') {
      const hub = e.do === 'fold' ? this.space.index(e.into) : -1
      if (e.do === 'fold' && (hub < 0 || of.into[hub] >= 0)) return
      selected(this.space, e.points, this.tick).forEach((on, n) => {
        if (!on || n === hub || (e.do === 'fold') === of.into[n] >= 0) return
        if (e.do === 'fold') { of.into[n] = hub; of.folded_at[n] = this.tick; of.density[hub] += of.density[n]; for (let b = 0; b < P; b++) if (of.into[b] === n) of.into[b] = hub }
        else { for (let k = of.into[n]; k >= 0; k = of.into[k]) of.density[k] -= of.density[n]; of.into[n] = -1 }
      })
      of.last.fill(0); of.newest.fill(0)
      for (let n = 0; n < P; n++) { const k = of.into[n]; if (k >= 0) of.newest[k] = Math.max(of.newest[k], of.folded_at[n] + 1) }
      for (let n = 0; n < P; n++) { const k = of.into[n]; if (k >= 0 && of.newest[k] === of.folded_at[n] + 1) of.last[k] = Math.max(of.last[k], n + 1) }
    }
  }
  get rules() { return this.lowered.passes.map(p => p.rule) }

  /** The next rule, over all its matches. */
  step() {
    this.setTick(this.tick)
    if (this.pass === 0) for (const k of this.kernels) if (k.rule < 0) k.run()
    for (const k of this.kernels) if (k.rule === this.pass) k.run()
    if (this.twin) { this.twin.step(); this.calm() }
    if (++this.pass >= this.lowered.passes.length) { this.pass = 0; this.tick++; this.act() }
  }
  /** Only this rule, once. */
  only(rule: number) { this.setTick(this.tick); for (const k of this.kernels) if (k.rule < 0 || k.rule === rule) k.run() }
  run(ticks = 1) { for (const to = this.tick + ticks; this.tick < to;) this.step() }

  save(): State { return { tick: this.tick, pass: this.pass, state: this.state.slice(), ...(this.twin ? { twin: this.twin.save() } : {}) } }
  load(s: State) {
    if (s.state.length !== this.state.length) throw new Error('That is another world\'s'); this.state.set(s.state); this.tick = s.tick; this.pass = s.pass
    if (this.twin) { if (s.twin) this.twin.load(s.twin); else { this.twin = new World(this.twin.setup); while (this.twin.tick < s.tick || this.twin.pass < s.pass) this.twin.step() } }
  }
  /** Two worlds are the same where these are. */
  hash() {
    let h = 0; const mix = (x: number) => { x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return x ^ (x >>> 16) }
    for (const name of HASHED) for (const v of this.of[name]) h = mix(h ^ Math.imul(v, 0x9e3779b1)) >>> 1
    return h
  }
  count(name: string) { let a = 0; for (const x of this.of[name]) a += x; return a }

  /** This run as something to be written in any language: from how it stands now, `ticks` further. */
  written(ticks: number, title = 'A run'): Run {
    if (this.pass) throw new Error('In the middle of a tick')
    if (this.events.some(e => e.tick > this.tick)) throw new Error('What is still to be done by hand can\'t be written out yet: run past it first')
    if (this.tick) throw new Error('A run is written out from its start')
    const { P, W, WAYS } = this.space, FINE = this.space.fine ?? 1
    const all = { ...this.layout, ...this.fixedLayout }
    return {
      title: clean(title).replace(/\n/g, ' '), source: clean(write.theory(this.setup.theory)), P, W, S: this.S, WAYS, FINE, seed: this.setup.seed | 0, ticks,
      lists: Object.entries(all).map(([name, l]) => ({ name, length: l.length, ...(this.of[name].some(x => x) ? { values: this.of[name].slice() } : {}) })),
      begin: this.lowered.begin, passes: this.lowered.passes.flatMap(p => p.kernels), hashed: HASHED, counted: ['active', 'folds', 'met', 'made'],
    }
  }
}
/** Fit to stand in a comment of any language: only a plain line end ends a line there. */
const clean = (x: string) => x.replace(/[^\P{C}\n]|[\u2028\u2029]/gu, ' ')
export const HASHED = ['active', 'folds', 'into', 'source']

export const SPACE: SpaceSetup = { geometry: 'EVEN24', size: [24, 24, 24], ends: ['closed', 'closed', 'closed'] }
export { AS_WRITTEN }

/** Every trade of two ways for two others with the same sum, a point's ways being the space's own (Kernel.ts `trade`). */
export function tradesOf(space: { W: number, WAYS?: number, offset: Int32Array, extra: boolean }): number[][] {
  // On a space with joins or parts the lattice's own ways trade as on the plain lattice (their offsets are the same at every point); a
  // join way has no sum to keep and is in no trade. Which point may make a trade is Kernel.ts's (`lattice`).
  if (space.extra && !space.WAYS) return []
  const W = space.extra ? space.WAYS! : space.W, O = space.offset, id = `${W}:${Array.from(O.subarray(0, W * 3)).join(',')}`, had = TRADES.get(id)
  if (had) return had.map(t => t.slice())
  const out: number[][] = []
  for (let a = 0; a < W; a++) for (let b = a + 1; b < W; b++) for (let e = a + 1; e < W; e++) for (let f = e + 1; f < W; f++)
    if (e !== b && f !== b && O[a * 3] + O[b * 3] === O[e * 3] + O[f * 3] && O[a * 3 + 1] + O[b * 3 + 1] === O[e * 3 + 1] + O[f * 3 + 1] && O[a * 3 + 2] + O[b * 3 + 2] === O[e * 3 + 2] + O[f * 3 + 2]) out.push([a, b, e, f])
  TRADES.set(id, out.map(t => t.slice())); return out
}
/** The trades of a lattice's ways, by its ways' offsets: the same for every world on it. */
const TRADES = new Map<string, number[][]>()

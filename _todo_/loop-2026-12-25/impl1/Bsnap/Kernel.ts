// A rule is said about one match; a machine does all matches at once. This takes a rule's program to kernels: programs over
// plain lists of whole numbers, one thread a point, a ray or a source. A pass is ONE moment, as World.one_pass has it: what
// a match reads is what the pass found, what it writes is put aside (`took`, `gave`, `put_…`, `offer`) and made so when the
// pass is over. Everything put aside is a sum or a largest, so the order of the threads is never seen, on any machine.
//
// THE LISTS. A ray is `r = n * W + d`: way `d` out of point `n`. `across[r]` is the ray facing it over the edge, or -1;
// `opposite[r]` the way straight behind at the same point. One step straight on from r is `opposite[across[r]]`. Nothing
// else about the space is asked, so any graph will do.
import { read, write, line, type Node, type Rule, type Theory, type Field } from '../ray/Program.ts'

export type Kernel = { name: string, over: 'points' | 'rays' | 'sources', body: Node }
export type Pass = { rule: Rule, kernels: Kernel[] }
/** What the rules leave open, as readings to be switched and compared. The first of each is G as written. */
export type Readings = {
  /** What a way holds when a second ray comes onto it. */
  holds: 'one' | 'many' | 'xor'
  /** What a body on a point does when that point is folded into another. */
  carried: 'goes along' | 'stays' | 'goes along and keeps going' | 'is pushed' | 'is pushed by what it sends'
  /** Which ways a body lights: its own points', or also those of every point folded into it. */
  lights: 'its points' | 'all it holds'
  /** Whose edges fold: standing points only, or any edge of what a point holds. */
  folds: 'standing points' | 'all it holds'
  /** Whether a lone creation with nothing to hand back makes room at the edge of space. */
  grows: 'yes' | 'no'
  /** Where two rays meet: only facing across an edge, or also landing on one point from opposite sides. */
  meets: 'across an edge' | 'on a point too'
  /** What a body keeps of what it meets (/S.v holding, g² = g_N g + g_N a0); left out, what it meets. */
  keeps: 'what it meets' | 'nothing'
}
export const AS_WRITTEN: Readings = { holds: 'one', carried: (((globalThis as any).process?.env?.C3 ?? '1') === '1' ? 'is pushed by what it sends' : 'is pushed') as Readings['carried'], lights: 'its points', folds: 'standing points', grows: 'yes', meets: 'across an edge', keeps: 'what it meets' }
export const READINGS: { [K in keyof Readings]: Readings[K][] } = {
  holds: ['one', 'many', 'xor'], carried: ['is pushed by what it sends', 'goes along', 'stays', 'goes along and keeps going', 'is pushed'], lights: ['its points', 'all it holds'],
  folds: ['standing points', 'all it holds'], grows: ['yes', 'no'], meets: ['across an edge', 'on a point too'], keeps: ['what it meets', 'nothing'],
}

export type Shape = { over: 'ray' | 'point' | 'source' | 'source way', each: number }
/** Every list of whole numbers a world of this theory keeps, in order. */
export function lists(theory: Theory): Record<string, Shape> {
  const ray: Shape = { over: 'ray', each: 1 }, point: Shape = { over: 'point', each: 1 }, source: Shape = { over: 'source', each: 1 }
  const out: Record<string, Shape> = { active: ray }
  // Only what the rules ask for: what a ray was as the tick began (`was`), and the trades of the keeping turn (`keeps`).
  const says = JSON.stringify(theory.rules)
  if (/"was"/.test(says)) out.was = ray
  for (const f of theory.fields) out[f.name] = ray
  if (/"keeps"/.test(says)) Object.assign(out, { keep_to: ray, keep_coin: ray, keep_bid: ray, keep_dest: ray })
  // the trades a point's ways allow (\`trade\`), four ways each, written once when the world is made (World.ts tradesOf)
  if (/"trade"/.test(says)) out.trade_of = ray
  Object.assign(out, { folds: ray, came: ray, struck: ray, arriving: ray, took: ray, gave: ray, offer: ray })
  // Which body's own ray stands on a way of its points (`own_ray`, the body + 1): what it lit there, or what came through it from its points behind (G/S.v by what it sends)
  if (/"emits"/.test(says)) Object.assign(out, { own_ray: ray, own_was: ray, lit_before: ray, ...((globalThis as any).process?.env?.OWNDBG ? { own_n: ray } : {}) })
  for (const f of theory.fields) { out[`arriving_${f.name}`] = ray; out[`put_${f.name}`] = ray; out[`wrote_${f.name}`] = ray }
  // A source whose sign changes with t (World.ts timed) turns what it was told round on a tick: 1 where it sends the other sign.
  for (const f of theory.carried) out[`flip_${f}`] = { over: 'source way', each: 1 }
  for (const x of ['there', 'source', 'into', 'density', 'met', 'made', 'made_at', 'grew_n', 'dens0', 'folded_at', 'last', 'newest', 'returning', 'lose', 'best', 'pick', 'landing', 'landing2', 'body_next', 'body_next_new']) out[x] = point
  // `next_way`: the way a body steps along this tick, as /S.1 reads it (`spare`); `against`, `swing`: the body a step is onto and the way it
  // was, where it steps round it instead (contact, Kernel.ts move); `turn_p`: what the two hand each other for it; `fold_p`: the folds' push,
  // weighted by how the body goes (FOLD_W), in 1/4096 of a step until it is a whole one.
  Object.assign(out, { momentum: { over: 'source', each: 3 }, hold_p: { over: 'source', each: 3 }, was_p: { over: 'source', each: 3 }, owed_p: { over: 'source', each: 3 }, room_s: { over: 'source', each: 2 }, advance: { over: 'source', each: 3 }, turn_p: { over: 'source', each: 3 }, fold_p: { over: 'source', each: 3 }, moved: source, stand: source, going: source, blocked: source, next_way: source, against: source, swing: source, on: source, body_head: source, body_size: source, gate: { over: 'source way', each: 1 } })
  return out
}
/** What never changes in a run: the space, and what the sources were told. */
// `weighs` is what a body sends a tick, in 1/MASS of a ray, kept beside `mass`, which is the same unless a picture gives a mass by hand. The
// hold reads `mass` (Kernel.ts holding): g_N = |h| / m is what the body falls by, so m is what it steps by (gravity.newton's law for it).
export const FIXED: Record<string, 'ray' | 'way' | 'source' | 'source way'> = { across: 'ray', opposite: 'ray', unit: 'way', offset: 'way', bright: 'source way', mass: 'source', weighs: 'source', moves: 'source' }
export const fixed = (theory: Theory) => ({ ...FIXED, ...Object.fromEntries(theory.carried.map(f => [`choose_${f}`, 'source way' as const])) })

/** What the vacuum makes in opposite pairs, where the rays carry it: a polarity (G^XOR). A charge is open (Electro readings). */
export const PAIRED: { fields: string[] } = { fields: ['polarity'] }
export class Unknown extends Error {}
/** Words some language keeps for itself, so no ray can have something of that name. */
const KEPT = 'int float long short char double void static struct enum union const let var fn def class from import in is not and or if elif else for while loop return break continue switch case default match mut ref self Self super type use where impl trait mod pub move async await yield lambda pass None True False true false new this delete typeof function export with raise try except finally global assert del as do goto register signed unsigned volatile sizeof typedef extern auto bool array atomic ptr vec2 vec3 vec4 f32 i32 u32 target final get set'.split(' ')
const ALLWAYS = ((globalThis as any).process?.env?.CREATE ?? '') === 'all'
const NAMES = new Set([...KEPT, 'trade_of', 'active', 'was', 'arriving', 'came', 'folds', 'struck', 'took', 'gave', 'offer', 'there', 'source', 'into', 'density', 'n', 'r', 's', 'd', 'W', 'P', 'tick', 'seed'])

type Thing =
  | { is: 'edge', a: string, b: string } | { is: 'boundary' | 'ray', r: string, maybe?: boolean, then?: boolean } | { is: 'vertex', n: string, via?: string, maybe?: boolean, then?: boolean }
  | { is: 'rays', n: string, each?: boolean, where?: Node[], map?: Node, env?: Env, then?: boolean } | { is: 'source', s: string, via?: string } | { is: 'world' } | { is: 'none' } | { is: 'turns', r: string } | { is: 'keeps', r: string }
  | { is: 'number', text: string } | { is: 'truth', text: string } | { is: 'along', r: string } | { is: 'momentum', s: string } | { is: 'choice', s: string, field: string }
type Env = Map<string, Thing>

/** The words a rule may use of each thing: for the editor to offer, and for a model to read. */
export const WORDS: Record<string, Record<string, string>> = {
  Edge: { 'initial, terminal': 'the two ends that meet; which is which is drawn', active: 'a ray stands at both ends' },
  Boundary: { ray: 'the ray it ends', vertex: 'the point', across: 'the end facing it', emits: 'a source here lights this way now', active: 'its ray is there', grow: 'one more point of space on the other side: made where there is none' },
  Ray: {
    active: 'it is there', activate: 'light it', deactivate: 'it goes dark', vertex: 'the point it stands on', exit: 'which way it goes', leaving: 'the end it leaves by', facing: 'the ray coming the other way over the same edge',
    behind: 'the ray straight behind it at the same point', steps: 'where one step straight on lands', 'hand(to)': 'it steps onto another ray, arriving', turns: 'straight on, or onto a folded way at the weight of its folds, trading ways',
    keeps: 'straight on, or along a folded way at the weight of its folds still heading as it was, trading lanes with the ray beside it that would have come there',
    steered: 'its own way, or the next one round the field of the polarities beside it, by its charge', settle: 'what was arriving is here', 'emits, neutral': 'lit by a source; nothing on it', was: 'as it stood when the tick began: `x.was.active`',
  },
  Vertex: {
    neutral: 'nothing stands on it, no source and no ray', busy: 'something does', vacuum: 'no source stands on it', alive: 'it is not folded into another', rays: 'every way out of it', source: 'the body here', density: 'how many points it stands for',
    unfold: 'forget its folds and hand back a point it holds, or make room', trade: 'two of its lit ways traded for two dark ones with the same sum, each such trade on an even coin: heading kept, rays refracted', lights_around: 'lights the rays a step on along every line dark here, both ways - all of them, or none where one is lit already; where rays carry a polarity, the two of a line carry opposite ones', 'fold(b)': 'remember which way b was, and offer to take it in', grow: 'one more point of space here', folds: 'how many folds it remembers', was: 'as it stood when the tick began: `x.was.neutral`, `x.was.rays`',
  },
  rays: { 'each.activate, each.deactivate': 'all of them', 'each.polarity = …': 'the same for all', 'filter(r => …)': 'some of them', 'count, some(r => …), every(r => …)': 'how many; whether', 'map(r => …).sum': 'added up', 'for(r => …)': 'one after the other' },
  Source: { 'choose("polarity")(exit)': 'what it was told for that way', momentum: 'what it carries', move: 'it goes a step once it has earned one; onto another body it steps round it instead, the two turning round each other', moves: 'it is not held', spare: 'free to send on this way: it does not step along it this tick' },
  World: { ticks: 'how many ticks it has run', 'draw([1, 1], [a, b])': 'one of these, at these weights' },
}

/** Draws that are not the rule's own: which end of an edge is called which, and which of two folds goes first. */
export const FLIP = 15, COIN = 14
/** What a rule's program touches, and so what has to be made so when its pass is over. */
type Touched = { light?: true, fields?: true, folds?: true, returns?: true, lands?: true }

class Lowering {
  readonly out: string[] = []
  readonly touched: Touched = {}
  private count = 0
  private at: string
  private readonly theory: Theory
  private readonly readings: Readings
  private readonly salt: number
  constructor(theory: Theory, readings: Readings, salt: number, at: string) { this.theory = theory; this.readings = readings; this.salt = salt; this.at = at }

  private fresh() { return `v${this.count++}` }
  private hold(text: string) { if (/^\w+$/.test(text)) return text; const x = this.fresh(); this.out.push(`${x} := ${text}`); return x }
  private field(name: string): Field | undefined { return this.theory.fields.find(f => f.name === name) }
  /** Lines written while `f` runs, taken apart. */
  private apart(f: () => void): string { const from = this.out.length; f(); return this.out.splice(from).join('\n') || '0' }
  private when(test: string, f: () => void) { const body = this.apart(f); if (body !== '0') this.out.push(`if ${test} {\n${body}\n}`) }
  private loop(n: string, f: (d: string, r: string) => void) {
    const d = this.fresh(), was = this.at, r = this.fresh()
    const body = this.apart(() => { this.at = r; f(d, r) }); this.at = was
    this.out.push(`Array.range(W).for(${d} => {\n${r} := ${n} * W + ${d}\n${body}\n})`)
  }
  private no(says: string): never { throw new Unknown(says) }

  // ---- What a thing answers ----
  value(x: Thing): string {
    if (x.is === 'number') return x.text
    if (x.is === 'truth') return `(${x.text} ? 1 : 0)`
    if (x.is === 'none') return '-1'
    return this.no('A number is needed here')
  }
  truth(x: Thing): string {
    if (x.is === 'truth') return `(${x.text})`
    if (x.is === 'number') return `(${x.text} != 0)`
    if (x.is === 'ray' || x.is === 'boundary') return `(${x.r} >= 0)`
    if (x.is === 'vertex') return `(${x.n} >= 0)`
    if (x.is === 'source') return `(${x.s} >= 0)`
    return this.no('Whether it is so can\'t be asked of this')
  }
  private ofRay(name: string, r: string, maybe?: boolean): string { return maybe ? `(${r} >= 0 ? ${name}[max(${r}, 0)] : 0)` : `${name}[${r}]` }
  private point(r: string, maybe?: boolean) { return maybe ? this.hold(`${r} >= 0 ? quotient(${r}, W) : -1`) : this.hold(`quotient(${r}, W)`) }
  private step(r: string) { const q = this.hold(`across[${r}]`); return this.hold(`${q} >= 0 ? opposite[max(${q}, 0)] : -1`) }
  private sourceAt(n: string) {
    const s = this.fresh(); this.out.push(`${s} := source[${n}]`)
    if (this.readings.lights === 'all it holds') this.out.push(`if ${s} < 0 & into[${n}] >= 0 {\n${s} = source[into[${n}]]\n}`)
    return s
  }
  private emits(r: string) {
    const n = this.point(r), s = this.sourceAt(n), e = this.fresh()
    this.out.push(`${e} := 0\nif ${s} >= 0 {\nif on[${s}] > 0 & gate[${s} * W + ${r} - ${n} * W] > 0 & rnd(${this.next()}, ${r}) < bright[${s} * W + ${r} - ${n} * W] {\n${e} = 1\n}\n}`)
    return { is: 'truth', text: `${e} == 1` } as Thing
  }
  private draws = 0
  private next() { if (this.draws > 13) this.no('A rule draws at most fourteen times'); return this.salt * 16 + this.draws++ }
  private lit(n: string, then?: boolean) { const c = this.fresh(); this.out.push(`${c} := 0`); this.loop(n, (_, r) => this.out.push(`${c} = ${c} + ${then ? 'was' : 'active'}[${r}]`)); return c }
  /** Whether a ray was handed onto another: it is there once every ray of the pass has been handed on. */
  handed = false
  /** Whether a rule reads what stood when the tick began: then that is kept at the start of each tick. */
  reads_was = false

  member(x: Thing, name: string): Thing {
    if (x.is === 'edge') {
      if (name === 'initial') return { is: 'boundary', r: x.a }
      if (name === 'terminal') return { is: 'boundary', r: x.b }
      if (name === 'active') return { is: 'truth', text: `active[${x.a}] > 0 & active[${x.b}] > 0` }
    }
    if (x.is === 'boundary' || x.is === 'ray') {
      const { r, maybe } = x
      if (name === 'ray') return { is: 'ray', r, maybe }
      if (name === 'vertex') return { is: 'vertex', n: this.point(r, maybe), via: r, maybe, then: x.then }
      if (name === 'was') { this.reads_was = true; return { ...x, then: true } }
      if (name === 'active') return { is: 'truth', text: `${this.ofRay(x.then ? 'was' : 'active', r, maybe)} > 0` }
      if (x.then && name !== 'vertex') return this.no(`Of how it stood when the tick began only whether it was there, \`active\`, and its \`vertex\` can be read`)
      if (name === 'emits') return this.emits(r)
      if (name === 'neutral') { const e = this.emits(r); return { is: 'truth', text: `active[${r}] == 0 & !${this.truth(e)}` } }
      if (name === 'exit') return { is: 'number', text: `(${r} - quotient(${r}, W) * W)` }
      if (name === 'leaving' || name === 'terminal' || name === 'initial') return { is: 'boundary', r, maybe }
      if (name === 'facing' || name === 'across') return { is: x.is === 'boundary' ? 'boundary' : 'ray', r: this.hold(maybe ? `${r} >= 0 ? across[max(${r}, 0)] : -1` : `across[${r}]`), maybe: true }
      if (name === 'behind') return { is: 'ray', r: this.hold(maybe ? `${r} >= 0 ? opposite[max(${r}, 0)] : -1` : `opposite[${r}]`), maybe }
      if (name === 'steps') { if (maybe) return this.no('Only one step at a time'); return { is: 'ray', r: this.step(r), maybe: true } }
      if (name === 'turns') return { is: 'turns', r }
      if (name === 'keeps') return { is: 'keeps', r }
      if (name === 'steered') return { is: 'ray', r: this.steered(r) }
      if (name === 'along') return { is: 'along', r }
      if (this.field(name)) return { is: 'number', text: this.ofRay(name, r, maybe) }
      if (['activate', 'deactivate', 'settle', 'grow'].includes(name)) { this.act(x, name, []); return { is: 'none' } }
    }
    if (x.is === 'vertex') {
      const { n } = x
      if (name === 'was') { this.reads_was = true; return { ...x, then: true } }
      if (name === 'rays') return { is: 'rays', n, then: x.then }
      if (name === 'source') return { is: 'source', s: this.sourceAt(n), via: x.via }
      if (name === 'vacuum') return { is: 'truth', text: `source[${n}] < 0` }
      if (name === 'alive') return { is: 'truth', text: `into[${n}] < 0` }
      if (name === 'density') return { is: 'number', text: `density[${n}]` }
      if (name === 'busy') return { is: 'truth', text: `source[${n}] >= 0 | ${this.lit(n, x.then)} > 0` }
      if (name === 'neutral') return { is: 'truth', text: `source[${n}] < 0 & ${this.lit(n, x.then)} == 0` }
      if (x.then && !['source', 'vacuum'].includes(name)) return this.no(`Of how a point stood when the tick began only \`neutral\`, \`busy\` and its \`rays\` can be read`)
      if (name === 'folds') { const c = this.fresh(); this.out.push(`${c} := 0`); this.loop(n, (_, r) => this.out.push(`${c} = ${c} + folds[${r}]`)); return { is: 'number', text: c } }
      if (['unfold', 'grow', 'trade', 'lights_around'].includes(name)) { this.act(x, name, []); return name === 'lights_around' ? { is: 'truth', text: '0 == 0' } : { is: 'none' } }
    }
    if (x.is === 'rays') {
      if (name === 'each') return { ...x, each: true }
      if (name === 'count' || name === 'length') { const c = this.fresh(); this.out.push(`${c} := 0`); this.over(x, () => this.out.push(`${c} = ${c} + 1`)); return { is: 'number', text: c } }
      if (name === 'sum' && x.map) { const c = this.fresh(); this.out.push(`${c} := 0`); this.over(x, env => this.out.push(`${c} = ${c} + ${this.value(this.apply(x.map!, env))}`)); return { is: 'number', text: c } }
      if (x.each && ['activate', 'deactivate', 'settle'].includes(name)) { this.over(x, (_, r) => this.act({ is: 'ray', r }, name, [])); return { is: 'none' } }
    }
    if (x.is === 'source') {
      if (name === 'momentum') return { is: 'momentum', s: x.s }
      if (name === 'moves') return { is: 'truth', text: `moves[${x.s}] > 0` }
      if (name === 'move') { this.moving = x.s; return { is: 'none' } }
      // Whether it is free to send on this way: not if it steps along it this tick, for what it sent there would land on its own step
      // (the user, 2026-12-25: "It can only not send in the direction(s) of movement, since it would send it to the step on itself").
      // Every way with the same step as the one it goes is one of those (on EVEN24 the axes twice). Which way it goes this tick is
      // worked out from what it carries before /S.1 runs (`next_way`, the rule's `_aim`), as /S.v then works it out to step.
      if (name === 'spare') {
        if (!x.via) return this.no('`spare` is said of one way: `x.vertex.source.spare` for a boundary `x`')
        this.aims = true
        const sp = this.fresh(), nw = this.fresh(), d = this.hold(`${x.via} - quotient(${x.via}, W) * W`)
        this.out.push(`${sp} := 1`, `if ${x.s} >= 0 {\n${nw} := next_way[max(${x.s}, 0)]\nif ${nw} > 0 {\nif offset[UNIT(${x.via}, ${d}) * 3] == offset[(${nw} - 1) * 3] & offset[UNIT(${x.via}, ${d}) * 3 + 1] == offset[(${nw} - 1) * 3 + 1] & offset[UNIT(${x.via}, ${d}) * 3 + 2] == offset[(${nw} - 1) * 3 + 2] {\n${sp} = 0\n}\n}\n}`)
        return { is: 'truth', text: `${sp} == 1` }
      }
    }
    if (x.is === 'world' && name === 'ticks') return { is: 'number', text: 'tick' }
    return this.no(`"${name}" is not something ${x.is === 'edge' ? 'an edge' : `a ${x.is}`} has here`)
  }
  moving?: string
  /** Whether a rule asks which way a body steps this tick (`spare`): then that is worked out before it (`_aim`). */
  aims = false
  private last?: { r: string, item: Thing }
  private over(x: Extract<Thing, { is: 'rays' }>, f: (item: Thing, r: string) => void) {
    this.loop(x.n, (_, r) => {
      const item: Thing = { is: 'ray', r, then: x.then }; this.last = { r, item }
      const tests = (x.where ?? []).map(w => this.truth(this.apply(w, item)))
      if (tests.length) this.when(tests.join(' & '), () => f(item, r)); else f(item, r)
    })
  }
  private env: Env = new Map()
  private apply(lambda: Node, ...args: Thing[]): Thing {
    if (lambda.construct !== 'lambda') return this.no('`r => …` is needed here')
    const was = this.env; this.env = new Map(was); lambda.parameters.forEach((p, i) => this.env.set(p, args[i] ?? { is: 'none' }))
    try { return lambda.body.construct === 'block' || ['assign', 'if', 'define'].includes(lambda.body.construct) ? (this.run(lambda.body), { is: 'none' }) : this.expression(lambda.body) } finally { this.env = was }
  }

  // ---- What is done ----
  act(x: Thing, name: string, args: Node[]) {
    if (x.is === 'ray' || x.is === 'boundary') {
      const { r, maybe } = x, go = (f: () => void) => maybe ? this.when(`${r} >= 0`, f) : f()
      if (name === 'activate') { this.touched.light = true; return go(() => this.out.push(`gave[${r}] = gave[${r}] + 1`)) }
      if (name === 'deactivate') { this.touched.light = true; return go(() => this.out.push(`took[${r}] = took[${r}] + 1`)) }
      if (name === 'grow') return go(() => {
        const q = this.hold(`across[${r}]`)
        this.when(`${q} >= 0`, () => this.room(this.point(q)))
      })
      if (name === 'settle') {
        this.out.push(`active[${r}] = ${this.readings.holds === 'many' && !this.theory.carried.length ? `arriving[${r}]` : this.readings.holds === 'xor' ? `arriving[${r}] % 2` : `min(arriving[${r}], 1)`}`)
        for (const f of this.theory.fields) {
          const least = Math.min(...f.values), most = Math.max(...f.values)
          if (!this.theory.carried.includes(f.name)) { this.out.push(`${f.name}[${r}] = 0`); continue }
          this.out.push(`${f.name}[${r}] = active[${r}] > 0 ? max(${least}, min(${most}, arriving_${f.name}[${r}])) : 0`, `arriving_${f.name}[${r}] = 0`)
          // Two of opposite sign onto one way are neither: they are gone.
          if (!f.values.includes(0)) this.out.push(`if ${f.name}[${r}] == 0 {\nactive[${r}] = 0\n}`)
        }
        this.out.push(`arriving[${r}] = 0`); return
      }
      if (name === 'hand') {
        const to = this.expression(args[0] ?? this.no('Handed onto what?'))
        if (to.is === 'turns') { this.turning = true; return }
        if (to.is === 'keeps') { this.keeping = true; return }
        if (to.is !== 'ray' && to.is !== 'boundary') return this.no('A ray is handed onto a ray')
        this.handed = true
        return this.land(r, to.r)
      }
    }
    if (x.is === 'vertex') {
      if (name === 'trade') { this.trading = true; return }
      if (name === 'lights_around') { this.touched.light = true; this.out.push(`ar_${x.n} := 0`); this.around = x.n; return }
      if (name === 'unfold') {
        this.touched.returns = this.makes = true
        this.loop(x.n, (_, r) => this.out.push(`folds[${r}] = 0`))
        const back = this.hold(`into[${x.n}] < 0 ? last[${x.n}] - 1 : ${x.n}`)
        const body = this.apart(() => {
          if (this.readings.grows === 'yes') {
            const way = this.fresh(); this.out.push(`${way} := -1`)
            this.loop(x.n, (_, r) => { const q = this.hold(`across[${r}]`); this.when(`${way} < 0 & ${q} >= 0`, () => { const m = this.point(q); this.when(`there[${m}] != 1`, () => this.out.push(`${way} = ${m}`)) }) })
            this.out.push(`if ${way} >= 0 {\nthere[${way}] = 2\n} else {\ndensity[${x.n}] = density[${x.n}] + ${ALLWAYS ? `dens0[${x.n}]` : '1'}\n}`)
          } else this.out.push(`density[${x.n}] = density[${x.n}] + ${ALLWAYS ? `dens0[${x.n}]` : '1'}`)
        })
        this.out.push(`if ${back} >= 0 {\nreturning[${back}] = 1\n} else {\n${body}\n}`, `made[${x.n}] = made[${x.n}] + 1`, `made_at[${x.n}] = tick + 1`)
        return
      }
      if (name === 'grow') return void this.out.push(this.grown(x.n))
      if (name === 'fold') {
        const b = this.expression(args[0] ?? this.no('Fold what?'))
        if (b.is !== 'vertex' || !b.via || !x.via) return this.no('Only the two points of an edge fold')
        this.touched.folds = true
        const a = x.via
        this.out.push(`folds[${a}] = folds[${a}] + 1`, `struck[${a}] = tick + 1`, `met[${x.n}] = met[${x.n}] + 1`, `met[${b.n}] = met[${b.n}] + 1`)
        const coin = `1 + rnd(${this.salt * 16 + COIN}, ${this.at})`
        if (this.readings.folds === 'standing points') this.when(`into[${x.n}] < 0 & into[${b.n}] < 0`, () => this.out.push(`offer[${a}] = ${coin}`))
        else this.out.push(`offer[${a}] = ${coin}`)
        return
      }
    }
    if (x.is === 'source' && name === 'move') { this.moving = x.s; return }
    this.no(`"${name}" can't be done to a ${x.is}`)
  }
  turning = false
  trading = false
  around = ''
  keeping = false
  /** Whether it can make a point of space stand. */
  makes = false
  /** A point of space on the other side of a way: made where there is none yet (2: it stands when the pass is over, so nothing in the pass sees it), one more where there is. */
  private room(m: string) { this.makes = true; this.out.push(`if there[${m}] != 1 {\nthere[${m}] = 2\n} else {\n${this.grown(m)}\n}`) }
  /** One more point of space at m: held by whatever holds m as well, all the way up (`density` counts all a point holds). */
  private grown(m: string) { const k = this.fresh(), g = this.fresh(); return `grew_n[${m}] = grew_n[${m}] + 1\n${g} := ${ALLWAYS ? `dens0[${m}]` : '1'}\n${k} := ${m}\nArray.range(64).for(i => {\nif ${k} >= 0 {\ndensity[${k}] = density[${k}] + ${g}\n${k} = into[${k}]\n}\n})` }
  land(r: string, to: string) {
    this.makes = true; this.touched.lands = true
    this.when(`${to} >= 0`, () => {
      this.out.push(`arriving[${to}] = arriving[${to}] + active[${r}]`, `came[${to}] = max(came[${to}], ${r} + 1)`)
      for (const f of this.theory.carried) this.out.push(`arriving_${f}[${to}] = arriving_${f}[${to}] + ${f}[${r}]`)
      const m = this.point(to); this.out.push(`if there[${m}] != 1 {\nthere[${m}] = 2\n}`)
    })
  }
  /** One step round the field beside it: `q v × B`, on what ways there are. In a plane the field is the net polarity, out of it. */
  private steered(r: string) {
    if (!this.field('polarity') || !this.field('charge')) return this.no('`steered` needs rays with a `polarity` and a `charge`')
    const to = this.fresh(), n = this.point(r), d = this.hold(`${r} - ${n} * W`), [bx, by, bz, size, best, side] = Array.from({ length: 6 }, () => this.fresh())
    const other = this.fresh(), e = this.fresh(), ties = this.fresh(), turn = this.next(), tie = this.next()
    this.out.push(`${to} := ${r}`, `if charge[${r}] != 0 {
${bx} := 0\n${by} := 0\n${bz} := 0
Array.range(W).for(${e} => {
${other} := ${n} * W + ${e}
if ${e} != ${d} & active[${other}] > 0 {
if FLAT == 1 {
${bz} = ${bz} + polarity[${other}] * 256
} else {
${bx} = ${bx} + polarity[${other}] * unit[UNIT(${other}, ${e}) * 3]
${by} = ${by} + polarity[${other}] * unit[UNIT(${other}, ${e}) * 3 + 1]
${bz} = ${bz} + polarity[${other}] * unit[UNIT(${other}, ${e}) * 3 + 2]
}
}
})
${size} := root(${bx} * ${bx} + ${by} * ${by} + ${bz} * ${bz})
if rnd(${turn}, ${r}) % 256 < ${size} {
ux := unit[UNIT(${r}, ${d}) * 3]\nuy := unit[UNIT(${r}, ${d}) * 3 + 1]\nuz := unit[UNIT(${r}, ${d}) * 3 + 2]
cx := charge[${r}] * (uy * ${bz} - uz * ${by})\ncy := charge[${r}] * (uz * ${bx} - ux * ${bz})\ncz := charge[${r}] * (ux * ${by} - uy * ${bx})
${best} := -100000\n${side} := 0\n${ties} := 0
Array.range(W).for(e2 => {
ex := unit[UNIT(${n} * W + e2, e2) * 3]\ney := unit[UNIT(${n} * W + e2, e2) * 3 + 1]\nez := unit[UNIT(${n} * W + e2, e2) * 3 + 2]
over := ex * cx + ey * cy + ez * cz\nalong := ex * ux + ey * uy + ez * uz
if e2 != ${d} & over > 0 & across[${n} * W + e2] >= 0 {
if along > ${best} | (along == ${best} & over > ${side}) {
${best} = along\n${side} = over\n${to} = ${n} * W + e2\n${ties} = 1
} else {
if along == ${best} & over == ${side} {
${ties} = ${ties} + 1
if rnd(${tie}, ${r} * W + e2) % ${ties} == 0 {
${to} = ${n} * W + e2
}
}
}
}
})
}
}`)
    return to
  }

  // ---- Running over the program ----
  expression(x: Node): Thing {
    switch (x.construct) {
      case 'number': return Number.isInteger(x.value) && Math.abs(x.value) < 2 ** 31 ? { is: 'number', text: `${x.value}` } : this.no('A rule counts: only whole numbers')
      case 'name': {
        if (x.name === 'None') return { is: 'none' }
        if (x.name === 'true' || x.name === 'false') return { is: 'truth', text: x.name === 'true' ? '1 == 1' : '1 == 0' }
        const held = this.env.get(x.name); if (held) return held
        // Inside `Edge{…}` a bare name is the thing's own.
        const self = this.env.get(''); if (self) return this.member(self, x.name)
        return this.no(`Nothing is called "${x.name}"`)
      }
      case 'member': return this.member(this.expression(x.of), x.name)
      case 'method': {
        const on = this.expression(x.receiver)
        if (on.is === 'rays') {
          const [a] = x.arguments
          if (x.method === 'filter') return { ...on, where: [...on.where ?? [], a] }
          if (x.method === 'map') return { ...on, map: a }
          if (x.method === 'for') { this.over(on, item => { this.apply(a, item) }); return { is: 'none' } }
          if (x.method === 'some' || x.method === 'every') {
            const c = this.fresh(), some = x.method === 'some'; this.out.push(`${c} := ${some ? 0 : 1}`)
            this.over(on, item => { const t = this.truth(this.apply(a, item)); this.out.push(`if ${some ? t : `!${t}`} {\n${c} = ${some ? 1 : 0}\n}`) })
            return { is: 'truth', text: `${c} == 1` }
          }
          return this.no(`"${x.method}" is not something rays do together`)
        }
        if (on.is === 'source' && x.method === 'choose') {
          const f = x.arguments[0]?.construct === 'string' ? x.arguments[0].value : ''
          return this.theory.carried.includes(f) ? { is: 'choice', s: on.s, field: f } : this.no(`A source has no choice "${f}": this theory's rays carry ${this.theory.carried.join(', ') || 'nothing'}`)
        }
        this.act(on, x.method, x.arguments); return { is: 'none' }
      }
      case 'call': {
        if (x.of.construct === 'name' && x.of.name === 'draw') return this.drawn(x.arguments)
        const of = this.expression(x.of)
        if (of.is === 'choice') { const at = `max(${of.s}, 0) * W + ${this.value(this.expression(x.arguments[0]))}`; return { is: 'number', text: `(${of.s} >= 0 ? choose_${of.field}[${at}] * (1 - 2 * flip_${of.field}[${at}]) : 0)` } }
        return this.no('This can\'t be called')
      }
      case 'unary': return x.operator === '!' ? { is: 'truth', text: `!${this.truth(this.expression(x.operand))}` } : x.operator === '-' ? { is: 'number', text: `(0 - ${this.value(this.expression(x.operand))})` } : this.no('A rule counts: it takes no roots')
      case 'binary': {
        const a = this.expression(x.left), b = this.expression(x.right), o = x.operator
        if (o === '&' || o === '|') return { is: 'truth', text: `${this.truth(a)} ${o} ${this.truth(b)}` }
        if (o === '==' || o === '!=') {
          if (b.is === 'none' || a.is === 'none') { const t = this.truth(b.is === 'none' ? a : b); return { is: 'truth', text: o === '!=' ? t : `!${t}` } }
          if ('r' in a && 'r' in b) return { is: 'truth', text: `${a.r} ${o} ${b.r}` }
          if (a.is === 'vertex' && b.is === 'vertex') return { is: 'truth', text: `${a.n} ${o} ${b.n}` }
          if (a.is === 'source' && b.is === 'source') return { is: 'truth', text: `${a.s} ${o} ${b.s}` }
          return { is: 'truth', text: `${this.value(a)} ${o} ${this.value(b)}` }
        }
        if (['<', '>', '<=', '>='].includes(o)) return { is: 'truth', text: `${this.value(a)} ${o} ${this.value(b)}` }
        if (['+', '-', '*'].includes(o)) return { is: 'number', text: `(${this.value(a)} ${o} ${this.value(b)})` }
        if (o === '%') return { is: 'number', text: `(((${this.value(a)} % ${this.value(b)}) + ${this.value(b)}) % ${this.value(b)})` }
        if (o === '/') return this.no('A rule counts: it can\'t divide')
        return this.no(`"${o}" is not for rules`)
      }
      case 'either': {
        const test = this.hold(`${this.truth(this.expression(x.test))} ? 1 : 0`)
        const yes = this.expression(x.yes), no = this.expression(x.no)
        if ((yes.is === 'ray' || yes.is === 'boundary') && (no.is === 'ray' || no.is === 'boundary')) return { is: yes.is, r: this.hold(`${test} == 1 ? ${yes.r} : ${no.r}`), maybe: yes.maybe || no.maybe }
        return { is: 'number', text: `(${test} == 1 ? ${this.value(yes)} : ${this.value(no)})` }
      }
      default: return this.no(`\`${line(x).slice(0, 40)}\` is not for rules`)
    }
  }
  private drawn(args: Node[]): Thing {
    const [w, o] = args
    if (w?.construct !== 'list' || o?.construct !== 'list' || w.items.length !== o.items.length || !w.items.length) return this.no('`draw([1, 1], [a, b])`: as many weights as outcomes')
    const weights = w.items.map(x => this.hold(this.value(this.expression(x)))), outcomes = o.items.map(x => this.hold(this.value(this.expression(x))))
    const total = this.hold(weights.join(' + ')), pick = this.hold(`rnd(${this.next()}, ${this.at}) % max(1, ${total})`), out = this.fresh()
    this.out.push(`${out} := ${outcomes.at(-1)}`)
    let under = weights.slice(0, -1).join(' + ')
    for (let i = weights.length - 2; i >= 0; i--) { this.out.push(`if ${pick} < ${under} {\n${out} = ${outcomes[i]}\n}`); under = weights.slice(0, i).join(' + ') }
    return { is: 'number', text: out }
  }
  run(x: Node) {
    switch (x.construct) {
      case 'block': { const was = this.env; this.env = new Map(was); x.statements.forEach(s => this.run(s)); this.env = was; return }
      case 'define': {
        const v = this.expression(x.value)
        if (v.is === 'number' || v.is === 'truth') { const h = this.fresh(); this.out.push(`${h} := ${this.value(v)}`); this.env.set(x.name, { is: 'number', text: h }) } else this.env.set(x.name, v)
        return
      }
      case 'if': {
        const test = this.truth(this.expression(x.test)), yes = this.apart(() => this.run(x.yes)), no = x.no ? this.apart(() => this.run(x.no!)) : '0'
        this.out.push(`if ${test} {\n${yes}\n}${no === '0' ? '' : ` else {\n${no}\n}`}`); return
      }
      case 'assign': {
        const t = x.target
        if (t.construct === 'name') { const held = this.env.get(t.name); if (held?.is !== 'number' || !/^v\d+$/.test(held.text)) return this.no(`"${t.name}" is not a number of this rule's own`); this.out.push(`${held.text} = ${this.value(this.expression(x.value))}`); return }
        if (t.construct !== 'member') return this.no(`\`${line(t)}\` can't be given a value`)
        const on = this.expression(t.of)
        if (on.is === 'source' && t.name === 'momentum') {
          const v = x.value
          if (v.construct !== 'binary' || !'+-'.includes(v.operator) || line(v.left) !== line(t)) return this.no('Momentum is added to: `s.momentum = s.momentum - x.ray.along`')
          const by = this.expression(v.right); if (by.is !== 'along') return this.no('Momentum is what a ray\'s way is along')
          const d = this.hold(`${by.r} - quotient(${by.r}, W) * W`)
          // What a body is pushed back by for what it sends is not a push it met: the hold (`holding`, "the push it met", as the
          // field's store has only the folds' push) leaves it out, so what it was is moved along with it.
          this.when(`${on.s} >= 0`, () => { for (const i of [0, 1, 2]) this.out.push(`momentum[${on.s} * 3 + ${i}] = momentum[${on.s} * 3 + ${i}] ${v.operator} offset[UNIT(${by.r}, ${d}) * 3 + ${i}]`, `was_p[${on.s} * 3 + ${i}] = was_p[${on.s} * 3 + ${i}] ${v.operator} offset[UNIT(${by.r}, ${d}) * 3 + ${i}]`) })
          return
        }
        const f = this.field(t.name); if (!f) return this.no(`"${t.name}" can't be given a value: this theory's rays have ${this.theory.fields.map(x => x.name).join(', ') || 'nothing more'}`)
        this.touched.fields = true
        const put = (r: string, maybe?: boolean) => { const v = this.hold(this.value(this.expression(x.value))), go = () => this.out.push(`put_${f.name}[${r}] = put_${f.name}[${r}] + ${v}`, `wrote_${f.name}[${r}] = wrote_${f.name}[${r}] + 1`); if (maybe) this.when(`${r} >= 0`, go); else go() }
        if (on.is === 'rays') { const v = this.hold(this.value(this.expression(x.value))); this.over(on, (_, r) => this.out.push(`put_${f.name}[${r}] = put_${f.name}[${r}] + ${v}`, `wrote_${f.name}[${r}] = wrote_${f.name}[${r}] + 1`)); return }
        if (on.is === 'ray' || on.is === 'boundary') return put(on.r, on.maybe)
        return this.no(`"${t.name}" is of rays`)
      }
      case 'return': case 'while': return this.no(`\`${x.construct}\` is not for rules here`)
      default: this.expression(x)
    }
  }
  begin(rule: Rule, self: Thing) { this.env.set(rule.parameter, self) }
  where(rule: Rule, self: Thing) { if (!rule.where) return '1 == 1'; const was = this.env; this.env = new Map([['', self]]); const t = this.truth(this.expression(rule.where)); this.env = was; return t }
}

const kernel = (name: string, over: Kernel['over'], text: string, extra: boolean, flat: boolean): Kernel => {
  // `UNIT(ray, way)`: which way is meant by the numbers a direction is kept under, per ray only where points have ways of their own.
  let out = '', i = 0
  for (let j; (j = text.indexOf('UNIT(', i)) >= 0;) { const e = text.indexOf(')', j), [r, d] = text.slice(j + 5, e).split(','); out += text.slice(i, j) + `(${(extra ? r : d).trim()})`; i = e + 1 }
  return { name, over, body: read.program((out + text.slice(i)).replaceAll('FLAT', flat ? '1' : '0')) }
}

export type Lowered = { passes: Pass[], begin: Kernel[] }
/** `extra`: points have ways of their own beside the lattice's. `flat`: space has two dimensions or fewer. `dims`: how many it has (the hold's share of room for a length, Kernel.ts holding). */
export function lower(theory: Theory, readings: Readings, { extra = false, flat = false, dims = 3, when = [] as string[], begins = [] as string[], trades = [] as number[][] } = {}): Lowered {
  for (const f of theory.fields) if (!/^[a-z]\w*$/.test(f.name) || NAMES.has(f.name) || /^(v\d|arriving_|put_|wrote_|choose_)/.test(f.name)) throw new Unknown(`A ray's "${f.name}" is taken already`)
  for (const c of theory.carried) if (!theory.fields.some(f => f.name === c)) throw new Unknown(`"${c}" is carried, but \`Boundary += { }\` does not say what it is`)
  const K = (name: string, over: Kernel['over'], text: string) => kernel(name, over, text, extra, flat)
  const was = { read: false }
  const passes = theory.rules.map((rule, i): Pass => {
    try { return { rule, kernels: rulePass(theory, readings, rule, i, K, was, trades, dims) } } catch (e) { throw e instanceof Unknown ? new Unknown(`${rule.id} ${rule.name}: ${e.message}`) : e }
  })
  // `begins`: what a source does at the start of each tick besides, as a kernel's text (a scripted source's plan: World.ts).
  const begin = [...(was.read ? [K('remembered', 'rays', 'was[r] = active[r]')] : []), K('begin', 'sources', ['on[s] = 1', ...when.map((w, s) => w ? `if s == ${s} {\non[s] = ${w} ? 1 : 0\n}` : ''), ...begins.map((b, s) => b ? `if s == ${s} {\n${b}\n}` : '')].filter(Boolean).join('\n'))]
  return { passes, begin }
}

function rulePass(theory: Theory, readings: Readings, rule: Rule, i: number, K: (name: string, over: Kernel['over'], text: string) => Kernel, was = { read: false }, trades: number[][] = [], dims = 3): Kernel[] {
  const out: Kernel[] = [], name = `rule${i}`
  const at = { Edge: 'r', Ray: 'r', Boundary: 'r', Vertex: 'n', Source: 's', World: 's' }[rule.over]
  if (!at || rule.over === 'World') throw new Unknown(`A rule is about each Edge, Ray, Boundary, Vertex or Source, not ${rule.over}`)
  const l = new Lowering(theory, readings, i + 1, rule.over === 'Edge' ? 'r' : at)
  const self: Thing = rule.over === 'Edge' ? { is: 'edge', a: 'a', b: 'b' } : rule.over === 'Vertex' ? { is: 'vertex', n: 'n' } : rule.over === 'Source' ? { is: 'source', s: 's' } : { is: rule.over === 'Ray' ? 'ray' : 'boundary', r: 'r' }
  l.begin(rule, self)
  const where = l.where(rule, self), before = l.out.splice(0).join('\n')
  l.run(rule.body)
  if (l.reads_was) was.read = true
  const body = `${before}\nif ${where} {\n${l.out.join('\n') || '0'}\n}`
  // a rule that asks which way a body steps this tick (`spare`) has that worked out first, over the sources
  if (l.aims) out.push(K(`${name}_aim`, 'sources', aiming()))
  const marks = readings.carried === 'is pushed by what it sends' && JSON.stringify(rule).includes('"emits"')
  if (marks) out.push(K(`${name}_own0`, 'rays', 'own_was[r] = own_ray[r]\nlit_before[r] = active[r]'))

  if (l.trading) {
    // Every trade the ways allow, in one order, each on its own coin: two lit for two dark with the same sum, or back. What a ray
    // carries goes with it (a polarity, a charge): the first lit to the first dark, the second to the second.
    const carry = (a: string, b: string, e: string, f: string) => theory.fields.map(x => `${x.name}[${e}] = ${x.name}[${a}]\n${x.name}[${f}] = ${x.name}[${b}]\n${x.name}[${a}] = 0\n${x.name}[${b}] = 0\n`).join('')
    const A = (d: number) => `active[n * W + ${d}]`
    // In an order drawn anew at every point every tick - a start, a stride prime to their number, and a direction - so no
    // order is the rule's: one fixed order is not its own mirror image, and a body would push itself.
    const NT = Math.max(1, trades.length), gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a, strides = Array.from({ length: NT }, (_, k) => k + 1).filter(k => gcd(k, NT) === 1).filter((_, i, all) => i % Math.max(1, Math.floor(all.length / 8)) === 0).slice(0, 8)
    out.push(K(name, 'points', `if there[n] == 1 {\noff := rnd(${(i + 1) * 16 + 12}, n) % ${NT}\npick := rnd(${(i + 1) * 16 + 13}, n) % ${strides.length * 2}\nst := ${strides[0]}\n${strides.map((v, j) => `if pick % ${strides.length} == ${j} {\nst = ${v}\n}`).join('\n')}\nArray.range(${trades.length}).for(j => {\nk := (j * st + off) % ${NT}\nif pick >= ${strides.length} {\nk = ${NT} - 1 - k\n}\nif rnd(${(i + 1) * 16 + 11}, n * ${NT} + k) % 2 == 0 {\na := n * W + trade_of[k * 4]\nb := n * W + trade_of[k * 4 + 1]\ne := n * W + trade_of[k * 4 + 2]\nf := n * W + trade_of[k * 4 + 3]\nif active[a] > 0 & active[b] > 0 & active[e] == 0 & active[f] == 0 {\nactive[a] = 0\nactive[b] = 0\nactive[e] = 1\nactive[f] = 1\n${carry('a', 'b', 'e', 'f')}} else {\nif active[a] == 0 & active[b] == 0 & active[e] > 0 & active[f] > 0 {\nactive[a] = 1\nactive[b] = 1\nactive[e] = 0\nactive[f] = 0\n${carry('e', 'f', 'a', 'b')}}\n}\n}\n})\n}`))
  }
  else if (l.around) {
    // Where the rays carry a polarity, the two rays a line lights carry opposite ones - which is which on an even coin, a coin to
    // a line - and nothing else: the pair is made from nothing, so it adds up to nothing.
    const paired = PAIRED.fields.filter(f => theory.fields.some(x => x.name === f)), polar = paired.length > 0, salt = (f: string, k: number) => (i + 1) * 16 + (f === 'polarity' ? 14 : 12) + k
    const pair = paired.map(f => `\nput_${f}[opposite[q]] = put_${f}[opposite[q]] + (rnd(${salt(f, 0)}, min(r, b)) % 2 == 0 ? 1 : -1) * (r < b ? 1 : -1)`).join('')
    // A point lights the rays a step on along every line dark at it, both ways, as the pass began - all of them, or none where one is
    // lit already. Read off the tick as it stood, so it is the same in any order; what two points light at once is lit once.
    out.push(K(name, 'points', `${before}\nif there[n] == 1 & ${where} {\nok := 1\nany := 0\nArray.range(W).for(d => {\nr := n * W + d\nb := opposite[r]\nif active[r] == 0 & active[b] == 0 {\nany = 1\nq := across[r]\nif q >= 0 & there[quotient(q, W)] == 1 {\nif active[opposite[q]] > 0 {\nok = 0\n}\n}\n}\n})\nif ok == 1 & any == 1 {\nArray.range(W).for(d => {\nr := n * W + d\nb := opposite[r]\nif active[r] == 0 & active[b] == 0 {\nq := across[r]\nif q >= 0 & there[quotient(q, W)] == 1 {\ngave[opposite[q]] = gave[opposite[q]] + 1${pair}\n}\n}\n})\n${l.out.filter(x => !x.startsWith('ar_')).join('\n')}\n}\n}`))
    out.push(K(`${name}_done`, 'rays', `if gave[r] > 0 {\nactive[r] = 1\ngave[r] = 0\n${polar ? `${theory.fields.filter(f => !paired.includes(f.name)).map(f => `${f.name}[r] = 0\n`).join('')}${paired.map(f => `${f}[r] = put_${f}[r] > 0 ? 1 : (put_${f}[r] < 0 ? -1 : (rnd(${salt(f, 1)}, r) % 2 == 0 ? 1 : -1))\nput_${f}[r] = 0\n`).join('')}` : ''}}`))
    if (l.touched.returns) out.push(K(`${name}_lose`, 'points', `if returning[n] == 1 {\nk := into[n]\non := k >= 0 ? 1 : 0\nArray.range(64).for(i => {\nif on == 1 {\nlose[k] = lose[k] + density[n]\nif returning[k] == 1 | into[k] < 0 {\non = 0\n} else {\nk = into[k]\n}\n}\n})\n}`),
      K(`${name}_return`, 'points', `density[n] = density[n] - lose[n]\nlose[n] = 0\nif returning[n] == 1 {\ninto[n] = -1\nreturning[n] = 0\n}`),
      K(`${name}_held`, 'points', 'last[n] = 0\nnewest[n] = 0'), K(`${name}_newest`, 'points', 'k := into[n]\nif k >= 0 {\nnewest[k] = max(newest[k], folded_at[n] + 1)\n}'), K(`${name}_last`, 'points', 'k := into[n]\nif k >= 0 {\nif newest[k] == folded_at[n] + 1 {\nlast[k] = max(last[k], n + 1)\n}\n}'))
    if (l.makes) out.push(K(`${name}_there`, 'points', 'if there[n] == 2 {\nthere[n] = 1\n}'))
    return out
  }
  else if (l.turning) out.push(K(name, 'points', turn(theory, l)))
  else if (l.keeping) out.push(...keep(l, name, K))
  else if (l.moving) out.push(...move(theory, name, where, K, readings, dims))
  else if (rule.over === 'Edge') out.push(K(name, 'rays', `o := across[r]\nif o > r {\nif there[quotient(r, W)] == 1 & there[quotient(o, W)] == 1 {\nflip := rnd(${(i + 1) * 16 + FLIP}, r) % 2\na := flip == 0 ? r : o\nb := flip == 0 ? o : r\n${body}\n}\n}`))
  else if (rule.over === 'Source') out.push(K(name, 'sources', body))
  else out.push(K(name, rule.over === 'Vertex' ? 'points' : 'rays', `if there[${rule.over === 'Vertex' ? 'n' : 'quotient(r, W)'}] == 1 {\n${body}\n}`))

  // Two rays that step onto one point from opposite sides in the same tick meet there, as two facing across an edge do (the user,
  // 2026-12-08, and the Physics page: "when two rays meet, they annihilate"). The point they meet on is the one neutral point a meeting
  // leaves, so nothing folds. Read off one point's own ways, and only rays that came over an edge, never a pair a point made itself.
  // Where steering lands two rays on one way, `came` keeps the largest of them (a largest, as everything put aside is), read here and cleared.
  if (readings.meets === 'on a point too' && rule.over === 'Ray' && l.touched.lands) out.push(K(`${name}_meet`, 'points', `Array.range(W).for(d => {
r := n * W + d
o := opposite[r]
if o > r & arriving[r] > 0 & arriving[o] > 0 & came[r] > 0 & came[o] > 0 {
if quotient(came[r] - 1, W) != n & quotient(came[o] - 1, W) != n {
arriving[r] = 0
arriving[o] = 0
met[n] = met[n] + 2
}
}
})
Array.range(W).for(d => {
came[n * W + d] = 0
})`))
  // The pass is over: what it put aside is made so.
  if (l.makes) out.push(K(`${name}_there`, 'points', 'if there[n] == 2 {\nthere[n] = 1\n}'))
  if (l.touched.light || l.touched.fields) {
    const lines: string[] = []
    if (l.touched.light) lines.push(`if took[r] > 0 | gave[r] > 0 {\nactive[r] = ${readings.holds === 'many' && !theory.carried.length ? 'max(0, active[r] - took[r]) + gave[r]' : readings.holds === 'xor' ? 'took[r] > 0 ? 0 : (active[r] + gave[r]) % 2' : 'took[r] > 0 ? 0 : 1'}\ntook[r] = 0\ngave[r] = 0\n}`)
    if (l.touched.fields) for (const f of theory.fields) lines.push(`if wrote_${f.name}[r] > 0 {\n${f.name}[r] = max(${Math.min(...f.values)}, min(${Math.max(...f.values)}, put_${f.name}[r]))\nput_${f.name}[r] = 0\nwrote_${f.name}[r] = 0\n}`)
    for (const f of theory.fields) lines.push(`if active[r] == 0 {\n${f.name}[r] = 0\n}`)
    out.push(K(`${name}_done`, 'rays', lines.join('\n')))
  }
  // A point that comes back takes what it holds with it, out of every point holding it, not only the one it was folded into: a point it is
  // held by may since have folded on (`density` counts all a point holds). Read off the tick as it stood, so it is the same in any order:
  // a holder that comes back as well takes the rest away itself.
  if (l.touched.returns) out.push(K(`${name}_lose`, 'points', `if returning[n] == 1 {\nk := into[n]\non := k >= 0 ? 1 : 0\nArray.range(64).for(i => {\nif on == 1 {\nlose[k] = lose[k] + density[n]\nif returning[k] == 1 | into[k] < 0 {\non = 0\n} else {\nk = into[k]\n}\n}\n})\n}`),
    K(`${name}_return`, 'points', `density[n] = density[n] - lose[n]\nlose[n] = 0\nif returning[n] == 1 {\ninto[n] = -1\nreturning[n] = 0\n}`))
  // The rays a body's points hold that are its own (G/S.v, by what it sends): what it lit this pass, where the way was dark, and what
  // came straight on from its point behind along that way where that ray was its own (it is transparent: its inner points' rays go
  // through it). Kept on the body's own points, from one tick to the next: no ray carries an owner, and it is forgotten a step out.
  if (marks) out.push(K(`${name}_own`, 'rays', `n := quotient(r, W)\ns := source[n]\nv := 0\nif s >= 0 & active[r] > 0 {\nif lit_before[r] == 0 {\nv = s + 1\n} else {\nb := across[opposite[r]]\nif b >= 0 {\nif source[quotient(b, W)] == s & own_was[b] == s + 1 {\nv = s + 1\n}\n}\n}\n}\nown_ray[r] = v`))
  if (l.touched.folds) out.push(...swallow(name, readings, K))
  if (l.touched.folds || l.touched.returns) out.push(
    K(`${name}_held`, 'points', 'last[n] = 0\nnewest[n] = 0'),
    K(`${name}_newest`, 'points', 'k := into[n]\nif k >= 0 {\nnewest[k] = max(newest[k], folded_at[n] + 1)\n}'),
    K(`${name}_last`, 'points', 'k := into[n]\nif k >= 0 {\nif newest[k] == folded_at[n] + 1 {\nlast[k] = max(last[k], n + 1)\n}\n}'))
  // A ray handed on is there once every ray has been handed (all step at once, none sees another half done): unless a rule of its
  // own says when (`x.settle`, the older G/4), it lands at the end of the pass that handed it.
  if (l.handed && !theory.rules.some(r => JSON.stringify(r.body).includes('"settle"'))) {
    const m = new Lowering(theory, readings, i + 1, 'r'); m.act({ is: 'ray', r: 'r' }, 'settle', []); out.push(K(`${name}_land`, 'rays', m.out.join('\n')))
  }
  return out
}

/**
 * MOTION-WEIGHTED FOLD (the user, 2026-12-25, of round 2's reading: "This should be case probably right to get proper
 * movement/bending, for sources!"). A body is pushed toward the point a fold of its point sinks into (G/S.v), at 1 − w β·û of a step,
 * û the way it is pushed and β how it goes (p/√(m² + p²)): a body going meets more folds ahead than behind, and this weight takes
 * that out, so a body going through the vacuum is pushed by it no more than one standing (no self-push, no drag). w is FOLD_W.
 * Kept in 1/4096 of a step (`fold_p`) and handed on whole once the pass is over (`_pushed`). At rest it is the whole step, at once.
 * w = .57 is where a BRIGHT body (b .25, round 2) coasts; judged where ordinary bodies are, dim (spec/dim-bodies.md), it is 0: at
 * b .001 and .01, hand mass 4000, p 80 on the field, dp/dt along its way is -6e-5 and +2e-4 at w 0, -1.7e-4 and +9e-5 at .1, -6.8e-4
 * and -4.3e-4 at .57, -1.2e-3 and -9e-4 at 1 (hold off; as it was, -9e-5 and -8e-5). Any w > 0 drags a dim body: what drags it is
 * the folds' push on what it does not send (the dark push, critic explore1), which no weight by motion takes out. So w is 0 and the
 * weight is no rule; kept to be set should a reading of the push (one by what a body sends) want it.
 */
export const FOLD_W = 0
const folded = (body: string, d: string) => `ux := 0 - offset[UNIT(r, ${d}) * 3]
uy := 0 - offset[UNIT(r, ${d}) * 3 + 1]
uz := 0 - offset[UNIT(r, ${d}) * 3 + 2]
wt := 4096
if moves[${body}] > 0 {
s := ${body}
px := momentum[s * 3] * ${MASS}
py := momentum[s * 3 + 1] * ${MASS}
pz := momentum[s * 3 + 2] * ${MASS}
most := max(max(mass[s], max(px, 0 - px)), max(max(py, 0 - py), max(pz, 0 - pz)))
fine := max(1, quotient(20000, max(1, most)))
cut := max(1, quotient(most, 20000))
m := quotient(mass[s] * fine, cut)
px = quotient(px * fine, cut)
py = quotient(py * fine, cut)
pz = quotient(pz * fine, cut)
size := max(1, root(m * m + px * px + py * py + pz * pz))
ul := max(1, root((ux * ux + uy * uy + uz * uz) * 1048576))
bu := quotient(quotient((px * ux + py * uy + pz * uz) * 1024, size) * 1024, ul)
wt = 4096 - quotient(${Math.round(FOLD_W * 1000)} * bu * 4, 1000)
}
fold_p[${body} * 3] = fold_p[${body} * 3] + ux * wt
fold_p[${body} * 3 + 1] = fold_p[${body} * 3 + 1] + uy * wt
fold_p[${body} * 3 + 2] = fold_p[${body} * 3 + 2] + uz * wt`
/**
 * PUSHED BY WHAT IT SENDS (G/S.v, `carried: 'is pushed by what it sends'`). A fold its own ray takes part in pushes a body half a step
 * toward where that ray went, either end of the edge: its point's ray on the way to a point not its own, met there and folded. Which
 * of the two points sinks is even, so half a step a fold (kept in 1/4096 of a step, `fold_p`). Its own ray: what it lit, or what came
 * through it (`own_ray`, kept on its points). A body that sends nothing is pushed by nothing, and one that sends a little is pushed
 * as little: what it is pushed by is what it sends, which is its mass.
 */
const ownFold = ['r', 'across[r]'].map((a, k) => `a${k} := ${a}
x${k} := quotient(a${k}, W)
y${k} := quotient(across[a${k}], W)
s${k} := source[x${k}]
if s${k} >= 0 & source[y${k}] != s${k} & own_ray[a${k}] == s${k} + 1 {
e${k} := a${k} - x${k} * W
${(globalThis as any).process?.env?.OWNDBG ? `own_n[a${k}] = own_n[a${k}] + 1\n` : ''}${['', ' + 1', ' + 2'].map((c, i) => `fold_p[s${k} * 3${c}] = fold_p[s${k} * 3${c}] + offset[UNIT(a${k}, e${k}) * 3${c}] * 2048`).join('\n')}
}`).join('\n')
/** Two points fold where each went with the other: the offer with the highest coin on both (World.settle, Vertex.choice). */
function swallow(name: string, readings: Readings, K: (name: string, over: Kernel['over'], text: string) => Kernel): Kernel[] {
  const span = readings.folds === 'all it holds'
  const up = (v: string) => span ? `while into[${v}] >= 0 {\n${v} = into[${v}]\n}\n` : ''
  const ends = `u := quotient(r, W)\nv := quotient(across[r], W)\n${up('u')}${up('v')}`
  return [
    K(`${name}_coin`, 'rays', `if offer[r] > 0 {\n${ends}if u != v {\nbest[u] = max(best[u], offer[r])\nbest[v] = max(best[v], offer[r])\n}\n}`),
    K(`${name}_pick`, 'rays', `if offer[r] > 0 {\n${ends}if best[u] == offer[r] {\npick[u] = max(pick[u], r + 1)\n}\nif best[v] == offer[r] {\npick[v] = max(pick[v], r + 1)\n}\n}`),
    K(`${name}_take`, 'points', `r := pick[n] - 1
if r >= 0 {
${ends}if n == u & pick[v] == r + 1 & u != v {
body := source[v]
free := 1
if body >= 0 {
${readings.carried === 'stays' ? 'free = 0' : readings.carried === 'is pushed' ? `free = 0\nif source[u] != body {\ndd := r - quotient(r, W) * W\n${folded('body', 'dd')}\n}` : readings.carried === 'is pushed by what it sends' ? 'free = 0' : 'if moves[body] == 0 | source[u] >= 0 {\nfree = 0\n}'}
}
${readings.carried === 'is pushed by what it sends' ? ownFold : ''}if free == 1 {
landing[n] = v + 1
}
}
}`),
    ...(readings.carried === 'is pushed' || readings.carried === 'is pushed by what it sends' ? [K(`${name}_pushed`, 'sources', `Array.range(3).for(i => {
whole := quotient(fold_p[s * 3 + i], 4096)
momentum[s * 3 + i] = momentum[s * 3 + i] + whole
fold_p[s * 3 + i] = fold_p[s * 3 + i] - whole * 4096
})`)] : []),
    K(`${name}_fold`, 'points', `v := landing[n] - 1
if v >= 0 {
into[v] = n
folded_at[v] = tick
density[n] = density[n] + density[v]
if source[v] >= 0 {
source[n] = source[v]
${readings.carried === 'goes along and keeps going' ? `body := source[v]
r := pick[n] - 1
d := r - quotient(r, W) * W
momentum[body * 3] = momentum[body * 3] - quotient(offset[UNIT(r, d) * 3] * quotient(mass[body], 256), ${MASS / 256})
momentum[body * 3 + 1] = momentum[body * 3 + 1] - quotient(offset[UNIT(r, d) * 3 + 1] * quotient(mass[body], 256), ${MASS / 256})
momentum[body * 3 + 2] = momentum[body * 3 + 2] - quotient(offset[UNIT(r, d) * 3 + 2] * quotient(mass[body], 256), ${MASS / 256})
` : ''}source[v] = -1
}
}`),
    K(`${name}_clear`, 'points', 'best[n] = 0\npick[n] = 0\nlanding[n] = 0'),
    K(`${name}_offered`, 'rays', 'offer[r] = 0'),
  ]
}

/** Every ray of a point goes on, straight or onto a folded way by exchange (Ray.exchange): each way is come onto by one. */
function turn(theory: Theory, l: Lowering): string {
  l.out.splice(0); l.land('start', 'to')
  return `if there[n] == 1 {
total := 0
any := 0
Array.range(W).for(d => {
total = total + folds[n * W + d]
any = any + active[n * W + d]
})
if any > 0 {
goes := Array.filled(W, -1)
bound := Array.filled(W, -1)
taken := Array.filled(W, -1)
Array.range(W).for(d => {
if active[n * W + d] > 0 {
if bound[d] >= 0 {
given := bound[d]
bound[d] = -1
goes[d] = given
taken[given] = d
} else {
e := d
if total > 0 {
pick := rnd(7, n * W + d) % (W + 2 * total * W)
if pick >= W {
e = quotient(pick - W, 2 * total)
}
if across[n * W + e] < 0 {
e = d
}
}
if e != d {
promised := 0
Array.range(W).for(f => {
if bound[f] == e {
promised = 1
}
})
if promised == 1 {
e = d
} else {
if taken[e] < 0 {
if active[n * W + e] > 0 & goes[e] < 0 {
bound[e] = d
}
} else {
if taken[e] == e {
goes[e] = d
taken[d] = e
} else {
e = d
}
}
}
}
goes[d] = e
taken[e] = d
}
}
})
Array.range(W).for(d => {
if active[n * W + d] > 0 {
start := n * W + d
q := across[n * W + goes[d]]
to := q >= 0 ? opposite[max(q, 0)] : -1
${l.out.join('\n')}
}
})
}
}`
}

/**
 * Every ray of a point goes on straight, or one step along a folded way drawn as `turns` draws it, still heading as it was. The
 * ray beside it that would have come there, the same heading one lane over, goes where it would have gone instead: two rays
 * trade lanes, so each way is come onto by one, none waits, and the heading of all of them is kept. A lane is in one trade at
 * most: of all that would trade it, the highest draw does, so the order of the threads is never seen.
 */
function keep(l: Lowering, name: string, K: (name: string, over: Kernel['over'], text: string) => Kernel): Kernel[] {
  l.out.splice(0); l.land('r', 'to'); const landing = l.out.join('\n')
  return [
    K(`${name}_bid`, 'rays', `n := quotient(r, W)
d := r - n * W
if there[n] == 1 & active[r] > 0 {
total := 0
Array.range(W).for(f => {
total = total + folds[n * W + f]
})
if total > 0 {
pick := rnd(7, r) % (W + 2 * total * W)
if pick >= W {
e := quotient(pick - W, 2 * total)
q := across[n * W + e]
if e != d & q >= 0 & across[r] >= 0 {
o := opposite[quotient(q, W) * W + d]
m := across[o]
if m >= 0 & m != r {
c := 1 + rnd(8, r) % 1073741823
keep_to[r] = m + 1
keep_coin[r] = c
keep_bid[r] = max(keep_bid[r], c)
keep_bid[m] = max(keep_bid[m], c)
}
}
}
}
}`),
    K(`${name}_trade`, 'rays', `m := keep_to[r] - 1
if m >= 0 {
c := keep_coin[r]
if keep_bid[r] == c & keep_bid[m] == c {
keep_dest[r] = opposite[across[m]] + 1
keep_dest[m] = opposite[across[r]] + 1
}
}`),
    K(name, 'rays', `if there[quotient(r, W)] == 1 & active[r] > 0 {
q := across[r]
to := keep_dest[r] > 0 ? keep_dest[r] - 1 : (q >= 0 ? opposite[max(q, 0)] : -1)
${landing}
}`),
    K(`${name}_kept`, 'rays', `keep_to[r] = 0
keep_coin[r] = 0
keep_bid[r] = 0
keep_dest[r] = 0`),
  ]
}

/**
 * What a body holds of what it meets (/S.v, as Field.ts _pushed has it): a source is an aggregate, it keeps what it is pushed by
 * over HOLD ticks (the mean of it, h) and, over as long, how often creation fires at the points next to it and how often room is
 * made there: a0 is the one times the other, over the space's D (as the field has it, wdark fresh / D: a reading, room made
 * shared alike over D lengths, a0.empty), and is pushed on by ν h, ν = √(1/4 + a0 m / |h|) − 1/2: g² = g_N g + g_N a0. The
 * same on both levels, in whole numbers here (×4096). A source holds for as long as it takes the fold kicks to average out.
 * What it meets is what it is pushed by, not what it is pushed back by for what it sends (/S.1's recoil: the field's store has
 * only the folds' push), and m is what it steps by (`mass`: what it sends a tick, in 1/MASS of a ray, or a mass a picture gives by hand), as
 * g_N = |h| / m is what it falls by, so its fall is g² = g_N g + g_N a0 (gravity.newton) whatever its mass is made of.
 */
export const HOLD = 256
/** A mass in whole numbers: how often a body sends a ray a tick, in 1/MASS of a ray (World.ts), so a body that sends less than one a tick weighs what it sends: to 1/65536 of a ray, so a dim body is not rounded to nothing (round 9 hole 1: at 1/256 everything under 1/512 a tick weighed 0). */
export const MASS = 65536
/** The most a0 m / g the hold reads, ×4096: as far as whole numbers of 32 bits go (ν ≤ 698). It is no rule's: both levels stop there, so they agree. */
export const HELD_MOST = 2000000000
const holding = (dims: number) => `k := body_head[s]
seen := 0
fired := 0
grew := 0
Array.range(body_size[s]).for(i => {
if k >= 0 {
Array.range(W).for(d => {
o := across[k * W + d]
if o >= 0 {
q := quotient(o, W)
if source[q] != s {
seen = seen + 1
if made_at[q] == tick + 1 {
fired = fired + 1
}
grew = grew + grew_n[q]
}
}
})
k = body_next[k]
}
})
room_s[s * 2] = room_s[s * 2] - quotient(room_s[s * 2], ${HOLD}) + quotient(fired * 4096, max(1, seen))
room_s[s * 2 + 1] = room_s[s * 2 + 1] - quotient(room_s[s * 2 + 1], ${HOLD}) + quotient(grew * 4096, max(1, seen))
a0 := quotient(quotient(room_s[s * 2], ${HOLD}) * quotient(room_s[s * 2 + 1], ${HOLD}), 4096 * ${dims})
Array.range(3).for(i => {
kick := momentum[s * 3 + i] - was_p[s * 3 + i]
hold_p[s * 3 + i] = hold_p[s * 3 + i] - quotient(hold_p[s * 3 + i], ${HOLD}) + max(-64, min(64, kick)) * 4096
})
hx := max(-26000, min(26000, quotient(hold_p[s * 3], ${HOLD})))
hy := max(-26000, min(26000, quotient(hold_p[s * 3 + 1], ${HOLD})))
hz := max(-26000, min(26000, quotient(hold_p[s * 3 + 2], ${HOLD})))
g := root(hx * hx + hy * hy + hz * hz)
nu := 0
if g > 0 & mass[s] > 0 {
t := quotient(a0 * 4096, g)
wh := quotient(mass[s], 65536) * quotient(65536, ${MASS})
wl := mass[s] - quotient(mass[s], 65536) * 65536
t8 := quotient(t, 256)
r := ${HELD_MOST}
if (wh == 0 | t < quotient(${HELD_MOST}, max(1, wh))) & (wl == 0 | t8 < quotient(${HELD_MOST}, max(1, wl))) {
r = min(${HELD_MOST}, t * wh + quotient(t8 * wl, quotient(${MASS}, 256)) + quotient((t - t8 * 256) * quotient(wl, 256), quotient(${MASS}, 256)))
}
if r < 523000 {
nu = root(4096 * (1024 + r)) - 2048
} else {
nu = 64 * root(1024 + r) - 2048
}
}
Array.range(3).for(i => {
h := max(-26000, min(26000, quotient(hold_p[s * 3 + i], ${HOLD})))
owed_p[s * 3 + i] = owed_p[s * 3 + i] + quotient(nu, 4096) * h + quotient((nu - quotient(nu, 4096) * 4096) * h, 4096)
whole := 0
if owed_p[s * 3 + i] >= 4096 {
whole = quotient(owed_p[s * 3 + i], 4096)
}
if owed_p[s * 3 + i] <= -4096 {
whole = 0 - quotient(0 - owed_p[s * 3 + i], 4096)
}
momentum[s * 3 + i] = momentum[s * 3 + i] + whole
owed_p[s * 3 + i] = owed_p[s * 3 + i] - whole * 4096
was_p[s * 3 + i] = momentum[s * 3 + i]
})
`
/**
 * Which way a body goes this tick, from what it carries (Source.velocity), into `out`; with `write`, as /S.v steps it (what it
 * stands, and its advance), else only read (/S.1's `_aim`: which way it is about to step along, so it sends none there).
 * Its momentum over what it weighs and carries, a tick, taken as finely as whole numbers of 32 bits hold them. Its speed is
 * counted in steps a tick, as a ray's (G/c): a step is FINE places where space has places finer than a step (`ways`), so at
 * β = 1 it would go as far a tick as a ray does. There a way, once rounded to places, may be shorter than a step, and a ray goes
 * one way a tick (G/c): so a body goes no farther a tick than a ray on the way nearest its heading does (`pace`), a bound on how
 * far it goes that bites only near light's speed and leaves slower motion as it is. On a lattice every way is a step or longer,
 * and it never bites.
 */
const deciding = (write: boolean, out: string) => `px := momentum[s * 3] * ${MASS}
py := momentum[s * 3 + 1] * ${MASS}
pz := momentum[s * 3 + 2] * ${MASS}
most := max(max(mass[s], max(px, 0 - px)), max(max(py, 0 - py), max(pz, 0 - pz)))
fine := max(1, quotient(20000, max(1, most)))
cut := max(1, quotient(most, 20000))
m := quotient(mass[s] * fine, cut)
px = quotient(px * fine, cut)
py = quotient(py * fine, cut)
pz = quotient(pz * fine, cut)
size := max(1, root(m * m + px * px + py * py + pz * pz))
${write ? 'stand[s] = quotient(m * 1024, size)\n' : ''}ix := quotient(px * 1024 * FINE, size)
iy := quotient(py * 1024 * FINE, size)
iz := quotient(pz * 1024 * FINE, size)
if FINE > 1 {
pace := 1024 * FINE
closest := 0
Array.range(WAYS).for(d => {
toward := px * offset[d * 3] + py * offset[d * 3 + 1] + pz * offset[d * 3 + 2]
o2 := offset[d * 3] * offset[d * 3] + offset[d * 3 + 1] * offset[d * 3 + 1] + offset[d * 3 + 2] * offset[d * 3 + 2]
if toward > 0 {
c := quotient(toward * 512, max(1, root(o2 * 1024)))
reach := min(1024 * FINE, root(o2 * 1048576))
if c > closest {
closest = c
pace = reach
} else {
if c == closest {
pace = min(pace, reach)
}
}
}
})
il := root(ix * ix + iy * iy + iz * iz)
if il > pace {
ix = quotient(ix * pace, il)
iy = quotient(iy * pace, il)
iz = quotient(iz * pace, il)
}
}
ax := advance[s * 3] + ix
ay := advance[s * 3 + 1] + iy
az := advance[s * 3 + 2] + iz
${write ? 'advance[s * 3] = ax\nadvance[s * 3 + 1] = ay\nadvance[s * 3 + 2] = az\n' : ''}most = 0
ties := 0
Array.range(WAYS).for(d => {
along := ax * offset[d * 3] + ay * offset[d * 3 + 1] + az * offset[d * 3 + 2]
stepsq := 1024 * (offset[d * 3] * offset[d * 3] + offset[d * 3 + 1] * offset[d * 3 + 1] + offset[d * 3 + 2] * offset[d * 3 + 2])
fit := 2 * along - stepsq
if along >= stepsq & fit > 0 {
if fit > most {
most = fit
${out} = d + 1
ties = 1
} else {
if fit == most {
ties = ties + 1
if rnd(65521, s * WAYS + d) % ties == 0 {
${out} = d + 1
}
}
}
}
})`
/** /S.1's look ahead: which way the body steps along this tick (`spare`), worked out as /S.v will, before /S.1 sends. */
const aiming = () => `next_way[s] = 0
if moves[s] > 0 {
nw := 0
${deciding(false, 'nw')}
next_way[s] = nw
}`
/**
 * CONTACT (the user, 2026-12-25: "it should default to try to keep the two around but then just quickly rotate around each
 * other"). Where a body's step is onto a point of another body, it steps round it instead: along the way most along where it was
 * going whose point is free and still next to the point it was stepping onto, so the two touch still and never share a point.
 * What the two carry against each other is turned with that step, by a quarter turn in the plane of the step: the part of it
 * along the line between them after the step is turned onto the way round, so they go round each other. What one is turned by
 * the other is turned back by (`turn_p`, handed over once the pass is over): what the two carry together is kept exactly, and a
 * body that is held (not `moves`) takes nothing. Where there is no such way, it waits, as before.
 */
const turning = () => `d := swing[s] - 1
e := going[s] - 1
b := against[s] - 1
sx := offset[e * 3] - offset[d * 3]
sy := offset[e * 3 + 1] - offset[d * 3 + 1]
sz := offset[e * 3 + 2] - offset[d * 3 + 2]
ss := sx * sx + sy * sy + sz * sz
es := offset[e * 3] * sx + offset[e * 3 + 1] * sy + offset[e * 3 + 2] * sz
tx := offset[e * 3] * ss - es * sx
ty := offset[e * 3 + 1] * ss - es * sy
tz := offset[e * 3 + 2] * ss - es * sz
tt := tx * tx + ty * ty + tz * tz
sl := max(1, root(ss * 1048576))
tl := max(1, root(tt * 1048576))
fb := 1024
if moves[b] > 0 {
tot := mass[s] + mass[b]
k := 1 + quotient(tot, 2000000)
fb = tot > 0 ? quotient(quotient(mass[b], k) * 1024, max(1, quotient(tot, k))) : 512
}
rx := quotient(momentum[s * 3] * fb, 1024) - quotient(momentum[b * 3] * (1024 - fb), 1024)
ry := quotient(momentum[s * 3 + 1] * fb, 1024) - quotient(momentum[b * 3 + 1] * (1024 - fb), 1024)
rz := quotient(momentum[s * 3 + 2] * fb, 1024) - quotient(momentum[b * 3 + 2] * (1024 - fb), 1024)
ra := quotient((rx * sx + ry * sy + rz * sz) * 1024, sl)
rc := quotient((rx * tx + ry * ty + rz * tz) * 1024, tl)
rr := 2 * root(quotient(ra * ra, 4) + quotient(rc * rc, 4))
sg := rc < 0 ? -1 : 1
dx := quotient((0 - ra) * sx * 1024, sl) + quotient((sg * rr - rc) * tx * 1024, tl)
dy := quotient((0 - ra) * sy * 1024, sl) + quotient((sg * rr - rc) * ty * 1024, tl)
dz := quotient((0 - ra) * sz * 1024, sl) + quotient((sg * rr - rc) * tz * 1024, tl)
turn_p[s * 3] = turn_p[s * 3] + dx
turn_p[s * 3 + 1] = turn_p[s * 3 + 1] + dy
turn_p[s * 3 + 2] = turn_p[s * 3 + 2] + dz
if moves[b] > 0 {
turn_p[b * 3] = turn_p[b * 3] - dx
turn_p[b * 3 + 1] = turn_p[b * 3 + 1] - dy
turn_p[b * 3 + 2] = turn_p[b * 3 + 2] - dz
}
av := advance[s * 3] * sx + advance[s * 3 + 1] * sy + advance[s * 3 + 2] * sz
advance[s * 3] = advance[s * 3] - quotient(av * sx, ss)
advance[s * 3 + 1] = advance[s * 3 + 1] - quotient(av * sy, ss)
advance[s * 3 + 2] = advance[s * 3 + 2] - quotient(av * sz, ss)`
function move(theory: Theory, name: string, where: string, K: (name: string, over: Kernel['over'], text: string) => Kernel, readings?: Readings, dims = 3): Kernel[] {
  return [
    // what it stands of its step is set here (m/√(m² + p²), a reading of the clock: /S.1 no longer reads it, `spare` is per way)
    K(name, 'sources', `moved[s] = 0
going[s] = 0
blocked[s] = 0
against[s] = 0
swing[s] = 0
${readings?.keeps === 'nothing' ? '' : holding(dims)}if ${where} {
${deciding(true, 'going[s]')}
}`),
    // Where two bodies would step onto one point, one has it by a draw and the other waits (as G/S.v's room ahead has it: no other
    // body's space): each point looks round at who would land on it and gives it to the highest coin, drawn for the way it comes in by,
    // so neither the list of bodies nor the order of the ways decides it (nothing is written twice, every machine gives the
    // same), and a body steps only where it has all its landings.
    // the room made this tick is read; the next tick counts anew
    K(`${name}_room`, 'points', 'grew_n[n] = 0\ndens0[n] = density[n]'),
    K(`${name}_claim`, 'points', `best := 0
top := -1
Array.range(W).for(e => {
q := across[n * W + e]
if q >= 0 {
o := quotient(q, W)
s := source[o]
if s >= 0 {
if going[s] > 0 {
a := across[o * W + going[s] - 1]
if a >= 0 {
if quotient(a, W) == n {
c := rnd(65519, n * W + e)
if c > top {
top = c
best = s + 1
} else {
if c == top {
best = max(best, s + 1)
}
}
}
}
}
}
}
})
landing[n] = best`),
    K(`${name}_ahead`, 'points', `s := source[n]
if s >= 0 {
if going[s] > 0 {
q := across[n * W + going[s] - 1]
free := 0
if q >= 0 {
m := quotient(q, W)
if (source[m] < 0 | source[m] == s) & landing[m] == s + 1 {
free = 1
}
if source[m] >= 0 & source[m] != s {
against[s] = max(against[s], source[m] + 1)
}
nx := body_next[n]
nn := -1
if nx >= 0 {
q2 := across[nx * W + going[s] - 1]
if q2 >= 0 {
nn = quotient(q2, W)
}
}
if free == 1 {
body_next_new[m] = nn
}
}
if free == 0 {
blocked[s] = 1
}
}
}`),
    // contact: a body held up by another's point steps round it, along the way most along where it was going whose landing is
    // free and next to that point still (its offset from there is a way), and not straight out along the line between them
    K(`${name}_side`, 'sources', `if blocked[s] == 1 & against[s] > 0 & going[s] > 0 {
d := going[s] - 1
best := 0
pick := 0
ties := 0
Array.range(WAYS).for(e => {
sx := offset[e * 3] - offset[d * 3]
sy := offset[e * 3 + 1] - offset[d * 3 + 1]
sz := offset[e * 3 + 2] - offset[d * 3 + 2]
if sx != 0 | sy != 0 | sz != 0 {
near := 0
Array.range(WAYS).for(f => {
if offset[f * 3] == sx & offset[f * 3 + 1] == sy & offset[f * 3 + 2] == sz {
near = 1
}
})
ss := sx * sx + sy * sy + sz * sz
es := offset[e * 3] * sx + offset[e * 3 + 1] * sy + offset[e * 3 + 2] * sz
tx := offset[e * 3] * ss - es * sx
ty := offset[e * 3 + 1] * ss - es * sy
tz := offset[e * 3 + 2] * ss - es * sz
if near == 1 & (tx != 0 | ty != 0 | tz != 0) {
fit := advance[s * 3] * offset[e * 3] + advance[s * 3 + 1] * offset[e * 3 + 1] + advance[s * 3 + 2] * offset[e * 3 + 2]
if pick == 0 | fit > best {
best = fit
pick = e + 1
ties = 1
} else {
if fit == best {
ties = ties + 1
if rnd(65513, s * WAYS + e) % ties == 0 {
pick = e + 1
}
}
}
}
}
})
if pick > 0 {
swing[s] = d + 1
going[s] = pick
blocked[s] = 0
}
}`),
    // the steps round are given out as the steps were, onto points no step had: the highest coin of those that would land there
    K(`${name}_claim2`, 'points', `best := 0
top := -1
if landing[n] == 0 {
Array.range(W).for(e => {
q := across[n * W + e]
if q >= 0 {
o := quotient(q, W)
s := source[o]
if s >= 0 {
if swing[s] > 0 {
a := across[o * W + going[s] - 1]
if a >= 0 {
if quotient(a, W) == n & (source[n] < 0 | source[n] == s) {
c := rnd(65517, n * W + e)
if c > top {
top = c
best = s + 1
} else {
if c == top {
best = max(best, s + 1)
}
}
}
}
}
}
}
})
}
landing2[n] = best`),
    K(`${name}_ahead2`, 'points', `s := source[n]
if s >= 0 {
if swing[s] > 0 {
q := across[n * W + going[s] - 1]
free := 0
if q >= 0 {
m := quotient(q, W)
if (source[m] < 0 | source[m] == s) & landing2[m] == s + 1 {
free = 1
}
nx := body_next[n]
nn := -1
if nx >= 0 {
q2 := across[nx * W + going[s] - 1]
if q2 >= 0 {
nn = quotient(q2, W)
}
}
if free == 1 {
body_next_new[m] = nn
}
}
if free == 0 {
blocked[s] = 1
}
}
}`),
    K(`${name}_step`, 'points', `s := source[n]
if s >= 0 {
if going[s] > 0 & blocked[s] == 0 {
source[n] = -1
}
}`),
    // A body is one thing and steps as one: each of its points onto the point across (G/S.v, every cell by the same step), so its
    // shape is kept as the field keeps it. A point it lands on that was folded away is handed back, as creation hands one back
    // (G/2 `unfold`): out of every hub holding it, read off the tick as it stood.
    K(`${name}_land`, 'points', `s := landing[n] - 1
if s >= 0 {
if blocked[s] == 0 & swing[s] == 0 {
source[n] = s
there[n] = 1
body_next[n] = body_next_new[n]
if into[n] >= 0 {
returning[n] = 1
}
}
landing[n] = 0
}
s2 := landing2[n] - 1
if s2 >= 0 {
if blocked[s2] == 0 & swing[s2] > 0 {
source[n] = s2
there[n] = 1
body_next[n] = body_next_new[n]
if into[n] >= 0 {
returning[n] = 1
}
}
landing2[n] = 0
}`),
    K(`${name}_lose`, 'points', `if returning[n] == 1 {\nk := into[n]\non := k >= 0 ? 1 : 0\nArray.range(64).for(i => {\nif on == 1 {\nlose[k] = lose[k] + density[n]\nif returning[k] == 1 | into[k] < 0 {\non = 0\n} else {\nk = into[k]\n}\n}\n})\n}`),
    K(`${name}_return`, 'points', `density[n] = density[n] - lose[n]\nlose[n] = 0\nif returning[n] == 1 {\ninto[n] = -1\nreturning[n] = 0\n}`),
    K(`${name}_held`, 'points', 'last[n] = 0\nnewest[n] = 0'),
    K(`${name}_newest`, 'points', 'k := into[n]\nif k >= 0 {\nnewest[k] = max(newest[k], folded_at[n] + 1)\n}'),
    K(`${name}_last`, 'points', 'k := into[n]\nif k >= 0 {\nif newest[k] == folded_at[n] + 1 {\nlast[k] = max(last[k], n + 1)\n}\n}'),
    // A body held up does not save the steps it could not take: it waits with no more than a step's worth of each way's advance
    // (else, held long enough, it would have earned a longer way than its heading and step aside onto it).
    K(`${name}_moved`, 'sources', `if blocked[s] == 1 {
stand[s] = 1024
reach := 1
Array.range(WAYS).for(d => {
Array.range(3).for(i => {
reach = max(reach, max(offset[d * 3 + i], 0 - offset[d * 3 + i]))
})
})
Array.range(3).for(i => {
advance[s * 3 + i] = max(0 - 1024 * reach, min(1024 * reach, advance[s * 3 + i]))
})
}
if going[s] > 0 & blocked[s] == 0 {
moved[s] = going[s]
h := across[body_head[s] * W + going[s] - 1]
if h >= 0 {
body_head[s] = quotient(h, W)
}
Array.range(3).for(i => {
advance[s * 3 + i] = advance[s * 3 + i] - 1024 * offset[(going[s] - 1) * 3 + i]
})
if swing[s] > 0 {
${turning()}
}
}`),
    // what the two of a contact hand each other, once every body has worked out its own: not a push either met (the hold leaves it out)
    K(`${name}_turned`, 'sources', `Array.range(3).for(i => {
momentum[s * 3 + i] = momentum[s * 3 + i] + turn_p[s * 3 + i]
was_p[s * 3 + i] = was_p[s * 3 + i] + turn_p[s * 3 + i]
turn_p[s * 3 + i] = 0
})`),
  ]
}
export { write }

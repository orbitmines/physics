// WGSL. The changing lists are one buffer of atomics and the fixed ones another, as a device allows only a few; each list is
// a stretch of it. A field's lists are not whole numbers, and need no atomics: every thread writes its own place.
import { Language, tab, type Kind, type Run } from './Language.ts'
import type { Kernel } from '../physics/Kernel.ts'
import type { Node } from '../ray/Program.ts'

/** Where each list is: its buffer and where in it it starts. `wide`: a list of 64-bit reals, held as two 32-bit ones each (WebGPUDouble). */
export type Places = Record<string, { buffer: 'S' | 'C' | 'F' | 'H', at: number, wide?: boolean }>
export class WebGPU extends Language {
  readonly id = 'wgsl'; readonly name = 'WebGPU'; readonly extension = 'wgsl'; readonly how = 'In a browser, or Deno with --unstable-webgpu'
  places: Places = {}
  /** Threads in a group, for each kernel by name: 64 where it is not said. What a kernel does does not depend on it. */
  sizes: Record<string, number> = {}
  protected spot(list: string, i: string) { const p = this.places[list]; if (!p) throw new Error(`Nowhere is "${list}"`); return `${p.buffer}[${p.at} + ${i}]` }
  protected at(list: string, i: string) { return this.locals.has(list) ? `${list}[${i}]` : this.places[list]?.buffer === 'S' ? `atomicLoad(&${this.spot(list, i)})` : this.spot(list, i) }
  protected put(list: string, i: string, v: string) { return this.locals.has(list) ? `${list}[${i}] = ${v};` : this.places[list]?.buffer === 'S' ? `atomicStore(&${this.spot(list, i)}, ${v});` : `${this.spot(list, i)} = ${v};` }
  protected add(list: string, i: string, v: string, o: string) { return this.places[list]?.buffer === 'S' && !this.locals.has(list) ? `atomic${o === '+' ? 'Add' : 'Sub'}(&${this.spot(list, i)}, ${v});` : this.put(list, i, `${this.at(list, i)} ${o} ${v}`) }
  protected most(list: string, i: string, v: string) { return this.places[list]?.buffer === 'S' && !this.locals.has(list) ? `atomicMax(&${this.spot(list, i)}, ${v});` : super.most(list, i, v) }
  protected either(test: string, yes: string, no: string) { return `select(${no}, ${yes}, ${test})` }
  protected real(x: Node) { return x.construct === 'number' ? `${x.value}.0` : `f32(${this.expression(x)})` }
  protected call(name: string, xs: string[]) { return name === 'quotient' ? `(${xs[0]} / ${xs[1]})` : name === 'real' ? `f32(${xs[0]})` : super.call(name, xs) }
  protected named(name: string) { return name === 'tick' ? 'U.tick' : name === 'seed' ? 'U.seed' : name }
  protected loop(as: string, to: string, body: string) { return `for (var ${as}: i32 = 0; ${as} < ${to}; ${as}++) {\n${tab(body)}\n}` }
  protected filled(name: string, length: string, value: string) { const t = this.kinds.get(name) === 'real' ? 'f32' : 'i32'; return `var ${name}: array<${t}, ${length}>;\nfor (var i_: i32 = 0; i_ < ${length}; i_++) { ${name}[i_] = ${value}; }` }
  protected define(name: string, value: string, kind: Kind) { return `var ${name}: ${kind === 'real' ? 'f32' : 'i32'} = ${value};` }
  protected function(name: string, body: string) { return body && name }
  kernel(k: Kernel) {
    this.kinds = new Map(); this.locals = new Set()
    const [as, to] = { points: ['n', 'P'], rays: ['r', 'P * W'], sources: ['s', 'S'] }[k.over]
    const size = this.sizes[k.name] ?? 64
    return `@compute @workgroup_size(${size}) fn ${k.name}(@builtin(global_invocation_id) id: vec3u) {\n  let ${as} = i32(id.x + id.y * ${ROW * size}u);\n  if (${as} >= ${to}) { return; }\n${tab(this.statement(k.body))}\n}`
  }
  head(c: { P: number, W: number, S: number, WAYS: number, FINE?: number }, real = false, more = false) {
    return `const P: i32 = ${c.P}; const W: i32 = ${c.W}; const S: i32 = ${c.S}; const WAYS: i32 = ${c.WAYS}; const FINE: i32 = ${c.FINE ?? 1};
struct Now { tick: i32, seed: i32, a: i32, b: i32 }
@group(0) @binding(0) var<storage, read_write> S_: array<atomic<i32>>;
@group(0) @binding(1) var<storage, read> C: array<i32>;
@group(0) @binding(2) var<uniform> U: Now;
${real ? '@group(0) @binding(3) var<storage, read_write> F: array<f32>;\n' : ''}${more ? '@group(0) @binding(4) var<storage, read_write> H: array<f32>;\n' : ''}fn mix_(x: u32) -> u32 { var h = x; h ^= h >> 16u; h *= 0x85ebca6bu; h ^= h >> 13u; h *= 0xc2b2ae35u; return h ^ (h >> 16u); }
fn rnd(k: i32, i: i32) -> i32 { return i32(mix_(mix_(mix_(u32(U.seed) + u32(U.tick) * 0x9e3779b1u) + u32(k) * 0x85ebca77u) ^ (u32(i) * 0xc2b2ae3du)) >> 1u); }
fn root(x: i32) -> i32 { if (x < 2) { return x; } var a = x; var b = x / 2 + 1; while (b < a) { a = b; b = (a + x / a) / 2; } return a; }
`
  }
  /** Every kernel, its lists where `places` has them. */
  text(kernels: Kernel[], c: { P: number, W: number, S: number, WAYS: number, FINE?: number }, places: Places) {
    this.places = places
    const kinds = Object.values(places).some(p => p.buffer === 'F'), more = Object.values(places).some(p => p.buffer === 'H')
    this.reals = new Set(Object.entries(places).filter(([, p]) => p.buffer === 'F' || p.buffer === 'H').map(([n]) => n))
    return (this.head(c, kinds, more) + '\n' + kernels.map(k => this.kernel(k)).join('\n\n')).replaceAll('&S[', '&S_[')
  }
  file(run: Run) {
    let s = 0, c = 0; const places: Places = {}
    for (const l of run.lists) places[l.name] = FIXED.test(l.name) ? { buffer: 'C', at: (c += l.length) - l.length } : { buffer: 'S', at: (s += l.length) - l.length }
    return `// ${run.title}\n${run.source.split('\n').map(x => `// ${x}`.trimEnd()).join('\n')}\n//\n// One thread each of what a kernel is over, in this order every tick: ${[...run.begin, ...run.passes].map(k => k.name).join(' ')}\n`
      + `// S_ holds ${s} numbers and C ${c}: ${Object.entries(places).map(([n, p]) => `${n} ${p.buffer}+${p.at}`).join(', ')}\n` + this.text([...run.begin, ...run.passes], run, places)
  }
}
export const FIXED = /^(across|opposite|unit|offset|bright|mass|moves|choose_\w+)$/
/** A dispatch is at most 65535 groups wide: `ROW` groups to a row, so `WIDE` threads in a row of groups of 64. */
export const ROW = 65535, WIDE = ROW * 64

/**
 * WGSL WITH 64-BIT REALS, FOR THE FIELD. The processor works each step of the field out in 64 bits and keeps what it holds in 32; the
 * card's own reals are 32 bits, and the field read off it differed from the processor's by more than the laws allow
 * (research/card-field-precision.md). Here every real a kernel works with is a double-float: two 32-bit reals whose sum is the
 * number, so it is worked out to about 48 bits, near enough to the processor's 53 that what is kept, rounded to 32, is the same.
 * Kept lists stay 32-bit as on the processor (the upper half is kept, which is the number rounded); a list the processor keeps in
 * 64 bits (`wide`) is kept as both halves. Sums are error-free sums (Knuth's two-sum), products error-free with `fma`, and the
 * quotient, the square root and `exp` are worked out to the double-float's precision.
 */
export class WebGPUDouble extends WebGPU {
  /** A list of reals that is not the kernel's own. */
  private kept(list: string) { return !this.locals.has(list) && (this.places[list]?.buffer === 'F' || this.places[list]?.buffer === 'H') }
  private realList(list: string) { return this.kept(list) || this.kinds.get(list) === 'real' }
  protected at(list: string, i: string) {
    if (!this.kept(list)) return super.at(list, i)
    const p = this.places[list]!; return p.wide ? `df(${p.buffer}[${p.at} + 2 * (${i})], ${p.buffer}[${p.at} + 2 * (${i}) + 1])` : `df(${this.spot(list, i)}, 0.0)`
  }
  protected put(list: string, i: string, v: string) {
    if (!this.kept(list)) return super.put(list, i, v)
    const p = this.places[list]!; return p.wide ? `{ let v_ = ${v}; ${p.buffer}[${p.at} + 2 * (${i})] = v_.x; ${p.buffer}[${p.at} + 2 * (${i}) + 1] = v_.y; }` : `${this.spot(list, i)} = (${v}).x;`
  }
  protected add(list: string, i: string, v: string, o: string) { return this.realList(list) ? this.put(list, i, `${o === '+' ? 'd_add' : 'd_sub'}(${this.at(list, i)}, ${v})`) : super.add(list, i, v, o) }
  protected most(list: string, i: string, v: string) { return this.realList(list) ? this.put(list, i, `d_max(${this.at(list, i)}, ${v})`) : super.most(list, i, v) }
  /** A real as written: the nearest 32-bit real and what is left, each exact. */
  private literal(v: number) { const hi = Math.fround(v), lo = Math.fround(v - hi), w = (x: number) => Object.is(x, -0) || x === 0 ? '0.0' : Number.isInteger(x) ? `${x}.0` : String(x); return `df(${w(hi)}, ${w(lo)})` }
  protected real(x: Node) { return x.construct === 'number' ? this.literal(x.value) : `d_i(${this.expression(x)})` }
  protected filled(name: string, length: string, value: string) { return this.kinds.get(name) === 'real' ? `var ${name}: array<df, ${length}>;\nfor (var i_: i32 = 0; i_ < ${length}; i_++) { ${name}[i_] = ${value}; }` : super.filled(name, length, value) }
  protected define(name: string, value: string, kind: Kind) { return kind === 'real' ? `var ${name}: df = ${value};` : super.define(name, value, kind) }
  expression(x: Node): string {
    if (x.construct === 'number' && !Number.isInteger(x.value)) return this.literal(x.value)
    if (x.construct === 'binary' && !['&', '|'].includes(x.operator) && [x.left, x.right].some(y => this.kind(y) === 'real')) {
      const o = x.operator
      if (o === '+') { const terms: Node[] = []; let y: Node = x; while (y.construct === 'binary' && y.operator === '+') { terms.unshift(y.right); y = y.left } terms.unshift(y)
        const tree = (a: number, b: number): string => b - a === 1 ? this.as(terms[a], 'real') : `d_add(${tree(a, (a + b) >> 1)}, ${tree((a + b) >> 1, b)})`; return tree(0, terms.length) }
      const f = { '-': 'd_sub', '*': 'd_mul', '/': 'd_div', '<': 'd_lt', '>': 'd_gt', '<=': 'd_le', '>=': 'd_ge', '==': 'd_eq', '!=': 'd_ne' }[o]
      if (!f) this.no(x)
      return `${f}(${this.as(x.left, 'real')}, ${this.as(x.right, 'real')})`
    }
    if (x.construct === 'call' && x.of.construct === 'name') {
      const f = x.of.name, k = this.kind(x)
      if (f === 'real') return x.arguments[0] && this.kind(x.arguments[0]) === 'real' ? this.expression(x.arguments[0]) : this.real(x.arguments[0])
      if (['sqrt', 'exp'].includes(f) || (['min', 'max', 'abs'].includes(f) && k === 'real')) return `d_${f}(${x.arguments.map(y => this.as(y, 'real')).join(', ')})`
    }
    return super.expression(x)
  }
  head(c: { P: number, W: number, S: number, WAYS: number, FINE?: number }, real = false, more = false) { return super.head(c, real, more) + DF64 }
}
/** The double-float's arithmetic (Dekker; Knuth; Bailey's QD), in WGSL. Every step of it must be done as written: WGSL keeps the order. */
const DF64 = `alias df = vec2<f32>;
fn d_fin(a: f32) -> bool { return (bitcast<u32>(a) & 0x7f800000u) != 0x7f800000u; }
// A card's compiler may treat reals as if their sums were exact and reorder them (no WGSL real is \`precise\`): (b - (s - a)) taken as
// (a + b) - s is nought, the very part kept here. So each step's result goes through o_, which keeps its bits (an exclusive or with
// U.b, which is nought, Device.ts) but is nothing the compiler can reorder through: the steps are done as written.
fn o_(x: f32) -> f32 { return bitcast<f32>(bitcast<u32>(x) ^ u32(U.b)); }
fn qts(a: f32, b: f32) -> df { let s = o_(a + b); return df(s, b - o_(s - a)); }
fn tsum(a: f32, b: f32) -> df { let s = o_(a + b); let v = o_(s - a); return df(s, o_(a - o_(s - v)) + o_(b - v)); }
fn tprod(a: f32, b: f32) -> df { let p = o_(a * b); return df(p, fma(a, b, -p)); }
fn d_add(a: df, b: df) -> df { let s = tsum(a.x, b.x); if (!d_fin(s.x)) { return df(s.x, 0.0); } let t = tsum(a.y, b.y); let u = qts(s.x, s.y + t.x); return qts(u.x, u.y + t.y); }
fn d_sub(a: df, b: df) -> df { return d_add(a, -b); }
fn d_mul(a: df, b: df) -> df { let p = tprod(a.x, b.x); if (!d_fin(p.x)) { return df(p.x, 0.0); } return qts(p.x, p.y + (a.x * b.y + a.y * b.x)); }
fn d_div(a: df, b: df) -> df { let q1 = a.x / b.x; if (!d_fin(q1) || b.x == 0.0) { return df(q1, 0.0); } let r = d_sub(a, d_mul(b, df(q1, 0.0))); let q2 = r.x / b.x; let r2 = d_sub(r, d_mul(b, df(q2, 0.0))); let q3 = r2.x / b.x; return d_add(qts(q1, q2), df(q3, 0.0)); }
fn d_lt(a: df, b: df) -> bool { return a.x < b.x || (a.x == b.x && a.y < b.y); }
fn d_gt(a: df, b: df) -> bool { return d_lt(b, a); }
fn d_le(a: df, b: df) -> bool { return !d_lt(b, a); }
fn d_ge(a: df, b: df) -> bool { return !d_lt(a, b); }
fn d_eq(a: df, b: df) -> bool { return a.x == b.x && a.y == b.y; }
fn d_ne(a: df, b: df) -> bool { return !d_eq(a, b); }
fn d_min(a: df, b: df) -> df { return select(a, b, d_lt(b, a)); }
fn d_max(a: df, b: df) -> df { return select(a, b, d_lt(a, b)); }
fn d_abs(a: df) -> df { return select(a, -a, a.x < 0.0 || (a.x == 0.0 && a.y < 0.0)); }
fn d_i(i: i32) -> df { let h = f32(i); return df(h, f32(i - i32(h))); }
fn d_sqrt(a: df) -> df { if (a.x <= 0.0) { return df(sqrt(a.x), 0.0); } let s = sqrt(a.x); let p = tprod(s, s); return qts(s, (o_(o_(a.x - p.x) - p.y) + a.y) * (0.5 / s)); }
fn d_exp(a: df) -> df {
  if (a.x > 88.7) { return df(a.x * 3.0e38, 0.0); }
  if (a.x < -103.0) { return df(0.0, 0.0); }
  // e^a = 2^k e^r, |r| <= ln 2 / 2
  let k = round(a.x * 1.4426950408889634);
  let r = d_sub(a, d_mul(df(k, 0.0), df(0.6931471824645996, -1.9046542121259336e-9)));
  // e^r by its series to r^13 (|r| <= ln 2 / 2: what is left is below 2^-58 of it), in Horner's order: no division, no squaring
  var t = df(1.6059044372074283e-10, -5.352526511562726e-18);
  t = d_add(d_mul(t, r), df(2.0876755879584152e-09, 1.1082839147459852e-16));
  t = d_add(d_mul(t, r), df(2.5052107943679403e-08, 4.4176230446483665e-16));
  t = d_add(d_mul(t, r), df(2.755731998149713e-07, -7.575112209051195e-15));
  t = d_add(d_mul(t, r), df(2.7557318844628753e-06, 3.793571224297229e-14));
  t = d_add(d_mul(t, r), df(2.4801587642286904e-05, -3.40699609366682e-13));
  t = d_add(d_mul(t, r), df(0.00019841270113829523, -2.725596874933456e-12));
  t = d_add(d_mul(t, r), df(0.0013888889225199819, -3.3631094437103215e-11));
  t = d_add(d_mul(t, r), df(0.008333333767950535, -4.34617203337595e-10));
  t = d_add(d_mul(t, r), df(0.0416666679084301, -1.2417634698280722e-09));
  t = d_add(d_mul(t, r), df(0.1666666716337204, -4.967053879312289e-09));
  t = d_add(d_mul(t, r), df(0.5, 0.0));
  t = d_add(d_mul(t, r), df(1.0, 0.0));
  t = d_add(d_mul(t, r), df(1.0, 0.0));
  let e = t;
  return df(ldexp(e.x, i32(k)), ldexp(e.y, i32(k)));
}
`

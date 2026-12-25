// WGSL. The changing lists are one buffer of atomics and the fixed ones another, as a device allows only a few; each list is
// a stretch of it. A field's lists are not whole numbers, and need no atomics: every thread writes its own place.
import { Language, tab, type Kind, type Run } from './Language.ts'
import type { Kernel } from '../physics/Kernel.ts'
import type { Node } from '../ray/Program.ts'

export type Places = Record<string, { buffer: 'S' | 'C' | 'F' | 'H', at: number }>
export class WebGPU extends Language {
  readonly id = 'wgsl'; readonly name = 'WebGPU'; readonly extension = 'wgsl'; readonly how = 'In a browser, or Deno with --unstable-webgpu'
  places: Places = {}
  /** Threads in a group, for each kernel by name: 64 where it is not said. What a kernel does does not depend on it. */
  sizes: Record<string, number> = {}
  private spot(list: string, i: string) { const p = this.places[list]; if (!p) throw new Error(`Nowhere is "${list}"`); return `${p.buffer}[${p.at} + ${i}]` }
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

import { Language, packed, tab, type Kind, type Run } from './Language.ts'
import type { Kernel } from '../physics/Kernel.ts'

const CONST = new Set(['P', 'W', 'S', 'WAYS', 'FINE'])
export class Rust extends Language {
  readonly id = 'rs'; readonly name = 'Rust'; readonly extension = 'rs'; readonly how = 'rustc -O run.rs && ./run'
  protected named(name: string) { return CONST.has(name) ? name : name === 'seed' ? 'SEED' : name === 'tick' ? 'x.tick' : name }
  protected at(list: string, i: string) { return this.locals.has(list) ? `${list}[(${i}) as usize]` : `x.${list}[(${i}) as usize]` }
  protected put(list: string, i: string, v: string) { return `{ let v_ = ${v}; ${this.at(list, i)} = v_; }` }
  protected add(list: string, i: string, v: string, operator: string) { return `{ let v_ = ${v}; ${this.at(list, i)} ${operator}= v_; }` }
  protected either(test: string, yes: string, no: string) { return `(if ${test} { ${yes} } else { ${no} })` }
  protected if(test: string, yes: string, no: string) { return `if ${test} {\n${tab(yes)}\n}${no ? ` else {\n${tab(no)}\n}` : ''}` }
  protected while(test: string, body: string) { return `while ${test} {\n${tab(body)}\n}` }
  protected loop(as: string, to: string, body: string) { return `for ${as} in 0..(${to}) {\n${tab(body)}\n}` }
  protected filled(name: string, length: string, value: string) { return `let mut ${name} = [${value}; ${length} as usize];` }
  protected define(name: string, value: string, kind: Kind) { return `let mut ${name}: ${kind === 'real' ? 'f32' : 'i32'} = ${value};` }
  protected call(name: string, xs: string[]) { return name === 'quotient' ? `(${xs[0]} / ${xs[1]})` : name === 'min' || name === 'max' ? `(${xs[0]}).${name}(${xs[1]})` : name === 'rnd' ? `rnd(x.tick, ${xs.join(', ')})` : super.call(name, xs) }
  protected function(name: string, body: string) { return `fn ${name}(x: &mut World) {\n${tab(body)}\n}` }
  kernel(k: Kernel) { return super.kernel(k) }
  file(run: Run) {
    const kernels = [...run.begin, ...run.passes]
    return `// ${run.title}\n${run.source.split('\n').map(x => `// ${x}`.trimEnd()).join('\n')}
#![allow(unused, non_snake_case)]
const P: i32 = ${run.P}; const W: i32 = ${run.W}; const S: i32 = ${run.S}; const WAYS: i32 = ${run.WAYS}; const FINE: i32 = ${run.FINE ?? 1}; const SEED: i32 = ${run.seed}; const TICKS: i32 = ${run.ticks};
struct World { tick: i32, ${run.lists.map(l => `${l.name}: Vec<i32>`).join(', ')} }

/// Each number is what it differs from the one W before it, and how often that repeats.
fn unpacked(text: &str) -> Vec<i32> {
  let (mut out, w): (Vec<i32>, usize) = (Vec::new(), W as usize);
  let mut xs = text.split(' ').map(|v| v.parse::<i32>().unwrap());
  while let (Some(d), Some(c)) = (xs.next(), xs.next()) { for _ in 0..c { let n = out.len(); let before = if n >= w { out[n - w] } else { 0 }; out.push(d + before); } }
  out
}
/// The same draw for the same tick, rule and place, on any machine: nothing is kept between draws.
fn mix(mut h: u32) -> u32 { h ^= h >> 16; h = h.wrapping_mul(0x85ebca6b); h ^= h >> 13; h = h.wrapping_mul(0xc2b2ae35); h ^ (h >> 16) }
fn rnd(tick: i32, k: i32, i: i32) -> i32 { (mix(mix(mix((SEED as u32).wrapping_add((tick as u32).wrapping_mul(0x9e3779b1))).wrapping_add((k as u32).wrapping_mul(0x85ebca77))) ^ (i as u32).wrapping_mul(0xc2b2ae3d)) >> 1) as i32 }
fn mixed(h: i32, v: i32) -> i32 { (mix(h as u32 ^ (v as u32).wrapping_mul(0x9e3779b1)) >> 1) as i32 }
/// The whole part of a square root.
fn root(x: i32) -> i32 { if x < 2 { return x; } let (mut a, mut b) = (x, x / 2 + 1); while b < a { a = b; b = (a + x / a) / 2; } a }

${kernels.map(k => this.kernel(k)).join('\n\n')}

fn main() {
  let mut x = World { tick: 0, ${run.lists.map(l => `${l.name}: ${l.values ? `unpacked("${packed(l.values, run.W)}")` : `vec![0; ${l.length}]`}`).join(', ')} };
  while x.tick < TICKS {
${kernels.map(k => `    ${k.name}(&mut x);`).join('\n')}
    x.tick += 1;
  }
  let mut hash = 0;
  for list in [${run.hashed.map(h => `&x.${h}`).join(', ')}] { for v in list.iter() { hash = mixed(hash, *v); } }
  println!("{{\\"ticks\\":{},\\"hash\\":{}${run.counted.map(c => `,\\"${c}\\":{}`).join('')}}}", TICKS, hash, ${run.counted.map(c => `x.${c}.iter().map(|v| *v as i64).sum::<i64>()`).join(', ')});
}
`
  }
}

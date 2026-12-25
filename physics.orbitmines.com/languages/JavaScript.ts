import { Language, packed, tab, type Kind, type Run } from './Language.ts'
import type { Kernel } from '../physics/Kernel.ts'

export const COUNTING = (t: string) => `
/* The same draw for the same tick, rule and place, on any machine: nothing is kept between draws. */
function mix(h${t}) { h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return h ^ (h >>> 16) }
function rnd(k${t}, i${t}) { return mix(mix(mix(seed + Math.imul(tick, 0x9e3779b1)) + Math.imul(k, 0x85ebca77)) ^ Math.imul(i, 0xc2b2ae3d)) >>> 1 }
function mixed(h${t}, v${t}) { return mix(h ^ Math.imul(v, 0x9e3779b1)) >>> 1 }
/* The whole part of a square root. */
function root(x${t}) { if (x < 2) return x; let a = x, b = (x >> 1) + 1; while (b < a) { a = b; b = (a + ((x / a) | 0)) >> 1 } return a }
`.trim()
export class JavaScript extends Language {
  readonly id: string = 'js'; readonly name: string = 'JavaScript'; readonly extension: string = 'js'; readonly how: string = 'node run.js'
  protected readonly ends = ''
  protected typed = ''
  protected real(x: Parameters<Language['expression']>[0]) { return this.expression(x) }
  protected operator(o: string) { return o === '&' ? '&&' : o === '|' ? '||' : o === '==' ? '===' : o === '!=' ? '!==' : o }
  protected call(name: string, xs: string[]) { return name === 'quotient' ? `((${xs[0]} / ${xs[1]}) | 0)` : name === 'real' ? xs[0] : ['min', 'max', 'abs', 'sqrt', 'exp'].includes(name) ? `Math.${name}(${xs.join(', ')})` : super.call(name, xs) }
  protected loop(as: string, to: string, body: string) { return `for (let ${as} = 0; ${as} < ${to}; ${as}++) {\n${tab(body)}\n}` }
  protected filled(name: string, length: string, value: string) { this.hoisted.push(`const ${name} = new ${this.kinds.get(name) === 'real' ? 'Float32Array' : 'Int32Array'}(${length})`); return `${name}.fill(${value})` }
  protected define(name: string, value: string, _: Kind) { return `let ${name} = ${value}` }
  private hoisted: string[] = []
  kernel(k: Kernel) { this.hoisted = []; return super.kernel(k) }
  protected function(name: string, body: string) { return `function ${name}() {\n${tab([...this.hoisted, body].join('\n'))}\n}` }
  file(run: Run) {
    const kernels = [...run.begin, ...run.passes]
    return `// ${run.title}\n${run.source.split('\n').map(x => `// ${x}`.trimEnd()).join('\n')}
const P = ${run.P}, W = ${run.W}, S = ${run.S}, WAYS = ${run.WAYS}, FINE = ${run.FINE ?? 1}, seed = ${run.seed}, ticks = ${run.ticks}
let tick = 0
function unpacked(text${this.typed && ': string'}, length${this.typed}) {
  const out = new Int32Array(length), xs = text.split(' ').map(Number); let i = 0
  for (let k = 0; k < xs.length; k += 2) for (let c = 0; c < xs[k + 1]; c++, i++) out[i] = xs[k] + (i >= W ? out[i - W] : 0)
  return out
}
${run.lists.map(l => `const ${l.name} = ${l.values ? `unpacked('${packed(l.values, run.W)}', ${l.length})` : `new Int32Array(${l.length})`}`).join('\n')}
${COUNTING(this.typed)}

${kernels.map(k => this.kernel(k)).join('\n\n')}

for (; tick < ticks; tick++) {
${kernels.map(k => `  ${k.name}()`).join('\n')}
}
let hash = 0
for (const list of [${run.hashed.join(', ')}]) for (const v of list) hash = mixed(hash, v)
const sum = (xs${this.typed && ': Int32Array'}) => xs.reduce((a, x) => a + x, 0)
console.log(JSON.stringify({ ticks, hash, ${run.counted.map(c => `${c}: sum(${c})`).join(', ')} }))
`
  }
}
export class TypeScript extends JavaScript {
  readonly id = 'ts'; readonly name = 'TypeScript'; readonly extension = 'ts'; readonly how = 'node run.ts'
  protected typed = ': number'
}

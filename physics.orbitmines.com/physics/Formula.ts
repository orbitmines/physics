// Space described with maths: `x^2 + y^2 < r0^2`, `z == sin(x)`, `exp(-r / 4)`. The same language the rules are written in,
// read by the same reader, over names a place has. What it becomes is made of those names and nothing else, so a formula
// that came from someone else can only ever be a formula.
import { read, line, walk, type Node } from '../ray/Program.ts'

/** What each function means, and that is all there are. */
const FUNCTIONS: Record<string, string> = {
  sin: 'Math.sin', cos: 'Math.cos', tan: 'Math.tan', asin: 'Math.asin', acos: 'Math.acos', atan: 'Math.atan', atan2: 'Math.atan2', sinh: 'Math.sinh', cosh: 'Math.cosh', tanh: 'Math.tanh',
  exp: 'Math.exp', log: 'Math.log', sqrt: 'Math.sqrt', abs: 'Math.abs', sign: 'Math.sign', floor: 'Math.floor', ceil: 'Math.ceil', round: 'Math.round', min: 'Math.min', max: 'Math.max', hypot: 'Math.hypot',
  mod: '$.mod', noise: '$.noise', random: '$.random', gauss: '$.gauss', step: '$.step', torus: '$.torus', box: '$.box', helix: '$.helix',
}
export const FUNCTION_NAMES = Object.keys(FUNCTIONS)
const CONSTANTS: Record<string, number> = { pi: Math.PI, π: Math.PI, tau: 2 * Math.PI, τ: 2 * Math.PI, e: Math.E, infinity: Infinity }
/** The names of a place. θ from the z axis (in a plane, from x), φ around it. */
export const PLACE = ['x', 'y', 'z', 'r', 'θ', 'φ', 't', 'i'] as const
const SAME: Record<string, string> = { theta: 'θ', phi: 'φ' }

// The three whole coordinates through murmur's fmix32 in turn, as the rules' draws are mixed (languages/JavaScript.ts `rnd`): one
// round of multiply and shift left the low bits of a whole grid unmixed, and the sign of random() leaned +.23 on 12³, +.14 on 24³.
const fmix = (h: number) => { h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return h ^ (h >>> 16) }
const hash = (a: number, b: number, c: number) => (fmix(fmix(fmix(Math.imul(a, 0x9e3779b1) ^ 0x2545f491) + Math.imul(b, 0x85ebca77)) ^ Math.imul(c, 0xc2b2ae3d)) >>> 0) / 4294967296
const soft = (t: number) => t * t * (3 - 2 * t)
const $ = {
  mod: (a: number, b: number) => ((a % b) + b) % b,
  random: (x: number, y = 0, z = 0) => hash(Math.round(x * 64), Math.round(y * 64), Math.round(z * 64)),
  noise: (x: number, y = 0, z = 0) => {
    const [i, j, k] = [x, y, z].map(Math.floor), [u, v, w] = [soft(x - i), soft(y - j), soft(z - k)], m = (a: number, b: number, t: number) => a + (b - a) * t
    return 2 * m(m(m(hash(i, j, k), hash(i + 1, j, k), u), m(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), m(m(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), m(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w) - 1
  },
  gauss: (x: number, s = 1) => Math.exp(-x * x / (2 * s * s)),
  step: (x: number) => x >= 0 ? 1 : 0,
  /** How far outside a ring of radius a and thickness b, round z. */
  torus: (x: number, y: number, z: number, a: number, b: number) => Math.hypot(Math.hypot(x, y) - a, z) - b,
  box: (x: number, y: number, z: number, a: number, b = a, c = b) => Math.max(Math.abs(x) - a, Math.abs(y) - b, Math.abs(z) - c),
  /** How far from a line wound round z: radius a, one turn every b. */
  helix: (x: number, y: number, z: number, a: number, b: number) => Math.hypot(x - a * Math.cos(2 * Math.PI * z / b), y - a * Math.sin(2 * Math.PI * z / b)),
}

export type Formula = { text: string, names: readonly string[], truth: boolean, of: (...values: number[]) => number }
const known = new Map<string, Formula>()
/**
 * A formula over these names, in this order. `==` holds within half a step, so that a surface or a curve has points on it;
 * between whole things (`i == 3`, `t % 2 == 0`) say it as you would.
 */
export function formula(text: string, names: readonly string[] = PLACE, near = 0.5): Formula {
  const key = `${names.join()}\n${near}\n${text}`; const had = known.get(key); if (had) return had
  if (text.length > 2000) throw new Error('A formula this long is not read')
  // `x²`, and a lone `=`, are written all the time.
  const x = read.expression(text.replace(/²/g, '^2').replace(/³/g, '^3').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/([^=<>!:])=(?!=)/g, '$1=='))
  const used = new Set<string>()
  const truth = (n: Node): boolean => n.construct === 'binary' ? ['&', '|', '==', '!=', '<', '>', '<=', '>='].includes(n.operator) : n.construct === 'unary' ? n.operator === '!' : n.construct === 'either' ? truth(n.yes) : n.construct === 'name' && (n.name === 'true' || n.name === 'false')
  const js = (n: Node): string => {
    switch (n.construct) {
      case 'number': return `(${n.value})`
      case 'name': {
        const name = names.includes(n.name) ? n.name : SAME[n.name] ?? n.name
        if (names.includes(name)) { used.add(name); return `_${names.indexOf(name)}` }
        if (Object.hasOwn(CONSTANTS, name)) return `(${CONSTANTS[name]})`
        if (name === 'true' || name === 'false') return name
        throw new Error(`Nothing here is called "${n.name}". There is ${names.join(', ')}`)
      }
      case 'call': case 'method': {
        const name = n.construct === 'call' && n.of.construct === 'name' ? n.of.name : ''
        if (!Object.hasOwn(FUNCTIONS, name)) throw new Error(`"${name || line(n)}" is not a function here. There is ${FUNCTION_NAMES.join(', ')}`)
        return `${FUNCTIONS[name]}(${n.arguments.map(js).join(',')})`
      }
      case 'unary': return n.operator === '√' ? `Math.sqrt(${js(n.operand)})` : `(${n.operator}${js(n.operand)})`
      case 'binary': {
        const [a, b] = [js(n.left), js(n.right)]
        if (n.operator === '^') return `Math.pow(${a},${b})`
        if (n.operator === '&') return `(${a}&&${b})`
        if (n.operator === '|') return `(${a}||${b})`
        if (n.operator === '%') return `$.mod(${a},${b})`
        const whole = [n.left, n.right].every(y => [...walk(y)].every(z => z.construct !== 'name' || ['i', 't', 'way', 'part'].includes(z.name)))
        if (n.operator === '==') return truth(n.left) || whole || !near ? `(${a}===${b})` : `(Math.abs((${a})-(${b}))<=${near})`
        if (n.operator === '!=') return truth(n.left) || whole || !near ? `(${a}!==${b})` : `(Math.abs((${a})-(${b}))>${near})`
        return `(${a}${n.operator}${b})`
      }
      case 'either': return `(${js(n.test)}?${js(n.yes)}:${js(n.no)})`
      default: throw new Error(`\`${line(n)}\` is not for a formula`)
    }
  }
  const made = new Function('$', `return (${names.map((_, i) => `_${i}`).join(',')})=>+(${js(x)})`)($) as Formula['of']
  const out: Formula = { text, names: [...used], truth: truth(x), of: made }
  if (known.size > 2000) known.clear(); known.set(key, out); return out
}
/** A place's names, for the point at x, y, z: θ and φ in the plane are one, the angle from x. */
export function place(x: number, y: number, z: number, flat: boolean, t = 0, i = 0): number[] {
  const r = Math.hypot(x, y, z), around = Math.atan2(y, x)
  return [x, y, z, r, flat ? around : r ? Math.acos(z / r) : 0, around, t, i]
}
/** The same formula, for a machine that only counts: what a source's timing may be. Null where it is not one. */
export function counting(text: string): string | null {
  const x = read.expression(text), ok = [...walk(x)].every(n => n.construct === 'number' ? Number.isInteger(n.value) : n.construct === 'name' ? n.name === 't' : n.construct === 'binary' && n.operator !== '/' && n.operator !== '^')
  const top = x.construct === 'binary' && ['&', '|', '==', '!=', '<', '>', '<=', '>='].includes(x.operator)
  const rename = (n: Node): Node => n.construct === 'name' ? { construct: 'name', name: 'tick' } : n.construct === 'binary' ? { ...n, left: rename(n.left), right: rename(n.right) } : n
  return ok && top ? line(rename(x)) : null
}

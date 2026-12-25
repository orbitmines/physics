// A language says how each construct of a kernel is written, as `gen/languages/*.ray` do: nothing about physics is in here,
// so a new one is one file. What differs is small on purpose: numbers, lists, `if`, a counted loop, and five functions.
import { line, read, type Node } from '../ray/Program.ts'
import type { Kernel } from '../physics/Kernel.ts'

export type Kind = 'whole' | 'real' | 'truth'
/** A whole run, to be written out: everything a program needs to give the same world by itself. */
export type Run = {
  title: string, source: string, P: number, W: number, S: number, WAYS: number, /** places to a step */ FINE?: number, seed: number, ticks: number
  /** The lists that start with something in them, and how long each is. */
  lists: { name: string, length: number, values?: Int32Array }[]
  begin: Kernel[], passes: Kernel[], hashed: string[], counted: string[]
}
const RANGE = (x: Node) => x.construct === 'method' && x.method === 'for' && x.receiver.construct === 'method' && x.receiver.method === 'range' && x.arguments[0]?.construct === 'lambda' ? { of: x.receiver.arguments[0], as: x.arguments[0].parameters[0], body: x.arguments[0].body } : undefined
const FILLED = (x: Node) => x.construct === 'method' && x.method === 'filled' ? { length: x.arguments[0], value: x.arguments[1] } : undefined

export abstract class Language {
  abstract readonly id: string
  abstract readonly name: string
  abstract readonly extension: string
  /** How the lines of a file are commented. */
  comment = '//'
  protected readonly ends: string = ';'
  /** Lists of numbers that are not whole. */
  reals: ReadonlySet<string> = new Set()
  protected kinds = new Map<string, Kind>()
  protected locals = new Set<string>()

  kind(x: Node): Kind {
    switch (x.construct) {
      case 'number': return Number.isInteger(x.value) ? 'whole' : 'real'
      case 'name': return this.kinds.get(x.name) ?? 'whole'
      case 'index': return x.target.construct === 'name' && (this.reals.has(x.target.name) || this.kinds.get(x.target.name) === 'real') ? 'real' : 'whole'
      case 'unary': return x.operator === '!' ? 'truth' : this.kind(x.operand)
      case 'binary': return ['&', '|', '==', '!=', '<', '>', '<=', '>='].includes(x.operator) ? 'truth' : [x.left, x.right].some(y => this.kind(y) === 'real') ? 'real' : 'whole'
      case 'either': return [x.yes, x.no].some(y => this.kind(y) === 'real') ? 'real' : this.kind(x.yes)
      case 'call': { const f = x.of.construct === 'name' ? x.of.name : ''; return ['min', 'max', 'abs'].includes(f) ? (x.arguments.some(y => this.kind(y) === 'real') ? 'real' : 'whole') : ['sqrt', 'exp', 'real'].includes(f) ? 'real' : 'whole' }
      default: return 'whole'
    }
  }
  /** Written as a number of that kind. */
  as(x: Node, kind: Kind): string { const own = this.kind(x); return kind === 'real' && own === 'whole' ? this.real(x) : this.expression(x) }
  protected real(x: Node): string { return x.construct === 'number' ? `${x.value}.0` : this.expression(x) }

  expression(x: Node): string {
    switch (x.construct) {
      case 'number': return x.value < 0 ? `(${x.value})` : String(x.value)
      case 'name': return this.named(x.name)
      case 'index': return x.target.construct === 'name' ? this.at(x.target.name, this.expression(x.index)) : this.no(x)
      case 'unary': return x.operator === '!' ? this.not(this.expression(x.operand)) : `(-${this.expression(x.operand)})`
      case 'either': { const k = this.kind(x); return this.either(this.expression(x.test), this.as(x.yes, k), this.as(x.no, k)) }
      case 'binary': {
        const o = x.operator, k: Kind = o === '&' || o === '|' ? 'truth' : [x.left, x.right].some(y => this.kind(y) === 'real') ? 'real' : 'whole'
        // A long sum (a field's meeting table adds K² terms) is written as a balanced tree, not a chain: a chain nests as deep as
        // it is long, and a graphics card's compiler stops at a depth.
        if (o === '+') { const terms: Node[] = []; let y: Node = x; while (y.construct === 'binary' && y.operator === '+') { terms.unshift(y.right); y = y.left } terms.unshift(y)
          if (terms.length > 16) { const kk: Kind = terms.some(t => this.kind(t) === 'real') ? 'real' : 'whole', tree = (a: number, b: number): string => b - a === 1 ? this.as(terms[a], kk) : `(${tree(a, (a + b) >> 1)} + ${tree((a + b) >> 1, b)})`; return tree(0, terms.length) } }
        return `(${this.as(x.left, k)} ${this.operator(o)} ${this.as(x.right, k)})`
      }
      case 'call': {
        if (x.of.construct !== 'name') return this.no(x)
        const k = this.kind(x); return this.call(x.of.name, x.arguments.map(y => ['min', 'max', 'abs', 'sqrt', 'exp'].includes((x.of as { name: string }).name) ? this.as(y, x.of.construct === 'name' && ['sqrt', 'exp'].includes(x.of.name) ? 'real' : k) : this.expression(y)))
      }
      default: return this.no(x)
    }
  }
  statement(x: Node): string {
    const range = RANGE(x)
    if (range) { this.kinds.set(range.as, 'whole'); return this.loop(range.as, this.expression(range.of), this.statement(range.body)) }
    switch (x.construct) {
      case 'block': return x.statements.map(s => this.statement(s)).filter(Boolean).join('\n')
      case 'number': return ''
      case 'define': {
        const filled = FILLED(x.value)
        if (filled) { this.kinds.set(x.name, this.kind(filled.value)); this.locals.add(x.name); return this.filled(x.name, this.expression(filled.length), this.expression(filled.value)) }
        const k = this.kind(x.value); this.kinds.set(x.name, k); return this.define(x.name, this.expression(x.value), k)
      }
      case 'assign': {
        const k = this.kind(x.target), v = x.value
        if (x.target.construct === 'index' && x.target.target.construct === 'name') {
          const name = x.target.target.name, at = this.expression(x.target.index), same = (y: Node) => line(y) === line(x.target)
          if (v.construct === 'binary' && '+-'.includes(v.operator) && same(v.left)) return this.add(name, at, this.as(v.right, k), v.operator)
          if (v.construct === 'call' && v.of.construct === 'name' && v.of.name === 'max' && same(v.arguments[0])) return this.most(name, at, this.as(v.arguments[1], k))
          return this.put(name, at, this.as(v, k))
        }
        return `${this.expression(x.target)} = ${this.as(v, k)}${this.ends}`
      }
      case 'if': return this.if(this.expression(x.test), this.statement(x.yes), x.no ? this.statement(x.no) : '')
      case 'while': return this.while(this.expression(x.test), this.statement(x.body))
      default: return this.no(x)
    }
  }
  protected no(x: Node): never { throw new Error(`${this.name} can't say \`${line(x)}\``) }

  // ---- What most languages write alike ----
  protected named(name: string) { return name }
  protected at(list: string, i: string) { return `${list}[${i}]` }
  protected put(list: string, i: string, v: string) { return `${this.at(list, i)} = ${v}${this.ends}` }
  protected add(list: string, i: string, v: string, operator: string) { return `${this.at(list, i)} ${operator}= ${v}${this.ends}` }
  protected most(list: string, i: string, v: string) { return this.put(list, i, this.call('max', [this.at(list, i), v])) }
  protected not(x: string) { return `!${x}` }
  protected either(test: string, yes: string, no: string) { return `(${test} ? ${yes} : ${no})` }
  protected operator(o: string) { return o === '&' ? '&&' : o === '|' ? '||' : o }
  protected call(name: string, xs: string[]) { return `${name}(${xs.join(', ')})` }
  protected if(test: string, yes: string, no: string) { return `if (${test}) {\n${tab(yes)}\n}${no ? ` else {\n${tab(no)}\n}` : ''}` }
  protected while(test: string, body: string) { return `while (${test}) {\n${tab(body)}\n}` }
  protected loop(as: string, to: string, body: string) { return `for (int ${as} = 0; ${as} < ${to}; ${as}++) {\n${tab(body)}\n}` }
  protected filled(name: string, length: string, value: string) { return `int ${name}[${length}]; for (int i_ = 0; i_ < ${length}; i_++) ${name}[i_] = ${value};` }
  protected define(name: string, value: string, kind: Kind) { return `${kind === 'real' ? 'float' : 'int'} ${name} = ${value};` }

  /** One kernel, as a function that goes over all of what it is over. */
  kernel(k: Kernel): string {
    this.kinds = new Map(); this.locals = new Set()
    const [as, to] = { points: ['n', 'P'], rays: ['r', 'P * W'], sources: ['s', 'S'] }[k.over]
    return this.function(k.name, this.loop(as, to, this.statement(k.body)))
  }
  protected abstract function(name: string, body: string): string
  /** The whole run as one file. */
  abstract file(run: Run): string
  /** How that file is run, where it is: shown beside it. */
  abstract readonly how: string
}
export const tab = (text: string) => text.split('\n').map(x => x && '  ' + x).join('\n')
export const program = read.program

/**
 * Lists as short text: how much each number differs from the one W places before it, and how often that repeats. A regular
 * space is mostly one number.
 */
export function packed(values: Int32Array, W: number): string {
  const out: number[] = []
  for (let i = 0; i < values.length; i++) {
    const d = values[i] - (i >= W ? values[i - W] : 0)
    if (out.length && out[out.length - 2] === d) out[out.length - 1]++; else out.push(d, 1)
  }
  return out.join(' ')
}
export function unpacked(text: string, length: number, W: number): Int32Array {
  const out = new Int32Array(length), xs = text.split(' ').map(Number); let i = 0
  for (let k = 0; k < xs.length; k += 2) for (let c = 0; c < xs[k + 1]; c++, i++) out[i] = xs[k] + (i >= W ? out[i - W] : 0)
  return out
}

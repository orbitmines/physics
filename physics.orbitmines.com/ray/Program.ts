// Programs are data. A Node is one construct of the language, named as `implementation/README.md` names it ("Programs are
// data": `method`, `member`, `binary`, `lambda`, …), so what is kept in the graph, drawn, run and translated here is what
// the .ray setup itself holds. `read` takes .ray text to it, `write` takes it back. Nothing here is syntax of its own: what
// the README does not have, this does not read.
export type Node =
  | { construct: 'number', value: number }
  | { construct: 'string', value: string }
  | { construct: 'name', name: string }
  | { construct: 'member', of: Node, name: string, maybe?: true }
  | { construct: 'call', of: Node, arguments: Node[] }
  | { construct: 'method', receiver: Node, method: string, arguments: Node[], maybe?: true }
  | { construct: 'index', target: Node, index: Node }
  | { construct: 'filter', target: Node, where: Node }
  | { construct: 'unary', operator: string, operand: Node }
  | { construct: 'binary', operator: string, left: Node, right: Node }
  | { construct: 'either', test: Node, yes: Node, no: Node }
  | { construct: 'list', items: Node[] }
  | { construct: 'lambda', parameters: string[], body: Node }
  | { construct: 'block', statements: Node[] }
  | { construct: 'if', test: Node, yes: Node, no?: Node, postfix?: true }
  | { construct: 'while', test: Node, body: Node }
  | { construct: 'define', name: string, type?: Node, value: Node }
  | { construct: 'assign', target: Node, value: Node }
  | { construct: 'return', value?: Node }

/** `rule /1 "Annihilation" | σ (x: 1 Edge{active}) => …`, as Theory.ray's `Rule` holds it. */
export type Rule = { id: string, name: string, rate?: string, parameter: string, over: string, single: boolean, where?: Node, body: Node }
/** `polarity: -1 | 1`: something a ray has beyond being there, and what it can be. `boolean` is 0 or 1. */
export type Field = { name: string, values: number[] }
/** `G: Theory = class { … }`, with what it adds to a ray's ends (`Boundary += { … }`). */
export type Theory = { name: string, fields: Field[], carried: string[], rules: Rule[] }

// ---- Reading ----
type Token = { kind: 'number' | 'name' | 'string' | 'id' | 'mark' | 'line' | 'end', text: string, at: number }
const MARKS = [':=', '=>', '==', '!=', '<=', '>=', '+=', '??', '?.', '(', ')', '[', ']', '{', '}', ',', '.', ':', ';', '?', '=', '<', '>', '+', '-', '*', '/', '%', '^', '&', '|', '!', '√', '~']
export class Unread extends Error {
  readonly at: number
  constructor(says: string, text: string, at: number) {
    const before = text.slice(0, at).split('\n')
    super(`${says}, on line ${before.length}: ${text.split('\n')[before.length - 1].trim()}`); this.at = at
  }
}
function tokens(text: string): Token[] {
  const out: Token[] = []
  let i = 0
  while (i < text.length) {
    const c = text[i], rest = text.slice(i)
    if (c === '\n') { out.push({ kind: 'line', text: '\n', at: i++ }); continue }
    if (/\s/.test(c)) { i++; continue }
    if (rest.startsWith('//')) { const e = text.indexOf('\n', i); i = e < 0 ? text.length : e; continue }
    if (rest.startsWith('/*')) { const e = text.indexOf('*/', i); if (e < 0) throw new Unread('A comment is not closed', text, i); i = e + 2; continue }
    let m: RegExpExecArray | null
    if ((m = /^(\d+(\.\d+)?|\.\d+)/.exec(rest))) { out.push({ kind: 'number', text: m[0], at: i }); i += m[0].length; continue }
    if (c === '"') { const e = text.indexOf('"', i + 1); if (e < 0) throw new Unread('A text is not closed', text, i); out.push({ kind: 'string', text: text.slice(i + 1, e), at: i }); i = e + 1; continue }
    // A rule's label: `/S.1` right after `rule`.
    if (c === '/' && out.at(-1)?.text === 'rule' && (m = /^\/[\w.+^*]+/.exec(rest))) { out.push({ kind: 'id', text: m[0], at: i }); i += m[0].length; continue }
    if ((m = /^[\p{L}_][\p{L}\p{N}\p{M}_]*/u.exec(rest))) { out.push({ kind: 'name', text: m[0], at: i }); i += m[0].length; continue }
    const mark = MARKS.find(x => rest.startsWith(x))
    if (!mark) throw new Unread(`"${c}" is not read`, text, i)
    out.push({ kind: 'mark', text: mark, at: i }); i += mark.length
  }
  out.push({ kind: 'end', text: '', at: text.length })
  return out
}
const LEVELS = [['|'], ['&'], ['==', '!=', '<', '>', '<=', '>='], ['??', '~'], ['+', '-'], ['*', '/', '%'], ['^']]
const DEEPEST = 200

class Reader {
  private i = 0
  private depth = 0
  private readonly all: Token[]
  private readonly text: string
  constructor(text: string) { this.text = text; this.all = tokens(text) }
  private get now() { return this.all[this.i] }
  /** The next that is no line end. */
  private peek(from = this.i) { let j = from; while (this.all[j].kind === 'line') j++; return j }
  private fail(says: string): never { throw new Unread(says, this.text, this.now.at) }
  is(text: string, over = false) {
    const j = over ? this.peek() : this.i, t = this.all[j]
    return (t.kind === 'mark' || t.kind === 'name') && t.text === text
  }
  take(text: string, over = false) { if (!this.is(text, over)) return false; this.i = (over ? this.peek() : this.i) + 1; return true }
  need(text: string, over = true) { if (!this.take(text, over)) this.fail(`Expected "${text}"`) }
  lines() { while (this.now.kind === 'line' || this.is(';')) this.i++ }
  get done() { return this.all[this.peek()].kind === 'end' }
  name(over = false) { if (over) this.lines(); if (this.now.kind !== 'name') this.fail('Expected a name'); return this.all[this.i++].text }

  expression(): Node {
    if (++this.depth > DEEPEST) this.fail('Nested too deep')
    try {
      const lambda = this.lambda(); if (lambda) return lambda
      const test = this.binary(0)
      if (!this.take('?', true)) return test
      const yes = this.expression(); this.need(':')
      return { construct: 'either', test, yes, no: this.expression() }
    } finally { this.depth-- }
  }
  private lambda(): Node | undefined {
    const start = this.i, parameters: string[] = []
    if (this.now.kind === 'name' && this.all[this.i + 1].text === '=>') parameters.push(this.name())
    else if (this.is('(')) {
      let j = this.i + 1
      while (this.all[j].kind === 'name') { parameters.push(this.all[j].text); j++; if (this.all[j].text === ',') j++ }
      if (this.all[j].text !== ')' || this.all[j + 1].text !== '=>') return
      this.i = j + 1
    } else return
    if (!this.take('=>')) { this.i = start; return }
    return { construct: 'lambda', parameters, body: this.body() }
  }
  body(): Node { return this.is('{', true) ? this.block() : this.statement() }
  private binary(level: number): Node {
    if (level === LEVELS.length) return this.unary()
    let left = this.binary(level + 1)
    for (;;) {
      // A line that opens with `&` or `|` goes on with the one before it.
      const next = this.all[level < 2 ? this.peek() : this.i], operator = LEVELS[level].find(x => next.kind === 'mark' && next.text === x)
      if (!operator) return left
      this.i = (level < 2 ? this.peek() : this.i) + 1; this.lines()
      left = { construct: 'binary', operator, left, right: this.binary(operator === '^' ? level : level + 1) }
    }
  }
  private unary(): Node {
    for (const operator of ['!', '-', '√']) if (this.take(operator)) {
      const operand = this.unary()
      return operator === '-' && operand.construct === 'number' ? { construct: 'number', value: -operand.value } : { construct: 'unary', operator, operand }
    }
    return this.postfix(this.primary())
  }
  private list(close: string): Node[] {
    const items: Node[] = []
    while (!this.is(close, true)) { this.lines(); items.push(this.expression()); if (!this.take(',', true)) break }
    this.need(close); return items
  }
  private primary(): Node {
    const t = this.now
    if (t.kind === 'number') { this.i++; return { construct: 'number', value: Number(t.text) } }
    if (t.kind === 'string') { this.i++; return { construct: 'string', value: t.text } }
    if (this.take('(')) { this.lines(); const x = this.expression(); this.need(')'); return x }
    if (this.take('[')) return { construct: 'list', items: this.list(']') }
    if (t.kind === 'name') { this.i++; return { construct: 'name', name: t.text } }
    return this.fail(t.kind === 'end' ? 'It ends too soon' : `"${t.text.trim() || 'the end of the line'}" is not expected here`)
  }
  private postfix(x: Node): Node {
    for (;;) {
      const over = this.all[this.peek()].text === '.' || this.all[this.peek()].text === '?.'
      if (over) {
        const maybe = this.is('?.', true) ? { maybe: true as const } : {}
        this.i = this.peek() + 1
        const name = this.name()
        // `s.choose("emit?")(exit)`: the named choice, asked.
        x = this.take('(') ? { construct: 'method', receiver: x, method: name, arguments: this.list(')'), ...maybe } : { construct: 'member', of: x, name, ...maybe }
      } else if (this.take('(')) x = { construct: 'call', of: x, arguments: this.list(')') }
      else if (this.take('[')) { x = { construct: 'index', target: x, index: this.expression() }; this.need(']') }
      // `Edge{active}`, with nothing between; `W {` opens a block.
      else if (this.is('{') && this.now.at === this.all[this.i - 1].at + this.all[this.i - 1].text.length && x.construct === 'name' && /^\p{Lu}/u.test(x.name)) { this.i++; x = { construct: 'filter', target: x, where: this.expression() }; this.need('}') }
      else return x
    }
  }

  block(): Node {
    this.need('{'); const statements: Node[] = []
    for (;;) {
      this.lines(); if (this.take('}')) return { construct: 'block', statements }
      if (this.done) this.fail('A "{" is not closed')
      statements.push(this.statement())
    }
  }
  statement(): Node {
    if (++this.depth > DEEPEST) this.fail('Nested too deep')
    try {
      this.lines()
      let x: Node
      if (this.take('if') || this.is('unless')) {
        const not = this.take('unless'), test = this.expression(), yes = this.body()
        let no: Node | undefined
        if (this.is('elsif', true)) { this.i = this.peek(); this.all[this.i] = { ...this.now, text: 'if' }; no = this.statement() }
        else if (this.take('else', true)) no = this.body()
        return { construct: 'if', test: not ? { construct: 'unary', operator: '!', operand: test } : test, yes, ...(no ? { no } : {}) }
      }
      if (this.take('while')) { const test = this.expression(); return { construct: 'while', test, body: this.body() } }
      if (this.take('return')) x = { construct: 'return', ...(this.now.kind === 'line' || this.is('}') || this.is('if') || this.done ? {} : { value: this.expression() }) }
      else {
        const start = this.i
        if (this.now.kind === 'name' && (this.all[this.i + 1].text === ':=' || this.all[this.i + 1].text === ':')) {
          const name = this.name()
          if (this.take(':=')) { this.lines(); x = { construct: 'define', name, value: this.expression() } }
          else { this.need(':'); const type = this.binary(0); this.need('='); this.lines(); x = { construct: 'define', name, type, value: this.expression() } }
        } else {
          this.i = start; x = this.expression()
          if (this.take('=')) { this.lines(); x = { construct: 'assign', target: x, value: this.expression() } }
        }
      }
      if (this.take('if')) x = { construct: 'if', test: this.expression(), yes: x, postfix: true }
      else if (this.take('unless')) x = { construct: 'if', test: { construct: 'unary', operator: '!', operand: this.expression() }, yes: x, postfix: true }
      return x
    } finally { this.depth-- }
  }

  rule(): Rule {
    this.lines(); this.need('rule')
    if (this.now.kind !== 'id') this.fail('A rule has a label, `/1`')
    const id = this.all[this.i++].text, name = (this.now as Token).kind === 'string' ? this.all[this.i++].text : id
    const rate = this.take('|') ? this.name() : undefined
    this.need('(')
    let parameter = 'x', over = 'World', single = false, where: Node | undefined
    if (!this.is(')')) {
      parameter = this.name(); this.need(':')
      if ((this.now as Token).kind === 'number') { if (this.now.text !== '1') this.fail('Only `1` of something'); this.i++; single = true }
      const type = this.postfix({ construct: 'name', name: this.name() })
      if (type.construct === 'name') over = type.name
      else if (type.construct === 'filter' && type.target.construct === 'name') { over = type.target.name; where = type.where }
      else this.fail('What a rule is about is a kind of thing: `Edge{active}`')
    }
    this.need(')'); this.need('=>')
    return { id, name, ...(rate ? { rate } : {}), parameter, over, single, ...(where ? { where } : {}), body: this.body() }
  }
  theory(): Theory {
    const theory: Theory = { name: 'Theory', fields: [], carried: [], rules: [] }
    while (!this.done) {
      const name = this.name(true)
      if (this.take('+=')) {
        if (name !== 'Boundary') this.fail('Only `Boundary += { }` adds to what a ray has')
        this.need('{')
        for (this.lines(); !this.take('}'); this.lines()) { const field = this.name(); this.need(':'); theory.fields.push({ name: field, values: this.values(this.binary(0)) }) }
        continue
      }
      this.need(':'); this.need('Theory'); this.need('='); this.need('class'); this.need('{')
      theory.name = name
      for (this.lines(); !this.take('}'); this.lines()) {
        if (this.is('rule')) { theory.rules.push(this.rule()); continue }
        const x = this.statement()
        const field = x.construct === 'assign' && x.target.construct === 'name' ? x.target.name : ''
        if (field === 'name' && x.construct === 'assign' && x.value.construct === 'string') theory.name = x.value.value
        else if (field === 'carried' && x.construct === 'assign' && x.value.construct === 'list') theory.carried = x.value.items.map(i => i.construct === 'string' ? i.value : this.fail('`carried` names fields'))
        else this.fail('A theory has a name, what it carries, and rules')
      }
    }
    return theory
  }
  private values(type: Node): number[] {
    if (type.construct === 'name' && type.name === 'boolean') return [0, 1]
    if (type.construct === 'number') return [type.value]
    if (type.construct === 'binary' && type.operator === '|') return [...this.values(type.left), ...this.values(type.right)]
    return this.fail('What a ray has is `boolean`, or some of a few numbers: `-1 | 1`')
  }
}
const whole = <T>(text: string, read: (r: Reader) => T): T => {
  if (text.length > 100_000) throw new Error('Too long to read')
  const r = new Reader(text), x = read(r); r.lines()
  if (!r.done) r.need('the end'); return x
}
export const read = {
  expression: (text: string) => whole(text, r => { r.lines(); return r.expression() }),
  program: (text: string) => whole(text, r => { const statements: Node[] = []; for (r.lines(); !r.done; r.lines()) statements.push(r.statement()); return { construct: 'block', statements } as Node }),
  rule: (text: string) => whole(text, r => r.rule()),
  theory: (text: string) => whole(text, r => r.theory()),
}

// ---- Writing ----
const level = (x: Node) => x.construct === 'binary' ? LEVELS.findIndex(l => l.includes(x.operator)) : x.construct === 'either' || x.construct === 'lambda' ? -1 : 9
const inside = (x: Node, above: number) => level(x) < above ? `(${line(x)})` : line(x)
const indent = (text: string) => text.split('\n').map(x => x && '  ' + x).join('\n')
export function line(x: Node): string {
  switch (x.construct) {
    case 'number': return String(x.value)
    case 'string': return `"${x.value}"`
    case 'name': return x.name
    case 'member': return `${inside(x.of, 9)}${x.maybe ? '?' : ''}.${x.name}`
    case 'method': return `${inside(x.receiver, 9)}${x.maybe ? '?' : ''}.${x.method}(${x.arguments.map(line).join(', ')})`
    case 'call': return `${inside(x.of, 9)}(${x.arguments.map(line).join(', ')})`
    case 'index': return `${inside(x.target, 9)}[${line(x.index)}]`
    case 'filter': return `${line(x.target)}{${line(x.where)}}`
    case 'unary': return `${x.operator}${inside(x.operand, 8)}`
    case 'binary': { const l = level(x); return `${inside(x.left, x.operator === '^' ? l + 1 : l)} ${x.operator} ${inside(x.right, x.operator === '^' ? l : l + 1)}` }
    case 'either': return `${inside(x.test, 0)} ? ${inside(x.yes, 0)} : ${line(x.no)}`
    case 'list': return `[${x.items.map(line).join(', ')}]`
    case 'lambda': return `${x.parameters.length === 1 ? x.parameters[0] : `(${x.parameters.join(', ')})`} => ${line(x.body)}`
    case 'block': return x.statements.length ? `{\n${indent(x.statements.map(line).join('\n'))}\n}` : '{ }'
    case 'if': {
      const not = x.test.construct === 'unary' && x.test.operator === '!', test = not && x.test.construct === 'unary' ? line(x.test.operand) : line(x.test), word = not ? 'unless' : 'if'
      // A postfix is only ever `if`: Ray has no postfix `unless` (implementation/README.md).
      if (x.postfix) return not ? `${line(x.yes)} if !(${test})` : `${line(x.yes)} if ${test}`
      return `${word} ${test} ${line(x.yes)}${x.no ? ` ${x.no.construct === 'if' && !x.no.postfix && line(x.no).startsWith('if') ? 'els' + line(x.no) : `else ${line(x.no)}`}` : ''}`
    }
    case 'while': return `while ${line(x.test)} ${line(x.body)}`
    case 'define': return x.type ? `${x.name}: ${line(x.type)} = ${line(x.value)}` : `${x.name} := ${line(x.value)}`
    case 'assign': return `${line(x.target)} = ${line(x.value)}`
    case 'return': return x.value ? `return ${line(x.value)}` : 'return'
  }
}
const type = (f: Field) => f.values.length === 2 && f.values.includes(0) && f.values.includes(1) ? 'boolean' : f.values.join(' | ')
export const write = {
  expression: line,
  rule: (r: Rule) => `rule ${r.id} "${r.name}"${r.rate ? ` | ${r.rate}` : ''} (${r.over === 'World' ? '' : `${r.parameter}: ${r.single ? '1 ' : ''}${r.over}${r.where ? `{${line(r.where)}}` : ''}`}) => ${line(r.body)}`,
  theory: (t: Theory) => {
    const as = /^[\p{L}_][\p{L}\p{N}_]*$/u.test(t.name) ? t.name : t.name.replace(/[^\p{L}\p{N}]+/gu, '_')
    return (t.fields.length ? `Boundary += {\n${t.fields.map(f => `  ${f.name}: ${type(f)}`).join('\n')}\n}\n\n` : '')
      + `${as}: Theory = class {\n  name = "${t.name}"\n${t.carried.length ? `  carried = [${t.carried.map(x => `"${x}"`).join(', ')}]\n` : ''}\n${t.rules.map(r => indent(write.rule(r))).join('\n\n')}\n}\n`
  },
}

/** Every node of a program, the outermost first. */
export function* walk(x: Node): Generator<Node> {
  yield x
  for (const v of Object.values(x)) for (const y of Array.isArray(v) ? v : [v]) if (y && typeof y === 'object' && 'construct' in y) yield* walk(y as Node)
}

/*
 * A RULE AS A PICTURE OF A PATCH OF SPACE, BEFORE AND AFTER. What a rule is about (a ray, two rays meeting, a point, the edge of
 * a body, a body) decides the patch: a few points on a line, the ways between them, the ways out of a point. Every place the
 * rule speaks of (`x.initial.ray`, `a.behind`, `x.ray.steps`) is somewhere on that patch; what it asks is drawn before, what it
 * does is drawn after. The rule itself stays as Ray (its program); the picture is read off it here, and every change made on
 * the picture is a change to that program. What the picture can't show yet is kept as it is written and listed beside it, so
 * a rule is never changed by being drawn.
 */
import { line, read, walk, type Node, type Rule, type Theory } from '../ray/Program.ts'

export type About = 'ray' | 'meeting' | 'point' | 'end' | 'body' | 'world'
export const ABOUT: Record<string, About> = { Ray: 'ray', Edge: 'meeting', Vertex: 'point', Boundary: 'end', Source: 'body', World: 'world' }
export const OVER: Record<About, string> = { ray: 'Ray', meeting: 'Edge', point: 'Vertex', end: 'Boundary', body: 'Source', world: 'World' }
export const SAY: Record<About, string> = { ray: 'a ray', meeting: 'two rays meeting', point: 'a point', end: 'the edge of a body', body: 'a body', world: 'the whole world' }

/** A place on the patch, as the words that reach it from what the rule is about (`x` there). */
export type Place = string
export type Value =
  | { is: 'number', n: number } | { is: 'as', place: Place, field: string } | { is: 'told', field: string }
  | { is: 'choice', weights: number[], values: Value[] } | { is: 'written', text: string }
/** What is done to a place: one line of the rule, read. */
export type Effect =
  | { do: 'light' | 'dark' | 'settle' | 'unfold' | 'grow' | 'trade' | 'lights_around' | 'move' }
  | { do: 'fold', into: Place }
  | { do: 'set', field: string, value: Value, each?: boolean }
  | { do: 'go', to: Goes }
  /** The body gives up the momentum of what it sent along that ray: `s.momentum = s.momentum - x.ray.along`. */
  | { do: 'recoil', by: Place }
  | { do: 'written', text: string }
export type Goes = { to: Place } | { test: string, yes: Goes, no: Goes }
/** One line: where, what, and only if. `at` is where it stands in the program: the case's statements, by index. */
export type Done = { place: Place, effect: Effect, only?: string, at: number[] }
/** The lines of one case: all of them, or those under `if … { } else { }`. */
export type Case = { when: string | null, path: number[], done: Done[] }
export type Patch = { about: About, one: boolean, name: string, needs: string[], cases: Case[], names: Record<string, Place> }

const statements = (n: Node): Node[] => n.construct === 'block' ? n.statements : [n]
/** Where an expression leads, with names written out: `a.behind` → `x.initial.ray.behind`. */
function placeOf(n: Node, names: Record<string, Place>): Place | null {
  if (n.construct === 'name') return names[n.name] ?? null
  if (n.construct === 'member') { const of = placeOf(n.of, names); return of === null ? null : `${of}.${n.name}` }
  return null
}
function valueOf(n: Node, names: Record<string, Place>, values: Record<string, Value>): Value {
  if (n.construct === 'number') return { is: 'number', n: n.value }
  if (n.construct === 'unary' && n.operator === '-' && n.operand.construct === 'number') return { is: 'number', n: -n.operand.value }
  if (n.construct === 'name' && values[n.name]) return values[n.name]
  if (n.construct === 'member') { const p = placeOf(n.of, names); if (p !== null) return { is: 'as', place: p, field: n.name } }
  // `x.vertex.source.choose("polarity")(x.ray.exit)`: what the body was told for that way.
  if (n.construct === 'call' && n.of.construct === 'method' && n.of.method === 'choose' && n.of.arguments[0]?.construct === 'string') return { is: 'told', field: n.of.arguments[0].value }
  if (n.construct === 'call' && n.of.construct === 'name' && n.of.name === 'draw' && n.arguments.length === 2 && n.arguments.every(a => a.construct === 'list')) {
    const [w, v] = n.arguments as { construct: 'list', items: Node[] }[]; return { is: 'choice', weights: w.items.map(x => valueOf(x, names, values)).map(x => x.is === 'number' ? x.n : 1), values: v.items.map(x => valueOf(x, names, values)) }
  }
  return { is: 'written', text: line(n) }
}
function goesOf(n: Node, names: Record<string, Place>): Goes | null {
  if (n.construct === 'either') { const yes = goesOf(n.yes, names), no = goesOf(n.no, names); return yes && no ? { test: line(n.test), yes, no } : null }
  const p = placeOf(n, names); return p === null ? null : { to: p }
}
const SIMPLE: Record<string, Effect['do']> = { activate: 'light', deactivate: 'dark', settle: 'settle', unfold: 'unfold', grow: 'grow', trade: 'trade', lights_around: 'lights_around', move: 'move' }

/** The picture of a rule: what it is about, what it needs, and for each case what it does where. */
export function patch(rule: Rule): Patch {
  const about = ABOUT[rule.over] ?? 'world', names: Record<string, Place> = rule.over === 'World' ? {} : { [rule.parameter]: 'x' }, values: Record<string, Value> = {}
  const needs = rule.where ? splitAnd(rule.where) : [], cases: Case[] = []
  const walkCase = (body: Node[], when: string | null, path: number[]) => {
    const done: Done[] = []; cases.push({ when, path, done })
    body.forEach((s, i) => {
      const at = [...path, i], one = readOne(s, names, values)
      if (one === 'name') return
      if (one) { done.push({ ...one, at }); return }
      if (s.construct === 'if' && !s.postfix && s.yes) {
        walkCase(statements(s.yes), line(s.test), [...at, 0])
        if (s.no) walkCase(statements(s.no), `not ${line(s.test)}`, [...at, 1])
        return
      }
      done.push({ place: '', effect: { do: 'written', text: line(s) }, at })
    })
  }
  walkCase(statements(rule.body), null, [])
  return { about, one: rule.single, name: rule.parameter, needs, cases, names: { ...names } }
}
/** One statement as an effect on a place; `name` where it only names a place (or a value) for the lines after it. */
function readOne(s: Node, names: Record<string, Place>, values: Record<string, Value>): Omit<Done, 'at'> | 'name' | null {
  if (s.construct === 'define') { const p = placeOf(s.value, names); if (p !== null) { names[s.name] = p; return 'name' } values[s.name] = valueOf(s.value, names, values); return 'name' }
  if (s.construct === 'if' && s.postfix && s.yes) { const x = readOne(s.yes, names, values); return x && x !== 'name' ? { ...x, only: line(s.test) } : null }
  // `a.deactivate`, `x.rays.each.activate`: a word with nothing given is written without brackets.
  if (s.construct === 'member' && SIMPLE[s.name]) { const p = placeOf(s.of, names); if (p !== null) return { place: p.replace(/\.each$/, ''), effect: { do: SIMPLE[s.name] } as Effect } }
  if (s.construct === 'method') {
    const p = placeOf(s.receiver, names)
    if (p !== null && !s.arguments.length && SIMPLE[s.method]) return { place: p.replace(/\.each$/, ''), effect: { do: SIMPLE[s.method] } as Effect }
    if (p !== null && s.method === 'fold' && s.arguments.length === 1) { const into = placeOf(s.arguments[0], names); if (into !== null) return { place: p, effect: { do: 'fold', into } } }
    if (p !== null && s.method === 'hand' && s.arguments.length === 1) { const to = goesOf(s.arguments[0], names); if (to) return { place: p, effect: { do: 'go', to } } }
    // `x.rays.for(r => r.polarity = …)`: each its own.
    if (p !== null && s.method === 'for' && s.arguments[0]?.construct === 'lambda') { const l = s.arguments[0], b = l.body; if (b.construct === 'assign' && b.target.construct === 'member' && b.target.of.construct === 'name' && b.target.of.name === l.parameters[0]) return { place: p, effect: { do: 'set', field: b.target.name, value: valueOf(b.value, names, values), each: true } } }
  }
  if (s.construct === 'assign' && s.target.construct === 'member') {
    const p = placeOf(s.target.of, names)
    const v = s.value
    if (p !== null && s.target.name === 'momentum' && v.construct === 'binary' && v.operator === '-' && v.left.construct === 'member' && v.left.name === 'momentum' && placeOf(v.left.of, names) === p && v.right.construct === 'member' && v.right.name === 'along') { const by = placeOf(v.right.of, names); if (by !== null) return { place: p, effect: { do: 'recoil', by } } }
    // Any other sum kept (`s.momentum = s.momentum + …`) is not a value set: written.
    if (p !== null && ![...walk(s.value)].some(x => x.construct === 'member' && x.name === (s.target as { name: string }).name)) return { place: p.replace(/\.each$/, ''), effect: { do: 'set', field: s.target.name, value: valueOf(s.value, names, values) } }
  }
  return null
}
const splitAnd = (n: Node): string[] => n.construct === 'binary' && n.operator === '&' ? [...splitAnd(n.left), ...splitAnd(n.right)] : [line(n)]

// ---- Changing it: every change is a change to the program ----
const stmt = (text: string): Node => (read.program(text) as { construct: 'block', statements: Node[] }).statements[0]
/** The words for a place, using the names the rule gave (`a.behind` rather than `x.initial.ray.behind`). */
export function words(p: Patch, place: Place): string {
  if (place === 'x') return p.name
  let best = '', name = ''; for (const [n, q] of Object.entries(p.names)) if (q !== 'x' && (place === q || place.startsWith(q + '.')) && q.length > best.length) { best = q; name = n }
  return best ? name + place.slice(best.length) : p.name + place.slice(1)
}
/** The lines of the case at `path`: `[i, 0]` the `yes` of the `if` at i, `[i, 1]` its `no`, and so on inward. */
function bodyAt(list: Node[], path: number[]): Node[] {
  if (!path.length) return list; const s = list[path[0]]; if (s?.construct !== 'if' || !s.yes) return list
  return bodyAt(statements(path[1] ? s.no ?? { construct: 'block', statements: [] } : s.yes), path.slice(2))
}
/** The same lines, with the case at `path` made `next`. */
function putAt(list: Node[], path: number[], next: Node[]): Node[] {
  if (!path.length) return next; const s = structuredClone(list[path[0]]) as Extract<Node, { construct: 'if' }>
  const inner = putAt(statements(path[1] ? s.no ?? { construct: 'block', statements: [] } : s.yes), path.slice(2), next), b: Node = { construct: 'block', statements: inner }
  if (path[1]) s.no = b; else s.yes = b
  return list.map((x, i) => i === path[0] ? s : x)
}
/** The rule with one case's lines changed: those matching `drop` taken out, `add` put at the end. */
export function change(rule: Rule, casePath: number[], drop: (d: Done) => boolean, add: string[]): Rule {
  const p = patch(rule), c = p.cases.find(x => same(x.path, casePath)) ?? p.cases[0], top = statements(rule.body)
  const gone = new Set(c.done.filter(drop).map(d => d.at.at(-1)!)), list = bodyAt(top, c.path).filter((_, i) => !gone.has(i))
  const next = putAt(top, c.path, [...list, ...add.map(stmt)])
  // A rule of one line stays one line (`=> x.hand(x.turns)`), as it was written.
  return { ...rule, body: next.length === 1 && rule.body.construct !== 'block' && next[0].construct !== 'define' ? next[0] : { construct: 'block', statements: next } }
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
export const valueText = (v: Value, p: Patch): string => v.is === 'number' ? String(v.n) : v.is === 'as' ? `${words(p, v.place)}.${v.field}` : v.is === 'told' ? `x.vertex.source.choose("${v.field}")(x.ray.exit)` : v.is === 'choice' ? `draw([${v.weights.join(', ')}], [${v.values.map(x => valueText(x, p)).join(', ')}])` : v.text
const goesText = (g: Goes, p: Patch): string => 'to' in g ? words(p, g.to) : `${g.test} ? ${goesText(g.yes, p)} : ${goesText(g.no, p)}`

/** What a ray on a place does after: lit, dark, or as it was. */
export function lit(rule: Rule, c: number[], place: Place, to: 'light' | 'dark' | 'same'): Rule {
  const p = patch(rule); return change(rule, c, d => d.place === place && (d.effect.do === 'light' || d.effect.do === 'dark'), to === 'same' ? [] : [`${words(p, place)}${place.endsWith('.rays') ? '.each' : ''}.${to === 'light' ? 'activate' : 'deactivate'}`])
}
/** A field of a ray after: a number, the same as another's, what the body was told, a choice, or as it was. */
export function setField(rule: Rule, c: number[], place: Place, field: string, value: Value | null, each = false): Rule {
  const p = patch(rule), w = words(p, place)
  return change(rule, c, d => d.place === place && d.effect.do === 'set' && d.effect.field === field, value === null ? [] : [place.endsWith('.rays') ? (each ? `${w}.for(r => r.${field} = ${valueText(value, p)})` : `${w}.each.${field} = ${valueText(value, p)}`) : `${w}.${field} = ${valueText(value, p)}`])
}
/** Something the place does, on or off: settle, unfold, grow, trade, lights_around, move. `only`: under this condition. */
export function toggle(rule: Rule, c: number[], place: Place, what: 'settle' | 'unfold' | 'grow' | 'trade' | 'lights_around' | 'move', on: boolean, only?: string): Rule {
  const p = patch(rule), WORD = { settle: 'settle', unfold: 'unfold', grow: 'grow', trade: 'trade', lights_around: 'lights_around', move: 'move' }[what]
  return change(rule, c, d => d.place === place && d.effect.do === what, on ? [`${words(p, place)}.${WORD}${only ? ` if ${only}` : ''}`] : [])
}
/** One point folded into another, or no fold. */
export function fold(rule: Rule, c: number[], from: Place | null, into?: Place): Rule {
  const p = patch(rule); return change(rule, c, d => d.effect.do === 'fold', from && into ? [`${words(p, from)}.fold(${words(p, into)})`] : [])
}
/** Where the ray goes: to one place, or one of two by a test. */
export function go(rule: Rule, c: number[], place: Place, to: Goes | null): Rule {
  const p = patch(rule); return change(rule, c, d => d.place === place && d.effect.do === 'go', to ? [`${words(p, place)}.hand(${goesText(to, p)})`] : [])
}
/** What it needs, before: the words of `{…}`, each on or off. */
export function need(rule: Rule, word: string, on: boolean): Rule {
  const now = rule.where ? splitAnd(rule.where) : [], next = on ? [...now.filter(w => w !== word && w !== `!${word}` && w !== `!(${word})`), word] : now.filter(w => w !== word)
  const r = { ...rule }; if (next.length) r.where = read.expression(next.join(' & ')); else delete r.where; return r
}
/** What it is about: another kind of thing, its lines kept (those that no longer read say so when it is tried). */
export function about(rule: Rule, a: About): Rule { const r: Rule = { ...rule, over: OVER[a], single: a === 'meeting' || a === 'end' }; delete r.where; return r }
/** A case of its own: the lines after it only where `test` holds, the rest otherwise. */
export function split(rule: Rule, test: string): Rule {
  const list = statements(rule.body), keep = list.filter(s => s.construct === 'define'), rest = list.filter(s => s.construct !== 'define')
  return { ...rule, body: { construct: 'block', statements: [...keep, { construct: 'if', test: read.expression(test), yes: { construct: 'block', statements: rest }, no: { construct: 'block', statements: rest.map(x => structuredClone(x)) } }] } }
}
/** The kinds of field a theory gives rays, for the wheel. */
export const fields = (t: Theory) => t.fields.map(f => f.name)
/** The body gives up, or no longer gives up, the momentum of what it sends along `by`. */
export function recoil(rule: Rule, c: number[], body: Place, by: Place, on: boolean): Rule {
  const p = patch(rule), b = words(p, body); return change(rule, c, d => d.place === body && d.effect.do === 'recoil', on ? [`${b}.momentum = ${b}.momentum - ${words(p, by)}.along`] : [])
}

/*
 * A RULE, DRAWN AND CHANGED AS A PICTURE (session/Patch.ts), in the same drawing as the rule cards: points, rays coloured by
 * their sign, a hook where a ray turns back, a hollow point where one folded and its count on the point it went into. Each case
 * of the rule (`if … else`) is a row, before → after. There are no words to set: click a ray, after, to light it or put it out;
 * right click any part for everything it can be (a wheel of icons, each named as it is pointed at); right click the empty space
 * for what the rule is about and its cases; drag a point onto another to fold it; drag the ray onto a way for where it goes.
 * What can happen more than one way is drawn faint, with its share. Every change is a change to the rule's Ray, on the right.
 */
import { useMemo, useRef, useState } from 'react'
import type { Value as GraphValue } from '../ray/Graph.ts'
import { write, type Rule, type Theory } from '../ray/Program.ts'
import { patch, lit, setField, toggle, fold, go, need, about, split, recoil, SAY, type About, type Place, type Done, type Value, type Goes, type Case, type Patch } from '../session/Patch.ts'
import { WORDS } from '../physics/Kernel.ts'
import { Dial, type DialItem } from './Flow.tsx'
import { Dot, Ray } from './parts.tsx'
import type { Link } from './Link.ts'
import { tried } from './Rules.tsx'

type Kind = 'way' | 'point' | 'end' | 'body' | 'ways'
/** A place on the patch: where it is drawn, and the name it is said by when pointed at. */
type Part = { place: Place, kind: Kind, at: [number, number], dir?: number, name: string }
const S = 56, R = Math.PI
/** Where each place a rule may speak of is drawn, for each kind of thing a rule is about; `deco` are the points around it. */
const LAYOUT: Record<About, { parts: Part[], deco: [number, number][] }> = {
  meeting: { deco: [[-1, 0], [2, 0]], parts: [
    { place: 'x.initial.ray.vertex', kind: 'point', at: [0, 0], name: 'a’s point' }, { place: 'x.terminal.ray.vertex', kind: 'point', at: [1, 0], name: 'b’s point' },
    { place: 'x.initial.ray', kind: 'way', at: [0, 0], dir: 0, name: 'a' }, { place: 'x.terminal.ray', kind: 'way', at: [1, 0], dir: R, name: 'b' },
    { place: 'x.initial.ray.behind', kind: 'way', at: [0, 0], dir: R, name: 'the ray behind a' }, { place: 'x.terminal.ray.behind', kind: 'way', at: [1, 0], dir: 0, name: 'the ray behind b' },
    { place: 'x.initial.ray.behind.leaving', kind: 'end', at: [-.5, -.42], name: 'the edge behind a' }, { place: 'x.terminal.ray.behind.leaving', kind: 'end', at: [1.5, -.42], name: 'the edge behind b' },
    { place: 'x.initial.ray.leaving', kind: 'end', at: [.5, -.42], name: 'the edge between them' },
  ] },
  ray: { deco: [[2, 0], [1, -1], [1, 1]], parts: [
    { place: 'x.vertex', kind: 'point', at: [0, 0], name: 'its point' }, { place: 'x.steps.vertex', kind: 'point', at: [1, 0], name: 'the next point' }, { place: 'x.behind.steps.vertex', kind: 'point', at: [-1, 0], name: 'the point behind' },
    { place: 'x', kind: 'way', at: [0, 0], dir: 0, name: 'the ray' }, { place: 'x.behind', kind: 'way', at: [0, 0], dir: R, name: 'the ray behind it' },
    { place: 'x.facing', kind: 'way', at: [1, 0], dir: R, name: 'the ray facing it' }, { place: 'x.steps', kind: 'way', at: [1, 0], dir: 0, name: 'straight on' },
    { place: 'x.turns', kind: 'way', at: [1, 0], dir: -R / 2, name: 'turned, by the folds' }, { place: 'x.keeps', kind: 'way', at: [1, 0], dir: R / 2, name: 'heading kept, by the folds' },
    { place: 'x.steered.steps', kind: 'way', at: [1, 0], dir: -R / 4, name: 'steered by the field' }, { place: 'x.behind.steps', kind: 'way', at: [-1, 0], dir: R, name: 'back the way it came' },
    { place: 'x.leaving', kind: 'end', at: [.5, -.42], name: 'the edge it leaves by' },
  ] },
  point: { deco: [[1, 0], [-1, 0], [0, 1], [0, -1]], parts: [{ place: 'x', kind: 'point', at: [0, 0], name: 'the point' }, { place: 'x.rays', kind: 'ways', at: [0, 0], name: 'its ways' }] },
  end: { deco: [[2, 0]], parts: [
    { place: 'x.vertex.source', kind: 'body', at: [0, 0], name: 'the body' }, { place: 'x.vertex', kind: 'point', at: [0, 0], name: 'its point' }, { place: 'x.ray.steps.vertex', kind: 'point', at: [1, 0], name: 'the next point' },
    { place: 'x.ray', kind: 'way', at: [0, 0], dir: 0, name: 'the way it lights' }, { place: 'x.ray.steps', kind: 'way', at: [1, 0], dir: 0, name: 'a step on' },
  ] },
  body: { deco: [[1, 0], [-1, 0]], parts: [{ place: 'x', kind: 'body', at: [0, 0], name: 'the body' }, { place: 'x.vertex', kind: 'point', at: [0, 0], name: 'its point' }] },
  world: { deco: [], parts: [] },
}
const ABOUT_ICON: Record<About, string> = { ray: 'rule', meeting: 'join', point: 'light', end: 'out', body: 'body', world: 'space' }
const ABOUTS: About[] = ['ray', 'meeting', 'point', 'end', 'body']
const NAME = (f: string) => f === 'polarity' ? 'Sign' : f[0].toUpperCase() + f.slice(1)
const show = (f: string, x: number) => f === 'polarity' || f === 'charge' ? (x > 0 ? '+' : x < 0 ? '−' : '0') : String(x)
/** A share as it is said: ½, ⅓, ¼, or a percentage. */
const share = (f: number) => ({ '0.5': '½', '0.333': '⅓', '0.667': '⅔', '0.25': '¼', '0.75': '¾' } as Record<string, string>)[String(Math.round(f * 1000) / 1000)] ?? `${Math.round(f * 100)}%`
/** A test as it is drawn under the case: `a.polarity == b.polarity` → alike. */
const says = (t: string) => t.replace(/^not (.*)$/, 'otherwise').replace(/(\w+)\.polarity == (\w+)\.polarity/, 'alike').replace(/(\w+)\.bounced == 1/, 'bounced').replace(/(\w+) != None/, 'a way on').replace(/!\((\w+)\.behind\.active\)/, 'nothing behind')
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
/** A ray as drawn: lit or not (null: the rule doesn't say), its fields, whether it turns back, and how sure it is. */
type Look = { on: boolean | null, kind: Record<string, number | undefined>, back?: boolean, faint?: string, note?: string, gone?: boolean }

export function RulePatch({ link, t, i, k, rule }: { link: Link, t: Theory, i: number, k: string, rule: Rule }) {
  const p = useMemo(() => patch(rule), [JSON.stringify(rule)]), may = link.may.edit, at = `${link.id}/theory/rules/${k}`
  const shown = p.cases.filter(x => x.done.length || x.path.length || p.cases.length === 1)
  const [dial, setDial] = useState<{ x: number, y: number, title: string, items: DialItem[] } | null>(null), [bad, setBad] = useState('')
  /** Tried on a small world first; put in only if it runs. */
  const put = (next: Rule, what: string) => { try { tried({ ...t, rules: t.rules.map((q, j) => j === i ? next : q) }) } catch (e) { return setBad((e as Error).message) } setBad(''); if (write.rule(next) === write.rule(rule)) return; const r = link.graph.at(at).one?.value as Record<string, unknown>; link.done(what, link.graph.set(at, { ...r, program: next } as unknown as GraphValue)) }
  const wheel = (e: React.MouseEvent, title: string, items: DialItem[]) => { e.preventDefault(); e.stopPropagation(); if (may && items.length) setDial({ x: e.clientX, y: e.clientY, title, items }) }
  // Right click on the empty space: what the rule is about, and its cases.
  const whole = (): DialItem[] => [
    ...ABOUTS.map(a => ({ icon: ABOUT_ICON[a], name: `About ${SAY[a]}`, on: p.about === a, act: () => { if (a !== p.about) put(about(rule, a), `${rule.id} is about ${SAY[a]}`) } })),
    ...(p.about === 'meeting' && t.fields.some(f => f.name === 'polarity') && shown.length === 1 ? [{ icon: 'flip', name: 'Two cases: alike, and not', act: () => put(split(rule, `${p.name}.initial.ray.polarity == ${p.name}.terminal.ray.polarity`), `${rule.id}: a case for alike`) }] : []),
  ]
  const elsewhere = (c: Case) => c.done.filter(d => d.effect.do === 'written' || (d.place && !LAYOUT[p.about].parts.some(x => x.place === d.place) && d.effect.do !== 'recoil'))
  return <div className="rule-patch" onContextMenu={e => wheel(e, `${rule.id} ${rule.name}`, whole())}>
    {p.about === 'world' ? <p className="note">A rule about the whole world has no patch to draw; it is written on the right.</p>
      : shown.map((c, n) => <Row key={n} p={p} c={c} rule={rule} t={t} may={may} put={put} wheel={wheel} />)}
    {bad && <p className="why">{bad}</p>}
    {shown.some(c => elsewhere(c).length) && <div className="elsewhere"><small>Not drawn yet, as written on the right:</small>{shown.flatMap(c => elsewhere(c)).map((d, n) => <code key={n}>{d.effect.do === 'written' ? d.effect.text : `${d.place}: ${d.effect.do}`}</code>)}</div>}
    {dial && <Dial at={dial} title={dial.title} items={dial.items} close={() => setDial(null)} />}
  </div>
}

/** One case: before → after, each a picture. */
function Row({ p, c, rule, t, may, put, wheel }: { p: Patch, c: Case, rule: Rule, t: Theory, may: boolean, put: (r: Rule, what: string) => void, wheel: (e: React.MouseEvent, title: string, items: DialItem[]) => void }) {
  const { parts, deco } = LAYOUT[p.about], svg = useRef<SVGSVGElement>(null), [drag, setDrag] = useState<{ from: Part, x: number, y: number, x0: number, y0: number } | null>(null)
  const doneAt = (place: Place) => c.done.filter(d => d.place === place)
  const goes = c.done.find(d => d.effect.do === 'go') as (Done & { effect: { do: 'go', to: Goes } }) | undefined, folds = c.done.find(d => d.effect.do === 'fold') as (Done & { effect: { do: 'fold', into: Place } }) | undefined
  const wordsFor = (place: Place) => { let best = '', name = ''; for (const [n, v] of Object.entries(p.names)) if (v !== 'x' && (place === v || place.startsWith(v + '.')) && v.length > best.length) { best = v; name = n } return best ? name + place.slice(best.length) : (place === 'x' ? p.name : p.name + place.slice(1)) }
  const when = c.when ? says(c.when) : null, notAlike = when === 'otherwise' && !!c.when?.includes('polarity'), alike = when === 'alike'
  const me = (q: Part) => q.place === 'x' || (p.about === 'meeting' && (q.place === 'x.initial.ray' || q.place === 'x.terminal.ray')) || (p.about === 'end' && q.place === 'x.ray')

  // ---- How each part looks, before and after ----
  const before = (q: Part): Look => {
    const needLit = me(q) && (p.needs.includes('active') || p.needs.includes('emits')), kind: Look['kind'] = {}
    if ((alike || notAlike) && (q.place === 'x.initial.ray' || q.place === 'x.terminal.ray')) kind.polarity = notAlike && q.place === 'x.terminal.ray' ? -1 : 1
    return { on: needLit ? true : null, kind, back: when === 'bounced' && q.place === 'x' }
  }
  const after = (q: Part): Look => {
    const b = before(q), here = doneAt(q.place), l = here.find(d => d.effect.do === 'light' || d.effect.do === 'dark'), kind = { ...b.kind }, notes: string[] = []
    let back = false
    for (const d of here) if (d.effect.do === 'set') { const v = d.effect.value, f = d.effect.field
      if (v.is === 'number') { if (f === 'bounced') back = v.n === 1; else if (f === 'polarity' || f === 'charge') kind[f] = v.n; else notes.push(`${f} ${v.n}`) }
      else if (v.is === 'choice') { kind[f] = undefined; notes.push(v.values.map((x, i) => (x.is === 'number' ? show(f, x.n) : '?') + share(v.weights[i] / v.weights.reduce((a, w) => a + w, 0))).join(' ')) }
      else if (v.is === 'told') { kind[f] = undefined; notes.push(f === 'polarity' ? '± as told' : `${f} as told`) }
      else notes.push(`${f} =`) }
    // Where the ray goes: gone from here, lit there; a way picked by a test is faint, its test beside it.
    if (goes && q.place === 'x' && p.about === 'ray') return { on: false, kind, gone: true }
    if (goes) { const ways: [Place, string | undefined][] = [], walk = (g: Goes, test?: string) => { if ('to' in g) ways.push([g.to, test]); else { walk(g.yes, says(g.test)); walk(g.no, 'otherwise') } }; walk(goes.effect.to)
      const w = ways.find(x => x[0] === q.place); if (w) return { on: true, kind: before(parts.find(z => z.place === 'x')!).kind, faint: w[1], note: w[1] } }
    return { on: l ? l.effect.do === 'light' : b.on, kind, back, faint: l?.only ? 'if' : undefined, note: notes.join(' ') || undefined }
  }
  const point = (q: Part, side: 'before' | 'after') => { const d = side === 'after' ? doneAt(q.place) : []
    return { gone: side === 'after' && folds?.place === q.place, density: side === 'after' && folds?.effect.into === q.place ? 2 : 1, unfold: d.some(z => z.effect.do === 'unfold'), grow: d.some(z => z.effect.do === 'grow'), trade: d.some(z => z.effect.do === 'trade') } }

  // ---- What each part can be: the wheel ----
  const needs = (q: Part): DialItem[] => !me(q) && !(p.about === 'point' && q.place === 'x') && !(p.about === 'body' && q.kind === 'body') ? [] :
    Object.entries(WORDS[rule.over] ?? {}).filter(([w]) => !/[(,=.]/.test(w) && !['ray', 'vertex', 'rays', 'source', 'initial', 'terminal', 'across', 'exit', 'leaving', 'facing', 'behind', 'steps', 'turns', 'keeps', 'steered', 'was', 'density', 'folds', 'momentum', 'activate', 'deactivate', 'settle', 'hand', 'unfold', 'grow', 'trade', 'lights_around', 'move', 'fold'].includes(w))
      .map(([w, about_]) => ({ icon: w === 'active' ? 'light' : w === 'neutral' ? 'close' : w === 'moves' ? 'play' : w === 'emits' ? 'out' : 'look', name: `Only when ${about_}`, on: p.needs.includes(w), act: () => put(need(rule, w, !p.needs.includes(w)), `${rule.id} ${p.needs.includes(w) ? 'not only' : 'only'} ${w}`) }))
  const wayItems = (q: Part): DialItem[] => {
    const here = doneAt(q.place), has = (d: string) => here.some(x => x.effect.do === d), out: DialItem[] = []
    out.push({ icon: 'light', name: 'Lit', on: has('light'), act: () => put(lit(rule, c.path, q.place, 'light'), `${rule.id}: ${q.name} lit`) }, { icon: 'close', name: 'Put out', on: has('dark'), act: () => put(lit(rule, c.path, q.place, 'dark'), `${rule.id}: ${q.name} out`) }, { icon: 'undo', name: 'As it was', on: !has('light') && !has('dark'), act: () => put(lit(rule, c.path, q.place, 'same'), `${rule.id}: ${q.name} as it was`) })
    for (const f of t.fields) {
      const now = here.find(x => x.effect.do === 'set' && x.effect.field === f.name), v = now?.effect.do === 'set' ? now.effect.value : undefined, each = now?.effect.do === 'set' && !!now.effect.each, n = NAME(f.name), set = (val: Value | null, all = false, what = '') => put(setField(rule, c.path, q.place, f.name, val, all), `${rule.id}: ${f.name} ${what}`)
      for (const x of f.values) out.push({ icon: x > 0 ? 'add' : x < 0 ? 'part' : 'close', name: `${n} ${show(f.name, x)}`, on: v?.is === 'number' && v.n === x, act: () => set({ is: 'number', n: x }, false, show(f.name, x)) })
      const any: Value = { is: 'choice', weights: f.values.map(() => 1), values: f.values.map(x => ({ is: 'number', n: x })) }
      out.push({ icon: 'flip', name: `${n}: any, alike odds${q.kind === 'ways' ? ', the same for all' : ''}`, on: v?.is === 'choice' && !each, act: () => set(any, false, 'at random') })
      if (q.kind === 'ways') out.push({ icon: 'flip', name: `${n}: any, each its own`, on: each, act: () => set(any, true, 'each its own') })
      if (p.about === 'end') out.push({ icon: 'body', name: `${n}: as the body says for this way`, on: v?.is === 'told', act: () => set({ is: 'told', field: f.name }, false, 'as told') })
      if (now) out.push({ icon: 'undo', name: `${n} as it was`, act: () => set(null, false, 'as it was') })
    }
    if (q.place === 'x' && p.about === 'ray') { out.push({ icon: 'tick', name: 'Arrives here', on: has('settle'), act: () => put(toggle(rule, c.path, 'x', 'settle', !has('settle')), `${rule.id}: settles`) }); if (goes) out.push({ icon: 'stop', name: 'Goes nowhere', act: () => put(go(rule, c.path, 'x', null), `${rule.id}: goes nowhere`) }) }
    if (p.about === 'ray' && q.place !== 'x' && (q.place === 'x.behind.steps' || !q.place.startsWith('x.behind'))) out.push({ icon: 'play', name: 'The ray goes here', on: !!goes && 'to' in goes.effect.to && goes.effect.to.to === q.place, act: () => put(go(rule, c.path, 'x', { to: q.place }), `${rule.id}: goes ${q.name}`) })
    if (p.about === 'end' && q.place === 'x.ray') { const r = c.done.some(d => d.effect.do === 'recoil'); out.push({ icon: 'body', name: 'The body gives up what it sends', on: r, act: () => put(recoil(rule, c.path, 'x.vertex.source', 'x.ray', !r), `${rule.id}: ${r ? 'no recoil' : 'recoil'}`) }) }
    return out
  }
  const pointItems = (q: Part): DialItem[] => {
    const here = doneAt(q.place), has = (d: string) => here.some(x => x.effect.do === d), out: DialItem[] = []
    for (const o of parts.filter(z => z.kind === 'point' && z.place !== q.place)) out.push({ icon: 'fold', name: `Folds into ${o.name}`, on: folds?.place === q.place && folds.effect.into === o.place, act: () => put(fold(rule, c.path, q.place, o.place), `${rule.id}: folds`) })
    if (folds) out.push({ icon: 'part', name: 'Nothing folds', act: () => put(fold(rule, c.path, null), `${rule.id}: nothing folds`) })
    for (const [w, name, icon] of [['unfold', 'Gives back a point it holds', 'part'], ['grow', 'One more point of space here', 'add'], ['trade', 'Trades two lit ways for two dark', 'swap'], ['lights_around', 'Lights the ways a step on', 'light']] as const) if (Object.hasOwn(WORDS.Vertex, w)) out.push({ icon, name, on: has(w), act: () => put(toggle(rule, c.path, q.place, w, !has(w)), `${rule.id}: ${name.toLowerCase()}`) })
    return out
  }
  const endItems = (q: Part): DialItem[] => { const g = doneAt(q.place).find(d => d.effect.do === 'grow'), behind = q.place.replace(/\.leaving$/, '')
    return [{ icon: 'add', name: 'One more point of space here', on: !!g && !g.only, act: () => put(toggle(rule, c.path, q.place, 'grow', !(g && !g.only)), `${rule.id}: grows ${q.name}`) },
      ...(behind.endsWith('behind') ? [{ icon: 'add', name: 'One more point here, if nothing is behind', on: !!g?.only, act: () => put(toggle(rule, c.path, q.place, 'grow', !g?.only, `!(${wordsFor(behind)}.active)`), `${rule.id}: grows ${q.name} if nothing is behind`) }] : [])] }
  const bodyItems = (q: Part): DialItem[] => { const m = doneAt(q.place).some(d => d.effect.do === 'move'); return [{ icon: 'play', name: 'Moves a step once it has earned one', on: m, act: () => put(toggle(rule, c.path, q.place, 'move', !m), `${rule.id}: ${m ? 'held' : 'moves'}`) }] }
  const items = (q: Part, side: 'before' | 'after') => side === 'before' ? needs(q) : q.kind === 'point' ? pointItems(q) : q.kind === 'end' ? endItems(q) : q.kind === 'body' ? bodyItems(q) : wayItems(q)
  /** A click on a ray, after: lit → put out → as it was → lit. */
  const click = (q: Part) => { const l = doneAt(q.place).find(d => d.effect.do === 'light' || d.effect.do === 'dark'), to = !l ? 'light' : l.effect.do === 'light' ? 'dark' : 'same'; put(lit(rule, c.path, q.place, to), `${rule.id}: ${q.name} ${to === 'light' ? 'lit' : to === 'dark' ? 'out' : 'as it was'}`) }

  // ---- Drawing: the same pieces as the rule cards ----
  const box = (() => { const xs = [...parts.map(q => q.at[0]), ...deco.map(d => d[0])], ys = [...parts.map(q => q.at[1]), ...deco.map(d => d[1])]; return { x: (Math.min(...xs) - .7) * S, y: (Math.min(...ys) - .7) * S, w: (Math.max(...xs) - Math.min(...xs) + 1.4) * S, h: (Math.max(...ys) - Math.min(...ys) + 1.4) * S } })()
  const local = (e: React.PointerEvent): [number, number] => { const r = svg.current!.getBoundingClientRect(); return [box.x + (e.clientX - r.left) / r.width * box.w, box.y + (e.clientY - r.top) / r.height * box.h] }
  const nearest = (x: number, y: number, kinds: Kind[]) => { let best: Part | null = null, far = S * .4; for (const q of parts) if (kinds.includes(q.kind)) { const d0 = q.dir ?? 0, [a, b] = q.kind === 'point' ? [q.at[0] * S, q.at[1] * S] : [q.at[0] * S + Math.cos(d0) * S * .3, q.at[1] * S + Math.sin(d0) * S * .3], d = Math.hypot(a - x, b - y); if (d < far) { far = d; best = q } } return best }
  const drop = (e: React.PointerEvent) => { if (!drag) return; const [x, y] = local(e), from = drag.from; setDrag(null)
    if (Math.hypot(x - drag.x0, y - drag.y0) < 6) { if (from.kind === 'way') click(from); return }
    if (from.kind === 'point') { const to = nearest(x, y, ['point']); if (to && to.place !== from.place) put(fold(rule, c.path, from.place, to.place), `${rule.id}: ${from.name} folds into ${to.name}`) }
    if (from.kind === 'way' && from.place === 'x' && p.about === 'ray') { const to = nearest(x, y, ['way']); if (to && to.place !== 'x') put(go(rule, c.path, 'x', { to: to.place }), `${rule.id}: goes ${to.name}`) } }
  const hit = (x: number, y: number, d: number) => <line x1={x + Math.cos(d) * 9} y1={y + Math.sin(d) * 9} x2={x + Math.cos(d) * S * .45} y2={y + Math.sin(d) * S * .45} className="hit" />
  const picture = (side: 'before' | 'after') => {
    const grab = (q: Part) => side === 'after' && may && (q.kind === 'point' || q.kind === 'way') ? { onPointerDown: (e: React.PointerEvent) => { if (e.button) return; (e.currentTarget as Element).setPointerCapture(e.pointerId); const [x, y] = local(e); setDrag({ from: q, x, y, x0: x, y0: y }) } } : {}
    const ctx = (q: Part) => (e: React.MouseEvent) => wheel(e, `${q.name}, ${side}`, items(q, side))
    return <svg ref={side === 'after' ? svg : undefined} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} width={box.w * 1.25} height={box.h * 1.25} className="drawn patch" onPointerMove={side === 'after' ? e => { if (drag) { const [x, y] = local(e); setDrag({ ...drag, x, y }) } } : undefined} onPointerUp={side === 'after' ? drop : undefined}>
      {/* the lattice: edges between neighbouring points */}
      {[...deco, ...parts.filter(q => q.kind === 'point').map(q => q.at)].flatMap((a, n, all) => all.slice(n + 1).filter(b => Math.hypot(a[0] - b[0], a[1] - b[1]) === 1).map(b => <line key={`${a}${b}`} x1={a[0] * S} y1={a[1] * S} x2={b[0] * S} y2={b[1] * S} stroke="#ffffff1c" strokeWidth={1.2} />))}
      {deco.filter(d => !parts.some(q => q.kind === 'point' && same(q.at, d))).map(d => <Dot key={`${d}`} x={d[0] * S} y={d[1] * S} />)}
      {parts.map(q => { const x = q.at[0] * S, y = q.at[1] * S
        if (q.kind === 'way') { const look = side === 'before' ? before(q) : after(q), d = q.dir ?? 0
          // put out: drawn faint, as the cards draw a ray that is gone
          if (look.gone || (look.on === false && side === 'after')) return <g key={q.place} className="part way out" onContextMenu={ctx(q)} {...grab(q)}><title>{q.name}: put out</title><Ray x={x} y={y} way={-d} kind={look.kind} long={S * .34} from={7} faint back={look.back} />{hit(x, y, d)}</g>
          // a way the rule does not speak of: a stub seen on hover, to click or right click
          if (look.on === null) return <g key={q.place} className="part way slot" onContextMenu={ctx(q)} {...grab(q)}><title>{q.name}</title><line x1={x + Math.cos(d) * 8} y1={y + Math.sin(d) * 8} x2={x + Math.cos(d) * S * .4} y2={y + Math.sin(d) * S * .4} className="stub" />{hit(x, y, d)}</g>
          return <g key={q.place} className={`part way${look.faint ? ' maybe' : ''}`} onContextMenu={ctx(q)} {...grab(q)}><title>{q.name}{look.note ? `: ${look.note}` : ''}</title><Ray x={x} y={y} way={-d} kind={look.kind} long={S * .34} from={7} back={look.back} faint={!!look.faint} />
            {look.note && <text x={x + Math.cos(d) * S * .25 + Math.sin(d) * 14} y={y + Math.sin(d) * S * .25 + (Math.abs(Math.cos(d)) > .5 ? 17 : 4)} className="share">{look.note}</text>}{hit(x, y, d)}</g> }
        if (q.kind === 'ways') { const here = side === 'after' ? doneAt(q.place) : [], l = here.find(z => z.effect.do === 'light'), s = here.find(z => z.effect.do === 'set')?.effect as { field: string, value: Value, each?: boolean } | undefined
          const sign = (n: number) => !s || s.field !== 'polarity' ? undefined : s.each ? (n % 2 ? -1 : 1) : s.value.is === 'number' ? s.value.n : undefined
          return <g key={q.place} className="part ways" onContextMenu={ctx(q)}><title>{q.name}</title>{[0, R / 2, R, 3 * R / 2].map((a, n) => l ? <Ray key={n} x={0} y={0} way={a} kind={{ polarity: sign(n) }} long={S * .34} from={7} /> : <line key={n} x1={Math.cos(a) * 8} y1={Math.sin(a) * 8} x2={Math.cos(a) * S * .4} y2={Math.sin(a) * S * .4} className="stub dim" />)}
            {l && s?.value.is === 'choice' && <text x={0} y={S * 1.45} className="share">{s.each ? 'each ±½' : 'all +½ or all −½'}</text>}<circle r={S * .45} className="hit" /></g> }
        return null })}
      {parts.map(q => { const x = q.at[0] * S, y = q.at[1] * S
        if (q.kind === 'point') { const s = point(q, side); return <g key={q.place} className="part point" onContextMenu={ctx(q)} {...grab(q)}><title>{q.name}{s.gone ? ': folded away' : s.density > 1 ? ': holds a fold' : ''}</title>
          <Dot x={x} y={y} density={s.density} gone={s.gone} />{p.about === 'point' && side === 'before' && p.needs.includes('neutral') && <circle cx={x} cy={y} r={11} className="empty" />}
          {s.unfold && <><path d={`M${x + 6} ${y - 6}L${x + S * .5 - 7} ${y - S * .5 + 7}`} className="given" /><Dot x={x + S * .5} y={y - S * .5} /></>}
          {s.grow && <Dot x={x} y={y - S * .5} />}{s.trade && <path d={`M${x - 9} ${y - 12}h18m-4 -3l4 3l-4 3`} className="given" />}
          <circle cx={x} cy={y} r={11} className="hit" /></g> }
        if (q.kind === 'end') { const g = side === 'after' ? doneAt(q.place).find(z => z.effect.do === 'grow') : undefined
          return <g key={q.place} className={`part end${g ? '' : ' slot'}`} onContextMenu={ctx(q)}><title>{q.name}{g?.only ? ': a new point, if nothing is behind' : g ? ': a new point' : ''}</title>{g ? <g opacity={g.only ? .5 : 1}><line x1={x} y1={y} x2={x} y2={y + S * .42} className="tie" /><Dot x={x} y={y} /></g> : <circle cx={x} cy={y} r={3} className="stub-dot" />}<circle cx={x} cy={y} r={9} className="hit" /></g> }
        if (q.kind === 'body') { const m = side === 'after' && doneAt(q.place).some(z => z.effect.do === 'move'), r = side === 'after' && c.done.some(z => z.effect.do === 'recoil')
          return <g key={q.place} className="part body" onContextMenu={ctx(q)}><title>{q.name}{m ? ': moves a step' : ''}{r ? ': pushed back by what it sends' : ''}</title>{m && <circle cx={x} cy={y} r={9} className="was" />}<Dot x={x + (m ? S : 0)} y={y} source />{r && <path d={`M${x - 12} ${y}h-14m5 -4l-5 4l5 4`} className="given" />}<circle cx={x} cy={y} r={13} className="hit" /></g> }
        return null })}
      {drag && <line x1={drag.from.at[0] * S} y1={drag.from.at[1] * S} x2={drag.x} y2={drag.y} className="dragging" />}
    </svg>
  }
  return <div className="patch-row">
    <figure className="tile">{picture('before')}{when && <figcaption>{notAlike ? 'not alike' : when}</figcaption>}</figure>
    <span className="to">→</span>
    <figure className="tile">{picture('after')}{when && <figcaption aria-hidden>&nbsp;</figcaption>}</figure>
  </div>
}

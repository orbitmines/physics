/*
 * A RULE, DRAWN AND CHANGED AS A PICTURE (session/Patch.ts). Two pictures of the same patch of space: before, what it needs;
 * after, what it does. Right click any part, in either picture, for what it can be; drag a point onto another, after, to fold
 * it there; drag the ray it is about onto a way, after, for where it goes. Alternatives (a sign drawn either way, a way chosen
 * by a test) are drawn faint in the one picture, each with its share. Cases (`if … else`) are tabs. Every change is a change to
 * the rule's Ray, which stays editable on the right; lines the picture can't show yet are listed under it, as written.
 */
import { useMemo, useRef, useState } from 'react'
import type { Value as GraphValue } from '../ray/Graph.ts'
import { write, type Rule, type Theory } from '../ray/Program.ts'
import { patch, lit, setField, toggle, fold, go, need, about, split, recoil, SAY, type About, type Place, type Done, type Value, type Goes } from '../session/Patch.ts'
import { WORDS } from '../physics/Kernel.ts'
import { Dial, type DialItem } from './Flow.tsx'
import type { Link } from './Link.ts'
import { tried } from './Rules.tsx'

type Kind = 'way' | 'point' | 'end' | 'body' | 'ways'
type Part = { place: Place, kind: Kind, at: [number, number], dir?: number, label?: string }
const S = 92, R = Math.PI
/** Where each place the rule may speak of is drawn, for each kind of thing a rule is about. */
const LAYOUT: Record<About, Part[]> = {
  meeting: [
    { place: 'x.initial.ray.behind.leaving', kind: 'end', at: [-1, 0], label: 'beyond a' }, { place: 'x.terminal.ray.behind.leaving', kind: 'end', at: [2, 0], label: 'beyond b' },
    { place: 'x.initial.ray.vertex', kind: 'point', at: [0, 0] }, { place: 'x.terminal.ray.vertex', kind: 'point', at: [1, 0] },
    { place: 'x.initial.ray', kind: 'way', at: [0, 0], dir: 0, label: 'a' }, { place: 'x.terminal.ray', kind: 'way', at: [1, 0], dir: R, label: 'b' },
    { place: 'x.initial.ray.behind', kind: 'way', at: [0, 0], dir: R, label: 'behind a' }, { place: 'x.terminal.ray.behind', kind: 'way', at: [1, 0], dir: 0, label: 'behind b' },
    { place: 'x.initial.ray.leaving', kind: 'end', at: [.5, -.55], label: 'between' },
  ],
  ray: [
    { place: 'x.vertex', kind: 'point', at: [0, 0] }, { place: 'x.steps.vertex', kind: 'point', at: [1, 0] }, { place: 'x.behind.steps.vertex', kind: 'point', at: [-1, 0] },
    { place: 'x', kind: 'way', at: [0, 0], dir: 0, label: 'it' }, { place: 'x.behind', kind: 'way', at: [0, 0], dir: R, label: 'behind' },
    { place: 'x.facing', kind: 'way', at: [1, 0], dir: R, label: 'facing' }, { place: 'x.steps', kind: 'way', at: [1, 0], dir: 0, label: 'straight on' },
    { place: 'x.turns', kind: 'way', at: [1, 0], dir: -R / 3, label: 'turned' }, { place: 'x.keeps', kind: 'way', at: [1, 0], dir: R / 3, label: 'heading kept' },
    { place: 'x.steered.steps', kind: 'way', at: [1, 0], dir: -2 * R / 3, label: 'steered' }, { place: 'x.behind.steps', kind: 'way', at: [-1, 0], dir: R, label: 'back' },
    { place: 'x.leaving', kind: 'end', at: [.5, -.55], label: 'its edge' },
  ],
  point: [{ place: 'x', kind: 'point', at: [0, 0] }, { place: 'x.rays', kind: 'ways', at: [0, 0] }],
  end: [
    { place: 'x.vertex.source', kind: 'body', at: [0, 0] }, { place: 'x.vertex', kind: 'point', at: [0, 0] }, { place: 'x.ray.steps.vertex', kind: 'point', at: [1, 0] },
    { place: 'x.ray', kind: 'way', at: [0, 0], dir: 0, label: 'its way' }, { place: 'x.ray.steps', kind: 'way', at: [1, 0], dir: 0, label: 'a step on' },
  ],
  body: [{ place: 'x', kind: 'body', at: [0, 0] }, { place: 'x.vertex', kind: 'point', at: [0, 0] }],
  world: [],
}
const DEPTH: Record<Kind, number> = { ways: 0, way: 1, end: 2, body: 3, point: 4 }
const ABOUTS: About[] = ['ray', 'meeting', 'point', 'end', 'body']
/** A test as it reads: `a.polarity == b.polarity` → a and b alike. */
const says = (t: string) => t.replace(/^not (.*)$/, 'otherwise').replace(/(\w+)\.polarity == (\w+)\.polarity/, '$1 and $2 alike').replace(/(\w+)\.bounced == 1/, '$1 bounced').replace(/(\w+) != None/, 'there is a way on').replace(/!\((\w+)\.behind\.active\)/, 'nothing behind $1')
const NAME = (f: string) => f === 'polarity' ? 'Sign' : f[0].toUpperCase() + f.slice(1)
const show = (f: string, x: number) => f === 'polarity' || f === 'charge' ? (x > 0 ? '+' : x < 0 ? '−' : '0') : String(x)
/** A field's value as drawn on a ray: its sign for polarity and charge, `bounced 1` for any other. */
const mark = (f: string, v: Value | undefined): string => { const s = signOf(v); return !s ? '' : f === 'polarity' ? s : f === 'charge' ? `q${s}` : v?.is === 'number' && (v.n === 0 || v.n === 1) ? (v.n ? f : `no ${f}`) : `${f} ${v?.is === 'number' ? v.n : s}` }
/** A share as it is said: ½, ⅓, ¼, or a percentage. */
const share = (f: number) => ({ '0.5': '½', '0.333': '⅓', '0.667': '⅔', '0.25': '¼', '0.75': '¾' } as Record<string, string>)[String(Math.round(f * 1000) / 1000)] ?? `${Math.round(f * 100)}%`
const signOf = (v: Value | undefined): string => !v ? '' : v.is === 'number' ? (v.n > 0 ? '+' : v.n < 0 ? '−' : '0') : v.is === 'choice' ? v.values.map((x, i) => signOf(x) + share(v.weights[i] / v.weights.reduce((a, w) => a + w, 0))).join(' ') : v.is === 'told' ? '⇠' : v.is === 'as' ? `=${v.place.split('.').at(-1)}` : '?'

export function RulePatch({ link, t, i, k, rule }: { link: Link, t: Theory, i: number, k: string, rule: Rule }) {
  const p = useMemo(() => patch(rule), [JSON.stringify(rule)]), may = link.may.edit, at = `${link.id}/theory/rules/${k}`
  const [which, setWhich] = useState(0), shown = p.cases.filter(x => x.done.length || x.path.length || p.cases.length === 1), c = shown[Math.min(which, shown.length - 1)], [dial, setDial] = useState<{ x: number, y: number, title: string, items: DialItem[] } | null>(null)
  const [drag, setDrag] = useState<{ from: Part, x: number, y: number } | null>(null), svg = useRef<SVGSVGElement>(null), [bad, setBad] = useState('')
  const parts = LAYOUT[p.about]
  /** Tried on a small world first; put in only if it runs. */
  const put = (next: Rule, what: string) => { try { tried({ ...t, rules: t.rules.map((q, j) => j === i ? next : q) }) } catch (e) { return setBad((e as Error).message) } setBad(''); if (write.rule(next) === write.rule(rule)) return; const r = link.graph.at(at).one?.value as Record<string, unknown>; link.done(what, link.graph.set(at, { ...r, program: next } as unknown as GraphValue)) }
  const doneAt = (place: Place) => c.done.filter(d => d.place === place || (d.effect.do === 'fold' && d.effect.into === place))
  // Places the rule speaks of that the patch has no spot for: listed under it.
  const elsewhere = c.done.filter(d => d.effect.do === 'written' || (d.place && !parts.some(x => x.place === d.place)))
  const goes = c.done.find(d => d.effect.do === 'go'), folds = c.done.find(d => d.effect.do === 'fold') as (Done & { effect: { do: 'fold', into: Place } }) | undefined
  const xy = (q: Part, after = false): [number, number] => { let [x, y] = q.at; if (after && folds && q.kind === 'point' && q.place === folds.place) { const to = parts.find(z => z.place === folds.effect.into); if (to) [x, y] = [(x + to.at[0]) / 2 + .02, (y + to.at[1]) / 2] } return [x * S, y * S] }

  // ---- What each part can be: the wheel ----
  const before = (q: Part): DialItem[] => {
    const me = q.place === 'x' || (p.about === 'meeting' && (q.place === 'x.initial.ray' || q.place === 'x.terminal.ray')) || (p.about === 'end' && (q.place === 'x.ray' || q.place === 'x.vertex.source')) || (p.about === 'point' && q.place === 'x')
    const out: DialItem[] = []
    if (me) for (const [w, about_] of Object.entries(WORDS[rule.over] ?? {})) if (!/[(,=]/.test(w) && !['ray', 'vertex', 'rays', 'source', 'initial', 'terminal', 'across', 'exit', 'leaving', 'facing', 'behind', 'steps', 'turns', 'keeps', 'steered', 'was', 'density', 'folds', 'momentum'].includes(w)) out.push({ icon: 'look', name: `Only ${w}: ${about_}`, on: p.needs.includes(w), act: () => put(need(rule, w, !p.needs.includes(w)), `${rule.id} ${p.needs.includes(w) ? 'not only' : 'only'} ${w}`) })
    if (q.kind === 'way' && !me) { const w = wordsFor(q.place); out.push({ icon: 'light', name: 'A case: when it is lit', act: () => put(split(rule, `${w}.active`), `${rule.id}: a case for when ${q.label} is lit`) }) }
    if (q.kind === 'way' && t.fields.some(f => f.name === 'polarity') && p.about === 'meeting' && q.place === 'x.initial.ray') out.push({ icon: 'flip', name: 'A case: when a and b are alike', act: () => put(split(rule, `${wordsFor('x.initial.ray')}.polarity == ${wordsFor('x.terminal.ray')}.polarity`), `${rule.id}: a case for alike`) })
    return out
  }
  const wordsFor = (place: Place) => { let best = '', name = ''; for (const [n, v] of Object.entries(p.names)) if (v !== 'x' && (place === v || place.startsWith(v + '.')) && v.length > best.length) { best = v; name = n } return best ? name + place.slice(best.length) : (place === 'x' ? p.name : p.name + place.slice(1)) }
  const after = (q: Part): DialItem[] => {
    const here = doneAt(q.place), has = (d: string) => here.some(x => x.effect.do === d), out: DialItem[] = []
    if (q.kind === 'way' || q.kind === 'ways') {
      out.push({ icon: 'light', name: 'Lit', on: has('light'), act: () => put(lit(rule, c.path, q.place, 'light'), `${rule.id}: ${q.label ?? 'it'} lit`) }, { icon: 'out', name: 'Dark: gone', on: has('dark'), act: () => put(lit(rule, c.path, q.place, 'dark'), `${rule.id}: ${q.label ?? 'it'} gone`) }, { icon: 'undo', name: 'As it was', on: !has('light') && !has('dark'), act: () => put(lit(rule, c.path, q.place, 'same'), `${rule.id}: ${q.label ?? 'it'} as it was`) })
      // Every field the theory gives rays: each value it can take, either at random, as the body says, or as it was.
      for (const f of t.fields) {
        const now = here.find(x => x.effect.do === 'set' && x.effect.field === f.name), v = now?.effect.do === 'set' ? now.effect.value : undefined, n = NAME(f.name), set = (val: Value | null, each = false, what = '') => put(setField(rule, c.path, q.place, f.name, val, each), `${rule.id}: ${f.name} ${what}`)
        for (const x of f.values) out.push({ icon: x > 0 ? 'add' : x < 0 ? 'part' : 'close', name: `${n} ${show(f.name, x)}`, on: v?.is === 'number' && v.n === x, act: () => set({ is: 'number', n: x }, false, show(f.name, x)) })
        const any: Value = { is: 'choice', weights: f.values.map(() => 1), values: f.values.map(x => ({ is: 'number', n: x })) }
        out.push({ icon: 'flip', name: `${n}: any, alike odds${q.kind === 'ways' ? ' (all the same)' : ''}`, on: v?.is === 'choice', act: () => set(any, false, 'at random') })
        if (q.kind === 'ways') out.push({ icon: 'flip', name: `${n}: any, each its own`, act: () => set(any, true, 'each its own') })
        if (p.about === 'end') out.push({ icon: 'body', name: `${n}: as the body says for this way`, on: v?.is === 'told', act: () => set({ is: 'told', field: f.name }, false, 'as told') })
        if (now) out.push({ icon: 'undo', name: `${n} as it was`, act: () => set(null, false, 'as it was') })
      }
      if (q.place === 'x' && p.about === 'ray') { out.push({ icon: 'tick', name: 'Arrives here (settles)', on: has('settle'), act: () => put(toggle(rule, c.path, 'x', 'settle', !has('settle')), `${rule.id}: settles`) }); if (goes) out.push({ icon: 'out', name: 'Goes nowhere', act: () => put(go(rule, c.path, 'x', null), `${rule.id}: goes nowhere`) }) }
      if (p.about === 'ray' && q.place !== 'x' && q.kind === 'way' && !q.place.startsWith('x.behind') || q.place === 'x.behind.steps') out.push({ icon: 'play', name: 'It goes here', on: !!goes && 'to' in (goes.effect as { to: Goes }).to && (goes.effect as { to: { to: Place } }).to.to === q.place, act: () => put(go(rule, c.path, 'x', { to: q.place }), `${rule.id}: goes ${q.label}`) })
      if (p.about === 'end' && q.place === 'x.ray') { const r = c.done.some(d => d.effect.do === 'recoil'); out.push({ icon: 'body', name: 'The body gives up what it sends (momentum)', on: r, act: () => put(recoil(rule, c.path, 'x.vertex.source', 'x.ray', !r), `${rule.id}: ${r ? 'no recoil' : 'recoil'}`) }) }
    }
    if (q.kind === 'point') {
      const others = parts.filter(z => z.kind === 'point' && z.place !== q.place)
      for (const o of others) out.push({ icon: 'fold', name: `Folds into ${o.place === 'x.terminal.ray.vertex' ? 'b’s point' : o.place === 'x.initial.ray.vertex' ? 'a’s point' : 'the point beside'}`, on: folds?.place === q.place && folds.effect.into === o.place, act: () => put(fold(rule, c.path, q.place, o.place), `${rule.id}: folds`) })
      if (folds) out.push({ icon: 'out', name: 'Nothing folds', act: () => put(fold(rule, c.path, null), `${rule.id}: nothing folds`) })
      for (const [w, name] of [['unfold', 'Gives back a point it holds'], ['grow', 'One more point of space here'], ['trade', 'Trades two lit ways for two dark'], ['lights_around', 'Lights the ways a step on']] as const) if (Object.hasOwn(WORDS.Vertex, w)) out.push({ icon: w === 'grow' ? 'add' : w === 'unfold' ? 'part' : 'light', name, on: has(w), act: () => put(toggle(rule, c.path, q.place, w, !has(w)), `${rule.id}: ${name.toLowerCase()}`) })
    }
    if (q.kind === 'end') out.push({ icon: 'add', name: 'One more point of space here', on: has('grow'), act: () => put(toggle(rule, c.path, q.place, 'grow', !has('grow')), `${rule.id}: grows ${q.label}`) }, ...(has('grow') ? [] : [{ icon: 'add', name: 'One more point here, if nothing is behind', act: () => put(toggle(rule, c.path, q.place, 'grow', true, `!(${wordsFor(q.place.replace(/\.leaving$/, ''))}.active)`), `${rule.id}: grows ${q.label} if nothing is behind`) }]))
    if (q.kind === 'body') out.push({ icon: 'play', name: 'Moves a step once it has earned one', on: has('move'), act: () => put(toggle(rule, c.path, q.place, 'move', !has('move')), `${rule.id}: ${has('move') ? 'held' : 'moves'}`) })
    return out
  }
  const open = (e: React.MouseEvent, q: Part, side: 'before' | 'after') => { e.preventDefault(); e.stopPropagation(); if (!may) return; const items = side === 'before' ? before(q) : after(q); if (items.length) setDial({ x: e.clientX, y: e.clientY, title: `${q.label ?? q.place.split('.').at(-1)}, ${side}`, items }) }

  // ---- Dragging, after: a point onto a point folds it; the ray onto a way is where it goes ----
  const toLocal = (e: React.PointerEvent): [number, number] => { const r = svg.current!.getBoundingClientRect(), vb = svg.current!.viewBox.baseVal; return [vb.x + (e.clientX - r.left) / r.width * vb.width, vb.y + (e.clientY - r.top) / r.height * vb.height] }
  const nearest = (x: number, y: number, kind: Kind[]) => { let best: Part | null = null, far = 26; for (const q of parts) if (kind.includes(q.kind)) { const [a, b] = q.kind === 'point' ? [xy(q, true)[0] + AW, xy(q, true)[1]] : tip(q, true), d = Math.hypot(a - x, b - y); if (d < far) { far = d; best = q } } return best }
  const drop = (e: React.PointerEvent) => { if (!drag) return; const [x, y] = toLocal(e), from = drag.from; setDrag(null)
    if (from.kind === 'point') { const to = nearest(x, y, ['point']); if (to && to.place !== from.place) put(fold(rule, c.path, from.place, to.place), `${rule.id}: folds into another`) }
    if (from.kind === 'way' && from.place === 'x' && p.about === 'ray') { const to = nearest(x, y, ['way']); if (to && to.place !== 'x') put(go(rule, c.path, 'x', { to: to.place }), `${rule.id}: goes ${to.label}`) } }
  const AW = 5.4 * S // the after picture is drawn this far right

  // ---- Drawing ----
  const tip = (q: Part, after = false): [number, number] => { const [x, y] = xy(q, after), d = q.dir ?? 0; return [x + Math.cos(d) * S * .42 + (after ? AW : 0), y + Math.sin(d) * S * .42] }
  const wayIs = (q: Part, side: 'before' | 'after'): { on: boolean | null, sign: string, faint?: string } => {
    const needLit = (q.place === 'x' && p.needs.includes('active')) || (p.about === 'meeting' && p.needs.includes('active') && (q.place === 'x.initial.ray' || q.place === 'x.terminal.ray')) || (p.about === 'end' && q.place === 'x.ray' && p.needs.includes('emits'))
    const lit0 = needLit ? true : c.when && new RegExp(`\\b${wordsFor(q.place).replace(/\./g, '\\.')}\\.active\\b`).test(c.when) ? !c.when.startsWith('not ') : null
    const sign0 = c.when && /alike/.test(says(c.when)) && (q.place === 'x.initial.ray' || q.place === 'x.terminal.ray') ? (c.when.startsWith('not ') ? (q.place === 'x.initial.ray' ? '+' : '−') : '=') : ''
    if (side === 'before') return { on: lit0, sign: sign0 }
    const here = doneAt(q.place), l = here.find(d => d.effect.do === 'light' || d.effect.do === 'dark'), marks = here.flatMap(d => d.effect.do === 'set' ? [mark(d.effect.field, d.effect.value)] : [])
    const g = goes && JSON.stringify((goes.effect as { to: Goes }).to).includes(`"${q.place}"`) ? goes : null, gone = q.place === 'x' && p.about === 'ray' && !!goes
    const faint = g && 'test' in (g.effect as { to: Goes }).to ? says(((g.effect as { to: { test: string } }).to).test) : undefined
    return { on: gone ? false : g ? true : l ? l.effect.do === 'light' : lit0, sign: (marks.length ? marks.join(' ') : sign0) + (l?.only ? ' if' : ''), faint: faint && JSON.stringify((g!.effect as { to: { yes: unknown } }).to.yes).includes(`"${q.place}"`) ? `if ${faint}` : faint ? 'otherwise' : undefined }
  }
  const draw = (side: 'before' | 'after') => { const off = side === 'after' ? AW : 0
    return <g key={side}>
      {/* the line of points, and the edges between them */}
      {parts.filter(q => q.kind === 'point').map(q => parts.filter(z => z.kind === 'point' && z.at[0] === q.at[0] + 1 && z.at[1] === q.at[1]).map(z => <line key={q.place + z.place} x1={q.at[0] * S + off} y1={q.at[1] * S} x2={z.at[0] * S + off} y2={z.at[1] * S} className="edge" />))}
      {/* rays under, points and bodies over them, so each can be grabbed */}
      {[...parts].sort((u, v) => DEPTH[u.kind] - DEPTH[v.kind]).map(q => { const [x0, y0] = xy(q, side === 'after'), x = x0 + off, y = y0, ctx = (e: React.MouseEvent) => open(e, q, side)
        if (q.kind === 'point') { const f = side === 'after' && folds?.place === q.place, d = side === 'after' ? doneAt(q.place) : []
          return <g key={q.place} className={`pp point${f ? ' folded' : ''}`} onContextMenu={ctx} onPointerDown={e => { if (side === 'after' && may && e.button === 0) { (e.target as Element).setPointerCapture(e.pointerId); const [a, b] = toLocal(e); setDrag({ from: q, x: a, y: b }) } }}>
            <circle cx={x} cy={y} r={9} />{f && <circle cx={x} cy={y} r={14} className="ring" />}
            {side === 'before' && p.about === 'point' && p.needs.includes('neutral') && q.place === 'x' && <text x={x} y={y + 30} className="note">nothing here</text>}
            {d.some(z => z.effect.do === 'unfold') && <><circle cx={x + 16} cy={y - 16} r={4} className="given" /><text x={x + 24} y={y - 20} className="note">gives back</text></>}
            {d.some(z => z.effect.do === 'grow') && <text x={x} y={y + 30} className="note grow">+1 point</text>}
            {d.some(z => z.effect.do === 'trade') && <text x={x} y={y - 22} className="note">trades</text>}
            {d.some(z => z.effect.do === 'lights_around') && <text x={x} y={y - 22} className="note">lights around</text>}
          </g> }
        if (q.kind === 'body') { const m = side === 'after' && doneAt(q.place).some(z => z.effect.do === 'move'), r = side === 'after' && c.done.some(z => z.effect.do === 'recoil')
          return <g key={q.place} className="pp body" onContextMenu={ctx}><circle cx={x} cy={y} r={20} />{(p.about === 'body' && p.needs.includes('moves') || m) && <path d={`M${x + 24} ${y}h26m-7 -5l7 5l-7 5`} className={m ? 'arrow on' : 'arrow'} />}{r && <path d={`M${x - 24} ${y}h-18m7 -5l-7 5l7 5`} className="arrow back" />}<text x={x} y={y + 38} className="note">{m ? 'moves' : 'a body'}</text></g> }
        if (q.kind === 'end') { const g = side === 'after' && doneAt(q.place).find(z => z.effect.do === 'grow')
          return <g key={q.place} className="pp end" onContextMenu={ctx}><circle cx={x} cy={y} r={g ? 8 : 5} className={g ? 'new' : 'slot'} />{g && <text x={x} y={y + 22} className="note grow">{g.only ? 'new, if nothing behind' : 'new point'}</text>}</g> }
        if (q.kind === 'ways') { const any = side === 'after' ? doneAt(q.place) : [], l = any.find(z => z.effect.do === 'light'), s = any.find(z => z.effect.do === 'set')
          return <g key={q.place} className="pp ways" onContextMenu={ctx}>{Array.from({ length: 8 }, (_, n) => { const a = n * R / 4; return <g key={n}><line x1={x} y1={y} x2={x + Math.cos(a) * S * .75} y2={y + Math.sin(a) * S * .75} className={`way${l ? ' on' : side === 'before' && p.needs.includes('neutral') ? ' dark' : ''}`} />{s?.effect.do === 'set' && <text x={x + Math.cos(a) * S * .95} y={y + Math.sin(a) * S * .95 + 4} className="sign">{s.effect.each || s.effect.value.is === 'choice' ? (s.effect.each ? (n % 2 ? '−' : '+') : '±') : signOf(s.effect.value)}</text>}</g> })}<text x={x} y={y + S + 4} className="note">{l ? `every way lit${s?.effect.do === 'set' ? (s.effect.each ? ', each its own sign' : `, ${s.effect.value.is === 'choice' ? `one sign for all: ${signOf(s.effect.value)}` : `all ${signOf(s.effect.value)}`}`) : ''}` : side === 'after' ? 'its ways' : 'every way dark'}</text></g> }
        const is = wayIs(q, side), d = q.dir ?? 0, [tx, ty] = [x + Math.cos(d) * S * .42, y + Math.sin(d) * S * .42], show = is.on !== null || q.place === 'x' || (side === 'after' && is.faint)
        // A way the rule doesn't speak of is drawn only as a slot, to right click.
        return <g key={q.place} className={`pp way${is.on ? ' on' : is.on === false ? ' gone' : ' any'}${is.faint ? ' faint' : ''}`} onContextMenu={ctx}
          onPointerDown={e => { if (side === 'after' && may && q.place === 'x' && p.about === 'ray' && e.button === 0) { (e.target as Element).setPointerCapture(e.pointerId); const [a, b] = toLocal(e); setDrag({ from: q, x: a, y: b }) } }}>
          <line x1={x + Math.cos(d) * 10} y1={y + Math.sin(d) * 10} x2={tx} y2={ty} className="shaft" />{show && <path d="M0 0L-9 -5L-9 5z" transform={`translate(${tx} ${ty}) rotate(${d * 180 / R})`} className="head" />}
          <line x1={x} y1={y} x2={tx + Math.cos(d) * 6} y2={ty + Math.sin(d) * 6} className="hit" />
          {is.sign && <text x={tx + Math.cos(d + R / 2) * 12} y={ty + Math.sin(d + R / 2) * 12 + 4} className="sign">{is.sign}</text>}
          {q.label && <title>{q.label}: right click{side === 'after' ? ' for what it becomes' : ' for what it must be'}</title>}
          {show && q.label && <text x={(x + tx) / 2 + Math.cos(d - R / 2) * 13} y={(y + ty) / 2 + Math.sin(d - R / 2) * 13 + 3} className="label">{is.faint ?? q.label}</text>}
        </g> })}
    </g> }
  return <div className="rule-patch">
    <div className="about-row" role="group" aria-label="What it is about">{ABOUTS.map(a => <button type="button" key={a} className={`chip${p.about === a ? ' on' : ''}`} disabled={!may} onClick={() => { if (a !== p.about) put(about(rule, a), `${rule.id} is about ${SAY[a]}`) }}>{SAY[a]}</button>)}
      {(p.about === 'meeting' || p.about === 'end') && <small className="note">one at a time</small>}</div>
    {shown.length > 1 && <div className="cases-row" role="tablist">{shown.map((x, n) => <button type="button" role="tab" key={n} aria-selected={n === which} className={`chip${n === which ? ' on' : ''}`} onClick={() => setWhich(n)}>{x.when ? says(x.when) : 'always'}</button>)}</div>}
    {p.about === 'world' ? <p className="note">A rule about the whole world has no patch to draw; it is written on the right.</p> :
      <svg ref={svg} viewBox={`${-1.5 * S} ${-1.2 * S} ${AW + 4 * S} ${2.4 * S}`} className="patch" onPointerMove={e => { if (drag) { const [x, y] = toLocal(e); setDrag({ ...drag, x, y }) } }} onPointerUp={drop} onContextMenu={e => e.preventDefault()}>
        <text x={.5 * S} y={-.95 * S} className="side">before{c.when ? `: ${says(c.when)}` : ''}</text><text x={AW + .5 * S} y={-.95 * S} className="side">after</text>
        <path d={`M${AW / 2 + .25 * S} 0h${S * .5}m-8 -6l8 6l-8 6`} className="to" />
        {draw('before')}{draw('after')}
        {drag && <line x1={drag.from.kind === 'point' ? xy(drag.from, true)[0] + AW : tip(drag.from, true)[0]} y1={drag.from.kind === 'point' ? xy(drag.from, true)[1] : tip(drag.from, true)[1]} x2={drag.x} y2={drag.y} className="dragging" />}
      </svg>}
    {bad && <p className="why">{bad}</p>}
    {elsewhere.length > 0 && <div className="elsewhere"><small>Also, as written (change it on the right):</small>{elsewhere.map((d, n) => <code key={n}>{d.effect.do === 'written' ? d.effect.text : `${d.place}: ${d.effect.do}`}</code>)}</div>}
    <p className="hint">Right click a part for what it can be · after: drag a point onto another to fold it{p.about === 'ray' ? ', drag the ray to where it goes' : ''}</p>
    {dial && <Dial at={dial} title={dial.title} items={dial.items} close={() => setDial(null)} />}
  </div>
}

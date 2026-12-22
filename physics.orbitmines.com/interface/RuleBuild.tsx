/*
 * A RULE, WHOLLY IN HAND. On the stage, under its drawing: what it acts on (which thing, one or each, and when), and what it does,
 * line by line. Each line is the rule's own Ray, written with the words the kernel knows (physics/Kernel.ts, WORDS), offered as
 * it is typed and listed below with what each does. A line is changed, added, taken out or moved; every change is read, tried on
 * a small world, and only then put in, so what can't run is said at the line and nothing is lost. The cases above follow.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Value } from '../ray/Graph.ts'
import { line, read, type Rule, type Theory } from '../ray/Program.ts'
import { WORDS } from '../physics/Kernel.ts'
import type { Link } from './Link.ts'
import { tried } from './Rules.tsx'

const KINDS: [string, string][] = [['Ray', 'a ray'], ['Edge', 'two rays meeting'], ['Vertex', 'a point'], ['Boundary', 'the end of a ray'], ['Source', 'a body'], ['World', 'the whole world, once']]
const lines = (r: Rule) => r.body.construct === 'block' ? r.body.statements.map(s => line(s)) : [line(r.body)]
const text = (r: Rule, l: string[], at: { parameter: string, single: boolean, over: string, where: string }) =>
  `rule ${r.id} "${r.name.replace(/"/g, '')}"${r.rate ? ` | ${r.rate}` : ''} (${at.over === 'World' ? '' : `${at.parameter}: ${at.single ? '1 ' : ''}${at.over}${at.where.trim() ? `{${at.where.trim()}}` : ''}`}) => {\n${l.filter(x => x.trim()).map(x => `  ${x.trim()}`).join('\n')}\n}`

export function RuleBuild({ link, t, i, k, rule }: { link: Link, t: Theory, i: number, k: string, rule: Rule }) {
  const may = link.may.edit, at = `${link.id}/theory/rules/${k}`, was = JSON.stringify(rule)
  const [head, setHead] = useState({ parameter: rule.parameter, single: rule.single, over: rule.over, where: rule.where ? line(rule.where) : '' }), [draft, setDraft] = useState(() => lines(rule)), [bad, setBad] = useState<{ at: number, says: string } | null>(null), [focus, setFocus] = useState(-1)
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  // Changed elsewhere (undo, another person, the drawing above): what is shown follows.
  useEffect(() => { setHead({ parameter: rule.parameter, single: rule.single, over: rule.over, where: rule.where ? line(rule.where) : '' }); setDraft(lines(rule)); setBad(null) }, [was])
  /** Read, tried and put in; where it can't be, said at the line that makes it so. */
  const put = (l: string[], h = head, what = `changed ${rule.id} ${rule.name}`) => {
    let next: Rule
    try { next = read.rule(text(rule, l, h)) } catch (e) { return setBad({ at: lineOf(rule, l, h, e as Error), says: (e as Error).message }) }
    try { tried({ ...t, rules: t.rules.map((q, j) => j === i ? next : q) }) } catch (e) { return setBad({ at: whichLine(l, (e as Error).message), says: (e as Error).message }) }
    setBad(null); if (JSON.stringify(next) === was) return
    const r = link.graph.at(at).one?.value as Record<string, unknown>; link.done(what, link.graph.set(at, { ...r, program: next } as unknown as Value))
  }
  // Names it can speak of: itself, and what its lines define.
  const named = useMemo(() => { const out: [string, string][] = head.over === 'World' ? [] : [[head.parameter, head.over]]; for (const l of draft) { const m = l.match(/^\s*(\w+)\s*:=/); if (m) out.push([m[1], '']) } return out }, [draft, head])
  const offers = useMemo(() => { const all = new Set<string>(); for (const [n, kind] of named) for (const [K, ws] of Object.entries(WORDS)) if (!kind || K === kind) for (const w of Object.keys(ws)) for (const one of w.split(/,\s*/)) all.add(`${n}.${one.replace(/\(.*\)$/, '(')}`); return [...all] }, [named])
  const set = (n: number, v: string) => setDraft(d => d.map((x, j) => j === n ? v : x))
  const insert = (word: string) => { const w = word.split(/,\s*/)[0].replace(/\(.*\)$/, '('), who = head.over === 'World' ? '' : `${head.parameter}.`; if (focus >= 0 && inputs.current[focus]) { const el = inputs.current[focus]!, s = el.selectionStart ?? el.value.length, v = el.value.slice(0, s) + (/[\w)]$/.test(el.value.slice(0, s)) ? '.' : '') + w + el.value.slice(s); set(focus, v); setTimeout(() => el.focus(), 0) } else { const l = [...draft, `${who}${w}`]; setDraft(l); put(l, head, `${rule.id}: ${who}${w}`) } }
  const move = (n: number, by: number) => { const l = [...draft], [x] = l.splice(n, 1); l.splice(n + by, 0, x); setDraft(l); put(l, head, `moved a line of ${rule.id}`) }
  return <div className="rule-build" aria-label={`${rule.id} written by hand`}>
    <h3>What it acts on</h3>
    <p className="sentence acts">
      {head.over !== 'World' && <><select value={head.single ? '1' : 'each'} disabled={!may} aria-label="One or each" onChange={e => { const h = { ...head, single: e.target.value === '1' }; setHead(h); put(draft, h, `${rule.id} acts on ${h.single ? 'one' : 'each'}`) }}><option value="each">each</option><option value="1">one at a time</option></select> </>}
      <select value={head.over} disabled={!may} aria-label="What it acts on" onChange={e => { const h = { ...head, over: e.target.value, where: '' }; setHead(h); put(draft, h, `${rule.id} acts on ${e.target.value}`) }}>{KINDS.map(([K, says]) => <option key={K} value={K}>{says}</option>)}</select>
      {head.over !== 'World' && <>, called <input className="mono short" value={head.parameter} disabled={!may} aria-label="What it is called in the lines" onChange={e => setHead({ ...head, parameter: e.target.value.replace(/\W/g, '') || 'x' })} onBlur={() => put(draft.map(l => l.replace(new RegExp(`\\b${rule.parameter}\\b`, 'g'), head.parameter)), head, `${rule.id}: called it ${head.parameter}`)} />,
        {' '}where <input className="mono" value={head.where} placeholder="always" disabled={!may} aria-label="When it acts" onChange={e => setHead({ ...head, where: e.target.value })} onBlur={() => put(draft)} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }} />
        <span className="words">{Object.entries(WORDS[head.over] ?? {}).filter(([w]) => !/[(,]/.test(w)).slice(0, 8).map(([w, says]) => <button type="button" key={w} className={`chip${new RegExp(`\\b${w}\\b`).test(head.where) ? ' on' : ''}`} title={says} disabled={!may} onClick={() => { const on = new RegExp(`\\b${w}\\b`).test(head.where), where = on ? head.where.replace(new RegExp(`\\s*&?\\s*!?\\b${w}\\b\\s*&?\\s*`), ' & ').replace(/^\s*&\s*|\s*&\s*$/g, '').trim() : [head.where.trim(), w].filter(Boolean).join(' & '), h = { ...head, where }; setHead(h); put(draft, h, `${rule.id} acts ${on ? 'not only' : 'only'} where ${w}`) }}>{w}</button>)}</span></>}
    </p>
    <h3>What it does, line by line</h3>
    <datalist id={`offers-${k}`}>{offers.map(o => <option key={o} value={o} />)}</datalist>
    <ol className="lines">{draft.map((l, n) => <li key={n} className={bad?.at === n ? 'wrong' : ''}>
      <input ref={e => { inputs.current[n] = e }} className="mono" value={l} list={`offers-${k}`} disabled={!may} spellCheck={false} aria-label={`line ${n + 1}`} onFocus={() => setFocus(n)} onChange={e => set(n, e.target.value)} onBlur={() => put(draft)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); const d = [...draft]; d.splice(n + 1, 0, ''); setDraft(d); setTimeout(() => inputs.current[n + 1]?.focus(), 0) } if (e.key === 'Backspace' && !l && draft.length > 1) { e.preventDefault(); const d = draft.filter((_, j) => j !== n); setDraft(d); put(d, head, `took a line out of ${rule.id}`); setTimeout(() => inputs.current[Math.max(0, n - 1)]?.focus(), 0) } }} />
      {may && <span className="line-acts"><button type="button" title="Earlier" disabled={!n} onClick={() => move(n, -1)}>↑</button><button type="button" title="Later" disabled={n === draft.length - 1} onClick={() => move(n, 1)}>↓</button><button type="button" title="Take this line out" onClick={() => { const d = draft.filter((_, j) => j !== n); setDraft(d.length ? d : ['']); put(d, head, `took a line out of ${rule.id}`) }}>×</button></span>}
      {bad?.at === n && <small className="why">{bad.says}</small>}
    </li>)}</ol>
    {bad && bad.at < 0 && <p className="why">{bad.says}</p>}
    {may && <button type="button" className="link" onClick={() => { setDraft([...draft, '']); setTimeout(() => inputs.current[draft.length]?.focus(), 0) }}>+ a line</button>}
    <details className="vocabulary"><summary>Every word it can use, and what it does</summary>{Object.entries(WORDS).map(([K, ws]) => <section key={K}><h4>{K}</h4>{Object.entries(ws).map(([w, says]) => <button type="button" key={w} className="word" disabled={!may} title="Put it in the line being written, or as a new line" onMouseDown={e => e.preventDefault()} onClick={() => insert(w)}><code>{w}</code><small>{says}</small></button>)}</section>)}</details>
  </div>
}
/** Which line a reading error is at: the line counted from the error's place in the text. */
function lineOf(r: Rule, l: string[], h: { parameter: string, single: boolean, over: string, where: string }, e: Error & { at?: number }): number {
  if (typeof e.at !== 'number') return -1; let at = e.at - (text(r, [], h).indexOf('{\n') + 2)
  for (let n = 0; n < l.length; n++) { if (!l[n].trim()) continue; at -= l[n].trim().length + 3; if (at < 0) return n } return -1
}
/** A message from running it that names one of the lines' words: that line. */
function whichLine(l: string[], says: string): number { const m = says.match(/[`"]([^`"]+)[`"]/); if (!m) return -1; const w = new RegExp(`(?<![\\w.])${m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w])`); return l.findIndex(x => w.test(x)) }

/*
 * A RULE ON THE STAGE. Clicked on the left, a rule is what is edited: drawn large in the middle, before and after, every ray, sign
 * and the space between changed by clicking it there (Rules.tsx, Edit), with every case it can meet beneath, read off by running
 * it. Its parts are on the right as tiles, as a world's are: how it is written, in every language it runs in, where it stands in
 * the theory, and what follows from the theory (Theorems.tsx). Escape, or the way back, is the world again.
 */
import { useEffect, useMemo, useState } from 'react'
import type { Value } from '../ray/Graph.ts'
import { read } from '../ray/Program.ts'
import { draw, drawing, type Drawing } from '../session/Drawing.ts'
import { cases } from '../physics/Reading.ts'
import { key, readingsOf, rulesOf, theoryOf } from '../session/Session.ts'
import { Drawn, Icon } from './parts.tsx'
import { Describe } from './Describe.tsx'
import { Stage, Tile, Scrub } from './Flow.tsx'
import { Edit, Equation, Sides, put, tried } from './Rules.tsx'
import type { Link } from './Link.ts'
import { RestsOnIt } from './Theorems.tsx'

function useRule(link: Link, k: string) {
  const { graph, id } = link, version = graph.version(`${id}/theory`), entries = rulesOf(graph, id), i = entries.findIndex(e => e[0] === k)
  const t = useMemo(() => { try { return theoryOf(graph, id, true) } catch { return null } }, [version]), readings = readingsOf(graph, id)
  return { entries, i, t, readings, r: entries[i]?.[1], rule: t?.rules[i] }
}
export function RuleStage({ link, k, close, room }: { link: Link, k: string, close: () => void, room: { left: number, right: number } }) {
  const { entries, i, t, readings, r, rule } = useRule(link, k), text = JSON.stringify([rule, t?.fields, t?.carried])
  const d = useMemo(() => t && i >= 0 ? drawing(t, i) : null, [text]), all = useMemo(() => { try { return t && i >= 0 ? cases(t, i, readings) : [] } catch (e) { return (e as Error).message } }, [text, JSON.stringify(readings)])
  const [big, setBig] = useState(0), [after, setAfter] = useState(false)
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === 'Escape' && !(e.target as Element)?.closest?.('input,textarea')) close() }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  // The case shown largest goes from before to after and back, so what the rule does is seen happen.
  useEffect(() => { const t = setInterval(() => setAfter(a => !a), 1400); return () => clearInterval(t) }, [])
  if (!t || !rule || !r) return <section className="stage rule-stage" style={{ left: room.left, right: room.right }}><p className="bad panel">This rule is not there any more. <button type="button" className="link" onClick={close}>Back</button></p></section>
  const at = `${link.id}/theory/rules/${k}`, may = link.may.edit
  const change = (next: Drawing) => { try { const n = draw(t, i, next); tried(n); put(link, t, n, entries, `drew ${rule.id} ${rule.name}`) } catch (e) { link.tell((e as Error).message) } }
  const shown = typeof all === 'string' ? null : all[Math.min(big, all.length - 1)]
  return <section className="stage rule-stage" style={{ left: room.left, right: room.right }} aria-label={`the rule ${rule.id} ${rule.name}`}>
    <header className="rule-head"><button type="button" className="back" onClick={close} title="Back to the world (Esc)"><Icon of="back" size={16} /> the world</button><b className="mono">{rule.id}</b>
      <input className="rule-title" value={rule.name} disabled={!may} aria-label="Its name" onChange={e => link.done(`named ${rule.id}`, link.graph.set(at, { ...r, program: { ...rule, name: e.target.value } } as unknown as Value))} />
      <button type="button" className="switch" aria-pressed={r.on !== false} title={r.on === false ? 'Off: it is not run' : 'On'} disabled={!may} onClick={() => link.done(`switched ${rule.id} ${r.on === false ? 'on' : 'off'}`, link.graph.set(at, { ...r, on: r.on === false } as unknown as Value))} /></header>
    {d && <div className="rule-big"><p className="hint">Click a ray, a sign or the space between: the rule is written again, and every case below follows.</p><Edit key={d.of} t={t} d={d} set={change} /></div>}
    {shown && <div className="rule-play" aria-label="what it does, happening"><div className={after ? 'faded' : ''}><Drawn of={shown.before} scale={56} /><small>before</small></div><span className="to">→</span><div className={after ? '' : 'faded'}>{shown.after.slice(0, 1).map((a, m) => <Drawn key={m} of={a.picture} scale={56} />)}<small>after{shown.after.length > 1 ? `, ${Math.round(shown.after[0].share * 100)}% of the time` : ''}</small></div></div>}
    <h3>Every case it can meet{typeof all !== 'string' ? `: ${all.length}` : ''}</h3>
    {typeof all === 'string' ? <p className="bad">{all}</p> : <div className="cases big">{all.map((c, n) => <button type="button" key={n} className={`case${n === big ? ' on' : ''}`} onClick={() => setBig(n)}><Drawn of={c.before} scale={30} /><span className="to">→</span><span>{c.after.slice(0, 4).map((a, m) => <span key={m} className="after"><Drawn of={a.picture} scale={30} />{a.share < .999 && <small>{Math.round(a.share * 100)}%</small>}</span>)}{c.after.length > 4 && <small>and {c.after.length - 4} more</small>}</span>{c.note && <small className="note">{c.note}</small>}</button>)}{!all.length && <p className="note">Nothing changes in any case it can meet.</p>}</div>}
    <Describe link={link} kind="rule" of={k} />
  </section>
}

/** The rule's parts, on the right: how it is written, where it stands among the others, and what can be done with it. */
export function RuleFlow({ link, k, close, openTheorem }: { link: Link, k: string, close: () => void, openTheorem: (id: string) => void }) {
  const { entries, i, t, r, rule } = useRule(link, k), [open, setOpen] = useState('text'), [side, setSide] = useState('text'), { graph, id } = link, may = link.may.edit
  if (!t || !rule || !r) return null
  const at = `${id}/theory/rules/${k}`, tile = (x: string) => ({ on: open === x, act: () => setOpen(open === x ? '' : x) })
  const moveTo = (n: number) => { const to = Math.max(0, Math.min(entries.length - 1, n)); if (to === i) return; const ids = entries.map(e => e[0]).filter(x => x !== k); ids.splice(to, 0, k); link.done(`moved ${rule.id} to ${to + 1}`, ...ids.map((x, o) => graph.set(`${id}/theory/rules/${x}`, { ...entries.find(e => e[0] === x)![1], order: o } as unknown as Value))) }
  return <div className="flow">
    <header className="flow-head"><b>{rule.id} {rule.name}</b><small>{r.on === false ? 'off: not run' : `the ${ordinal(entries.slice(0, i).filter(e => e[1].on !== false).length + 1)} rule run each tick`}</small></header>
    <Stage name="Written" icon="code">
      <Tile icon="code" name="As Ray" sub="what it says, word by word; and in every language it runs in" {...tile('text')}><Sides t={t} i={i} side={side} setSide={setSide} rule={rule} set={x => { const program = read.rule(x), n = { ...t, rules: t.rules.map((q, j) => j === i ? program : q) }; tried(n); link.done(`wrote ${program.id} ${program.name}`, graph.set(at, { ...r, program } as unknown as Value)) }} /></Tile>
    </Stage>
    <Stage name="Its equation" icon="measure">
      <Tile icon="measure" name="As an equation" sub="the continuous form of it: how likely each way is lit, tick by tick" {...tile('equation')}><Equation t={t} readings={readingsOf(graph, id)} only={rule.id} /></Tile>
    </Stage>
    <Stage name="In the theory" icon="rules">
      <Tile icon="rules" name={`${i + 1} of ${entries.length}`} sub="where it stands: earlier rules act first" {...tile('order')}>
        <p className="sentence">Run as rule <Scrub value={i + 1} min={1} max={entries.length} set={n => moveTo(Math.round(n) - 1)} /> of {entries.length} · <button type="button" className="link" disabled={!may} onClick={() => { const ids = new Set(t.rules.map(x => x.id)); let n = 2; while (ids.has(`${rule.id}.${n}`)) n++; link.done(`copied ${rule.id}`, graph.set(`${id}/theory/rules/${key()}`, { ...r, order: i + .5, program: { ...rule, id: `${rule.id}.${n}` } } as unknown as Value)) }}>twice</button> · <button type="button" className="link" disabled={!may} onClick={() => { link.done(`took away ${rule.id}`, graph.drop(at)); close() }}>take it away</button></p>
      </Tile>
    </Stage>
    <Stage name="What rests on it" icon="measure"><RestsOnIt link={link} name={rule.name} open={openTheorem} /></Stage>
  </div>
}
const ordinal = (n: number) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`

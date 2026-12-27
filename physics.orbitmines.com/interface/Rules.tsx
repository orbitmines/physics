// The rules as cards: each a drawing of before and after. What a drawing shows is what the rule does, read off by running
// it; click a ray, a sign, or the space between, and the rule is written again.
import { useEffect, useMemo, useState } from 'react'
import { read, write, type Rule, type Theory } from '../ray/Program.ts'
import type { Value } from '../ray/Graph.ts'
import { NEW, type Drawing, type Goes, type Meet } from '../session/Drawing.ts'
import { cases, equation } from '../physics/Reading.ts'
import { AS_WRITTEN, World } from '../physics/World.ts'
import { READINGS, WORDS, type Readings } from '../physics/Kernel.ts'
import { LANGUAGES } from '../languages/index.ts'
import type { Language } from '../languages/Language.ts'
import { THEORIES, key, readingsOf, rulesOf, theoryOf, useTheory, type Shape } from '../session/Session.ts'
import { Button, Dot, Drawn, Icon, One, Ray, Text, copy } from './parts.tsx'
import { Describe } from './Describe.tsx'
import { useTheorems } from './Theorems.tsx'
import { LawsList, LawsRing, lawsAll } from './Laws.tsx'
import { Dial, type DialItem } from './Flow.tsx'
import type { Link } from './Link.ts'
export type Entry = [string, Shape['theory']['rules'][string]]

export function put(link: Link, was: Theory, next: Theory, entries: Entry[], what: string) {
  const { graph, id } = link, out = next.rules.flatMap((r, i) => JSON.stringify(r) === JSON.stringify(was.rules[i]) ? [] : [graph.set(`${id}/theory/rules/${entries[i][0]}`, { ...entries[i][1], program: r } as unknown as Value)])
  if (JSON.stringify(next.fields) !== JSON.stringify(was.fields)) out.push(graph.set(`${id}/theory/fields`, next.fields as unknown as Value)); if (JSON.stringify(next.carried) !== JSON.stringify(was.carried)) out.push(graph.set(`${id}/theory/carried`, next.carried))
  link.done(what, ...out)
}
/** The smallest world there is, to see that a theory runs before it is put in. */
export const tried = (t: Theory) => { new World({ theory: t, space: { geometry: 'BCC8', size: [4, 4, 4], ends: ['closed', 'closed', 'closed'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1 }) }

export function Rules({ link, now, opened, open, theorem, openTheorem }: { link: Link, now: number, /** The rule on the stage, and putting one there. */ opened?: string | null, open?: (k: string | null) => void, /** The theorem on the stage. */ theorem?: string | null, openTheorem?: (id: string | null) => void }) {
  const { graph, id } = link, entries = rulesOf(graph, id), version = graph.version(`${id}/theory`), t = useMemo(() => { try { return theoryOf(graph, id, true) } catch { return null } }, [version]), readings = readingsOf(graph, id)
  const [adding, setAdding] = useState(false), [laws, setLaws] = useState(lawsAll)
  useEffect(() => { if (!laws) return; const f = (e: KeyboardEvent) => { if (e.key === 'Escape' && !(e.target as Element)?.closest?.('input,textarea')) setLaws(false) }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [laws])
  if (!t) return <p className="bad">These rules can't be read. Start from others, or undo.</p>
  const ring = <LawsRing link={link} on={laws} toggle={() => setLaws(!laws)} />
  if (laws) return <div className="rules"><Theories link={link} t={t} ring={ring} /><LawsList link={link} openTheorem={openTheorem ? (x: string) => openTheorem(x) : undefined} /></div>
  return <div className="rules">
    <Theories link={link} t={t} ring={ring} />
    <Warnings link={link} t={t} openTheorem={openTheorem} />
    <>
      {entries.map((e, i) => <Card key={e[0]} link={link} t={t} entry={e} entries={entries} i={i} readings={readings} opened={opened === e[0]} onStage={open ? () => open(opened === e[0] ? null : e[0]) : undefined} now={e[1].on !== false && entries.slice(0, i).filter(x => x[1].on !== false).length === now} />)}
      {adding ? <div className="chips wide">{NEW.map(n => <button type="button" className="chip" key={n.name} title="Added, and opened on the stage to be drawn as it should be" onClick={() => { const ids = new Set(t.rules.map(r => r.id)), first = read.rule(n.text); let id_ = first.id, m = 2; while (ids.has(id_)) id_ = `${first.id}.${m++}`; const program = { ...first, id: id_ }, k = key(); setAdding(false); link.done(`added ${program.id}`, graph.set(`${id}/theory/rules/${k}`, { program, order: entries.length, on: true } as unknown as Value)); open?.(k) }}>{n.name}</button>)}</div> : <Button icon="add" small title="Another rule" act={() => setAdding(true)}>Another rule</Button>}
      <details className="readings"><summary><b>What the rules leave open</b><small>{(() => { const off = (Object.keys(SAYS) as (keyof Readings)[]).filter(k => (readings[k] ?? READINGS[k][0]) !== READINGS[k][0]); return off.length ? off.map(k => `${SAYS[k][0]}: ${SAYS[k][1][readings[k] as string] ?? readings[k]}`).join(' · ') : 'each read as G is written' })()}</small></summary><Open link={link} readings={readings} /></details>
      <Describe link={link} kind="newrule" />
    </>
  </div>
}
function Card({ link, t, entry: [k, r], entries, i, readings, now, opened, onStage }: { link: Link, t: Theory, entry: Entry, entries: Entry[], i: number, readings: Readings, now: boolean, opened?: boolean, onStage?: () => void }) {
  const [open, setOpen] = useState(false), { graph, id } = link, rule = t.rules[i], text = JSON.stringify([rule, t.fields, t.carried]), at = `${id}/theory/rules/${k}`
  const all = useMemo(() => { try { return cases(t, i, readings) } catch (e) { return (e as Error).message } }, [text, JSON.stringify(readings)])
  const move = (by: number) => { const o = entries[i + by]; if (o) link.done(`moved ${rule.id}`, graph.set(at, { ...r, order: i + by } as unknown as Value), graph.set(`${id}/theory/rules/${o[0]}`, { ...o[1], order: i } as unknown as Value), ...entries.flatMap(([x, e], n) => n === i || n === i + by || e.order === n ? [] : [graph.set(`${id}/theory/rules/${x}`, { ...e, order: n } as unknown as Value)])) }
  const [dial, setDial] = useState<{ x: number, y: number } | null>(null), may = link.may.edit, [naming, setNaming] = useState(false), [over, setOver] = useState(false)
  const rename = (name: string) => { setNaming(false); name = name.trim(); if (!name || name === rule.name) return; const program = { ...rule, name }; try { tried({ ...t, rules: t.rules.map((q, j) => j === i ? program : q) }) } catch (e) { return link.tell((e as Error).message) } link.done(`named ${rule.id} ${name}`, graph.set(at, { ...r, program } as unknown as Value)) }
  /** The same rule once more, just after it, under the next name that is free: `/c.2`, `/c.3`… */
  const twice = () => { const ids = new Set(t.rules.map(x => x.id)); let n = 2; while (ids.has(`${rule.id}.${n}`)) n++; const copy = { ...rule, id: `${rule.id}.${n}` }; try { tried({ ...t, rules: [...t.rules.slice(0, i + 1), copy, ...t.rules.slice(i + 1)] }) } catch (e) { return link.tell((e as Error).message) }
    link.done(`copied ${rule.id}`, graph.set(`${id}/theory/rules/${key()}`, { ...r, order: i + .5, program: copy } as unknown as Value)) }
  const items: DialItem[] = [
    ...(onStage ? [{ icon: 'look', name: opened ? 'Back to the world' : 'Open it on the stage', act: onStage }] : []),
    ...(may ? [{ icon: 'add', name: 'A rule like this one', act: () => twice() },
      { icon: r.on === false ? 'see' : 'hide', name: r.on === false ? 'Run it again' : 'Do not run it', act: () => link.done(`switched ${rule.id} ${r.on === false ? 'on' : 'off'}`, graph.set(at, { ...r, on: r.on === false } as unknown as Value)) },
      ...(i ? [{ icon: 'up', name: 'Earlier', act: () => move(-1) }] : []), ...(i < entries.length - 1 ? [{ icon: 'down', name: 'Later', act: () => move(1) }] : []),
      { icon: 'words', name: 'Name it', act: () => setNaming(true) },
      { icon: 'talk', name: 'Say what it should do', act: () => setOpen(true) },
      { icon: 'out', name: 'Take it away', act: () => link.done(`took away ${rule.id}`, graph.drop(at)) }] : []),
  ]
  return <article className={`card${r.on === false ? ' off' : ''}${now ? ' next' : ''}${opened ? ' opened' : ''}${over ? ' over' : ''}${link.fresh.has(`theory/rules/${k}`) ? ' changed' : ''}`} onPointerDown={() => link.seen(`theory/rules/${k}`)}
    onDragOver={e => { if (may && e.dataTransfer.types.includes('text/x-rule')) { e.preventDefault(); setOver(true) } }} onDragLeave={() => setOver(false)} onDrop={e => { setOver(false); const from = e.dataTransfer.getData('text/x-rule'); if (from && from !== k) { e.preventDefault(); const j = entries.findIndex(([x]) => x === from); if (j >= 0) link.done(`moved ${t.rules[j]?.id ?? 'a rule'}`, ...(() => { const o = entries.filter(([x]) => x !== from); o.splice(o.findIndex(([x]) => x === k) + (j < i ? 1 : 0), 0, entries[j]); return o.flatMap(([x, q], n) => q.order === n ? [] : [graph.set(`${id}/theory/rules/${x}`, { ...q, order: n } as unknown as Value)]) })()) } }}
    onContextMenu={e => { if ((e.target as Element).closest('input,textarea')) return; e.preventDefault(); setDial({ x: e.clientX, y: e.clientY }) }}>
    {dial && <Dial at={dial} title={`${rule.id} ${rule.name}`} items={items} close={() => setDial(null)} />}
    <header><button type="button" className="switch" title={r.on === false ? 'Off: it is not run' : 'On'} aria-pressed={r.on !== false} onClick={() => link.done(`switched ${rule.id} ${r.on === false ? 'on' : 'off'}`, graph.set(at, { ...r, on: r.on === false } as unknown as Value))} />{naming ? <input className="rule-name-input" autoFocus defaultValue={rule.name} aria-label="Its name" onBlur={e => rename(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); if (e.key === 'Escape') setNaming(false) }} /> : <button type="button" className="rule-name" draggable={may} onDragStart={e => { e.dataTransfer.setData('text/x-rule', k); e.dataTransfer.effectAllowed = 'move' }} title={`${opened ? 'Back to the world' : 'Open it on the stage: drawn large, every case it meets, changed there'}${may ? ' · double click to name it · drag to put it earlier or later' : ''}`} onClick={onStage} onDoubleClick={e => { if (may) { e.preventDefault(); setNaming(true) } }}><b>{rule.id}</b><span>{rule.name}</span></button>}<i />
      <span onClick={e => { const q = (e.currentTarget as HTMLElement).getBoundingClientRect(); setDial({ x: q.left + q.width / 2, y: q.top + q.height / 2 }) }}><Button icon="more" small title="What can be done with it (or right click the card)" on={!!dial} act={() => { }} /></span></header>
    {open && <Describe link={link} kind="rule" of={k} />}
    {typeof all === 'string' ? <p className="bad">{all}</p> : <button type="button" className="cases mini" title="Open it on the stage: full control over what it acts on and what it does" onClick={onStage}>{all.slice(0, 3).map((c, n) => <span className="case" key={n}><Drawn of={c.before} scale={22} /><span className="to">→</span>{c.after.slice(0, 1).map((a, m) => <Drawn key={m} of={a.picture} scale={22} />)}{c.after.length > 1 && <small>+{c.after.length - 1}</small>}</span>)}{all.length > 3 && <small className="more">{all.length - 3} more cases</small>}{!all.length && <small className="note">Nothing changes in any case it meets.</small>}</button>}
  </article>
}
/** The same rule in every language it runs in. Only the first can be written in. */
export function Sides({ t, i, side, setSide, rule, set }: { t: Theory, i: number, side: string, setSide: (x: string) => void, rule: Rule, set: (x: string) => void }) {
  const text = write.rule(rule), l = LANGUAGES.map(x => x()).find(x => x.id === side), code = useMemo(() => l ? kernelText(l, t, i) : '', [side, JSON.stringify(t)])
  return <div className="sides"><span className="chips"><button type="button" className={side === 'text' ? 'chip on' : 'chip'} onClick={() => setSide('text')}>Ray</button>{LANGUAGES.map(x => x()).filter(x => x.id !== 'js').map(x => <button type="button" key={x.id} className={side === x.id ? 'chip on' : 'chip'} onClick={() => setSide(x.id)}>{x.name}</button>)}</span>
    {side === 'text' ? <><Write text={text} set={set} /><Words over={rule.over} /></> : <pre className="code" tabIndex={0}>{code}</pre>}</div>
}
export function kernelText(l: Language, t: Theory, i: number) { try { const w = new World({ theory: t, space: { geometry: 'BCC8', size: [4, 4, 4], ends: ['closed', 'closed', 'closed'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1 }), run = w.written(1); if ('places' in l) { let s = 0, c = 0; (l as { places: object }).places = Object.fromEntries(run.lists.map(x => [x.name, x.name in w.fixedLayout ? { buffer: 'C', at: (c += x.length) - x.length } : { buffer: 'S', at: (s += x.length) - x.length }])) } return w.lowered.passes[i].kernels.map(k => l.kernel(k)).join('\n\n').replaceAll('&S[', '&S_[') } catch (e) { return (e as Error).message } }
/** Text that is only taken once it reads and runs. */
export function Write({ text, set, lines }: { text: string, set: (x: string) => void, lines?: number }) {
  const [x, setX] = useState(text), [bad, setBad] = useState(''); useEffect(() => { setX(text); setBad('') }, [text]); const give = () => { try { set(x); setBad('') } catch (e) { setBad((e as Error).message) } }
  return <div className="write"><textarea className="mono" spellCheck={false} value={x} rows={lines ?? Math.min(22, x.split('\n').length + 1)} aria-label="The rule as text" onChange={e => setX(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) give(); if (e.key === 'Tab') { e.preventDefault(); const a = e.currentTarget, s = a.selectionStart; setX(x.slice(0, s) + '  ' + x.slice(a.selectionEnd)); requestAnimationFrame(() => a.setSelectionRange(s + 2, s + 2)) } }} />{bad && <em className="bad">{bad}</em>}{x !== text && <span className="chips"><Button small title="Use it" keys="Ctrl ⏎" act={give}>Use it</Button><Button small title="As it was" act={() => { setX(text); setBad('') }}>As it was</Button></span>}</div>
}
const Words = ({ over }: { over: string }) => { const all = { [over]: WORDS[over], ...(over !== 'Ray' ? { Ray: WORDS.Ray } : {}), ...(over !== 'Vertex' ? { Vertex: WORDS.Vertex } : {}), rays: WORDS.rays, Source: WORDS.Source, 'By themselves': WORDS.World }; return <details><summary>Words a rule may use</summary>{Object.entries(all).map(([k, ws]) => ws && <div key={k}><b>{k}</b><dl>{Object.entries(ws).map(([w, says]) => <div key={w}><dt>{w}</dt><dd>{says}</dd></div>)}</dl></div>)}</details> }
function Whole({ link, t }: { link: Link, t: Theory }) {
  return <><Write text={write.theory(t)} lines={30} set={x => { const n = read.theory(x); if (!n.rules.length) throw new Error('There is no rule in it'); tried(n); link.done(`wrote the theory ${n.name}`, ...useTheory(link.graph, link.id, n)) }} /><span className="chips"><Button small title="Copy" act={() => void copy(write.theory(t)).then(() => link.tell('Copied'))}>Copy</Button>{Object.keys(THEORIES).map(n => <button type="button" className="chip" key={n} onClick={() => link.done(`put in ${n}`, ...useTheory(link.graph, link.id, read.theory(THEORIES[n])))}>{read.theory(THEORIES[n]).name}</button>)}</span></>
}
/** The continuous form of the rules, or of one of them (`only`, its id). */
export function Equation({ t, readings, only }: { t: Theory, readings: Readings, only?: string }) {
  const e = useMemo(() => { try { return equation(t, readings) } catch (e) { return (e as Error).message } }, [JSON.stringify([t, readings])])
  return <div className="equation">{typeof e === 'string' ? <p className="bad">{e}</p> : e.filter(x => !only || x.rule === only).map(x => <section key={x.rule}><h3><b>{x.rule}</b> {x.name}</h3>{x.lines.map(l => <p key={l}>{l}</p>)}</section>)}<p className="note">ρ: how likely a way is lit; ρ̄ the one facing it; F the folds on a way. Read off by running each rule in every case it can meet, taking one thing: that a way being lit says nothing about the one beside it. “Beside each other” shows how far that holds.</p></div>
}
type Answer = { id: string, asks: string, says: string, was: string, law?: string, wasLaw?: string, stands: boolean, differs: boolean }
/**
 * WARNINGS, not a list of theorems: what is derived from these rules (physics/Derivation.ts), beside what it makes of G. Nothing is
 * said where these are G's own rules. Where they differ: which laws come out otherwise (each opens its derivation on the stage),
 * or that they are not proved yet, and proving them.
 */
function Warnings({ link, t, openTheorem }: { link: Link, t: Theory, openTheorem?: (id: string | null) => void }) {
  const text = write.theory(t), [p, setP] = useState<{ name: string, changed: string[], gone: string[], job?: number, answers?: Answer[] } | null>(null), [bad, setBad] = useState(''), [last, setLast] = useState(''), [all, setAll] = useState(false)
  const ask = (go = false) => void link.ask('proof', { go }).then(x => { setP(x); setBad('') }, e => setBad((e as Error).message)), told = link.data['@proof'] ?? 0
  useEffect(() => { ask() }, [text, told]); useEffect(() => { if (p?.job === undefined) return; const t = setInterval(() => { ask() }, 3000); return () => clearInterval(t) }, [p?.job, text])
  // One of the theories as it is written here: what follows from it is derived already.
  const own = Object.values(THEORIES).some(x => write.theory(read.theory(x)) === text) ? t.name : null, theorems = useTheorems(link).list
  if (own && theorems && (own === 'G' || theorems.some(x => x.answers.some(a => a.theory === own)))) {
    const off = theorems.flatMap(x => { const g = x.answers.find(a => a.theory === 'G'), h = x.answers.find(a => a.theory === own); return g && h && (g.stands && !h.stands || g.says !== h.says) ? [{ id: x.id, asks: x.asks, was: g.says, says: h.says }] : [] })
    if (own === 'G' || !off.length) return null
    return <div className="warn"><b>⚠ {off.length} of G's laws come out otherwise under {own}</b>
      <ul>{(all ? off : off.slice(0, 5)).map(a => <li key={a.id}><button type="button" className="link" title={`${a.asks}\nunder G: ${a.was}\nhere: ${a.says || 'no law follows'}`} onClick={() => openTheorem?.(a.id)}>{a.asks || a.id}</button></li>)}</ul>
      {off.length > 5 && <button type="button" className="link" onClick={() => setAll(!all)}>{all ? 'fewer' : `all ${off.length}`}</button>}</div>
  }
  if (bad) return <p className="warn bad">{bad}</p>
  if (!p || (!p.changed.length && !p.gone.length)) return null
  const changed = [...p.changed, ...p.gone.map(g => `${g} taken away`)].join(', '), off = p.answers?.filter(a => a.differs || !a.stands) ?? []
  if (p.job !== undefined) return <div className="warn"><b>Deriving from these rules<i className="dots" /></b><small>about a minute{last ? ` · ${last}` : ''}</small></div>
  const n = p.changed.length + p.gone.length
  if (!p.answers) return <div className="warn"><b title={`Changed from G: ${changed}`}>⚠ Not derived: {n} {n === 1 ? 'rule differs' : 'rules differ'} from G</b><small>Which of G's {theorems?.length ?? ''} laws still follow is not known.</small>{link.here ? <Button small title="Derives every theorem from these rules, as G's are" act={() => ask(true)}>Derive them, about a minute</Button> : <small>Who runs this can prove them.</small>}</div>
  if (!off.length) return <div className="warn good"><b>✓ Every law comes out as under G</b><small>changed: {changed}</small></div>
  return <div className="warn"><b>⚠ {off.length} of G's laws don't follow from these rules</b><small>changed: {changed}</small>
    <ul>{(all ? off : off.slice(0, 5)).map(a => <li key={a.id}><button type="button" className="link" title={`${a.asks}\nunder G: ${a.was}\nhere: ${a.says || 'no law follows'}`} onClick={() => openTheorem?.(a.id)}>{a.asks || a.id}</button></li>)}</ul>
    {off.length > 5 && <button type="button" className="link" onClick={() => setAll(!all)}>{all ? 'fewer' : `all ${off.length}`}</button>}</div>
}
export const SAYS: Record<keyof Readings, [string, Record<string, string>]> = {
  keeps: ['A body keeps', { 'what it meets': 'what it meets, let go in pairs', nothing: 'nothing it meets' }],
  holds: ['A way holds', { one: 'one ray', many: 'as many as come', xor: 'one, two are none' }], carried: ['A body whose point is folded', { 'goes along': 'goes along', stays: 'holds it back', 'goes along and keeps going': 'goes along, keeps going', 'is pushed': 'stays whole, pushed where it sank' }], meets: ['Two rays meet', { 'across an edge': 'facing across an edge', 'on a point too': 'also landing on one point' }],
  lights: ['A body lights', { 'its points': 'its own points', 'all it holds': 'all it holds' }], folds: ['What folds', { 'standing points': 'standing points', 'all it holds': 'all a point holds' }], grows: ['Creation with nothing to give back', { yes: 'makes space', no: 'does not' }],
  trades: ['Refraction at a point, a tick', { 'every match': 'every trade that matches', 'one a point': 'one trade', 'a ray once': 'a ray traded once at most', 'head-on': 'facing pairs only', 'one a point, head-on': 'one trade, facing pairs only', 'one try a point': 'one try', 'one a point on a coin of .5': 'one trade, on half the ticks' }],
}
export function Open({ link, readings }: { link: Link, readings: Readings }) {
  return <div className="open">{(Object.keys(SAYS) as (keyof Readings)[]).map(k => <One key={k} label={SAYS[k][0]} value={readings[k] as string} of={(READINGS[k] as string[]).map((v, i) => [v, SAYS[k][1][v], i ? undefined : 'As G is written'] as const)} set={v => link.done(`read "${SAYS[k][0]}" another way`, link.graph.set(`${link.id}/readings`, { ...readings, [k]: v }))} />)}<p className="hint">Each is a place where G's text can be read more than one way; the first is as it is written.</p></div>
}

// ---- Drawings that are changed by hand ----
const next = <T,>(of: readonly T[], x: T) => of[(of.indexOf(x) + 1) % of.length]
export function Edit({ t, d, set }: { t: Theory, d: Drawing, set: (d: Drawing) => void }) {
  const signed = t.fields.some(f => f.name === 'polarity')
  if (d.of === 'meet') {
    const [pp, mm] = d.cases, even = signed && JSON.stringify({ ...pp, a: 0, b: 0 }) === JSON.stringify({ ...mm, a: 0, b: 0 }), [apart, setApart] = useState(false), shown = even && !apart ? [0, 2] : d.cases.map((_, i) => i)
    const change = (i: number, c: Meet) => set({ ...d, cases: d.cases.map((x, j) => j === i ? c : even && !apart && i === 0 && j === 1 ? { ...c, a: -1, b: -1 } : x) })
    return <div className="cases">{shown.map(i => <Met key={i} c={d.cases[i]} signed={signed} set={c => change(i, c)} />)}
      <span className="chips">{even && <button type="button" className={apart ? 'chip on' : 'chip'} title="Draw + + and − − each its own way" onClick={() => setApart(!apart)}>+ and − apart</button>}<button type="button" className={d.behind ? 'chip on' : 'chip'} title="Where a ray is gone and the way behind it is dark, a point of space is made there" onClick={() => set({ ...d, behind: !d.behind })}>leaves space behind</button></span></div>
  }
  if (d.of === 'trade') {
    // Two lit ways for the two dark ones with the same sum: on a cross, the two along x for the two along y, and back
    const cross = (lit: number[]) => <svg viewBox="0 0 86 86" width={86} height={86} className="drawn">{[0, 1, 2, 3].map(i => <line key={i} x1={43} y1={43} x2={43 + 34 * Math.cos(i * Math.PI / 2)} y2={43 - 34 * Math.sin(i * Math.PI / 2)} stroke="#ffffff1c" />)}{lit.map(i => <Ray key={i} x={43} y={43} way={i * Math.PI / 2} kind={{}} long={24} />)}<Dot x={43} y={43} /></svg>
    return <div className="cases"><div className="case">{cross([0, 2])}<span className="to">→</span>{cross([1, 3])}<small>half the time</small></div><p className="note">Every trade a point's ways allow - two lit for two dark with the same sum, or back - each on its own even coin, in an order drawn anew every tick: how many rays it has and where they head are kept.</p></div>
  }
  if (d.of === 'make' && d.around) {
    // Along every line dark at it, both ways, the rays a step on are lit - all of them, or none where one is lit already
    return <div className="cases"><div className="case"><svg viewBox="0 0 130 40" width={130} height={40} className="drawn"><line x1={15} y1={20} x2={115} y2={20} stroke="#ffffff1c" />{[15, 65, 115].map(x => <Dot key={x} x={x} y={20} />)}</svg><span className="to">→</span><svg viewBox="0 0 130 40" width={130} height={40} className="drawn"><line x1={15} y1={20} x2={115} y2={20} stroke="#ffffff1c" />{[15, 65, 115].map(x => <Dot key={x} x={x} y={20} />)}<Ray x={115} y={20} way={0} kind={{}} long={14} /><Ray x={15} y={20} way={Math.PI} kind={{}} long={14} /></svg></div>
      <span className="chips"><button type="button" className="chip on" title="Lights the rays a step on along every line dark at it; click: every way of a dark point instead" onClick={() => set({ ...d, around: false })}>along dark lines</button><button type="button" className={d.back ? 'chip on' : 'chip'} title="Where it lit them, it forgets its folds, and a point it holds comes back, or space is made" onClick={() => set({ ...d, back: !d.back })}>gives a point back</button></span></div>
  }
  if (d.of === 'make') {
    const kind = (i: number): Record<string, number> => signed ? { polarity: d.sign === '−' ? -1 : d.sign === '+' ? 1 : d.sign === 'each' ? i % 2 ? -1 : 1 : 1 } : {}
    const after = (k: (i: number) => Record<string, number>) => <svg viewBox="0 0 100 86" width={100} height={86} className="drawn" role="button" tabIndex={0} aria-label="Whether every way is lit" onClick={() => set({ ...d, lit: !d.lit })}>{d.lit && [0, 1, 2, 3].map(i => <Ray key={i} x={50} y={43} way={i * Math.PI / 2 + .3} kind={k(i)} long={24} />)}<Dot x={50} y={43} /><title>Click: every way lit, or none</title></svg>
    return <div className="cases"><div className="case"><svg viewBox="0 0 60 86" width={60} height={86} className="drawn"><Dot x={30} y={43} /></svg><span className="to">→</span>{after(kind)}{signed && d.lit && d.sign === 'one' && <><small>or</small>{after(() => ({ polarity: -1 }))}</>}</div>
      <span className="chips">{signed && d.lit && ([['one', 'one sign for all, by chance'], ['each', 'each its own'], ['+', '+'], ['−', '−']] as const).map(([v, says]) => <button type="button" key={v} className={d.sign === v ? 'chip on' : 'chip'} onClick={() => set({ ...d, sign: v })}>{says}</button>)}<button type="button" className={d.back ? 'chip on' : 'chip'} title="It forgets its folds, and a point it holds comes back, or space is made" onClick={() => set({ ...d, back: !d.back })}>gives a point back</button>{!signed && <button type="button" className="chip" title="Click: light the rays a step on along every line dark at it instead" onClick={() => set({ ...d, around: true, sign: 'none' })}>along dark lines</button>}</span></div>
  }
  if (d.of === 'move') return <div className="cases"><div className="case"><Goer goes={d.goes} /></div><span className="chips">{([['on', 'straight on'], ['turns', 'turns past folds'], ...(signed && t.fields.some(f => f.name === 'charge') ? [['steered', 'steered by its charge']] as const : []), ['back', 'back']] as const).map(([v, says]) => <button type="button" key={v} className={d.goes === v ? 'chip on' : 'chip'} onClick={() => set({ ...d, goes: v as typeof d.goes })}>{says}</button>)}</span></div>
  return <div className="cases"><div className="case"><svg viewBox="0 0 130 70" width={130} height={70} className="drawn"><line x1={24} y1={35} x2={74} y2={35} stroke="#ffffff1c" /><Dot x={24} y={35} source /><Dot x={74} y={35} /><Ray x={d.own ? 24 : 74} y={35} way={0} long={30} kind={signed ? { polarity: d.sign === '−' ? -1 : 1 } : {}} /></svg></div><span className="chips">{signed && ([['told', 'as the body says'], ['+', '+'], ['−', '−']] as const).map(([v, says]) => <button type="button" key={v} className={d.sign === v ? 'chip on' : 'chip'} onClick={() => set({ ...d, sign: v })}>{says}</button>)}<button type="button" className={d.own ? 'chip on' : 'chip'} title="Its own ray on that heading, which steps off it the next tick; click: the neighbour's ray a step on" onClick={() => set({ ...d, own: !d.own })}>its own ray</button></span></div>
}
const Goer = ({ goes }: { goes: 'on' | 'turns' | 'steered' | 'back' }) => <svg viewBox="0 0 190 80" width={190} height={80} className="drawn">{[25, 75, 125].map(x => <line key={x} x1={x} y1={40} x2={x + 50} y2={40} stroke="#ffffff1c" />)}<Ray x={25} y={40} way={0} kind={{}} faint long={30} /><Dot x={25} y={40} />{goes === 'back' ? <Ray x={75} y={40} way={Math.PI} kind={{}} long={-24} /> : <Ray x={75} y={40} way={0} kind={goes === 'steered' ? { charge: 1 } : {}} long={30} faint={goes === 'steered'} />}{goes === 'turns' && <><line x1={75} y1={40} x2={98} y2={14} stroke="#d966ff" strokeWidth={6} opacity={.35} strokeLinecap="round" /><Ray x={75} y={40} way={.85} kind={{}} faint long={28} /></>}{goes === 'steered' && <><Ray x={75} y={40} way={.7} kind={{ charge: 1 }} long={30} /><text x={75} y={66} fontSize={9} fill="#9a9aac" textAnchor="middle">q v × B</text></>}<Dot x={75} y={40} /><Dot x={125} y={40} /></svg>
function Met({ c, signed, set }: { c: Meet, signed: boolean, set: (c: Meet) => void }) {
  const k = (s: number): Record<string, number> => signed ? { polarity: s } : {}, spot = (says: string, act: () => void) => ({ role: 'button', tabIndex: 0, className: 'spot', 'aria-label': says, onClick: act, onKeyDown: (e: { key: string }) => { if (e.key === 'Enter' || e.key === ' ') act() } })
  const says = { gone: 'gone', on: 'passes', back: 'turns back' }, two = [0, 1] as const, x = (i: number) => c.space === 'fold' ? i ? 78 : 62 : c.space === 'grow' ? i ? 112 : 28 : i ? 95 : 45
  // A pair of the same sign is symmetric: what one does the other does.
  const both = c.a === c.b, go = (i: 0 | 1, g: Goes) => set({ ...c, goes: both ? [g, g] : two.map(j => j === i ? g : c.goes[j]) as [Goes, Goes] }), flip = (i: 0 | 1) => set({ ...c, flips: both ? [!c.flips[0], !c.flips[0]] : two.map(j => j === i ? !c.flips[j] : c.flips[j]) as [boolean, boolean] })
  return <div className="case"><svg viewBox="0 0 110 56" width={104} height={53} className="drawn"><line x1={20} y1={28} x2={90} y2={28} stroke="#ffffff1c" /><Dot x={20} y={28} /><Dot x={90} y={28} /><Ray x={20} y={28} way={0} kind={k(c.a)} long={20} /><Ray x={90} y={28} way={Math.PI} kind={k(c.b)} long={20} /></svg><span className="to">→</span>
    <svg viewBox="0 0 140 72" width={136} height={70} className="drawn edit"><line x1={x(0)} y1={28} x2={x(1)} y2={28} stroke="#ffffff2c" />
      {c.space === 'grow' && <Dot x={70} y={28} />}{two.map(i => <Dot key={i} x={x(i)} y={28} />)}{c.space === 'fold' && <circle cx={70} cy={28} r={17} fill="none" stroke="#d966ff" strokeDasharray="3 3" />}
      {two.map(i => { const s = (i ? c.b : c.a) * (c.flips[i] ? -1 : 1), way = i ? Math.PI : 0; return c.goes[i] === 'gone' ? <circle key={i} cx={x(i)} cy={28} r={9} fill="none" stroke="#77778a" strokeWidth={1} strokeDasharray="2 3" /> : c.goes[i] === 'back' ? <Ray key={i} x={x(i)} y={28} way={way + Math.PI} kind={k(s)} long={c.space === 'grow' ? 14 : 20} /> : <Ray key={i} x={i ? 92 : 48} y={14} way={way} kind={k(s)} long={26} /> })}
      {two.map(i => <g key={i} {...spot(`This ray ${says[c.goes[i]]}. Click: something else`, () => go(i, next(['gone', 'back', 'on'] as const, c.goes[i])))}><rect x={i ? 88 : 0} y={2} width={52} height={50} fill="transparent" /><title>{`It ${says[c.goes[i]]}. Click for another`}</title></g>)}
      <g {...spot('What space does between them', () => set({ ...c, space: next(['fold', 'grow', 'stay'] as const, c.space) }))}><rect x={54} y={8} width={32} height={62} fill="transparent" /><title>Click: the points fold, space grows, or neither</title></g>
      <text x={70} y={66} fontSize={9.500} fill="#a5a5b8" textAnchor="middle">{c.space === 'fold' ? 'folds' : c.space === 'grow' ? 'grows' : 'space stays'}</text>
      {two.map(i => <text key={i} x={i ? 114 : 26} y={66} fontSize={9.500} fill="#a5a5b8" textAnchor="middle">{says[c.goes[i]]}</text>)}</svg>
    <span className="chips tiny">{signed && two.filter(i => c.goes[i] !== 'gone' && !(both && i)).map(i => <button type="button" key={i} className={c.flips[i] ? 'chip on' : 'chip'} title="Its sign turns over" onClick={() => flip(i)}>{(i ? c.b : c.a) > 0 ? '+' : '−'}⇄{(i ? c.b : c.a) > 0 ? '−' : '+'}</button>)}<button type="button" className={c.often < 10 ? 'chip on' : 'chip'} title="How often this happens when they meet: click for less, and round" onClick={() => set({ ...c, often: next([10, 9, 8, 7, 5, 3, 2, 1], c.often) })}>{c.often === 10 ? 'always' : `${c.often} of 10`}</button></span></div>
}
export { Icon }

type KeptTheory = { name: string, text: string, by: string, when: number, rules: number }
/** Which theory this is: one of the repository's, one somebody kept here, an empty one to begin, and keeping this one. */
/** How another theory differs from this one, rule by rule, in a few words. */
function against(t: Theory, text: string) {
  let o: Theory; try { o = read.theory(text) } catch { return 'unreadable' }
  const mine = new Map(t.rules.map(r => [r.id, JSON.stringify(r)])), theirs = new Map(o.rules.map(r => [r.id, JSON.stringify(r)]))
  const more = [...theirs.keys()].filter(k => !mine.has(k)), less = [...mine.keys()].filter(k => !theirs.has(k)), other = [...theirs.keys()].filter(k => mine.has(k) && mine.get(k) !== theirs.get(k))
  const says = [more.length && `adds ${more.join(' ')}`, less.length && `lacks ${less.join(' ')}`, other.length && `${other.join(' ')} otherwise`, JSON.stringify(o.fields) !== JSON.stringify(t.fields) && 'other fields'].filter(Boolean)
  return says.length ? says.join(', ') : 'the same rules as these'
}
/** What a ray has beyond being there: each field and the values it takes, taken out or added. The kernel keeps a list for any. */
function Fields({ link, t }: { link: Link, t: Theory }) {
  const may = link.may.edit, [name, setName] = useState(''), [values, setValues] = useState('-1 1')
  const put = (n: Theory, what: string) => { try { tried(n); link.done(what, ...useTheory(link.graph, link.id, n)) } catch (e) { link.tell((e as Error).message) } }
  return <div className="fields"><h3>What a ray has</h3>{!t.fields.length && <p className="note">Only being there.</p>}
    {t.fields.map(f => <p className="sentence" key={f.name}><code>{f.name}</code>: {f.values.join(', ')}{t.carried.includes(f.name) ? ', chosen by each body' : ''}{may && <> <button type="button" className="link" onClick={() => put({ ...t, fields: t.fields.filter(x => x.name !== f.name), carried: t.carried.filter(c => c !== f.name) }, `took ${f.name} from the rays`)}>take it away</button></>}</p>)}
    {may && <form className="sentence" onSubmit={e => { e.preventDefault(); const n = name.trim().replace(/\W/g, '_'), vs = values.split(/[\s,]+/).filter(Boolean).map(Number); if (!n || vs.some(isNaN) || !vs.length) return link.tell('A name, and numbers it can be'); if (t.fields.some(f => f.name === n)) return link.tell(`Rays have ${n} already`); put({ ...t, fields: [...t.fields, { name: n, values: vs }], carried: [...t.carried, n] }, `gave rays ${n}`); setName('') }}>+ <input className="mono short" placeholder="spin" value={name} aria-label="Its name" onChange={e => setName(e.target.value)} /> taking <input className="mono" value={values} aria-label="The values it takes" onChange={e => setValues(e.target.value)} /> <button type="submit" className="chip">give rays it</button></form>}
  </div>
}
function Theories({ link, t, ring }: { link: Link, t: Theory, /** what physics needs, against these rules: a ring on the header */ ring?: React.ReactNode }) {
  const [open, setOpen] = useState(false), [kept, setKept] = useState<KeptTheory[]>([]), refresh = () => void link.ask<KeptTheory[]>('theories').then(setKept).catch(() => { })
  useEffect(() => { if (open) refresh() }, [open, link.joined])
  const use = (text: string, what: string) => { try { const n = read.theory(text); tried(n); link.done(what, ...useTheory(link.graph, link.id, n)); setOpen(false) } catch (e) { link.tell((e as Error).message) } }
  const rename = (name: string) => { const n = { ...t, name: name.trim() || 'Mine' }; link.done(`called the theory ${n.name}`, ...useTheory(link.graph, link.id, n)) }
  return <div className="theories"><header className="rules-head"><h2>Rules of <button type="button" className={`theory-name${open ? ' on' : ''}`} aria-expanded={open} title="The theory: rename it, see it whole as text, put in another, or keep it" onClick={() => setOpen(!open)}>{t.name} <span className="caret">▾</span></button></h2>{ring}</header>
    {open && <div className="inside"><Text label="Its name" mono={false} value={t.name} set={rename} /><details className="whole"><summary>The whole theory, as text</summary><Whole link={link} t={t} /></details><Fields link={link} t={t} /><span className="chips"><Button small icon="add" title="A theory with no rules yet: add them below, draw them, or describe them" act={() => use(`Mine: Theory = class {\n  name = "${t.name === 'Mine' ? 'Mine 2' : 'Mine'}"\n}`, 'began a theory of its own')}>An empty one</Button><Button small icon="save" title="Kept on this server under its name, for anyone here to put in their session" act={() => void link.ask<KeptTheory>('keep_theory', { text: write.theory(t) }).then(k => { link.tell(`Kept as ${k.name}: under Theories here, for everyone on this server`); refresh() }).catch((e: Error) => link.tell(e.message))}>Keep this one</Button></span>
      <h3>Written here</h3><span className="chips">{Object.keys(THEORIES).map(n => <button type="button" className={read.theory(THEORIES[n]).name === t.name ? 'chip on' : 'chip'} key={n} title={`Put it in: ${against(t, THEORIES[n])}`} onClick={() => use(THEORIES[n], `put in ${n}`)}>{read.theory(THEORIES[n]).name}</button>)}</span>
      <h3>Kept here</h3>{!kept.length ? <p className="note">None yet. Make one, and keep it.</p> : kept.map(k => <div className="line" key={k.name}><button type="button" className="name" title="Put it in, in place of these rules" onClick={() => use(k.text, `put in ${k.name}`)}><b>{k.name}</b></button><small>{k.rules} rule{k.rules === 1 ? '' : 's'} · {k.by} · {against(t, k.text)}</small>{link.here && <button type="button" className="eye" title={`No longer keep ${k.name} on this server`} onClick={() => { if (confirm(`No longer keep ${k.name}?`)) void link.ask('forget_theory', { name: k.name }).then(refresh, e => link.tell((e as Error).message)) }}><Icon of="out" size={13} /></button>}</div>)}
      <p className="note">Putting one in replaces these rules; undo brings them back. A rule is added below, drawn on its card, written as text, or described in words.</p></div>}</div>
}

/*
 * WHAT FOLLOWS FROM THE RULES. Under the rules on the left, every theorem the repository's prover derives from them, each as the
 * law it comes to. Clicked, a theorem is on the stage as its derivation: the question, the law, and below it the chain of steps it
 * stands on, each a rule (which opens that rule), a theorem, or a reading, with the work under it; a step that is derived in turn
 * opens its own chain, and the way back is the trail above. On the right: what it comes to under the rules as they are here, beside
 * G, and proving them again. A rule on the stage lists the theorems that rest on it.
 */
import { useEffect, useMemo, useState } from 'react'
import { rulesOf, theoryOf } from '../session/Session.ts'
import { Button, Icon } from './parts.tsx'
import { Stage, Tile } from './Flow.tsx'
import type { Link } from './Link.ts'
import { Describe } from './Describe.tsx'

export type Theorem = { id: string, asks: string, rules: string[], answers: { theory: string, says: string, law?: string, stands: boolean, missing: number, steps: number }[] }
type Step = { kind: string, because: string, html?: string, work: string[], notes: string[], derive?: string }
type Derivation = { id: string, asks: string, panels: Record<string, { title: string, claim?: string, says: string[], src: string[], steps: Step[] }>, theories: { theory: string, results: { concluded: string, law?: string, root?: string, stands: boolean, missing: string[], steps: { kind: string, from: string, says: string }[] }[] }[] }

// Read once a page, and again when the repository says its theorems changed.
let all: { at: number, list: Promise<Theorem[]> } | null = null
export function useTheorems(link: Link) {
  const [list, setList] = useState<Theorem[] | null>(null), [bad, setBad] = useState('')
  useEffect(() => { if (!all || all.at !== link.anew) all = { at: link.anew, list: link.ask<Theorem[]>('theorems') }; all.list.then(setList, e => setBad((e as Error).message)) }, [link.anew])
  return { list, bad }
}
const Law = ({ html, says }: { html?: string, says: string }) => html ? <span className="law" dangerouslySetInnerHTML={{ __html: html }} /> : says ? <code>{says}</code> : <em className="note">no law follows</em>
/** A rule's name as the prover cites it: its first word, in capitals. */
export const cited = (name: string) => name.split(/\s+/)[0].toUpperCase()

/** The list on the left, under the rules. */
export function Follows({ link, opened, open }: { link: Link, opened: string | null, open: (id: string | null) => void }) {
  const { list, bad } = useTheorems(link), [find, setFind] = useState(''), [more, setMore] = useState(false), f = find.trim().toLowerCase()
  const shown = (list ?? []).filter(t => !f || (t.id + ' ' + t.asks + ' ' + t.answers.map(a => a.says).join(' ')).toLowerCase().includes(f))
  return <section className="follows" aria-label="what follows from the rules"><header><h3>What follows</h3><small>{list ? `${list.length} theorems, each derived from the rules` : ''}</small></header>
    <input placeholder="Find one: gravity, light, orbit…" aria-label="Find a theorem" value={find} onChange={e => setFind(e.target.value)} />{bad && <p className="bad">{bad}</p>}
    {!list ? !bad && <p className="note">Reading<i className="dots" /></p> : <ul>{(more || f ? shown : shown.slice(0, 8)).map(t => { const a = t.answers.find(x => x.theory === 'G') ?? t.answers[0]; return <li key={t.id}><button type="button" className={opened === t.id ? 'on' : ''} title={t.asks} onClick={() => open(opened === t.id ? null : t.id)}><b>{t.id}</b>{a && <span className={a.stands ? '' : 'dim'}><Law html={a.law} says={a.says} /></span>}</button></li> })}</ul>}
    {list && !f && shown.length > 8 && <button type="button" className="link" onClick={() => setMore(!more)}>{more ? 'Fewer' : `All ${shown.length}`}</button>}
  </section>
}

export function TheoremStage({ link, id, close, openRule, room }: { link: Link, id: string, close: () => void, openRule: (k: string) => void, room: { left: number, right: number } }) {
  const [d, setD] = useState<Derivation | null>(null), [bad, setBad] = useState(''), [which, setWhich] = useState(0), [trail, setTrail] = useState<string[]>([]), [work, setWork] = useState<number | null>(null)
  useEffect(() => { setD(null); setTrail([]); setWhich(0); link.ask<Derivation>('derivation', { id }).then(setD, e => setBad((e as Error).message)) }, [id, link.anew])
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === 'Escape' && !(e.target as Element)?.closest?.('input,textarea')) trail.length ? setTrail(trail.slice(0, -1)) : close() }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [trail])
  const version = link.graph.version(`${link.id}/theory`), entries = rulesOf(link.graph, link.id), t = useMemo(() => { try { return theoryOf(link.graph, link.id, true) } catch { return null } }, [version])
  const ruleKey = (name: string) => { const i = t?.rules.findIndex(r => cited(r.name) === name.toUpperCase()) ?? -1; return i >= 0 ? entries[i]?.[0] : undefined }
  const results = d?.theories.flatMap(x => x.results.map(r => ({ theory: x.theory, ...r }))) ?? [], r = results[Math.min(which, results.length - 1)], at = trail.at(-1) ?? r?.root, panel = at ? d?.panels[at] : undefined
  return <section className="stage rule-stage theorem-stage" style={{ left: room.left, right: room.right }} aria-label={`the theorem ${id}`}>
    <header className="rule-head"><button type="button" className="back" onClick={close} title="Back to the world (Esc)"><Icon of="back" size={16} /> the world</button><b className="mono">{id}</b></header>
    {bad ? <p className="bad">{bad}</p> : !d || !r ? <p className="note">Reading the derivation<i className="dots" /></p> : <>
      <h2 className="asks">{d.asks}</h2>
      {results.length > 1 && <span className="chips">{results.map((x, i) => <button type="button" key={i} className={i === which ? 'chip on' : 'chip'} onClick={() => { setWhich(i); setTrail([]) }}>under {x.theory}{results.filter(y => y.theory === x.theory).length > 1 ? ` (${results.slice(0, i + 1).filter(y => y.theory === x.theory).length})` : ''}</button>)}</span>}
      <div className={`concluded${r.stands ? '' : ' falls'}`}><Law html={r.law} says={r.concluded} /><small>{r.stands ? `stands under ${r.theory}` : `does not stand under ${r.theory}`}{r.missing.length ? ` · missing: ${r.missing.join('; ')}` : ''}</small></div>
      {trail.length > 0 && <nav className="trail" aria-label="the way back"><button type="button" className="link" onClick={() => setTrail([])}>the law</button>{trail.map((p, i) => <span key={p}> › <button type="button" className="link" disabled={i === trail.length - 1} onClick={() => setTrail(trail.slice(0, i + 1))}>{d.panels[p]?.title.slice(0, 48) || p}</button></span>)}</nav>}
      {trail.length > 0 && panel && <><h3 className="sub">How this one follows</h3>{panel.claim && <div className="concluded small"><Law html={panel.claim} says="" /></div>}{panel.says.map((n, m) => <p key={m} className="note">{n}</p>)}{panel.src.length > 0 && <pre className="code">{panel.src.join('\n')}</pre>}</>}
      {panel ? panel.steps.length > 0 && <ol className="chain">{panel.steps.map((s, i) => { const k = s.kind === 'rule' ? ruleKey(s.because) : undefined; return <li key={i} className={`step ${s.kind.replace(/\W/g, '')}`}>
        <div className="because"><span className="kind">{s.kind}</span>{k ? <button type="button" className="link" title="Open this rule on the stage" onClick={() => openRule(k)}>{s.because}</button> : <span>{s.because}</span>}</div>
        {s.html ? <span className="law" dangerouslySetInnerHTML={{ __html: s.html }} /> : null}
        <span className="chips tiny">{s.derive && d.panels[s.derive] && <button type="button" className="chip" onClick={() => { setTrail([...trail, s.derive!]); setWork(null) }}>how it follows ›</button>}{s.work.length > 0 && <button type="button" className={work === i ? 'chip on' : 'chip'} onClick={() => setWork(work === i ? null : i)}>the work ({s.work.length})</button>}</span>
        {work === i && <div className="work">{s.work.map((w, n) => <div key={n} className="law" dangerouslySetInnerHTML={{ __html: w }} />)}</div>}
        {s.notes.map((n, m) => <p key={m} className="note">{n}</p>)}
      </li> })}</ol> : <ol className="chain">{r.steps.map((s, i) => <li key={i} className={`step ${s.kind}`}><div className="because"><span className="kind">{s.kind}</span><span>{s.from}</span></div><code>{s.says}</code></li>)}</ol>}
    </>}
  </section>
}

type Answer = { id: string, says: string, was: string, law?: string, wasLaw?: string, differs: boolean }
/** The theorem's parts, on the right: what it comes to under the rules as they are here, and the rules it rests on. */
/** The theorem's page as the repository generated it, every picture of it: in a tab of its own, as wide as it is written. */
function Page({ link, id }: { link: Link, id: string }) {
  return <Tile icon="words" name="Its page" sub="as generated, every step and picture: opens in a tab of its own" act={() => window.open(`/theorem/${encodeURIComponent(id)}?t=${encodeURIComponent(link.ticket)}`, '_blank', 'noopener')} />
}
export function TheoremFlow({ link, id, openRule }: { link: Link, id: string, openRule: (k: string) => void }) {
  const { list } = useTheorems(link), th = list?.find(t => t.id === id), [p, setP] = useState<{ job?: number, answers?: Answer[], changed: string[], gone: string[] } | null>(null), told = link.data['@proof'] ?? 0
  const version = link.graph.version(`${link.id}/theory`), entries = rulesOf(link.graph, link.id), t = useMemo(() => { try { return theoryOf(link.graph, link.id, true) } catch { return null } }, [version])
  const read = (go = false) => void link.ask<typeof p>('proof', { go }).then(setP, e => link.tell((e as Error).message))
  useEffect(() => { read() }, [version, told]); useEffect(() => { if (p?.job === undefined) return; const x = setInterval(() => read(), 4000); return () => clearInterval(x) }, [p?.job])
  const a = p?.answers?.find(x => x.id === id), same = p && !p.changed.length && !p.gone.length
  return <div className="flow">
    <header className="flow-head"><b>{id}</b><small>{th?.asks}</small></header>
    <Stage name="Under these rules" icon="rules">
      <Tile icon="measure" name={!p ? 'Looking…' : same ? 'These are G\'s rules' : a ? a.differs ? 'Comes to something else' : 'Comes to the same' : p.job !== undefined ? 'Proving…' : 'Not proved yet'} sub={same ? 'so it comes to what is drawn' : p?.changed.length ? `changed: ${p.changed.join('; ')}` : ''} on act={() => { }}>
        {a ? <div className="proved"><div><Law html={a.law} says={a.says} /></div>{a.differs && <div className="was"><small>under G </small><Law html={a.wasLaw} says={a.was} /></div>}</div>
          : p && !same && p.job === undefined && (link.here ? <Button title="Asks every theorem of these rules, with the repository's prover: about seven minutes" act={() => read(true)}>Prove these rules</Button> : <p className="note">Who has this running can prove them.</p>)}
        {p?.job !== undefined && <p className="says">Proving, about seven minutes<i className="dots" /></p>}
      </Tile>
    </Stage>
    <Stage name="As the repository writes it" icon="words"><Page link={link} id={id} /></Stage>
    <Stage name="Ask about it" icon="talk"><Describe link={link} kind="theorem" of={id} /></Stage>
    {th && th.rules.length > 0 && <Stage name="Rests on" icon="rules">{th.rules.map(n => { const i = t?.rules.findIndex(r => cited(r.name) === n) ?? -1, k = i >= 0 ? entries[i]?.[0] : undefined; return <Tile key={n} icon="rules" name={i >= 0 ? `${t!.rules[i].id} ${t!.rules[i].name}` : n.toLowerCase()} sub={k ? 'open it on the stage' : 'not among these rules'} on={false} act={() => { if (k) openRule(k) }} /> })}</Stage>}
  </div>
}

/** On a rule's flow: the theorems whose derivation cites it. */
export function RestsOnIt({ link, name, open }: { link: Link, name: string, open: (id: string) => void }) {
  const { list } = useTheorems(link), mine = (list ?? []).filter(t => t.rules.includes(cited(name))), [more, setMore] = useState(false)
  if (!list) return <p className="note">Reading<i className="dots" /></p>
  return <>{!mine.length ? <p className="note">No theorem cites it.</p> : (more ? mine : mine.slice(0, 6)).map(t => { return <Tile key={t.id} icon="measure" name={t.id} sub={t.asks} on={false} act={() => open(t.id)} /> })}
    {mine.length > 6 && <button type="button" className="link" onClick={() => setMore(!more)}>{more ? 'Fewer' : `All ${mine.length} that rest on it`}</button>}</>
}

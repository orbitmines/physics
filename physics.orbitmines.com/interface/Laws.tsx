/*
 * WHAT PHYSICS NEEDS, AGAINST WHAT THE THEORY GIVES (session/Laws.ts, measured in the background by server/Laws.ts). On the rules'
 * header, one ring: how many of the laws hold under these rules. Clicked, the rules give way to the whole list, by area: each law in a
 * line and a ring for each theory - filled where it holds, half where in part, broken where it fails, dashed blue where a check of
 * the measurement failed, dotted round where only research says so (not yet measured on this engine). A law with a measurement,
 * clicked under a theory, puts its world on the stage with what was measured drawn on it.
 */
import { useEffect, useRef, useState } from 'react'
import type { Value } from '../ray/Graph.ts'
import { key, theoryOf, usePreset, useTheory, type Preset } from '../session/Session.ts'
import { PRESETS } from '../session/Presets.ts'
import { SAYS_CHECK, type Check, type Measured } from '../session/Measure.ts'
import type { Link } from './Link.ts'
import { fileUrl, references, researchFiles } from '../session/References.ts'
import { VIEWS } from '../session/Views.ts'
import type { LawLook } from './LawLooks.ts'
import type { FilmLook } from '../session/Looks.ts'

type Row = { state: string, says: string, value?: number, checks?: Check[], from: 'run' | 'research' | 'none' | 'derive', status?: 'cached' | 'running' | 'queued', research?: string, at?: number, applies?: false, derive?: { theorem: string, state: string, says: string }, alt?: { from: string, state: string, says: string } }
/** A law whose world is drawn as its effect (session/Views.ts look): the film look for its painter (interface/LawLooks.ts), with
 *  the test bodies' places and their measured pull (R²F, its sign from the check) for the inverse square, and the twin without the
 *  source beside it where the runner keeps one. */
function lawFilm(id: string, sources: { name?: string, points?: { at?: string[] } }[], overlay: unknown): { film?: FilmLook } {
  const show = VIEWS[id]?.look; if (!show) return {}
  const look: LawLook = { kind: 'law', show }
  if (show === 'pull') {
    const ov = overlay as { kind?: string, x?: number[], y?: number[], ok?: boolean[] } | undefined, at = (s: typeof sources[number]) => (s.points?.at?.[0] ?? '').split(',').map(Number) as [number, number, number]
    look.beside = { sources: sources.slice(1) } as LawLook['beside']
    look.pulls = sources.slice(1).map(s => { const p = at(s), R = Math.hypot(...p), i = ov?.kind === 'loglog' && ov.x ? ov.x.findIndex(x => Math.abs(x - R) < .01) : -1
      return { at: p, r2f: i >= 0 ? (ov!.ok?.[i] === false ? -1 : 1) * ov!.y![i] * R * R : NaN } })
  }
  return { film: look as unknown as FilmLook }
}
type LawRow = { id: string, area: string, name: string, physics: string, ref: string, of: string[], tested: boolean, /** no test, but drawn on the derive's run its theorem was found on */ drawn?: boolean, picture: { shows: string, preset?: string, test?: true, then?: string[], companion?: { kind: 'graph' | 'diagram' | 'none', type?: string, why: string }, expect: { kind: string, line: string }, measure?: string }, configurable: boolean, derivation?: string, theorem?: { id: string, stands: boolean, says: string }, by: Record<string, Row>, mine?: Row }
type Laws = { areas: string[], theories: string[], here?: string, running?: string, queued: number, laws: LawRow[] }

let last: Laws | null = null
/** `?laws=all`: the list open from the start with every law opened (the README's picture of it, server/Sheet.ts). */
export const lawsAll = typeof location !== 'undefined' && new URLSearchParams(location.search).get('laws') === 'all'
export function useLaws(link: Link, often: boolean) {
  const [l, setL] = useState<Laws | null>(last), version = link.graph.version(`${link.id}/theory`)
  useEffect(() => { let on = true; const ask = () => void link.ask<Laws>('laws').then(x => { last = x; if (on) setL(x) }, () => { }); ask(); const t = setInterval(ask, often ? 5000 : 30000); return () => { on = false; clearInterval(t) } }, [often, version])
  return l
}
const ORDER = ['fails', 'unchecked', 'partial', 'unknown', 'not measurable', 'holds']
// a theory without what the law needs has no row for it (`applies: false`: shown as doesn't apply)
const rowFor = (l: LawRow, here?: string) => { const r = here === 'these rules' ? l.mine : here ? l.by[here] : undefined; return r?.applies === false ? undefined : r }
const WORD: Record<string, string> = { holds: 'holds', fails: 'fails', partial: 'in part', 'not measurable': 'nothing to read it off', unchecked: 'unchecked', unknown: 'not known' }

export function Ring({ state, from, status, size = 14 }: { state: string, from?: string, status?: string, size?: number }) {
  return <svg viewBox="-8 -8 16 16" width={size} height={size} className={`law-ring ${state.replace(/\s/g, '-')}${from === 'research' ? ' research' : ''}${status ? ` ${status}` : ''}`} aria-hidden>
    {from === 'research' && <circle r={7.2} className="halo" />}
    {state === 'holds' ? <><circle r={5.2} className="glow" /><circle r={5.2} className="fill" /></>
      : state === 'partial' ? <><circle r={5.2} /><path d="M 0 -5.2 A 5.2 5.2 0 0 1 0 5.2 Z" className="fill" /></>
        : state === 'fails' ? <path d="M 3.7 -3.7 A 5.2 5.2 0 1 1 -1.3 -5" />
          : state === 'unchecked' ? <circle r={5.2} className="dashed" />
            : <circle r={state === 'unknown' ? 1.6 : 5.2} className="faint" />}
  </svg>
}
/** On the rules' header: how many of the laws asked of these rules hold. */
export function LawsRing({ link, on, toggle }: { link: Link, on: boolean, toggle: () => void }) {
  const l = useLaws(link, on); if (!l) return null
  const here = l.here ?? 'G', rows = l.laws.map(x => rowFor(x, here)).filter((x): x is Row => !!x), held = rows.filter(r => r.state === 'holds').length, failed = rows.filter(r => r.state === 'fails').length
  // a segmented arc: the share of each state, in its colour
  const C = 2 * Math.PI * 6, kinds = ['holds', 'partial', 'unchecked', 'fails', 'unknown'], count = (k: string) => rows.filter(r => k === 'unknown' ? !['holds', 'partial', 'unchecked', 'fails'].includes(r.state) : r.state === k).length
  let at = 0; const segs = kinds.map(k => { const len = count(k) / Math.max(1, rows.length) * C, seg = { k, len, at }; at += len; return seg })
  const legend = 'green, filled: holds · amber, half: in part · red, broken: fails · blue, dashed: a check of the measurement failed · grey: not known · a dotted halo: from research, not yet measured here'
  return <button type="button" className={`laws-ring${on ? ' on' : ''}`} title={`What physics needs, against what each theory gives. Under ${here}: ${held} of ${rows.length} hold, ${count('partial')} in part, ${failed} fail, ${count('unchecked')} unchecked${l.running ? ' · measuring now' : ''}${l.queued ? ` · ${l.queued} waiting` : ''}.\n${legend}\n${on ? 'Back to the rules' : 'The whole list'}`} onClick={toggle}>
    <svg viewBox="-8 -8 16 16" width={18} height={18}>{segs.map(x => x.len > 0 && <circle key={x.k} r={6} className={`seg ${x.k}`} strokeDasharray={`${x.len} ${C}`} strokeDashoffset={-x.at} transform="rotate(-90)" />)}</svg>
    <span>{held}/{rows.length}</span>{l.running && <i className="dots" />}
  </button>
}

/** The whole list, in place of the rules. */
export function LawsList({ link, openTheorem }: { link: Link, openTheorem?: (id: string) => void }) {
  const l = useLaws(link, true), [open, setOpen] = useState<string | null>(null), [bad, setBad] = useState('')
  // the order is fixed once a list is open (and its theory chosen): results streaming in change a ring, never move a row, so what
  // is under the pointer stays there; it is sorted again when the list is opened again
  const order = useRef<{ here?: string, at: Map<string, number> }>({ at: new Map() })
  // the law open on the stage stays open in the list and in view (a law clicked elsewhere, as on the stage, opens here too)
  const onStage = (link.graph.at(`${link.id}/law`).one?.value as { id?: string } | undefined)?.id, rows = useRef(new Map<string, HTMLDivElement>()), followed = useRef<string | undefined>(undefined)
  useEffect(() => { if (onStage && onStage !== followed.current) { followed.current = onStage; setOpen(onStage) } }, [onStage])
  useEffect(() => { if (open) rows.current.get(open)?.scrollIntoView({ block: 'nearest' }) }, [open, !!l])
  if (!l) return <p className="note">Reading what physics needs<i className="dots" /></p>
  const cols = [...l.theories, ...(l.here === 'these rules' ? ['these rules'] : [])], here = l.here ?? 'G'
  // A law clicked: its picture in the world - a world written to show it, or its test's world with what was measured drawn on it.
  // The right panel stays hidden unless the test has settings worth changing there.
  // what research says of a law, theory by theory: for the companion's note
  const researchOf = (law: LawRow) => Object.entries(law.by).filter(([, r]) => r.research).map(([t, r]) => `${t}: ${WORD[r.state] ?? r.state}, ${r.says} (${r.research})`).join('; ')
  const show = async (law: LawRow, theory: string) => {
    setBad(''); setOpen(law.id)
    if (law.derivation) return openTheorem?.(law.derivation)
    const mine = theoryOf(link.graph, link.id, true)
    const rules = (p: Preset) => [...usePreset(link.graph, link.id, p), ...(theory === 'these rules' ? useTheory(link.graph, link.id, mine) : [])]
    try {
      // a picture of more than one world: clicked again, the next of them
      const nearest = !law.picture.preset && !(law.picture.test && law.tested) && !law.drawn ? VIEWS[law.id]?.world : undefined, ids = law.picture.preset ? [law.picture.preset, ...(law.picture.then ?? [])] : nearest ? [nearest] : [], was = link.graph.at(`${link.id}/law`).one?.value as { id?: string, shown?: number } | undefined, n = was?.id === law.id && ids.length > 1 ? ((was.shown ?? 0) + 1) % ids.length : 0
      const pre = ids.length ? PRESETS.find(p => p.id === ids[n]) : undefined, mark = (name: string, companion: string = law.picture.companion?.kind ?? 'none', ctype: string | undefined = law.picture.companion?.type) => link.graph.set(`${link.id}/law`, { id: law.id, name, right: law.configurable, shown: n, companion: VIEWS[law.id]?.type ? 'diagram' : companion, ...(ctype ? { ctype } : {}), research: researchOf(law), states: Object.fromEntries(Object.entries(law.by).filter(([, r]) => r.applies !== false).map(([t, r]) => [t, r.state])) } as unknown as Value)
      // it plays at once: a picture paused at its first tick shows nothing of the effect
      if (pre) { const p = { ...pre, clock: { ...pre.clock, playing: true }, ...(theory === 'these rules' ? {} : { theory }) }; return link.done(`put ${law.name} on the stage, under ${theory}`, ...rules(p), mark(p.name)) }
      if (!(law.picture.test && law.tested) && !law.drawn) return link.tell(`Its picture is not built yet: ${law.picture.shows}`)
      const w = await link.ask<{ world: Omit<Preset, 'id' | 'group' | 'name' | 'about'>, m: Measured | null, overlay: unknown, checks: Measured['checks'] | null, state: string | null, says: string | null, drawn?: boolean, companion?: { kind: string, type?: string } }>('law_world', { id: law.id, theory })
      // its world without the rays drawn: a test's box of every ray lit is a white cube that hides the bodies
      // the other theories it is asked of, measured: their points beside this one's in the graph
      const others = w.drawn ? [] : (await Promise.all(Object.keys(law.by).filter(t => t !== theory && rowFor(law, t)).map(async t => { try { const o = await link.ask<{ overlay: unknown, state: string | null }>('law_world', { id: law.id, theory: t }); return o.overlay ? { theory: t, overlay: o.overlay, state: o.state } : null } catch { return null } }))).filter(Boolean)
      const p: Preset = { id: law.id, group: 'Laws', name: law.name, about: law.picture.expect.line, ...w.world, look: { rays: 'no', ...((w.world.sources ?? []).length && !w.drawn ? { points: 'nothing' as const } : {}), ...w.world.look, ...lawFilm(law.id, w.world.sources ?? [], w.overlay) }, clock: { playing: true }, ...(theory === 'these rules' ? {} : { theory }) }
      const comp = law.picture.companion ?? w.companion
      link.done(`put ${law.name} on the stage, under ${theory}`, ...rules(p), mark(p.name, comp?.kind ?? 'none', comp?.type),
        ...(w.m ? [link.graph.set(`${link.id}/measured/${key()}`, { m: { ...w.m, checks: w.checks ?? w.m.checks }, of: '', name: `${law.name}, under ${theory}`, when: Date.now(), law: law.id, overlay: w.overlay, expect: law.picture.expect, state: w.state, says: w.says, theory, others, companion: comp } as unknown as Value)] : []))
      if (!w.m) link.tell('Not measured yet: its rings come when the background has measured it')
    } catch (e) { setBad((e as Error).message) }
  }
  // the cell's calibration mark (research/test-audit.md): filled where every known answer was read right, crossed where one failed,
  // hollow where a measured verdict has none yet
  const calOf = (r?: Row) => { if (r?.from !== 'run') return ''; const cs = (r.checks ?? []).filter(c => c.name === 'calibrated'); return !cs.length ? ' cal-none' : cs.some(c => c.ok === false) ? ' cal-bad' : cs.every(c => c.ok === true) ? ' cal-ok' : ' cal-none' }
  const rank = (x: LawRow) => ORDER.indexOf(rowFor(x, here)?.state ?? 'unknown')
  if (order.current.here !== here || !order.current.at.size) { order.current = { here, at: new Map([...l.laws].sort((a, b) => rank(a) - rank(b)).map((x, i) => [x.id, i])) } }
  for (const x of l.laws) if (!order.current.at.has(x.id)) order.current.at.set(x.id, order.current.at.size)
  const sorted = (xs: LawRow[]) => [...xs].sort((a, b) => order.current.at.get(a.id)! - order.current.at.get(b.id)!)
  const calTip = (r?: Row) => { const cs = (r?.checks ?? []).filter(c => c.name === 'calibrated'); return r?.from !== 'run' ? '' : cs.length ? `\ncalibrated: ${cs.map(c => `${c.ok ? '✓' : c.ok === false ? '✗' : '…'} ${c.says}`).join('\n')}` : '\nuncalibrated: no known-answer case' }
  const tip = (x: LawRow, c: string, r?: Row) => !r ? `doesn't apply to ${c}` : `${c}: ${WORD[r.state] ?? r.state}${r.from === 'research' ? ', from research, not yet rerun here' : ''}${r.status && r.status !== 'cached' ? ` · ${r.status}` : r.from === 'run' ? ' · measured here, kept' : ''}\n${r.says}${r.research ? `\nresearch: ${r.research}` : ''}${r.derive && r.from !== 'derive' ? `\nthe derive (${r.derive.theorem}): ${WORD[r.derive.state] ?? r.derive.state}` : ''}${r.alt ? `\nthe sources disagree: ${r.alt.from} says ${WORD[r.alt.state] ?? r.alt.state}: ${r.alt.says}` : ''}${calTip(r)}${x.picture.preset || x.picture.test || x.drawn ? '\nClick: its picture in the world' : `\nIts picture, not built yet: ${x.picture.shows}`}`
  return <div className="laws">
    <span className="laws-report"><button type="button" className="link" title="The whole theory as one markdown file - every law, its verdict and where it is from, the rules, the decisions, the caveats - for a new session to start from; kept current by the server" onClick={() => void link.ask<string>('report', { full: true }).then(t => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/markdown' })); a.download = 'REPORT.md'; a.click(); URL.revokeObjectURL(a.href) }, e => setBad((e as Error).message))}>the report</button><button type="button" className="link" title="The start of the report, copied to paste into a session (it says where the full one is)" onClick={() => void link.ask<string>('report', { full: false }).then(t => navigator.clipboard.writeText(t)).then(() => link.tell('The report is copied'), e => setBad((e as Error).message))}>copy it</button></span>
    {bad && <p className="bad">{bad}</p>}
    <div className="law-row laws-head" style={{ gridTemplateColumns: `1fr repeat(${cols.length}, 48px) 22px` }}><span />{cols.map(c => <b key={c} className={c === here ? 'here' : ''}>{c}</b>)}<span /></div>
    {l.areas.map(area => { const xs = sorted(l.laws.filter(x => x.area === area)); return !xs.length ? null : <section key={area}><h3>{area}</h3>
      {xs.map(x => <div key={x.id} ref={e => { if (e) rows.current.set(x.id, e); else rows.current.delete(x.id) }} className={`law-row${(lawsAll || open === x.id) ? ' open' : ''}${onStage === x.id ? ' staged' : ''}`} style={{ gridTemplateColumns: `1fr repeat(${cols.length}, 48px) 22px` }}>
        <button type="button" className="law-name" onClick={() => void show(x, rowFor(x, here) ? here : Object.keys(x.by).find(t => rowFor(x, t)) ?? here)} title={`Click: its picture, under ${here}\n${x.physics}\n${x.ref}\nIts picture: ${x.picture.shows}${x.picture.preset || x.picture.test ? '' : ' (not built yet)'}`}><span>{x.name}</span>{x.tested && <i className="tested" title="measured on the rules, in the background" />}</button>
        {cols.map(c => { const r = c === 'these rules' ? x.mine : x.by[c], off = r?.applies === false; return <button type="button" key={c} className={`law-cell${c === here ? ' here' : ''}${off ? ' off' : ''}${r?.alt ? ' split' : ''}${calOf(r)}`} disabled={!r || off} title={off ? r!.says : tip(x, c, r)} onClick={() => void show(x, c)}>{r && !off ? <Ring state={r.state} from={r.from} status={r.status} /> : <span className="na" />}</button> })}
        <button type="button" className={`law-more-toggle${open === x.id ? ' on' : ''}`} title={open === x.id ? 'Less' : 'What physics says, and what each theory gives'} aria-expanded={open === x.id} onClick={() => setOpen(open === x.id ? null : x.id)}>›</button>
        {(lawsAll || open === x.id) && <div className="law-more"><p>{x.physics}</p>
          <p className="law-refs">{references(x.ref).map(r => <a key={r.text} href={r.url} target="_blank" rel="noreferrer" title={r.doi ? `${r.text}: the paper (${r.url})` : `${r.text}: no DOI kept, so a Scholar search`}>{r.text}{r.doi ? '' : ' ↗'}</a>)}</p>
          {x.theorem && <div className="law-under"><b>derive</b><Ring state={x.theorem.stands ? 'holds' : 'fails'} /><span>{x.theorem.stands ? 'stands' : 'does not stand'} under G: <code>{x.theorem.says || 'no law follows'}</code><small><button type="button" className="link" onClick={() => openTheorem?.(x.theorem!.id)}>{x.theorem.id}, its derivation</button></small></span></div>}
          {cols.map(c => { const r = c === 'these rules' ? x.mine : x.by[c]; return r && <div key={c} className="law-under"><b>{c}</b><Ring state={r.state} from={r.from} status={r.status} /><span>{WORD[r.state] ?? r.state}: {r.says}
            {r.checks?.length ? <span className="law-checks">{r.checks.map((k, i) => <span key={i} title={`${SAYS_CHECK[k.name]}: ${k.says}`}><Ring state={k.ok === true ? 'holds' : k.ok === false ? 'fails' : 'unknown'} size={11} /></span>)}</span> : null}
            {r.from === 'derive' ? <small>derived by the prover: {x.ref}</small> : r.from === 'research' ? <small>from research, not yet rerun here: <Pointer to={r.research} /></small> : r.from === 'run' ? <small>measured here{r.status && r.status !== 'cached' ? ` (${r.status})` : ''}{r.research ? <>; research: <Pointer to={r.research} /></> : ''}</small> : r.status ? <small>{r.status}</small> : null}
            {r.from === 'run' && <Calibrations checks={r.checks} />}</span></div> })}</div>}
      </div>)}</section> })}
  </div>
}
/** A research pointer, each file it names a link to the file (memory notes are the assistant's own: said, not linked). */
function Pointer({ to }: { to?: string }) {
  if (!to) return null
  return <>{researchFiles(to).map((f, i) => <span key={i}>{i ? '; ' : ''}{f.path ? <a href={fileUrl(f.path, f.text)} target="_blank" rel="noreferrer" title={f.path}>{f.text}</a> : f.text}</span>)}</>
}
/** A measured verdict's calibrations: each known answer, read right, wrong, or not yet. */
function Calibrations({ checks }: { checks?: Check[] }) {
  const cs = (checks ?? []).filter(c => c.name === 'calibrated')
  if (!cs.length) return <span className="law-cals none">uncalibrated: no known-answer case</span>
  return <span className="law-cals">{cs.map((c, i) => <span key={i} className={c.ok === true ? 'ok' : c.ok === false ? 'bad' : 'wait'}>{c.ok === true ? '✓' : c.ok === false ? '✗' : '…'} {c.says}</span>)}</span>
}

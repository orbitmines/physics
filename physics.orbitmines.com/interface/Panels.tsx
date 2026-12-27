// What stands to the right: space, the bodies in it, how it begins, how it is seen, and what can be taken out of it.
import { looking, where as whereOffers } from '../session/Offers.ts'
import { useEffect, useMemo, useState } from 'react'
import type { Value } from '../ray/Graph.ts'
import { formula } from '../physics/Formula.ts'
import { World } from '../physics/World.ts'
import type { Selection, End } from '../physics/Space.ts'
import { write } from '../ray/Program.ts'
import { LANGUAGES } from '../languages/index.ts'
import { LOOK, clockOf, key, levelOf, lookOf, setupOf, usePreset, type Level, type Look } from '../session/Session.ts'
import { PRESETS } from '../session/Presets.ts'
/** Something to open, as the server lists it (server/Projects.ts). */
export type Project = { kind: 'session' | 'preset', id: string, name: string, about: string, group: string, when?: number, thumb?: string, link?: string, mine?: boolean }
import { INKS, STRIP, onLine, type Strip } from '../session/Strip.ts'
import { csv, SAYS_CHECK, type Check as Checked, type CheckName, type Measured } from '../session/Measure.ts'
import { pack } from '../session/Pack.ts'
import { Button, Check, Icon, Num, One, Slide, Text, copy, save } from './parts.tsx'
import { Scrub } from './Flow.tsx'
import { Describe } from './Describe.tsx'
import type { Link } from './Link.ts'
import type { View } from './View.ts'

export type Pick = { link: Link, view: View, chosen: Selection | null, choose: (s: Selection | null) => void }
const reads = (x: string) => { formula(x) }, put = (link: Link, at: string, v: unknown, what: string) => link.done(what, link.graph.set(`${link.id}/${at}`, v as Value))

// ---- Space ----
/** How space is drawn, for each dimension it fits: a line closed into a circle or waved, a sheet rolled, bent or twisted. */
/** The forms space can be drawn as, in a space of D. */
export const drawnFor = (D: number) => DRAWN.filter(([n]) => n === 'flat' || (D === 1 ? ['a circle', 'a wave'] : D === 2 ? ['a cylinder', 'a torus', 'a twisted strip', 'a dent', 'a saddle'] : ['a dent', 'a saddle']).includes(n))
export const DRAWN: [string, [string, string, string], [End, End, End]?][] = [['flat', ['', '', '']], ['a circle', ['A / tau * cos(tau * x / A)', 'A / tau * sin(tau * x / A)', '0'], ['closed', 'open', 'open']], ['a wave', ['x', '3 * sin(x / 6)', '0']], ['a cylinder', ['A / tau * cos(tau * x / A)', 'A / tau * sin(tau * x / A)', 'y'], ['closed', 'open', 'open']], ['a torus', ['(A / tau + B / tau * cos(tau * y / B)) * cos(tau * x / A)', '(A / tau + B / tau * cos(tau * y / B)) * sin(tau * x / A)', 'B / tau * sin(tau * y / B)'], ['closed', 'closed', 'open']], ['a twisted strip', ['(A / tau + y * cos(pi * x / A)) * cos(tau * x / A)', '(A / tau + y * cos(pi * x / A)) * sin(tau * x / A)', 'y * sin(pi * x / A)'], ['twisted', 'open', 'open']], ['a dent', ['x', 'y', 'z - 3 * A / (A / 8 + hypot(x, y))']], ['a saddle', ['x', 'y', 'z + (x ^ 2 - y ^ 2) / A']]]
export const Star = ({ ways }: { ways: readonly (readonly number[])[] }) => <svg viewBox="-14 -14 28 28" width={34} height={34}>{ways.map((v, i) => { const l = Math.hypot(...v), x = (v[0] + v[2] * .42) / l * 11, y = -(v[1] + v[2] * .3) / l * 11; return <line key={i} x1={0} y1={0} x2={x} y2={y} stroke="currentColor" strokeWidth={1.1} opacity={v[2] < 0 ? .45 : 1} /> })}<circle r={2} fill="#ffa02a" /></svg>

// ---- Which points ----
/** Points kept under a name with the project, to be used wherever points are asked for. */
export const keptPoints = (link: Link) => link.graph.children(`${link.id}/selections`).map(k => [k, link.graph.at(`${link.id}/selections/${k}`).one?.value as unknown as { name: string, points: Selection }] as const).filter(([, v]) => v?.points)
export function Points({ of, set, pick, label = 'Which points' }: { of: Selection, set: (s: Selection) => void, pick: Pick, label?: string }) {
  const n = of.at?.length ?? 0, kept = keptPoints(pick.link)
  return <div className="points"><Text label={label} value={of.where ?? ''} check={reads} options={whereOffers(pick.link.there)} hint={n ? `and ${n} chosen by hand` : 'r < 3'} set={where => set({ ...(n ? { at: of.at } : {}), ...(where.trim() ? { where } : {}) })} />
    <span className="chips"><button type="button" className="chip" title="Show them in space" onClick={() => pick.choose(of)}>show</button>{pick.chosen && <button type="button" className="chip" onClick={() => set(pick.chosen!)}>use what is chosen</button>}{n > 0 && <button type="button" className="chip" onClick={() => set({ where: of.where ?? '' })}>{n} by hand ×</button>}{kept.map(([k, v]) => <button type="button" key={k} className={`chip kept${JSON.stringify(v.points) === JSON.stringify(of) ? ' on' : ''}`} title={`Kept: ${v.points.where || `${v.points.at?.length ?? 0} points by hand`}`} onClick={() => set(v.points)}>{v.name}</button>)}</span></div>
}

// ---- How it is seen ----
const triplet = (c: string) => '#' + (c.match(/\d+/g) ?? ['0', '0', '0']).slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join(''), numbers = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join(',')
/** The ink of a strip, each part of it with what the repository says it is (Ink, Strip.ray), and what is read when in a tick. */
function Inked({ link, strip, set }: { link: Link, strip: Strip, set: (s: Strip) => void }) {
  const [docs, setDocs] = useState<Record<string, string>>({}), may = link.may.edit, carried = link.setup?.theory.carried.length, bodies = !!link.setup?.sources.length
  useEffect(() => { void link.ask<Record<string, string>>('doc', { classes: ['Ink'], names: ['every', 'even', 'middle', 'top', 'centre', 'span', 'behind', 'front', 'head', 'dot', 'line'] }).then(setDocs).catch(() => { }) }, [])
  const says = (k: string, own: string) => docs[k] ? docs[k][0].toUpperCase() + docs[k].slice(1) : own
  const colours: [keyof typeof INKS, string][] = [['back', 'the ground'], ['neutral', carried ? 'a ray with no sign' : 'rays and points'], ...(carried ? [['plus', 'a ray +'], ['minus', 'a ray −']] as [keyof typeof INKS, string][] : []), ...(bodies ? [['source', 'a body']] as [keyof typeof INKS, string][] : [])]
  const slide = (k: 'behind' | 'front' | 'head' | 'dot' | 'line', name: string, given: number) => <Slide key={k} label={name} value={strip[k] ?? given} min={0} max={1} step={.02} set={x => set({ ...strip, [k]: x })} />
  return <><h3>Colours</h3><div className="fields">{colours.map(([k, name]) => { const now = strip[k] ?? INKS[k]; return <label key={k} className={`row swatched${now !== INKS[k] ? ' changed' : ''}`}><input type="color" value={k === 'back' ? now : triplet(now)} disabled={!may} onChange={e => set({ ...strip, [k]: k === 'back' ? e.target.value : numbers(e.target.value) })} /><span>{name}</span></label> })}</div>
    <h3>How strongly each part is drawn</h3>{slide('front', 'Where a ray goes', 1)}{slide('behind', 'Where it came from', .32)}{slide('head', 'Its head', .97)}{slide('dot', 'A point', .6)}{slide('line', 'The line', .16)}
    <h3>Its points</h3>{([['every', 'Every point, not only those a ray is at'], ['even', 'Evenly apart, so a fold closes the line up'], ['middle', 'A fold in the middle of what it holds']] as const).map(([k, name]) => <span key={k} title={says(k, name)}><Check value={!!strip[k]} set={v => set({ ...strip, [k]: v })}>{name}</Check></span>)}
    <div className="fields"><label className="row" title={says('span', '')}><span>points shown to each side</span><Num value={strip.span ?? 0} min={0} max={200} step={.1} set={x => set({ ...strip, span: x || undefined })} /></label><label className="row" title={says('centre', '')}><span>the middle of it is at</span><Num value={strip.centre ?? 0} min={-2000} max={2000} step={.5} set={x => set({ ...strip, centre: x })} /></label><label className="row" title={says('top', '')}><span>room above, for what a body does</span><Num value={strip.top ?? 0} min={0} max={80} step={2} set={x => set({ ...strip, top: x })} /></label></div>
    <h3>What a tick shows</h3><p className="note">When in a tick the world is read, and for how many frames that is held.</p><div className="fields">{strip.reads.map((r, i) => <label key={i} className="row"><span>{r.after ? `after ${r.after}` : 'when it is over'}{r.steps && r.steps > 1 ? r.closed[1] > r.closed[0] ? ', a fold sliding shut' : ', a fold sliding open' : r.folded ? r.closed[0] ? ', folded' : ', opened' : ''}</span><Num value={r.frames} min={1} max={400} set={x => set({ ...strip, reads: strip.reads.map((q, k) => k === i ? { ...q, frames: x } : q) })} /></label>)}</div></>
}
export function Seen({ link, view }: { link: Link, view: View }) {
  const { graph, id } = link, l = lookOf(graph, id), set = (x: Partial<Look>) => put(link, 'look', { ...l, ...x }, 'changed how it is seen'), carried = (graph.at(`${id}/theory/carried`).one?.value as string[] | undefined) ?? []
  const line = link.setup && onLine(link.setup), as = line && <One label="Drawn as" value={l.strip ? 'strip' : 'space'} of={[['strip', 'a strip', 'One lane, as the repository draws a rule on a line: a head and two bars for a ray, a square for a body'], ['space', 'points in space', 'Every point and ray where it is']]} set={v => set({ strip: v === 'strip' ? l.strip ?? STRIP : undefined })} />
  if (line && l.strip) return <><h2>How it is seen</h2><Describe link={link} kind="look" />{as}<Inked link={link} strip={l.strip} set={strip => set({ strip })} /><span className="chips"><Button small title="All of it in view" keys="F" act={() => view.fit()}>All in view</Button></span></>
  return <><h2>How it is seen</h2><Describe link={link} kind="look" />
    {as}
    <One label="Run as" value={levelOf(graph, id)} of={[['rays', 'rays', 'Every ray there or not, by the rules themselves'], ['field', 'field', 'How likely each ray is: the continuous form, derived from the same rules'], ['both', 'beside each other']]} set={(v: Level) => put(link, 'level', v, v === 'both' ? 'put rays and field beside each other' : `ran it as ${v}`)} />
    <One label="Points show" value={l.points} of={[['lit', 'how much is lit'], ...(carried.includes('polarity') ? [['polarity', 'polarity']] as const : []), ...(carried.includes('charge') ? [['charge', 'charge']] as const : []), ['folds', 'folds'], ['density', 'points held'], ['met', 'space gone'], ['made', 'space made'], ['flow', 'which way it flows'], ['nothing', 'nothing']] as [Look['points'], string][]} set={points => set({ points })} />
    <One label="Rays" value={l.rays} of={[['yes', 'every one'], ['flow', 'where they go, on the whole'], ['no', 'none']]} set={rays => set({ rays })} />
    <Check value={l.exposure} set={exposure => set({ exposure })}>Long exposure: the average since it was put on{link.shown?.moments[0]?.over ? ` (${link.shown.moments[0].over})` : ''}</Check><Check value={l.links} set={links => set({ links })}>Edges between points</Check><Check value={l.folded} set={folded => set({ folded })}>Folded points, tied to what holds them</Check><Check value={l.dark} set={dark => set({ dark })}>Dark points too</Check>
    <Text label="Only where: to look inside" value={l.where} check={reads} hint="everywhere" set={where => set({ where })} options={looking(link.there)} />
    <Slide label="Size" value={l.size} min={.3} max={3} step={.1} set={size => set({ size })} /><Slide label="Strength" value={l.strength} min={.1} max={4} step={.1} set={strength => set({ strength })} />
    <Text label="Lay a shape beside it, to compare" value={l.beside} check={reads} hint="z^2 / r^2 * exp(0 - r / 4)" set={beside => set({ beside })} />{l.beside.trim() && <p className="note green">The green shape is this formula. The rules did not make it.</p>}
    <span className="chips"><Button small title="All of it in view" keys="F" act={() => view.fit()}>All in view</Button><Button small title="As it was" act={() => set(LOOK)}>As it was</Button></span></>
}

// ---- Taking out of it ----
/** Named after the session. */
const named = (link: Link, ext: string) => `${String(link.graph.at(`${link.id}/name`).one?.value ?? 'physics')}.${ext}`
export function Take({ link, view, languages, film }: { link: Link, view: View, languages: string[], film: { on: boolean, done: number, start: () => void, stop: () => void } }) {
  const [l, setL] = useState('ts'), [ticks, setTicks] = useState(100), [ran, setRan] = useState<{ text: string, bad?: boolean } | null>(null), [busy, setBusy] = useState(false), { graph, id } = link, version = graph.version(id)
  const code = useMemo(() => { try { const s = setupOf(graph, id); if (s.space.size.reduce((a, b) => a * b, 1) > 300_000) return ''; return LANGUAGES.map(x => x()).find(x => x.id === l)!.file(new World(s).written(ticks, String(graph.at(`${id}/name`).one?.value ?? ''))) } catch (e) { return `${(e as Error).message}` } }, [l, ticks, version]), lang = LANGUAGES.map(x => x()).find(x => x.id === l)!
  const m = link.shown?.moments[0], points = () => { const s = link.space!, r = [['x', 'y', 'z', 'lit', ...(m!.mean ? ['mean_lit', 'mean_polarity', 'mean_charge', 'mean_folds'] : []), 'density', 'folds', 'annihilated', 'made', 'body', 'folded_into']]; for (let n = 0; n < s.P; n++) if (m!.there[n]) { let lit = 0, f = 0; for (let d = 0; d < s.W; d++) { const v = m!.rays[n * s.W + d]; lit += m!.level === 'field' ? v / 255 : +(v > 0); f += m!.folds[n * s.W + d] / (m!.level === 'field' ? 32 : 1) } r.push([s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2], +(lit / s.W).toFixed(4), ...(m!.mean ? [...m!.mean.subarray(n * 4, n * 4 + 4)].map(x => +x.toPrecision(5)) : []), m!.density[n], f, m!.met[n], m!.made[n], m!.source[n], m!.into[n] < 0 ? '' : `"${s.key(m!.into[n])}"`].map(String)) } return r.map(x => x.join(',')).join('\n') }
  return <>
    <div className="grid"><Button icon="save" title="What is seen now, as an image" act={() => void view.canvas.toBlob(b => b && save(named(link, 'png'), b, 'image/png'))}>Picture</Button><Button icon="film" on={film.on} title={film.on ? 'Stop here, and keep what is made' : 'The whole run, from the first tick to the last, as a film (60 a second): each tick drawn when it is there, so it plays evenly'} act={film.on ? film.stop : film.start}>{film.on ? `Making it… ${Math.round(100 * film.done)}%` : 'Film'}</Button>
      <Button icon="save" title="Every point now, as a table" disabled={!m} act={() => save(named(link, `tick ${m!.tick}.csv`), points(), 'text/csv')}>Points now</Button><Button icon="save" title="Every number of the world as it is now, packed: what a run goes on from" act={() => void link.state().then(pack).then(b => save(named(link, `tick ${link.shown?.tick}.world`), b as Uint8Array<ArrayBuffer>)).catch((e: Error) => link.tell(e.message))}>Whole state</Button>
      <Button icon="save" title="Rules, space, bodies and what was done, to begin from again" act={() => save(named(link, 'json'), JSON.stringify(setupOf(graph, id), null, 1), 'application/json')}>Setup</Button><Button icon="save" title="The rules as .ray" act={() => save(`${setupOf(graph, id).theory.name}.ray`, write.theory(setupOf(graph, id).theory), 'text/plain')}>Rules as .ray</Button></div>
    <h3>The same run in another language</h3><span className="chips">{LANGUAGES.map(x => x()).map(x => <button type="button" key={x.id} className={l === x.id ? 'chip on' : 'chip'} onClick={() => { setL(x.id); setRan(null) }}>{x.name}</button>)}</span><Num label="Ticks" value={ticks} min={1} max={100000} set={n => setTicks(Math.round(n))} />
    <details className="as-text"><summary>The program, as text</summary><pre className="code file" tabIndex={0}>{code.length > 40000 ? `${code.slice(0, 40000)}\n…` : code || 'This space is too large to show it here.'}</pre></details>
    <span className="chips"><Button small title="Copy all of it" disabled={!code} act={() => void copy(code).then(() => link.tell('Copied'))}>Copy</Button><Button small icon="save" title="Keep it as a file" disabled={!code} act={() => save(`run.${lang.extension}`, code, 'text/plain')}>run.{lang.extension}</Button>
      {languages.includes(l) && <Button small icon="play" disabled={busy} title="Run it on this computer, and see whether it gives the same world" act={() => { setBusy(true); setRan(null); void link.ask('run', { language: l, ticks: Math.min(2000, ticks) }).then(r => { const w = new World(setupOf(graph, id)); w.run(r.ticks); const same = w.hash() === r.hash; setRan({ text: same ? `The same world, bit for bit, after ${r.ticks} ticks; ${r.seconds} s with starting it` : `Another world than here: ${r.hash}, not ${w.hash()}`, bad: !same }) }).catch((e: Error) => setRan({ text: e.message, bad: true })).finally(() => setBusy(false)) }}>{busy ? 'Running…' : 'Run it here'}</Button>}</span>
    {ran ? <p className={ran.bad ? 'bad' : 'good'}>{ran.text}</p> : <p className="note">By itself: <code>{lang.how}</code></p>}</>
}

// ---- Numbers ----
export function Numbers({ link }: { link: Link }) {
  const [ticks, setTicks] = useState(200), [seeds, setSeeds] = useState(1), [around, setAround] = useState(true), [busy, setBusy] = useState(false), [bad, setBad] = useState(''),
    // kept with the project, newest first, eight at most: a measurement is not lost when the page is closed, and others here see it
    [mineOnly, setMineOnly] = useState<{ m: Measured, of: string, name: string, when: number, k: string }[]>([]),
    kept = !link.may.edit ? mineOnly : link.graph.children(`${link.id}/measured`).map(k => [k, link.graph.at(`${link.id}/measured/${k}`).one?.value as unknown as { m: Measured, of: string, name: string, when: number }] as const).filter(([, v]) => v?.m?.rows).sort((a, b) => b[1].when - a[1].when).map(([k, v]) => ({ ...v, k })),
    setKept = (x: { m: Measured, of: string, name: string }) => { const k = key(), body = { ...x, when: Date.now() }; if (!link.may.edit) return setMineOnly(o => [{ ...body, k }, ...o.filter(y => y.of !== x.of)].slice(0, 8)); if (JSON.stringify(body).length > 400_000) return link.tell('Measured, but too much to keep with the project: take it as a table'); link.commit(link.graph.set(`${link.id}/measured/${k}`, body as unknown as Value), ...kept.filter(y => y.of === x.of).map(y => link.graph.drop(`${link.id}/measured/${y.k}`)), ...kept.filter(y => y.of !== x.of).slice(7).map(y => link.graph.drop(`${link.id}/measured/${y.k}`))) }, of = JSON.stringify([setupOf(link.graph, link.id), ticks, seeds, around, levelOf(link.graph, link.id)])
  const had = kept.find(k => k.of === of), go = (again = false) => { if (had && !again) return; setBusy(true); setBad(''); const name = String(link.graph.at(`${link.id}/name`).one?.value ?? 'Run'); void link.ask<Measured>('measure', { ticks, seeds, around, level: levelOf(link.graph, link.id) === 'field' ? 'field' : 'rays' }).then(m => { if (!m?.rows) throw new Error('Nothing came back measured'); setKept({ m, of, name }) }).catch((e: Error) => setBad(e.message)).finally(() => setBusy(false)) }
  const [open, setOpen] = useState<string | null>(null), last = kept[0]
  return <div className="numbers">
    <p className="sentence">Run it from its start for <Scrub value={ticks} min={1} max={100000} step={10} set={x => setTicks(Math.round(x))} title="How many ticks: drag, or click and write" /> ticks, <Scrub value={seeds} min={1} max={200} set={x => setSeeds(Math.round(x))} title="Each run draws its chances anew; more runs give how far they spread (±)" /> {seeds === 1 ? 'time' : 'times, each with other draws'}; <button type="button" className={around ? 'chip on' : 'chip'} title="Also each quantity by how far it is from the middle" onClick={() => setAround(!around)}>{around ? 'and in shells round the middle' : 'over time only'}</button></p>
    <p className="note">Beside what you see and without changing it; kept with the project.</p>
    <span className="chips"><Button small icon="measure" disabled={busy || !!had} title="Measure" act={() => go()}>{busy ? 'Measuring…' : had ? 'Measured' : 'Measure'}</Button>{had && <Button small disabled={busy} title="Once more" act={() => go(true)}>Again</Button>}{last && <Button icon="save" small title="As a table" act={() => save(`${last.name}.csv`, csv(last.m.rows) + (last.m.shells ? `\n${csv(last.m.shells)}` : ''), 'text/csv')}>as a table</Button>}</span>{bad && <p className="bad">{bad}</p>}
    {last && <><small className="note">{last.name}: {last.m.ticks} ticks{last.m.runs > 1 ? `, ${last.m.runs} runs` : ''}, {+last.m.seconds.toPrecision(2)} s</small>
      <Checks checks={last.m.checks} />
      {quantities(last.m.rows, 'tick').map((k, i) => <Quantity key={k} name={k} rows={last.m.rows} x="tick" colour={LINES[i % 7]} open={open === k} act={() => setOpen(open === k ? null : k)} unchecked={(last.m.checks ?? []).some(c => c.ok === false)} />)}
      {last.m.shells && <><small className="note">by how far from the middle, at the end</small>{quantities(last.m.shells, 'r').map((k, i) => <Quantity key={`r ${k}`} name={k} rows={last.m.shells!} x="r" colour={LINES[i % 7]} open={open === `r ${k}`} act={() => setOpen(open === `r ${k}` ? null : `r ${k}`)} unchecked={(last.m.checks ?? []).some(c => c.ok === false)} />)}</>}</>}
    <Describe link={link} kind="measure" small="Say what to measure" />
    {kept.length > 1 && <details><summary>Measured before ({kept.length - 1})</summary>{kept.slice(1).map(({ m, name, k }) => <article className="card" key={k}><header><b>{name}</b><small>{m.ticks} ticks{m.runs > 1 ? `, ${m.runs} runs` : ''}</small><i />{link.may.edit && <button type="button" className="eye" title="Forget it" onClick={() => link.commit(link.graph.drop(`${link.id}/measured/${k}`))}><Icon of="out" size={13} /></button>}</header><Curve rows={m.rows} x="tick" /></article>)}</details>}
  </div>
}
/** What was checked of a measurement before its numbers were given, seven rings always in one order: filled, it held; broken, it failed
 * (and the numbers are unchecked); a faint dot, not asked of these numbers. Each ring says its one line where the pointer is. */
const ORDER: CheckName[] = ['plateau', 'edges', 'active', 'matched', 'identity', 'twin', 'floor', 'form']
function Checks({ checks }: { checks?: Checked[] }) {
  if (!checks?.length) return null
  const by = new Map(checks.map(c => [c.name, c])), failed = checks.filter(c => c.ok === false)
  return <div className="checks" title={failed.length ? `Unchecked: ${failed.map(c => c.says).join('; ')}` : 'Every check asked of it held'}>{ORDER.filter(n => n !== 'form' || by.has(n)).map(n => { const c = by.get(n), state = !c || c.ok === null ? 'none' : c.ok ? 'held' : 'failed'
    return <span key={n} className={`check ${state}`} title={`${SAYS_CHECK[n]}: ${c ? c.says : 'not asked of these numbers'}`}><svg viewBox="-8 -8 16 16" width={16} height={16}>{state === 'none' ? <circle r={1.6} />
      : state === 'held' ? <><circle r={5.2} className="glow" /><circle r={5.2} /></> : <path d="M 3.7 -3.7 A 5.2 5.2 0 1 1 -1.3 -5" />}</svg></span> })}</div>
}
const quantities = (rows: Record<string, number>[], x: string) => Object.keys(rows[0] ?? {}).filter(k => k !== x && k !== 'points' && !k.endsWith('±') && rows.some(r => r[k]))
/** One quantity: its name, its curve drawn small, where it ends; clicked, its curve large, read where the pointer is. */
function Quantity({ name, rows, x, colour, open, act, unchecked }: { name: string, rows: Record<string, number>[], x: string, colour: string, open: boolean, act: () => void, unchecked?: boolean }) {
  const v = rows.map(r => r[name]), lo = Math.min(...v), hi = Math.max(...v), W = 80, H = 22, xs = rows.map(r => r[x]), a = Math.min(...xs), b = Math.max(...xs) || 1, end = rows.at(-1)!, e = end[`${name}±`]
  const d = `M${rows.map(r => `${((r[x] - a) / (b - a || 1) * W).toFixed(1)} ${(H - (r[name] - lo) / (hi - lo || 1) * H).toFixed(1)}`).join('L')}`
  return <div className={`quantity${open ? ' on' : ''}${unchecked ? ' unchecked' : ''}`}><button type="button" onClick={act} title={`${open ? 'Smaller' : 'Its curve, large'}${unchecked ? ' - unchecked: a check of this measurement failed (the rings above)' : ''}`}><b style={{ color: colour }}>{name}</b><svg viewBox={`0 -2 ${W} ${H + 4}`} width={W} height={H + 4}><path d={d} fill="none" stroke={colour} strokeWidth={1.4} /></svg><span>{+end[name].toPrecision(4)}{e !== undefined ? ` ± ${+e.toPrecision(2)}` : ''}</span></button>
    {open && <Curve rows={rows.map(r => ({ [x]: r[x], [name]: r[name], ...(r[`${name}±`] !== undefined ? { [`${name}±`]: r[`${name}±`] } : {}) }))} x={x} />}</div>
}
const LINES = ['#ffa02a', '#6d76ff', '#ff6b6b', '#5fe39a', '#d966ff', '#8fd3ff', '#ffe08a']
/** Each quantity over its own range: how large it is, is written beside it. */
function Curve({ rows, x }: { rows: Record<string, number>[], x: string }) {
  const keys = Object.keys(rows[0] ?? {}).filter(k => k !== x && k !== 'points' && !k.endsWith('±') && rows.some(r => r[k])), [at, setAt] = useState(-1), W = 300, H = 90, xs = rows.map(r => r[x]), low = Math.min(...xs), high = Math.max(...xs) || 1, X = (v: number) => (v - low) / (high - low || 1) * W, r = rows[at < 0 ? rows.length - 1 : at]; if (!r) return null
  return <div className="curve"><svg viewBox={`0 -4 ${W} ${H + 8}`} onPointerMove={e => { const b = e.currentTarget.getBoundingClientRect(), v = low + (e.clientX - b.left) / b.width * (high - low); setAt(xs.reduce((a, q, i) => Math.abs(q - v) < Math.abs(xs[a] - v) ? i : a, 0)) }} onPointerLeave={() => setAt(-1)}>{keys.map((k, i) => { const v = rows.map(q => q[k]), a = Math.min(0, ...v), b = Math.max(...v, a + 1e-12), Y = (q: number) => H - (q - a) / (b - a) * H, e = rows[0][`${k}±`] !== undefined; return <g key={k}>{e && <path d={`M${rows.map(q => `${X(q[x])} ${Y(q[k] + q[`${k}±`])}`).join('L')}L${[...rows].reverse().map(q => `${X(q[x])} ${Y(q[k] - q[`${k}±`])}`).join('L')}z`} fill={LINES[i % 7]} opacity={.18} />}<path d={`M${rows.map(q => `${X(q[x])} ${Y(q[k])}`).join('L')}`} fill="none" stroke={LINES[i % 7]} strokeWidth={1.6} vectorEffect="non-scaling-stroke" /></g> })}{at >= 0 && <line x1={X(xs[at])} x2={X(xs[at])} y1={0} y2={H} stroke="#ffffff55" vectorEffect="non-scaling-stroke" />}</svg>
    <p>{x} {r[x]}{keys.map((k, i) => <span key={k} style={{ color: LINES[i % 7] }}>{k} {r[k]}{r[`${k}±`] !== undefined ? ` ± ${r[`${k}±`]}` : ''}</span>)}</p></div>
}

// ---- What was done ----
export function History({ link }: { link: Link }) {
  const ago = (t: number) => { const s = (Date.now() - t) / 1000; return s < 60 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min` : s < 86400 ? `${Math.round(s / 3600)} h` : new Date(t).toLocaleDateString() }
  return <><span className="chips"><Button small icon="undo" title="Take back the last you did" keys="Ctrl Z" act={() => link.undo()}>Undo</Button><Button small icon="redo" title="Do it again" act={() => link.redo()}>Again</Button></span>{!link.steps.length && <p className="note">Nothing yet.</p>}{[...link.steps].reverse().map(s => <div className={`line${s.undone ? ' undone' : ''}`} key={s.id}><b>{s.name}</b><span>{s.what}</span><small>{ago(s.when)}</small><Button icon={s.undone ? 'redo' : 'undo'} small title={s.undone ? 'Do it again' : 'Take only this back'} act={() => s.undone ? link.redo(s.id) : link.undo(s.id)} /></div>)}</>
}

// ---- To start from ----
export function From({ link, close, talk }: { link: Link, close: () => void, talk: () => void }) {
  const [q, setQ] = useState(''), like = (...x: string[]) => !q || x.join(' ').toLowerCase().includes(q.toLowerCase())
  const load = async (f: File) => { try { const s = JSON.parse(await f.text()), p = PRESETS[0]; if (!s?.theory?.rules || !s?.space) throw new Error('That is not a setup taken from here'); const { Graph } = await import('../ray/Graph.ts'), g = new Graph(); for (const c of [...usePreset(g, link.id, { ...p, name: f.name.replace(/\.json$/, ''), about: '', space: s.space, sources: s.sources, events: s.events, start: s.start, readings: s.readings, seed: s.seed, look: LOOK, speed: 8 })]) g.apply(c); const { useTheory } = await import('../session/Session.ts'); for (const c of useTheory(g, link.id, s.theory)) g.apply(c); new World(setupOf(g, link.id)); link.done(`started from ${f.name}`, ...usePreset(link.graph, link.id, { ...p, name: f.name.replace(/\.json$/, ''), about: '', space: s.space, sources: s.sources, events: s.events, start: s.start, readings: s.readings, seed: s.seed, look: LOOK, speed: 8 }), ...useTheory(link.graph, link.id, s.theory)); close() } catch (e) { link.tell((e as Error).message) } }
  const [all, setAll] = useState<Project[] | null>(null), [busy, setBusy] = useState(''), own = (() => { try { return localStorage.getItem('owner') ?? '' } catch { return '' } })()
  useEffect(() => { void link.ask<Project[]>('projects').then(setAll).catch((e: Error) => link.tell(e.message)) }, [link.joined])
  const preset = (x: Project) => PRESETS.find(p => p.id === x.id)!
  /** A session of its own, elsewhere: made by the server, then opened. */
  const fresh = (body: Record<string, string>) => { setBusy(JSON.stringify(body)); void fetch('/sessions', { method: 'POST', headers: { 'x-owner': own, 'x-new': '1' }, body: JSON.stringify(body) }).then(async r => { if (!r.ok) throw new Error(r.status === 403 ? 'Only whoever runs this server can begin a session here: ask them for a link' : await r.text()); const { id, key } = await r.json(); location.href = `/s/${id.slice(1)}#${key}` }).catch((e: Error) => { setBusy(''); link.tell(e.message) }) }
  /** The home stays what it is: from there, another opens in a session of its own. */
  const home = (all ?? []).some(x => x.group === 'Home' && x.id === link.id)
  const open = (x: Project) => { if (x.kind === 'session') { if (x.id === link.id) return close(); location.href = x.link!; return } if (!link.may.edit || home) return fresh({ preset: x.id }); link.done(`started from ${x.name}`, ...usePreset(link.graph, link.id, preset(x))); close() }
  const shown_ = (all ?? []).filter(x => like(x.name, x.about, x.group)), order = ['Home', 'Yours', 'Shared here', 'Gravity', 'Rules', 'Space', 'Polarity', 'Charge', 'Hydrogen', 'Galaxies'], groups_ = [...new Set(shown_.map(x => x.group))].sort((a, b) => (order.indexOf(a) + 99) % 99 - (order.indexOf(b) + 99) % 99)
  return <div className="from"><div className="row"><input autoFocus placeholder="Find a project: gravity, solar, hydrogen…" value={q} onChange={e => setQ(e.target.value)} aria-label="Find a project" /><label className="button small" title="A setup you took with you before (Take it with you, Setup)"><Icon of="save" size={15} />Open a kept setup<input type="file" accept=".json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) void load(f) }} /></label></div>
    <Describe link={link} kind="setup" done={() => { close(); talk() }} />
    {!all && <p className="note">Finding what there is…</p>}
    {groups_.map(g => <section key={g}><h3>{g}</h3><div className="tiles">{shown_.filter(x => x.group === g).map(x => <article key={x.id} className={`tile${x.id === link.id ? ' here' : ''}`}><button type="button" className="open" disabled={!!busy} onClick={() => open(x)} title={x.kind === 'session' ? 'Open it' : link.may.edit && !home ? 'Open it here, in place of what is here (undo brings this back)' : 'Open it in a session of your own'}>{x.thumb ? <img loading="lazy" alt="" src={`${x.thumb}${x.thumb.includes('?') ? '&' : '?'}t=${link.ticket}`} /> : <span className="blank">{x.kind === 'session' ? 'drawn once it is open a while' : ''}</span>}<b>{x.name}</b><small>{x.about}</small></button>
      <span className="chips tiny">{x.kind === 'session' && x.when && <small>{new Date(x.when).toLocaleDateString()}</small>}{x.id === link.id && <small>open now</small>}<i />{x.kind !== 'session' && link.may.edit && !home && <button type="button" className="chip" onClick={() => fresh({ preset: x.id })} title="Leave this as it is, and open that in a session of its own">on its own</button>}{x.kind === 'session' && !x.mine && <button type="button" className="chip" onClick={() => fresh({ copy: x.id, key: x.link!.split('#')[1] })} title="A session of your own that begins as this one is now">a copy of my own</button>}{x.kind === 'session' && link.here && <Manage link={link} x={x} done={() => void link.ask<Project[]>('projects').then(setAll)} />}</span></article>)}</div></section>)}
  </div>
}
/** A session's own name and its end, for whoever runs this: renamed in place; removed after asking once more. */
function Manage({ link, x, done }: { link: Link, x: Project, done: () => void }) {
  const [naming, setNaming] = useState<string | null>(null), [sure, setSure] = useState(false), here = x.id === link.id
  const rename = (n: string) => { setNaming(null); if (!n.trim() || n === x.name) return; if (here) { link.done('', link.graph.set(`${link.id}/name`, n.trim().slice(0, 80))); done(); return } void link.ask('rename', { id: x.id, name: n }).then(done, (e: Error) => link.tell(e.message)) }
  return <>{naming !== null ? <input className="name-input" autoFocus value={naming} aria-label="Its name" onChange={e => setNaming(e.target.value)} onBlur={() => rename(naming)} onKeyDown={e => { if (e.key === 'Enter') rename(naming); if (e.key === 'Escape') setNaming(null) }} /> : <button type="button" className="chip" title="Call it something else" onClick={() => setNaming(x.name)}>rename</button>}
    {!here && x.group !== 'Home' && (sure ? <><button type="button" className="chip bad" title="It is gone for good, for everyone it was shared with" onClick={() => void link.ask('forget', { id: x.id }).then(done, (e: Error) => link.tell(e.message))}>remove it for good</button><button type="button" className="chip" onClick={() => setSure(false)}>keep</button></> : <button type="button" className="chip" title="Remove this session" onClick={() => setSure(true)}>remove</button>)}</>
}
export { useEffect, clockOf }

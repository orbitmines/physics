/*
 * A WORLD, PART BY PART, AS TILES (WorldFlow.tsx). Each part is drawn as what it is and changed there: a body as the ways it sends
 * along (worked out from its formula over the ways a point of this space has, so it is a line's two ways, a plane's star or
 * space's), when it sends as ticks to click, how it moves as one number per axis there is; how it begins as what is lit; what was
 * done by hand on a line of time; how it is seen as layers, each with its eye. Every formula stays under its picture, with what is
 * offered made from what is there (session/Offers.ts).
 */
import { useRef, useState } from 'react'
import type { Value } from '../ray/Graph.ts'
import type { Link } from './Link.ts'
import type { View } from './View.ts'
import type { SourceSetup, Event } from '../physics/World.ts'
import { formula, place, counting } from '../physics/Formula.ts'
import { eventsOf, key, levelOf, lookOf, respace, sourcesOf, LOOK, type Look, type Level } from '../session/Session.ts'
import { lighting, looking, mirrored, missing, moved, placing, sending, shaping, signs, timing } from '../session/Offers.ts'
import { GEOMETRIES } from '../physics/Geometry.ts'
import { selected, type End, type SpaceSetup } from '../physics/Space.ts'
import { Check, Icon, Text } from './parts.tsx'
import { Scrub, Tile, type DialItem } from './Flow.tsx'
import { Describe } from './Describe.tsx'
import { Points, drawnFor, Star, type Pick } from './Panels.tsx'

const put = (link: Link, at: string, v: unknown, what: string) => link.done(what, link.graph.set(`${link.id}/${at}`, v as Value))
const reads = (x: string) => { formula(x) }
/** Where formulas read an axis this space has not: there it is always 0, and so said. */
function Gone({ fs, D }: { fs: (string | undefined)[], D: number }) {
  const gone = [...new Set(fs.flatMap(f => missing(f, D)))]; if (!gone.length) return null
  return <p className="hint bad">This space is {D}D: {gone.join(' and ')} {gone.length === 1 ? 'is' : 'are'} always 0 here. Say it with {['x', 'y', 'z'].slice(0, D).join(', ')}{D < 3 ? `, up being ${D === 2 ? 'y' : 'none'}` : ''}.</p>
}
const carriedOf = (link: Link) => (link.graph.at(`${link.id}/theory/carried`).one?.value as string[] | undefined) ?? []

// ---- How a body sends: its ways, drawn ----
/** The ways a point of this space has, as directions, and what the body's formula gives each: how likely it is lit, and its sign. */
function ways(link: Link, s: SourceSetup) {
  const sp = link.space; if (!sp) return []
  const flat = sp.D < 3, out: { v: number[], lit: number, sign: number }[] = []
  let lit: ((...a: number[]) => number) | null = null, sign: ((...a: number[]) => number) | null = null
  try { lit = formula(s.bright || '0', undefined, .01).of } catch { /* said under it */ }
  const signed = s.polarity ?? (carriedOf(link).includes('charge') ? s.charge : undefined)
  try { if (signed) sign = formula(signed, undefined, .01).of } catch { /* said under it */ }
  for (let d = 0; d < Math.min(sp.WAYS, 64); d++) {
    const v = [0, 1, 2].map(i => sp.unit[d * 3 + i] / 256), at = place(v[0], v[1], v[2], flat, 0, d)
    out.push({ v, lit: s.plan?.length ? 1 : Math.max(0, Math.min(1, lit ? lit(...at) : 0)), sign: sign ? Math.sign(sign(...at)) : 0 })
  }
  return out
}
const SIGN = (x: number) => x > 0 ? '#ffa02a' : x < 0 ? '#6d76ff' : '#e8ebf5'
/** Ways round a point: across and up on a plane, leaning back for the third axis. */
const across = (v: number[], D: number) => { const l = Math.hypot(...v) || 1; return D >= 3 ? [(v[0] + v[2] * .42) / l, -(v[1] + v[2] * .3) / l] : [v[0] / l, -v[1] / l] }
export function Sending({ link, s, big, toggle }: { link: Link, s: SourceSetup, big?: boolean, toggle?: (d: number) => void }) {
  const all = ways(link, s), D = link.space?.D ?? 3, R = 12
  return <svg viewBox="-15 -15 30 30" className={big ? 'sending-big' : undefined} aria-label="the ways it sends along">
    {all.map((w, d) => { const [x, y] = across(w.v, D); return <g key={d} onClick={toggle ? () => toggle(d) : undefined} style={toggle ? { cursor: 'pointer' } : undefined}>
      <line x1={0} y1={0} x2={x * R} y2={y * R} stroke={SIGN(w.sign)} strokeWidth={big ? .9 : 1.3} opacity={.12 + .88 * w.lit} strokeLinecap="round" />
      {big && <circle cx={x * R} cy={y * R} r={1.3} fill={w.lit > .5 ? SIGN(w.sign) : 'transparent'} stroke={SIGN(w.sign)} strokeWidth={.4} opacity={.3 + .7 * w.lit}><title>{`way ${d}: lit ${Math.round(w.lit * 100)}%${w.sign ? `, ${w.sign > 0 ? '+' : '−'}` : ''}`}</title></circle>}
    </g> })}
    <circle r={2.4} fill="#ffa02a" />
  </svg>
}
/** The ways lit, each surely, as a formula over `i`, the way: what clicking a way makes of it. */
function toggled(link: Link, s: SourceSetup, d: number) {
  const on = new Set(ways(link, s).flatMap((w, i) => w.lit > .5 ? [i] : [])); if (on.has(d)) on.delete(d); else on.add(d)
  const n = ways(link, s).length; return on.size === n ? '1' : on.size === 0 ? '0' : [...on].sort((a, b) => a - b).map(i => `(i == ${i})`).join(' | ')
}

// ---- When it sends: ticks ----
const N = 16
function Ticks({ when, set, may }: { when: string, set: (x: string) => void, may: boolean }) {
  let f: ((...a: number[]) => number) | null = null; try { f = when.trim() ? formula(when).of : null } catch { /* said under it */ }
  const on = Array.from({ length: N }, (_, t) => !when.trim() || !!(f && f(0, 0, 0, 0, 0, 0, t, 0)))
  const flip = (t: number) => { const o = on.map((x, i) => i === t ? !x : x), k = o.filter(Boolean).length; if (k === N) return set(''); if (!k) return set('t < 0'); const first = o.indexOf(false); set(o.every((x, i) => x === i < first) ? `t % ${N} < ${first}` : o.flatMap((x, i) => x ? [`t % ${N} == ${i}`] : []).join(' | ')) }
  return <span className="ticks" role="group" aria-label="the ticks it sends on">{on.map((x, t) => <button type="button" key={t} className={x ? 'on' : ''} title={`tick ${t}${t ? '' : ' (and again every sixteen)'}`} disabled={!may} onClick={() => flip(t)} />)}</span>
}

// ---- A body ----
export function BodyTile({ link, k, s, pick, on, act, changed }: { link: Link, k: string, s: SourceSetup, pick: Pick | null, on: boolean, act: () => void, changed?: boolean }) {
  const may = link.may.edit, there = link.there, carried = there.carried, set = (x: Partial<SourceSetup>, what = `changed ${s.name ?? 'a body'}`) => put(link, `sources/${k}`, { ...s, ...x }, what)
  const axes = ['x', 'y', 'z'].slice(0, there.D), lit = ways(link, s), share = lit.length ? Math.round(lit.reduce((a, w) => a + w.lit, 0) / lit.length * 100) : 0
  // What it does in the world now, not how it is set: how many points, how much it lights and when, with which sign, and whether it moves.
  const count = (() => { try { return link.space ? selected(link.space, s.points).reduce((a, x) => a + x, 0) : (s.points.at?.length ?? 0) } catch { return 0 } })()
  const sign = s.polarity === '1' ? ', +' : s.polarity === '-1' ? ', −' : s.polarity ? ', + and −' : ''
  const sub = [s.crowd ? `a crowd of ${s.crowd.count.toLocaleString('en')} on ${count.toLocaleString('en')} points` : count ? `${count.toLocaleString('en')} point${count === 1 ? '' : 's'}` : 'no points: its formula holds nowhere', share ? `lights ${share === 100 ? 'all' : share === 50 ? 'half' : `${share}%`} of its ways ${s.when ? 'now and then' : 'every tick'}${sign}` : 'lights nothing itself', s.moves ? `moves, mass ${s.mass ?? 1}` : ''].filter(Boolean).join(' · ')
  return <Tile pic={<Sending link={link} s={s} />} name={on && may ? <input className="name-input" value={s.name ?? ''} placeholder="A body" onClick={e => e.stopPropagation()} onChange={e => set({ name: e.target.value })} /> : s.name || 'A body'} sub={sub} faded={!count || !share} on={on} act={() => { act(); if (!on) pick?.choose(s.points) }} dial={may ? bodyDial(link, k, s, on ? undefined : act) : undefined} changed={changed}
    side={may && <button type="button" className="eye" title="Take it away" onClick={() => link.done(`took away ${s.name ?? 'a body'}`, link.graph.drop(`${link.id}/sources/${k}`))}><Icon of="out" size={14} /></button>}>
    <Sending link={link} s={s} big toggle={may ? d => set({ bright: toggled(link, s, d) }, `changed which ways ${s.name ?? 'a body'} sends`) : undefined} />
    <p className="hint">Each line is a way out of a point of this space ({lit.length} in {there.D}D); brighter is likelier lit{carried.length ? ', orange +, blue −' : ''}. Click a way to light it or not.</p>
    <Text label="How likely each way is lit, a tick" value={s.bright} check={reads} set={bright => set({ bright })} options={sending(there)} />
    {carried.includes('polarity') && <Text label="Polarity it sends" value={s.polarity ?? '1'} check={reads} set={polarity => set({ polarity })} options={signs(there)} />}
    {carried.includes('charge') && <Text label="Charge it sends" value={s.charge ?? '0'} check={reads} set={charge => set({ charge })} options={[['0', 'none'], ...signs(there)]} />}
    <p className="sentence">Sends on <Ticks when={s.when ?? ''} may={may} set={when => set({ when: when || undefined }, `changed when ${s.name ?? 'a body'} sends`)} /></p>
    <Text label="When, as a question about t" value={s.when ?? ''} hint="always" check={x => { if (x.trim() && !counting(x)) throw new Error('A question about t in whole numbers: t % 4 < 2') }} set={when => set({ when: when || undefined })} options={timing} />
    {pick && <Points of={s.points} set={points => set({ points })} pick={pick} label="It is the points" />}
    <Gone fs={[s.bright, s.polarity, s.charge, s.points.where]} D={there.D} />
    <p className="sentence"><Check value={!!s.moves} set={moves => set({ moves })}>moves, carried by space</Check>{s.moves && <> · mass <Scrub value={s.mass ?? 1} min={1} max={20000} set={mass => set({ mass })} /> · momentum {axes.map((a, i) => <span key={a}>{a} <Scrub value={s.momentum?.[i] ?? 0} min={-20000} max={20000} set={p => set({ momentum: [0, 1, 2].map(j => j === i ? p : s.momentum?.[j] ?? 0) as [number, number, number] })} /> </span>)}</>}</p>
    <p className="sentence"><Check value={!!s.crowd} set={c => set({ crowd: c ? { count: 1000 } : undefined })}>a crowd: as many bodies as</Check>{s.crowd && <> <Scrub value={s.crowd.count} min={1} max={200000} set={count => set({ crowd: { ...s.crowd!, count } })} />, one point each, laid on its points</>}</p>
    {s.crowd && <>
      <Text label="How likely a point is to have one, over places" value={s.crowd.weigh ?? ''} hint="alike everywhere" check={reads} set={weigh => set({ crowd: { ...s.crowd!, weigh: weigh || undefined } })} options={[['exp(0 - r / 20)', 'a disc thinning out'], ['1 / (1 + (r / 5)^2)', 'a core and a halo']]} />
      {axes.map((a, i) => <Text key={a} label={`How fast each goes along ${a} where it is laid, a share of c`} value={s.crowd!.motion?.[i] ?? ''} hint="at rest" check={reads} set={m => set({ crowd: { ...s.crowd!, motion: [0, 1, 2].map(j => j === i ? m : s.crowd!.motion?.[j] ?? '') as [string, string, string] } })} options={[['0 - y / max(r, 1) * .03', 'round the middle (x)'], ['x / max(r, 1) * .03', 'round the middle (y)']]} />)}
    </>}
    <Describe link={link} kind="body" of={k} small="Say what it should be" />
  </Tile>
}
/** What can be done with a body as a whole, by a right click on it. */
function bodyDial(link: Link, k: string, s: SourceSetup, open?: () => void): DialItem[] {
  const D = link.there.D, name = s.name ?? 'a body', all = sourcesOf(link.graph, link.id), axes = ['x', 'y', 'z'].slice(0, D)
  const add = (x: SourceSetup, what: string) => put(link, `sources/${key()}`, { ...x, order: all.length } as SourceSetup, what)
  // the copy is put beside it, as far along the first axis as the body is wide (or three steps)
  const wide = (() => { const sp = link.space, sel = s.points; if (!sp) return 3; let lo = Infinity, hi = -Infinity; const keys = new Set(sel.at ?? []), f = sel.where?.trim() ? (() => { try { return formula(sel.where!).of } catch { return null } })() : null
    for (let m = 0; m < sp.P; m++) { const x = sp.at[m * 3], y = sp.at[m * 3 + 1], z = sp.at[m * 3 + 2]; if (f ? f(x, y, z, Math.hypot(x, y, z), 0, 0, 0, 0) : keys.has(sp.key(m))) { lo = Math.min(lo, x); hi = Math.max(hi, x) } } return Number.isFinite(lo) ? Math.max(1, Math.ceil(hi - lo + 2)) : 3 })()
  const shiftKeys = (at: string[] | undefined, f: (p: number[]) => number[]) => { const sp = link.space; if (!at || !sp) return at; const where = new Map<string, number>(); for (let m = 0; m < sp.P; m++) where.set(sp.key(m), m)
    return [...new Set(at.flatMap(a => { const m = where.get(a); if (m === undefined) return []; const q = f([sp.at[m * 3], sp.at[m * 3 + 1], sp.at[m * 3 + 2]]); let best = -1, far = Infinity; for (let n = 0; n < sp.P; n++) { const d = Math.hypot(sp.at[n * 3] - q[0], sp.at[n * 3 + 1] - q[1], sp.at[n * 3 + 2] - q[2]); if (d < far) { far = d; best = n } } return best < 0 ? [] : [sp.key(best)] }))] }
  const turned = (x: string | undefined) => !x?.trim() ? x : /^-?\d+(\.\d+)?$/.test(x.trim()) ? String(-Number(x)) : `-(${x})`
  return [
    ...(open ? [{ name: 'Open it', icon: 'look', act: open }] : []),
    { name: 'A copy beside it', icon: 'add', act: () => { const d = [wide, 0, 0]; add({ ...s, name: `${name} again`, points: { where: s.points.where ? moved(s.points.where, d, D) : undefined, at: shiftKeys(s.points.at, p => p.map((v, i) => v + (d[i] ?? 0))) }, bright: moved(s.bright, d, D), polarity: s.polarity && moved(s.polarity, d, D), charge: s.charge && moved(s.charge, d, D) }, `copied ${name}`) } },
    ...axes.map((a, i) => ({ name: `Turned over along ${a}`, icon: 'flip', act: () => put(link, `sources/${k}`, { ...s, points: { ...s.points, where: s.points.where ? mirrored(s.points.where, i, D) : undefined, at: shiftKeys(s.points.at, p => p.map((v, j) => j === i ? -v : v)) }, bright: mirrored(s.bright, i, D), polarity: s.polarity && mirrored(s.polarity, i, D), charge: s.charge && mirrored(s.charge, i, D), momentum: s.momentum && (s.momentum.map((v, j) => j === i ? -v : v) as [number, number, number]) }, `turned ${name} over along ${a}`) })),
    ...(link.there.carried.some(c => c === 'polarity' || c === 'charge') ? [{ name: 'Its sign the other way', icon: 'swap', act: () => put(link, `sources/${k}`, { ...s, polarity: link.there.carried.includes('polarity') ? turned(s.polarity ?? '1') : s.polarity, charge: turned(s.charge) }, `turned the sign of ${name}`) }] : []),
    { name: s.moves ? 'Held in place' : 'Moves, carried by space', icon: 'move', act: () => put(link, `sources/${k}`, { ...s, moves: !s.moves }, s.moves ? `held ${name}` : `let ${name} move`) },
    { name: 'Take it away', icon: 'out', act: () => link.done(`took away ${name}`, link.graph.drop(`${link.id}/sources/${k}`)) },
  ]
}
export function addBody(link: Link, pick: Pick | null) {
  const all = sourcesOf(link.graph, link.id), k = key()
  put(link, `sources/${k}`, { name: `Body ${all.length + 1}`, points: pick?.chosen ?? { at: [link.space?.key(0) ?? '0,0,0'] }, bright: '.5', order: all.length }, 'put in a body'); return k
}

// ---- How it begins ----
export function BeginsTile({ link, on, act, changed }: { link: Link, on: boolean, act: () => void, changed?: boolean }) {
  const { graph, id } = link, start = (graph.at(`${id}/start`).one?.value ?? {}) as { lit?: string, polarity?: string, charge?: string }, set = (x: object) => put(link, 'start', { ...start, ...x }, 'changed how it begins'), there = link.there, seed = Number(graph.at(`${id}/seed`).one?.value ?? 1)
  const says = lighting(there).find(([f]) => f === (start.lit ?? ''))?.[1] ?? (start.lit ? `lit where ${start.lit}` : 'dark')
  const dial: DialItem[] | undefined = link.may.edit ? [{ name: 'Another draw', icon: 'reset', act: () => put(link, 'seed', seed + 1, 'took another seed') }, { name: 'Dark at the start', icon: 'hide', on: !start.lit, act: () => set({ lit: '' }) }, ...lighting(there).filter(([f]) => f).slice(0, 4).map(([f, s]) => ({ name: `Begins ${s}`, icon: 'light', on: start.lit === f, act: () => set({ lit: f }) }))] : undefined
  return <Tile icon="start2" name="How it begins" sub={`${says} · draws by seed ${seed}`} on={on} act={act} dial={dial} changed={changed}>
    <Text label="How likely each ray is there" value={start.lit ?? ''} check={reads} hint="dark" set={lit => set({ lit })} options={lighting(there)} />
    {there.carried.includes('polarity') && <Text label="Polarity there" value={start.polarity ?? ''} check={reads} hint="each point its own, by chance" set={polarity => set({ polarity })} options={placing(there)} />}
    {there.carried.includes('charge') && <Text label="Charge there" value={start.charge ?? ''} check={reads} hint="0" set={charge => set({ charge })} options={placing(there)} />}
    <Gone fs={[start.lit, start.polarity, start.charge]} D={there.D} />
    <p className="sentence">Every draw by seed <Scrub value={seed} min={0} max={2147483646} set={n => put(link, 'seed', Math.round(n), 'took another seed')} /> <button type="button" className="link" disabled={!link.may.edit} onClick={() => put(link, 'seed', Math.floor(Math.random() * 1e9), 'took another seed')}>another</button></p>
    <Describe link={link} kind="start" small="Say how it begins" />
  </Tile>
}

// ---- Done by hand, on a line of time ----
const DOES: Record<Event['edit']['do'], string> = { join: 'joined', part: 'parted', remove: 'taken out', add: 'added', fold: 'folded', unfold: 'unfolded', light: 'lit', darken: 'darkened' }
export function TimeTile({ link, pick, at, on, act, changed }: { link: Link, pick: Pick | null, at: number, on: boolean, act: () => void, changed?: boolean }) {
  const events = eventsOf(link.graph, link.id), last = Math.max(20, at, ...events.map(([, e]) => e.tick)) * 1.15, bar = useRef<HTMLDivElement>(null), [chosen, setChosen] = useState('')
  const drag = (k: string, e: Event, ev: React.PointerEvent) => { if (!link.may.edit) return; const b = bar.current!.getBoundingClientRect(), x0 = ev.clientX; let tick = e.tick
    const move = (m: PointerEvent) => { tick = Math.max(0, Math.round(e.tick + (m.clientX - x0) / b.width * last)); (ev.target as HTMLElement).style.left = `${tick / last * 100}%` }
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); if (tick !== e.tick) put(link, `events/${k}`, { ...e, tick }, 'moved something in time') }
    addEventListener('pointermove', move); addEventListener('pointerup', up) }
  const where = (e: Event) => 'points' in e.edit ? e.edit.points : { at: [e.edit.from, e.edit.to] }
  return <Tile dial={link.may.edit && events.length ? [{ name: `Take back all ${events.length}`, icon: 'out', act: () => link.done('took back all done by hand', ...events.map(([k]) => link.graph.drop(`${link.id}/events/${k}`))) }, { name: 'All a tick later', icon: 'tick', act: () => link.done('moved all done by hand a tick later', ...events.map(([k, e]) => link.graph.set(`${link.id}/events/${k}`, { ...e, tick: e.tick + 1 } as unknown as Value))) }, { name: 'All a tick earlier', icon: 'start', act: () => link.done('moved all done by hand a tick earlier', ...events.map(([k, e]) => link.graph.set(`${link.id}/events/${k}`, { ...e, tick: Math.max(0, e.tick - 1) } as unknown as Value))) }] : undefined} icon="time" changed={changed} name="Done by hand" sub={events.length ? `${(() => { const by: Record<string, number> = {}; for (const [, e] of events) by[e.edit.do] = (by[e.edit.do] ?? 0) + 1; const SAY: Record<string, string> = { light: 'lit', remove: 'taken out', add: 'put in', join: 'joined', part: 'parted', fold: 'folded' }; return Object.entries(by).map(([d, n]) => `${n} ${SAY[d] ?? d}`).join(', ') })()} · tick${events.length > 1 ? 's' : ''} ${Math.min(...events.map(([, e]) => e.tick))}${events.some(([, e]) => e.tick !== events[0][1].tick) ? `–${Math.max(...events.map(([, e]) => e.tick))}` : ''}` : 'nothing'} faded={!events.length} on={on} act={act}>
    <div className="timeline" ref={bar} aria-label="what was done by hand, in time">
      <span className="now" style={{ left: `${at / last * 100}%` }} title={`now: tick ${at}`} />
      {events.map(([k, e]) => <span key={k} className={`ev${chosen === k ? ' on' : ''}`} style={{ left: `${e.tick / last * 100}%` }} title={`tick ${e.tick}: ${DOES[e.edit.do]}`} onPointerDown={ev => { setChosen(k); pick?.choose(where(e)); drag(k, e, ev) }}>{DOES[e.edit.do][0]}</span>)}
      <small style={{ left: 0 }}>0</small><small style={{ right: 0 }}>{Math.round(last)}</small>
    </div>
    {events.map(([k, e]) => <div className={`line${chosen === k ? ' on' : ''}`} key={k}><Scrub value={e.tick} min={0} set={tick => put(link, `events/${k}`, { ...e, tick: Math.round(tick) }, 'moved something in time')} /><button type="button" className="name" onClick={() => { setChosen(k); pick?.choose(where(e)) }}>{DOES[e.edit.do]} {'points' in e.edit ? e.edit.points.where || `${e.edit.points.at?.length ?? 0} point${e.edit.points.at?.length === 1 ? '' : 's'}` : `${e.edit.from} and ${e.edit.to}`}</button>{link.may.edit && <button type="button" className="eye" title="Take it back" onClick={() => link.done('took back something done by hand', link.graph.drop(`${link.id}/events/${k}`))}><Icon of="out" size={13} /></button>}</div>)}
    <p className="hint">Drag a mark along time. Right click a point in the world, or take a tool: it is done at the tick shown, and again whenever this is run.</p>
    {link.may.edit && <Describe link={link} kind="hand" small="Say what should be done" />}
  </Tile>
}

// ---- Where it is seen from: views kept by name with the project ----
type Kept = { name: string, at: number[] }
function Views({ link, view }: { link: Link, view: View | null }) {
  const kept = link.graph.children(`${link.id}/views`).map(k => [k, link.graph.at(`${link.id}/views/${k}`).one?.value as unknown as Kept] as [string, Kept]).filter(([, v]) => v?.at), may = link.may.edit, D = link.there.D
  const go = (at: number[]) => { if (view && at.length === 6) view.flat = at }, from = (yaw: number, pitch: number) => { if (view) { const f = view.flat; go([yaw, pitch, f[2], f[3], f[4], f[5]]) } }
  if (!view) return null
  return <p className="sentence views">{D >= 3 && <><button type="button" className="link" onClick={() => from(0, Math.PI / 2 - .001)}>from above</button> · <button type="button" className="link" onClick={() => from(0, 0)}>the front</button> · <button type="button" className="link" onClick={() => from(Math.PI / 2, 0)}>the side</button>{(kept.length || may) && ' · '}</>}
    {kept.map(([k, v]) => <span className="chip kept-view" key={k}><button type="button" className="link" title={`Look from here${k === kept[0][0] ? '; the project opens seen from this one' : ''}`} onClick={() => go(v.at)}>{v.name}</button>{may && <button type="button" className="x" title={`Forget ${v.name}`} onClick={() => link.done(`forgot the view ${v.name}`, link.graph.drop(`${link.id}/views/${k}`))}>×</button>}</span>)}
    {may && <button type="button" className="link" title="Keep where it is seen from, under a name, with the project" onClick={() => { const name = `view ${kept.length + 1}`; link.done(`kept ${name}`, link.graph.set(`${link.id}/views/${key()}`, { name, at: view.flat.map(x => +x.toFixed(4)) } as unknown as Value)) }}>keep this view</button>}</p>
}

// ---- How it is seen, as layers ----
const SHOWS: [Look['points'], string, string, string?][] = [['lit', 'how much is lit', '#ffa02a'], ['polarity', 'polarity', 'linear-gradient(90deg,#6d76ff,#ffa02a)', 'polarity'], ['charge', 'charge', 'linear-gradient(90deg,#5fe39a,#ff6b6b)', 'charge'], ['folds', 'folds', '#d966ff'], ['density', 'points held', '#8fd3ff'], ['met', 'space gone', '#ff6b6b'], ['made', 'space made', '#5fe39a'], ['flow', 'which way it flows', '#ffe08a']]
export function SeenTiles({ link, view, sel, setSel, Strip }: { link: Link, view: View | null, sel: string, setSel: (k: string) => void, Strip?: React.ReactNode }) {
  const { graph, id } = link, l = lookOf(graph, id), set = (x: Partial<Look>, what = 'changed how it is seen') => put(link, 'look', { ...l, ...x }, what), there = link.there, may = link.may.edit
  const eye = (seen: boolean, flip: () => void, what: string) => <button type="button" className="eye" title={seen ? `Hide ${what}` : `Show ${what}`} disabled={!may} onClick={flip}><Icon of={seen ? 'eye' : 'hide'} size={15} /></button>
  const t = (k: string) => ({ on: sel === k, act: () => setSel(sel === k ? '' : k) })
  // A layer's colour (where it has one tone) and how much of it shows: the same two in every layer.
  const paint = (k: 'points' | 'rays' | 'beside' | 'bodies', tone?: string) => <span className="paint">{tone !== undefined && k !== 'bodies' && <><label className="swatch" title="Its colour, where it has one tone"><input type="color" value={l.tint?.[k] ?? tone} disabled={!may} onChange={e => set({ tint: { ...l.tint, [k]: e.target.value } }, `coloured the ${k}`)} /></label>{l.tint?.[k] && <button type="button" className="link" disabled={!may} onClick={() => { const { [k]: _, ...rest } = l.tint ?? {}; set({ tint: rest }, `gave the ${k} their own colour back`) }}>its own colour</button>} · </>}<Scrub value={l.opacity?.[k] ?? 1} min={0} max={1} step={.05} fmt={x => `${Math.round(x * 100)}%`} set={v => set({ opacity: { ...l.opacity, [k]: v } })} title="How much of it shows" /> seen</span>
  const shows = SHOWS.filter(x => !x[3] || there.carried.includes(x[3])), now = shows.find(x => x[0] === l.points)
  if (Strip) return <Tile icon="look" name="As a strip" sub="one lane, as the repository draws a rule on a line" {...t('strip')}>{Strip}</Tile>
  return <>
    {l.points !== 'nothing' && <Tile dial={may ? shows.slice(0, 7).map(([k, says]) => ({ name: `Coloured by ${says}`, icon: 'colour', on: l.points === k, act: () => set({ points: k }, `coloured the points by ${says}`) })) : undefined} icon="look" name="Points" sub={`coloured by ${now?.[1] ?? l.points}${l.exposure ? ', averaged' : ''}`} {...t('points')} side={eye(true, () => set({ points: 'nothing' }, 'hid the points'), 'the points')}>
      <div className="chipset">{shows.map(([k, says, c]) => <button type="button" key={k} className={`chip${l.points === k ? ' on' : ''}`} disabled={!may} onClick={() => set({ points: k }, `coloured the points by ${says}`)}><i style={{ background: c }} />{says}</button>)}</div>
      <p className="sentence">each <Scrub value={l.size} min={.3} max={3} step={.05} fmt={x => `×${x.toFixed(2)}`} set={size => set({ size })} /> as large · <Scrub value={l.strength} min={.1} max={4} step={.05} fmt={x => `×${x.toFixed(2)}`} set={strength => set({ strength })} /> as strong</p>
      <p className="sentence"><Check value={l.exposure} set={exposure => set({ exposure })}>averaged since it was put on</Check> · <Check value={l.dark} set={dark => set({ dark })}>dark ones too</Check></p>
      <p className="sentence">points {paint('points', ['lit', 'density', 'space', 'folds'].includes(l.points) ? (l.points === 'folds' ? '#d966ff' : '#ffa02a') : undefined)}</p>
      <p className="sentence">bodies {paint('bodies')}</p>
      <p className="sentence"><Check value={l.blend === 'add'} set={add => set({ blend: add ? 'add' : 'glow' }, add ? 'added the light up' : 'laid the light over')}>light on light adds up</Check></p>
    </Tile>}
    {l.rays !== 'no' && <Tile icon="rays" name="Rays" sub={l.rays === 'flow' ? 'where they go, on the whole' : 'every one'} {...t('rays')} side={eye(true, () => set({ rays: 'no' }, 'hid the rays'), 'the rays')}>
      <div className="chipset">{([['yes', 'every one'], ['flow', 'where they go, on the whole']] as const).map(([k, says]) => <button type="button" key={k} className={`chip${l.rays === k ? ' on' : ''}`} disabled={!may} onClick={() => set({ rays: k })}>{says}</button>)}</div>
      <p className="sentence">{paint('rays', there.carried.length ? undefined : '#ffdb9e')}</p>
    </Tile>}
    {l.links && <Tile icon="links" name="Edges between points" sub="shown" side={eye(l.links, () => set({ links: !l.links }), 'the edges')} />}
    {l.folded && <Tile icon="fold" name="Folded points" sub="tied to what holds them" side={eye(l.folded, () => set({ folded: !l.folded }), 'folded points')} />}
    {(l.where || sel === 'where') && <Tile icon="cut" name="Inside" sub={l.where ? `only where ${l.where}` : 'all of it'} faded={!l.where} {...t('where')} side={l.where ? eye(true, () => set({ where: '' }, 'showed all of it'), 'only this part') : undefined}>
      <Text label="Only where" value={l.where} check={reads} hint="everywhere" set={where => set({ where })} options={looking(there)} />
      <Gone fs={[l.where]} D={there.D} />
    </Tile>}
    {(l.beside || sel === 'beside') && <Tile icon="shape" name="A shape beside it" sub={l.beside ? `${l.beside}, in green: not made by the rules` : 'none, to compare with'} faded={!l.beside} {...t('beside')} side={l.beside ? eye(true, () => set({ beside: '' }, 'took the shape away'), 'the shape') : undefined}>
      <Text label="A formula over the places" value={l.beside} check={reads} hint={there.D >= 3 ? 'z^2 / r^2 * exp(0 - r / 4)' : 'exp(0 - r / 4)'} set={beside => set({ beside })} />
      {l.beside && <p className="sentence">{paint('beside', '#4df28c')}</p>}
    </Tile>}
    {(l.history ?? 0) > 0 && <Tile icon="time" name="Earlier ticks" sub={`the last ${l.history}, a row each, the oldest at the top`} {...t('history')} side={eye(true, () => set({ history: 0 }, 'took the earlier ticks away'), 'the earlier ticks')}>
      <p className="sentence">the last <Scrub value={l.history ?? 0} min={1} max={400} step={1} fmt={x => String(Math.round(x))} set={history => set({ history: Math.round(history) })} /> ticks, each drawn as a row under the one before</p>
    </Tile>}
    {may && <div className="more-layers" aria-label="Add a layer">{([
      [l.points === 'nothing', 'look', 'Points', () => set({ points: 'lit' }, 'showed the points')],
      [l.rays === 'no', 'rays', 'Rays', () => set({ rays: 'yes' }, 'showed the rays')],
      [!l.links, 'links', 'Edges', () => set({ links: true }, 'showed the edges')],
      [!l.folded, 'fold', 'Folded points', () => set({ folded: true }, 'showed folded points')],
      [!l.where && sel !== 'where', 'cut', 'Only a part', () => setSel('where')],
      [!l.beside && sel !== 'beside', 'shape', 'A shape beside it', () => setSel('beside')],
      [!(l.history ?? 0), 'time', 'Earlier ticks', () => set({ history: 40 }, 'drew the earlier ticks beside it')],
    ] as [boolean, string, string, () => void][]).filter(x => x[0]).map(([, icon, name, act]) => <button type="button" key={name} title={`Add: ${name}`} onClick={act}><Icon of={icon as never} size={14} /><span>{name}</span></button>)}</div>}
    <Views link={link} view={view} />
    <p className="sentence tidy"><button type="button" className="link" onClick={() => view?.fit()}>all in view</button>{JSON.stringify(l) !== JSON.stringify({ ...LOOK, ...(l.strip ? { strip: l.strip } : {}) }) && <> · <button type="button" className="link" disabled={!may} onClick={() => set(LOOK, 'saw it as it was')}>as it was</button></>} · <Describe link={link} kind="look" small="Say what to see" /></p>
  </>
}
/** How it is run: the rules themselves, ray by ray, or the field they come to; or both beside each other. */
export function RunAs({ link }: { link: Link }) {
  const level = levelOf(link.graph, link.id)
  return <><div className="chipset">{([['rays', 'rays', 'Every ray there or not, by the rules themselves'], ['field', 'field', 'How likely each ray is: the continuous form, derived from the same rules'], ['both', 'both, beside each other', '']] as [Level, string, string][]).map(([k, says, about]) => <button type="button" key={k} title={about} className={`chip${level === k ? ' on' : ''}`} disabled={!link.may.edit} onClick={() => put(link, 'level', k, k === 'both' ? 'put rays and field beside each other' : `ran it as ${k}`)}>{says}</button>)}</div>{link.may.edit && <Describe link={link} kind="run" small="Say how it should run" />}</>
}

// ---- Space ----
const ENDS: Record<End, [string, string]> = { open: ['○', 'nothing: it ends'], closed: ['↻', 'round again: the other end'], twisted: ['⟲', 'round again, turned over'], vacuum: ['∿', 'the empty vacuum, going on past the box'] }
export function SpaceTile({ link, on, act, changed }: { link: Link, on: boolean, act: () => void, changed?: boolean }) {
  const s = link.graph.at(`${link.id}/space`).one?.value as SpaceSetup | undefined; if (!s) return <Tile icon="space" name="Space" sub="…" />
  const g = Object.hasOwn(GEOMETRIES, s.geometry) ? GEOMETRIES[s.geometry] : undefined, D = g?.D ?? s.dimension ?? 3, may = link.may.edit, set = (x: Partial<SpaceSetup>, what = 'changed space') => link.done(what, ...respace(link.graph, link.id, { ...s, ...x } as SpaceSetup)), written = s.geometry === 'graph'
  const to = (D2: number) => D2 === D ? {} : { size: D2 === 1 ? [81, 1, 1] : D2 === 2 ? [61, 61, 1] : [24, 24, 24] as [number, number, number], ends: s.ends.map((e, i) => i < D2 ? e : 'open') as SpaceSetup['ends'], ...(s.drawn ? { drawn: undefined } : {}) }
  const star = g ? <Star ways={g.ways} /> : s.geometry === 'ways' ? <Star ways={Array.from({ length: s.ways ?? 24 }, (_, i) => [Math.cos(i * 2 * Math.PI / (s.ways ?? 24)), Math.sin(i * 2 * Math.PI / (s.ways ?? 24)), 0])} /> : <Icon of="space" size={20} />
  const axes = [0, 1, 2].slice(0, D), drawn = drawnFor(D).find(([, f]) => JSON.stringify(f.map(x => x.replace(/\bA\b/g, String(s.size[0])).replace(/\bB\b/g, String(s.size[1])))) === JSON.stringify(s.drawn ?? ['', '', '']))?.[0]
  const sub = written ? 'points and edges, written out' : `${axes.map(i => s.size[i]).join(' × ')} · ${D}D · ${g ? g.ways.length : s.ways ?? 24} ways a point${s.ends.slice(0, D).some(e => e !== 'open') ? ' · ends joined' : ''}${s.keep ? ` · only ${s.keep}` : ''}${drawn && drawn !== 'flat' ? ` · as ${drawn}` : ''}`
  const next = (e: End): End => e === 'open' ? 'closed' : e === 'closed' && D > 1 ? 'twisted' : e === 'vacuum' ? 'open' : 'vacuum'
  const grow = (k: number) => set({ size: s.size.map((n, i) => i < D ? Math.max(3, Math.min(400, Math.round(n * k))) : n) as [number, number, number], ...(s.drawn ? { drawn: undefined } : {}) }, k > 1 ? 'made space larger' : 'made space smaller')
  const dial: DialItem[] | undefined = may && !written ? [{ name: 'Larger', icon: 'add', act: () => grow(1.25) }, { name: 'Smaller', icon: 'down', act: () => grow(.8) }, { name: s.ends.slice(0, D).some(e => e !== 'open') ? 'Ends open' : 'Ends joined', icon: 'join', act: () => set({ ends: s.ends.map((e, i) => i < D ? (s.ends.slice(0, D).some(x => x !== 'open') ? 'open' : 'closed') : e) as SpaceSetup['ends'] }, 'changed the ends of space') }, ...(s.geometry === 'ways' ? [1, 2, 3].filter(d => d !== D).map(d => ({ name: `In ${d}D`, icon: 'space', act: () => set({ dimension: d as 1 | 2 | 3, ...to(d) } as Partial<SpaceSetup>, `made space ${d}D`) })) : [])] : undefined
  return <Tile pic={star} name="Space" sub={sub} on={on} act={act} dial={dial} changed={changed}>
    <div className="lattices compact">{Object.values(GEOMETRIES).map(x => <button type="button" key={x.name} title={`${x.name}: ${x.about}`} className={s.geometry === x.name ? 'on' : ''} disabled={!may} onClick={() => set({ geometry: x.name, ...to(x.D) } as Partial<SpaceSetup>, `made space of ${x.name}`)}><Star ways={x.ways} /><small>{x.ways.length}</small></button>)}
      <button type="button" className={s.geometry === 'ways' ? 'on' : ''} title="As many ways as you like, evenly spread" disabled={!may} onClick={() => set({ geometry: 'ways', dimension: D as 1 | 2 | 3, ways: s.ways ?? 24, fine: s.fine ?? 1 })}><Star ways={Array.from({ length: 24 }, (_, i) => [Math.cos(i * Math.PI / 12), Math.sin(i * Math.PI / 12), 0])} /><small>any</small></button>
      <button type="button" className={written ? 'on' : ''} title="Points and edges, written out" disabled={!may} onClick={() => set({ geometry: 'graph', graph: s.graph ?? 'a b c d a, a c' })}><svg viewBox="-14 -14 28 28" width={34} height={34}><path d="M-8 7L-5-8 8-5 6 8-8 7 8-5" fill="none" stroke="currentColor" /></svg><small>graph</small></button></div>
    {s.geometry === 'ways' && <p className="sentence"><Scrub value={s.ways ?? 24} min={2} max={128} set={ways => set({ ways })} /> ways, <Scrub value={s.fine ?? 1} min={1} max={6} set={fine => set({ fine })} /> places a step, in {[1, 2, 3].map(d => <button type="button" key={d} className={`chip${D === d ? ' on' : ''}`} disabled={!may} onClick={() => set({ dimension: d as 1 | 2 | 3, ...to(d) } as Partial<SpaceSetup>)}>{d}D</button>)}</p>}
    {written ? <Text label="Edges" lines={6} value={s.graph ?? ''} hint="a b, b c, c a" set={graph => set({ graph })} /> : <>
      <p className="sentence">{axes.map(i => <span key={i}>{'xyz'[i]} <Scrub value={s.size[i]} min={1} max={4000} set={n => set({ size: s.size.map((x, j) => j === i ? Math.round(n) : x) as SpaceSetup['size'] }, `made space ${Math.round(n)} along ${'xyz'[i]}`)} /> <button type="button" className="chip end" title={`At its ends: ${(ENDS[s.ends[i]] ?? ENDS.closed)[1]}. Click: ${ENDS[next(s.ends[i])][1]}`} disabled={!may} onClick={() => set({ ends: s.ends.map((x, j) => j === i ? next(x) : x) as SpaceSetup['ends'] }, `joined the ends of ${'xyz'[i]}: ${ENDS[next(s.ends[i])][1]}`)}>{(ENDS[s.ends[i]] ?? ENDS.closed)[0]}</button>{i < D - 1 ? ' · ' : ''}</span>)}</p>
      <Text label="Only where" value={s.keep ?? ''} check={reads} hint="all of it" set={keep => set({ keep }, 'cut space')} options={shaping(link.there, Math.floor(Math.min(...s.size.slice(0, D)) / 2) - 1)} />
      <Text label="There from the start; the rest is room to grow" value={s.there ?? ''} check={reads} hint="all of it" set={there => set({ there })} options={[['', 'all of it'], ['r < 1', 'one point'], ['r < 4', 'a few']]} />
      <div className="chipset" aria-label="drawn as">{drawnFor(D).map(([n, f, ends]) => { const d = f.map(x => x.replace(/\bA\b/g, String(s.size[0])).replace(/\bB\b/g, String(s.size[1]))) as [string, string, string]; return <button type="button" key={n} className={`chip${drawn === n ? ' on' : ''}`} disabled={!may} title="What is next to what stays the same: only how it is drawn" onClick={() => set({ drawn: d, ...(ends ? { ends } : {}) }, `drew space as ${n}`)}>{n}</button> })}</div>
    </>}
    {link.space && <p className="hint">{link.space.P.toLocaleString('en')} points, {(link.space.P * link.space.W).toLocaleString('en')} ways. Formulas use x{D > 1 ? ', y' : ''}{D > 2 ? ', z' : ''}, r and t.</p>}
    <Describe link={link} kind="space" small="Say what space should be" />
  </Tile>
}

// ---- A body of one of the repository's pictures (session/Picture.ts, placed): where it stands, how heavy, held or let go ----
export function PictureBodyTile({ link, k, s, on, act }: { link: Link, k: string, s: SourceSetup & { picture?: { mx: number, launch?: string } }, on: boolean, act: () => void }) {
  const may = link.may.edit, set = (x: Partial<SourceSetup>, what = `changed ${s.name ?? 'a body'}`) => put(link, `sources/${k}`, { ...s, ...x }, what)
  const xy = (s.points.at?.[0] ?? '0,0,0').split(',').map(Number), to = (i: number, v: number) => set({ points: { at: [xy.map((q, j) => j === i ? Math.round(v) : q).join(',')] } }, `moved ${s.name ?? 'a body'}`)
  const pic = <svg viewBox="-15 -15 30 30"><circle r={3 + Math.min(9, Math.sqrt(s.mass ?? 1) * 1.6)} fill="#ffa02a" opacity={.85} />{s.moves && (s.momentum?.[0] || s.momentum?.[1]) ? <line x1={0} y1={0} x2={Math.max(-13, Math.min(13, (s.momentum?.[0] ?? 0) / 200))} y2={-Math.max(-13, Math.min(13, (s.momentum?.[1] ?? 0) / 200))} stroke="#fff" strokeWidth={1.4} /> : null}</svg>
  return <Tile pic={pic} name={on && may ? <input className="name-input" value={s.name ?? ''} onClick={e => e.stopPropagation()} onChange={e => set({ name: e.target.value })} /> : s.name || 'A body'} sub={`at ${xy[0]}, ${xy[1]} · mass ${s.mass ?? 1}${s.moves ? ', moves' : ', held'}${s.picture?.launch && s.picture.launch !== 'given' ? `, launched ${s.picture.launch}` : ''}`} on={on} act={act}
    side={may && <button type="button" className="eye" title="Take it away" onClick={() => link.done(`took away ${s.name ?? 'a body'}`, link.graph.drop(`${link.id}/sources/${k}`))}><Icon of="out" size={14} /></button>}>
    <p className="sentence">at x <Scrub value={xy[0]} set={v => to(0, v)} /> y <Scrub value={xy[1]} set={v => to(1, v)} /> · mass <Scrub value={s.mass ?? 1} min={1} max={20000} set={mass => set({ mass: Math.round(mass) })} /></p>
    <p className="sentence"><Check value={!!s.moves} set={moves => set({ moves })}>moves</Check>{s.moves && <> · pushed x <Scrub value={s.momentum?.[0] ?? 0} min={-20000} max={20000} set={p => set({ momentum: [p, s.momentum?.[1] ?? 0, 0] })} /> y <Scrub value={s.momentum?.[1] ?? 0} min={-20000} max={20000} set={p => set({ momentum: [s.momentum?.[0] ?? 0, p, 0] })} /></>}</p>
    <p className="hint">Mass is out of 20 for the heaviest the picture laid. Changed, it is run again.</p>
  </Tile>
}

import { blank } from '../session/Blank.ts'
import { Component, type ReactNode, StrictMode, useEffect, useMemo, useRef, useState, type PointerEvent as Moved } from 'react'
import { createRoot } from 'react-dom/client'
import type { Value } from '../ray/Graph.ts'
import type { Edit, Selection } from '../physics/Space.ts'
import { selected } from '../physics/Space.ts'
import { moved as shifted } from '../session/Offers.ts'
import { formula } from '../physics/Formula.ts'
import { clockOf, eventsOf, key, levelOf, lookOf, rulesOf, sourcesOf, theoryOf, usePreset, type Clock } from '../session/Session.ts'
import { PRESETS } from '../session/Presets.ts'
import type { Recording } from '../session/Recording.ts'
import { Link, useLink } from './Link.ts'
import { COLOURS, View } from './View.ts'
import { anew } from './StripStage.ts'
import { Button, Icon, Text, save } from './parts.tsx'
import { Rules } from './Rules.tsx'
import { From, History, Take, type Pick } from './Panels.tsx'
import { Conversation, Share } from './Together.tsx'
import { Describe, Offered } from './Describe.tsx'
import { Played } from './Played.tsx'
import { Visual } from './Visual.tsx'
import { WorldFlow } from './WorldFlow.tsx'
import { Dial, Scrub, type DialItem } from './Flow.tsx'
import { Card } from './Card.tsx'
import { Project } from './Project.tsx'
import type { Project as ProjectRow } from './Panels.tsx'
import { RuleFlow, RuleStage } from './RuleStage.tsx'
import { TheoremFlow, TheoremStage, useTheorems } from './Theorems.tsx'
import { MomentumArrow, SpaceEnds } from './Handles.tsx'
import { placed, type Shown as Pictured } from '../session/Picture.ts'

const kept = { get: (k: string) => { try { return localStorage.getItem(k) } catch { return null } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* then not */ } } }
const TOOLS = [['eye', 'Look', 'Drag to turn, right drag or shift to shift, scroll to come closer. Click a point to know it'], ['choose', 'Choose', 'Click points, or give a formula. Click again to let go'], ['body', 'Body', 'Click where a body stands, or make one of what is chosen'], ['light', 'Light', 'Click a point: a ray out of it every way'], ['join', 'Join', 'Click two points: an edge between them'], ['part', 'Part', 'Click two neighbours: the edge between them is gone'], ['fold', 'Fold', 'Choose points, then click the one that holds them. Or click two'], ['out', 'Take out', 'Click a point: space ends there. Or all that is chosen'], ['add', 'Put in', 'Click a point that is not there yet, or take one that was taken out back'],['paint', 'Paint the start', 'Drag over points: they are lit from the very start (alt: −)']] as const
/** Of a picture, the panels and tools that have something to do with it: what renders it is under What made it. */
/** What is not how it is made, but done with it: in the top bar, and opened in the right column in place of the flow. */
const TOP = [['project', 'The project'], ['save', 'Take it with you'], ['history', 'What was done'], ['share', 'Together']] as const

function World({ link, name, rename }: { link: Link, name: string, rename: (x: string) => void }) {
  useLink(link); const [dataOpen, setDataOpen] = useState<string | null>(null), [begun, setBegun] = useState(''), [ruleOpen, setRuleOpen_] = useState<string | null>(null), [theoremOpen, setTheoremOpen_] = useState<string | null>(null), setRuleOpen = (k: string | null) => { setRuleOpen_(k); setTheoremOpen_(null) }, setTheoremOpen = (id: string | null) => { setTheoremOpen_(id); setRuleOpen_(null) }, staged = !!(ruleOpen || theoremOpen); const ruleNamed = (k: string) => { try { const e = rulesOf(graph, id), i = e.findIndex(x => x[0] === k), r = theoryOf(graph, id, true).rules[i]; return r ? `${r.id} ${r.name}` : k } catch { return k } }; const { graph, id } = link, canvas = useRef<HTMLCanvasElement>(null), [view, setView] = useState<View | null>(null), [broken, setBroken] = useState(''), [tool, setTool] = useState<string>('eye'), [panel, setPanel] = useState<string>(''), [left, setLeft] = useState(() => innerWidth > 760), [talk, setTalk] = useState(false), [from, setFrom] = useState(false), [palette, setPalette] = useState(false), [body, setBody] = useState(''), [chosen, setChosen] = useState<Selection | null>(null), [second, setSecond] = useState(-1), [known, setKnown] = useState(-1), [follow, setFollow] = useState(''), [records, setRecords] = useState<Recording[] | null>(null), [languages, setLanguages] = useState<string[]>([]), [, tick] = useState(0), [filming, setFilming] = useState<MediaRecorder | null>(null), [bare, setBare] = useState(false)
  const look = lookOf(graph, id), clock = clockOf(graph, id), level = levelOf(graph, id), events = eventsOf(graph, id), recording = String(graph.at(`${id}/recording`).one?.value ?? ''), title = String(graph.at(`${id}/name`).one?.value ?? ''), note = String(graph.at(`${id}/note`).one?.value ?? ''), pictured = graph.at(`${id}/visual`).one?.value as Pictured | undefined, record = pictured?.id ? undefined : records?.find(r => r.id === recording), theory = useMemo(() => { try { return theoryOf(graph, id) } catch { return null } }, [graph.version(`${id}/theory`)])
  const wide = innerWidth > 760; useEffect(() => { view?.leave(bare || !wide ? { left: 0, right: 0, top: 0, bottom: 0 } : { left: record ? 364 : left ? 342 : 0, right: talk ? 396 : panel === 'project' && !record ? Math.min(844, innerWidth - 70) : record ? 0 : 380, top: 50, bottom: record ? 0 : 140 }) }, [view, bare, wide, left, talk, panel, !!record])
  link.chosen = chosen; const picked = graph.at(`${id}/chosen`).one?.value as { points: Selection, when: number } | undefined, last = useRef<number | null>(null)
  useEffect(() => { if (!link.joined) return; const was = last.current; last.current = picked?.when ?? 0; if (was !== null && picked && picked.when > was) { setChosen(picked.points); setTool('choose') } }, [picked?.when, link.joined])
  const anewSeen = useRef(link.anew); useEffect(() => { if (view && anewSeen.current !== link.anew) { anewSeen.current = link.anew; anew(() => view.again()) } }, [view, link.anew])
  const latest = useRef({ look, clock, follow, theory }); latest.current = { look, clock, follow, theory }

  useEffect(() => {
    let v: View; try { v = new View(canvas.current!) } catch (e) { setBroken((e as Error).message); return }
    setView(v); let on = true, shown = link.shown, drawn = '', sent = '', when = 0
    if (location.hostname === 'localhost') (globalThis as { physics?: unknown }).physics = { link, view: v }
    const frame = (now: number) => {
      if (!on) return; const { look, clock, theory, follow } = latest.current, is = `${JSON.stringify(look)}${link.graph.version(`${link.id}/theory`)}`
      if (theory && link.space && (link.shown !== shown || drawn !== is || v.space !== link.space)) { shown = link.shown; drawn = is; v.dress(link.space, theory, shown, look); tick(n => n + 1) }
      v.of(link.setup, clock.until)
      const slow = clock.playing && clock.speed <= 12, m = shown?.moments[0]; v.phase = slow && !m?.pass ? Math.min(1, (now - link.shownAt) * clock.speed / 1000) : 1; if (slow) v.dirty = true
      const theirs = follow ? link.views.get(follow) : undefined; if (theirs?.length === 6 && v.flat.join() !== theirs.join()) v.flat = theirs
      if (!follow && now - when > 120 && link.peers.length > 1) { when = now; const f = v.flat.map(x => +x.toFixed(3)); if (f.join() !== sent) { sent = f.join(); link.send({ view: f }) } }
      v.render(); requestAnimationFrame(frame)
    }; requestAnimationFrame(frame)
    link.picture = async () => { if (link.pictured) return link.pictured(); v.dirty = true; v.render(); const c = document.createElement('canvas'), k = Math.min(1, 1100 / v.canvas.width); c.width = v.canvas.width * k; c.height = v.canvas.height * k; c.getContext('2d')!.drawImage(v.canvas, 0, 0, c.width, c.height); return c.toDataURL('image/png') }
    return () => { on = false }
  }, [])
  useEffect(() => { if (link.joined) { void link.ask<Recording[]>('recordings').then(setRecords).catch(() => { }); if (link.here) void link.ask<string[]>('languages').then(setLanguages).catch(() => { }) } }, [link.joined])
  useEffect(() => { if (view && link.space) { try { view.chosen = chosen ? selected(link.space, chosen) : null } catch { view.chosen = null } view.second = second; view.dirty = true } }, [chosen, second, view, link.space])
  const setClock = (x: Partial<Clock>) => { const { to: _, ...now } = clock; void _; link.done('', graph.set(`${id}/clock`, { ...clock, ...now, ...x } as unknown as Value)) }, goto = (t: number) => setClock({ to: { tick: Math.max(0, Math.round(t)), n: key() }, playing: false })
  const pick: Pick | null = view && { link, view, chosen, choose: setChosen }, at = link.shown?.tick ?? 0
  /** Done in space at the tick that is shown: from the start if nothing ran yet. */
  const hand = (edit: Edit, what: string) => link.done(what, graph.set(`${id}/events/${key()}`, { tick: edit.do === 'join' || edit.do === 'part' || edit.do === 'remove' ? 0 : at, edit } as unknown as Value))
  const click = (n: number, more: boolean) => {
    const s = link.space; if (!s || n < 0) { if (tool === 'eye') setKnown(-1); return } const k = s.key(n), one: Selection = { at: [k] }
    if (tool === 'eye') return setKnown(n)
    if (tool === 'choose') { const has = view?.chosen?.[n], keys = view?.chosen ? [...view.chosen].flatMap((on, i) => on && i !== n ? [s.key(i)] : []) : []; const next = has ? keys : more || chosen ? [...keys, k] : [k]; return setChosen(next.length ? { at: next.slice(0, 20000) } : null) }
    if (tool === 'body') { const b = key(), order = sourcesOf(graph, id).length; link.done('put in a body', graph.set(`${id}/sources/${b}`, { name: `Body ${order + 1}`, points: chosen ?? one, bright: '.5', order } as unknown as Value)); setBody(b); setPanel('body'); setChosen(null); return }
    if (tool === 'light') return hand({ do: 'light', points: one, polarity: more ? -1 : 1 }, 'lit a point')
    if (tool === 'out') return hand({ do: 'remove', points: one }, 'took a point out')
    if (tool === 'add') { const gone = events.find(([, e]) => e.edit.do === 'remove' && e.edit.points.at?.includes(k)); return gone ? link.done('put a point back', graph.drop(`${id}/events/${gone[0]}`)) : hand({ do: 'add', points: one }, 'put a point in') }
    if (tool === 'fold' && chosen) { hand({ do: 'fold', points: chosen, into: k }, 'folded points into one'); return setChosen(null) }
    if (second < 0) return setSecond(n); if (second === n) return setSecond(-1); const a = s.key(second); setSecond(-1)
    if (tool === 'fold') hand({ do: 'fold', points: { at: [a] }, into: k }, 'folded a point into another'); if (tool === 'join') hand({ do: 'join', from: a, to: k }, 'joined two points'); if (tool === 'part') hand({ do: 'part', from: a, to: k }, 'parted two points')
  }
  /*
   * THE DIAL. What can be done to a point of the world, around it, where it was right clicked: what the tools did, without picking
   * a tool first. Those that take two points (join, part, fold) take the second with the next click.
   */
  const [dial, setDial] = useState<{ x: number, y: number, n: number } | null>(null)
  /** Shapes centred on the point that was clicked, written with the axes this space has: what is kept of space, what is lit at the start, a body, and a slice through it. */
  const round = (n: number): [string, string, [string, string], string, string][] => {
    const s = link.space; if (!s) return []; const D = s.D, near = (v: number) => +v.toFixed(2), at = [0, 1, 2].slice(0, D).map(i => near(s.at[n * 3 + i])), ax = ['x', 'y', 'z']
    const less = (a: string, v: number) => v ? `${a} ${v < 0 ? '+' : '-'} ${Math.abs(v)}` : a, ball = (R: number) => `${at.map((v, i) => v ? `(${less(ax[i], v)})^2` : `${ax[i]}^2`).join(' + ')} < ${near(R * R)}`, size = (s.setup.size ?? [1, 1, 1]).slice(0, D), small = Math.max(2, Math.floor(Math.min(...size) / 4)) * s.step
    const named = D === 1 ? ['a stretch', 'stretch'] : D === 2 ? ['a disc', 'disc'] : ['a ball', 'ball']
    return [
      ['out', `Keep only ${named[0]} round here`, ['space', 'keep'], ball(small * 2), 'kept only round a point'],
      ['light', `Lit at the start: ${named[0]} round here`, ['start', 'lit'], ball(3 * s.step), 'lit round a point at the start'],
      ...(D >= 3 ? [['look', 'Look inside, through here', ['look', 'where'], `abs(${less('z', at[2])}) < ${near(1.1 * s.step)}`, 'looked inside through a point'] as [string, string, [string, string], string, string]] : []),
    ]
  }
  const dialFor = (n: number): DialItem[] => {
    const s = link.space; if (!s || n < 0) return [{ icon: 'choose', name: 'Choose by a formula', act: () => setTool('choose') }, { icon: 'eye', name: 'All in view', act: () => view?.fit() }, { icon: 'ask', name: 'Ask about it', act: () => { setBegun('About this world: '); setTalk(true) } }]
    const k = s.key(n), one: Selection = { at: [k] }, gone = events.find(([, e]) => e.edit.do === 'remove' && e.edit.points.at?.includes(k)), signed = theory?.fields.some(f => f.name === 'polarity')
    const two = (t: string) => () => { setTool(t); setSecond(n) }
    return [
      { icon: 'light', name: signed ? 'Light it, +' : 'Light it', act: () => hand({ do: 'light', points: one, polarity: 1 }, 'lit a point') },
      ...(signed ? [{ icon: 'light', name: 'Light it, −', act: () => hand({ do: 'light', points: one, polarity: -1 }, 'lit a point') }] : []),
      { icon: 'body', name: chosen ? 'A body of what is chosen' : 'A body here', act: () => { const b = key(), order = sourcesOf(graph, id).length; link.done('put in a body', graph.set(`${id}/sources/${b}`, { name: `Body ${order + 1}`, points: chosen ?? one, bright: '.5', order } as unknown as Value)); setBody(b); setChosen(null) } },
      { icon: 'choose', name: 'Choose it', act: () => { setTool('choose'); click(n, true) } },
      { icon: 'join', name: 'Join it to…', act: two('join') }, { icon: 'part', name: 'Part it from…', act: two('part') },
      { icon: 'fold', name: chosen ? 'Fold what is chosen into it' : 'Fold it into…', act: chosen ? () => { hand({ do: 'fold', points: chosen, into: k }, 'folded points into one'); setChosen(null) } : two('fold') },
      gone ? { icon: 'add', name: 'Put it back', act: () => link.done('put a point back', graph.drop(`${id}/events/${gone[0]}`)) } : { icon: 'out', name: 'Take it out', act: () => hand({ do: 'remove', points: one }, 'took a point out') },
      ...round(n).map(([icon, name, at, f, what]) => ({ icon, name, act: () => { const v = graph.at(`${id}/${at[0]}`).one?.value as Record<string, unknown> | undefined; link.done(what, graph.set(`${id}/${at[0]}`, { ...(v ?? {}), [at[1]]: f } as unknown as Value)) } })),
      { icon: 'paint', name: 'Paint the start by hand', act: () => setTool('paint') },
      { icon: 'eye', name: 'What is it', act: () => setKnown(n) },
      { icon: 'ask', name: chosen ? 'Ask about what is chosen' : 'Ask about it', act: () => { /* what is chosen goes along with what is said; else this point is chosen, so it goes along */ if (!chosen) setChosen(one); setBegun(chosen ? 'About what is chosen: ' : `About the point ${k}: `); setTalk(true) } },
    ]
  }
  const drag = useRef<{ x: number, y: number, far: number, by: Map<number, [number, number]>, gap: number, /** The open body, carried from one point to another. */ carry?: { k: string, from: number, to: number }, /** Points painted lit from the start. */ paint?: Set<number>, minus?: boolean } | null>(null), [carrying, setCarrying] = useState(''), [painting, setPainting] = useState(0), [keySheet, setKeySheet] = useState(false), [tileOpen, setTileOpen] = useState(''), theorems = useTheorems(link), [openedAt] = useState(() => Date.now() - 5000)
  /** The open body, if the point is one of its own: pressed there, a drag moves it. */
  const bodyAt = (n: number) => { const s = link.space; if (!body || !s || n < 0 || !link.may.edit) return null; const b = graph.at(`${id}/sources/${body}`).one?.value as { points?: Selection } | undefined; if (!b?.points) return null; try { return selected(s, b.points)[n] ? body : null } catch { return null } }
  const carryTo = (k: string, from: number, to: number) => {
    const s = link.space; if (!s || from === to) return; const v = graph.at(`${id}/sources/${k}`).one?.value as { name?: string, points: Selection }, d = [0, 1, 2].map(i => s.at[to * 3 + i] - s.at[from * 3 + i])
    // Points named one by one go to the points the same way along; a formula is written for where it is now.
    const near = (p: number[]) => { let best = -1, far = Infinity; for (let m = 0; m < s.P; m++) { const q = Math.hypot(s.at[m * 3] - p[0], s.at[m * 3 + 1] - p[1], s.at[m * 3 + 2] - p[2]); if (q < far) { far = q; best = m } } return best }
    const at = v.points.at?.map(key => { const m = s.index(key); return m < 0 ? key : s.key(near([0, 1, 2].map(i => s.at[m * 3 + i] + d[i]))) })
    link.done(`moved ${v.name ?? 'a body'}`, graph.set(`${id}/sources/${k}`, { ...v, points: { ...v.points, ...(at ? { at } : {}), ...(v.points.where ? { where: shifted(v.points.where, d, s.D) } : {}) } } as unknown as Value))
  }
  const down = (e: Moved<HTMLCanvasElement>) => { e.currentTarget.setPointerCapture(e.pointerId); const by = drag.current?.by ?? new Map(); by.set(e.pointerId, [e.clientX, e.clientY]); const box = e.currentTarget.getBoundingClientRect(), n = view && e.button === 0 && by.size === 1 ? view.pick(e.clientX - box.left, e.clientY - box.top) : -1, k = bodyAt(n); drag.current = { x: e.clientX, y: e.clientY, far: by.size > 1 ? 99 : 0, by, gap: 0, ...(k ? { carry: { k, from: n, to: n } } : {}), ...(tool === 'paint' && n >= 0 ? { paint: new Set([n]), minus: e.altKey } : {}) }; if (tool === 'paint' && view && n >= 0) { view.chosen = new Uint8Array(link.space!.P); view.chosen[n] = 1; view.dirty = true; setCarrying('') } if (follow) setFollow('') }
  const moved = (e: Moved<HTMLCanvasElement>) => {
    if (!view) return; const d = drag.current; if (!d) { const box = e.currentTarget.getBoundingClientRect(), n = view.pick(e.clientX - box.left, e.clientY - box.top); if (n !== view.hover) { view.hover = n; view.dirty = true } return }
    const was = d.by.get(e.pointerId); if (!was) return; const dx = e.clientX - was[0], dy = e.clientY - was[1]; d.by.set(e.pointerId, [e.clientX, e.clientY]); d.far += Math.abs(dx) + Math.abs(dy)
    if (d.paint) { const box = e.currentTarget.getBoundingClientRect(), m = view.pick(e.clientX - box.left, e.clientY - box.top); if (m >= 0 && !d.paint.has(m)) { d.paint.add(m); if (view.chosen) view.chosen[m] = 1; view.dirty = true; setPainting(d.paint.size) } return }
    if (d.carry) { const box = e.currentTarget.getBoundingClientRect(), m = view.pick(e.clientX - box.left, e.clientY - box.top); if (m >= 0 && m !== d.carry.to) { d.carry.to = m; view.hover = m; view.dirty = true; const s = link.space!; setCarrying(`to ${s.key(m)}: let go to put it there`) } return }
    if (d.by.size > 1) { const [a, b] = [...d.by.values()], gap = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d.gap) view.zoom(d.gap / gap); d.gap = gap; view.shift(dx / 2, dy / 2) } else if (e.buttons & 6 || e.shiftKey) view.shift(dx, dy); else view.turn(dx, dy)
  }
  const up = (e: Moved<HTMLCanvasElement>) => { const d = drag.current; if (!d) return; d.by.delete(e.pointerId); if (!d.by.size) drag.current = null; if (d.carry) { setCarrying(''); if (d.carry.to !== d.carry.from) { carryTo(d.carry.k, d.carry.from, d.carry.to); return } } if (d.paint) { const s = link.space!, keys = [...d.paint].map(m => s.key(m)), signed = theory?.fields.some(f => f.name === 'polarity'); setPainting(0); if (view) { view.chosen = null; view.dirty = true } link.done(`painted ${keys.length} point${keys.length === 1 ? '' : 's'} lit from the start`, graph.set(`${id}/events/${key()}`, { tick: 0, edit: { do: 'light', points: { at: keys }, ...(signed ? { polarity: d.minus ? -1 : 1 } : {}) } } as unknown as Value)); return } if (d.far < 5 && e.button === 0 && view) { const b = e.currentTarget.getBoundingClientRect(); click(view.pick(e.clientX - b.left, e.clientY - b.top), e.shiftKey) } if (d.far < 5 && e.button === 2 && view) { const b = e.currentTarget.getBoundingClientRect(); setDial({ x: e.clientX, y: e.clientY, n: view.pick(e.clientX - b.left, e.clientY - b.top) }) } }
  const wheel = useRef((_: WheelEvent) => { }); wheel.current = e => { e.preventDefault(); view?.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .003)) }; useEffect(() => { const c = canvas.current!, f = (e: WheelEvent) => wheel.current(e); c.addEventListener('wheel', f, { passive: false }); return () => c.removeEventListener('wheel', f) }, [])
  const film = { on: !!filming, start: () => { const type = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t)); if (!type || !view) return link.tell('This browser can\'t film'); const parts: Blob[] = [], r = new MediaRecorder(view.canvas.captureStream(60), { mimeType: type, videoBitsPerSecond: 16e6 }); r.ondataavailable = e => { parts.push(e.data) }; r.onstop = () => { save(`${title || 'physics'}.${type.includes('mp4') ? 'mp4' : 'webm'}`, new Blob(parts, { type })); setFilming(null) }; r.start(500); setFilming(r) }, stop: () => filming?.stop() }

  const keys = useRef((_: KeyboardEvent) => { }); keys.current = e => {
    const on = e.target as HTMLElement; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return setPalette(!palette) }
    if (e.key === 'Escape') { if (palette) setPalette(false); else if (from) setFrom(false); else if (bare) setBare(false); else { setChosen(null); setSecond(-1); setKnown(-1); setTool('eye') } return } if (/INPUT|TEXTAREA|SELECT/.test(on.tagName) && (on as HTMLInputElement).type !== 'range' && (on as HTMLInputElement).type !== 'checkbox') return
    if (e.ctrlKey || e.metaKey) { if (e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) link.redo(); else link.undo() } return } if (e.altKey || palette || from) return
    const n = Number(e.key); if (n >= 1 && n <= TOOLS.length) return setTool(TOOLS[n - 1][0])
    if (e.key === ' ') { if (on.tagName === 'BUTTON') on.blur(); e.preventDefault(); setClock({ playing: !clock.playing }) } else if (e.key === '.') goto(at + 1); else if (e.key === ',') goto(at - 1); else if (e.key === '/') setClock({ rule: key(), playing: false }); else if (e.key === '0') goto(0); else if (e.key === 'f') view?.fit(); else if (e.key === 'h') setBare(!bare); else if (e.key === '?') setKeySheet(true)
  }; useEffect(() => { const f = (e: KeyboardEvent) => keys.current(e); addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  // A picture of it for its tile under Projects, from whoever runs it: now and then, where something was changed.
  // A project with views kept opens seen from the first of them.
  useEffect(() => { if (!view || !link.joined || view.own) return; const k = graph.children(`${id}/views`)[0], v = k ? graph.at(`${id}/views/${k}`).one?.value as { at?: number[] } | undefined : undefined; if (v?.at?.length === 6) { if (view.space) view.flat = v.at; else view.start = v.at } }, [view, link.joined])
  useEffect(() => { if (!view || !link.may.edit || pictured?.id) return; let was = -1; const shoot = () => { const v = graph.version(id); if (v === was || !link.mine || !link.joined || !link.shown) return; was = v; const c = document.createElement('canvas'), k = Math.min(1, 480 / view.canvas.width); view.dirty = true; view.render(); c.width = view.canvas.width * k; c.height = view.canvas.height * k; const cc = c.getContext('2d')!; cc.drawImage(view.canvas, 0, 0, c.width, c.height); if (!c.width || !c.height || blank(cc.getImageData(0, 0, c.width, c.height))) return; c.toBlob(b => { if (b) void fetch(`/thumbs/${id.slice(1)}.webp?t=${link.ticket}`, { method: 'PUT', body: b }).catch(() => { }) }, 'image/webp', .8) }, first = setTimeout(shoot, 8000), t = setInterval(shoot, 60_000); return () => { clearTimeout(first); clearInterval(t) } }, [view, link.may.edit, pictured?.id, link.joined])
  useEffect(() => { document.title = title ? `${title} · physics` : 'Physics' }, [title])

  const m = link.shown?.moments[0], pass = m?.pass ?? 0, rules = rulesOf(graph, id).filter(([, r]) => r.on !== false), end = Math.max(at, 60, ...events.map(([, e]) => e.tick)) * 1.15, says = TOOLS.find(t => t[0] === tool)!
  // The picture is this session: its bodies are the session's, run as field by the repository's medium, or as rays by these rules.
  // Until its bodies are laid it is the picture: nothing else is drawn first.
  const asField = !!pictured?.id && !pictured.world, bodies = pictured?.id ? placed(sourcesOf(graph, id).map(([, x]) => x) as never, pictured.seeded) : undefined
  const shownAs = pictured?.id ? { ...pictured, params: { ...pictured.params, ...(bodies ? { bodies } : {}) } } : null
  const point = known >= 0 && m && link.space && known < link.space.P ? known : -1
  return <main className={`${bare ? 'bare ' : ''}${talk ? 'talking ' : ''}tool-${tool}`}>
    {view && !asField && !record && tileOpen === 'space' && <SpaceEnds link={link} view={view} />}{view && !asField && !record && body && <MomentumArrow link={link} view={view} k={body} />}<canvas hidden={!!asField} ref={canvas} onPointerDown={down} onPointerMove={moved} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => { if (view && !drag.current) { view.hover = -1; view.dirty = true } }} onContextMenu={e => e.preventDefault()} aria-label="The world. Drag to turn it" />
    {broken && <div className="middle panel"><p className="bad">{broken}</p></div>}
    {level === 'both' && !record && view?.areas().map((a, i) => <b className="half" key={i} style={{ left: a.x }}>{i ? 'field, derived from them' : 'rays, by the rules'}</b>)}
    <div className="top"><a href="/" className="home" title="Home: the inner solar system"><Icon of="body" size={20} /></a><Text value={title} mono={false} hint="Name it" set={x => link.done('', graph.set(`${id}/name`, x.slice(0, 80)))} />{staged && <nav className="crumbs" aria-label="where you are"><span>›</span>{theoremOpen ? <><span className="mono">what follows</span><span>›</span><b className="mono">{theoremOpen}</b></> : <><span>rules</span><span>›</span><b>{ruleNamed(ruleOpen!)}</b></>}<button type="button" className="link" title="Back to the world (Esc)" onClick={() => { setRuleOpen(null) }}>back</button></nav>}<Button icon="start2" title="Everything there is to open: what others shared here, the repository's pictures, things to start from" act={() => setFrom(true)}>Projects</Button><Button icon="search" title="Find anything" keys="Ctrl K" act={() => setPalette(true)} /><button type="button" className="button small keys-button" title="Every key (?)" onClick={() => setKeySheet(true)}>?</button><i />{link.may.edit && (() => { const o = link.ownLast; return <><Button icon="undo" title={o.undo ? `Take back: ${o.undo.what}` : 'Nothing of yours to take back'} keys="Ctrl Z" disabled={!o.undo} act={() => link.undo()} /><Button icon="redo" title={o.redo ? `Do again: ${o.redo.what}` : 'Nothing to do again'} keys="Ctrl Shift Z" disabled={!o.redo} act={() => link.redo()} /></> })()}{TOP.filter(([p]) => p !== 'share').map(([p, says]) => <Button key={p} icon={p} title={says} on={panel === p && !talk} act={() => { setTalk(false); setPanel(panel === p ? '' : p) }} />)}
      <button type="button" className="people" title="Who is here" onClick={() => setPanel(panel === 'share' ? '' : 'share')}>{link.peers.map(p => <span key={p.id} className={p.host ? 'host' : ''} title={`${p.name}${p.host ? ', runs it' : ''}`}>{(p.name[0] ?? '?').toUpperCase()}</span>)}{!link.joined && <em>not connected</em>}</button><Button icon="talk" on={talk} title="Talk to a model that works in this world" act={() => setTalk(!talk)}>Ask</Button></div>
    {left && !record ? <aside className="left panel"><Edge side="left" /><Button icon="close" small title="Close" act={() => setLeft(false)} />{asField && <p className="note its">This picture is the repository's own, run and drawn by what is generated from its G.ray. For other rules, change them there and generate: <button type="button" className="link" onClick={() => setPanel('project')}>the project</button>.</p>}<Rules link={link} now={pass} opened={ruleOpen} open={setRuleOpen} theorem={theoremOpen} openTheorem={setTheoremOpen} /></aside> : !record && <div className="left closed"><Button icon="rules" title="The rules" act={() => setLeft(true)}>Rules</Button></div>}
    {talk ? <Conversation link={link} close={() => setTalk(false)} begun={begun} /> : !record && (TOP.some(([p]) => p === panel)) ? <aside className="right panel"><header className="row back-to"><Button icon="back" small title="Back to how it is made" act={() => setPanel('')} /><h2>{TOP.find(([p]) => p === panel)?.[1]}</h2></header>
      {panel === 'project' ? <Project link={link} /> : panel === 'save' && pick ? <Take link={link} view={pick.view} languages={languages} film={film} /> : panel === 'history' ? <History link={link} /> : panel === 'share' ? <><Share link={link} follow={follow} setFollow={setFollow} /><Text label="Your name here" mono={false} value={name} set={rename} /></> : null}</aside>
      : !record && <aside className="right panel flowing"><Edge side="right" />{ruleOpen && <RuleFlow link={link} k={ruleOpen} close={() => setRuleOpen(null)} openTheorem={setTheoremOpen} />}{theoremOpen && <TheoremFlow link={link} id={theoremOpen} openRule={setRuleOpen} />}{asField ? <div id="picture-flow" hidden={staged} /> : !staged && <WorldFlow opened={setTileOpen} link={link} pick={pick} view={view} rules={{ shown: !!left, show: () => setLeft(true) }} body={body} setBody={setBody} data={dataOpen} setData={setDataOpen} at={at} title={title} />}</aside>}
    {pictured?.id && shownAs && <Visual key={JSON.stringify([shownAs.id, shownAs.params])} link={link} of={shownAs} shown={!!asField} film={!!records?.find(r => r.id === pictured.id)?.files['animation.webm']} tool={tool} open={(p, what) => { setTalk(false); setPanel(p); if (p === 'data' && what) setDataOpen(what) }} talk={t => { setBegun(t); setTalk(true) }} toolBar={<p className="hint here-hint">Click a part to choose it · drag it, wheel to size it · right click: what can be done with it</p>} room={{ left: left && !record ? 340 : 0, right: panel === 'project' && !talk ? 840 : 380 }} />}
    {ruleOpen && !record && <RuleStage link={link} k={ruleOpen} close={() => setRuleOpen(null)} room={{ left: left ? 340 : 0, right: talk ? 396 : 380 }} />}
    {theoremOpen && !record && <TheoremStage link={link} id={theoremOpen} close={() => setTheoremOpen(null)} openRule={setRuleOpen} room={{ left: left ? 340 : 0, right: talk ? 396 : 380 }} />}
    {record && view && <Played key={record.id} link={link} view={view} of={record} close={() => link.done('went back to the world', graph.set(`${id}/recording`, ''))} />}
    {!record && !asField && <div className="bottom"><Offered link={link} />
      {(chosen || tool === 'choose') && <div className="choice panel"><Text value={chosen?.where ?? ''} check={x => formula(x)} hint={chosen?.at ? `${view?.chosen?.reduce((a, x) => a + x, 0) ?? 0} points, or a formula: r < 3` : 'Choose by formula: r < 3'} set={where => setChosen(where.trim() ? { where } : null)} /><Describe key={chosen ? 'these' : 'which'} link={link} kind="points" small />{chosen && <span className="chips"><small>{view?.chosen?.reduce((a, x) => a + x, 0) ?? 0} points</small><button type="button" className="chip" onClick={() => { const b = key(), order = sourcesOf(graph, id).length; link.done('put in a body', graph.set(`${id}/sources/${b}`, { name: `Body ${order + 1}`, points: chosen, bright: '.5', order } as unknown as Value)); setBody(b); setPanel('body') }}>a body</button><button type="button" className="chip" onClick={() => setTool('fold')}>fold into…</button><button type="button" className="chip" onClick={() => hand({ do: 'light', points: chosen }, 'lit points')}>light</button><button type="button" className="chip" onClick={() => hand({ do: 'darken', points: chosen }, 'darkened points')}>darken</button><button type="button" className="chip" onClick={() => { hand({ do: 'remove', points: chosen }, 'took points out'); setChosen(null) }}>take out</button><button type="button" className="chip" onClick={() => link.done('looked only at some', graph.set(`${id}/look`, { ...look, where: chosen.where ?? '' } as unknown as Value))} disabled={!chosen.where}>only these</button><button type="button" className="chip" onClick={() => setChosen(null)}>let go</button></span>}</div>}
      {point >= 0 && <div className="choice panel point"><b>{link.space!.key(point)}</b><span>{link.space!.at.subarray(point * 3, point * 3 + 3).join(', ') !== link.space!.key(point).replaceAll(',', ', ') ? `at ${[...link.space!.at.subarray(point * 3, point * 3 + 3)].map(x => +x.toFixed(2)).join(', ')}` : ''}</span><span>{(() => { let n = 0, f = 0; for (let d = 0; d < m!.W; d++) { n += m!.level === 'field' ? m!.rays[point * m!.W + d] / 255 : +(m!.rays[point * m!.W + d] > 0); f += m!.folds[point * m!.W + d] } return `${+n.toFixed(2)} of ${m!.W} ways lit · ${m!.level === 'field' ? +(f / 32).toFixed(2) : f} folds` })()}</span><span>{m!.into[point] >= 0 ? `folded into ${link.space!.key(m!.into[point])}` : `stands for ${+m!.density[point].toFixed(2)}`}</span>{m!.source[point] >= 0 && <span>{sourcesOf(graph, id)[m!.source[point]]?.[1].name ?? 'a body'}</span>}</div>}
      {tool !== 'eye' && <p className="says"><button type="button" className="chip on" title="Back to looking (Esc)" onClick={() => { setTool('eye'); setSecond(-1) }}>{says[1]} ×</button> {second >= 0 ? 'And the other point?' : says[2]}{tool === 'light' && theory?.fields.some(f => f.name === 'polarity') ? '. With shift: −' : ''}</p>}
      <div className="time panel"><Button icon="start" title="To the start" keys="0" act={() => goto(0)} /><Button icon={clock.playing ? 'stop' : 'play'} title={clock.playing ? 'Stop' : 'Play'} on={clock.playing} keys="Space" act={() => setClock({ playing: !clock.playing })} /><Button icon="tick" title="One tick" keys="." act={() => goto(at + 1)} /><Button icon="rule" title="One rule: see what each does by itself" keys="/" act={() => setClock({ rule: key(), playing: false })} />
        <div className="line"><input type="range" min={0} max={Math.ceil(end)} value={Math.min(at, end)} aria-label="Tick" onChange={e => goto(Number(e.target.value))} />{events.map(([k, e]) => <button type="button" className="mark" key={k} style={{ left: `${e.tick / Math.ceil(end) * 100}%` }} title={`${e.edit.do} at tick ${e.tick}: click to go there`} onClick={() => goto(e.tick)} />)}</div>
        <span className="now" title={link.shown ? `On the ${link.shown.on === 'card' ? 'graphics card' : 'processor'}${link.shown.rate ? `, which can do about ${link.shown.rate >= 10 ? Math.round(link.shown.rate) : link.shown.rate.toFixed(1)} ticks a second of it` : ''}` : ''}><Scrub value={at} min={0} max={1e7} fmt={x => Math.round(x).toLocaleString('en')} set={x => goto(Math.round(x))} title="The tick: drag it, or click and write one to go there" />{pass ? <small>next {rules[pass]?.[1].program.id}</small> : <small>tick</small>}</span>
        <label className="speed" title="Ticks a second"><input type="range" min={0} max={100} value={Math.round(Math.log2(Math.max(.5, Math.min(1000, clock.speed)) / .5) / Math.log2(2000) * 100)} aria-label="Ticks a second" onChange={e => { const v = .5 * 2000 ** (Number(e.target.value) / 100); setClock({ speed: v > 900 ? 1000 : v < 10 ? +v.toFixed(1) : Math.round(v) }) }} /><small>{clock.speed >= 1000 ? 'as fast as it can' : `${clock.speed} a second`}</small></label></div>
      </div>}
    {(link.notice || link.problem) && <div className={`notice panel${link.problem ? ' bad' : ''}`} role="status">{link.problem || link.notice}{link.problem && link.joined && <Button small title="Undo" act={() => link.undo()}>Undo my last</Button>}</div>}
    {note && at === 0 && !link.steps.some(s => s.when > openedAt) && !graph.at(`${id}/offer`).one?.value && point < 0 && tool === 'eye' && !chosen && !clock.playing && !record && !bare && !asField && <p className="about">{note}</p>}<Key look={look.points} rays={look.rays} fields={theory?.fields.map(f => f.name) ?? []} beside={!!look.beside.trim()} hidden={!!record || !!asField} part={talk || TOP.some(([p]) => p === panel) ? look.where : ''} all={() => link.done('showed all of it', graph.set(`${id}/look`, { ...look, where: '' } as unknown as Value))} />
    {from && <div className="cover" onClick={e => { if (e.target === e.currentTarget) setFrom(false) }}><div className="panel sheet"><header><h2>Projects</h2><i /><Button icon="close" small title="Close" act={() => setFrom(false)} /></header><From link={link} talk={() => setTalk(true)} records={records} close={() => { setFrom(false); setChosen(null); setKnown(-1) }} /></div></div>}
    <Card link={link} />
    {carrying && <p className="carrying" role="status">Moving the body {carrying}</p>}{painting > 0 && <p className="carrying" role="status">{painting} point{painting === 1 ? '' : 's'} painted: let go to light them from the start</p>}
    {dial && <Dial at={dial} title={dial.n >= 0 && link.space ? `The point ${link.space.key(dial.n)}` : 'Nothing here'} items={link.may.edit ? dialFor(dial.n) : dialFor(-1).slice(1)} close={() => setDial(null)} />}
    {keySheet && <Keys close={() => setKeySheet(false)} />}
    {palette && <Palette close={() => setPalette(false)} of={[...TOOLS.map(([t, n, about]) => ({ name: n, about, act: () => setTool(t) })), ...TOP.map(([p, says]) => ({ name: says, about: 'Panel', act: () => { setTalk(false); setPanel(p) } })), { name: 'Rules', about: 'Panel', act: () => setLeft(true) }, { name: 'Ask a model', about: 'Conversation', act: () => setTalk(true) }, { name: clock.playing ? 'Stop' : 'Play', about: 'Space', act: () => setClock({ playing: !clock.playing }) }, { name: 'To the start', about: '0', act: () => goto(0) }, { name: 'One rule', about: '/', act: () => setClock({ rule: key(), playing: false }) }, { name: 'All in view', about: 'F', act: () => view?.fit() }, { name: 'Only the world', about: 'H: hides everything on it, and again', act: () => setBare(true) }, { name: 'Undo', about: 'Ctrl Z', act: () => link.undo() }, { name: film.on ? 'Stop filming' : 'Film', about: 'What is seen', act: () => film.on ? film.stop() : film.start() }, ...(['rays', 'field', 'both'] as const).map(l => ({ name: { rays: 'Run as rays', field: 'Run as a field', both: 'Rays and field beside each other' }[l], about: 'Level', act: () => link.done(`ran it as ${l}`, graph.set(`${id}/level`, l)) })), ...PRESETS.map(p => ({ name: p.name, about: `${p.group}: ${p.about}`, act: () => link.done(`started from ${p.name}`, ...usePreset(graph, id, p)) })), ...(records ?? []).map(r => ({ name: r.id, about: `Recorded. ${r.about}`, act: () => link.done(`showed the recording ${r.id}`, graph.set(`${id}/recording`, r.id)) })),
      ...rules.map(([k, r]) => ({ name: `${r.program.id} ${r.program.name}`, about: 'A rule: open it on the stage', act: () => { setLeft(true); setRuleOpen(k) } })),
      ...(theorems.list ?? []).map(x => ({ name: x.id, about: `What follows: ${x.asks}`, act: () => setTheoremOpen(x.id) }))]} more={() => link.ask<ProjectRow[]>('projects').then(ps => ps.filter(p => p.kind === 'session' && p.link).map(p => ({ name: p.name, about: `A project: ${p.about}`, act: () => { if (p.id !== link.id) location.href = p.link! } })))} />}
  </main>
}
/** What the colours stand for. */
function Key({ look, rays, fields, beside, hidden, part, all }: { part: string, all: () => void, look: string, rays: string, fields: string[], beside: boolean, hidden: boolean }) {
  if (hidden) return null; const on: [string, string][] = [], says: Record<string, [string, string][]> = { lit: [[COLOURS.point, 'how much is lit']], polarity: [[COLOURS.plus, '+'], [COLOURS.minus, '−']], charge: [[COLOURS.charge, 'charge +'], [COLOURS.against, 'charge −']], folds: [[COLOURS.fold, 'folds']], density: [[COLOURS.point, 'more points held']], space: [[COLOURS.point, 'space']], met: [[COLOURS.plus, 'space gone here']], made: [[COLOURS.minus, 'space made here']], flow: [] }; on.push(...says[look] ?? [])
  if (rays !== 'no' && fields.includes('polarity') && look !== 'polarity') on.push([COLOURS.plus, 'ray +'], [COLOURS.minus, 'ray −']); if (rays !== 'no' && fields.includes('charge') && look !== 'charge') on.push([COLOURS.charge, 'ray, charge +'], [COLOURS.against, 'ray, charge −']); if (beside) on.push([COLOURS.beside, 'a formula, not the rules'])
  return <p className="key">{on.map(([c, s]) => <span key={s}><i style={{ background: c }} />{s}</span>)}{part && <button type="button" className="chip" title="Show all of space" onClick={all}>only where {part} ×</button>}</p>
}
/** The edge of a column, dragged to make it wider or narrower; kept in this browser, a double click puts it back. */
for (const s of ['left', 'right'] as const) { try { const w = Number(localStorage.getItem(`wide.${s}`)); if (w) document.documentElement.style.setProperty(`--${s}-w`, `${w}px`) } catch { /* no storage */ } }
function Edge({ side }: { side: 'left' | 'right' }) {
  const set = (w: number | null) => { const r = document.documentElement.style; if (w === null) { r.removeProperty(`--${side}-w`); try { localStorage.removeItem(`wide.${side}`) } catch { /* */ } return } w = Math.round(Math.max(260, Math.min(innerWidth * .45, w))); r.setProperty(`--${side}-w`, `${w}px`); try { localStorage.setItem(`wide.${side}`, String(w)) } catch { /* */ } }
  return <i className={`edge ${side}`} title="Drag to make it wider or narrower · double click: as it was" onDoubleClick={() => set(null)} onPointerDown={e => { e.preventDefault(); const box = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect(), x0 = e.clientX, w0 = box.width
    const move = (m: PointerEvent) => set(side === 'left' ? w0 + m.clientX - x0 : w0 - (m.clientX - x0)), up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); dispatchEvent(new Event('resize')) }
    addEventListener('pointermove', move); addEventListener('pointerup', up) }} />
}
/** Every key there is, on one sheet: `?` opens it. */
function Keys({ close }: { close: () => void }) {
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === '?') { e.preventDefault(); close() } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [])
  const groups: [string, [string, string][]][] = [
    ['Time', [['Space', 'play, stop'], ['.', 'one tick on'], [',', 'one tick back'], ['0', 'to the start'], ['/', 'one rule at a time']]],
    ['Looking', [['F', 'all in view'], ['H', 'only the world, and back'], ['drag', 'turn it'], ['right drag, shift', 'shift it'], ['scroll', 'come closer']]],
    ['Doing', TOOLS.slice(0, 9).map(([, n], i) => [String(i + 1), n] as [string, string])],
    ['Anywhere', [['Ctrl K', 'find anything'], ['Ctrl Z', 'take back'], ['Ctrl Shift Z', 'do again'], ['Esc', 'back, close'], ['right click', 'what can be done with it'], ['?', 'these keys']]],
  ]
  return <div className="cover" onClick={e => { if (e.target === e.currentTarget) close() }}><div className="panel keys-sheet" role="dialog" aria-label="Keys"><header><h2>Keys</h2><i /><Button icon="close" small title="Close (Esc)" act={close} /></header>
    <div className="keys-groups">{groups.map(([g, ks]) => <section key={g}><h3>{g}</h3>{ks.map(([k, s]) => <p key={k}><kbd>{k}</kbd><span>{s}</span></p>)}</section>)}</div></div></div>
}
type Found = { name: string, about: string, act: () => void }
function Palette({ of: here, close, more }: { of: Found[], close: () => void, /** What is found only by asking the server. */ more?: () => Promise<Found[]> }) {
  const [asked, setAsked] = useState<Found[]>([]), of = [...here, ...asked]; useEffect(() => { void more?.().then(setAsked, () => { }) }, [])
  const [q, setQ] = useState(''), [i, setI] = useState(0), words = q.toLowerCase().split(/\s+/).filter(Boolean), found = of.map(o => ({ o, s: words.every(w => o.name.toLowerCase().includes(w)) ? 2 : words.every(w => `${o.name} ${o.about}`.toLowerCase().includes(w)) ? 1 : 0 })).filter(x => x.s).sort((a, b) => b.s - a.s).slice(0, 40).map(x => x.o), go = (o?: { act: () => void }) => { close(); o?.act() }
  return <div className="cover" onClick={e => { if (e.target === e.currentTarget) close() }}><div className="panel palette"><input autoFocus placeholder="Find a tool, a panel, something to start from" aria-label="Find" value={q} onChange={e => { setQ(e.target.value); setI(0) }} onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); setI(Math.min(found.length - 1, i + 1)) } if (e.key === 'ArrowUp') { e.preventDefault(); setI(Math.max(0, i - 1)) } if (e.key === 'Enter') go(found[i]) }} /><div>{found.map((o, n) => <button type="button" key={o.name + n} className={n === i ? 'on' : ''} ref={e => { if (n === i) e?.scrollIntoView({ block: 'nearest' }) }} onPointerMove={() => setI(n)} onClick={() => go(o)}><b>{o.name}</b><small>{o.about}</small></button>)}{!found.length && <p className="note">Nothing by that name.</p>}</div></div></div>
}

/** Where the editor itself goes wrong, that is said, with a way on: the page is never left empty. */
class Caught extends Component<{ children: ReactNode }, { bad?: Error }> {
  state: { bad?: Error } = {}
  static getDerivedStateFromError(bad: Error) { return { bad } }
  render() { const { bad } = this.state; return !bad ? this.props.children : <main className="begin"><div><h1><i />Physics</h1><p>The editor stopped: {bad.message}</p><p className="note">What was made is kept on the server.</p><p><a href={location.pathname} onClick={e => { e.preventDefault(); location.reload() }}>Open it again</a> · <a href="/">Home</a></p></div></main> }
}
export function App() { return <Caught><Begin /></Caught> }
function Begin() {
  const id = /^\/s\/([a-z0-9]+)$/.exec(location.pathname)?.[1], [name, setName] = useState(() => kept.get('name') ?? 'Someone'), n = useRef(name), [bad, setBad] = useState(''); n.current = name
  const make = (id: string, key?: string) => new Link(id, key, () => n.current), [link, setLink] = useState(() => id ? make(id, decodeURIComponent(location.hash.slice(1)) || undefined) : null)
  // There is one page: where nothing else is asked for, it is this server's home, the inner solar system unless made into something else.
  useEffect(() => { if (link) return; const own = new URLSearchParams(location.hash.slice(1)).get('owner') ?? kept.get('owner') ?? ''; if (own) { kept.set('owner', own); history.replaceState(null, '', '/') } void fetch('/home', { headers: { 'x-owner': own } }).then(r => r.ok ? r.json() : Promise.reject(new Error('The server does not answer'))).then((h: { id: string, key: string }) => setLink(make(h.id.slice(1), h.key))).catch((e: Error) => setBad(e.message)) }, [])
  return link ? <Opened link={link} name={name} rename={x => { const y = x.trim().slice(0, 40) || 'Someone'; setName(y); kept.set('name', y) }} /> : <main className="begin wait"><div><h1><i />Physics</h1><p>{bad || 'Opening…'}</p></div></main>
}
function Opened(p: { link: Link, name: string, rename: (x: string) => void }) { useLink(p.link); return p.link.gone ? <main className="begin"><div><h1><i />Physics</h1><p>{p.link.problem}</p><p><a href="/">Home</a></p></div></main> : p.link.joined || p.link.graph.has(`${p.link.id}/space`) ? <World {...p} /> : <main className="begin wait"><div><h1><i />Physics</h1><p>Connecting…</p></div></main> }
void StrictMode; void createRoot

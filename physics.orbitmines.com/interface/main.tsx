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
import { Link, useLink } from './Link.ts'
import { filmTicks } from './Filming.ts'
import { short } from '../session/Waiting.ts'
import { View } from './View.ts'
import { Button, Icon, Text, save } from './parts.tsx'
import { Rules } from './Rules.tsx'
import { From, History, Take, keptPoints, type Pick } from './Panels.tsx'
import { Conversation, Share } from './Together.tsx'
import { Describe, Offered } from './Describe.tsx'
import { WorldFlow } from './WorldFlow.tsx'
import { Dial, Scrub, type DialItem } from './Flow.tsx'
import { Card } from './Card.tsx'
import type { Project as ProjectRow } from './Panels.tsx'
import { RuleFlow, RuleStage } from './RuleStage.tsx'
import { TheoremFlow, TheoremStage, useTheorems } from './Theorems.tsx'
import { BodySize, LawPulls, MeasuredShells, MomentumArrow, SpaceEnds } from './Handles.tsx'
import { LawChip, LawCompanion } from './Graphs.tsx'
import { Edge, Key, Keys, Palette } from './Around.tsx'

const kept = { get: (k: string) => { try { return localStorage.getItem(k) } catch { return null } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* then not */ } } }
/** Of a picture, the panels and tools that have something to do with it: what renders it is under What made it. */
/** What is not how it is made, but done with it: in the top bar, and opened in the right column in place of the flow. */
const TOP = [['save', 'Take it with you'], ['history', 'What was done'], ['share', 'Together']] as const

/**
 * A film of a session, made off the stage (gen/visuals.mjs, by way of `physics.record` on localhost): every tick from 0 to `last`
 * drawn at the old film's size times `ratio`, as a WebM, and its last frame at twice that as the snapshot - both as base64.
 */
async function record(link: Link, view: View, goto: (t: number) => void, last: number, speed: number, ratio: number, from = 0) {
  const r = view.recorder(ratio), big = view.recorder(2 * ratio); if (!r || !big) throw new Error('Not a film')
  const wait = async (t: number) => { if (link.shown?.tick !== t) goto(t); const until = Date.now() + 600_000
    for (;;) { await new Promise(x => setTimeout(x, 8)); if (Date.now() > until) throw new Error(`Tick ${t} did not come`); if (link.shown?.tick === t && view.tick === t) return } }
  const show = async (t: number, phase: number) => { await wait(t); for (let k = 0; k < 2000; k++) { short.now = false; view.phase = phase; r.draw(); if (!short.now) return; await new Promise(x => setTimeout(x, 30)) } }
  if (r.frames) { const blob = await filmTicks({ show: async t => r.frame!(t), canvas: r.canvas }, 0, r.frames - 1, 60, () => { }, () => false); big.draw(); return out(blob, big.canvas, r.canvas) }
  const blob = await filmTicks({ show, canvas: r.canvas }, from, last, speed, () => { }, () => false)
  await show(last, 1); big.draw(); return out(blob, big.canvas, r.canvas)
}
async function out(blob: Blob, big: HTMLCanvasElement, small: HTMLCanvasElement) {
  const b64 = async (b: Blob) => { const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s) }
  const png = await new Promise<Blob>((ok, no) => big.toBlob(b => b ? ok(b) : no(new Error('No snapshot')), 'image/png'))
  return { webm: await b64(blob), png: await b64(png), width: small.width, height: small.height }
}
function World({ link, name, rename }: { link: Link, name: string, rename: (x: string) => void }) {
  useLink(link); const [dataOpen, setDataOpen] = useState<string | null>(null), [begun, setBegun] = useState(''), [ruleOpen, setRuleOpen_] = useState<string | null>(null), [theoremOpen, setTheoremOpen_] = useState<string | null>(null), setRuleOpen = (k: string | null) => { setRuleOpen_(k); setTheoremOpen_(null) }, setTheoremOpen = (id: string | null) => { setTheoremOpen_(id); setRuleOpen_(null) }, staged = !!(ruleOpen || theoremOpen); const ruleNamed = (k: string) => { try { const e = rulesOf(graph, id), i = e.findIndex(x => x[0] === k), r = theoryOf(graph, id, true).rules[i]; return r ? `${r.id} ${r.name}` : k } catch { return k } }; const { graph, id } = link, canvas = useRef<HTMLCanvasElement>(null), [view, setView] = useState<View | null>(null), [broken, setBroken] = useState(''), [panel, setPanel] = useState<string>(''), [left, setLeft] = useState(() => innerWidth > 1000), [talk, setTalk] = useState(false), [from, setFrom] = useState(false), [palette, setPalette] = useState(false), [body, setBody] = useState(''), [chosen, setChosen] = useState<Selection | null>(null), [known, setKnown] = useState(-1), [follow, setFollow] = useState(''), [languages, setLanguages] = useState<string[]>([]), [, tick] = useState(0), [filming, setFilming] = useState<{ stop: boolean, done: number, of: number } | null>(null), [bare, setBare] = useState(false)
  const look = lookOf(graph, id), clock = clockOf(graph, id), level = levelOf(graph, id), events = eventsOf(graph, id), title = String(graph.at(`${id}/name`).one?.value ?? ''), note = String(graph.at(`${id}/note`).one?.value ?? ''), theory = useMemo(() => { try { return theoryOf(graph, id) } catch { return null } }, [graph.version(`${id}/theory`)])
  const wide = innerWidth > 760
  // The room the world has: between the columns as they are now (they are widened by hand, opened and closed), above the play bar.
  // The play bar and the caption are centred in that same room (--room-l, --room-r).
  useEffect(() => {
    const measure = () => {
      const l = document.querySelector('aside.left.panel'), r = document.querySelector('aside.right.panel, aside.talk.panel'), W = innerWidth
      const L = bare || !wide || !l ? 0 : Math.round(l.getBoundingClientRect().right + 8), R = bare || !wide || !r ? 0 : Math.round(W - r.getBoundingClientRect().left + 8)
      document.documentElement.style.setProperty('--room-l', `${L}px`); document.documentElement.style.setProperty('--room-r', `${R}px`)
      view?.leave(bare || !wide ? { left: 0, right: 0, top: 0, bottom: 0 } : { left: L, right: R, top: 50, bottom: 90 })
    }
    measure(); const o = new ResizeObserver(measure); for (const e of document.querySelectorAll('aside.panel')) o.observe(e); addEventListener('resize', measure)
    const t = setInterval(measure, 1500) /* a column opened or swapped is a new element */
    return () => { o.disconnect(); removeEventListener('resize', measure); clearInterval(t) }
  }, [view, bare, wide, left, talk, panel])
  link.chosen = chosen; const picked = graph.at(`${id}/chosen`).one?.value as { points: Selection, when: number } | undefined, last = useRef<number | null>(null)
  useEffect(() => { if (!link.joined) return; const was = last.current; last.current = picked?.when ?? 0; if (was !== null && picked && picked.when > was) { setChosen(picked.points) } }, [picked?.when, link.joined])
  const latest = useRef({ look, clock, follow, theory }); latest.current = { look, clock, follow, theory }

  useEffect(() => {
    let v: View; try { v = new View(canvas.current!) } catch (e) { setBroken((e as Error).message); return }
    setView(v); let on = true, shown = link.shown, drawn = '', sent = '', when = 0
    if (location.hostname === 'localhost') (globalThis as { physics?: unknown }).physics = { link, view: v, record: (ratio = 1, last?: number, speed?: number, from?: number) => record(link, v, t => gotoRef.current(t), last ?? latest.current.clock?.until ?? link.shown?.tick ?? 0, speed ?? latest.current.clock?.speed ?? 60, ratio, from ?? ((latest.current.look as { film?: { from?: number } })?.film?.from ?? 0)) }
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
  useEffect(() => { if (link.joined) { if (link.here) void link.ask<string[]>('languages').then(setLanguages).catch(() => { }) } }, [link.joined])
  useEffect(() => { if (view && link.space) { try { view.chosen = chosen ? selected(link.space, chosen) : null } catch { view.chosen = null } view.dirty = true } }, [chosen, view, link.space])
  const setClock = (x: Partial<Clock>) => { const { to: _, ...now } = clock; void _; link.done('', graph.set(`${id}/clock`, { ...clock, ...now, ...x } as unknown as Value)) }, goto = (t: number) => setClock({ to: { tick: Math.max(0, Math.round(t)), n: key() }, playing: false })
  const gotoRef = useRef(goto); gotoRef.current = goto
  const pick: Pick | null = view && { link, view, chosen, choose: setChosen }, at = link.shown?.tick ?? 0
  /** Done in space at the tick that is shown: from the start if nothing ran yet. */
  const hand = (edit: Edit, what: string) => link.done(what, graph.set(`${id}/events/${key()}`, { tick: edit.do === 'join' || edit.do === 'part' || edit.do === 'remove' ? 0 : at, edit } as unknown as Value))
  const click = (n: number, more: boolean) => {
    const s = link.space; if (!s || n < 0) { setKnown(-1); return }
    return setKnown(n)
  }
  /*
   * THE DIAL. What can be done round a point of the world, where it was right clicked: what is there, a body, a region kept,
   * lit from the start or looked into. Nothing a point at a time: that is a rule's business, not a world's.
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
    const s = link.space; if (!s || n < 0) return [{ icon: 'eye', name: 'All in view', act: () => view?.fit() }, { icon: 'ask', name: 'Ask about it', act: () => { setBegun('About this world: '); setTalk(true) } }]
    const k = s.key(n), one: Selection = { at: [k] }
    return [
      { icon: 'body', name: chosen ? 'A body of what is chosen' : 'A body here', act: () => { const b = key(), order = sourcesOf(graph, id).length; link.done('put in a body', graph.set(`${id}/sources/${b}`, { name: `Body ${order + 1}`, points: chosen ?? one, bright: '.5', order } as unknown as Value)); setBody(b); setChosen(null) } },
      ...round(n).map(([icon, name, at, f, what]) => ({ icon, name, act: () => { const v = graph.at(`${id}/${at[0]}`).one?.value as Record<string, unknown> | undefined; link.done(what, graph.set(`${id}/${at[0]}`, { ...(v ?? {}), [at[1]]: f } as unknown as Value)) } })),
      { icon: 'eye', name: 'What is it', act: () => setKnown(n) },
      { icon: 'ask', name: chosen ? 'Ask about what is chosen' : 'Ask about it', act: () => { /* what is chosen goes along with what is said; else this point is chosen, so it goes along */ if (!chosen) setChosen(one); setBegun(chosen ? 'About what is chosen: ' : `About the point ${k}: `); setTalk(true) } },
    ]
  }
  const drag = useRef<{ x: number, y: number, far: number, by: Map<number, [number, number]>, gap: number, /** The open body, carried from one point to another. */ carry?: { k: string, from: number, to: number } } | null>(null), [carrying, setCarrying] = useState(''), [keySheet, setKeySheet] = useState(false), [tileOpen, setTileOpen] = useState(''), theorems = useTheorems(link), [openedAt] = useState(() => Date.now() - 5000)
  /** The open body, if the point is one of its own: pressed there, a drag moves it. */
  const bodyAt = (n: number) => { const s = link.space; if (!body || !s || n < 0 || !link.may.edit) return null; const b = graph.at(`${id}/sources/${body}`).one?.value as { points?: Selection } | undefined; if (!b?.points) return null; try { return selected(s, b.points)[n] ? body : null } catch { return null } }
  const carryTo = (k: string, from: number, to: number) => {
    const s = link.space; if (!s || from === to) return; const v = graph.at(`${id}/sources/${k}`).one?.value as { name?: string, points: Selection }, d = [0, 1, 2].map(i => s.at[to * 3 + i] - s.at[from * 3 + i])
    // Points named one by one go to the points the same way along; a formula is written for where it is now.
    const near = (p: number[]) => { let best = -1, far = Infinity; for (let m = 0; m < s.P; m++) { const q = Math.hypot(s.at[m * 3] - p[0], s.at[m * 3 + 1] - p[1], s.at[m * 3 + 2] - p[2]); if (q < far) { far = q; best = m } } return best }
    const at = v.points.at?.map(key => { const m = s.index(key); return m < 0 ? key : s.key(near([0, 1, 2].map(i => s.at[m * 3 + i] + d[i]))) })
    link.done(`moved ${v.name ?? 'a body'}`, graph.set(`${id}/sources/${k}`, { ...v, points: { ...v.points, ...(at ? { at } : {}), ...(v.points.where ? { where: shifted(v.points.where, d, s.D) } : {}) } } as unknown as Value))
  }
  const down = (e: Moved<HTMLCanvasElement>) => { e.currentTarget.setPointerCapture(e.pointerId); const by = drag.current?.by ?? new Map(); by.set(e.pointerId, [e.clientX, e.clientY]); const box = e.currentTarget.getBoundingClientRect(), n = view && e.button === 0 && by.size === 1 ? view.pick(e.clientX - box.left, e.clientY - box.top) : -1, k = bodyAt(n); drag.current = { x: e.clientX, y: e.clientY, far: by.size > 1 ? 99 : 0, by, gap: 0, ...(k ? { carry: { k, from: n, to: n } } : {}) };  if (follow) setFollow('') }
  const moved = (e: Moved<HTMLCanvasElement>) => {
    if (!view) return; const d = drag.current; if (!d) { const box = e.currentTarget.getBoundingClientRect(), n = view.pick(e.clientX - box.left, e.clientY - box.top); if (n !== view.hover) { view.hover = n; view.dirty = true } return }
    const was = d.by.get(e.pointerId); if (!was) return; const dx = e.clientX - was[0], dy = e.clientY - was[1]; d.by.set(e.pointerId, [e.clientX, e.clientY]); d.far += Math.abs(dx) + Math.abs(dy)
    
    if (d.carry) { const box = e.currentTarget.getBoundingClientRect(), m = view.pick(e.clientX - box.left, e.clientY - box.top); if (m >= 0 && m !== d.carry.to) { d.carry.to = m; view.hover = m; view.dirty = true; const s = link.space!; setCarrying(`to ${s.key(m)}: let go to put it there`) } return }
    if (d.by.size > 1) { const [a, b] = [...d.by.values()], gap = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d.gap) view.zoom(d.gap / gap); d.gap = gap; view.shift(dx / 2, dy / 2) } else if (e.buttons & 6 || e.shiftKey) view.shift(dx, dy); else view.turn(dx, dy)
  }
  const up = (e: Moved<HTMLCanvasElement>) => { const d = drag.current; if (!d) return; d.by.delete(e.pointerId); if (!d.by.size) drag.current = null; if (d.carry) { setCarrying(''); if (d.carry.to !== d.carry.from) { carryTo(d.carry.k, d.carry.from, d.carry.to); return } }  if (d.far < 5 && e.button === 0 && view) { const b = e.currentTarget.getBoundingClientRect(); click(view.pick(e.clientX - b.left, e.clientY - b.top), e.shiftKey) } if (d.far < 5 && e.button === 2 && view) { const b = e.currentTarget.getBoundingClientRect(); setDial({ x: e.clientX, y: e.clientY, n: view.pick(e.clientX - b.left, e.clientY - b.top) }) } }
  const wheel = useRef((_: WheelEvent) => { }); wheel.current = e => { e.preventDefault(); view?.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .003)) }; useEffect(() => { const c = canvas.current!, f = (e: WheelEvent) => wheel.current(e); c.addEventListener('wheel', f, { passive: false }); return () => c.removeEventListener('wheel', f) }, [])
  // The film is made tick by tick from the first to the last of the clock, each drawn as it is when it is there: not the screen as it went
  const film = { on: !!filming, done: filming ? filming.done / Math.max(1, filming.of) : 0, start: () => { if (!view || filming) return; const was = { tick: link.shown?.tick ?? 0, playing: clock.playing }, last = clock.until ?? link.shown?.tick ?? 0, me = { stop: false, done: 0, of: last + 1 }; setFilming(me)
    const show = async (t: number, phase: number) => {
      if (link.shown?.tick !== t) goto(t); const until = Date.now() + 120_000
      for (;;) { await new Promise(r => setTimeout(r, 16)); if (Date.now() > until) throw new Error(`Tick ${t} did not come`); if (link.shown?.tick !== t || view.tick !== t) continue
        short.now = false; view.phase = phase; view.dirty = true; view.render(); if (!short.now) return }
    }
    void filmTicks({ show, canvas: view.canvas }, 0, last, clock.speed ?? 60, (done, of) => setFilming({ ...me, done, of }), () => me.stop)
      .then(b => save(`${title || 'physics'}.webm`, b)).catch((e: Error) => link.tell(e.message)).finally(() => { setFilming(null); goto(was.tick); if (was.playing) setClock({ playing: true }) }) }, stop: () => { if (filming) filming.stop = true } }

  const keys = useRef((_: KeyboardEvent) => { }); keys.current = e => {
    const on = e.target as HTMLElement; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return setPalette(!palette) }
    if (e.key === 'Escape') { /* one thing a press, the nearest first; a rule or theorem on the stage closes by itself */ if (keySheet) return; if (palette) setPalette(false); else if (from) setFrom(false); else if (bare) setBare(false); else if (chosen || known >= 0) { setChosen(null); setKnown(-1) } else if (ruleOpen || theoremOpen) return; else if (TOP.some(([p]) => p === panel)) setPanel(''); else if (talk) setTalk(false); return } if (/INPUT|TEXTAREA|SELECT/.test(on.tagName) && (on as HTMLInputElement).type !== 'range' && (on as HTMLInputElement).type !== 'checkbox') return
    if (e.ctrlKey || e.metaKey) { if (e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) link.redo(); else link.undo() } return } if (e.altKey || palette || from) return
    if (e.key === ' ') { if (on.tagName === 'BUTTON') on.blur(); e.preventDefault(); setClock({ playing: !clock.playing }) } else if (e.key === '.') goto(at + 1); else if (e.key === ',') goto(at - 1); else if (e.key === '/') setClock({ rule: key(), playing: false }); else if (e.key === '0') goto(0); else if (e.key === 'f') view?.fit(); else if (e.key === 'h') setBare(!bare); else if (e.key === '?') setKeySheet(true)
  }; useEffect(() => { const f = (e: KeyboardEvent) => keys.current(e); addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  // A picture of it for its tile under Projects, from whoever runs it: now and then, where something was changed.
  // A project with views kept opens seen from the first of them.
  useEffect(() => { if (!view || !link.joined || view.own) return; const k = graph.children(`${id}/views`)[0], v = k ? graph.at(`${id}/views/${k}`).one?.value as { at?: number[] } | undefined : undefined; if (v?.at?.length === 6) { if (view.space) view.flat = v.at; else view.start = v.at } }, [view, link.joined])
  useEffect(() => { if (!view || !link.may.edit) return; let was = -1; const shoot = () => { const v = graph.version(id); if (v === was || !link.mine || !link.joined || !link.shown) return; was = v; const c = document.createElement('canvas'), k = Math.min(1, 480 / view.canvas.width); view.dirty = true; view.render(); c.width = view.canvas.width * k; c.height = view.canvas.height * k; const cc = c.getContext('2d')!; cc.drawImage(view.canvas, 0, 0, c.width, c.height); if (!c.width || !c.height || blank(cc.getImageData(0, 0, c.width, c.height))) return; c.toBlob(b => { if (b) void fetch(`/thumbs/${id.slice(1)}.webp?t=${link.ticket}`, { method: 'PUT', body: b }).catch(() => { }) }, 'image/webp', .8) }, first = setTimeout(shoot, 8000), t = setInterval(shoot, 60_000); return () => { clearTimeout(first); clearInterval(t) } }, [view, link.may.edit, link.joined])
  useEffect(() => { document.title = title ? `${title} · physics` : 'Physics' }, [title])
  // A law put on the stage from the list shows its picture alone: the right panel only if its test has settings worth changing
  const law = graph.at(`${id}/law`).one?.value as { id?: string, name?: string, right?: boolean, companion?: 'graph' | 'diagram' | 'none', ctype?: string, research?: string } | undefined, [rightShown, setRightShown] = useState(false), lawHides = !!law && law.name === title && !rightShown
  useEffect(() => { setRightShown(false) }, [title])

  const m = link.shown?.moments[0], pass = m?.pass ?? 0, rules = rulesOf(graph, id).filter(([, r]) => r.on !== false), end = Math.max(at, 60, ...events.map(([, e]) => e.tick)) * 1.15
  const point = known >= 0 && m && link.space && known < link.space.P ? known : -1
  return <main className={`${bare ? 'bare ' : ''}${talk ? 'talking ' : ''}`}>
    {view && tileOpen === 'space' && <SpaceEnds link={link} view={view} />}{view && <MeasuredShells link={link} view={view} open={tileOpen === 'measure'} />}{view && <LawPulls link={link} view={view} />}{view && body && <MomentumArrow link={link} view={view} k={body} />}{view && body && <BodySize link={link} view={view} k={body} />}<canvas ref={canvas} onPointerDown={down} onPointerMove={moved} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => { if (view && !drag.current) { view.hover = -1; view.dirty = true } }} onContextMenu={e => e.preventDefault()} aria-label="The world. Drag to turn it" />
    {broken && <div className="middle panel"><p className="bad">{broken}</p></div>}
    {level === 'both' && view?.areas().map((a, i) => <b className="half" key={i} style={{ left: a.x }}>{i ? 'field, derived from them' : 'rays, by the rules'}</b>)}
    <div className="top"><a href="/" className="home" title="Home: the inner solar system"><Icon of="body" size={20} /></a><Text value={title} mono={false} hint="Name it" set={x => link.done('', graph.set(`${id}/name`, x.slice(0, 80)))} />{staged && <nav className="crumbs" aria-label="where you are"><span>›</span>{theoremOpen ? <><span className="mono">what follows</span><span>›</span><b className="mono">{theoremOpen}</b></> : <><span>rules</span><span>›</span><b>{ruleNamed(ruleOpen!)}</b></>}<button type="button" className="link" title="Back to the world (Esc)" onClick={() => { setRuleOpen(null) }}>back</button></nav>}<Button icon="start2" title="Everything there is to open: what others shared here, the repository's pictures, things to start from" act={() => setFrom(true)}>Projects</Button><Button icon="search" title="Find anything" keys="Ctrl K" act={() => setPalette(true)} /><button type="button" className="button small keys-button" title="Every key (?)" onClick={() => setKeySheet(true)}>?</button><i />{link.may.edit && (() => { const o = link.ownLast; return <><Button icon="undo" title={o.undo ? `Take back: ${o.undo.what}` : 'Nothing of yours to take back'} keys="Ctrl Z" disabled={!o.undo} act={() => link.undo()} /><Button icon="redo" title={o.redo ? `Do again: ${o.redo.what}` : 'Nothing to do again'} keys="Ctrl Shift Z" disabled={!o.redo} act={() => link.redo()} /></> })()}{TOP.filter(([p]) => p !== 'share').map(([p, says]) => <Button key={p} icon={p} title={says} on={panel === p && !talk} act={() => { setTalk(false); setPanel(panel === p ? '' : p) }} />)}
      <button type="button" className="people" title="Who is here" onClick={() => setPanel(panel === 'share' ? '' : 'share')}>{link.peers.map(p => <span key={p.id} className={p.host ? 'host' : ''} title={`${p.name}${p.host ? ', runs it' : ''}`}>{(p.name[0] ?? '?').toUpperCase()}</span>)}{!link.joined && <em>not connected</em>}</button><Button icon="talk" on={talk} title="Talk to a model that works in this world" act={() => setTalk(!talk)}>Ask</Button></div>
    {left ? <aside className="left panel"><Edge side="left" /><Button icon="close" small title="Close" act={() => setLeft(false)} /><Rules link={link} now={pass} opened={ruleOpen} open={setRuleOpen} theorem={theoremOpen} openTheorem={setTheoremOpen} /></aside> : <div className="left closed"><Button icon="rules" title="The rules" act={() => setLeft(true)}>Rules</Button></div>}
    {talk ? <Conversation link={link} close={() => setTalk(false)} begun={begun} /> : (TOP.some(([p]) => p === panel)) ? <aside className="right panel"><header className="row back-to"><Button icon="back" small title="Back to how it is made" act={() => setPanel('')} /><h2>{TOP.find(([p]) => p === panel)?.[1]}</h2></header>
      {panel === 'save' && pick ? <Take link={link} view={pick.view} languages={languages} film={film} /> : panel === 'history' ? <History link={link} /> : panel === 'share' ? <><Share link={link} follow={follow} setFollow={setFollow} /><Text label="Your name here" mono={false} value={name} set={rename} /></> : null}</aside>
      // a law on the stage: its physics graph is the main thing, in the right column (wide, fixed: never over the world); how the
      // world is made (and, where the test has settings, changing them) is a click away, and back
      // its companion is nothing but the world: the world takes the stage, how it is made a click away, a chip with the verdict
      : lawHides && (law?.companion ?? 'none') === 'none' ? <><div className="right closed"><Button icon="rules" title={law?.right ? 'How this world is made, and its settings to change' : 'How this world is made'} act={() => setRightShown(true)}>How it is made</Button></div><LawChip link={link} /></>
      : lawHides ? <aside className="right panel law-graph-panel"><header className="row"><h2>{title}</h2><Button icon="rules" small title={law?.right ? 'How this world is made, and its settings to change' : 'How this world is made: its space, bodies and what is measured'} act={() => setRightShown(true)}>How it is made</Button></header><LawCompanion link={link} type={law?.ctype} law={law?.id} said={law} /></aside>
      : <aside className="right panel flowing"><Edge side="right" />{law?.name === title && rightShown && <header className="row back-to"><Button icon="back" small title="Back to the law" act={() => setRightShown(false)} /><h2>{(law?.companion ?? 'none') === 'none' ? title : `Back to ${law?.companion === 'diagram' ? 'the diagram' : 'the graph'} of ${title}`}</h2></header>}{ruleOpen && <RuleFlow link={link} k={ruleOpen} close={() => setRuleOpen(null)} openTheorem={setTheoremOpen} />}{theoremOpen && <TheoremFlow link={link} id={theoremOpen} openRule={setRuleOpen} />}{!staged && <WorldFlow opened={setTileOpen} link={link} pick={pick} view={view} rules={{ shown: !!left, show: () => setLeft(true) }} body={body} setBody={setBody} data={dataOpen} setData={setDataOpen} at={at} title={title} />}</aside>}
    {ruleOpen && <RuleStage link={link} k={ruleOpen} close={() => setRuleOpen(null)} room={{ left: left ? 340 : 0, right: talk ? 396 : 380 }} />}
    {theoremOpen && <TheoremStage link={link} id={theoremOpen} close={() => setTheoremOpen(null)} openRule={setRuleOpen} room={{ left: left ? 340 : 0, right: talk ? 396 : 380 }} />}
    {<div className="bottom"><Offered link={link} />
      {chosen && <div className="choice panel"><Text value={chosen?.where ?? ''} check={x => formula(x)} hint={chosen?.at ? `${view?.chosen?.reduce((a, x) => a + x, 0) ?? 0} points, or a formula: r < 3` : 'Choose by formula: r < 3'} set={where => setChosen(where.trim() ? { where } : null)} /><Describe key={chosen ? 'these' : 'which'} link={link} kind="points" small />{keptPoints(link).length > 0 && <span className="chips kept-points"><small>kept</small>{keptPoints(link).map(([k, v]) => <span key={k} className={`chip kept${JSON.stringify(v.points) === JSON.stringify(chosen) ? ' on' : ''}`}><button type="button" className="link" title={v.points.where || `${v.points.at?.length ?? 0} points by hand`} onClick={() => setChosen(v.points)}>{v.name}</button>{link.may.edit && <button type="button" className="x" title={`Forget ${v.name}`} onClick={() => link.done(`forgot the points ${v.name}`, graph.drop(`${id}/selections/${k}`))}>×</button>}</span>)}</span>}{chosen && <span className="chips"><small>{view?.chosen?.reduce((a, x) => a + x, 0) ?? 0} points</small><button type="button" className="chip" onClick={() => { const b = key(), order = sourcesOf(graph, id).length; link.done('put in a body', graph.set(`${id}/sources/${b}`, { name: `Body ${order + 1}`, points: chosen, bright: '.5', order } as unknown as Value)); setBody(b); setPanel('body') }}>a body</button><button type="button" className="chip" title="Keep these points under a name with the project, to use wherever points are asked for" onClick={() => { const n = graph.children(`${id}/selections`).length + 1, name = window.prompt('Keep these points as', chosen.where?.trim() ? chosen.where.trim().slice(0, 40) : `points ${n}`)?.trim(); if (name) link.done(`kept the points ${name}`, graph.set(`${id}/selections/${key()}`, { name: name.slice(0, 60), points: chosen } as unknown as Value)) }}>keep as…</button><button type="button" className="chip" onClick={() => hand({ do: 'light', points: chosen }, 'lit points')}>light</button><button type="button" className="chip" onClick={() => hand({ do: 'darken', points: chosen }, 'darkened points')}>darken</button><button type="button" className="chip" onClick={() => { hand({ do: 'remove', points: chosen }, 'took points out'); setChosen(null) }}>take out</button><button type="button" className="chip" onClick={() => link.done('looked only at some', graph.set(`${id}/look`, { ...look, where: chosen.where ?? '' } as unknown as Value))} disabled={!chosen.where}>only these</button><button type="button" className="chip" onClick={() => setChosen(null)}>let go</button></span>}</div>}
      {point >= 0 && <div className="choice panel point"><b>{link.space!.key(point)}</b><span>{link.space!.at.subarray(point * 3, point * 3 + 3).join(', ') !== link.space!.key(point).replaceAll(',', ', ') ? `at ${[...link.space!.at.subarray(point * 3, point * 3 + 3)].map(x => +x.toFixed(2)).join(', ')}` : ''}</span><span>{(() => { let n = 0, f = 0; for (let d = 0; d < m!.W; d++) { n += m!.level === 'field' ? m!.rays[point * m!.W + d] / 255 : +(m!.rays[point * m!.W + d] > 0); f += m!.folds[point * m!.W + d] } return `${+n.toFixed(2)} of ${m!.W} ways lit · ${m!.level === 'field' ? +(f / 32).toFixed(2) : f} folds` })()}</span><span>{m!.into[point] >= 0 ? `folded into ${link.space!.key(m!.into[point])}` : `stands for ${+m!.density[point].toFixed(2)}`}</span>{m!.source[point] >= 0 && <span>{sourcesOf(graph, id)[m!.source[point]]?.[1].name ?? 'a body'}</span>}</div>}
      <div className="time panel"><Button icon="start" title="To the start" keys="0" act={() => goto(0)} /><Button icon={clock.playing ? 'stop' : 'play'} title={clock.playing ? 'Stop' : 'Play'} on={clock.playing} keys="Space" act={() => setClock({ playing: !clock.playing })} /><Button icon="tick" title="One tick" keys="." act={() => goto(at + 1)} /><Button icon="rule" title="One rule: see what each does by itself" keys="/" act={() => setClock({ rule: key(), playing: false })} />
        <div className="line"><input type="range" min={0} max={Math.ceil(end)} value={Math.min(at, end)} aria-label="Tick" onChange={e => goto(Number(e.target.value))} />{events.map(([k, e]) => <button type="button" className="mark" key={k} style={{ left: `${e.tick / Math.ceil(end) * 100}%` }} title={`${e.edit.do} at tick ${e.tick}: click to go there`} onClick={() => goto(e.tick)} />)}</div>
        <span className="now" title={link.shown ? `On the ${link.shown.on === 'card' ? 'graphics card' : 'processor'}${link.shown.rate ? `, which can do about ${link.shown.rate >= 10 ? Math.round(link.shown.rate) : link.shown.rate.toFixed(1)} ticks a second of it` : ''}` : ''}><Scrub value={at} min={0} max={1e7} fmt={x => Math.round(x).toLocaleString('en')} set={x => goto(Math.round(x))} title="The tick: drag it, or click and write one to go there" />{pass ? <small>next {rules[pass]?.[1].program.id}</small> : <small>tick</small>}</span>
        <span className="till" title="Where it stops, and whether it goes round again from the start"><Scrub value={clock.until ?? 0} min={0} max={1e6} step={1} fmt={x => x >= 1 ? `to ${Math.round(x).toLocaleString('en')}` : 'on and on'} set={x => setClock({ until: x >= 1 ? Math.round(x) : undefined, ...(x >= 1 ? {} : { loop: undefined }) })} title="Stops at this tick: drag it, or click and write one. 0: on and on" /><button type="button" className={`chip${clock.loop !== undefined ? ' on' : ''}`} disabled={!clock.until} title={clock.until ? 'Round again from the start, there' : 'First say where it stops'} onClick={() => setClock({ loop: clock.loop !== undefined ? undefined : 1 })}>↻</button></span><label className="speed" title="Ticks a second"><input type="range" min={0} max={100} value={Math.round(Math.log2(Math.max(.5, Math.min(1000, clock.speed)) / .5) / Math.log2(2000) * 100)} aria-label="Ticks a second" onChange={e => { const v = .5 * 2000 ** (Number(e.target.value) / 100); setClock({ speed: v > 900 ? 1000 : v < 10 ? +v.toFixed(1) : Math.round(v) }) }} /><small>{clock.speed >= 1000 ? 'as fast as it can' : `${clock.speed} a second`}</small></label></div>
      </div>}
    {(link.notice || link.problem) && <div className={`notice panel${link.problem ? ' bad' : ''}`} role="status">{link.problem || link.notice}{link.problem && link.joined && <Button small title="Undo" act={() => link.undo()}>Undo my last</Button>}</div>}
    {!link.notice && !link.problem && link.did && <div className="notice panel did" role="status"><span>{link.did[0].toUpperCase() + link.did.slice(1)}</span><button type="button" className="link" title="Take it back (Ctrl Z)" onClick={() => { link.did = ''; link.undo() }}>undo</button></div>}
    {note && at === 0 && !link.steps.some(s => s.when > openedAt) && !graph.at(`${id}/offer`).one?.value && point < 0 && !chosen && !clock.playing && !bare && <p className="about">{note}</p>}<Key tint={look.tint} field={level === 'field' || (level === 'both' && look.exposure) || look.points === 'met' || look.points === 'made'} look={look.points} rays={look.rays} fields={theory?.fields.map(f => f.name) ?? []} beside={!!look.beside.trim()} hidden={false} part={talk || TOP.some(([p]) => p === panel) ? look.where : ''} all={() => link.done('showed all of it', graph.set(`${id}/look`, { ...look, where: '' } as unknown as Value))} />
    {from && <div className="cover" onClick={e => { if (e.target === e.currentTarget) setFrom(false) }}><div className="panel sheet"><header><h2>Projects</h2><i /><Button icon="close" small title="Close" act={() => setFrom(false)} /></header><From link={link} talk={() => setTalk(true)} close={() => { setFrom(false); setChosen(null); setKnown(-1) }} /></div></div>}
    <Card link={link} />
    {carrying && <p className="carrying" role="status">Moving the body {carrying}</p>}
    {dial && <Dial at={dial} title={dial.n >= 0 && link.space ? `The point ${link.space.key(dial.n)}` : 'Nothing here'} items={link.may.edit ? dialFor(dial.n) : dialFor(-1).slice(1)} close={() => setDial(null)} />}
    {keySheet && <Keys close={() => setKeySheet(false)} />}
    {palette && <Palette close={() => setPalette(false)} of={[...TOP.map(([p, says]) => ({ name: says, about: 'Panel', act: () => { setTalk(false); setPanel(p) } })), { name: 'Rules', about: 'Panel', act: () => setLeft(true) }, { name: 'Ask a model', about: 'Conversation', act: () => setTalk(true) }, { name: clock.playing ? 'Stop' : 'Play', about: 'Space', act: () => setClock({ playing: !clock.playing }) }, { name: 'To the start', about: '0', act: () => goto(0) }, { name: 'One rule', about: '/', act: () => setClock({ rule: key(), playing: false }) }, { name: 'All in view', about: 'F', act: () => view?.fit() }, { name: 'Only the world', about: 'H: hides everything on it, and again', act: () => setBare(true) }, { name: 'Undo', about: 'Ctrl Z', act: () => link.undo() }, { name: film.on ? 'Stop filming' : 'Film', about: 'What is seen', act: () => film.on ? film.stop() : film.start() }, ...(['rays', 'field', 'both'] as const).map(l => ({ name: { rays: 'Run as rays', field: 'Run as a field', both: 'Rays and field beside each other' }[l], about: 'Level', act: () => link.done(`ran it as ${l}`, graph.set(`${id}/level`, l)) })), ...PRESETS.map(p => ({ name: p.name, about: `${p.group}: ${p.about}`, act: () => link.done(`started from ${p.name}`, ...usePreset(graph, id, p)) })),
      ...rules.map(([k, r]) => ({ name: `${r.program.id} ${r.program.name}`, about: 'A rule: open it on the stage', act: () => { setLeft(true); setRuleOpen(k) } })),
      ...(theorems.list ?? []).map(x => ({ name: x.id, about: `What follows: ${x.asks}`, act: () => setTheoremOpen(x.id) }))]} more={() => link.ask<ProjectRow[]>('projects').then(ps => ps.filter(p => p.kind === 'session' && p.link).map(p => ({ name: p.name, about: `A project: ${p.about}`, act: () => { if (p.id !== link.id) location.href = p.link! } })))} />}
  </main>
}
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

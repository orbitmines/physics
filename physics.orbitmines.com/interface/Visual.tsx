// One of this repository's pictures, as it is made: run here on the graphics card where it is a run, shown from what was
// kept where the same parameters were run before, and painted live where it is drawn off the rules or measurements.
import { useEffect, useRef, useState } from 'react'
import type { Value } from '../ray/Graph.ts'
type Value_ = Val
import { laid, thrown } from '../session/Laid.ts'
import { LOOK, clockOf, rulesOf, sourcesOf, theoryOf } from '../session/Session.ts'
import { params as older, seeded, type Seed, type About, type Field, type Added, type Hit, type In, type Layer, type LayerLook, type Mark, type Look, type Out, type Palette, type Params, type Placed, type Shown, type Value as Val } from '../session/Picture.ts'
import { createPortal } from 'react-dom'
import { Describe } from './Describe.tsx'
import { Button, Check, Icon, Num, save } from './parts.tsx'
import { PictureBodyTile } from './WorldTiles.tsx'
import { Data } from './Data.tsx'
import { Dial, Scrub, Seen, Stage, Tile, type DialItem } from './Flow.tsx'
import type { Link } from './Link.ts'
import { NAMED } from '../session/Presets.ts'
import { make, named, plan, type Job } from './Making.ts'

/** A colour as an input of colour takes it: #rrggbb. */
const toHex = (c: string) => { if (/^#[0-9a-f]{6}$/i.test(c)) return c; if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + [...c.slice(1)].map(x => x + x).join(''); const m = c.match(/\d+/g); return m && m.length >= 3 ? '#' + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join('') : '#000000' }
export function Visual({ link, of, film, room, shown, tool, open, toolBar, talk }: { link: Link, of: Shown, film?: boolean, room: { left: number, right: number }, shown: boolean, tool: string, open: (panel: string, what?: string) => void, toolBar: React.ReactNode, talk?: (text: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), worker = useRef<Worker | null>(null), [about, setAbout] = useState<About | null>(null), [at, setAt] = useState({ at: 0, made: 0, seconds: 0 }), [says, setSays] = useState(''), [slow, setSlow] = useState<'' | 'asks' | 'anyway'>(''), other = useRef<Worker | undefined>(undefined), [bad, setBad] = useState(''), [how, setHow] = useState<'kept' | 'run' | 'live' | ''>(''), [playing, setPlaying] = useState(true), [speed, setSpeed] = useState(24), [kept, setKept] = useState(false)
  const [round, setRound] = useState(0), [making, setMaking] = useState<{ jobs: Job[], at: number, says: string, failed?: string } | null>(null), needed = useRef<{ ids: string[], said: string } | null>(null)
  const [palette, setPalette] = useState<Palette | null>(null), [inspected, setInspected] = useState<{ x: number, y: number, frame: number, hits: Hit[] } | null>(null)
  const params = older((of.params ?? {}) as never), plain = !Object.keys(params).length, send = (x: In, t: Transferable[] = []) => worker.current?.postMessage(x, t)
  useEffect(() => {
    const w = worker.current = new Worker('/visual.js', { type: 'module' }), off = canvas.current!.transferControlToOffscreen(); let gone = false, sent = Promise.resolve(), thumbed = false, runner: Worker | undefined, piece: ArrayBuffer[] = [], pieceFrom = 0, made = 0
    /** What was kept for these parameters, read as it comes, a piece at a time: shown as soon as the first frames are here. */
    const read = (first: boolean): Promise<void> => { const a = latest.current!
        return fetch(`/kept/${encodeURIComponent(of.id)}/${a.key}?stamp=${encodeURIComponent(a.stamp)}&plain=${plain ? 1 : 0}&t=${link.ticket}`).then(async r => {
        if (!r.ok || !r.body) { if (first) run(); return }
        if (first) { letGo(); setHow('kept'); send({ cached: 1 }) } const reader = r.body.getReader(), size = a.stride * 4; let rest = new Uint8Array(0), from = 0
        for (; ;) { const { done, value } = await reader.read(); if (gone) return void reader.cancel(); if (value) { const all = new Uint8Array(rest.length + value.length); all.set(rest); all.set(value, rest.length); const n = Math.floor(all.length / size); if (n) { const piece = all.slice(0, n * size); send({ frames: piece.buffer, from }, [piece.buffer]); from += n } rest = all.slice(n * size) } if (done) break }
      }).catch(() => { if (first) run() }) }
    /** Not kept for these parameters: run on the graphics card by a worker of its own, each frame handed on to be drawn and to be kept. */
    // Begun at once, beside the one that draws: reading how a picture is set up can take a while (the inner planets' launches are
    // solved first), so both do it at the same time. Let go when the picture is drawn live, or was kept.
    const r = runner = other.current = new Worker('/visual.js', { type: 'module' })
    const run = () => {
      setHow('run'); r.onerror = e => setBad((e.message || 'The run did not start').replace(/^Uncaught (Error: )?/, ''))
      r.onmessage = ({ data: m }: MessageEvent<Out>) => {
        if ('from' in m) { const a = latest.current!, copy = m.made.slice(0); send({ frames: copy, from: m.from }, [copy]); if (!piece.length) pieceFrom = m.from; piece.push(m.made); made = m.from + 1; const done = made >= a.frames
          if (piece.length * a.stride * 4 > 8e6 || done) { const body = new Blob(piece), from = pieceFrom; piece = []; sent = sent.then(() => fetch(`/kept/${encodeURIComponent(of.id)}/${a.key}?t=${link.ticket}`, { method: 'PUT', headers: { 'x-about': JSON.stringify({ stamp: a.stamp, params, width: a.stride, frames: a.frames, from, done }) }, body }).then(() => { }, () => { })); if (done) void sent.then(() => { setKept(true); send({ cached: 1 }) }) } }
        else if ('at' in m) setAt(x => ({ ...x, made: m.made, seconds: m.seconds }))
        else if ('slow' in m) setSlow('asks')
        else if ('says' in m) setSays(m.says)
        else if ('failed' in m) setBad(m.failed)
        else if ('needs' in m) needs(m.needs)
      }
      r.postMessage({ cached: 0 } satisfies In)
    }
    r.postMessage({ open: { id: of.id, params, fetch: location.origin, ticket: link.ticket } } satisfies In)
    const letGo = () => { r.terminate(); runner = undefined }
    w.onerror = e => setBad((e.message || 'The picture did not start').replace(/^Uncaught (Error: )?/, ''))
    w.onmessage = ({ data: m }: MessageEvent<Out>) => {
      if ('about' in m) {
        setAbout(m.about); latest.current = m.about; if (!m.about.runs) { letGo(); return setHow('live') }
        // Kept for these parameters: read as it comes, a piece at a time, and shown as soon as the first frames are here.
        void read(true)
      }
      else if ('at' in m) { setAt(x => ({ ...m, made: runner ? x.made : m.made, seconds: runner ? x.seconds : m.seconds })); const f = latest.current?.frames ?? 1; if (!thumbed && m.at >= Math.max(1, Math.min(f, Math.round(f * .6)))) { thumbed = true; send({ picture: 'thumb' }) } }
      else if ('slow' in m) setSlow('asks')
        else if ('says' in m) setSays(m.says)
      else if ('refill' in m) void read(false)
      else if ('palette' in m) setPalette(m.palette)
      else if ('inspected' in m) setInspected(m.inspected)
      else if ('picture' in m) { if (!m.thumb && shot.current) { const give = shot.current, f = new FileReader(); shot.current = null; f.onload = () => give(String(f.result)); f.readAsDataURL(m.picture) } else if (!m.thumb) save(`${of.id}.png`, m.picture, 'image/png'); else if (link.may.edit) void fetch(`/thumbs/${link.id.slice(1)}.webp?t=${link.ticket}`, { method: 'PUT', body: m.picture }).catch(() => { }) }
      else if ('failed' in m) setBad(m.failed)
      else if ('needs' in m) needs(m.needs)
      else if ('layers' in m) setLayers(m.layers)
      else if ('split' in m) setSplit(m.split)
    }
    w.postMessage({ open: { id: of.id, canvas: off, params, look: of.look, fetch: location.origin, ticket: link.ticket } } satisfies In, [off])
    return () => { gone = true; w.terminate(); runner?.terminate() }
  }, [round])
  const latest = useRef<About | null>(null); latest.current = about
  /** Its layers, as the worker found them (Layers.ts), each with a small picture of it alone. */
  const [split, setSplit] = useState<string[] | null>(null), [keptAt, setKeptAt] = useState(''), [layers, setLayers] = useState<Layer[]>([]), layersNow = useRef(layers), selNow = useRef<string | null>(null); layersNow.current = layers
  // What each of its names means, as the repository says it: its settings, and what each frame holds.
  const [docs, setDocs] = useState<Record<string, string>>({})
  useEffect(() => { if (!about?.classes) return; void link.ask<Record<string, string>>('doc', { classes: about.classes, names: [...about.setup.map(f => f.name), ...(about.painting ?? []).map(f => f.name), ...about.layers.map(l => l.name)] }).then(setDocs, () => { }) }, [about?.key, about?.classes?.join()])
  // A dataset it reads was changed (by anyone, by hand or by a model): it is made again with it.
  const dataSeen = useRef(link.data)
  // What it is run by was generated again.
  const anewSeen = useRef(link.anew); useEffect(() => { if (anewSeen.current !== link.anew) { anewSeen.current = link.anew; setAbout(null); setBad(''); setRound(x => x + 1) } }, [link.anew])
  useEffect(() => { const was = dataSeen.current; dataSeen.current = link.data; if ((latest.current?.reads ?? []).some(r => (link.data[r] ?? 0) !== (was[r] ?? 0))) { setAbout(null); setBad(''); setRound(x => x + 1) } }, [link.data])
  const meta = (id: string) => fetch(`/recordings/${encodeURIComponent(id)}/meta.json?t=${link.ticket}`).then(r => r.ok ? r.json() : undefined, () => undefined)
  const borrowed = (id: string) => fetch(`/borrowed?id=${encodeURIComponent(id)}&t=${link.ticket}`).then(r => r.ok, () => false)
  /** What it reads that is not made yet: made here, one after another, and then it is made again from the beginning. */
  const needs = (n: { ids: string[], said: string }) => { if (needed.current) return; needed.current = n
    void plan(n.ids, n.said, meta, borrowed).then(jobs => setMaking({ jobs, at: 0, says: '' })) }
  useEffect(() => {
    if (!making || making.failed || !link.may.edit) return
    if (making.at >= making.jobs.length) { needed.current = null; setMaking(null); setBad(''); setAbout(null); setRound(x => x + 1); return }
    const j = make(making.jobs[making.at], link, says => setMaking(x => x && { ...x, says }))
    void j.done.then(() => setMaking(x => x && { ...x, at: x.at + 1, says: '' }), async e => {
      // It read something else that is not made yet: that is made first, and this one again after it.
      const said = (e as Error).message, ids = [...said.matchAll(/(?:no data\/|^)([\w.-]+)(?::| is not on disk)/g)].map(m => m[1]).filter(x => x && x !== "WebGPU")
      const more = ids.length ? await plan(ids, said, meta, borrowed) : [], known = new Set(making.jobs.map(x => JSON.stringify(x))), fresh = more.filter(x => !known.has(JSON.stringify(x)))
      setMaking(x => x && (fresh.length ? { ...x, jobs: [...x.jobs.slice(0, x.at), ...fresh, ...x.jobs.slice(x.at)], says: '' } : { ...x, failed: said }))
    })
    return j.stop
  }, [making?.at, making?.jobs, making?.failed])
  const frames = about?.frames ?? 0, run = about?.runs, name = NAMED[of.id]?.[0] ?? of.id
  /** What it is run with, changed: another run, kept by itself. The bodies are the session's, and are never kept here. */
  const set = (p: Params) => link.done(`ran ${name} with other settings`, link.graph.set(`${link.id}/visual`, { id: of.id, seeded: of.seeded, ...(of.look ? { look: of.look } : {}), params: clean(p) } as unknown as Value))
  /** Coloured otherwise: drawn again at once, kept with the session, and undone as anything is. */
  const paint = (look: Look | undefined, says = `coloured ${name}`) => link.done(says, link.graph.set(`${link.id}/visual`, { id: of.id, seeded: of.seeded, params: clean(params), ...(look ? { look } : {}) } as unknown as Value))
  useEffect(() => { send({ look: of.look ?? {} }) }, [JSON.stringify(of.look)])
  // Kept beside the picture's Ray at once (server/Edits.ts), by who sits where this runs: whatever changed it after it was opened here.
  const keptNow = useRef(''), writing = JSON.stringify([of.id, of.params, of.look ?? null])
  useEffect(() => {
    if (!split) return; if (!keptNow.current || JSON.parse(keptNow.current)[0] !== of.id) { keptNow.current = writing; return } if (keptNow.current === writing || !link.here || !link.may.edit) return; keptNow.current = writing
    const t = setTimeout(() => void link.ask<{ path: string }>('edits_keep', { id: of.id, params: of.params as never, look: (of.look ?? {}) as never, split }).then(r => setKeptAt(r.path)).catch((e: Error) => link.tell(e.message)), 500); return () => clearTimeout(t)
  }, [writing, split])
  // What a model asks of it: how it is set up, once that is known, and what is seen.
  const now = useRef({ says, bad, palette, docs, state: '' }), shot = useRef<((x: string) => void) | null>(null)
  useEffect(() => {
    if (!shown) return; const was = { about: link.about, pictured: link.pictured }
    link.about = async () => { for (let i = 0; i < 100 && !latest.current; i++) await new Promise(r => setTimeout(r, 100)); const a = latest.current; if (!a) return null; const { seeds: _, ...rest } = a, n = now.current; return { ...rest, state: n.state, says: n.says, failed: n.bad, palette: n.palette, docs: n.docs, chosen: selNow.current, layers: layersNow.current.map(({ thumb: _, ...l }) => l) } }
    link.pictured = () => new Promise(r => { shot.current?.(''); shot.current = r; send({ picture: 'png' }) }); return () => { Object.assign(link, was) }
  }, [shown, link])
  // Its parts of the editor's own panels: looked for on every drawing, as a panel's place for them comes and goes with the panel.
  const [places, setPlaces] = useState<Record<string, Element | null>>({})
  useEffect(() => { const now = Object.fromEntries(['flow'].map(k => [k, document.getElementById(`picture-${k}`)])); if (Object.keys(now).some(k => now[k] !== places[k])) setPlaces(now) })
  /**
   * The picture's bodies become the session's own, once, when it is opened: from then on they are edited as any body is, and what
   * is run is what they are. A space around them for the rays to run in, one point to a c-bar.
   */
  const seed = (b: Placed[], plainly = false) => {
    const g = link.graph, id = link.id, R = Math.min(90, Math.ceil(Math.max(...b.map(x => Math.max(Math.abs(x.x), Math.abs(x.y)))) * 1.25) + 3)
    link.done(`laid the bodies of ${name}`, ...g.children(`${id}/sources`).map(k => g.drop(`${id}/sources/${k}`)), ...g.children(`${id}/events`).map(k => g.drop(`${id}/events/${k}`)),
      g.set(`${id}/space`, { geometry: 'SQUARE8', size: [2 * R + 1, 2 * R + 1, 1], ends: ['open', 'open', 'open'] } as unknown as Value),
      ...seeded(b).map((x, i) => g.set(`${id}/sources/b${i}`, x as unknown as Value)), g.set(`${id}/visual`, { id: of.id, params: plainly ? {} : clean(params), seeded: b.length, ...(plainly || !of.look ? {} : { look: of.look }) } as unknown as Value), g.set(`${id}/level`, 'field'))
  }
  useEffect(() => { if (about?.bodies?.length && of.seeded === undefined && link.may.edit && !params.bodies) seed(about.bodies) }, [about])
  /*
   * Where it is drawn from a world of rays it lays, that world becomes the session's (Laid.ts), and the page draws it: the picture
   * is then the editor's world with its history, run by the rules as they stand here. Laid once; laying it again is asked for.
   */
  const lay = (x: Seed) => {
    const g = link.graph, id = link.id, w = laid(x), all = rulesOf(g, id); w.seed = thrown(x, w, theoryOf(g, id, true))
    link.done(`laid the world of ${name}`, ...g.children(`${id}/sources`).map(k => g.drop(`${id}/sources/${k}`)), ...g.children(`${id}/events`).map(k => g.drop(`${id}/events/${k}`)),
      g.set(`${id}/space`, w.space as unknown as Value), g.set(`${id}/seed`, w.seed), g.set(`${id}/level`, 'rays'), g.set(`${id}/start`, {} as Value),
      ...w.sources.map((x, i) => g.set(`${id}/sources/w${i}`, { ...x, order: i } as unknown as Value)), ...w.events.map((e, i) => g.set(`${id}/events/w${i}`, e as unknown as Value)),
      ...all.map(([k, r]) => g.set(`${id}/theory/rules/${k}`, { ...r, on: w.rules === 'all' || w.rules.includes(r.program.id) } as unknown as Value)),
      g.set(`${id}/look`, { ...LOOK, ...w.look } as unknown as Value), g.set(`${id}/clock`, { ...clockOf(g, id), ...w.clock, to: { tick: 0, n: String(Math.random()).slice(2, 8) } } as unknown as Value),
      g.set(`${id}/visual`, { id: of.id, params: {}, world: true } as unknown as Value))
  }
  // Only where all of its film can be read off the world it lays; one that goes on to show more than that is drawn by its own painter.
  useEffect(() => { if (about?.seeds?.length === 1 && about.seeds[0].strip && !of.world && link.may.edit && !Object.keys(params).length) lay(about.seeds[0]) }, [about])

  // ---- Looking at it, choosing a part of it, and changing that part by hand ----
  const [zoom, setZoom] = useState({ k: 1, x: 0, y: 0 }), [, resized] = useState(0)
  useEffect(() => { const f = () => resized(x => x + 1); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  /** Where on the picture, in its own pixels, the pointer is. */
  const where = (e: { clientX: number, clientY: number }) => { const c = canvas.current!, r = c.getBoundingClientRect(), W = about?.width ?? c.width, H = about?.height ?? c.height, s = Math.min(r.width / W, r.height / H); return { x: (e.clientX - r.left - (r.width - W * s) / 2) / s, y: (e.clientY - r.top - (r.height - H * s) / 2) / s } }
  /** And back: where a place of the picture is on the stage. */
  const onStage = (x: number, y: number) => { const c = canvas.current, st = c?.closest('.stage'); if (!c || !st || !about) return { x: 0, y: 0 }; const r = c.getBoundingClientRect(), q = st.getBoundingClientRect(), s = Math.min(r.width / about.width, r.height / about.height); return { x: r.left - q.left + (r.width - about.width * s) / 2 + x * s, y: r.top - q.top + (r.height - about.height * s) / 2 + y * s } }
  /*
   * THE CHOSEN LAYER. Chosen by clicking where it is drawn (the topmost there that is seen) or its tile. It is then moved by dragging
   * it, made larger or smaller by the wheel, turned with shift, made see-through with alt; what is moving is drawn at once and kept
   * with the session (one step to undo) when the hand stops.
   */
  const [sel, setSel] = useState<string | null>(null), [live, setLive] = useState<Look | null>(null), [dial, setDial] = useState<{ x: number, y: number, id: string | null } | null>(null)
  selNow.current = sel
  /** One thing of the chosen layer, chosen by clicking it again: moved, hidden or coloured by itself (Layers.ts, Mark). */
  const [mark, setMark] = useState<{ layer: string, n: number, op: string, text?: string } | null>(null)
  useEffect(() => { if (mark && mark.layer !== sel) setMark(null) }, [sel])
  useEffect(() => { if (!mark) return; const f = (e: KeyboardEvent) => { if (e.key === 'Escape') setMark(null) }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [mark])
  const look: Look = live ?? of.look ?? {}, lookOf = (id: string): LayerLook => look.layers?.[id] ?? {}
  const asked_ = useRef<'select' | { x: number, y: number } | null>(null), chosenHits = useRef<Hit[]>([])
  const pressed = useRef<{ x: number, y: number, p: { x: number, y: number }, mode: 'move' | 'pan' | 'mark', zx: number, zy: number, dx: number, dy: number } | null>(null), settle = useRef<ReturnType<typeof setTimeout>>(undefined)
  const keepLook = (l: Look, says: string) => { setLive(null); paint(l, says); setTimeout(() => send({ thumbs: true }), 60) }
  const moveTo = (l: Look) => { setLive(l); send({ look: l }) }
  const withLayer = (id: string, x: Partial<LayerLook>): Look => { const n = tidy({ ...lookOf(id), ...x }), layers = { ...look.layers }; if (Object.keys(n).length) layers[id] = n; else delete layers[id]; return { ...look, layers } }
  const put = (id: string, x: Partial<LayerLook>, says: string) => keepLook(withLayer(id, x), says)
  const layer = (id: string | null) => layers.find(l => l.id === id)
  const nameOfLayer = (id: string | null) => layer(id)?.name ?? 'it'
  /** Where a layer is drawn now, as it was moved, turned and scaled: its four corners on the picture. */
  const corners = (id: string) => { const l = layer(id), e = lookOf(id); if (!l) return null; const [x0, y0, x1, y1] = l.box, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, k = e.scale ?? 1, t = e.turn ?? 0
    return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => { const u = (x - cx) * k, v = (y - cy) * k; return [cx + (e.dx ?? 0) + u * Math.cos(t) - v * Math.sin(t), cy + (e.dy ?? 0) + u * Math.sin(t) + v * Math.cos(t)] }) }
  const inside = (id: string | null, p: { x: number, y: number }) => { const c = id && corners(id); if (!c) return false; let inn = false; for (let i = 0, j = 3; i < 4; j = i++) if ((c[i][1] > p.y) !== (c[j][1] > p.y) && p.x < (c[j][0] - c[i][0]) * (p.y - c[i][1]) / (c[j][1] - c[i][1]) + c[i][0]) inn = !inn; return inn }
  const down = (e: React.PointerEvent) => { if (e.button === 2) return; const p = where(e), mode = sel && link.may.edit && inside(sel, p) && !lookOf(sel).hide ? mark ? 'mark' : 'move' : 'pan', m = mark && lookOf(mark.layer).marks?.[mark.n]; pressed.current = { x: e.clientX, y: e.clientY, p, mode, zx: zoom.x, zy: zoom.y, dx: mode === 'mark' ? m?.dx ?? 0 : sel ? lookOf(sel).dx ?? 0 : 0, dy: mode === 'mark' ? m?.dy ?? 0 : sel ? lookOf(sel).dy ?? 0 : 0 }; (e.target as Element).setPointerCapture(e.pointerId) }
  const moved = (e: React.PointerEvent) => { const d = pressed.current; if (!d) return; if (d.mode === 'pan') return setZoom(z => ({ ...z, x: d.zx + e.clientX - d.x, y: d.zy + e.clientY - d.y })); const p = where(e), dx = Math.round(d.dx + p.x - d.p.x), dy = Math.round(d.dy + p.y - d.p.y); moveTo(d.mode === 'mark' && mark ? withMark(mark, { dx, dy }) : withLayer(sel!, { dx, dy })) }
  const up = (e: React.PointerEvent) => {
    const d = pressed.current; pressed.current = null; if (!d) return; const far = Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4
    if (far) { if (d.mode !== 'pan' && live) keepLook(live, d.mode === 'mark' ? `moved one thing of ${nameOfLayer(sel)}` : `moved ${nameOfLayer(sel)}`); return }
    const p = where(e); if (!about || p.x < 0 || p.y < 0 || p.x > about.width || p.y > about.height) return setSel(null)
    asked_.current = 'select'; send({ inspect: p })
  }
  const wheel = (e: React.WheelEvent) => {
    const p = where(e); if (sel && link.may.edit && inside(sel, p) && !lookOf(sel).hide) {
      const l = lookOf(sel), x: Partial<LayerLook> = e.shiftKey ? { turn: +(((l.turn ?? 0) + e.deltaY * .002) % (2 * Math.PI)).toFixed(3) } : e.altKey ? { alpha: +Math.max(0, Math.min(1, (l.alpha ?? 1) - e.deltaY * .001)).toFixed(2) } : { scale: +Math.max(.05, Math.min(20, (l.scale ?? 1) * Math.exp(-e.deltaY / 500))).toFixed(3) }
      const n = withLayer(sel, x); moveTo(n); clearTimeout(settle.current); settle.current = setTimeout(() => keepLook(n, `${e.shiftKey ? 'turned' : e.altKey ? 'faded' : 'resized'} ${nameOfLayer(sel)}`), 450); return
    }
    setZoom(z => { const k = Math.min(16, Math.max(1, z.k * Math.exp(-e.deltaY / 400))); return k === 1 ? { k: 1, x: 0, y: 0 } : { ...z, k } })
  }
  const menu = (e: React.MouseEvent) => { e.preventDefault(); const p = where(e), st = (e.currentTarget as Element).closest('.stage')!.getBoundingClientRect(); asked_.current = { x: e.clientX - st.left, y: e.clientY - st.top }; send({ inspect: p }) }
  // What is at the place asked about: the topmost layer there that is seen is chosen, or the dial opens on it.
  useEffect(() => {
    const a = asked_.current; if (!inspected || !a) return; asked_.current = null; const hit = inspected.hits.find(h => h.layer && !lookOf(h.layer).hide)?.layer ?? null
    // Between the things drawn (on the background only, or nothing): the smallest part whose area holds the place, as a person means it.
    const area = (id: string) => { const b = layer(id)?.box ?? [0, 0, 0, 0]; return (b[2] - b[0]) * (b[3] - b[1]) }, p = { x: inspected.x, y: inspected.y }
    const holding = layers.filter(l => !l.id.endsWith('|background') && !lookOf(l.id).hide && inside(l.id, p)).sort((a, b) => area(a.id) - area(b.id))[0]?.id
    const top = hit && !hit.endsWith('|background') ? hit : holding ?? hit
    chosenHits.current = inspected.hits; const there = top ? inspected.hits.find(h => h.layer === top && h.mark !== undefined) : undefined
    // Clicked again where it is chosen: the one thing there (Photoshop's direct selection); else the layer.
    const one = there && top === sel ? { layer: top!, n: there.mark!, op: there.op, ...(there.text !== undefined ? { text: there.text } : {}) } : null
    if (a === 'select') { setSel(top); setMark(one) } else { setSel(top); if (one) setMark(one); setDial({ ...a, id: top }) }
  }, [inspected])
  /** The order the layers are drawn in now, bottom first. */
  const order = () => layers.map(l => l.id)
  const restack = (ids: string[], says: string) => keepLook({ ...look, order: ids }, says)
  const toFront = (id: string) => restack([...order().filter(x => x !== id), id], `brought ${nameOfLayer(id)} to the front`)
  const toBack = (id: string) => restack([id, ...order().filter(x => x !== id)], `sent ${nameOfLayer(id)} to the back`)
  const BLENDS: [string | undefined, string][] = [[undefined, 'as it is'], ['lighter', 'adds light'], ['screen', 'lightens'], ['multiply', 'darkens'], ['difference', 'inverts']]
  const nextBlend = (id: string) => BLENDS[(BLENDS.findIndex(b => b[0] === lookOf(id).blend) + 1) % BLENDS.length]
  /** A colour of it, changed wherever it is drawn with: picked as the browser picks colours. */
  const recolour = (from: string) => { const i = document.createElement('input'); i.type = 'color'; i.value = toHex(look.swaps?.[from] ?? from); i.oninput = () => moveTo({ ...look, swaps: { ...look.swaps, [from]: i.value } }); i.onchange = () => keepLook({ ...look, swaps: { ...look.swaps, [from]: i.value } }, `coloured ${from} ${i.value}`); i.click() }
  const add = (kind: Added['kind']) => { if (!about) return; const id = `u:${Date.now().toString(36)}`, a: Added = { id, kind, at: [Math.round(about.width / 2), Math.round(about.height / 2)], size: kind === 'words' ? Math.round(about.height / 18) : Math.round(about.height / 10), colour: '#ffffff', ...(kind === 'words' ? { text: 'Words' } : {}) }
    keepLook({ ...look, added: [...(look.added ?? []), a], ...(look.order?.length ? { order: [...look.order, id] } : {}) }, `added ${kind === 'words' ? 'words' : `a ${kind}`}`); setSel(id) }
  const changeAdded = (id: string, x: Partial<Added>, says?: string) => { const n = { ...look, added: (look.added ?? []).map(a => a.id === id ? { ...a, ...x } : a) }; if (says) keepLook(n, says); else moveTo(n) }
  const dropAdded = (id: string) => { const { [id]: _, ...rest } = look.layers ?? {}; keepLook({ ...look, added: (look.added ?? []).filter(a => a.id !== id), order: look.order?.filter(x => x !== id), layers: rest }, 'took out what was added'); setSel(null) }
  const withMark = (m: { layer: string, n: number }, x: Partial<Mark>): Look => { const all = { ...lookOf(m.layer).marks }, n = tidy({ ...all[m.n], ...x }); if (Object.keys(n).length) all[m.n] = n; else delete all[m.n]; return withLayer(m.layer, { marks: Object.keys(all).length ? all : undefined }) }
  /** A colour picked as the browser picks colours: seen while it is picked, kept when it is let go. */
  const pick = (from: string, live: (c: string) => Look, says: string) => { const i = document.createElement('input'); i.type = 'color'; i.value = toHex(from); i.oninput = () => moveTo(live(i.value)); i.onchange = () => keepLook(live(i.value), says); i.click() }
  /** Drawn again, a little aside, with a look of its own. */
  const copyOf = (id: string) => { const of = lookOf(id).of ?? id, c = `c:${Date.now().toString(36)}`, l = { ...look, layers: { ...look.layers, [c]: { of, dx: 24, dy: 24 } } }; if (look.order?.length) { const o = [...look.order], at = o.indexOf(id); o.splice(at < 0 ? o.length : at + 1, 0, c); l.order = o } keepLook(l, `drew ${nameOfLayer(id)} again`); setSel(c) }
  const dropCopy = (id: string) => { const { [id]: _, ...rest } = look.layers ?? {}; keepLook({ ...look, layers: rest, order: look.order?.filter(x => x !== id) }, `took out ${nameOfLayer(id)}`); setSel(null) }
  /** What kind of thing a layer draws (Layers.ts, kindOf): what can be changed of it follows from that. */
  const kindOfLayer = (id: string) => (lookOf(id).of ?? id).split('|')[1] ?? ''
  const dialItems = (id: string): DialItem[] => { const l = lookOf(id), b = nextBlend(id), main = layer(id)?.colours[0], added = id.startsWith('u:')
    return [
      { icon: l.hide ? 'eye' : 'hide', name: l.hide ? 'Show it' : 'Hide it', act: () => put(id, { hide: !l.hide || undefined }, `${l.hide ? 'showed' : 'hid'} ${nameOfLayer(id)}`) },
      { icon: 'see', name: `See through: ${Math.round(((l.alpha ?? 1) > .7 ? .5 : (l.alpha ?? 1) > .35 ? .2 : 1) * 100)}%`, act: () => put(id, { alpha: (l.alpha ?? 1) > .7 ? .5 : (l.alpha ?? 1) > .35 ? .2 : undefined }, `faded ${nameOfLayer(id)}`) },
      ...(main && !added ? [{ icon: 'colour', name: 'Its colour, here', act: () => pick(l.colours?.[main] ?? main, c => withLayer(id, { colours: { ...l.colours, [main]: c } }), `coloured ${nameOfLayer(id)}`) }] : []),
      { icon: 'blend', name: `Blend: ${b[1]}`, act: () => put(id, { blend: b[0] }, `blended ${nameOfLayer(id)}`) },
      { icon: 'front', name: 'To the front', act: () => toFront(id) }, { icon: 'back', name: 'To the back', act: () => toBack(id) },
      ...(mark && mark.layer === id ? [
        { icon: lookOf(id).marks?.[mark.n]?.hide ? 'eye' : 'hide', name: lookOf(id).marks?.[mark.n]?.hide ? 'Put this one back' : 'Take just this out', act: () => keepLook(withMark(mark, { hide: !lookOf(id).marks?.[mark.n]?.hide || undefined }), 'took one thing out') },
        { icon: 'colour', name: 'Colour just this', act: () => pick(lookOf(id).marks?.[mark.n]?.colour ?? layer(id)?.colours[0] ?? '#ffffff', c => withMark(mark, { colour: c }), 'coloured one thing') },
      ] : []),
      ...(main && !added ? [{ icon: 'colour', name: 'This colour everywhere', act: () => recolour(main) }] : []),
      ...(!added ? [{ icon: 'add', name: 'Again: a copy', act: () => copyOf(id) }] : []),
      ...(added ? [{ icon: 'drop', name: 'Take it out', act: () => dropAdded(id) }] : id.startsWith('c:') ? [{ icon: 'drop', name: 'Take the copy out', act: () => dropCopy(id) }] : Object.keys(l).length ? [{ icon: 'reset', name: 'As the repository has it', act: () => keepLook({ ...look, layers: Object.fromEntries(Object.entries(look.layers ?? {}).filter(([k]) => k !== id)) }, `put ${nameOfLayer(id)} back`) }] : []),
      { icon: 'ask', name: 'Ask about it', act: () => talk?.(`About "${nameOfLayer(id)}" in ${name}: `) },
    ] }
  const [source, setSource] = useState<Record<string, Source | 'none' | 'asking'>>({}), ask = (by: string) => {
    if (source[by]) return setSource(({ [by]: _, ...rest }) => rest); setSource(s => ({ ...s, [by]: 'asking' }))
    const [cls, ...rest] = by.split('.'), q = by.startsWith('visual:') ? `visual=${encodeURIComponent(by.slice(7))}` : `class=${encodeURIComponent(cls)}&name=${encodeURIComponent(rest.join('.'))}`
    void fetch(`/source?${q}&t=${link.ticket}`).then(r => r.ok ? r.json() : 'none').then(x => setSource(s => ({ ...s, [by]: x })), () => setSource(s => ({ ...s, [by]: 'none' })))
  }

  const state = bad ? 'stopped: it went wrong' : making ? 'waiting for what it reads' : !about ? 'reading how it is set up' : how === 'live' ? 'drawn live' : how === 'kept' ? 'shown from what was kept' : how === 'run' && slow === 'asks' ? `needs the graphics card${film ? ': the repository\'s own film of it' : ''}` : how === 'run' ? `${at.made} of ${frames} frames made on the ${slow ? 'processor' : 'graphics card'}${at.seconds ? `, ${Math.round(at.seconds)} s` : ''}` : ''
  now.current = { says, bad, palette, docs, state }
  const waiting = at.at === 0 && how !== 'live'
  const fields = (all: Field[], into: 'setup' | 'how' | 'painter') => <div className="fields">{all.map(f => { const now = params[into]?.[f.name] ?? f.value, changed = now !== f.given, put = (x: Value_) => set({ ...params, [into]: clean({ ...params[into], [f.name]: x === f.given ? undefined : x }) })
    return <label key={f.name} className={`row${changed ? ' changed' : ''}`} title={`${docs[f.name] ?? ''}${changed ? `\nThe repository has ${String(f.given)}` : ''}`}><span className="named"><span className="mono">{f.name}</span>{docs[f.name] && <small>{docs[f.name].length > 110 ? docs[f.name].slice(0, 108) + '…' : docs[f.name]}</small>}</span>{typeof f.given === 'boolean' ? <input type="checkbox" checked={!!now} disabled={!link.may.edit} onChange={e => put(e.target.checked)} /> : typeof f.given === 'number' ? <Num value={Number(now)} step={Number.isInteger(f.given) ? 1 : Math.abs(f.given) / 10 || .1} set={put} /> : <small className="mono">{String(now)}</small>}</label> })}</div>
  const swatch = (c: string, given: string, put: (x: string | undefined) => void, label: string) => <label key={label} className={`row swatched${c !== given ? ' changed' : ''}`}><input type="color" value={toHex(c)} disabled={!link.may.edit} onChange={e => put(e.target.value === toHex(given) ? undefined : e.target.value)} /><span className="mono">{label}</span></label>
  return <>
    {/* The world itself: what is drawn here is the picture, as it is rendered. */}
    <section className={`stage tool-${tool}`} hidden={!shown} style={{ left: room.left, right: room.right }} aria-label={`${name}, ${state}`} onWheel={wheel}>
      <canvas key={round} ref={canvas} aria-label={about?.what || name} style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.k})` }} onPointerDown={down} onPointerMove={moved} onPointerUp={up} onContextMenu={menu} onDoubleClick={() => setZoom({ k: 1, x: 0, y: 0 })} />
      {slow === 'asks' && <>{film && <video className="film" src={`/recordings/${encodeURIComponent(of.id)}/animation.webm?t=${link.ticket}`} autoPlay loop muted playsInline controls aria-label={`${name}, as the repository filmed it`} />}<div className="no-run panel"><p>{film ? plain ? 'The repository\'s own film of this, as this browser gives no graphics card to run it on.' : 'The repository\'s own film of this. What was changed here is not in it: that has to be run, and this browser gives no graphics card for it.' : 'This has to be run, and this browser gives no graphics card for it.'}</p><Button small title="The same medium, on the processor: a frame of it can take a quarter of an hour" act={() => { setSlow('anyway'); other.current?.postMessage({ anyway: true } satisfies In) }}>Run it on the processor anyway</Button></div></>}
      {/* The same picture as the repository last drew it, faint, until it is drawn here: only where nothing of it was changed. */}
      {(waiting || making) && !bad && plain && !of.look && slow !== 'asks' && <img className="poster" alt="" src={`/recordings/${encodeURIComponent(of.id)}/snapshot.png?t=${link.ticket}`} onError={e => { e.currentTarget.hidden = true }} />}
      {waiting && !making && slow !== 'asks' && <span className="wait">{bad ? '' : !about ? `${plain && !of.look ? 'The repository\'s still, while it is set up here: ' : 'Setting up '}${name}` : how === 'run' ? at.made ? '' : says || 'Laying it out on the graphics card' : how === 'kept' ? 'Reading what was kept' : 'Drawing'}<i className="dots" /></span>}
      {making ? <div className="wait making panel">
        <b>{name} reads what is not made yet</b>
        <ol>{making.jobs.map((j, i) => <li key={i} className={i < making.at ? 'done' : i === making.at ? 'now' : ''}>{named(j)}{i === making.at && !making.failed && link.may.edit ? <i className="dots" /> : null}</li>)}</ol>
        {making.failed && /WebGPU|no adapter/.test(making.failed) ? <><p>This is made on the graphics card, and this browser does not give the page one.</p>{film && <video className="film" src={`/recordings/${encodeURIComponent(of.id)}/animation.webm?t=${link.ticket}`} autoPlay loop muted playsInline controls aria-label={`${name}, as the repository filmed it`} />}<p className="note">{film ? 'Above, the repository\'s own film of it. ' : ''}Open it in a browser that has the card (Chrome with Vulkan switched on, or npm run open) to make it here.</p></> : making.failed ? <p className="bad">{making.failed}</p> : !link.may.edit ? <p>Only someone who may edit this session can make it.</p> : <p className="says">{making.says || 'Starting'}</p>}
        <small>Made in this browser and kept on the server, so it is made once.</small>
      </div> : bad && <p className="bad panel">{bad}</p>}
    {/* What was chosen, outlined where it is drawn now; the dial of what can be done with what is under the pointer. */}
    {shown && sel && about && (() => { const c = corners(sel); if (!c) return null; const pts = c.map(([x, y]) => onStage(x, y)); return <svg className="chosen-outline" aria-hidden><polygon points={pts.map(p => `${p.x},${p.y}`).join(' ')} /><text x={pts[0].x + 4} y={pts[0].y - 6}>{nameOfLayer(sel)}</text></svg> })()}
    {shown && dial && createPortal(<Dial at={{ x: dial.x + (canvas.current?.closest('.stage')?.getBoundingClientRect().left ?? 0), y: dial.y + (canvas.current?.closest('.stage')?.getBoundingClientRect().top ?? 0) }} title={dial.id ? nameOfLayer(dial.id) : 'Nothing is drawn here'} items={dial.id && link.may.edit ? dialItems(dial.id) : [{ icon: 'words', name: 'Add words here', act: () => add('words') }, { icon: 'ring', name: 'Add a ring', act: () => add('ring') }, { icon: 'arrow', name: 'Add an arrow', act: () => add('arrow') }, { icon: 'box', name: 'Add a box', act: () => add('box') }]} close={() => setDial(null)} />, document.body)}
    </section>
    {shown && <div className="bottom"><div className="time panel">
      <Button icon="start" title="From the start" act={() => send({ again: true })} /><Button icon={playing ? 'stop' : 'play'} title={playing ? 'Stop' : 'Play'} on={playing} act={() => { setPlaying(!playing); send({ play: !playing }) }} />
      <div className="line"><input type="range" min={0} max={Math.max(1, frames)} value={at.at} readOnly aria-label="Frame" />{how === 'run' && frames > 0 && <i className="made" style={{ width: `${at.made / frames * 100}%` }} title={`${at.made} of ${frames} frames made`} />}</div>
      <span className="now"><b>{at.at}</b><small>{frames > 1 ? `of ${frames}` : 'drawn'}</small></span>
      <label className="speed" title="Frames a second"><input type="range" min={2} max={60} value={speed} aria-label="Frames a second" onChange={e => { setSpeed(+e.target.value); send({ speed: +e.target.value }) }} /><small>{speed} a second</small></label>
    </div><p className={`says${how === 'kept' ? ' good' : ''}`}><b>{name}</b> · {state}{how === 'run' && slow !== 'asks' && at.made < frames ? '. Kept once all of it is made, then shown at once' : ''}</p>{toolBar}</div>}

    {places.flow && createPortal(<div className="flow">
      <header className="flow-head"><b>{name}</b><small>{about?.what || ''}</small><small className={`state${bad ? ' bad' : ''}`}>{state}</small></header>
      {/* Where it comes from: what it reads, and the bodies it is run with. */}
      {(about?.reads?.length || about?.bodies?.length) ? <Stage name="From" icon="from">
        {sourcesOf(link.graph, link.id).map(([k, b]) => <PictureBodyTile key={k} link={link} k={k} s={b as never} on={sel === `@body:${k}`} act={() => setSel(sel === `@body:${k}` ? null : `@body:${k}`)} />)}
        {(about?.reads ?? []).map(r => <Tile key={r} icon="data" name={r} sub="numbers it reads: open them here" on={sel === `@data:${r}`} act={() => setSel(sel === `@data:${r}` ? null : `@data:${r}`)}><Data link={link} open={r} opened={x => { if (!x) setSel(null) }} /></Tile>)}
      </Stage> : null}
      {/* How it is run, or what its painter is given. */}
      {about && (run ? <Stage name="Run" icon="run"><Tile icon="run" name="The run" sub={`${params.frames ?? frames} frames${how === 'kept' ? ', kept' : ''}`} on={sel === '@run'} act={() => setSel(sel === '@run' ? null : '@run')} changed={!!(params.setup || params.how || params.frames || params.mass)}>
          <p className="sentence">Runs for <Scrub value={params.frames ?? frames} min={1} max={4000} set={x => set({ ...params, frames: x === frames ? undefined : x })} label="frames" /> with every mass times <Scrub value={params.mass ?? 1} min={.01} max={100} step={.05} set={x => set({ ...params, mass: x === 1 ? undefined : x })} /></p>
          {fields(about.setup.filter(f => f.name !== 'RUN'), 'setup')}<h5>The medium's switches</h5>{fields(about.how, 'how')}
          {!plain && <Button small title="As the repository has it" act={() => about.bodies ? seed(about.bodies, true) : set({})}>As the repository has it</Button>}
        </Tile></Stage>
        : about.painting?.length ? <Stage name="Painted from" icon="paint"><Tile icon="paint" name="What it is given" sub={`${about.painting.length} settings`} on={sel === '@painter'} act={() => setSel(sel === '@painter' ? null : '@painter')} changed={!!params.painter}>{fields(about.painting, 'painter')}</Tile></Stage> : null)}
      {/* What it is painted as: its layers, the topmost first, as the worker found them. */}
      <Stage name="Painted as" icon="paint" aside={link.may.edit && <span className="adds">{(['words', 'ring', 'arrow', 'box'] as const).map(k => <button type="button" key={k} title={`Add ${k === 'words' ? 'words' : `a ${k}`}`} onClick={() => add(k)}><Icon of={k} size={14} /></button>)}</span>}>
        {palette && Object.keys(palette.statics).length > 0 && <Tile icon="colour" name="Its colours" sub={`${Object.keys(palette.statics).length} named in its Ray`} on={sel === '@colours'} act={() => setSel(sel === '@colours' ? null : '@colours')} changed={!!Object.keys(look.statics ?? {}).length}>
          <div className="fields">{Object.entries(palette.statics).map(([k, c]) => swatch(look.statics?.[k] ?? c, c, x => paint({ ...look, statics: clean({ ...look.statics, [k]: x }) as Record<string, string> }), k))}</div></Tile>}
        {!layers.length && <p className="note">{about ? 'Its layers are found on the first frame it draws.' : 'Setting it up.'}</p>}
        {[...layers].reverse().map(l => { const e = lookOf(l.id), a = look.added?.find(x => x.id === l.id), hits = chosenHits.current.filter(h => h.layer === l.id)
          return <Tile key={l.id} thumb={l.thumb} name={l.name} sub={e.hide ? 'hidden' : `${l.ops.toLocaleString('en')} drawn${e.blend ? ` · ${BLENDS.find(b => b[0] === e.blend)?.[1]}` : ''}`} on={sel === l.id} faded={e.hide} changed={!!Object.keys(e).length}
            act={() => setSel(sel === l.id ? null : l.id)} drag={link.may.edit ? { id: l.id, onDrop: from => { const ids = order().filter(x => x !== from), at = ids.indexOf(l.id); ids.splice(at + 1, 0, from); restack(ids, `moved ${nameOfLayer(from)} above ${l.name}`) } } : undefined}
            side={<><button type="button" className="eye" title={e.hide ? 'Show it' : 'Hide it'} disabled={!link.may.edit} onClick={() => put(l.id, { hide: !e.hide || undefined }, `${e.hide ? 'showed' : 'hid'} ${l.name}`)}><Icon of={e.hide ? 'hide' : 'eye'} size={15} /></button><Seen value={e.alpha ?? 1} live={x => moveTo(withLayer(l.id, { alpha: x === 1 ? undefined : x }))} set={x => put(l.id, { alpha: x === 1 ? undefined : x }, `faded ${l.name}`)} /></>}>
            {a && <p className="sentence">{a.kind === 'words' && <input className="words" value={a.text ?? ''} onChange={ev => changeAdded(a.id, { text: ev.target.value })} onBlur={() => keepLook(look, 'wrote words')} />} <span className="swatched"><input type="color" value={toHex(a.colour)} onChange={ev => changeAdded(a.id, { colour: ev.target.value }, 'coloured what was added')} /></span> size <Scrub value={a.size} min={2} max={2000} set={x => changeAdded(a.id, { size: x }, 'resized what was added')} live={x => changeAdded(a.id, { size: x })} />{a.kind !== 'words' && <> line <Scrub value={a.width ?? 3} min={.5} max={60} step={.5} set={x => changeAdded(a.id, { width: x }, 'changed a line')} /></>} <button type="button" className="link" onClick={() => dropAdded(a.id)}>take it out</button></p>}
            {!a && <Styled l={l} e={e} kind={kindOfLayer(l.id)} may={link.may.edit} swaps={look.swaps ?? {}} put={(x, says) => put(l.id, x, says)} live={x => moveTo(withLayer(l.id, x))} pick={pick} withLayer={withLayer} everywhere={recolour} />}
            {mark && mark.layer === l.id && (() => { const m = e.marks?.[mark.n] ?? {}; return <div className="one-mark"><b>This one</b> <small>{mark.op.replace(/^the words .*/, 'words')}</small>
              <p className="sentence"><button type="button" className="swatch-button" title="Its colour, by itself" style={{ background: m.colour ?? l.colours[0] ?? '#fff' }} disabled={!link.may.edit} onClick={() => pick(m.colour ?? l.colours[0] ?? '#ffffff', c => withMark(mark, { colour: c }), 'coloured one thing')} /> moved <Scrub value={m.dx ?? 0} set={x => keepLook(withMark(mark, { dx: x || undefined }), 'moved one thing')} live={x => moveTo(withMark(mark, { dx: x }))} />, <Scrub value={m.dy ?? 0} set={x => keepLook(withMark(mark, { dy: x || undefined }), 'moved one thing')} live={x => moveTo(withMark(mark, { dy: x }))} />
                {mark.text !== undefined && <> says <input className="words" defaultValue={e.words?.[mark.text] ?? mark.text} key={mark.text} onBlur={ev => { const t = ev.target.value; if (t !== (e.words?.[mark.text!] ?? mark.text)) put(l.id, { words: tidy({ ...e.words, [mark.text!]: t === mark.text ? undefined : t }) as Record<string, string> }, 'wrote other words') }} /></>}
                {' '}<button type="button" className="link" onClick={() => keepLook(withMark(mark, { hide: !m.hide || undefined }), m.hide ? 'put one thing back' : 'took one thing out')}>{m.hide ? 'put it back' : 'take it out'}</button>{Object.keys(m).length > 0 && <> · <button type="button" className="link" onClick={() => keepLook(withMark(mark, { dx: undefined, dy: undefined, hide: undefined, colour: undefined }), 'put one thing back as it was')}>as it was</button></>}</p></div> })()}
            <p className="sentence">Moved <Scrub value={e.dx ?? 0} set={x => put(l.id, { dx: x || undefined }, `moved ${l.name}`)} live={x => moveTo(withLayer(l.id, { dx: x }))} />, <Scrub value={e.dy ?? 0} set={x => put(l.id, { dy: x || undefined }, `moved ${l.name}`)} live={x => moveTo(withLayer(l.id, { dy: x }))} /> · <Scrub value={Math.round((e.scale ?? 1) * 100)} min={5} max={2000} fmt={x => `${x}%`} set={x => put(l.id, { scale: x === 100 ? undefined : x / 100 }, `resized ${l.name}`)} live={x => moveTo(withLayer(l.id, { scale: x / 100 }))} /> as large · turned <Scrub value={Math.round((e.turn ?? 0) * 180 / Math.PI)} min={-360} max={360} fmt={x => `${x}°`} set={x => put(l.id, { turn: x ? x * Math.PI / 180 : undefined }, `turned ${l.name}`)} live={x => moveTo(withLayer(l.id, { turn: x * Math.PI / 180 }))} /></p>
            <p className="sentence">Blended: {BLENDS.map(([b, says]) => <button type="button" key={says} className={`chip${e.blend === b ? ' on' : ''}`} disabled={!link.may.edit} onClick={() => put(l.id, { blend: b }, `blended ${l.name}`)}>{says}</button>)}</p>
            <p className="hint">{mark && mark.layer === l.id ? 'Drag: moves this one · click elsewhere in it: another · Esc: the whole layer' : 'On the picture: drag it · wheel: larger or smaller · shift+wheel: turn · alt+wheel: see through · click it again: one thing of it · right click: more'}</p>
            {hits.length > 0 && <HitsOf hits={hits} docs={docs} about={about} palette={palette} look={look} params={params} fields={fields} paint={paint} link={link} source={source} ask={ask} />}
            {l.by && <span className="by"><small>drawn by</small> <button type="button" className={`link mono${source[`${l.by}`] ? ' on' : ''}`} onClick={() => ask(l.by!)}>{l.by}</button>{source[l.by] && <Code by={l.by} source={source} ask={ask} shown />}</span>}
          </Tile> })}
      </Stage>
      {link.may.edit && <Describe link={link} kind="picture" of={of.id} small="Say what it should be like" />}
      {link.here && <p className="kept" title="Every change is written into the repository at once, next to the picture's Ray; the Ray itself is the seed and stays as it is. Generating the pictures applies it."><Icon of="save" size={12} />{keptAt ? <>Kept beside its Ray: <code>{keptAt.split('/').slice(-2).join('/')}</code></> : 'Each change is kept beside its Ray, the Ray stays the seed'}{keptAt && <button type="button" className="link" title="Record its film and still again in the repository, with what was changed (in the project's jobs)" onClick={() => void link.ask('repo_start', { what: 'visuals', names: [of.id] }).then(() => link.tell(`Generating ${of.id}: see Project › Run`)).catch((e: Error) => link.tell(e.message))}>generate it</button>}</p>}
      <footer className="flow-foot"><button type="button" className="link" onClick={() => ask(`visual:${of.id}`)}>where it is declared</button>{source[`visual:${of.id}`] && <Code by={`visual:${of.id}`} source={source} ask={ask} shown />}<span className="chips"><button type="button" className="chip" onClick={() => send({ picture: 'png' })} disabled={!about}>this frame, as a picture</button>{film && <a className="chip" href={`/recordings/${encodeURIComponent(of.id)}/animation.webm?t=${link.ticket}`} download={`${of.id}.webm`}>the repository's film of it</a>}</span></footer>
    </div>, places.flow)}
  </>
}
type Source = { file: string, line: number, text: string, by?: { cls: string, name: string, file: string, line: number, text: string } }
/** A method as the repository writes it in Ray, and where. */
function Code({ by, source, ask, shown }: { by: string, source: Record<string, Source | 'none' | 'asking'>, ask: (by: string) => void, shown?: boolean }) {
  const s = source[by]; if (!s) return shown ? null : <button type="button" className="link" onClick={() => ask(by)}>Its Ray</button>
  if (s === 'asking') return <p className="note">Looking for it…</p>; if (s === 'none') return <p className="note">{by} is not written in this repository's Ray: it is the editor's own, or the language's.</p>
  return <div className="code"><small className="mono">{s.file}:{s.line}</small><pre>{s.text}</pre>{s.by && <><small className="mono">{s.by.cls}.{s.by.name} · {s.by.file}:{s.by.line}</small><pre>{s.by.text}</pre></>}</div>
}
const clean = <T extends object>(x: T): T => Object.fromEntries(Object.entries(x).filter(([k, v]) => v !== undefined && k !== 'bodies' && !(v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length))) as T

/**
 * WHAT IS HERE, AND HOW IT IS CHANGED: everything drawn where the picture was clicked, each with what it is drawn from. Its
 * colour, where that is one of the picture's own; the body it is, where its colour is a body's; and every setting read while it
 * was drawn. Changed here, it is drawn or run again with it, as from any panel. The methods that drew it are there to read.
 */
function HitsOf({ docs, hits, about, palette, look, params, fields, paint, link, source, ask }: {
  docs: Record<string, string>, hits: Hit[], about: About | null, palette: Palette | null, look?: Look, params: Params,
  fields: (all: Field[], into: 'setup' | 'how' | 'painter') => React.ReactNode, paint: (l: Look | undefined) => void, link: Link, source: Record<string, Source | 'none' | 'asking'>, ask: (by: string) => void
}) {
  const [open, setOpen] = useState<number | null>(null), hex = (c: string) => toHex(c).toLowerCase()
  const statics = Object.entries(palette?.statics ?? {}).map(([k, c]) => [k, look?.statics?.[k] || c, c] as const), colours = (palette?.colours ?? []).map((c, i) => look?.colours?.[i] || c)
  const g = link.graph, id = link.id, sources = g.children(`${id}/sources`)
  return <div className="here">
    {<ol className="hits">{hits.slice(0, 6).map((h, i) => {
        const named = h.colour.startsWith('a ') ? undefined : statics.find(([, now]) => hex(now) === hex(h.colour)), body = h.colour.startsWith('a ') ? -1 : colours.findIndex(c => c && hex(c) === hex(h.colour))
        const setup = (about?.setup ?? []).filter(f => h.reads?.includes(`setup.${f.name}`) && f.name !== 'RUN'), painting = (about?.painting ?? []).filter(f => h.reads?.includes(`painter.${f.name}`))
        const at_ = body >= 0 ? `${id}/sources/${sources[body]}` : '', b = body >= 0 && sources[body] ? g.at(at_).one?.value as { mass?: number, moves?: boolean, name?: string } | undefined : undefined
        const put = (k: string, v: unknown) => link.done(`changed ${b?.name ?? 'a body'}`, g.set(at_, { ...b, [k]: v } as never))
        return <li key={i}>
          <div className="row"><span className="swatch" style={{ background: h.colour.startsWith('a ') ? 'transparent' : h.colour, opacity: Math.max(.25, h.alpha) }} /><b>{h.op}</b></div>
          {named && <label className="row swatched"><input type="color" value={toHex(named[1])} disabled={!link.may.edit} onChange={e => paint({ ...look, statics: { ...look?.statics, [named[0]]: e.target.value } })} /><span>its colour, <span className="mono">{named[0]}</span>, wherever it is used</span></label>}
          {!named && body < 0 && h.given && <label className="row swatched"><input type="color" value={look?.swaps?.[h.given] ?? h.given} disabled={!link.may.edit} onChange={e => paint({ ...look, swaps: { ...look?.swaps, [h.given!]: e.target.value } })} /><span>its colour, wherever it is drawn with</span></label>}
          {body >= 0 && <><label className="row swatched"><input type="color" value={toHex(colours[body])} disabled={!link.may.edit} onChange={e => { const cs = [...(look?.colours ?? [])]; cs[body] = e.target.value; paint({ ...look, colours: cs }) }} /><span>{b?.name ?? `body ${body + 1}`}'s colour</span></label>
            {b && <div className="fields"><label className="row"><span>its mass</span><Num value={b.mass ?? 1} min={1} max={100000} set={x => put('mass', x)} /></label><label className="row"><span>let go</span><input type="checkbox" checked={!!b.moves} disabled={!link.may.edit} onChange={e => put('moves', e.target.checked)} /></label></div>}</>}
          {h.values && <div className="values">{Object.entries(h.values).filter(([k]) => k !== 'marks').map(([k, v]) => <div key={k} className="row" title={docs[k] ?? ''}><span className="mono">{k}</span><b>{+v.toPrecision(4)}</b><small className="dim">{docs[k] ?? ''}</small></div>)}</div>}
          {setup.length > 0 && <><small className="dim">drawn from</small>{fields(setup, 'setup')}</>}
          {painting.length > 0 && <><small className="dim">drawn from</small>{fields(painting, 'painter')}</>}
          {!named && body < 0 && !h.given && !setup.length && !painting.length && !h.values && <p className="note">Its colour is worked out from what was run{about?.runs ? ' (what each place holds, frame by frame)' : ''}: change what it is run with, or the colours it is mixed from, below the picture{params.setup ? '' : ''}.</p>}
          <button type="button" className="link dim" onClick={() => setOpen(open === i ? null : i)}>{open === i ? 'less' : 'how it is drawn'}</button>
          {open === i && <span className="by">{h.by.map(x => <button type="button" key={x} className={`link mono${source[x] ? ' on' : ''}`} title="Its Ray" onClick={() => ask(x)}>{x}</button>)}{h.by.filter(x => source[x]).map(x => <Code key={x} by={x} source={source} ask={ask} shown />)}</span>}
        </li>
      })}</ol>}
  </div>
}
/** A layer's changes, without what says nothing: no move, no turn, as large, all seen, blended as it is, shown. */
const tidy = (l: LayerLook): LayerLook => Object.fromEntries(Object.entries(l).filter(([k, v]) => v !== undefined && !(k === 'dx' && !v) && !(k === 'dy' && !v) && !(k === 'turn' && !v) && !(k === 'scale' && v === 1) && !(k === 'alpha' && v === 1) && !(k === 'hide' && !v))) as LayerLook

/*
 * HOW A LAYER IS DRAWN, as what it is: its colours (here, or everywhere it is drawn with), all of it in one colour, a glow; and by
 * what kind of thing it draws, only what that has: a line its width and dashes, a dot its size, words their size, typeface and
 * what they say. Every number is dragged sideways (Scrub); nothing is offered that the layer does not have.
 */
function Styled({ l, e, kind, may, swaps, put, live, pick, withLayer, everywhere }: { l: Layer, e: LayerLook, kind: string, may: boolean, swaps: Record<string, string>, put: (x: Partial<LayerLook>, says: string) => void, live: (x: Partial<LayerLook>) => void, pick: (from: string, live: (c: string) => Look, says: string) => void, withLayer: (id: string, x: Partial<LayerLook>) => Look, everywhere: (c: string) => void }) {
  const lined = ['lines', 'circles', 'boxes', 'shapes'].includes(kind), dotted = kind === 'dots', worded = kind === 'words', times = (x: number) => `×${x.toFixed(x < 1 ? 2 : 1)}`
  const FONTS: [string | undefined, string][] = [[undefined, 'as it is'], ['ui-serif, Georgia, serif', 'serif'], ['ui-sans-serif, system-ui, sans-serif', 'sans'], ['ui-monospace, monospace', 'mono']]
  return <>
    {l.colours.length > 0 && <p className="sentence">Drawn in {l.colours.map(c => { const now = e.colours?.[c] ?? e.tint ?? swaps[c] ?? c; return <button type="button" key={c} className={`swatch-button${e.colours?.[c] ? ' changed' : ''}`} title={`${c}${now !== c ? `, drawn as ${now}` : ''}. Click: here only · alt+click: wherever it is drawn with`} style={{ background: now }} disabled={!may} onClick={ev => ev.altKey ? everywhere(c) : pick(now, x => withLayer(l.id, { colours: { ...e.colours, [c]: x } }), `coloured ${l.name}`)} /> })}
      {' '}· all in one <button type="button" className={`swatch-button tint${e.tint ? ' changed' : ''}`} title="All of it in one colour, as see-through as each part was" style={{ background: e.tint ?? 'transparent' }} disabled={!may} onClick={() => pick(e.tint ?? l.colours[0] ?? '#ffffff', x => withLayer(l.id, { tint: x }), `coloured all of ${l.name}`)} />{(e.tint || e.colours) && <button type="button" className="link" disabled={!may} onClick={() => put({ tint: undefined, colours: undefined }, `gave ${l.name} its colours back`)}>its own</button>}</p>}
    <p className="sentence">
      {lined && <>lines <Scrub value={e.width ?? 1} min={.1} max={20} step={.05} fmt={times} set={x => put({ width: x === 1 ? undefined : x }, `widened ${l.name}`)} live={x => live({ width: x })} /> <button type="button" className={`chip${e.dash ? ' on' : ''}`} disabled={!may} onClick={() => put({ dash: e.dash ? undefined : [8, 6] }, e.dash ? `drew ${l.name} whole` : `dashed ${l.name}`)}>dashed</button> · </>}
      {dotted && <>each <Scrub value={e.size ?? 1} min={.1} max={20} step={.05} fmt={times} set={x => put({ size: x === 1 ? undefined : x }, `resized the dots of ${l.name}`)} live={x => live({ size: x })} /> as large · </>}
      {worded && <>words <Scrub value={e.text ?? 1} min={.2} max={10} step={.05} fmt={times} set={x => put({ text: x === 1 ? undefined : x }, `resized the words of ${l.name}`)} live={x => live({ text: x })} /> · </>}
      glow <Scrub value={e.glow ?? 0} min={0} max={80} step={1} fmt={x => x ? `${x}px` : 'none'} set={x => put({ glow: x || undefined }, x ? `made ${l.name} glow` : `took the glow off ${l.name}`)} live={x => live({ glow: x })} /></p>
    {worded && <p className="sentence">In {FONTS.map(([f, says]) => <button type="button" key={says} className={`chip${e.font === f ? ' on' : ''}`} disabled={!may} onClick={() => put({ font: f }, `wrote ${l.name} in ${says}`)}>{says}</button>)}</p>}
    {worded && (l.texts?.length ?? 0) > 0 && <div className="words-list">{l.texts!.slice(0, 24).map(t => <input key={t} className="words" defaultValue={e.words?.[t] ?? t} title={`It says "${t}"`} disabled={!may} onBlur={ev => { const x = ev.target.value; if (x !== (e.words?.[t] ?? t)) put({ words: tidy({ ...e.words, [t]: x === t ? undefined : x }) as Record<string, string> }, `wrote "${x}" for "${t}"`) }} onKeyDown={ev => { if (ev.key === 'Enter') (ev.target as HTMLInputElement).blur() }} />)}</div>}
  </>
}

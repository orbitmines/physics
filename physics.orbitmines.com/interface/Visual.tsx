// One of this repository's pictures, as it is made: run here on the graphics card where it is a run, shown from what was
// kept where the same parameters were run before, and painted live where it is drawn off the rules or measurements.
import { useEffect, useRef, useState } from 'react'
import type { Value } from '../ray/Graph.ts'
type Value_ = Val
import { laid, thrown } from '../session/Laid.ts'
import { LOOK, clockOf, rulesOf, theoryOf } from '../session/Session.ts'
import { params as older, seeded, type Seed, type About, type Field, type Hit, type In, type Look, type Out, type Palette, type Params, type Placed, type Shown, type Value as Val } from '../session/Picture.ts'
import { createPortal } from 'react-dom'
import { Button, Check, Num, save } from './parts.tsx'
import type { Link } from './Link.ts'
import { NAMED } from '../session/Presets.ts'
import { make, named, plan, type Job } from './Making.ts'

/** A colour as an input of colour takes it: #rrggbb. */
const toHex = (c: string) => { if (/^#[0-9a-f]{6}$/i.test(c)) return c; if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + [...c.slice(1)].map(x => x + x).join(''); const m = c.match(/\d+/g); return m && m.length >= 3 ? '#' + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join('') : '#000000' }
export function Visual({ link, of, film, room, shown, tool, open, toolBar }: { link: Link, of: Shown, film?: boolean, room: { left: number, right: number }, shown: boolean, tool: string, open: (panel: string) => void, toolBar: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null), worker = useRef<Worker | null>(null), [about, setAbout] = useState<About | null>(null), [at, setAt] = useState({ at: 0, made: 0, seconds: 0 }), [says, setSays] = useState(''), [slow, setSlow] = useState<'' | 'asks' | 'anyway'>(''), other = useRef<Worker | undefined>(undefined), [bad, setBad] = useState(''), [how, setHow] = useState<'kept' | 'run' | 'live' | ''>(''), [playing, setPlaying] = useState(true), [speed, setSpeed] = useState(24), [kept, setKept] = useState(false)
  const [round, setRound] = useState(0), [making, setMaking] = useState<{ jobs: Job[], at: number, says: string, failed?: string } | null>(null), needed = useRef<{ ids: string[], said: string } | null>(null)
  const [palette, setPalette] = useState<Palette | null>(null), [inspected, setInspected] = useState<{ frame: number, hits: Hit[] } | null>(null)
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
    }
    w.postMessage({ open: { id: of.id, canvas: off, params, look: of.look, fetch: location.origin, ticket: link.ticket } } satisfies In, [off])
    return () => { gone = true; w.terminate(); runner?.terminate() }
  }, [round])
  const latest = useRef<About | null>(null); latest.current = about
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
  const paint = (look: Look | undefined) => link.done(`coloured ${name}`, link.graph.set(`${link.id}/visual`, { id: of.id, seeded: of.seeded, params: clean(params), ...(look ? { look } : {}) } as unknown as Value))
  useEffect(() => { send({ look: of.look ?? {} }) }, [JSON.stringify(of.look)])
  // What a model asks of it: how it is set up, once that is known, and what is seen.
  const now = useRef({ says, bad, palette, docs, state: '' }), shot = useRef<((x: string) => void) | null>(null)
  useEffect(() => {
    if (!shown) return; const was = { about: link.about, picture: link.picture }
    link.about = async () => { for (let i = 0; i < 100 && !latest.current; i++) await new Promise(r => setTimeout(r, 100)); const a = latest.current; if (!a) return null; const { seeds: _, ...rest } = a, n = now.current; return { ...rest, state: n.state, says: n.says, failed: n.bad, palette: n.palette, docs: n.docs } }
    link.picture = () => new Promise(r => { shot.current?.(''); shot.current = r; send({ picture: 'png' }) }); return () => { Object.assign(link, was) }
  }, [shown, link])
  // Its parts of the editor's own panels: looked for on every drawing, as a panel's place for them comes and goes with the panel.
  const [places, setPlaces] = useState<Record<string, Element | null>>({})
  useEffect(() => { const now = Object.fromEntries(['look', 'run', 'made'].map(k => [k, document.getElementById(`picture-${k}`)])); if (Object.keys(now).some(k => now[k] !== places[k])) setPlaces(now) })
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

  // ---- Looking at it, and asking what is where: the same tools as for the world ----
  const [zoom, setZoom] = useState({ k: 1, x: 0, y: 0 }), drag = useRef<{ x: number, y: number, zx: number, zy: number } | null>(null)
  /** Where on the picture, in its own pixels, the pointer is. */
  const where = (e: { clientX: number, clientY: number }) => { const c = canvas.current!, r = c.getBoundingClientRect(), W = about?.width ?? c.width, H = about?.height ?? c.height, s = Math.min(r.width / W, r.height / H); return { x: (e.clientX - r.left - (r.width - W * s) / 2) / s, y: (e.clientY - r.top - (r.height - H * s) / 2) / s } }
  // A click is a question, what is this and how is it changed, answered where it was asked; a drag moves the picture.
  const [here, setHere] = useState<{ x: number, y: number } | null>(null)
  const down = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, zx: zoom.x, zy: zoom.y }; (e.target as Element).setPointerCapture(e.pointerId) }
  const up = (e: React.PointerEvent) => {
    const d = drag.current; drag.current = null; if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4) return
    const p = where(e); if (!about || p.x < 0 || p.y < 0 || p.x > about.width || p.y > about.height) return setHere(null)
    const r = (e.currentTarget as Element).closest('.stage')!.getBoundingClientRect(); setInspected(null); setHere({ x: e.clientX - r.left, y: e.clientY - r.top }); send({ inspect: p })
  }
  const moved = (e: React.PointerEvent) => { const d = drag.current; if (d) setZoom(z => ({ ...z, x: d.zx + e.clientX - d.x, y: d.zy + e.clientY - d.y })) }
  const wheel = (e: React.WheelEvent) => setZoom(z => { const k = Math.min(16, Math.max(1, z.k * Math.exp(-e.deltaY / 400))); return k === 1 ? { k: 1, x: 0, y: 0 } : { ...z, k } })
  const [source, setSource] = useState<Record<string, Source | 'none' | 'asking'>>({}), ask = (by: string) => {
    if (source[by]) return setSource(({ [by]: _, ...rest }) => rest); setSource(s => ({ ...s, [by]: 'asking' }))
    const [cls, ...rest] = by.split('.'), q = by.startsWith('visual:') ? `visual=${encodeURIComponent(by.slice(7))}` : `class=${encodeURIComponent(cls)}&name=${encodeURIComponent(rest.join('.'))}`
    void fetch(`/source?${q}&t=${link.ticket}`).then(r => r.ok ? r.json() : 'none').then(x => setSource(s => ({ ...s, [by]: x })), () => setSource(s => ({ ...s, [by]: 'none' })))
  }
  useEffect(() => { if (places.made && !source[`visual:${of.id}`]) ask(`visual:${of.id}`) }, [places.made])

  const state = bad ? 'stopped: it went wrong' : making ? 'waiting for what it reads' : !about ? 'reading how it is set up' : how === 'live' ? 'drawn live' : how === 'kept' ? 'shown from what was kept' : how === 'run' && slow === 'asks' ? `needs the graphics card${film ? ': the repository\'s own film of it' : ''}` : how === 'run' ? `${at.made} of ${frames} frames made on the ${slow ? 'processor' : 'graphics card'}${at.seconds ? `, ${Math.round(at.seconds)} s` : ''}` : ''
  now.current = { says, bad, palette, docs, state }
  const waiting = at.at === 0 && how !== 'live'
  const fields = (all: Field[], into: 'setup' | 'how' | 'painter') => <div className="fields">{all.map(f => { const now = params[into]?.[f.name] ?? f.value, changed = now !== f.given, put = (x: Value_) => set({ ...params, [into]: clean({ ...params[into], [f.name]: x === f.given ? undefined : x }) })
    return <label key={f.name} className={`row${changed ? ' changed' : ''}`} title={`${docs[f.name] ?? ''}${changed ? `\nThe repository has ${String(f.given)}` : ''}`}><span className="named"><span className="mono">{f.name}</span>{docs[f.name] && <small>{docs[f.name].length > 110 ? docs[f.name].slice(0, 108) + '…' : docs[f.name]}</small>}</span>{typeof f.given === 'boolean' ? <input type="checkbox" checked={!!now} disabled={!link.may.edit} onChange={e => put(e.target.checked)} /> : typeof f.given === 'number' ? <Num value={Number(now)} step={Number.isInteger(f.given) ? 1 : Math.abs(f.given) / 10 || .1} set={put} /> : <small className="mono">{String(now)}</small>}</label> })}</div>
  const swatch = (c: string, given: string, put: (x: string | undefined) => void, label: string) => <label key={label} className={`row swatched${c !== given ? ' changed' : ''}`}><input type="color" value={toHex(c)} disabled={!link.may.edit} onChange={e => put(e.target.value === toHex(given) ? undefined : e.target.value)} /><span className="mono">{label}</span></label>
  return <>
    {/* The world itself: what is drawn here is the picture, as it is rendered. */}
    <section className={`stage tool-${tool}`} hidden={!shown} style={{ left: room.left, right: room.right }} aria-label={`${name}, ${state}`} onWheel={wheel}>
      <canvas key={round} ref={canvas} aria-label={about?.what || name} style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.k})` }} onPointerDown={down} onPointerMove={moved} onPointerUp={up} onDoubleClick={() => setZoom({ k: 1, x: 0, y: 0 })} />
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
      {here && <Here docs={docs} at={here} close={() => setHere(null)} hits={inspected?.hits} frame={inspected?.frame} about={about} palette={palette} look={of.look} params={params} fields={fields} paint={paint} link={link} source={source} ask={ask} />}
    </section>
    {shown && <div className="bottom"><div className="time panel">
      <Button icon="start" title="From the start" act={() => send({ again: true })} /><Button icon={playing ? 'stop' : 'play'} title={playing ? 'Stop' : 'Play'} on={playing} act={() => { setPlaying(!playing); send({ play: !playing }) }} />
      <div className="line"><input type="range" min={0} max={Math.max(1, frames)} value={at.at} readOnly aria-label="Frame" />{how === 'run' && frames > 0 && <i className="made" style={{ width: `${at.made / frames * 100}%` }} title={`${at.made} of ${frames} frames made`} />}</div>
      <span className="now"><b>{at.at}</b><small>{frames > 1 ? `of ${frames}` : 'drawn'}</small></span>
      <label className="speed" title="Frames a second"><input type="range" min={2} max={60} value={speed} aria-label="Frames a second" onChange={e => { setSpeed(+e.target.value); send({ speed: +e.target.value }) }} /><small>{speed} a second</small></label>
    </div><p className={`says${how === 'kept' ? ' good' : ''}`}><b>{name}</b> · {state}{how === 'run' && slow !== 'asks' && at.made < frames ? '. Kept once all of it is made, then shown at once' : ''}</p>{toolBar}</div>}

    {places.look && createPortal(<><h3>The colours it is drawn with</h3>{!palette ? <p className="note">Read off the first frame it draws.</p> : <div className="fields">
      {Object.entries(palette.statics).map(([k, c]) => swatch(of.look?.statics?.[k] ?? c, c, x => paint({ ...of.look, statics: clean({ ...of.look?.statics, [k]: x }) as Record<string, string> }), k))}
      {palette.colours.map((c, i) => swatch(of.look?.colours?.[i] || c, c, x => { const cs = [...(of.look?.colours ?? [])]; cs[i] = x ?? ''; paint({ ...of.look, colours: cs }) }, `colour ${i + 1}`))}
      {palette.drawn.map(c => swatch(of.look?.swaps?.[c] ?? c, c, x => paint({ ...of.look, swaps: clean({ ...of.look?.swaps, [c]: x }) as Record<string, string> }), c))}
      {of.look && <Button small title="As the repository has them" act={() => paint(undefined)}>As the repository has them</Button>}</div>}
      <h3>Take it with you</h3><span className="chips"><button type="button" className="chip" onClick={() => send({ picture: 'png' })} disabled={!about}>this frame, as a picture</button>{film && <a className="chip" href={`/recordings/${encodeURIComponent(of.id)}/animation.webm?t=${link.ticket}`} download={`${of.id}.webm`}>the repository's film of it</a>}</span></>, places.look)}

    {places.run && createPortal(<>{!about ? <p className="note">Reading how {name} is set up…</p> : !run ? <p className="note">{name} is drawn as it goes: there is no run to change. What it reads is under What made it.</p> : <>
      <h3>How long</h3><div className="fields"><label className={`row${params.frames ? ' changed' : ''}`}><span>frames</span><Num value={params.frames ?? frames} min={1} max={4000} set={x => set({ ...params, frames: x === frames && !params.frames ? undefined : x })} /></label><label className={`row${params.mass ? ' changed' : ''}`}><span>every mass, times</span><Num value={params.mass ?? 1} min={.01} max={100} step={.1} set={x => set({ ...params, mass: x === 1 ? undefined : x })} /></label></div>
      <h3>Its setup</h3><p className="note">Every field of the Setup it is made with. Changed, it is run again with it; what was run before with the same is shown at once.</p>{fields(about.setup.filter(f => f.name !== 'RUN'), 'setup')}
      <h3>The medium's switches</h3>{fields(about.how, 'how')}
      {!plain && <Button small title="As the repository has it" act={() => about.bodies ? seed(about.bodies, true) : set({})}>As the repository has it</Button>}</>}</>, places.run)}

    {places.made && createPortal(<><h2>What made it</h2>
      <p className="note">{about?.what || name}</p>
      <Code by={`visual:${of.id}`} source={source} ask={ask} />
      <div className="fields"><div className="row"><span>drawn by</span><button type="button" className="link mono" onClick={() => ask(`${about?.painter ?? 'FieldPainter'}.frame`)}>{about?.painter ?? '…'}</button></div>
        {source[`${about?.painter}.frame`] && <Code by={`${about?.painter}.frame`} source={source} ask={ask} shown />}
        <div className="row"><span>how</span><small>{how === 'live' ? 'drawn as it goes, here' : how === 'kept' ? 'run before with the same, read from where it was kept' : how === 'run' ? `run here, on the ${slow ? 'processor' : 'graphics card'}` : '…'}</small></div>
        {about && <div className="row"><span>set up in</span><small>{about.seconds.toFixed(1)} s</small></div>}
        {about?.layers.length ? <div className="row"><span>each frame holds</span><small>{about.layers.map(l => `${l.name} (${l.size.toLocaleString('en')})`).join(', ')}</small></div> : null}</div>
      <h3>What is drawn where</h3>{!inspected ? <p className="note">Take <b>What is this</b> (below) and click anywhere on it: what was drawn there, in which colour, and which of the repository's methods drew it, each with its Ray.</p>
        : !inspected.hits.length ? <p className="note">Nothing was drawn at that place in frame {inspected.frame}: it is the background.</p>
        : <ol className="hits">{inspected.hits.map((h, i) => <li key={i}><span className="swatch" style={{ background: h.colour.startsWith('a ') ? 'transparent' : h.colour, opacity: Math.max(.2, h.alpha) }} /><b>{h.op}</b><small>{h.colour}{h.alpha < 1 ? `, ${Math.round(h.alpha * 100)}% seen` : ''}</small>
          <span className="by">{h.by.map(b => <button type="button" key={b} className={`link mono${source[b] ? ' on' : ''}`} title="Its Ray" onClick={() => ask(b)}>{b}</button>)}</span>{h.by.filter(b => source[b]).map(b => <Code key={b} by={b} source={source} ask={ask} shown />)}</li>)}</ol>}</>, places.made)}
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
function Here({ docs, at, close, hits, frame, about, palette, look, params, fields, paint, link, source, ask }: {
  docs: Record<string, string>, at: { x: number, y: number }, close: () => void, hits?: Hit[], frame?: number, about: About | null, palette: Palette | null, look?: Look, params: Params,
  fields: (all: Field[], into: 'setup' | 'how' | 'painter') => React.ReactNode, paint: (l: Look | undefined) => void, link: Link, source: Record<string, Source | 'none' | 'asking'>, ask: (by: string) => void
}) {
  const [open, setOpen] = useState<number | null>(null), hex = (c: string) => toHex(c).toLowerCase()
  const statics = Object.entries(palette?.statics ?? {}).map(([k, c]) => [k, look?.statics?.[k] || c, c] as const), colours = (palette?.colours ?? []).map((c, i) => look?.colours?.[i] || c)
  const g = link.graph, id = link.id, sources = g.children(`${id}/sources`)
  const style = { left: Math.min(at.x + 12, (typeof window === 'undefined' ? 900 : window.innerWidth) - 760), top: Math.max(8, at.y - 20) }
  return <div className="here panel" style={style} onPointerDown={e => e.stopPropagation()}>
    <div className="row"><b>Here</b>{frame !== undefined && <small className="dim">frame {frame}</small>}<span style={{ flex: 1 }} /><button type="button" className="link" title="Close" onClick={close}>×</button></div>
    {!hits ? <p className="note">Looking<i className="dots" /></p> : !hits.length ? <p className="note">Nothing is drawn here: this is the background{statics[0] ? <> ({statics.find(([k]) => /BACK/.test(k))?.[0] ?? 'its colour'})</> : null}.</p>
      : <ol className="hits">{hits.slice(0, 6).map((h, i) => {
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

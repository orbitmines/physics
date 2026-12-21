// One of this repository's pictures, as it is made: run here on the graphics card where it is a run, shown from what was
// kept where the same parameters were run before, and painted live where it is drawn off the rules or measurements.
import { useEffect, useRef, useState } from 'react'
import type { Value } from '../ray/Graph.ts'
import { PARAMS, type In, type Out, type Params, type Shown } from '../session/Picture.ts'
import { Button, Check, Num, save } from './parts.tsx'
import type { Link } from './Link.ts'
import { NAMED } from '../session/Presets.ts'

type About = Extract<Out, { about: unknown }>['about']
export function Visual({ link, of, close, film, panel, room }: { link: Link, of: Shown, close: () => void, film?: boolean, panel: string, room: { left: number, right: number } }) {
  const canvas = useRef<HTMLCanvasElement>(null), worker = useRef<Worker | null>(null), [about, setAbout] = useState<About | null>(null), [at, setAt] = useState({ at: 0, made: 0, seconds: 0 }), [says, setSays] = useState(''), [bad, setBad] = useState(''), [how, setHow] = useState<'kept' | 'run' | 'live' | ''>(''), [playing, setPlaying] = useState(true), [speed, setSpeed] = useState(24), [kept, setKept] = useState(false)
  const params = of.params ?? {}, plain = !Object.keys(params).length, send = (x: In, t: Transferable[] = []) => worker.current?.postMessage(x, t)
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
    const r = runner = new Worker('/visual.js', { type: 'module' })
    const run = () => {
      setHow('run'); r.onerror = e => setBad(e.message || 'The run did not start')
      r.onmessage = ({ data: m }: MessageEvent<Out>) => {
        if ('from' in m) { const a = latest.current!, copy = m.made.slice(0); send({ frames: copy, from: m.from }, [copy]); if (!piece.length) pieceFrom = m.from; piece.push(m.made); made = m.from + 1; const done = made >= a.frames
          if (piece.length * a.stride * 4 > 8e6 || done) { const body = new Blob(piece), from = pieceFrom; piece = []; sent = sent.then(() => fetch(`/kept/${encodeURIComponent(of.id)}/${a.key}?t=${link.ticket}`, { method: 'PUT', headers: { 'x-about': JSON.stringify({ stamp: a.stamp, params, width: a.stride, frames: a.frames, from, done }) }, body }).then(() => { }, () => { })); if (done) void sent.then(() => { setKept(true); send({ cached: 1 }) }) } }
        else if ('at' in m) setAt(x => ({ ...x, made: m.made, seconds: m.seconds }))
        else if ('says' in m) setSays(m.says)
        else if ('failed' in m) setBad(m.failed)
      }
      r.postMessage({ cached: 0 } satisfies In)
    }
    r.postMessage({ open: { id: of.id, params, fetch: location.origin, ticket: link.ticket } } satisfies In)
    const letGo = () => { r.terminate(); runner = undefined }
    w.onerror = e => setBad(e.message || 'The picture did not start')
    w.onmessage = ({ data: m }: MessageEvent<Out>) => {
      if ('about' in m) {
        setAbout(m.about); latest.current = m.about; if (!m.about.runs) { letGo(); return setHow('live') }
        // Kept for these parameters: read as it comes, a piece at a time, and shown as soon as the first frames are here.
        void read(true)
      }
      else if ('at' in m) { setAt(x => ({ ...m, made: runner ? x.made : m.made, seconds: runner ? x.seconds : m.seconds })); const f = latest.current?.frames ?? 1; if (!thumbed && m.at >= Math.max(1, Math.min(f, Math.round(f * .6)))) { thumbed = true; send({ picture: 'thumb' }) } }
      else if ('says' in m) setSays(m.says)
      else if ('refill' in m) void read(false)
      else if ('picture' in m) { if (!m.thumb) save(`${of.id}.png`, m.picture, 'image/png'); else if (link.may.edit) void fetch(`/thumbs/${link.id.slice(1)}.webp?t=${link.ticket}`, { method: 'PUT', body: m.picture }).catch(() => { }) }
      else if ('failed' in m) setBad(m.failed)
    }
    w.postMessage({ open: { id: of.id, canvas: off, params, fetch: location.origin, ticket: link.ticket } } satisfies In, [off])
    return () => { gone = true; w.terminate(); runner?.terminate() }
  }, [])
  const latest = useRef<About | null>(null); latest.current = about
  const set = (p: Params) => link.done(`ran ${of.id} with other parameters`, link.graph.set(`${link.id}/visual`, { id: of.id, params: Object.fromEntries(Object.entries(p).filter(([, x]) => x !== undefined)) } as unknown as Value))
  const frames = about?.frames ?? 0, run = about?.runs
  /** The picture's bodies where they stand, put into the editor's own world: run there by the editor's rules, beside the picture. */
  const lay = () => {
    const b = about?.bodies; if (!b?.length) return; const R = Math.min(90, Math.ceil(Math.max(...b.map(x => Math.max(Math.abs(x.x), Math.abs(x.y)))) * 1.25) + 3), heaviest = Math.max(...b.map(x => x.mx)), g = link.graph, id = link.id
    link.done(`laid the bodies of ${of.id} in the editor`, ...g.children(`${id}/sources`).map(k => g.drop(`${id}/sources/${k}`)), ...g.children(`${id}/events`).map(k => g.drop(`${id}/events/${k}`)), g.set(`${id}/space`, { geometry: 'SQUARE8', size: [2 * R + 1, 2 * R + 1, 1], ends: ['open', 'open', 'open'] } as unknown as Value), g.set(`${id}/level`, 'field'),
      ...b.map((x, i) => g.set(`${id}/sources/${of.id.replace(/\W/g, '')}${i}`, { name: `Body ${i + 1}${x.mx === heaviest ? ', the heaviest' : ''}`, points: { at: [`${Math.round(x.x)},${Math.round(x.y)},0`] }, bright: String(+Math.max(.01, .5 * x.mx / heaviest).toFixed(3)), order: i, ...(x.moves ? { moves: true, mass: Math.max(1, Math.round(20 * x.mx / heaviest)) } : {}) } as unknown as Value)))
    close(); link.tell('Laid where the picture\'s bodies stand, one cell to a c-bar. How they were launched is the picture\'s own solving, and is not carried over: give them momentum under Bodies')
  }
  const state = !about ? 'Reading how it is set up…' : how === 'live' ? 'Drawn live' : how === 'kept' ? 'Shown from what was kept' : how === 'run' ? `${at.made} of ${frames} frames made on the graphics card${at.seconds ? `, ${Math.round(at.seconds)} s` : ''}` : ''
  const waiting = at.at === 0 && how !== 'live'
  return <>
    {/* The world itself: what is drawn here is the picture, as it is rendered. */}
    <section className="stage" style={{ left: room.left, right: room.right }} aria-label={`The picture ${of.id}`}>
      <canvas ref={canvas} aria-label={about?.what || of.id} />
      {waiting && <img className="poster" alt="" src={`/recordings/${encodeURIComponent(of.id)}/snapshot.png?t=${link.ticket}`} onError={e => { e.currentTarget.hidden = true }} />}
      {waiting && <span className="wait">{!about ? 'Reading how it is set up. The panels can be used meanwhile' : how === 'run' ? at.made ? '' : says || 'Laying it out on the graphics card' : how === 'kept' ? 'Reading what was kept' : ''}</span>}
      {bad && <p className="bad panel">{bad}</p>}
    </section>
    <div className="bottom"><div className="time panel">
      <Button icon="start" title="From the start" act={() => send({ again: true })} /><Button icon={playing ? 'stop' : 'play'} title={playing ? 'Stop' : 'Play'} on={playing} act={() => { setPlaying(!playing); send({ play: !playing }) }} />
      <div className="line"><input type="range" min={0} max={Math.max(1, frames)} value={at.at} readOnly aria-label="Frame" />{how === 'run' && frames > 0 && <i className="made" style={{ width: `${at.made / frames * 100}%` }} title={`${at.made} of ${frames} frames made`} />}</div>
      <span className="now" title={about?.what}><b>{at.at}</b><small>{frames > 1 ? `of ${frames}` : 'drawn'}</small></span>
      <label className="speed" title="Frames a second"><input type="range" min={2} max={60} value={speed} aria-label="Frames a second" onChange={e => { setSpeed(+e.target.value); send({ speed: +e.target.value }) }} /><small>{speed} a second</small></label>
    </div><p className={`says${how === 'kept' ? ' good' : ''}`}><b>{NAMED[of.id]?.[0] ?? of.id}</b> · {state}{how === 'run' && at.made < frames ? '. Kept once all of it is made, then shown at once' : ''}</p></div>
    {panel === 'look' && <aside className="right panel"><h2>How it is seen</h2>
      {about?.what && <p className="note">{about.what}</p>}
      <p className="note">{how === 'live' ? 'Drawn here, live, off the rules and what was measured.' : how === 'kept' ? `Run before with ${plain ? 'what the repository has' : 'these parameters'}, and shown from where it was kept.` : 'Run here on the graphics card, frame by frame, as you see it; when all of it is made it is kept, and the next time it is shown at once.'}{kept ? ' Kept.' : ''}</p>
      <h3>Played</h3><label className="row"><span>{speed} frames a second</span><input type="range" min={2} max={60} value={speed} onChange={e => { setSpeed(+e.target.value); send({ speed: +e.target.value }) }} /></label>
      <h3>Take it with you</h3><span className="chips"><button type="button" className="chip" onClick={() => send({ picture: 'png' })} disabled={!about}>this frame, as a picture</button>{film && <a className="chip" href={`/recordings/${encodeURIComponent(of.id)}/animation.webm?t=${link.ticket}`} download={`${of.id}.webm`}>the repository's film of it</a>}</span>
      <h3>The editor's own world</h3><p className="note">This picture is drawn by the repository's own painter. To draw it as points, rays and folds, with everything the editor can show, lay its bodies in the editor's own world under How it runs.</p><Button small title="Back to the editor's own world" act={close}>Back to the editor's own world</Button>
    </aside>}
    {panel === 'start2' && <aside className="right panel"><h2>How it runs</h2>
      {!run ? <p className="note">{about ? 'Drawn off the rules and what was measured: there is nothing to run, so nothing to change here.' : 'Reading how it is set up…'}</p> : <>
        <p className="note">Change any of these and it is run again with them, from the start. Whatever was run before with the same is shown at once from where it was kept.</p>
        <div className="grid">{PARAMS.filter(p => p.kind === 'number').map(p => <Num key={p.key} label={p.name} value={Number(params[p.key] ?? (p.key === 'mass' ? 1 : p.key === 'frames' ? frames : about?.setup?.[p.key] ?? 0))} min={p.min} max={p.max} step={p.key === 'mass' ? .1 : 1} set={x => set({ ...params, [p.key]: x })} />)}</div>
        {PARAMS.filter(p => p.kind === 'switch').map(p => <Check key={p.key} value={p.key === 'crowd' ? params.crowd !== false : !!params[p.key]} set={x => set({ ...params, [p.key]: p.key === 'crowd' ? (x ? undefined : false) : x || undefined })}>{p.name}</Check>)}
        {!plain && <Button small title="As the repository has it" act={() => set({})}>As the repository has it</Button>}</>}
      {about?.bodies && <><h3>Its bodies</h3>{about.bodies.map((b, i) => <div className="line" key={i}><span>Body {i + 1}</span><small>at {b.x.toFixed(1)}, {b.y.toFixed(1)} c̄ · mass {b.mx.toPrecision(2)} · {b.ways} ways · {b.moves ? b.orbit ? 'launched on its orbit' : 'moves' : 'held'}</small></div>)}
        <Button small title="Its bodies, where they stand, in the editor's own world, run by the editor's rules" act={lay}>Lay them in the editor's own world</Button></>}
    </aside>}
  </>
}

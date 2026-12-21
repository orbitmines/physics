// One of this repository's pictures, as it is made: run here on the graphics card where it is a run, shown from what was
// kept where the same parameters were run before, and painted live where it is drawn off the rules or measurements.
import { useEffect, useRef, useState } from 'react'
import type { Value } from '../ray/Graph.ts'
import { PARAMS, type In, type Out, type Params, type Shown } from '../session/Picture.ts'
import { Button, Check, Num, save } from './parts.tsx'
import type { Link } from './Link.ts'

type About = Extract<Out, { about: unknown }>['about']
export function Visual({ link, of, close, film }: { link: Link, of: Shown, close: () => void, film?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null), worker = useRef<Worker | null>(null), [about, setAbout] = useState<About | null>(null), [at, setAt] = useState({ at: 0, made: 0, seconds: 0 }), [says, setSays] = useState(''), [bad, setBad] = useState(''), [how, setHow] = useState<'kept' | 'run' | 'live' | ''>(''), [playing, setPlaying] = useState(true), [speed, setSpeed] = useState(24), [kept, setKept] = useState(false)
  const params = of.params ?? {}, plain = !Object.keys(params).length, send = (x: In, t: Transferable[] = []) => worker.current?.postMessage(x, t)
  useEffect(() => {
    const w = worker.current = new Worker('/visual.js', { type: 'module' }), off = canvas.current!.transferControlToOffscreen(); let gone = false, sent = Promise.resolve(), thumbed = false
    /** What was kept for these parameters, read as it comes, a piece at a time: shown as soon as the first frames are here. */
    const read = (first: boolean): Promise<void> => { const a = latest.current!
        return fetch(`/kept/${encodeURIComponent(of.id)}/${a.key}?stamp=${encodeURIComponent(a.stamp)}&plain=${plain ? 1 : 0}&t=${link.ticket}`).then(async r => {
        if (!r.ok || !r.body) { if (first) { setHow('run'); send({ cached: 0 }) } return }
        if (first) { setHow('kept'); send({ cached: 1 }) } const reader = r.body.getReader(), size = a.stride * 4; let rest = new Uint8Array(0), from = 0
        for (; ;) { const { done, value } = await reader.read(); if (gone) return void reader.cancel(); if (value) { const all = new Uint8Array(rest.length + value.length); all.set(rest); all.set(value, rest.length); const n = Math.floor(all.length / size); if (n) { const piece = all.slice(0, n * size); send({ frames: piece.buffer, from }, [piece.buffer]); from += n } rest = all.slice(n * size) } if (done) break }
      }).catch(() => { if (first) { setHow('run'); send({ cached: 0 }) } }) }
    w.onerror = e => setBad(e.message || 'The picture did not start')
    w.onmessage = ({ data: m }: MessageEvent<Out>) => {
      if ('about' in m) {
        setAbout(m.about); latest.current = m.about; if (!m.about.runs) return setHow('live')
        // Kept for these parameters: read as it comes, a piece at a time, and shown as soon as the first frames are here.
        void read(true)
      }
      else if ('at' in m) { setAt(m); const f = latest.current?.frames ?? 1; if (!thumbed && m.at >= Math.max(1, Math.min(f, Math.round(f * .6)))) { thumbed = true; send({ picture: 'thumb' }) } }
      else if ('says' in m) setSays(m.says)
      else if ('refill' in m) void read(false)
      else if ('picture' in m) { if (!m.thumb) save(`${of.id}.png`, m.picture, 'image/png'); else if (link.may.edit) void fetch(`/thumbs/${link.id.slice(1)}.webp?t=${link.ticket}`, { method: 'PUT', body: m.picture }).catch(() => { }) }
      else if ('failed' in m) setBad(m.failed)
      else if ('made' in m) { const a = latest.current!; sent = sent.then(() => fetch(`/kept/${encodeURIComponent(of.id)}/${a.key}?t=${link.ticket}`, { method: 'PUT', headers: { 'x-about': JSON.stringify({ stamp: a.stamp, params, width: a.stride, frames: a.frames, from: m.from, done: m.from + m.made.byteLength / 4 / a.stride >= a.frames }) }, body: m.made }).then(() => { }, () => { })) }
      else if ('done' in m) void sent.then(() => setKept(true))
    }
    w.postMessage({ open: { id: of.id, canvas: off, params, fetch: location.origin, ticket: link.ticket } } satisfies In, [off])
    return () => { gone = true; w.terminate() }
  }, [])
  const latest = useRef<About | null>(null); latest.current = about
  const set = (p: Params) => link.done(`ran ${of.id} with other parameters`, link.graph.set(`${link.id}/visual`, { id: of.id, params: Object.fromEntries(Object.entries(p).filter(([, x]) => x !== undefined)) } as unknown as Value))
  const frames = about?.frames ?? 0, run = about?.runs
  return <><div className="played panel"><header><b>{of.id}</b><i /><Button icon="close" small title="Back to the world" act={close} /></header>
    {about?.what && <p className="note">{about.what}</p>}{bad && <p className="bad">{bad}</p>}{says && <p className="note doing">{says}</p>}
    <p className={how === 'kept' ? 'good' : 'note'}>{!about ? 'Making it…' : how === 'live' ? 'Drawn here, live, off the rules and what was measured.' : how === 'kept' ? `Shown from what was kept: the same picture, run before with ${plain ? 'nothing changed' : 'these parameters'}.` : how === 'run' ? `Run here on the graphics card: ${at.made} of ${frames} frames made${at.seconds ? `, ${Math.round(at.seconds)} s` : ''}.${kept ? ' Kept, so the next time it is shown at once.' : ''}` : ''}</p>
    {frames > 1 && <div className="row"><Button icon={playing ? 'stop' : 'play'} small title={playing ? 'Stop' : 'Play'} act={() => { setPlaying(!playing); send({ play: !playing }) }} /><Button icon="start" small title="From the start" act={() => send({ again: true })} /><input type="range" min={0} max={frames} value={at.at} readOnly aria-label="Frame" /><small>{at.at} of {frames}</small></div>}
    {frames > 1 && <label className="field slide"><span>Speed</span><input type="range" min={2} max={60} value={speed} onChange={e => { setSpeed(+e.target.value); send({ speed: +e.target.value }) }} /></label>}
    {run && <details open={!plain}><summary>What it is run with</summary><p className="note">Change any of it and it is run again with that; what was run before with the same is shown from where it was kept.</p>
      <div className="grid">{PARAMS.filter(p => p.kind === 'number').map(p => <Num key={p.key} label={p.name} value={Number(params[p.key] ?? (p.key === 'mass' ? 1 : p.key === 'frames' ? frames : about?.setup?.[p.key] ?? 0))} min={p.min} max={p.max} step={p.key === 'mass' ? .1 : 1} set={x => set({ ...params, [p.key]: x })} />)}</div>
      {PARAMS.filter(p => p.kind === 'switch').map(p => <Check key={p.key} value={p.key === 'crowd' ? params.crowd !== false : !!params[p.key]} set={x => set({ ...params, [p.key]: p.key === 'crowd' ? (x ? undefined : false) : x || undefined })}>{p.name}</Check>)}
      {!plain && <Button small title="As the repository has it" act={() => set({})}>As the repository has it</Button>}</details>}
    <span className="chips"><button type="button" className="chip" onClick={() => send({ picture: 'png' })} disabled={!about}>this frame as a picture</button>{film && <a className="chip" href={`/recordings/${encodeURIComponent(of.id)}/animation.webm?t=${link.ticket}`} download={`${of.id}.webm`}>the film the repository made</a>}</span></div>
    <canvas ref={canvas} className="film" aria-label={about?.what || of.id} /></>
}

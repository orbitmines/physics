// What a picture reads that is not made yet, made here in the browser: the repository's measurements by its own code on the
// processor, its galaxy runs on this browser's graphics card, and another picture's run as the picture itself runs. Each is
// kept on the server as the repository keeps it, so it is made once.
import type { About, In, Out } from '../session/Picture.ts'

/** A measurement made by the repository's own code: on the processor (`Measure.run`), or a run of galaxy.gpu.ts with these settings. */
export type Make = { kind: 'measure', ids: string[] } | { kind: 'galaxy', env: Record<string, string> }
export type Job = Make | { kind: 'data', ids: string[] } | { kind: 'picture', id: string }
const MEASURED = ['galaxy.point', 'galaxy.many', 'law', 'galaxy.possible']
const SIMULATED = ['galaxy.simulated', 'galaxy.stars', 'galaxy.formed', 'galaxy.fields']
/** A galaxy run's settings, as the run that made it before wrote them in its header. */
const SETTINGS: [string, string][] = [['galaxy', 'RAY_GALAXY'], ['stars', 'RAY_STARS'], ['frames', 'RAY_FRAMES'], ['grid', 'RAY_GRID'], ['view', 'RAY_SIDE'], ['margin', 'RAY_MARGIN'], ['tpf', 'RAY_TPF'], ['per_kpc', 'RAY_PER_KPC'], ['apart', 'RAY_APART'], ['sigma', 'RAY_SIGMA'], ['orbit', 'RAY_ORBIT'], ['deg', 'RAY_DEG']]

/** What makes each of `ids`: the same job once, in the order they must be made. */
export async function plan(ids: string[], said: string, meta: (id: string) => Promise<Record<string, unknown> | undefined>, borrowed: (id: string) => Promise<boolean>): Promise<Job[]> {
  const jobs: Job[] = [], key = (j: Job) => JSON.stringify(j), seen = new Set<string>(), add = (j: Job) => { if (!seen.has(key(j))) { seen.add(key(j)); jobs.push(j) } }
  const measure: string[] = []
  for (const raw of ids) {
    if (raw.endsWith('.frames')) { add({ kind: 'picture', id: raw.slice(0, -7) }); continue }
    const id = raw.replace(/\.(stars|solved)$/, '')
    if (await borrowed(id)) { add({ kind: 'data', ids: [id] }); continue }
    if (MEASURED.includes(id)) { if (!measure.includes(id)) measure.push(id); continue }
    if (SIMULATED.includes(id)) { add({ kind: 'galaxy', env: {} }); continue }
    // A galaxy in the medium: as it was run before, where its header says how; else as the picture says to run it.
    const env: Record<string, string> = { RAY_ONLY: 'medium-galaxy' }, m = await meta(id)
    if (m) for (const [k, e] of SETTINGS) { const x = m[k]; if (typeof x === 'number' || typeof x === 'string' && x) env[e] = String(x) }
    else for (const [, k, x] of said.matchAll(/\b(RAY_\w+)=(\S+)/g)) env[k] = x
    if (id !== 'galaxy.medium') { env.RAY_OUT = id; env.RAY_GALAXY ??= id.split('.')[0] }
    // The pair meets where the run of the two of them as whole bodies hands them over.
    if (env.RAY_ORBIT) add({ kind: 'galaxy', env: { RAY_ONLY: 'medium-orbit' } })
    add({ kind: 'galaxy', env })
  }
  if (measure.length) jobs.push({ kind: 'measure', ids: measure })
  // What is borrowed first, what is worked out of it next, what is run on it last.
  const rank = (j: Job) => j.kind === 'data' ? 0 : j.kind === 'measure' ? 1 : j.kind === 'galaxy' ? (j.env.RAY_ONLY === 'medium-orbit' ? 2 : 3) : 4
  return jobs.map((j, i) => [j, i] as const).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(x => x[0])
}

/** What each job is, said plainly. */
export function named(j: Job) {
  if (j.kind === 'measure') return `measuring ${j.ids.join(', ')} on the processor`
  if (j.kind === 'picture') return `running ${j.id} as it is given`
  if (j.kind === 'data') return `fetching ${j.ids.join(', ')} from the people who measured it`
  return j.env.RAY_ONLY === 'medium-orbit' ? 'running the Milky Way and Andromeda as whole bodies' : j.env.RAY_ONLY ? `running ${j.env.RAY_OUT ?? 'a disc of stars'} in the medium on the graphics card` : 'running every galaxy on the graphics card'
}

/** One job, made: `say` is told how it goes. Rejected with what went wrong. */
export function make(j: Job, at: { ticket: string }, say: (x: string) => void): { done: Promise<void>, stop: () => void } {
  if (j.kind === 'picture') return picture(j.id, at, say)
  if (j.kind === 'data') {
    const c = new AbortController()
    const done = fetch(`/data?ids=${j.ids.map(encodeURIComponent).join(',')}&t=${at.ticket}`, { signal: c.signal }).then(async r => {
      if (!r.ok || !r.body) throw new Error(await r.text() || `It could not be fetched (${r.status})`)
      const read = r.body.pipeThrough(new TextDecoderStream()).getReader(); let rest = '', last = ''
      for (; ;) { const { done, value } = await read.read(); if (done) break; rest += value; const lines = rest.split('\n'); rest = lines.pop()!; for (const l of lines) if (l) say(last = l) }
      if (rest) last = rest; if (last.startsWith('failed: ')) throw new Error(last.slice(8)); if (last !== 'done') throw new Error('It stopped before it was done')
    })
    return { done, stop: () => c.abort() }
  }
  const w = new Worker('/make.js', { type: 'module' })
  const done = new Promise<void>((ok, no) => {
    w.onmessage = ({ data: m }) => { if ('says' in m) say(m.says); else if ('done' in m) { w.terminate(); ok() } else if ('failed' in m) { w.terminate(); no(new Error(m.failed)) } }
    w.onerror = e => { w.terminate(); no(new Error(e.message || 'It did not start')) }
    w.postMessage({ make: j, fetch: location.origin, ticket: at.ticket })
  })
  return { done, stop: () => w.terminate() }
}

/** Another picture run as it is given, and kept as any run is: what a picture made of it reads. */
function picture(id: string, at: { ticket: string }, say: (x: string) => void) {
  const w = new Worker('/visual.js', { type: 'module' }); let about: About | null = null, sent: Promise<unknown> = Promise.resolve()
  const done = new Promise<void>((ok, no) => {
    w.onerror = e => { w.terminate(); no(new Error(e.message || 'It did not start')) }
    w.onmessage = ({ data: m }: MessageEvent<Out>) => {
      if ('about' in m) { about = m.about; w.postMessage({ cached: 0 } satisfies In) }
      else if ('from' in m && about) { const a = about, body = m.made, from = m.from, last = from + 1 >= a.frames
        sent = sent.then(() => fetch(`/kept/${encodeURIComponent(id)}/${a.key}?t=${at.ticket}`, { method: 'PUT', headers: { 'x-about': JSON.stringify({ stamp: a.stamp, params: {}, width: a.stride, frames: a.frames, from, done: last }) }, body }))
        say(`${id}: frame ${from + 1} of ${a.frames}`); if (last) void sent.then(() => { w.terminate(); ok() }, e => no(e)) }
      else if ('says' in m && m.says) say(`${id}: ${m.says}`)
      else if ('failed' in m) { w.terminate(); no(new Error(m.failed)) }
      else if ('needs' in m) { w.terminate(); no(new Error(`${id} needs ${m.needs.ids.join(', ')} first`)) }
    }
    w.postMessage({ open: { id, params: {}, fetch: location.origin, ticket: at.ticket } } satisfies In)
  })
  return { done, stop: () => w.terminate() }
}

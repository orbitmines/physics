// The graphics card for Node: one headless Chrome, started the first time it is asked for and ended with this process, runs worlds on
// the card with the same kernels (Device.ts, through card.page.ts) and gives back what they hold. A world or field put on it is
// the same object as ever: `run` goes to the card and what it holds is put back here, so whatever reads it reads it as before.
// The rays come back the CPU's to the bit; the field the card rounds in 32 bits and its order (test/gpu.ts: within 1e-3).
//
// `made(setup, level)` is the one place a run is made: on the card where it is large and the card can run it all, else here.
import { World, type Setup } from './World.ts'
import { Field } from './Field.ts'
import { write } from '../ray/Program.ts'
import { LEAST, threads } from './Threads.ts'

const proc = (globalThis as any).process
const wt = () => proc.getBuiltinModule('node:worker_threads')

/** Worlds of at least this many rays go on the card (PHYSICS_CARD_LEAST; 32³ points of 24 ways). PHYSICS_CARD=0: never, 1: whenever it can. */
export const CARD_LEAST = Number(proc?.env?.PHYSICS_CARD_LEAST) || 32 ** 3 * 24

const HELPER = `
const { workerData } = process.getBuiltinModule('node:worker_threads')
const http = process.getBuiltinModule('node:http'), { spawn } = process.getBuiltinModule('node:child_process'), fs = process.getBuiltinModule('node:fs'), os = process.getBuiltinModule('node:os'), path = process.getBuiltinModule('node:path')
const { port, flag, chrome, entry, parent, flags } = workerData, signal = new Int32Array(flag)
const answer = (m, transfer) => { port.postMessage(m, transfer ?? []); Atomics.add(signal, 0, 1); Atomics.notify(signal, 0) }
const queue = [], ops = new Map(), blobs = new Map(); let waiting = null, ready = null, page = ''
port.on('message', m => { ops.set(m.job, m.op); if (m.blob) blobs.set(m.job, Buffer.from(m.blob)); delete m.blob; if (waiting) { const w = waiting; waiting = null; w.end(JSON.stringify(m)) } else queue.push(m) })
const server = http.createServer((q, s) => {
  const body = () => new Promise(ok => { const xs = []; q.on('data', x => xs.push(x)); q.on('end', () => ok(Buffer.concat(xs))) })
  if (q.url === '/') { s.setHeader('content-type', 'text/html'); return s.end('<!doctype html><meta charset=utf-8><script src="/page.js"></script>') }
  if (q.url === '/page.js') { s.setHeader('content-type', 'text/javascript'); return s.end(page) }
  if (q.url === '/ready') return body().then(b => { s.end(); answer({ job: 0, ...JSON.parse(String(b)) }) })
  if (q.url === '/job') { const m = queue.shift(); if (m) return s.end(JSON.stringify(m)); waiting = s; return }
  let m = /^\\/blob\\/(\\d+)$/.exec(q.url); if (m) { const b = blobs.get(+m[1]); blobs.delete(+m[1]); return s.end(b) }
  m = /^\\/done\\/(\\d+)$/.exec(q.url); if (m) return body().then(b => { s.end(); const job = +m[1], op = ops.get(job); ops.delete(job)
    if (op === 'run' && !(b.length && b[0] === 123 && b.subarray(0, 6).toString() === '{"ok":')) { const ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length); answer({ job, ok: true, buf: ab }, [ab]) } else answer({ job, ...JSON.parse(String(b)) }) })
  s.statusCode = 404; s.end()
})
import(workerData.esbuild).then(e => (e.build ?? e.default.build)({ entryPoints: [entry], bundle: true, write: false, format: 'iife', platform: 'browser', logLevel: 'silent' })).then(r => { page = r.outputFiles[0].text; start() }, e => answer({ job: 0, gpu: false, why: 'the page did not build: ' + e.message }))
const start = () => server.listen(0, '127.0.0.1', () => {
  const at = server.address().port, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'physics-card-'))
  const args = ['--headless=new', '--no-first-run', '--no-default-browser-check', '--password-store=basic', '--user-data-dir=' + dir, ...flags, 'http://127.0.0.1:' + at + '/']
  // ended with the process that asked for it, however that ends: a shell beside it looks for that process every two seconds
  const c = spawn('sh', ['-c', 'q() { kill $c 2>/dev/null; wait $c; rm -rf "' + dir + '"; exit 0; }; "$0" "$@" >/dev/null 2>&1 & c=$!; trap q TERM; while kill -0 ' + parent + ' 2>/dev/null && kill -0 $c 2>/dev/null; do sleep 2; done; q', chrome, ...args], { stdio: 'ignore' })
  process.on('exit', () => { try { c.kill('SIGTERM') } catch {} })
  c.on('exit', () => answer({ job: -1, ok: false, why: 'Chrome ended' }))
})
`
type Answer = { job: number, ok?: boolean, why?: string, gpu?: boolean, buf?: ArrayBuffer }
class Chrome {
  private readonly port: any
  private readonly signal = new Int32Array(new SharedArrayBuffer(4))
  private next = 1
  readonly ready: boolean
  readonly why: string = ''
  private ids = 1
  private worker: any
  private failed = ''
  /** The browser ended (its shell sees the worker go). */
  end() { void this.worker.terminate() }
  constructor(chrome: string) {
    const { MessageChannel, Worker } = wt(), { port1, port2 } = new MessageChannel(), url = proc.getBuiltinModule('node:url')
    const dir = proc.getBuiltinModule('node:path').dirname(url.fileURLToPath(import.meta.url)), esbuild = proc.getBuiltinModule('node:module').createRequire(import.meta.url).resolve('esbuild')
    const flags = proc.platform === 'linux' ? ['--enable-features=Vulkan', '--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] : []
    const w = new Worker(HELPER, { eval: true, workerData: { port: port2, flag: this.signal.buffer, chrome, entry: proc.getBuiltinModule('node:path').join(dir, 'card.page.ts'), parent: proc.pid, flags, esbuild: url.pathToFileURL(esbuild).href }, transferList: [port2] })
    w.unref(); port1.unref?.(); this.port = port1; this.worker = w
    w.on('error', (e: Error) => { this.failed = e.message })
    const a = this.wait(0, 90_000); this.ready = !!a?.gpu; this.why = a ? a.why ?? '' : 'Chrome did not start within 90 s'
  }
  private wait(job: number, most = 3_600_000): Answer | undefined {
    const { receiveMessageOnPort } = wt(), until = Date.now() + most
    for (;;) {
      let m; while ((m = receiveMessageOnPort(this.port))) { const a = m.message as Answer; if (a.job === job) return a; if (a.job === -1) throw new Error(`The graphics card's browser stopped: ${a.why}`) }
      const now = Atomics.load(this.signal, 0); if (Date.now() > until) return undefined
      if (this.failed) throw new Error(`The graphics card's browser could not be started: ${this.failed}`)
      Atomics.wait(this.signal, 0, now, 1000)
    }
  }
  /** What is asked of the page, waited for here. */
  call(op: string, x: Record<string, unknown>, blob?: Uint8Array): Answer {
    const job = this.next++; this.port.postMessage({ job, op, ...x, ...(blob ? { blob } : {}) })
    const a = this.wait(job); if (!a) throw new Error('The graphics card did not answer'); return a
  }
  id() { return this.ids++ }
}
let chrome: Chrome | null | undefined
/** The browser that runs the card, started once; null where there is none, or no card in it (`why`). */
export function cardBrowser(): Chrome | null {
  if (chrome !== undefined) return chrome
  chrome = null
  if (!proc?.versions?.node || !proc.getBuiltinModule || proc.env?.PHYSICS_CARD === '0') return null
  // one browser a process, from its main thread: threads beside it (the derive's) run on the processor unless PHYSICS_CARD=1
  if (!wt().isMainThread && proc.env?.PHYSICS_CARD !== '1') return null
  const fs = proc.getBuiltinModule('node:fs'), path = proc.getBuiltinModule('node:path')
  const at = proc.env.BROWSER_PATH || ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].flatMap((n: string) => (proc.env.PATH ?? '').split(path.delimiter).map((d: string) => path.join(d, n))).find((p: string) => { try { fs.accessSync(p, fs.constants.X_OK); return true } catch { return false } })
  if (!at) return null
  const c = new Chrome(at); if (!c.ready) { why = c.why; c.end(); return null }
  return (chrome = c)
}
export let why = ''

/** Whether what it holds can be run on the card as it is run here: no twin held beside it, no sub-cycles, nothing done by hand after the start. */
export function fits(what: World | Field): boolean {
  const w = 'world' in what ? what.world : what
  if (w.twin || ('subs' in what && what.subs.length)) return false
  return !w.setup.events.some(e => e.tick > 0 && !['join', 'part', 'remove', 'add'].includes(e.edit.do))
}
/**
 * Puts it on the card: from now on `run` goes there and what it holds is put back here after each. Anything else done to it here
 * (a step, an edit, a load) is put on the card again before the next run there. False where it cannot be.
 */
export function onCard(what: World | Field, level: 'rays' | 'field', sent = false): boolean {
  if (!fits(what)) return false
  const c = cardBrowser(); if (!c) return false
  const field = 'world' in what ? what as Field : undefined, w = field ? field.world : what as World, id = c.id()
  const { theory, ...rest } = w.setup
  // the field's reals in double-floats on the card (Device.ts), unless PHYSICS_CARD_REALS=32: the card's own 32 bits, quicker, not the processor's
  const a = c.call('open', { id, setup: { ...rest, text: write.theory(theory) }, level, sent, double: level === 'field' && proc?.env?.PHYSICS_CARD_REALS !== '32' }); if (!a.ok) { why = a.why ?? ''; return false }
  let dirty = w.tick !== 0 || w.pass !== 0
  // WHAT COMES BACK. After a run on the card only the lists that have been looked at here come back with it (`watched`: a list
  // once handed out may be read at any time after); the rest stay behind (`behind`) until one of them is asked for by name, or the
  // whole of what it holds is (`state`, `reals`: from then on everything comes back after every run, as before). So what is read
  // here is always what the card holds, and a measurement that reads a few lists does not wait for all of them.
  const state = w.state, reals = field?.reals, wOf = w.of, fOf = field?.of
  const stretch = (k: string): [number, number] => { const l = k[0] === 'w' ? w.layout[k.slice(2)] : field!.layout[k.slice(2)]; return [l.at, l.length] }
  const watched = new Set<string>(), behind = new Set<string>(); let whole = false
  const fetch = (keys: string[], ticks = 0) => {
    const ws = keys.filter(k => k[0] === 'w'), fs = keys.filter(k => k[0] === 'f')
    const r = c.call('run', { id, ticks, some: { state: ws.map(stretch), reals: fs.map(stretch) } }); if (!r.buf) throw new Error(`The card: ${r.why}`)
    let at = 0; for (const k of [...ws, ...fs]) { const [from, n] = stretch(k), to = k[0] === 'w' ? state : reals!; (to as Int32Array).set(new (k[0] === 'w' ? Int32Array : Float32Array)(r.buf, at, n) as never, from); at += n * 4; behind.delete(k) }
  }
  const all = () => { if (behind.size) fetch([...behind]) }
  // (a list that is all of a buffer's, or none of it, is still read by its name)
  const watch = (of: Record<string, unknown>, tag: 'w' | 'f', layout: Record<string, unknown>) => new Proxy(of, { get(t, k) { if (typeof k === 'string' && k in layout) { const key = `${tag}:${k}`; watched.add(key); if (behind.has(key)) fetch([key]) } return t[k as never] } })
  ;(w as { of: unknown }).of = watch(wOf, 'w', w.layout); if (field) (field as { of: unknown }).of = watch(fOf!, 'f', field.layout)
  Object.defineProperty(w, 'state', { configurable: true, get: () => { whole = true; all(); return state } })
  if (field) Object.defineProperty(field, 'reals', { configurable: true, get: () => { whole = true; all(); return reals } })
  const cpu = { step: what.step.bind(what), load: what.load.bind(what), edit: what.edit.bind(what), run: what.run.bind(what) }
  what.step = () => { all(); dirty = true; cpu.step() }
  what.load = (s: never) => { all(); dirty = true; cpu.load(s) }
  what.edit = (e: never) => { all(); dirty = true; cpu.edit(e) }
  what.run = (ticks = 1) => {
    if (what.pass) { all(); dirty = true; cpu.run(ticks); return }
    if (dirty) { all(); const s = new Uint8Array(state.byteLength + (reals?.byteLength ?? 0)); s.set(new Uint8Array(state.buffer, state.byteOffset, state.byteLength)); if (reals) s.set(new Uint8Array(reals.buffer, reals.byteOffset, reals.byteLength), state.byteLength)
      const p = c.call('put', { id, ticks: what.tick }, s); if (!p.ok) throw new Error(`The card: ${p.why}`); dirty = false }
    if (whole) { const r = c.call('run', { id, ticks }); if (!r.buf) throw new Error(`The card: ${r.why}`)
      state.set(new Int32Array(r.buf, 0, state.length)); if (reals) reals.set(new Float32Array(r.buf, state.byteLength, reals.length)); behind.clear() }
    else { for (const k of Object.keys(w.layout)) behind.add(`w:${k}`); if (field) for (const k of Object.keys(field.layout)) behind.add(`f:${k}`); fetch([...watched].filter(k => behind.has(k)), ticks) }
    what.tick += ticks; if (field) w.tick = what.tick
  }
  const close = () => { try { c.call('close', { id }) } catch { /* gone */ } }
  registry.register(what, close, what); closers.set(what, () => { registry.unregister(what); close() })
  onIt.add(what); return true
}
const registry = new FinalizationRegistry<() => void>(f => f()), closers = new WeakMap<object, () => void>()
/**
 * Lets go of its copy on the card now, not whenever this process next collects it (a field of 48³ is ~1 GB there: a measurement of
 * fifteen worlds left to the collector holds them all). What it holds here stays; it is not to be run again.
 */
export function release(what: World | Field) { const f = closers.get(what); if (f) { closers.delete(what); f() } }

/** Where it runs: `card` once `onCard` put it there, else `cpu` (to be kept with what is measured on it). */
export function deviceOf(what: World | Field): 'card' | 'cpu' { return onIt.has(what) ? 'card' : 'cpu' }
const onIt = new WeakSet<object>()

/**
 * A run of these rules: rays (World) or the field. The rays go on the card by themselves where they are large (CARD_LEAST rays or
 * more, unless PHYSICS_CARD=0) and it can run them: they come back the same to the bit. The field where it is asked for (`card:
 * 'field'`, PHYSICS_CARD=field), and where it is large and the card is this process's to use (above): in double-floats it comes
 * back the processor's but for the last bit of a few numbers.
 */
export function made(setup: Setup, level: 'rays' | 'field', sent = false, { card }: { card?: 'field' | false } = {}): World | Field {
  const w = new World(setup), what = level === 'field' ? new Field(w, sent) : w, want = proc?.env?.PHYSICS_CARD
  // The field too, where it is large and whoever runs it holds the card (the laws' job that has it sets PHYSICS_CARD_LEAST; or
  // PHYSICS_CARD=1), now that the card works its reals out in double-floats (Device.ts, WebGPUDouble) and the laws' bar holds there
  // (research/card-field-precision.md). PHYSICS_CARD_FIELD=0, or the card's reals in 32 bits, keeps it here.
  const field = card === 'field' || want === 'field' || (want === '1' || proc?.env?.PHYSICS_CARD_LEAST !== undefined) && proc?.env?.PHYSICS_CARD_FIELD !== '0' && proc?.env?.PHYSICS_CARD_REALS !== '32' && w.space.P * w.space.W >= CARD_LEAST
  const asked = card !== false && want !== '0' && (level === 'rays' ? want === '1' || w.space.P * w.space.W >= CARD_LEAST : field)
  const t = Date.now(); if (asked) onCard(what, level, sent)
  // PHYSICS_LOG=1: a line each, where it runs (the laws' worker shows it in the server's log)
  if (proc?.env?.PHYSICS_LOG === '1') proc.stdout.write(`engine: ${level} ${w.space.P}x${w.space.W} on the ${deviceOf(what) === 'card' ? `card (opened in ${((Date.now() - t) / 1000).toFixed(1)} s)` : `processor, ${w.space.P * w.space.W >= LEAST ? threads() : 1} thread(s)`}${asked && deviceOf(what) !== 'card' ? `; the card was asked for and could not: ${why || 'it cannot run this world as it is run here'}` : ''}\n`)
  return what
}

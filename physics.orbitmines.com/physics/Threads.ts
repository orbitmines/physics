// The kernels on every core of the processor: the same world, a share of its points or rays to each thread, the rules' order
// kept between kernels. A kernel's places are each written by whoever runs them (as on the graphics card, Device.ts), and what
// several add to one number is added at once (Atomics), so the world is the same to the bit on one thread or many.
//
// Only where Node runs it (worker_threads); a browser runs a world on one thread, or on the card.
import { JavaScript } from '../languages/JavaScript.ts'
import type { Kernel } from './Kernel.ts'

type Lists = Record<string, Int32Array | Float32Array | Float64Array>
type Made = { set: (t: number) => void, runs: ((lo: number, hi: number) => void)[] }

/**
 * The kernels as JavaScript that runs a stretch of what a kernel is over (`lo` to `hi`), with what does not change in a call
 * worked out once: a draw's key for this tick and rule (`rnd(k, i)` mixes the tick and k the same for every place).
 * `threaded`: whole numbers that several threads may add to are added at once.
 */
export class Fast extends JavaScript {
  /** Lists of whole numbers, shared between threads. */
  ints: ReadonlySet<string> = new Set()
  threaded = false
  /** Draws keyed once a call: not where the draws are someone else's (`World` with `draws`). */
  keyed = true
  protected add(list: string, i: string, v: string, operator: string) {
    return this.threaded && this.ints.has(list) && !this.locals.has(list) ? `Atomics.${operator === '+' ? 'add' : 'sub'}(${list}, ${i}, ${v})` : super.add(list, i, v, operator)
  }
  protected most(list: string, i: string, v: string) { return this.threaded && this.ints.has(list) && !this.locals.has(list) ? `most_(${list}, ${i}, ${v})` : super.most(list, i, v) }
  private key?: string
  kernel(k: Kernel) {
    // the same kernel written the same way again is the same text (a run made again, its field again)
    const key = this.key ??= `${this.threaded} ${this.keyed} ${[...this.reals].sort().join(',')} ${this.threaded ? [...this.ints].sort().join(',') : ''}`
    const had = WRITTEN.get(k.body)?.get(`${k.name} ${k.over} ${key}`); if (had) return had
    const text = this.write(k); let m = WRITTEN.get(k.body); if (!m) WRITTEN.set(k.body, m = new Map()); m.set(`${k.name} ${k.over} ${key}`, text); return text
  }
  private write(k: Kernel) {
    const [as, to] = { points: ['n', 'P'], rays: ['r', 'P * W'], sources: ['s', 'S'] }[k.over]
    let text = super.kernel(k)
    const head = `function ${k.name}() {\n`, loop = `for (let ${as} = 0; ${as} < ${to}; ${as}++) {`
    if (!text.startsWith(head) || !text.includes(loop)) throw new Error(`${k.name}: not a kernel as JavaScript writes one`)
    text = `function ${k.name}(lo_, hi_) {\n` + text.slice(head.length).replace(loop, `for (let ${as} = lo_; ${as} < hi_; ${as}++) {`)
    if (!this.keyed) return text
    const keys = new Set<string>()
    text = text.replace(/\brnd\((\d+), /g, (_, n: string) => { keys.add(n); return `rnd_(K${n}_, ` })
    return keys.size ? text.replace('{\n', `{\n${[...keys].map(n => `  const K${n}_ = key_(${n})`).join('\n')}\n`) : text
  }
}
const WRITTEN = new WeakMap<object, Map<string, string>>()
/** What `Fast` calls beside the kernels: `rnd(k, i)` is `rnd_(key_(k), i)`, the same bits. */
export const HELPERS = `function key_(k) { return mix(mix(seed + Math.imul(tick, 0x9e3779b1)) + Math.imul(k, 0x85ebca77)) }
function rnd_(h, i) { return mix(h ^ Math.imul(i, 0xc2b2ae3d)) >>> 1 }
function most_(a, i, v) { let o = Atomics.load(a, i); while (o < v) { const w = Atomics.compareExchange(a, i, o, v); if (w === o) break; o = w } }`

/** How many threads a world runs on: PHYSICS_THREADS, or on the main thread of Node the cores that are free but one, at most 4 (the machine is shared); elsewhere 1. */
export function threads(): number {
  const proc = (globalThis as any).process
  if (!proc?.versions?.node || typeof SharedArrayBuffer === 'undefined' || !proc.getBuiltinModule) return 1
  const said = Number(proc.env?.PHYSICS_THREADS)
  if (Number.isFinite(said) && said >= 1) return Math.min(64, Math.floor(said))
  const wt = proc.getBuiltinModule('node:worker_threads'), os = proc.getBuiltinModule('node:os')
  // only the cores no one else is using: on a busy machine threads wait on each other longer than they save (G's field at 24³
  // took 2.8 s a tick on four threads against 1.1 s on one, at a load of 48 on 12 cores)
  const free = Math.floor((os.availableParallelism?.() ?? 1) - (os.loadavg?.()[0] ?? 0))
  return wt.isMainThread ? Math.max(1, Math.min(4, free - 1)) : 1
}
/** Fewer than this many places in a kernel are not worth sharing out (PHYSICS_LEAST, to check small worlds on many threads). */
export const LEAST = Number((globalThis as any).process?.env?.PHYSICS_LEAST) || 16384

/** A list as it can be shared: the same numbers on memory every thread sees. */
export function shared<T extends Int32Array | Float32Array | Float64Array>(x: T): T {
  if (typeof SharedArrayBuffer === 'undefined' || x.buffer instanceof SharedArrayBuffer) return x
  const C = x.constructor as new (b: SharedArrayBuffer, o: number, n: number) => T, out = new C(new SharedArrayBuffer(Math.max(8, x.byteLength)), 0, x.length)
  out.set(x as never); return out
}
export function sharedOf<T extends Int32Array | Float32Array>(C: { new (b: ArrayBufferLike, o: number, n: number): T, BYTES_PER_ELEMENT: number }, n: number): T { return new C(new SharedArrayBuffer(Math.max(8, n * C.BYTES_PER_ELEMENT)), 0, n) }

const WORKER = `
const { workerData, receiveMessageOnPort } = process.getBuiltinModule('node:worker_threads')
const ctrl = new Int32Array(workerData.ctrl), base = workerData.me * 8, port = workerData.port, made = new Map()
const TYPES = { Int32Array, Float32Array, Float64Array }
let seen = 0
for (;;) {
  for (let i = 0; i < 4000 && Atomics.load(ctrl, base) === seen; i++);
  Atomics.wait(ctrl, base, seen); seen = Atomics.load(ctrl, base)
  let m; while ((m = receiveMessageOnPort(port))) {
    const x = m.message
    if (x.drop !== undefined) { made.delete(x.drop); continue }
    const lists = {}; for (const [n, l] of Object.entries(x.lists)) lists[n] = new TYPES[l.type](l.buffer, l.byteOffset, l.length)
    made.set(x.id, new Function('lists', 'draws', x.code)(lists))
  }
  const cmd = ctrl[base + 1]
  if (cmd === 3) break
  if (cmd === 1) { try { const p = made.get(ctrl[base + 2]); p.set(ctrl[base + 6]); p.runs[ctrl[base + 3]](ctrl[base + 4], ctrl[base + 5]) } catch (e) { ctrl[1] = 1; console.error(e) } }
  Atomics.add(ctrl, 0, 1); Atomics.notify(ctrl, 0)
}`

/** The threads, made once and kept. */
class Pool {
  readonly n: number
  private readonly ctrl: Int32Array
  private readonly ports: { postMessage: (x: unknown) => void }[] = []
  private next = 1
  private readonly gone: FinalizationRegistry<number>
  constructor(n: number) {
    const wt = (globalThis as any).process.getBuiltinModule('node:worker_threads')
    this.n = n; this.ctrl = new Int32Array(new SharedArrayBuffer((n + 1) * 32))
    for (let me = 1; me <= n; me++) {
      const { port1, port2 } = new wt.MessageChannel(), w = new wt.Worker(WORKER, { eval: true, workerData: { ctrl: this.ctrl.buffer, me, port: port2 }, transferList: [port2] })
      w.unref(); port1.unref?.(); this.ports.push(port1)
    }
    this.gone = new FinalizationRegistry(id => { for (const p of this.ports) p.postMessage({ drop: id }) })
  }
  /** Kernels made on every thread, over these lists; `owner` going away takes them away there too. */
  load(owner: object, code: string, lists: Lists): number {
    const id = this.next++, sent: Record<string, unknown> = {}
    for (const [n, l] of Object.entries(lists)) { if (!(l.buffer instanceof SharedArrayBuffer)) throw new Error(`${n} is not shared`); sent[n] = { buffer: l.buffer, byteOffset: l.byteOffset, length: l.length, type: l.constructor.name } }
    for (const p of this.ports) p.postMessage({ id, code, lists: sent })
    this.gone.register(owner, id)
    return id
  }
  /** Kernel k of program id over 0 … total, shared out; `own` runs the first share here. */
  run(id: number, k: number, total: number, tick: number, own: (lo: number, hi: number) => void) {
    const c = this.ctrl, T = this.n + 1, each = Math.ceil(total / T)
    Atomics.store(c, 0, 0)
    for (let me = 1; me <= this.n; me++) {
      const b = me * 8, lo = Math.min(total, me * each), hi = Math.min(total, lo + each)
      c[b + 1] = 1; c[b + 2] = id; c[b + 3] = k; c[b + 4] = lo; c[b + 5] = hi; c[b + 6] = tick
      Atomics.add(c, b, 1); Atomics.notify(c, b)
    }
    own(0, Math.min(total, each))
    for (let i = 0; i < 20000 && Atomics.load(c, 0) < this.n; i++);
    for (let d; (d = Atomics.load(c, 0)) < this.n;) Atomics.wait(c, 0, d)
    if (c[1]) { c[1] = 0; throw new Error('A kernel failed on another thread') }
  }
}
let pool: Pool | undefined
const poolOf = (n: number) => pool && pool.n === n - 1 ? pool : (pool = new Pool(n - 1))

/**
 * Kernels written by `Fast`, made here and, where there is more than one thread and the world is large enough, on the others:
 * `run()` of each runs it over all it is over, shared out.
 */
export function make(owner: object, code: string, lists: Lists, kernels: Kernel[], { P, W, S }: { P: number, W: number, S: number }, n: number, draws?: unknown): { set: (t: number) => void, rnd?: (k: number, i: number) => number, runs: (() => void)[] } {
  const made = new Function('lists', 'draws', code)(lists, draws) as Made & { rnd?: (k: number, i: number) => number }
  const total = (k: Kernel) => k.over === 'points' ? P : k.over === 'rays' ? P * W : S
  if (n <= 1) return { set: made.set, rnd: made.rnd, runs: made.runs.map((f, i) => { const all = total(kernels[i]); return () => f(0, all) }) }
  // the threads and the kernels on them only once it is run: a world made only to be looked at starts none
  let p: Pool | undefined, id = 0, tick = 0
  const on = () => { if (!p) { p = poolOf(n); id = p.load(owner, code, lists) } return p }
  return {
    set: t => { tick = t; made.set(t) }, rnd: made.rnd,
    runs: made.runs.map((f, i) => { const all = total(kernels[i]); return kernels[i].over === 'sources' || all < LEAST ? () => f(0, all) : () => on().run(id, i, all, tick, f) }),
  }
}

// The same kernels on the graphics card. One buffer of changing numbers, one of fixed ones, one of a field's, and a dispatch
// for each kernel in the rules' order. The rays it leaves are the CPU's exactly, so either can go on where the other stopped.
import { WebGPU, WebGPUDouble, ROW, type Places } from '../languages/WebGPU.ts'
import { Field } from './Field.ts'
import { World } from './World.ts'
import type { Kernel } from './Kernel.ts'

type Dispatch = { at: GPUComputePipeline, x: number, y: number, size: number }
/** Sizes of a group tried, each this many times; and what was found, kept for a device made again for the same kernels. */
const SIZES = [4, 8, 16, 32, 64], TRIES = 3, AGAIN = 64, TUNED = new Map<string, number>()
/** Trying sizes: `each` the kernels at every size, once those worth trying are known and made (`make`); `at` the size each was last tried at. */
type Tune = { each?: Dispatch[][], which: number[], make: (which: number[]) => Promise<Dispatch[][]>, best: number[][], tried: number[][], at: number[], keys: string[], busy: boolean, wait: number, query: GPUQuerySet, resolve: GPUBuffer, read: GPUBuffer }
export class Device {
  readonly gpu: GPUDevice
  /** What runs on it: rays, or a field. */
  readonly what: World | Field
  private readonly buffers: { state: GPUBuffer, fixed: GPUBuffer, reals?: GPUBuffer }
  private readonly pipelines: Dispatch[]
  private tune?: Tune
  /** Where the field's second binding starts, if it needs one. */
  private split = 0
  private readonly layout: GPUBindGroupLayout
  /** Why the last one could not be made on the card. */
  static why = ""
  private constructor(gpu: GPUDevice, what: World | Field, buffers: Device['buffers'], pipelines: Dispatch[], layout: GPUBindGroupLayout) { this.gpu = gpu; this.what = what; this.buffers = buffers; this.pipelines = pipelines; this.layout = layout }
  /**
   * Null where it is too large for this device. `double`: a field's reals worked out in double-floats (WebGPUDouble), near the
   * processor's 64 bits, and the lists the processor keeps in 64 bits kept so (two 32-bit reals each); else in the card's 32 bits.
   */
  static async of(what: World | Field, gpu: GPUDevice, { double = false }: { double?: boolean } = {}): Promise<Device | null> {
    const Lang = double && what instanceof Field ? WebGPUDouble : WebGPU
    const world = what instanceof Field ? what.world : what; let reals = what instanceof Field ? what.reals : undefined
    let fixed = world.fixed, split = 0; const places: Places = {}
    for (const [n, l] of Object.entries(world.layout)) places[n] = { buffer: 'S', at: l.at }
    for (const [n, l] of Object.entries(world.fixedLayout)) places[n] = { buffer: 'C', at: l.at }
    if (what instanceof Field) {
      // The field's own tables that never change (the taps, the steering's angles, refraction's keeping): whole numbers go after
      // what the sources were told, reals after the field's own reals.
      const ints = Object.entries(what.extra).filter(([, x]) => x instanceof Int32Array), floats = Object.entries(what.extra).filter(([, x]) => !(x instanceof Int32Array))
      const more = new Int32Array(fixed.length + ints.reduce((a, [, x]) => a + x.length, 0)); more.set(fixed); let at = fixed.length
      for (const [n, x] of ints) { places[n] = { buffer: 'C', at }; more.set(x, at); at += x.length } fixed = more
      const wide = (x: ArrayLike<number>) => Lang === WebGPUDouble && x instanceof Float64Array, base = reals!.length, tail = new Float32Array(base + floats.reduce((a, [, x]) => a + x.length * (wide(x) ? 2 : 1), 0)); tail.set(reals!); at = base
      const extra: [string, number, boolean][] = floats.map(([n, x]) => { const w = wide(x); if (w) for (let i = 0; i < x.length; i++) { const hi = Math.fround(x[i]); tail[at + 2 * i] = hi; tail[at + 2 * i + 1] = Math.fround(x[i] - hi) } else tail.set(x, at); at += x.length * (w ? 2 : 1); return [n, at - x.length * (w ? 2 : 1), w] })
      // A binding holds at most so much: past it the lists are held in a second binding of the same buffer (H), from the
      // first list that does not fit on (each list starts where a binding may).
      const most = Math.floor(gpu.limits.maxStorageBufferBindingSize / 256) * 64, lists = Object.entries(what.layout).sort((a, b) => a[1].at - b[1].at)
      split = lists.find(([, l]) => l.at + l.length > most)?.[1].at ?? (tail.length > most ? base : 0)
      if (tail.length - split > most) return null
      for (const [n, l] of lists) places[n] = split && l.at >= split ? { buffer: 'H', at: l.at - split } : { buffer: 'F', at: l.at }
      for (const [n, a, wide] of extra) places[n] = { ...(split && a >= split ? { buffer: 'H' as const, at: a - split } : { buffer: 'F' as const, at: a }), ...(wide ? { wide } : {}) }
      reals = tail
    }
    if (Math.max(world.state.byteLength, fixed.byteLength) > gpu.limits.maxStorageBufferBindingSize || (reals?.byteLength ?? 0) > gpu.limits.maxBufferSize) return null
    const { P, W, WAYS } = world.space, FINE = world.space.fine ?? 1, S = world.S, text = new Lang().text(what.kernels.map(k => k.kernel), { P, W, S, WAYS, FINE }, places)
    const module = gpu.createShaderModule({ code: text }), info = await module.getCompilationInfo(), bad = info.messages.find(m => m.type === 'error')
    if (bad) throw new Error(`The rules don't compile for this graphics card: ${bad.message} \`${text.split('\n')[bad.lineNum - 1]?.trim()}\``)
    const layout = gpu.createBindGroupLayout({ entries: [{ binding: 0, visibility: 4, buffer: { type: 'storage' } }, { binding: 1, visibility: 4, buffer: { type: 'read-only-storage' } }, { binding: 2, visibility: 4, buffer: { type: 'uniform', hasDynamicOffset: true } }, ...(reals ? [{ binding: 3, visibility: 4, buffer: { type: 'storage' as const } }] : []), ...(split ? [{ binding: 4, visibility: 4, buffer: { type: 'storage' as const } }] : [])] })
    const whole = gpu.createPipelineLayout({ bindGroupLayouts: [layout] })
    const dispatch = async (k: Kernel, module: GPUShaderModule, size: number): Promise<Dispatch> => {
      const threads = { points: P, rays: P * W, sources: S }[k.over], groups = Math.ceil(threads / size)
      return { at: await gpu.createComputePipelineAsync({ layout: whole, compute: { module, entryPoint: k.name } }), x: Math.min(groups, ROW), y: Math.ceil(groups / ROW), size }
    }
    // How many threads to a group is the card's affair: what a kernel does is the same for any. Where a group of 64 is not
    // known to be best for this card and these kernels, ticks a little way in time each kernel, and those that take long are
    // tried at each size, the fastest kept (`timed`).
    const kernels = what.kernels.map(k => k.kernel), keys = kernels.map(k => `${gpu.adapterInfo?.description ?? ''} ${P} ${W} ${k.name} ${text.length}`), known = keys.map(k => TUNED.get(k) ?? 64)
    const modules = (size: number, which: number[]) => { const g = new Lang(); for (const i of which) g.sizes[kernels[i].name] = size; return size === 64 ? module : gpu.createShaderModule({ code: g.text(which.map(i => kernels[i]), { P, W, S, WAYS, FINE }, places) }) }
    const sized = (size: number, which: number[]) => { const m = modules(size, which); return Promise.all(which.map(i => dispatch(kernels[i], m, size))) }
    const pipelines: Dispatch[] = []; for (const size of new Set(known)) { const which = kernels.map((_, i) => i).filter(i => known[i] === size); (await sized(size, which)).forEach((d, k) => { pipelines[which[k]] = d }) }
    gpu.pushErrorScope('out-of-memory'); gpu.pushErrorScope('validation')
    const buffer = (data: Int32Array | Float32Array, usage: number) => { const b = gpu.createBuffer({ size: Math.max(16, data.byteLength), usage: usage | 8 }); write(gpu, b, data); return b }
    const made = new Device(gpu, what, { state: buffer(world.state, 128 | 4), fixed: buffer(fixed, 128), ...(reals ? { reals: buffer(reals, 128 | 4) } : {}) }, pipelines, layout); made.split = split
    // Something else may be using the card: then there is no room, and the processor does it.
    const errors = [await gpu.popErrorScope(), await gpu.popErrorScope()].filter(x => x); if (errors.length) { made.end(); Device.why = errors.map(e => e!.message).join("; "); return null }
    if (gpu.features.has('timestamp-query') && keys.some(k => !TUNED.has(k))) {
      const n = kernels.length * 2, make = async (which: number[]) => { const at = await Promise.all(SIZES.map(size => sized(size, which))); return pipelines.map((p, i) => SIZES.map((_, j) => which.includes(i) ? at[j][which.indexOf(i)] : p)) }
      made.tune = { make, which: [], best: kernels.map(() => SIZES.map(() => Infinity)), tried: kernels.map(() => SIZES.map(() => 0)), at: [], keys, busy: false, wait: 2, query: gpu.createQuerySet({ type: 'timestamp', count: n }), resolve: gpu.createBuffer({ size: n * 8, usage: 0x200 | 4 }), read: gpu.createBuffer({ size: n * 8, usage: 1 | 8 }) }
    }
    return made
  }
  private get world() { return this.what instanceof Field ? this.what.world : this.what }
  /** What is held here, put on the card. */
  put() { write(this.gpu, this.buffers.state, this.world.state); if (this.what instanceof Field) write(this.gpu, this.buffers.reals!, this.what.reals) }
  /** Only these of what is held here, put on the card: lists of the world's changing numbers, of its fixed ones, of the field's. */
  putSome(state: string[], fixed: string[] = [], field: string[] = []) {
    const w = this.world, f = this.what instanceof Field ? this.what : undefined
    for (const n of state) { const l = w.layout[n]; this.gpu.queue.writeBuffer(this.buffers.state, l.at * 4, w.state as Int32Array<ArrayBuffer>, l.at, l.length) }
    for (const n of fixed) { const l = w.fixedLayout[n]; this.gpu.queue.writeBuffer(this.buffers.fixed, l.at * 4, w.fixed as Int32Array<ArrayBuffer>, l.at, l.length) }
    if (f) for (const n of field) { const l = f.layout[n]; this.gpu.queue.writeBuffer(this.buffers.reals!, l.at * 4, f.reals as Float32Array<ArrayBuffer>, l.at, l.length) }
  }
  /** Only these of the field's lists, put back here. */
  async getSome(field: string[]) {
    const f = this.what as Field
    for (const n of field) {
      const l = f.layout[n], size = l.length * 4, back = this.gpu.createBuffer({ size, usage: 1 | 8 }), encoder = this.gpu.createCommandEncoder()
      encoder.copyBufferToBuffer(this.buffers.reals!, l.at * 4, back, 0, size); this.gpu.queue.submit([encoder.finish()])
      try { await back.mapAsync(1, 0, size); f.of[n].set(new Float32Array(back.getMappedRange(0, size))) } finally { back.destroy() }
    }
    if (broken.has(this.gpu)) throw new Error('The graphics card stopped')
  }
  /** This many whole ticks. What is held here is behind until `get`. */
  run(ticks: number) {
    const { gpu, what, buffers } = this; if (what.pass) throw new Error('In the middle of a tick')
    const wide = 256, now = gpu.createBuffer({ size: wide * ticks, usage: 64 | 8 }), values = new Int32Array(wide / 4 * ticks)
    for (let k = 0; k < ticks; k++) values.set([what.tick + k, this.world.setup.seed | 0, 0, 0], k * wide / 4)
    gpu.queue.writeBuffer(now, 0, values)
    const group = gpu.createBindGroup({ layout: this.layout, entries: [{ binding: 0, resource: { buffer: buffers.state } }, { binding: 1, resource: { buffer: buffers.fixed } }, { binding: 2, resource: { buffer: now, size: 16 } }, ...(buffers.reals ? [{ binding: 3, resource: { buffer: buffers.reals, size: this.split ? this.split * 4 : undefined } }] : []), ...(this.split ? [{ binding: 4, resource: { buffer: buffers.reals!, offset: this.split * 4 } }] : [])] })
    const encoder = gpu.createCommandEncoder(), tune = this.tune && !this.tune.busy && --this.tune.wait < 0 ? this.tune : undefined
    // While trying sizes, the first tick runs each kernel on its own, timed, at the size still in the running it was tried at least.
    if (tune) this.pipelines.forEach((_, i) => { const j = tune.at[i] = tune.each ? least(tune, i) : -1, p = j < 0 ? this.pipelines[i] : tune.each![i][j], pass = encoder.beginComputePass({ timestampWrites: { querySet: tune.query, beginningOfPassWriteIndex: i * 2, endOfPassWriteIndex: i * 2 + 1 } })
      pass.setBindGroup(0, group, [0]); pass.setPipeline(p.at); pass.dispatchWorkgroups(p.x, p.y); pass.end() })
    if (ticks > (tune ? 1 : 0)) { const pass = encoder.beginComputePass()
      for (let k = tune ? 1 : 0; k < ticks; k++) { pass.setBindGroup(0, group, [k * wide]); for (const p of this.pipelines) { pass.setPipeline(p.at); pass.dispatchWorkgroups(p.x, p.y) } }
      pass.end() }
    if (tune) { const n = this.pipelines.length * 2; encoder.resolveQuerySet(tune.query, 0, n, tune.resolve, 0); encoder.copyBufferToBuffer(tune.resolve, 0, tune.read, 0, n * 8); tune.busy = true }
    gpu.queue.submit([encoder.finish()]); if (tune) void this.timed(tune); what.tick += ticks; if (what instanceof Field) what.world.tick = what.tick; void gpu.queue.onSubmittedWorkDone().then(() => now.destroy())
  }
  /**
   * Only these stretches of what is on the card, one after the other in one piece: `state` of the world's changing numbers, then
   * `reals` of the field's, each [at, length] in numbers (Card.ts reads back only the lists that are looked at).
   */
  async getRanges(state: [number, number][], reals: [number, number][]): Promise<ArrayBuffer> {
    if (broken.has(this.gpu)) throw new Error('The graphics card stopped')
    // each stretch cut into pieces of at most PIECE bytes, and as many pieces as fit put through one readable buffer at a time, as `get`
    const PIECE = 1 << 24, cuts: { from: GPUBuffer, at: number, n: number }[] = []
    for (const [list, rs] of [[this.buffers.state, state], [this.buffers.reals, reals]] as const) for (const [at, n] of rs) for (let k = 0; k < n * 4; k += PIECE) cuts.push({ from: list!, at: at * 4 + k, n: Math.min(PIECE, n * 4 - k) })
    const size = cuts.reduce((a, c) => a + c.n, 0), out = new Uint8Array(size); if (!size) return out.buffer
    const back = this.gpu.createBuffer({ size: Math.min(PIECE, size), usage: 1 | 8 })
    try {
      for (let i = 0, put = 0; i < cuts.length;) {
        const encoder = this.gpu.createCommandEncoder(); let used = 0
        for (; i < cuts.length && used + cuts[i].n <= PIECE; i++) { encoder.copyBufferToBuffer(cuts[i].from, cuts[i].at, back, used, cuts[i].n); used += cuts[i].n }
        this.gpu.queue.submit([encoder.finish()]); await back.mapAsync(1, 0, used); out.set(new Uint8Array(back.getMappedRange(0, used)), put); back.unmap(); put += used
      }
    } finally { back.destroy() }
    if (broken.has(this.gpu)) throw new Error('The graphics card stopped')
    return out.buffer
  }
  /** What is on the card, put back here. */
  async get() {
    if (broken.has(this.gpu)) throw new Error('The graphics card stopped')
    // A piece at a time, through one buffer the processor can read: a card keeps only so much of that kind of room.
    const PIECE = 1 << 24, back = this.gpu.createBuffer({ size: PIECE, usage: 1 | 8 })
    const read = async (from: GPUBuffer, to: Int32Array | Float32Array) => {
      for (let at = 0; at < to.byteLength; at += PIECE) {
        const n = Math.min(PIECE, to.byteLength - at), encoder = this.gpu.createCommandEncoder()
        encoder.copyBufferToBuffer(from, at, back, 0, n); this.gpu.queue.submit([encoder.finish()])
        await back.mapAsync(1, 0, n); new Uint8Array(to.buffer, to.byteOffset + at, n).set(new Uint8Array(back.getMappedRange(0, n))); back.unmap()
      }
    }
    try { await read(this.buffers.state, this.world.state); if (this.what instanceof Field) await read(this.buffers.reals!, this.what.reals) } finally { back.destroy() }
    if (broken.has(this.gpu)) throw new Error('The graphics card stopped')
  }
  /** What the tick just timed took, kernel by kernel: each runs from now on at the size it was fastest at. */
  private async timed(tune: Tune) {
    try { await tune.read.mapAsync(1) } catch { return }
    if (this.ended) return
    const t = new BigInt64Array(tune.read.getMappedRange().slice(0)); tune.read.unmap(); const took = (i: number) => Number(t[i * 2 + 1] - t[i * 2])
    if (!tune.each) {
      // The first look, at 64 each: only what takes a share of the tick is worth trying at other sizes.
      const all = tune.at.reduce((a, _, i) => a + took(i), 0), which = tune.at.map((_, i) => i).filter(i => took(i) > all / 50 && TUNED.get(tune.keys[i]) === undefined)
      if (!which.length || !(all > 0)) return this.untune()
      tune.which = which; tune.tried.forEach((x, i) => { if (!which.includes(i)) x.fill(TRIES) })
      try { tune.each = await tune.make(which) } catch { return this.untune() }
      if (this.ended) return; tune.busy = false; tune.wait = 0; return
    }
    tune.at.forEach((j, i) => { if (!tune.which.includes(i)) return; tune.tried[i][j]++; if (took(i) > 0) tune.best[i][j] = Math.min(tune.best[i][j], took(i)) })
    for (const i of tune.which) { const b = tune.best[i], j = b.indexOf(Math.min(...b)); if (b[j] < Infinity) { this.pipelines[i] = tune.each![i][j]; TUNED.set(tune.keys[i], SIZES[j]) } }
    // Something else on the card only makes a kernel slower: so the least time is kept, and once each size has been tried
    // enough, one tick in AGAIN tries them again, in case a size was first timed while the card was busy.
    tune.busy = false; tune.wait = tune.which.some(i => tune.tried[i][least(tune, i)] < TRIES) ? 0 : AGAIN
  }
  private untune() { const t = this.tune; this.tune = undefined; if (t) { t.query.destroy(); t.resolve.destroy(); t.read.destroy() } }
  private ended = false
  end() { this.ended = true; for (const b of Object.values(this.buffers)) b.destroy(); this.untune() }
}
/** The size kernel i is to be tried at next: the one tried least (every size, as one first timed while the card was busy may be the fastest). */
function least(tune: Tune, i: number) {
  const b = tune.best[i]; let pick = b.indexOf(Math.min(...b))
  for (let j = 0; j < SIZES.length; j++) if (tune.tried[i][j] < tune.tried[i][pick]) pick = j
  return pick
}
/** Written a piece at a time: a card keeps only so much room for what is on its way to it. */
function write(gpu: GPUDevice, to: GPUBuffer, data: Int32Array | Float32Array) {
  const PIECE = 1 << 22; for (let at = 0; at < data.length; at += PIECE) gpu.queue.writeBuffer(to, at * 4, data as Int32Array<ArrayBuffer>, at, Math.min(PIECE, data.length - at))
}
/** Cards that went away or ran out of room: what they hold is not to be believed. */
const broken = new WeakSet<GPUDevice>()
export async function device(): Promise<GPUDevice | null> {
  const gpu = (globalThis.navigator as Navigator | undefined)?.gpu; if (!gpu) return null
  try { const a = await gpu.requestAdapter({ powerPreference: 'high-performance' }); // A card that is only pretended to by the processor is slower than the processor.
    if (!a || a.info?.isFallbackAdapter || /swiftshader|llvmpipe/i.test(`${a.info?.architecture} ${a.info?.description}`)) return null; const d = await a.requestDevice({ requiredFeatures: a.features.has('timestamp-query') ? ['timestamp-query'] : [], requiredLimits: { maxStorageBufferBindingSize: a.limits.maxStorageBufferBindingSize, maxBufferSize: a.limits.maxBufferSize } }); d.addEventListener('uncapturederror', () => broken.add(d)); void d.lost.then(() => broken.add(d)); return d } catch { return null }
}

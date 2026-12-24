// The same kernels on the graphics card. One buffer of changing numbers, one of fixed ones, one of a field's, and a dispatch
// for each kernel in the rules' order. The rays it leaves are the CPU's exactly, so either can go on where the other stopped.
import { WebGPU, WIDE, type Places } from '../languages/WebGPU.ts'
import { Field } from './Field.ts'
import { World } from './World.ts'

type Dispatch = { at: GPUComputePipeline, x: number, y: number }
export class Device {
  readonly gpu: GPUDevice
  /** What runs on it: rays, or a field. */
  readonly what: World | Field
  private readonly buffers: { state: GPUBuffer, fixed: GPUBuffer, reals?: GPUBuffer }
  private readonly pipelines: Dispatch[]
  private readonly layout: GPUBindGroupLayout
  /** Why the last one could not be made on the card. */
  static why = ""
  private constructor(gpu: GPUDevice, what: World | Field, buffers: Device['buffers'], pipelines: Dispatch[], layout: GPUBindGroupLayout) { this.gpu = gpu; this.what = what; this.buffers = buffers; this.pipelines = pipelines; this.layout = layout }
  /** Null where it is too large for this device. */
  static async of(what: World | Field, gpu: GPUDevice): Promise<Device | null> {
    const world = what instanceof Field ? what.world : what; let reals = what instanceof Field ? what.reals : undefined
    let fixed = world.fixed; const places: Places = {}
    for (const [n, l] of Object.entries(world.layout)) places[n] = { buffer: 'S', at: l.at }
    for (const [n, l] of Object.entries(world.fixedLayout)) places[n] = { buffer: 'C', at: l.at }
    if (what instanceof Field) {
      for (const [n, l] of Object.entries(what.layout)) places[n] = { buffer: 'F', at: l.at }
      // The field's own tables that never change (the taps, the steering's angles, refraction's keeping): whole numbers go after
      // what the sources were told, reals after the field's own reals.
      let tail = reals!
      for (const [n, x] of Object.entries(what.extra)) {
        if (x instanceof Int32Array) { places[n] = { buffer: 'C', at: fixed.length }; const more = new Int32Array(fixed.length + x.length); more.set(fixed); more.set(x, fixed.length); fixed = more }
        else { places[n] = { buffer: 'F', at: tail.length }; const more = new Float32Array(tail.length + x.length); more.set(tail); more.set(x, tail.length); tail = more }
      }
      reals = tail
    }
    if (Math.max(world.state.byteLength, fixed.byteLength, reals?.byteLength ?? 0) > Math.min(gpu.limits.maxStorageBufferBindingSize, gpu.limits.maxBufferSize)) return null
    const { P, W, WAYS } = world.space, S = world.S, text = new WebGPU().text(what.kernels.map(k => k.kernel), { P, W, S, WAYS }, places)
    const module = gpu.createShaderModule({ code: text }), info = await module.getCompilationInfo(), bad = info.messages.find(m => m.type === 'error')
    if (bad) throw new Error(`The rules don't compile for this graphics card: ${bad.message} \`${text.split('\n')[bad.lineNum - 1]?.trim()}\``)
    const layout = gpu.createBindGroupLayout({ entries: [{ binding: 0, visibility: 4, buffer: { type: 'storage' } }, { binding: 1, visibility: 4, buffer: { type: 'read-only-storage' } }, { binding: 2, visibility: 4, buffer: { type: 'uniform', hasDynamicOffset: true } }, ...(reals ? [{ binding: 3, visibility: 4, buffer: { type: 'storage' as const } }] : [])] })
    const whole = gpu.createPipelineLayout({ bindGroupLayouts: [layout] })
    const pipelines = await Promise.all(what.kernels.map(async k => {
      const threads = { points: P, rays: P * W, sources: S }[k.kernel.over], groups = Math.ceil(threads / 64), row = WIDE / 64
      return { at: await gpu.createComputePipelineAsync({ layout: whole, compute: { module, entryPoint: k.kernel.name } }), x: Math.min(groups, row), y: Math.ceil(groups / row) }
    }))
    gpu.pushErrorScope('out-of-memory'); gpu.pushErrorScope('validation')
    const buffer = (data: Int32Array | Float32Array, usage: number) => { const b = gpu.createBuffer({ size: Math.max(16, data.byteLength), usage: usage | 8 }); write(gpu, b, data); return b }
    const made = new Device(gpu, what, { state: buffer(world.state, 128 | 4), fixed: buffer(fixed, 128), ...(reals ? { reals: buffer(reals, 128 | 4) } : {}) }, pipelines, layout)
    // Something else may be using the card: then there is no room, and the processor does it.
    const errors = [await gpu.popErrorScope(), await gpu.popErrorScope()].filter(x => x); if (errors.length) { made.end(); Device.why = errors.map(e => e!.message).join("; "); return null }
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
    for (let k = 0; k < ticks; k++) values.set([what.tick + k, this.world.setup.seed | 0], k * wide / 4)
    gpu.queue.writeBuffer(now, 0, values)
    const group = gpu.createBindGroup({ layout: this.layout, entries: [{ binding: 0, resource: { buffer: buffers.state } }, { binding: 1, resource: { buffer: buffers.fixed } }, { binding: 2, resource: { buffer: now, size: 16 } }, ...(buffers.reals ? [{ binding: 3, resource: { buffer: buffers.reals } }] : [])] })
    const encoder = gpu.createCommandEncoder(), pass = encoder.beginComputePass()
    for (let k = 0; k < ticks; k++) { pass.setBindGroup(0, group, [k * wide]); for (const p of this.pipelines) { pass.setPipeline(p.at); pass.dispatchWorkgroups(p.x, p.y) } }
    pass.end(); gpu.queue.submit([encoder.finish()]); what.tick += ticks; if (what instanceof Field) what.world.tick = what.tick; void gpu.queue.onSubmittedWorkDone().then(() => now.destroy())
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
  end() { for (const b of Object.values(this.buffers)) b.destroy() }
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
    if (!a || a.info?.isFallbackAdapter || /swiftshader|llvmpipe/i.test(`${a.info?.architecture} ${a.info?.description}`)) return null; const d = await a.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: a.limits.maxStorageBufferBindingSize, maxBufferSize: a.limits.maxBufferSize } }); d.addEventListener('uncapturederror', () => broken.add(d)); void d.lost.then(() => broken.add(d)); return d } catch { return null }
}

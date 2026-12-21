// The same kernels on the graphics card. One buffer of changing numbers, one of fixed ones, and a dispatch for each kernel
// in the rules' order. The world it leaves is the CPU's world exactly, so either can go on where the other stopped.
import { WebGPU, WIDE, type Places } from '../languages/WebGPU.ts'
import type { World } from './World.ts'

export class Device {
  readonly gpu: GPUDevice
  readonly world: World
  private readonly state: GPUBuffer
  private readonly fixed: GPUBuffer
  private readonly pipelines: { at: GPUComputePipeline, x: number, y: number }[]
  private readonly layout: GPUBindGroupLayout
  private constructor(gpu: GPUDevice, world: World, state: GPUBuffer, fixed: GPUBuffer, pipelines: Device['pipelines'], layout: GPUBindGroupLayout) { this.gpu = gpu; this.world = world; this.state = state; this.fixed = fixed; this.pipelines = pipelines; this.layout = layout }
  /** Null where the world is too large for this device, or there is no device. */
  static async of(world: World, gpu: GPUDevice): Promise<Device | null> {
    if (Math.max(world.state.byteLength, world.fixed.byteLength) > Math.min(gpu.limits.maxStorageBufferBindingSize, gpu.limits.maxBufferSize)) return null
    const places: Places = {}
    for (const [n, l] of Object.entries(world.layout)) places[n] = { buffer: 'S', at: l.at }
    for (const [n, l] of Object.entries(world.fixedLayout)) places[n] = { buffer: 'C', at: l.at }
    const { P, W, WAYS } = world.space, S = world.S, text = new WebGPU().text(world.kernels.map(k => k.kernel), { P, W, S, WAYS }, places)
    const module = gpu.createShaderModule({ code: text }), info = await module.getCompilationInfo(), bad = info.messages.find(m => m.type === 'error')
    if (bad) throw new Error(`The rules don't compile for this graphics card: ${bad.message} \`${text.split('\n')[bad.lineNum - 1]?.trim()}\``)
    const layout = gpu.createBindGroupLayout({ entries: [{ binding: 0, visibility: 4, buffer: { type: 'storage' } }, { binding: 1, visibility: 4, buffer: { type: 'read-only-storage' } }, { binding: 2, visibility: 4, buffer: { type: 'uniform', hasDynamicOffset: true } }] })
    const whole = gpu.createPipelineLayout({ bindGroupLayouts: [layout] })
    const pipelines = await Promise.all(world.kernels.map(async k => {
      const threads = { points: P, rays: P * W, sources: S }[k.kernel.over], groups = Math.ceil(threads / 64), row = WIDE / 64
      return { at: await gpu.createComputePipelineAsync({ layout: whole, compute: { module, entryPoint: k.kernel.name } }), x: Math.min(groups, row), y: Math.ceil(groups / row) }
    }))
    const buffer = (data: Int32Array, usage: number) => { const b = gpu.createBuffer({ size: Math.max(16, data.byteLength), usage: usage | 8 }); gpu.queue.writeBuffer(b, 0, data as Int32Array<ArrayBuffer>); return b }
    return new Device(gpu, world, buffer(world.state, 128 | 4), buffer(world.fixed, 128), pipelines, layout)
  }
  /** What the world holds, put on the card. */
  put() { this.gpu.queue.writeBuffer(this.state, 0, this.world.state as Int32Array<ArrayBuffer>) }
  /** This many whole ticks. The CPU's copy is behind until `get`. */
  run(ticks: number) {
    const { gpu, world } = this; if (world.pass) throw new Error('In the middle of a tick')
    const wide = 256, now = gpu.createBuffer({ size: wide * ticks, usage: 64 | 8 }), values = new Int32Array(wide / 4 * ticks)
    for (let k = 0; k < ticks; k++) values.set([world.tick + k, world.setup.seed | 0], k * wide / 4)
    gpu.queue.writeBuffer(now, 0, values)
    const group = gpu.createBindGroup({ layout: this.layout, entries: [{ binding: 0, resource: { buffer: this.state } }, { binding: 1, resource: { buffer: this.fixed } }, { binding: 2, resource: { buffer: now, size: 16 } }] })
    const encoder = gpu.createCommandEncoder(), pass = encoder.beginComputePass()
    for (let k = 0; k < ticks; k++) { pass.setBindGroup(0, group, [k * wide]); for (const p of this.pipelines) { pass.setPipeline(p.at); pass.dispatchWorkgroups(p.x, p.y) } }
    pass.end(); gpu.queue.submit([encoder.finish()]); world.tick += ticks; void gpu.queue.onSubmittedWorkDone().then(() => now.destroy())
  }
  /** What is on the card, put in the world. */
  async get() {
    const { gpu, world } = this, size = this.state.size, back = gpu.createBuffer({ size, usage: 1 | 8 }), encoder = gpu.createCommandEncoder()
    encoder.copyBufferToBuffer(this.state, 0, back, 0, size); gpu.queue.submit([encoder.finish()])
    await back.mapAsync(1); world.state.set(new Int32Array(back.getMappedRange()).subarray(0, world.state.length)); back.unmap(); back.destroy()
  }
  end() { this.state.destroy(); this.fixed.destroy() }
}
export async function device(): Promise<GPUDevice | null> {
  const gpu = (globalThis.navigator as Navigator | undefined)?.gpu; if (!gpu) return null
  try { const a = await gpu.requestAdapter({ powerPreference: 'high-performance' }); if (!a) return null; return await a.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: a.limits.maxStorageBufferBindingSize, maxBufferSize: a.limits.maxBufferSize } }) } catch { return null }
}

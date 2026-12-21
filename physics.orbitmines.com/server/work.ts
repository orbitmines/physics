// What takes long is done beside the server, and given up on after a while.
import { Worker } from 'node:worker_threads'
import type { Ask, Measured } from '../session/Measure.ts'
import type { Setup } from '../physics/World.ts'
import { availableParallelism } from 'node:os'

let running = 0; const waiting: (() => void)[] = [], most = Math.max(1, Math.min(4, availableParallelism() - 2))
export async function measured(setup: Setup, ask: Ask, seconds = 60): Promise<Measured> {
  if (running >= most) { if (waiting.length > 100) throw new Error('Too much is being measured already'); await new Promise<void>(r => waiting.push(r)) } running++
  try {
    return await new Promise((resolve, reject) => {
      const w = new Worker(new URL('./measure.worker.ts', import.meta.url), { workerData: { setup, ask, seconds }, resourceLimits: { maxOldGenerationSizeMb: 2048 } }), t = setTimeout(() => { void w.terminate(); reject(new Error(`That took longer than ${seconds} seconds`)) }, seconds * 1000 + 3000)
      /* under --watch a worker also says which files it loaded: only its answer is one */ const heard = (x: { done?: Measured, failed?: string }) => { if (!x || !('done' in x || 'failed' in x)) return; w.off('message', heard); clearTimeout(t); void w.terminate(); x.failed ? reject(new Error(x.failed)) : resolve(x.done!) }; w.on('message', heard); w.once('error', e => { clearTimeout(t); reject(e) })
    })
  } finally { running--; waiting.shift()?.() }
}

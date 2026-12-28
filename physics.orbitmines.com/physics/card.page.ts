// The page a headless Chrome runs for Node (Card.ts): it asks this computer's server for work, runs worlds on the graphics card with
// the same kernels as everywhere (Device.ts), and sends back what they hold.
import { read } from '../ray/Program.ts'
import { World, type Setup } from './World.ts'
import { Field } from './Field.ts'
import { Device, device } from './Device.ts'

type Held = { what: World | Field, card: Device }
const held = new Map<number, Held>()
const post = (path: string, body: BodyInit) => fetch(path, { method: 'POST', body })
const bytes = (x: Held) => { const w = x.what instanceof Field ? x.what.world : x.what, r = x.what instanceof Field ? x.what.reals : undefined; return new Blob([w.state as Int32Array<ArrayBuffer>, ...(r ? [r as Float32Array<ArrayBuffer>] : [])]) }
async function main() {
  const gpu = await device()
  await post('/ready', JSON.stringify({ gpu: !!gpu, why: gpu ? '' : 'no graphics card in this browser' }))
  for (;;) {
    let job: { id: number, job: number, op: string, setup?: Setup & { text: string }, level?: string, sent?: boolean, double?: boolean, ticks?: number, some?: { state: [number, number][], reals: [number, number][] } }
    try { job = await (await fetch('/job')).json() } catch { await new Promise(r => setTimeout(r, 1000)); continue }
    try {
      if (job.op === 'open') {
        const { text, ...setup } = job.setup!, w = new World({ ...setup, theory: read.theory(text) } as Setup), what = job.level === 'field' ? new Field(w, !!job.sent) : w
        const card = gpu ? await Device.of(what, gpu, { double: !!job.double }) : null
        if (!card) { await post(`/done/${job.job}`, JSON.stringify({ ok: false, why: Device.why || 'too large for this card' })); continue }
        held.set(job.id, { what, card }); await post(`/done/${job.job}`, JSON.stringify({ ok: true }))
      } else if (job.op === 'put') {
        const x = held.get(job.id)!, buf = await (await fetch(`/blob/${job.job}`)).arrayBuffer(), w = x.what instanceof Field ? x.what.world : x.what
        w.state.set(new Int32Array(buf, 0, w.state.length)); if (x.what instanceof Field) x.what.reals.set(new Float32Array(buf, w.state.byteLength, x.what.reals.length))
        x.what.tick = job.ticks!; if (x.what instanceof Field) w.tick = job.ticks!; x.card.put(); await post(`/done/${job.job}`, JSON.stringify({ ok: true }))
      } else if (job.op === 'run') {
        // `some`: only these stretches back (Card.ts, the lists looked at), else all it holds
        const x = held.get(job.id)!; if (job.ticks) x.card.run(job.ticks)
        if (job.some) await post(`/done/${job.job}`, await x.card.getRanges(job.some.state, job.some.reals)); else { await x.card.get(); await post(`/done/${job.job}`, bytes(x)) }
      } else if (job.op === 'close') { held.get(job.id)?.card.end(); held.delete(job.id); await post(`/done/${job.job}`, JSON.stringify({ ok: true })) }
    } catch (e) { await post(`/done/${job.job}`, JSON.stringify({ ok: false, why: (e as Error).message })) }
  }
}
void main()

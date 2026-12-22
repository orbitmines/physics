// The disc films' stars, laid and stepped off the page (Discs.ts makeDiscs): each frame sent back as it is made.
import { launchSpeed, makeDiscs, shownFrame } from './Discs.ts'
let discs: ReturnType<typeof makeDiscs> | undefined, upTo = -1, done = -1, busy = false
const work = () => {
  if (busy || !discs) return; busy = true
  const one = () => { if (done >= upTo) { busy = false; return } done++; discs!.forEach((d, g) => { const x = shownFrame(d, done); const xy = x.xy.slice(); postMessage({ g, xy, mid: x.mid, arms: x.arms }, { transfer: [xy.buffer] }) }); setTimeout(one, 0) }
  one()
}
onmessage = (e: MessageEvent<{ kind?: 'formed' | 'medium', upTo?: number }>) => {
  if (e.data.kind && !discs) { discs = makeDiscs(e.data.kind); discs.forEach((d, g) => postMessage({ g, speed: launchSpeed(d) })) }
  if (e.data.upTo !== undefined) upTo = Math.max(upTo, e.data.upTo)
  work()
}

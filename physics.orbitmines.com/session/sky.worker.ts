// The galaxy films' stars, laid and stepped off the page (Sky.ts Maker): the page asks for frames up to one, and each is
// sent back as it is made, so the page goes on as it is drawn.
import { Maker } from './Sky.ts'
import type { Theory } from '../ray/Program.ts'
let made: Maker | undefined, upTo = -1, busy = false
const work = () => {
  if (busy || !made) return; busy = true
  const one = () => { if (made!.done >= upTo) { busy = false; return } const frame = made!.next(); postMessage({ frame }, { transfer: [frame.xy.buffer] }); setTimeout(one, 0) }
  one()
}
onmessage = (e: MessageEvent<{ shot?: { film: string, myr: number, stars?: number }, theory?: Theory, upTo?: number }>) => {
  if (e.data.shot && !made) { made = new Maker(e.data.shot, e.data.theory); postMessage({ tags: made.tags, sun: made.laid.sun }) }
  if (e.data.upTo !== undefined) upTo = Math.max(upTo, e.data.upTo)
  work()
}

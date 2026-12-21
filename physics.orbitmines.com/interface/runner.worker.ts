// Runs a session's world beside the page, so that the page never waits for it.
import { Runner } from '../session/Runner.ts'
import { pack, unpack } from '../session/Pack.ts'
import type { Clock, Level } from '../session/Session.ts'
import type { Setup } from '../physics/World.ts'
export type In = { load: { setup: Setup, level: Level, exposing: boolean, from?: Uint8Array } } | { clock: Clock } | { expose: boolean } | { sharing: boolean } | { keep: true } | { state: number }
const post = postMessage as (x: unknown, t?: Transferable[]) => void
let sharing = false, sending = false, wrote = 0, waits: unknown
const share = async (s: unknown) => { if (sending) { waits = s; return } sending = true; const b = await pack(s); post({ share: 1, bytes: b }, [b.buffer as ArrayBuffer]); sending = false; if (waits) { const w = waits; waits = undefined; void share(w) } }
const runner = new Runner((s, last) => {
  if (sharing) { void share(s); if (last || performance.now() - wrote > 5000) { wrote = performance.now(); void runner.saved().then(pack).then(b => post({ share: 2, bytes: b })) } }
  post({ shown: s, last })
}, failed => post({ failed }))
let turn = Promise.resolve()
onmessage = ({ data: m }: MessageEvent<In>) => { turn = turn.then(async () => {
  if ('load' in m) { await runner.load(m.load.setup, m.load.level, m.load.from ? await unpack(m.load.from) : undefined); runner.expose(m.load.exposing) }
  if ('clock' in m) runner.set(m.clock)
  if ('expose' in m) runner.expose(m.expose)
  if ('sharing' in m) { sharing = m.sharing; wrote = 0 }
  if ('state' in m) { const saved = await runner.saved(); post({ state: m.state, saved }) }
}).catch(e => post({ failed: (e as Error).message })) }

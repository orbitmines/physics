// The server as one who runs a session: the same runner as a page's, with nobody looking over its shoulder.
import { parentPort } from 'node:worker_threads'
import { Runner } from '../session/Runner.ts'
import { pack, unpack } from '../session/Pack.ts'
let sending = false, wrote = -Infinity
const r = new Runner((s, last) => { void (async () => {
  if (!sending || last) { sending = true; parentPort!.postMessage({ kind: 1, bytes: await pack(s) }); sending = false }
  if (last || performance.now() - wrote > 4000) { wrote = performance.now(); parentPort!.postMessage({ tick: s.tick }); parentPort!.postMessage({ kind: 2, bytes: await pack(await r.saved()) }) }
})() }, failed => parentPort!.postMessage({ failed }))
let turn = Promise.resolve()
parentPort!.on('message', m => { turn = turn.then(async () => { if (m.load) { await r.load(m.load.setup, m.load.level, m.load.from ? await unpack(m.load.from) : undefined); r.expose(m.load.exposing); if (m.load.on) await r.resume(m.load.on.clock, m.load.on.tick) } if (m.clock) r.set(m.clock); if (m.rule) await r.rule() }).catch(e => parentPort!.postMessage({ failed: (e as Error).message })) })

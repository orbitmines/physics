// What a picture reads that is not measured yet, made here in the browser: the repository's own code for it, as `npx ray measure`
// and the galaxy runs on the graphics card do it (implementation/ray/bootstrap), with what they read and write on the server.
import { preload, written } from './shim/fs.ts'
import * as fs from './shim/fs.ts'

import type { Make } from './Making.ts'
const post = postMessage as (x: { says: string } | { done: true } | { failed: string }) => void
class Exit extends Error { code: number; constructor(code: number) { super(`exit ${code}`); this.code = code } }

onmessage = async ({ data: m }: MessageEvent<{ make: Make, fetch: string, ticket: string }>) => {
  const say = (x: string) => post({ says: x }), env = m.make.kind === 'galaxy' ? m.make.env : {}
  ;(globalThis as any).Deno = { env: { get: (k: string) => env[k] }, args: ['/repo'], exit: (c = 0) => { throw new Exit(c) }, stdout: { writeSync: (b: Uint8Array) => { const t = new TextDecoder().decode(b).replace(/\r/g, '').trim(); if (t) say(t.slice(0, 200)); return b.length } } }
  // What the repository's code prints, shown as it goes.
  for (const k of ['log', 'info', 'warn'] as const) { const was = console[k]; console[k] = (...a: unknown[]) => { was(...a); const t = a.map(String).join(' ').trim(); if (t) say(t.slice(0, 200)) } }
  try {
    await preload(m.fetch, m.ticket, say)
    if (m.make.kind === 'measure') {
      // As implementation/ray/bootstrap/visuals.ts measures: the package's own Measure.run, what it saves kept as the repository keeps it.
      const all: Record<string, { header: unknown, bytes: Uint8Array }> = {}
      for (const root of ['/repo/visuals', '/repo/data']) for (const d of fs.readdirSync(root)) { const f = `${root}/${d}/field.f32`, h = `${root}/${d}/meta.json`; if (fs.existsSync(f) && fs.existsSync(h)) all[d] = { header: JSON.parse(fs.readFileSync(h, 'utf8') as string), bytes: fs.readFileSync(f) as Uint8Array } }
      ;(globalThis as any).__measured = all
      ;(globalThis as any).__measured_save = (where: string, id: string, what: string, names: string[], columns: Record<string, ArrayLike<number>>, extra: object) => {
        const rows = columns[names[0]].length, flat = new Float32Array(names.length * rows); names.forEach((n, i) => flat.set(columns[n], i * rows))
        const header = { what, columns: names, rows, measured: new Date().toISOString(), ...(extra ?? {}) }
        fs.writeFileSync(`/repo/${where}/${id}/field.f32`, new Uint8Array(flat.buffer)); fs.writeFileSync(`/repo/${where}/${id}/meta.json`, JSON.stringify(header, null, 2) + '\n')
        all[id] = { header: JSON.parse(JSON.stringify(header)), bytes: new Uint8Array(flat.buffer) }; say(`${id}: ${rows} rows of ${names.join(', ')}`)
      }
      await import('../../visuals/visuals.ts'); const physics: any = await import('../../languages/physics.ts/index.ts')
      say(`Measuring ${m.make.ids.join(', ')} on the processor`); physics.Measure.run(physics.G, m.make.ids)
    } else {
      say(`Running ${env.RAY_GALAXY || env.RAY_ONLY || 'the galaxies'} on the graphics card`)
      if (!(navigator as any).gpu) throw new Error('This browser has no graphics card to run it on (WebGPU)')
      await import('../../implementation/ray/bootstrap/galaxy.gpu.ts')
    }
    await written(); post({ done: true })
  } catch (e) {
    if (e instanceof Exit && e.code === 0) { await written(); return post({ done: true }) }
    post({ failed: (e as Error).message })
  }
}

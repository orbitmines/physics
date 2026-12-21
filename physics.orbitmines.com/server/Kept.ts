// What a picture's run made, kept for the parameters it was made with: the same parameters are shown from here, and any
// other are run again. A key names one picture, its stamp (Visual.ray) and the parameters given it.
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, writeSync } from 'node:fs'
import { join } from 'node:path'
import { config } from './config.ts'
import { recorded } from './Recordings.ts'

const at = join(config.data, 'kept'), KEY = /^[0-9a-f]{24}$/, MOST = Number(process.env.KEPT_GB ?? 8) * 2 ** 30
mkdirSync(at, { recursive: true })
type About = { id: string, stamp: string, params: unknown, width: number, frames: number, done: boolean, when: number }
const about = (key: string): About | undefined => { try { return JSON.parse(readFileSync(join(at, `${key}.json`), 'utf8')) } catch { return undefined } }

/** Where its frames are, whole: kept here, or the repository's own film where it was made with the same stamp and nothing changed. */
export function kept(id: string, key: string, stamp: string, plain: boolean): string | undefined {
  if (!KEY.test(key)) return; const a = about(key); if (a?.done && a.id === id && a.stamp === stamp) return join(at, `${key}.f32`)
  if (!plain || !stamp) return; const h = recorded(id, 'frames.json'), f = recorded(id, 'frames.f32'); if (!h || !f) return
  try { return JSON.parse(readFileSync(h, 'utf8')).stamp === stamp ? f : undefined } catch { return undefined }
}
/** A piece of a run, at the frame it begins at. */
export function keep(key: string, x: { id: string, stamp: string, params: unknown, width: number, frames: number, from: number, done?: boolean }, bytes: Buffer) {
  if (!KEY.test(key) || !(x.width > 0 && x.frames > 0 && x.from >= 0 && x.from < x.frames) || bytes.length % (4 * x.width)) throw new Error('That is not a piece of a run')
  if ((x.from + bytes.length / 4 / x.width) > x.frames) throw new Error('Past its end')
  const file = join(at, `${key}.f32`), had = about(key); if (had?.done) return
  const fd = openSync(file, existsSync(file) ? 'r+' : 'w'); try { writeSync(fd, bytes, 0, bytes.length, x.from * x.width * 4) } finally { closeSync(fd) }
  const done = !!x.done && statSync(file).size === x.width * x.frames * 4
  writeFileSync(join(at, `${key}.json`), JSON.stringify({ id: x.id, stamp: x.stamp, params: x.params, width: x.width, frames: x.frames, done, when: Date.now() } satisfies About))
  if (done) tidy()
}
/** The oldest go first, past what is allowed. */
function tidy() {
  const all = readdirSync(at).filter(f => f.endsWith('.f32')).map(f => ({ f, ...statSync(join(at, f)) })).sort((a, b) => b.mtimeMs - a.mtimeMs); let n = 0
  for (const x of all) { n += x.size; if (n > MOST) { rmSync(join(at, x.f), { force: true }); rmSync(join(at, x.f.replace(/f32$/, 'json')), { force: true }) } }
}
/** Every picture this repository declares, by its name: what it is, and whether a picture of it was made. */
export function pictures() {
  const file = join(config.repository, 'visuals/visuals.ts'); if (!existsSync(file)) return []
  const ids = [...readFileSync(file, 'utf8').matchAll(/^ {2}"([\w.-]+)": \(\) => \{/gm)].map(m => m[1])
  return ids.map(id => { const h = recorded(id, 'frames.json') ?? recorded(id, 'meta.json'); let what = ''; try { if (h) what = String(JSON.parse(readFileSync(h, 'utf8')).about ?? '') } catch { /* none */ } return { id, what, snapshot: !!recorded(id, 'snapshot.png'), film: !!recorded(id, 'animation.webm') } })
}

/** The run of a picture as it is given, with nothing changed: what another picture reads of it (`<id>.frames`). */
export function plain(id: string): { about: About, file: string } | undefined {
  let best: { about: About, file: string } | undefined
  for (const f of readdirSync(at)) { const key = f.endsWith('.json') ? f.slice(0, -5) : ''; if (!KEY.test(key)) continue; const a = about(key); if (!a?.done || a.id !== id || JSON.stringify(a.params ?? {}) !== '{}') continue; if (!best || (a.when ?? 0) > (best.about.when ?? 0)) best = { about: a, file: join(at, `${key}.f32`) } }
  return best
}

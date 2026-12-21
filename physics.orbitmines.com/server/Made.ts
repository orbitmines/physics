// What was made in a browser that the repository's commands would have made (`npx ray measure`, the galaxy runs): kept here,
// beside the repository's own, and served the same way. And what a browser reads to make them.
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { config } from './config.ts'

const at = join(config.data, 'made')
for (const w of ['visuals', 'data']) mkdirSync(join(at, w), { recursive: true })
// Made here is found before the repository's, file by file.
config.recordings.unshift(join(at, 'visuals'), join(at, 'data'))

const ID = /^[\w.-]{1,80}$/, FILE = /^[\w.-]{1,80}\.(f32|json|bin|u8|u32|i32)$/
/** Every measured thing there is, by where the repository keeps it (visuals or data), with its files. */
export function list(): { where: string, id: string, files: Record<string, number> }[] {
  const out = new Map<string, { where: string, id: string, files: Record<string, number> }>()
  for (const root of [...config.recordings].reverse()) {
    if (!existsSync(root)) continue; const where = basename(root) === 'data' ? 'data' : 'visuals'
    for (const id of readdirSync(root)) {
      if (!ID.test(id) || id.startsWith('.')) continue; const dir = join(root, id); let files: string[]; try { if (!statSync(dir).isDirectory()) continue; files = readdirSync(dir).filter(f => FILE.test(f)) } catch { continue }
      if (!files.length) continue; const k = `${where}/${id}`, had = out.get(k)
      out.set(k, { where, id, files: { ...had?.files, ...Object.fromEntries(files.map(f => [f, statSync(join(dir, f)).size])) } })
    }
  }
  return [...out.values()]
}
/** A file a browser made, at `visuals/<id>/<file>` or `data/<id>/<file>` as the repository would have it. */
export function keepFile(path: string, bytes: Buffer) {
  const [where, id, file, ...rest] = path.split('/'); if (rest.length || !['visuals', 'data'].includes(where) || !ID.test(id) || id.startsWith('.') || !FILE.test(file)) throw new Error('Not a place a measurement is kept')
  const dir = join(at, where, id); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, file), bytes)
}
/** A picture the repository's code draws from the computer's files (a logo beside the repository): only pictures, only nearby. */
export function asset(path: string): string | undefined {
  if (!/\.(png|jpe?g|webp|svg)$/i.test(path)) return; const root = resolve(config.here, '../..'), full = resolve(config.here, '..', path)
  if (!full.startsWith(dirname(root) + sep) || !existsSync(full)) return; return full
}

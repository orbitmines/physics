// What this repository measured and filmed before: found where it is on disk, and shown from there as it is.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { Recording } from '../session/Recording.ts'
import { config } from './config.ts'
const NAME = /^[\w.-]{1,80}$/, FILES = /^(animation\.webm|snapshot\.png|field\.f32|frames\.f32|frames\.json|tracks\.json|meta\.json|frame\.\d+\.png|[\w-]+\.(png|jpe?g))$/
export function recordings(): Recording[] {
  const found = new Map<string, Recording>()
  for (const dir of config.recordings) { if (!existsSync(dir)) continue
    for (const id of readdirSync(dir)) { if (!NAME.test(id) || id.startsWith('.')) continue
      try {
        const files = Object.fromEntries(readdirSync(join(dir, id)).filter(f => FILES.test(f)).map(f => [f, statSync(join(dir, id, f)).size])); if (!Object.keys(files).some(f => /webm|f32|png/.test(f))) continue
        const had = found.get(id), read = (f: string) => { try { return files[f] && files[f] < 2e6 ? JSON.parse(readFileSync(join(dir, id, f), 'utf8')) : undefined } catch { return undefined } }, meta = read('meta.json') ?? read('frames.json')
        found.set(id, { id, files: { ...had?.files, ...files }, about: String(meta?.about ?? had?.about ?? ''), meta: meta ? Object.fromEntries(Object.entries(meta).filter(([, v]) => JSON.stringify(v).length < 3000)) as never : had?.meta })
      } catch { /* not a folder */ }
    }
  }
  return [...found.values()].sort((a, b) => a.id < b.id ? -1 : 1)
}
export function recorded(id: string, file: string): string | undefined { if (!NAME.test(id) || id.startsWith('.') || !FILES.test(file)) return; return config.recordings.map(d => join(d, id, file)).find(existsSync) }

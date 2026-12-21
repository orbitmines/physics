/*
 * WHAT IS KEPT BESIDE THE SEED. A repository picture changed in the editor is written at once, by who runs this server, as
 * `<id>.edits.json` next to the Ray file that declares it (`visual "<id>"`): how it is run, how it looks, and where its painting
 * branches into layers. The Ray stays as it was; a session that opens the picture starts from it with these on top, and
 * `ray visuals` generates it with them (implementation/ray/bootstrap/layers.ts, Edits).
 */
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { config } from './config.ts'
import type { Edits } from '../../implementation/ray/bootstrap/layers.ts'

const ROOT = join(config.repository, 'implementation')
let declared: Map<string, string> | null = null, scanned = 0
/** Every picture a theory declares, and the Ray file that does: read again when looked for and not found, at most every few seconds. */
function where(id: string): string | undefined {
  if (!declared || !declared.has(id) && Date.now() - scanned > 5000) {
    declared = new Map(); scanned = Date.now()
    const walk = (d: string) => { for (const n of readdirSync(d)) { if (n === 'node_modules' || n.startsWith('.')) continue; const f = join(d, n), s = statSync(f); if (s.isDirectory()) walk(f); else if (n.endsWith('.ray')) for (const m of readFileSync(f, 'utf8').matchAll(/^\s*visual\s+"([^"]+)"/gm)) if (!declared!.has(m[1])) declared!.set(m[1], f) } }
    if (existsSync(ROOT)) walk(ROOT)
  }
  return declared.get(id)
}
const safe = (id: string) => { if (!/^[\w.-]{1,120}$/.test(id)) throw new Error('Not a picture'); return id }
/** Where a picture's edits are kept, repository-relative: next to the Ray that declares it. */
export function pathOf(id: string): string | undefined { const ray = where(safe(id)); return ray ? relative(config.repository, join(dirname(ray), `${id}.edits.json`)) : undefined }
/** What was kept of a picture, if anything. */
export function read(id: string): Edits | undefined {
  const p = pathOf(id); if (!p) return; const f = join(config.repository, p); if (!existsSync(f)) return
  try { const e = JSON.parse(readFileSync(f, 'utf8')) as Edits; return e?.id === id ? e : undefined } catch { return }
}
const empty = (x: unknown): boolean => x === undefined || x === null || (typeof x === 'object' && (Array.isArray(x) ? x.length === 0 : Object.values(x as object).every(empty)))
/** Kept, or taken away where nothing is changed any more: the seed alone is the picture again. */
export function write(e: Edits): string {
  const p = pathOf(e.id); if (!p) throw new Error(`No Ray file declares the picture ${e.id}`); const f = join(config.repository, p)
  const kept: Edits = { id: e.id, ...(empty(e.params) ? {} : { params: e.params }), ...(empty(e.look) ? {} : { look: e.look }), ...(e.split?.length && !empty(e.look?.layers) || e.look?.order?.length ? { split: e.split } : {}) }
  if (!kept.params && !kept.look) { if (existsSync(f)) rmSync(f); return p }
  const text = JSON.stringify({ ...kept, changed: new Date().toISOString() }, null, 1) + '\n'
  if (existsSync(f)) { try { const was = JSON.parse(readFileSync(f, 'utf8')); delete was.changed; if (JSON.stringify(was) === JSON.stringify(kept)) return p } catch { /* written anew */ } }
  writeFileSync(f, text); return p
}

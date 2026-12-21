// What the generated package works out the same way every time, remembered: answers of its pure methods, by picture and by the
// package's build, so that a picture is set up at once the second time. And where in the repository's Ray a method is written.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { config } from './config.ts'

const at = join(config.data, 'memo'); mkdirSync(at, { recursive: true })
const PACKAGE = join(config.here, '../languages/physics.ts/src/physics.ts')
/** The package's build: what was remembered of another build is not used. */
const build = () => existsSync(PACKAGE) ? String(Math.round(statSync(PACKAGE).mtimeMs)) : '0'
const file = (id: string) => join(at, `${id.replace(/[^\w.-]/g, '_')}.${build()}.json`)
export function memo(id: string): Record<string, unknown> { try { return JSON.parse(readFileSync(file(id), 'utf8')) } catch { return {} } }
export function remember(id: string, more: Record<string, unknown>) {
  const all = { ...memo(id), ...more }, text = JSON.stringify(all); if (text.length > 4e6) return
  writeFileSync(file(id), text)
}

const RAY = join(config.here, '../implementation')
let index: { file: string, line: number, cls: string, name: string }[] | null = null
/** Every method and getter of every class in the repository's Ray, by class and name. */
function methods() {
  if (index) return index; index = []
  const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (f !== 'node_modules' && f !== 'gen' && f !== 'ray') walk(p) } else if (f.endsWith('.ray')) read(p) } }
  const read = (p: string) => {
    let cls = ''; readFileSync(p, 'utf8').split('\n').forEach((l, i) => {
      const c = /^(\w+)(?:: \w+ = class|\s*\+=|\s*:?=\s*class| extends)/.exec(l) ?? /^class (\w+)/.exec(l); if (c) cls = c[1]
      const m = /^ {2}(?:static )?(?:[\w|]+ \| )?(\w+) \(/.exec(l) ?? /^ {2}(?:static )?(\w+)(?:\s*:\s*[^=]+)?\s*=/.exec(l); if (m && cls) index!.push({ file: relative(join(config.here, '..'), p), line: i + 1, cls, name: m[1] })
    })
  }
  if (existsSync(RAY)) walk(RAY); return index
}
/** Where `Class.name` is written in Ray, and the lines of it: up to the next member. */
export function source(cls: string, name: string): { file: string, line: number, text: string } | null {
  const all = methods(), k = all.findIndex(m => m.cls === cls && m.name === name) >= 0 ? all.findIndex(m => m.cls === cls && m.name === name) : all.findIndex(m => m.name === name)
  if (k < 0) return null; const m = all[k], lines = readFileSync(join(config.here, '..', m.file), 'utf8').split('\n'), next = all[k + 1]?.file === m.file ? all[k + 1].line - 1 : Math.min(lines.length, m.line + 60)
  let from = m.line - 1; while (from > 0 && /^\s*(\*|\/\*)/.test(lines[from - 1])) from--
  return { file: m.file, line: m.line, text: lines.slice(from, Math.min(next, m.line + 80)).join('\n').trimEnd() }
}
/** Where a picture is defined (`visual "id" () => …`), and the method it calls, as the repository writes them. */
export function made(id: string): { file: string, line: number, text: string, by?: { cls: string, name: string, file: string, line: number, text: string } } | null {
  const files: string[] = [], walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (f !== 'node_modules' && f !== 'gen') walk(p) } else if (f.endsWith('.ray')) files.push(p) } }
  if (existsSync(RAY)) walk(RAY)
  for (const p of files) {
    const lines = readFileSync(p, 'utf8').split('\n'), i = lines.findIndex(l => l.includes(`visual "${id}"`)); if (i < 0) continue
    const text = lines[i].trim(), call = /=>\s*(\w+)\.(\w+)/.exec(text), by = call ? source(call[1], call[2]) : null
    return { file: relative(join(config.here, '..'), p), line: i + 1, text, ...(by && call ? { by: { cls: call[1], name: call[2], ...by } } : {}) }
  }
  return null
}

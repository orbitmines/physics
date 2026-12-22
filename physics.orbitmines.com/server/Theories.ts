// Theories of one's own, kept by this server for everyone who reaches it: written as Ray, read back before they are kept.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { config } from './config.ts'
import { theoryDropped, theoryWritten } from './Repo.ts'
const { read, write } = await import('../ray/Program.ts')

const at = join(config.data, 'theories'); mkdirSync(at, { recursive: true })
export type Kept = { name: string, text: string, by: string, when: number, rules: number }
const slug = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'theory'
/** Kept under its name: the same name again is that theory, written over. */
export function keepTheory(text: string, by: string): Kept {
  if (text.length > 200_000) throw new Error('That theory is too long to keep')
  const t = read.theory(text), clean = write.theory(t), k = { name: t.name, text: clean, by: by.slice(0, 40), when: Date.now(), rules: t.rules.length }
  writeFileSync(join(at, `${slug(t.name)}.json`), JSON.stringify(k)); theoryWritten(t.name, clean); return k
}
/** A kept theory no longer kept, by its name. */
export function forgetTheory(name: string) { const f = join(at, `${slug(name)}.json`); if (!existsSync(f)) throw new Error(`No theory kept as ${name}`); rmSync(f); theoryDropped(name) }
export function theories(): Kept[] {
  return readdirSync(at).filter(f => f.endsWith('.json')).flatMap(f => { try { return [JSON.parse(readFileSync(join(at, f), 'utf8')) as Kept] } catch { return [] } }).sort((a, b) => b.when - a.when)
}

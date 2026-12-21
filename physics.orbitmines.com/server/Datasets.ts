// EVERY DATASET THERE IS, one way: what the repository measured (visuals/<id>), what it borrowed from the people who measured it
// (data/<id>), what was made here, and what someone wrote. Each is columns of numbers under a header, as Visual.ray's Measured
// reads them (field.f32, every column after the one before it, and meta.json). A dataset changed here is this server's own
// copy, read by every picture in place of the repository's; the one before it is kept, so a change is taken back.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { config } from './config.ts'
import { list as listed } from './Made.ts'
import { borrowed } from './Data.ts'

const ID = /^[\w.-]{1,80}$/, own = join(config.data, 'made'), before = join(config.data, 'made', '.before')
export type Where = 'visuals' | 'data'
export type Header = { what?: string, columns: string[], rows: number, names?: string[], source?: string, paper?: string, units?: string[], [k: string]: unknown }
export type Dataset = { id: string, where: Where, header: Header, kind: 'measured' | 'borrowed' | 'made here' | 'written here', changed: boolean, bytes: number, readBy: string[] }

const readsOf = join(config.data, 'reads.json')
let reads: Record<string, string[]> = {}; try { reads = JSON.parse(readFileSync(readsOf, 'utf8')) } catch { /* none yet */ }
/** A picture read this dataset: so a dataset says which pictures it is seen in. */
export function wasRead(id: string, by: string) { if (!ID.test(id) || !ID.test(by)) return; const k = reads[id] ??= []; if (k.includes(by)) return; k.push(by); writeFileSync(readsOf, JSON.stringify(reads)) }

const ownDir = (where: Where, id: string) => join(own, where, id)
function found(id: string): { where: Where, dir: string } | undefined {
  for (const where of ['visuals', 'data'] as const) { const d = ownDir(where, id); if (existsSync(join(d, 'meta.json'))) return { where, dir: d } }
  // The repository's: where its numbers are, before a place that has only its header.
  let header: { where: Where, dir: string } | undefined
  for (const root of config.recordings) { const d = join(root, id); if (!existsSync(join(d, 'meta.json'))) continue; const at = { where: (root.endsWith('data') ? 'data' : 'visuals') as Where, dir: d }; if (existsSync(join(d, 'field.f32'))) return at; header ??= at }
  return header
}
const headerOf = (dir: string): Header => JSON.parse(readFileSync(join(dir, 'meta.json'), 'utf8'))

/** Every dataset there is, with what it holds and which pictures read it. */
export function datasets(): Dataset[] {
  const out: Dataset[] = []
  for (const { id, where, files } of listed()) {
    if (!files['meta.json'] || id.startsWith('.')) continue; const f = found(id); if (!f) continue
    let h: Header; try { h = headerOf(f.dir) } catch { continue } if (!Array.isArray(h.columns)) continue
    const mine = f.dir.startsWith(own), wrote = mine && !!h.written, kind = wrote ? 'written here' : where === 'data' && borrowed(id) ? 'borrowed' : mine ? 'made here' : 'measured'
    out.push({ id, where: where as Where, header: h, kind, changed: mine && existsSync(join(before, id)), bytes: sizeOf(id), readBy: reads[id] ?? [] })
  }
  return out.sort((a, b) => a.id.localeCompare(b.id))
}

/** A dataset's header and its numbers, column by column: `from` and `count` rows of it. Not made yet: what makes it is said. */
export function readDataset(id: string, from = 0, count = 200): { header: Header, columns: Record<string, number[]>, from: number, rows: number } {
  const f = found(id); if (!f) throw new Error(`There is no dataset ${id}`)
  const h = headerOf(f.dir), file = join(f.dir, 'field.f32')
  if (!existsSync(file)) throw new Error(`${id} is not made yet: open a picture that reads it, and it is made there`)
  const b = readFileSync(file), all = new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4), rows = h.rows, a = Math.max(0, Math.min(rows, from)), z = Math.min(rows, a + Math.max(0, count))
  const columns: Record<string, number[]> = {}; h.columns.forEach((c, i) => { columns[c] = Array.from(all.subarray(i * rows + a, i * rows + z)) })
  return { header: h, columns, from: a, rows }
}
function whole(id: string) { const f = found(id)!; const h = headerOf(f.dir), b = readFileSync(join(f.dir, 'field.f32')), all = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); return { f, h, cols: h.columns.map((_, i) => Array.from(all.subarray(i * h.rows, (i + 1) * h.rows))) } }

/** Kept as this server's own: what was here before is put aside first, so it can be taken back. */
function keep(id: string, where: Where, h: Header, cols: number[][], by: string) {
  if (!ID.test(id) || id.startsWith('.')) throw new Error('A dataset\'s name is letters, digits, dots and dashes')
  const rows = cols[0]?.length ?? 0; if (cols.some(c => c.length !== rows)) throw new Error('Every column must have as many rows')
  if (h.columns.length !== cols.length) throw new Error('As many columns as names')
  const dir = ownDir(where, id)
  if (existsSync(dir)) { const n = join(before, id, String(Date.now())); mkdirSync(join(before, id), { recursive: true }); cpSync(dir, n, { recursive: true }) }
  else mkdirSync(join(before, id), { recursive: true }) // the repository's own is what is before it
  mkdirSync(dir, { recursive: true }); const flat = new Float32Array(cols.length * rows); cols.forEach((c, i) => flat.set(c, i * rows))
  writeFileSync(join(dir, 'field.f32'), flat); writeFileSync(join(dir, 'meta.json'), JSON.stringify({ ...h, rows, changed: new Date().toISOString(), by }, null, 2) + '\n')
}

export type Change =
  | { do: 'new', what?: string, columns: string[], rows?: number[][], where?: Where }
  | { do: 'add', rows: number[][] }                       // rows at the end, each one number per column
  | { do: 'set', row: number, column: string, value: number }
  | { do: 'drop', rows: number[] }
  | { do: 'column', name: string, values?: number[] }        // a column more (nought where no value is given)
  | { do: 'header', what?: string, units?: string[], names?: string[], source?: string }
  | { do: 'replace', columns: string[], rows: number[][] }   // all of it, as rows (one CSV pasted in)

/** A dataset changed: by `by`, kept as this server's own. Says what it holds after. */
export function changeDataset(id: string, c: Change, by: string): Dataset {
  if (c.do === 'new') {
    if (found(id)) throw new Error(`${id} is there already`); const cols = c.columns.map((_, i) => (c.rows ?? []).map(r => +r[i] || 0))
    keep(id, c.where ?? 'data', { what: c.what ?? '', columns: c.columns, rows: cols[0]?.length ?? 0, written: true }, cols, by)
  } else {
    if (!found(id)) throw new Error(`There is no dataset ${id}`); const { f, h, cols } = whole(id), at = (n: string) => { const i = h.columns.indexOf(n); if (i < 0) throw new Error(`${id} has no column ${n}: it has ${h.columns.join(', ')}`); return i }
    if (c.do === 'add') for (const r of c.rows) { if (r.length !== cols.length) throw new Error(`A row is ${cols.length} numbers: ${h.columns.join(', ')}`); r.forEach((v, i) => cols[i].push(+v)) }
    else if (c.do === 'set') { if (!(c.row >= 0 && c.row < h.rows)) throw new Error(`${id} has rows 0 to ${h.rows - 1}`); cols[at(c.column)][c.row] = +c.value }
    else if (c.do === 'drop') { const gone = new Set(c.rows); for (let i = 0; i < cols.length; i++) cols[i] = cols[i].filter((_, r) => !gone.has(r)) }
    else if (c.do === 'column') { if (h.columns.includes(c.name)) throw new Error(`${id} has ${c.name} already`); h.columns = [...h.columns, c.name]; cols.push(Array.from({ length: h.rows }, (_, i) => +(c.values?.[i] ?? 0))) }
    else if (c.do === 'header') { for (const k of ['what', 'units', 'names', 'source'] as const) if (c[k] !== undefined) (h as Record<string, unknown>)[k] = c[k] }
    else if (c.do === 'replace') { h.columns = c.columns; cols.length = 0; c.columns.forEach((_, i) => cols.push(c.rows.map(r => +r[i] || 0))) }
    keep(id, f.where, h, cols, by)
  }
  return datasets().find(d => d.id === id)!
}

/** The last change taken back: the copy before it, or the repository's own where it was the first. */
export function takeBack(id: string): string {
  const f = found(id), b = join(before, id); if (!f || !f.dir.startsWith(own) || !existsSync(b)) throw new Error(`${id} was not changed here`)
  const kept = readdirSync(b).filter(x => /^\d+$/.test(x)).sort((x, y) => +x - +y)
  rmSync(f.dir, { recursive: true, force: true })
  if (kept.length) { renameSync(join(b, kept.at(-1)!), f.dir); return `${id} is as it was before its last change` }
  rmSync(b, { recursive: true, force: true }); return found(id) ? `${id} is the repository's own again` : `${id} is gone (it was written here)`
}
/** As rows of text, a header line first. */
export function csvOf(id: string) { const { h, cols } = whole(id); return [h.columns.join(','), ...Array.from({ length: h.rows }, (_, r) => cols.map(c => c[r]).join(','))].join('\n') + '\n' }
/** Rows of text, as pasted in: a first line of names when it is not numbers. */
export function rowsOf(text: string): { columns?: string[], rows: number[][] } {
  const lines = text.trim().split(/\r?\n/).map(l => l.split(/[,\t;]|\s{2,}/).map(x => x.trim())).filter(l => l.some(Boolean))
  const named = lines[0]?.some(x => x && !Number.isFinite(+x)), rows = (named ? lines.slice(1) : lines).map(l => l.map(Number))
  if (rows.some(r => r.some(x => !Number.isFinite(x)))) throw new Error('Every value but the first line\'s must be a number')
  return { columns: named ? lines[0] : undefined, rows }
}
export const sizeOf = (id: string) => { const f = found(id); return f && existsSync(join(f.dir, 'field.f32')) ? statSync(join(f.dir, 'field.f32')).size : 0 }

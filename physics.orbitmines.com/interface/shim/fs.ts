// node:fs, as far as the repository's measuring scripts use it, in a browser: what is measured is read from the server before
// they begin, and what they write is kept on the server as the repository would have it (`/repo/visuals/<id>/<file>`).
const files = new Map<string, Uint8Array | string>()
let base = '', ticket = '', writes: Promise<unknown> = Promise.resolve()
const under = (p: string) => p.replace(/^\/repo\//, '')
/** Everything measured, read in: each one's meta.json and numbers, under /repo/visuals or /repo/data. */
export async function preload(at: string, t: string, say: (x: string) => void) {
  base = at; ticket = t
  const all: { where: string, id: string, files: Record<string, number> }[] = await (await fetch(`${base}/made?t=${ticket}`)).json()
  let n = 0
  await Promise.all(all.map(async ({ where, id, files: fs }) => {
    for (const f of Object.keys(fs)) {
      const r = await fetch(`${base}/recordings/${encodeURIComponent(id)}/${f}?t=${ticket}`); if (!r.ok) continue
      files.set(`/repo/${where}/${id}/${f}`, f.endsWith('.json') ? await r.text() : new Uint8Array(await r.arrayBuffer())); say(`Reading what was measured: ${++n} files`)
    }
  }))
}
/** Written so far, kept on the server: waited for before it is said to be done. */
export const written = () => writes
export function existsSync(p: string) { const k = p.replace(/\/$/, ''); if (files.has(k)) return true; for (const f of files.keys()) if (f.startsWith(k + '/')) return true; return false }
export function mkdirSync() { }
export function readdirSync(p: string) { const k = p.replace(/\/$/, '') + '/', out = new Set<string>(); for (const f of files.keys()) if (f.startsWith(k)) out.add(f.slice(k.length).split('/')[0]); return [...out].sort() }
export function statSync(p: string) { const f = files.get(p), dir = !f && existsSync(p); return { isDirectory: () => dir, isFile: () => !!f, size: typeof f === 'string' ? f.length : f?.byteLength ?? 0 } }
export function readFileSync(p: string, how?: string | { encoding?: string }) {
  const f = files.get(p); if (f === undefined) throw Object.assign(new Error(`ENOENT: ${p} is not here`), { code: 'ENOENT' })
  const text = how === 'utf8' || (typeof how === 'object' && how?.encoding === 'utf8'); return text ? typeof f === 'string' ? f : new TextDecoder().decode(f) : typeof f === 'string' ? new TextEncoder().encode(f) : f
}
export function writeFileSync(p: string, data: string | ArrayBufferView | ArrayBuffer) {
  const bytes = typeof data === 'string' ? data : data instanceof ArrayBuffer ? new Uint8Array(data.slice(0)) : new Uint8Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength))
  files.set(p, bytes); const path = under(p)
  writes = writes.then(() => fetch(`${base}/made?path=${encodeURIComponent(path)}&t=${ticket}`, { method: 'PUT', body: bytes as BodyInit })).then(r => { if (!r.ok) throw new Error(`${path} could not be kept here (${r.status})`) })
}
export const appendFileSync = (p: string, data: string) => writeFileSync(p, String(files.get(p) ?? '') + data)
export const promises = { readFile: async (p: string, how?: string) => readFileSync(p, how), writeFile: async (p: string, d: string) => writeFileSync(p, d) }
export default { existsSync, mkdirSync, readdirSync, statSync, readFileSync, writeFileSync, appendFileSync, promises }

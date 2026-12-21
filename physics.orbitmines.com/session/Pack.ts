// Lists of numbers sent as they are: a line saying what is in it, then the numbers, made smaller. Not JSON, which would be ten times the size.
const TYPES = { Int32Array, Float32Array, Uint8Array, Int8Array } as const
type Numbers = Int32Array | Float32Array | Uint8Array | Int8Array
const press = async (x: Uint8Array, s: CompressionStream | DecompressionStream, most = Infinity) => {
  const w = s.writable.getWriter(); void w.write(x as Uint8Array<ArrayBuffer>).catch(() => { }); void w.close().catch(() => { })
  const parts: Uint8Array[] = []; let size = 0
  for (const r = s.readable.getReader(); ;) { const { done, value } = await r.read(); if (done) break; size += value.length; if (size > most) throw new Error('Too large'); parts.push(value) }
  const out = new Uint8Array(size); let at = 0; for (const p of parts) { out.set(p, at); at += p.length } return out
}
export async function pack(x: unknown): Promise<Uint8Array> {
  const lists: Numbers[] = [], head = new TextEncoder().encode(JSON.stringify(x, (_, v) => ArrayBuffer.isView(v) ? { $: lists.push(v as Numbers) - 1, t: v.constructor.name, n: (v as Numbers).length } : v))
  const pad = (n: number) => (n + 3) & ~3, size = 4 + pad(head.length) + lists.reduce((a, l) => a + pad(l.byteLength), 0), out = new Uint8Array(size)
  new DataView(out.buffer).setUint32(0, head.length, true); out.set(head, 4); let at = 4 + pad(head.length)
  for (const l of lists) { out.set(new Uint8Array(l.buffer, l.byteOffset, l.byteLength), at); at += pad(l.byteLength) }
  return press(out, new CompressionStream('gzip'))
}
export async function unpack<T>(x: Uint8Array): Promise<T> {
  const all = await press(x, new DecompressionStream('gzip'), 1e9), n = new DataView(all.buffer).getUint32(0, true), pad = (k: number) => (k + 3) & ~3; let at = 4 + pad(n)
  const head = JSON.parse(new TextDecoder().decode(all.subarray(4, 4 + n))), lists: [Record<string, unknown> | unknown[], string, { t: keyof typeof TYPES, n: number, $: number }][] = []
  const find = (o: Record<string, unknown>) => { for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object') { if ('$' in v && 't' in v) lists.push([o, k, v as never]); else find(v as Record<string, unknown>) } }
  find(head)
  for (const [o, k, v] of lists.sort((a, b) => a[2].$ - b[2].$)) { const T = Object.hasOwn(TYPES, v.t) ? TYPES[v.t] : undefined; if (!T || at + v.n * T.BYTES_PER_ELEMENT > all.length) throw new Error('Not what was packed'); (o as Record<string, unknown>)[k] = new T(all.buffer, at, v.n); at += pad(v.n * T.BYTES_PER_ELEMENT) }
  return head as T
}

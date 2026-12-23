/*
 * A FILM OF THE RUN, MADE TICK BY TICK. Not a recording of the screen: every tick is drawn as it is when it is there (and, for a
 * film whose frames are still being made, when they are made), and given its own place in the film, 1/60 s after the last - so
 * however long a tick takes to draw, the film plays evenly. Encoded in the browser (WebCodecs) and written as a WebM.
 */

/** EBML, the WebM's own way of writing: an id, how long, what is in it. */
const idBytes = (id: number) => { const b: number[] = []; for (let v = id; v > 0; v = Math.floor(v / 256)) b.unshift(v & 255); return b }
function sizeBytes(n: number) { const b = new Uint8Array(8); b[0] = 1; let v = n; for (let i = 7; i > 0; i--) { b[i] = v & 255; v = Math.floor(v / 256) } return b }
const uint = (n: number) => { const b: number[] = []; let v = n; do { b.unshift(v & 255); v = Math.floor(v / 256) } while (v > 0); return new Uint8Array(b) }
const float = (n: number) => { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, n); return b }
const text = (s: string) => new TextEncoder().encode(s)
type Part = Uint8Array | Part[]
const flat = (p: Part): Uint8Array[] => p instanceof Uint8Array ? [p] : p.flatMap(flat)
const join = (ps: Uint8Array[]) => { const out = new Uint8Array(ps.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of ps) { out.set(p, o); o += p.length } return out }
const el = (id: number, ...body: Part[]): Uint8Array => { const b = join(body.flatMap(flat)); return join([new Uint8Array(idBytes(id)), sizeBytes(b.length), b]) }

type Chunk = { data: Uint8Array, ms: number, key: boolean }
function webm(chunks: Chunk[], width: number, height: number, codec: string, frameMs: number) {
  const head = el(0x1A45DFA3, el(0x4286, uint(1)), el(0x42F7, uint(1)), el(0x42F2, uint(4)), el(0x42F3, uint(8)), el(0x4282, text('webm')), el(0x4287, uint(4)), el(0x4285, uint(2)))
  const info = el(0x1549A966, el(0x2AD7B1, uint(1e6)), el(0x4489, float(chunks.length ? chunks.at(-1)!.ms + frameMs : 0)), el(0x4D80, text('physics.orbitmines.com')), el(0x5741, text('physics.orbitmines.com')))
  const tracks = el(0x1654AE6B, el(0xAE, el(0xD7, uint(1)), el(0x73C5, uint(1)), el(0x83, uint(1)), el(0x86, text(codec)), el(0x23E383, uint(Math.round(frameMs * 1e6))), el(0xE0, el(0xB0, uint(width)), el(0xBA, uint(height)))))
  // a cluster at every key frame (and at least every 30 s, so a block's time from its cluster's fits in 16 bits)
  const clusters: Uint8Array[] = []; let at = 0
  while (at < chunks.length) {
    const start = chunks[at].ms, blocks: Uint8Array[] = []
    do {
      const c = chunks[at], rel = Math.round(c.ms - start), h = new Uint8Array(4); h[0] = 0x81; h[1] = (rel >> 8) & 255; h[2] = rel & 255; h[3] = c.key ? 0x80 : 0
      blocks.push(el(0xA3, h, c.data)); at++
    } while (at < chunks.length && !chunks[at].key && chunks[at].ms - start < 30000)
    clusters.push(el(0x1F43B675, el(0xE7, uint(Math.round(start))), ...blocks))
  }
  return new Blob([head, el(0x18538067, info, tracks, ...clusters)] as BlobPart[], { type: 'video/webm' })
}

export type Filmer = {
  /** Show tick t, `phase` of the way in from the tick before (1: all there), and wait until it is drawn as it should be. */
  show(t: number, phase: number): Promise<void>
  canvas: HTMLCanvasElement
}
/**
 * Draws ticks `from` to `to` (inclusive) one after the other at `speed` ticks a second of film, as the clock plays them: slower than
 * 60, each tick comes in over several frames, as it does on screen; faster, frames fall on every so many ticks. `said` is told how
 * far it is; `stopped`, asked between frames, ends it early with what there is.
 */
export async function filmTicks(f: Filmer, from: number, to: number, speed: number, said: (done: number, of: number) => void, stopped: () => boolean): Promise<Blob> {
  if (typeof VideoEncoder === 'undefined') throw new Error('This browser can\'t make films (no WebCodecs)')
  await f.show(from, 1)
  const width = f.canvas.width & ~1, height = f.canvas.height & ~1, frameMs = 1000 / 60, chunks: Chunk[] = []
  const tries: [string, string][] = [['vp09.00.41.08', 'V_VP9'], ['vp8', 'V_VP8']]
  let pick: [string, string] | undefined
  for (const t of tries) if ((await VideoEncoder.isConfigSupported({ codec: t[0], width, height, bitrate: 16e6 })).supported) { pick = t; break }
  if (!pick) throw new Error('This browser can\'t make WebM films')
  let failed: Error | undefined
  const enc = new VideoEncoder({ output: (c) => { const data = new Uint8Array(c.byteLength); c.copyTo(data); chunks.push({ data, ms: c.timestamp / 1000, key: c.type === 'key' }) }, error: e => { failed = e as Error } })
  enc.configure({ codec: pick[0], width, height, bitrate: 16e6, framerate: 60 })
  // drawn into a canvas of even size, the encoder's
  const even = document.createElement('canvas'); even.width = width; even.height = height; const g = even.getContext('2d')!
  const per = speed < 60 ? Math.max(1, Math.round(60 / speed)) : 1, every = speed > 60 ? Math.round(speed / 60) : 1, frames: [number, number][] = []
  for (let t = from; t <= to; t += every) for (let j = 1; j <= (t === from ? 1 : per); j++) frames.push([t, j / per])
  for (let k = 0; k < frames.length && !stopped() && !failed; k++) {
    const [t, phase] = frames[k]; await f.show(t, phase)
    g.drawImage(f.canvas, 0, 0)
    const frame = new VideoFrame(even, { timestamp: Math.round(k * frameMs * 1000), duration: Math.round(frameMs * 1000) })
    enc.encode(frame, { keyFrame: k % 120 === 0 }); frame.close()
    while (enc.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 5))
    said(k + 1, frames.length)
  }
  await enc.flush(); enc.close()
  if (failed) throw failed
  return webm(chunks, width, height, pick[1], frameMs)
}

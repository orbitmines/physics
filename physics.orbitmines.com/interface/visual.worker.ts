// One of this repository's pictures (visuals/visuals.ts, generated from Visual.ray), drawn live beside the page: its
// painter on a canvas handed over, and where it is a run of the Medium, that run on the graphics card as record.gpu.ts
// does it. What a run makes is sent back frame by frame, so that the server can keep it for the same parameters.
import { VISUALS } from '../../visuals/visuals.ts'
import * as physics from '../../languages/physics.ts/index.ts'
import { medium } from '../../languages/physics.ts/src/webgpu.ts'

import { params as older, type Seed, type Field, type Hit, type In, type Look, type Out, type Params, type Placed, type Value } from '../session/Picture.ts'
const post = postMessage as (x: Out, t?: Transferable[]) => void
const P = physics as any
/*
 * The painter reads a colour's digits again for every point of every frame. The same answers, remembered: a colour's character
 * codes once, and the 256 two-digit spellings once. Nothing it draws changes; a frame of the inner solar system goes from
 * about three seconds to a fraction of one.
 */
{
  const codes = new Map<string, number[]>(), digit = (c: number) => c >= 97 ? c - 87 : c >= 65 ? c - 55 : c - 48
  P.Panel.hex = (c: string, at: number) => { let k = codes.get(c); if (!k) { if (codes.size > 4096) codes.clear(); codes.set(c, k = Array.from(c, ch => ch.codePointAt(0)!)) } return digit(k[at]) * 16 + digit(k[at + 1]) }
  const two = P.Panel.hex2, spelt = Array.from({ length: 256 }, (_, v) => two(v) as string)
  P.Panel.hex2 = (v: number) => Number.isInteger(v) && v >= 0 && v <= 255 ? spelt[v] : two(v)
}

// ---- The host's half of a Surface, as bootstrap/visuals.ts has it, on a canvas of this worker's own ----
class Canvas extends P.Surface {
  ctx: OffscreenCanvasRenderingContext2D; off?: OffscreenCanvas
  /*
   * WHAT DREW WHAT. Where the page was clicked, every drawing that covers it is noted with the methods that drew it; and now and
   * then any drawing at all, for which classes paint this picture (and so which colours it reads).
   */
  probe?: { x: number, y: number }; hits: Hit[] = []; ops = 0; classes = new Set<string>(); sampling = false
  private box = [Infinity, Infinity, -Infinity, -Infinity]
  /** The path as drawn: lines from point to point, and arcs, for whether a line passes near where was clicked. */
  private segs: number[][] = []; private pen: number[] | null = null
  private local() { const m = this.ctx.getTransform().inverse(), p = this.probe!; return { x: m.a * p.x + m.c * p.y + m.e, y: m.b * p.x + m.d * p.y + m.f } }
  extend(x: number, y: number, r = 0) { const b = this.box; b[0] = Math.min(b[0], x - r); b[1] = Math.min(b[1], y - r); b[2] = Math.max(b[2], x + r); b[3] = Math.max(b[3], y + r) }
  /** Whether a line of the path passes within d of where was clicked. */
  private near(d: number) {
    const l = this.local()
    return this.segs.some(g => {
      if (g[0] === 1) { const [, cx, cy, r, a, b] = g, dist = Math.hypot(l.x - cx, l.y - cy); if (Math.abs(dist - r) > d) return false; if (Math.abs(b - a) >= 2 * Math.PI - 1e-6) return true; const t = Math.atan2(l.y - cy, l.x - cx), lo = Math.min(a, b), span = Math.abs(b - a), off = ((t - lo) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); return off <= span }
      const [, x0, y0, x1, y1] = g, dx = x1 - x0, dy = y1 - y0, k = dx || dy ? Math.max(0, Math.min(1, ((l.x - x0) * dx + (l.y - y0) * dy) / (dx * dx + dy * dy))) : 0
      return Math.hypot(l.x - x0 - k * dx, l.y - y0 - k * dy) <= d
    })
  }
  private note(op: string, x: number, y: number, w: number, h: number, colour: unknown, pad = 0) {
    if (this.sampling && ++this.ops % 300 === 1) for (const n of drawers()) this.classes.add(n.split('.')[0])
    if (!this.probe) return; const reads = [...touched], values = Object.fromEntries(lastRead); touched.clear(); lastRead.clear(); const l = this.local(); if (l.x < Math.min(x, x + w) - pad || l.x > Math.max(x, x + w) + pad || l.y < Math.min(y, y + h) - pad || l.y > Math.max(y, y + h) + pad) return
    this.hits.push({ op, colour: typeof colour === 'string' ? colour : 'a gradient', alpha: this.ctx.globalAlpha, by: drawers(), reads, ...(Object.keys(values).length ? { values } : {}) })
  }
  constructor(ctx: OffscreenCanvasRenderingContext2D, width: number, height: number) { super({ width, height }); this.ctx = ctx }
  fill_style(c: string) { this.ctx.fillStyle = c; return null } stroke_style(c: string) { this.ctx.strokeStyle = c; return null } line_width(w: number) { this.ctx.lineWidth = w; return null } alpha(a: number) { this.ctx.globalAlpha = a; return null }
  fill_rect(x: number, y: number, w: number, h: number) { this.ctx.fillRect(x, y, w, h); this.note('a rectangle', x, y, w, h, this.ctx.fillStyle); return null } stroke_rect(x: number, y: number, w: number, h: number) { this.ctx.strokeRect(x, y, w, h); this.note('the edge of a rectangle', x, y, w, h, this.ctx.strokeStyle, this.ctx.lineWidth + 2); return null } clear_rect(x: number, y: number, w: number, h: number) { this.ctx.clearRect(x, y, w, h); return null }
  get begin_path() { this.ctx.beginPath(); this.box = [Infinity, Infinity, -Infinity, -Infinity]; this.segs = []; this.pen = null; return null } move_to(x: number, y: number) { this.ctx.moveTo(x, y); this.extend(x, y); this.pen = [x, y]; return null } line_to(x: number, y: number) { this.ctx.lineTo(x, y); this.extend(x, y); if (this.pen) this.segs.push([0, ...this.pen, x, y]); this.pen = [x, y]; return null } arc(x: number, y: number, r: number, a: number, b: number) { this.ctx.arc(x, y, Math.max(0, r), a, b); this.extend(x, y, Math.max(0, r)); this.segs.push([1, x, y, Math.max(0, r), a, b]); this.pen = [x + r * Math.cos(b), y + r * Math.sin(b)]; return null }
  get stroke() { this.ctx.stroke(); if (this.probe || this.sampling) { const b = this.box; if (this.probe && !this.near(this.ctx.lineWidth / 2 + 3)) { this.note('', 0, 0, 0, 0, null, -1e9) } else this.note(this.segs.some(x => x[0] === 1) ? 'a circle\'s line' : 'a line', b[0], b[1], b[2] - b[0], b[3] - b[1], this.ctx.strokeStyle, this.ctx.lineWidth + 3) } return null } get fill() { this.ctx.fill(); const b = this.box, c = this.segs.length === 1 && this.segs[0][0] === 1 ? this.segs[0] : null; if (c && this.probe) { const l = this.local(); if (Math.hypot(l.x - c[1], l.y - c[2]) > c[3] + 1) return null } this.note(c ? 'a dot' : 'a filled shape', b[0], b[1], b[2] - b[0], b[3] - b[1], this.ctx.fillStyle); return null } font(f: string) { this.ctx.font = f; return null } text_align(a: CanvasTextAlign) { this.ctx.textAlign = a; return null } text_baseline(b: CanvasTextBaseline) { this.ctx.textBaseline = b; return null }
  fill_text(t: string, x: number, y: number) { this.ctx.fillText(t, x, y); const w = this.ctx.measureText(t).width, a = this.ctx.textAlign, h = parseFloat(this.ctx.font) || 12; this.note(`the words \u201c${t.slice(0, 40)}\u201d`, a === 'center' ? x - w / 2 : a === 'right' || a === 'end' ? x - w : x, y - h, w, h * 1.3, this.ctx.fillStyle); return null } measure(t: string) { return this.ctx.measureText(t).width } get save() { this.ctx.save(); return null } get restore() { this.ctx.restore(); return null }
  translate(x: number, y: number) { this.ctx.translate(x, y); return null } rotate(a: number) { this.ctx.rotate(a); return null } dash(s: number[]) { this.ctx.setLineDash(s); return null }
  image(src: string, x: number, y: number, w: number, h: number) { const im = images[src]; if (!im) throw new Error(`The picture ${src} is not here`); this.ctx.drawImage(im, x, y, w, h); this.note(`the picture ${src.split('/').at(-1)}`, x, y, w, h, 'a picture'); return null }
  field(rgb: ArrayLike<number>, cols: number, rows: number, x: number, y: number, w: number, h: number, blur: number) {
    const off = this.off && this.off.width === cols && this.off.height === rows ? this.off : (this.off = new OffscreenCanvas(cols, rows)), oc = off.getContext('2d')!, im = oc.createImageData(cols, rows)
    for (let c = 0, n = cols * rows; c < n; c++) { im.data[4 * c] = rgb[3 * c]; im.data[4 * c + 1] = rgb[3 * c + 1]; im.data[4 * c + 2] = rgb[3 * c + 2]; im.data[4 * c + 3] = 255 }
    oc.putImageData(im, 0, 0); this.ctx.save(); this.ctx.imageSmoothingEnabled = true; this.ctx.imageSmoothingQuality = 'high'; this.ctx.globalCompositeOperation = 'lighter'; if (blur > 0) this.ctx.filter = `blur(${blur}px)`; this.ctx.drawImage(off, x, y, w, h); this.ctx.restore(); this.note(`a field of ${cols} by ${rows} points`, x, y, w, h, 'a field'); return null
  }
  gradient_stroke(x0: number, x1: number, stops: string[], at: number[]) { const g = this.ctx.createLinearGradient(x0, 0, x1, 0); stops.forEach((c, i) => g.addColorStop(at[i], c)); this.ctx.strokeStyle = g; return null }
}
const images: Record<string, ImageBitmap> = {}
/** What covers a place, topmost first, each kind once and how many times, with what lies underneath all kept. */
/*
 * WHAT A DRAWING READ. The fields of what makes the picture (its Setup, its painter) are watched while a frame is drawn for a
 * click: each drawing is told with the fields read since the drawing before it, so a click on anything says what it is drawn
 * from, and that is what is changed there.
 */
let tracing = false; const touched = new Set<string>(), lastRead = new Map<string, number>()
/** A layer of a frame, read while a frame is drawn for a click: what was last read of it is what the next drawing shows. */
function watched(name: string, a: Float32Array): Float32Array {
  return new Proxy(a, { get(t, k) { if (typeof k === 'string' && k.length < 10 && k.charCodeAt(0) >= 48 && k.charCodeAt(0) <= 57) { const v = t[+k]; lastRead.set(name, v); return v } const x = Reflect.get(t, k, t); return typeof x === 'function' ? x.bind(t) : x } })
}
function traced(node: any, as: string) {
  if (!node || typeof node !== 'object' || node.__traced) return; Object.defineProperty(node, '__traced', { value: true })
  for (let o = Object.getPrototypeOf(node); o && o !== Object.prototype; o = Object.getPrototypeOf(o)) for (const k of Object.getOwnPropertyNames(o)) {
    const d = Object.getOwnPropertyDescriptor(o, k); if (!d?.get || !d.set || Object.prototype.hasOwnProperty.call(node, k)) continue
    let v: unknown; try { v = d.get.call(node) } catch { continue } if (!(typeof v === 'number' && Number.isFinite(v) || typeof v === 'boolean' || typeof v === 'string' && v.length < 60)) continue
    Object.defineProperty(node, k, { get() { if (tracing) touched.add(`${as}.${k}`); return d.get!.call(this) }, set(x) { d.set!.call(this, x) }, configurable: true })
  }
}
function grouped(hits: Hit[]): Hit[] {
  const seen = new Map<string, Hit & { times?: number }>()
  for (const h of [...hits].reverse()) { const k = `${h.op}|${h.colour}|${h.by.join('<')}`, was = seen.get(k); if (was) { was.times = (was.times ?? 1) + 1; was.reads = [...new Set([...(was.reads ?? []), ...(h.reads ?? [])])] } else seen.set(k, { ...h }) }
  const all = [...seen.values()].map(h => h.times ? { ...h, op: `${h.op}, ${h.times} times` } : h)
  return all.length > 12 ? [...all.slice(0, 11), all.at(-1)!] : all
}
/** The methods of the repository's code that are drawing now, innermost first: Class.method, as the Ray names them. */
function drawers(): string[] {
  const out: string[] = []
  for (const l of (new Error().stack ?? '').split('\n')) {
    const m = /at (?:new |async )?([\w$.<>]+) \(/.exec(l); if (!m) continue; const n = m[1].replace(/^Function\./, '').replace(/^_+/, '').replace(/\.<computed>$/, '')
    if (/^(Canvas|Object|Proxy|Array|draw|drawers|onmessage|Function|Promise)\b/.test(n) || !n.includes('.') && !/^[A-Z]/.test(n)) continue
    if (out.at(-1) !== n) out.push(n); if (out.length >= 10) break
  }
  return out
}

// ---- What a picture reads that was measured before: asked of the server only when it is read ----
const measured: Record<string, { header: unknown, bytes: Uint8Array }> = {}, missing = new Set<string>()
;(globalThis as any).__measured = new Proxy(measured, { get: (t, k: string) => { if (typeof k === 'string' && !(k in t)) missing.add(k); return t[k] } })
let base = '', ticket = ''
async function fetched(id: string) {
  // Another picture's run, frame by frame: as it was run here with nothing changed, or as the repository recorded it.
  if (id.endsWith('.frames')) {
    const of = id.slice(0, -7), k = (x = '') => `${base}/kept/${encodeURIComponent(of)}/plain?t=${ticket}${x}`, a = await fetch(k('&about=1'))
    if (a.ok) { const x = await a.json(), b = await fetch(k()); if (b.ok) { measured[id] = { header: { what: `${of}, frame by frame`, columns: ['frames'], rows: x.width * x.frames, frames: x.frames, stamp: x.stamp }, bytes: new Uint8Array(await b.arrayBuffer()) }; return true } }
    const at = (f: string) => `${base}/recordings/${encodeURIComponent(of)}/${f}?t=${ticket}`, h = await fetch(at('frames.json')); if (!h.ok) return false
    const b = await fetch(at('frames.f32')); if (!b.ok) return false; measured[id] = { header: await h.json(), bytes: new Uint8Array(await b.arrayBuffer()) }; return true
  }
  const at = (f: string) => `${base}/recordings/${encodeURIComponent(id)}/${f}?t=${ticket}${f === 'meta.json' && lastOpen ? `&for=${encodeURIComponent(lastOpen.id)}` : ''}`, h = await fetch(at('meta.json')); if (!h.ok) return false
  const b = await fetch(at('field.f32')); if (!b.ok) return false; measured[id] = { header: await h.json(), bytes: new Uint8Array(await b.arrayBuffer()) }; return true
}
/*
 * PURE ANSWERS, REMEMBERED. Some methods of the package work out the same answer from the same numbers every time, and slowly (the
 * inner planets' launches take twenty seconds). Their answers are kept on the server for this build of the package, by picture.
 */
const PURE: [string, string][] = [['Aggregate', 'launches']]
let remembered: Record<string, unknown> = {}, learnt: Record<string, unknown> = {}
for (const [cls, name] of PURE) {
  const f = P[cls]?.prototype?.[name]; if (typeof f !== 'function') continue
  P[cls].prototype[name] = function (...a: unknown[]) { const k = `${cls}.${name}${JSON.stringify(a)}`; if (k in remembered) return structuredClone(remembered[k]); const x = f.apply(this, a); learnt[k] = remembered[k] = x; return structuredClone(x) }
}
/** What a picture reads that is not here yet: fetched where it was made before, or said to be made (it is then made in this browser). */
export class Needs extends Error { ids: string[]; said: string; constructor(ids: string[], said: string) { super(`${ids.join(', ')} ${ids.length > 1 ? 'are' : 'is'} not made yet`); this.ids = ids; this.said = said } }
async function fetchedAll(e: Error) {
  const want = [...missing], none: string[] = []; for (const m of want) if (!(m in measured) && !await fetched(m)) none.push(m)
  // Only what the failure names is needed: anything else it looked for and went on without is not made for it.
  const named = none.filter(m => e.message.includes(m))
  if (named.length) throw new Needs(named, e.message)
  if (none.length && !want.some(m => e.message.includes(m))) throw new Needs(none, e.message)
}
/*
 * THE WORLDS IT LAYS. A picture drawn from a world of rays (Strip.ray, Ball.ray) lays it and runs it while it is made: each
 * world is read as it was laid, the first time a tick is begun on it or a rule run, with which rules ran and for how many ticks.
 */
let laid: Map<any, Seed> | null = null, seeds: Seed[] = []
{
  const name = (g: unknown) => Object.entries(P).find(([k, x]) => x === g && /^[A-Z][A-Z0-9_]*$/.test(k))?.[0] ?? 'LINE2'
  const xs = (v: any) => Array.from(v?.components ?? [], Number)
  const read = (w: any): Seed => ({
    geometry: name(w.geometry), seed: Number(w.seed) || 0, margin: Number(w.margin) || 0, ticks: 0, rules: [],
    points: w.vertices.filter((v: any) => v.alive !== false).map((v: any) => xs(v.at)),
    rays: w.vertices.flatMap((v: any) => v.rays.filter((r: any) => r.active).map((r: any) => ({ at: xs(v.at), way: xs(r.along) }))),
    sources: (w.sources ?? []).map((s: any) => ({ at: xs(s.at), ...(Array.isArray(s.plan) ? { plan: [...s.plan], weight: Number(s.weight) || 1 } : {}), moves: !!s.moves, momentum: xs(s.momentum) })),
  })
  const seen = (w: any) => { if (!laid || !w?.vertices) return; let x = laid.get(w); if (!x) laid.set(w, x = read(w)); return x }
  const tick = Object.getOwnPropertyDescriptor(P.World.prototype, 'tick')
  if (tick?.get) Object.defineProperty(P.World.prototype, 'tick', { get() { const x = seen(this); if (x) { x.ticks++; x.rules = 'all' } return tick.get!.call(this) }, configurable: true })
  const begin = P.Strip?.begin, run = P.Strip?.run
  if (begin) P.Strip.begin = (w: any) => { const x = seen(w); if (x) x.ticks++; return begin(w) }
  if (run) P.Strip.run = (w: any, ids: string[]) => { const x = seen(w); if (x && x.rules !== 'all') { for (const i of ids) if (!x.rules.includes(i)) x.rules.push(i) } return run(w, ids) }
}
/** The picture, made again until everything it reads is here. */
async function made(id: string) {
  try { remembered = await (await fetch(`${base}/memo/${encodeURIComponent(id)}?t=${ticket}`)).json() } catch { remembered = {} }
  learnt = {}; try { return await making(id) } finally { if (Object.keys(learnt).length) void fetch(`${base}/memo/${encodeURIComponent(id)}?t=${ticket}`, { method: 'PUT', body: JSON.stringify(learnt) }).catch(() => { }) }
}
async function making(id: string) {
  for (let i = 0; ; i++) {
    missing.clear(); laid = new Map(); try { const v_ = VISUALS[id](); seeds = [...laid.values()].filter(x => x.ticks > 0 || x.rules.length); return v_ } catch (e) { if (!missing.size || i > 8) throw e; await fetchedAll(e as Error) }
  }
}

// ---- Played: frames as they are made, or as they were kept ----
class Frames { names: string[]; sizes: number[]; width: number; all: Float32Array[] = []
  constructor(names: string[], sizes: number[]) { this.names = names; this.sizes = sizes; this.width = sizes.reduce((a, b) => a + b, 0) }
  at(i: number) { const f = this.all[i], out: Record<string, Float32Array> = {}; let at = 0; if (!f) return out; this.names.forEach((n, k) => { const a = f.subarray(at, at += this.sizes[k]); out[n] = tracing ? watched(n, a) : a }); return out }
}

let runner = false, elsewhere = false, made_ = 0, v: any, painter: any, surface: Canvas, frames: Frames | null = null, playing = true, shown = 0, speed = 24, total = 0, last = 0, stop = false, began = 0
const hash = async (x: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('')

// The colours it is drawn with: every colour constant of the classes that paint it, and each body's. As the repository has them, and now.
const COLOUR = /^(#[0-9a-f]{3,8}|rgba?\([^)]*\))$/i
let givenStatics: Record<string, string> = {}, givenColours: string[] = [], look: Look = {}
function palette() {
  for (const cls of surface.classes) { const C = P[cls]; if (!C) continue; for (const k of Object.getOwnPropertyNames(C)) { const x = C[k]; if (typeof x === 'string' && COLOUR.test(x) && !(`${cls}.${k}` in givenStatics)) givenStatics[`${cls}.${k}`] = x } }
  colour(look); post({ palette: { statics: givenStatics, colours: givenColours } })
}
function colour(l: Look = {}) {
  look = l; for (const [k, c] of Object.entries(givenStatics)) { const [cls, name] = k.split('.'); P[cls][name] = l.statics?.[k] || c }
  const p = v?.record?.p; if (p && givenColours.length) p.colours = givenColours.map((c, i) => l.colours?.[i] || c)
}
let lastOpen: Extract<In, { open: unknown }>['open'] | null = null, asked: { x: number, y: number } | null = null, lastParams: Params = {}, opened: Promise<void> = Promise.resolve()
onmessage = ({ data: m }: MessageEvent<In>) => {
  if ('open' in m) { lastOpen = m.open; lastParams = older(m.open.params as never); opened = open(m.open); void opened.catch(failed) }
  // Whether the page found it kept for these parameters: if not, it is run here.
  else if ('cached' in m) { elsewhere = !!m.cached; if (!m.cached) void opened.then(run).catch(failed) }
  else if ('frames' in m && frames) { const f = new Float32Array(m.frames); for (let i = 0; i * frames.width < f.length; i++) frames.all[m.from + i] = f.slice(i * frames.width, (i + 1) * frames.width); made_ = Math.max(made_, m.from + f.length / frames.width) }
  else if ('look' in m) colour(m.look)
  else if ('inspect' in m) asked = m.inspect
  else if ('play' in m) playing = m.play
  else if ('speed' in m) speed = m.speed
  else if ('picture' in m) {
    const c = surface.ctx.canvas as OffscreenCanvas; if (m.picture === 'png') void c.convertToBlob({ type: 'image/png' }).then(picture => post({ picture }))
    // Small, for a project's tile.
    else { const k = Math.min(1, 480 / c.width), t = new OffscreenCanvas(Math.round(c.width * k), Math.round(c.height * k)); t.getContext('2d')!.drawImage(c, 0, 0, t.width, t.height); void t.convertToBlob({ type: 'image/webp', quality: .8 }).then(picture => post({ picture, thumb: true })) }
  }
  else if ('again' in m) { painter = frames ? v.paint(frames) : v.painter; if (!frames) painter.start; shown = 0; playing = true; if (frames && !frames.all[0]) post({ refill: true }) }
}

/** The fields a node has (a getter and a setter each) that are a number, a truth or a few words: what can be changed of it. */
function fieldsOf(x: any): Record<string, Value> {
  const out: Record<string, Value> = {}
  for (let o = Object.getPrototypeOf(x); o && o !== Object.prototype; o = Object.getPrototypeOf(o)) for (const k of Object.getOwnPropertyNames(o)) {
    const d = Object.getOwnPropertyDescriptor(o, k); if (!d?.get || !d.set || k in out) continue
    try { const v = x[k]; if (typeof v === 'number' && Number.isFinite(v) || typeof v === 'boolean' || typeof v === 'string' && v.length < 60) out[k] = v } catch { /* not readable on its own */ }
  }
  return out
}
/** The medium's switches, as the run gives them unless they are changed. */
const HOW: Record<string, Value> = { vacuum: false, facing: false, enhance: 0, a0_share: 1, own: 0, crowd: true, a0_from: 0 }

async function open(o: Extract<In, { open: unknown }>['open']) {
  const t0 = performance.now(); base = o.fetch; ticket = o.ticket; shown = 0; last = 0; v = await made(o.id)
  for (const src of v.images ?? []) { if (images[src]) continue; for (const at of [`${base}/recordings/${encodeURIComponent(o.id)}/${src.split('/').at(-1)}?t=${ticket}`, `${base}/asset?path=${encodeURIComponent(src)}&t=${ticket}`]) { try { const r = await fetch(at); if (!r.ok) continue; images[src] = await createImageBitmap(await r.blob()); break } catch { /* said when drawn */ } } }
  const p = v.record?.p, q = lastParams, given = p ? fieldsOf(p) : {}
  if (p) { for (const [k, x] of Object.entries(q.setup ?? {})) if (k in given && typeof x === typeof given[k]) p[k] = x; if (q.frames) { p.RUN = q.frames; v.frames = q.frames } }
  total = v.frames
  const runs = !!p, stamp = String(v.record?.stamp ?? ''), key = await hash(JSON.stringify([o.id, stamp, o.params]))
  const now = p ? fieldsOf(p) : {}, setup: Field[] = Object.keys(given).sort().map(k => ({ name: k, value: now[k], given: given[k] })), how: Field[] = runs ? Object.keys(HOW).map(k => ({ name: k, value: q.how?.[k] ?? HOW[k], given: HOW[k] })) : []
  let bodies: Placed[] | undefined; try { bodies = p ? p.place(p).map((b: any) => ({ x: b.x, y: b.y, mx: b.mx, ways: b.ways, px: b.px ?? 0, py: b.py ?? 0, moves: !!b.moves, tag: b.tag ?? 0, launch: String(b.launch ?? 'given'), ecc: b.ecc ?? 0 })) : undefined } catch { /* laid only when it is run */ }
  // The session's own bodies, where they are not the picture's as it was laid.
  if (p && q.bodies) { const placed = q.bodies; p.place = () => placed.map(b => new P.Body({ ...b })) }
  // Only running it, beside the one that draws it: so that drawing never holds the run up.
  if (!o.canvas) { frames = new Frames(v.record.names, v.record.sizes); runner = true; post({ about: { what: String(v.what ?? ''), frames: total, width: v.width, height: v.height, stamp, key, stride: frames.width, live: false, runs: true, setup, how, layers: [], painter: 'FieldPainter', seconds: (performance.now() - t0) / 1000 } }); return }
  o.canvas.width = v.width; o.canvas.height = v.height; surface = new Canvas(o.canvas.getContext('2d')!, v.width, v.height)
  givenColours = Array.isArray(p?.colours) ? p.colours.filter((c: unknown) => typeof c === 'string') : []; look = o.look ?? {}
  const painter_ = runs ? 'FieldPainter' : String(v.painter?.constructor?.name ?? 'its painter').replace(/^_+/, '')
  // Drawn as it goes: its painter's own fields are what is changed of it, as a Setup's are of a run.
  let painting: Field[] | undefined
  if (!runs && v.painter) { const pt = v.painter, given_ = fieldsOf(pt); for (const [k, x] of Object.entries(q.painter ?? {})) if (k in given_ && typeof x === typeof given_[k]) pt[k] = x; const now_ = fieldsOf(pt); painting = Object.keys(given_).sort().map(k => ({ name: k, value: now_[k], given: given_[k] })); traced(pt, 'painter') }
  if (p) traced(p, 'setup')
  const chain = (x: any) => { const out: string[] = []; for (let o = x && Object.getPrototypeOf(x); o && o !== Object.prototype && out.length < 6; o = Object.getPrototypeOf(o)) { const n = String(o.constructor?.name ?? '').replace(/^_+/, ''); if (n && n !== 'Node' && !out.includes(n)) out.push(n) } return out }
  const classes = [...chain(p), ...chain(runs ? null : v.painter), ...chain(v.record), 'Panel', 'FieldPainter'].filter((n, i, a) => a.indexOf(n) === i)
  laid = null
  post({ about: { seeds: seeds.length ? seeds : undefined, classes, painting, reads: Object.keys(measured), what: String(v.what ?? ''), frames: total, width: v.width, height: v.height, stamp, key, stride: runs ? v.record.sizes.reduce((a: number, b: number) => a + b, 0) : 0, live: !runs, runs, setup, how, bodies, layers: runs ? v.record.names.map((n: string, i: number) => ({ name: n, size: v.record.sizes[i] })) : [], painter: painter_, seconds: (performance.now() - t0) / 1000 } })
  if (!runs) { painter = v.painter; painter.start; let warm = 0; while (warm < 1) { warm = painter.warm(80); post({ says: `Getting ready: ${Math.round(warm * 100)}%` }); await new Promise(r => setTimeout(r, 0)) } post({ says: '' }) }
  else { frames = new Frames(v.record.names, v.record.sizes); painter = v.paint(frames) }
  requestAnimationFrame(draw)
}

function draw(now: number) { try { drawing(now) } catch (e) { stop = true; failed(e) } }
function drawing(now: number) {
  if (stop) return; requestAnimationFrame(draw)
  // At the end it begins again, once all of it is here: also when asked what is where, at the end.
  if (shown >= total && (playing || asked)) { if (frames && made_ >= total) { painter = v.paint(frames); shown = 0; if (!frames.all[0]) post({ refill: true }) } else return }
  // Asked what is where: the next frame is drawn now, even when stopped, and what covers that place is told.
  const probing = !!asked && (!frames || !!frames.all[shown])
  if (!probing && (!playing || now - last < 1000 / speed)) return
  if (frames && !frames.all[shown]) return
  last = now; const first = !surface.classes.size; surface.sampling = first; if (probing) { surface.probe = asked!; surface.hits = [] }
  missing.clear()
  touched.clear(); lastRead.clear(); tracing = probing
  try { painter.frame(surface, 1 / speed) } catch (e) { stop = true; return failed(e) } finally { tracing = false }
  shown++
  if (probing) { post({ inspected: { ...asked!, frame: shown, hits: grouped(surface.hits) } }); surface.probe = undefined; asked = null }
  if (first) { surface.sampling = false; palette() }
  // A long run is not all held here: what was shown is let go, and read again from where it was kept when it is shown again.
  if (frames && elsewhere && total * frames.width * 4 > 3e8 && shown > 1) delete frames.all[shown - 2]
  post({ at: shown, made: frames ? made_ : total, seconds: began ? (performance.now() - began) / 1000 : 0 })
}

let tries = 0
/** Gone wrong: where it read something that is not here, that is fetched and it is made again from the beginning; or said to be made. */
function failed(e: unknown) {
  if (e instanceof Needs) return post({ needs: { ids: e.ids, said: e.said } })
  const want = [...missing].filter(m => !(m in measured)); missing.clear()
  if (!want.length || tries++ > 8) return post({ failed: (e as Error)?.message ?? String(e) })
  stop = true; missing.clear(); want.forEach(m => missing.add(m)); post({ says: `Reading ${want.join(", ")}` })
  void fetchedAll(e as Error).then(() => { stop = false; opened = open(lastOpen!); void opened.then(() => { if (runner && !elsewhere) return run() }).catch(failed) }, failed)
}
// ---- The run, on the graphics card: Panel.lay and the frame loop of record.gpu.ts, without its diagnostics ----
async function run() {
  const r = v.record, p = r.p, q = lastParams
  began = performance.now(); post({ says: 'Laying it out on the graphics card' })
  const how = { ...HOW, ...(q.how ?? {}) }
  // Where the browser gives no graphics card (no WebGPU, or no adapter for it), the same medium is run on the processor: slower, the same rules.
  const w: any = await medium(p.side, p.A, p.K, p.tags, P.G, p.DEG, p.D, how).catch((e: Error) => {
    post({ says: `${e.message}: run on the processor instead, which is slower` })
    const m: any = P.G.medium(p.side, p.A, p.K, p.DEG, p.tags, p.D); for (const [k, x] of Object.entries(how)) try { m.write?.(k, x) } catch { /* not one of its own */ } return m
  })
  const step = async () => { const g = typeof w.tick === 'function' ? w.tick() : w.tick; if (g?.then) await g }, snapshot = async () => typeof w.frame === 'function' ? await w.frame() : w
  const positions = () => w.holes.map((h: any) => ({ x: (h.x - p.centre) / p.K, y: (h.y - p.centre) / p.K, mx: h.mx, ways: h.ways }))
  const lay = async () => {
    const placed = p.place(p)
    for (const b of placed) { const h = new P.Hole({ x: p.centre + b.x * p.K, y: p.centre + b.y * p.K, mx: b.mx * (q.mass ?? 1), ways: b.ways }); h.tag = b.tag; h.moves = false; h.px = 0; h.py = 0; w.add(h) }
    if (p.RANGE === 'instant') { const g = typeof w.settle === 'function' ? w.settle() : w.settle; if (g?.then) await g } else for (let i = 0; i < p.BURN; i++) await step()
    const orbiting = placed.some((b: any) => b.launch === 'orbit'); if (orbiting) await step()
    const reading = async (k: number, b: any) => {
      const h = w.holes[k], rest = P.Setup.rest_of(w.holes, k), asks = P.Setup.where_between(h, rest, b.ecc, p.K, 64), zown = w.plane_of ? w.plane_of(h) : (h.tag ?? 0)
      if (typeof w.probe !== 'function') return P.Setup.pulls_between(w, h, rest, b.ecc, p.K, 64)
      const got = await w.probe(asks.map((a: number[]) => [a[1], a[2], zown]))
      return got.map((g: number[], i: number) => { const dx = rest[1] - asks[i][1], dy = rest[2] - asks[i][2], d = Math.hypot(dx, dy) || 1; return [asks[i][0], (g[0] * dx + g[1] * dy) / d] })
    }
    const give = (k: number, x: number[]) => { const h = w.holes[k]; h.px = x[0]; h.py = x[1]; h.momentum = new P.Vector({ components: [x[0], x[1]] }) }
    for (const [k, b] of placed.entries()) if (w.holes[k]) w.holes[k].moves = b.moves
    const rests: Record<number, number[][]> = {}, throws: Record<number, number[]> = {}
    for (const [k, b] of placed.entries()) { const h = w.holes[k]; if (!h) continue; throws[k] = [b.px, b.py]; if (b.launch !== 'orbit') continue; post({ says: `Solving the launch of body ${k + 1} of ${placed.length} on the run itself` }); rests[k] = await reading(k, b); throws[k] = P.Setup.orbit(h, P.Setup.rest_of(w.holes, k), rests[k], b.ecc, b.px, b.py, p.K, 0); give(k, throws[k]) }
    if (orbiting) {
      if (typeof w.push === 'function') w.push(); const again = typeof w.stand === 'function' ? w.stand() : (typeof w.seed === 'function' ? w.seed() : w.seed); if (again?.then) await again
      for (const [k, b] of placed.entries()) { const h = w.holes[k]; if (!h || b.launch !== 'orbit') continue; const rest = P.Setup.rest_of(w.holes, k), moving = await reading(k, b), at = rests[k].length - 1, vrel = Math.hypot(h.px, h.py) / h.mass * (h.mass + rest[0]) / rest[0], kappa = P.Setup.slower(rests[k][at][1], moving[at][1], vrel); throws[k] = P.Setup.orbit(h, rest, rests[k], b.ecc, b.px, b.py, p.K, kappa); give(k, throws[k]) }
    }
    for (const [k, b] of placed.entries()) { const h = w.holes[k]; if (!h) continue; h.moves = b.moves; give(k, throws[k]) }
    if (typeof w.push === 'function') w.push()
  }
  await lay(); post({ says: '' })
  const buf: Record<string, Float32Array> = {}; r.names.forEach((n: string, i: number) => { buf[n] = new Float32Array(r.sizes[i]) })
  const stride = Math.max(1, Math.floor(p.TICKS / 4)), width = frames!.width; let snap: any = null
  for (let fr = 0; fr < total && !stop; fr++) {
    r.begin_frame
    for (let i = 0; i < p.TICKS; i++) { if (p.spent && p.spent(positions())) { await lay(); continue } await step(); if (i % stride === stride - 1 || i === p.TICKS - 1) { snap = await snapshot(); r.take(snap) } }
    if (!snap) snap = await snapshot(); r.finish(buf, snap)
    const f = new Float32Array(width); let at = 0; r.names.forEach((n: string) => { f.set(buf[n], at); at += buf[n].length }); made_ = fr + 1; post({ made: f.buffer, from: fr }, [f.buffer]); post({ at: 0, made: made_, seconds: (performance.now() - began) / 1000 })
  }
  w.destroy?.(); post({ done: true })
  // Kept by the server once it has all of it: what is let go is read from there again.
  setTimeout(() => { elsewhere = true }, 5000)
}

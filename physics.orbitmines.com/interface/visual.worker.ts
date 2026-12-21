// One of this repository's pictures (visuals/visuals.ts, generated from Visual.ray), drawn live beside the page: its
// painter on a canvas handed over, and where it is a run of the Medium, that run on the graphics card as record.gpu.ts
// does it. What a run makes is sent back frame by frame, so that the server can keep it for the same parameters.
import { VISUALS } from '../../visuals/visuals.ts'
import * as physics from '../../languages/physics.ts/index.ts'
import { medium } from '../../languages/physics.ts/src/webgpu.ts'

import type { In, Out, Params, Placed, Look } from '../session/Picture.ts'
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
  constructor(ctx: OffscreenCanvasRenderingContext2D, width: number, height: number) { super({ width, height }); this.ctx = ctx }
  fill_style(c: string) { this.ctx.fillStyle = c; return null } stroke_style(c: string) { this.ctx.strokeStyle = c; return null } line_width(w: number) { this.ctx.lineWidth = w; return null } alpha(a: number) { this.ctx.globalAlpha = a; return null }
  fill_rect(x: number, y: number, w: number, h: number) { this.ctx.fillRect(x, y, w, h); return null } stroke_rect(x: number, y: number, w: number, h: number) { this.ctx.strokeRect(x, y, w, h); return null } clear_rect(x: number, y: number, w: number, h: number) { this.ctx.clearRect(x, y, w, h); return null }
  get begin_path() { this.ctx.beginPath(); return null } move_to(x: number, y: number) { this.ctx.moveTo(x, y); return null } line_to(x: number, y: number) { this.ctx.lineTo(x, y); return null } arc(x: number, y: number, r: number, a: number, b: number) { this.ctx.arc(x, y, Math.max(0, r), a, b); return null }
  get stroke() { this.ctx.stroke(); return null } get fill() { this.ctx.fill(); return null } font(f: string) { this.ctx.font = f; return null } text_align(a: CanvasTextAlign) { this.ctx.textAlign = a; return null } text_baseline(b: CanvasTextBaseline) { this.ctx.textBaseline = b; return null }
  fill_text(t: string, x: number, y: number) { this.ctx.fillText(t, x, y); return null } measure(t: string) { return this.ctx.measureText(t).width } get save() { this.ctx.save(); return null } get restore() { this.ctx.restore(); return null }
  translate(x: number, y: number) { this.ctx.translate(x, y); return null } rotate(a: number) { this.ctx.rotate(a); return null } dash(s: number[]) { this.ctx.setLineDash(s); return null }
  image(src: string, x: number, y: number, w: number, h: number) { const im = images[src]; if (!im) throw new Error(`The picture ${src} is not here`); this.ctx.drawImage(im, x, y, w, h); return null }
  field(rgb: ArrayLike<number>, cols: number, rows: number, x: number, y: number, w: number, h: number, blur: number) {
    const off = this.off && this.off.width === cols && this.off.height === rows ? this.off : (this.off = new OffscreenCanvas(cols, rows)), oc = off.getContext('2d')!, im = oc.createImageData(cols, rows)
    for (let c = 0, n = cols * rows; c < n; c++) { im.data[4 * c] = rgb[3 * c]; im.data[4 * c + 1] = rgb[3 * c + 1]; im.data[4 * c + 2] = rgb[3 * c + 2]; im.data[4 * c + 3] = 255 }
    oc.putImageData(im, 0, 0); this.ctx.save(); this.ctx.imageSmoothingEnabled = true; this.ctx.imageSmoothingQuality = 'high'; this.ctx.globalCompositeOperation = 'lighter'; if (blur > 0) this.ctx.filter = `blur(${blur}px)`; this.ctx.drawImage(off, x, y, w, h); this.ctx.restore(); return null
  }
  gradient_stroke(x0: number, x1: number, stops: string[], at: number[]) { const g = this.ctx.createLinearGradient(x0, 0, x1, 0); stops.forEach((c, i) => g.addColorStop(at[i], c)); this.ctx.strokeStyle = g; return null }
}
const images: Record<string, ImageBitmap> = {}

// ---- What a picture reads that was measured before: asked of the server only when it is read ----
const measured: Record<string, { header: unknown, bytes: Uint8Array }> = {}, missing = new Set<string>()
;(globalThis as any).__measured = new Proxy(measured, { get: (t, k: string) => { if (typeof k === 'string' && !(k in t) && !k.endsWith('.frames')) missing.add(k); return t[k] } })
let base = '', ticket = ''
async function fetched(id: string) {
  const at = (f: string) => `${base}/recordings/${encodeURIComponent(id)}/${f}?t=${ticket}`, h = await fetch(at('meta.json')); if (!h.ok) return false
  const b = await fetch(at('field.f32')); if (!b.ok) return false; measured[id] = { header: await h.json(), bytes: new Uint8Array(await b.arrayBuffer()) }; return true
}
/** The picture, made again until everything it reads is here. */
async function made(id: string) {
  for (let i = 0; ; i++) {
    missing.clear(); try { return VISUALS[id]() } catch (e) { if (!missing.size || i > 8) throw e; for (const m of missing) if (!await fetched(m)) throw new Error(`${id} reads ${m}, and that was not measured on this computer: make it with \`npx ray data ${m}\` or \`npx ray measure ${m}\` in the repository`) }
  }
}

// ---- Played: frames as they are made, or as they were kept ----
class Frames { names: string[]; sizes: number[]; width: number; all: Float32Array[] = []
  constructor(names: string[], sizes: number[]) { this.names = names; this.sizes = sizes; this.width = sizes.reduce((a, b) => a + b, 0) }
  at(i: number) { const f = this.all[i], out: Record<string, Float32Array> = {}; let at = 0; if (!f) return out; this.names.forEach((n, k) => { out[n] = f.subarray(at, at += this.sizes[k]) }); return out }
}

let runner = false, elsewhere = false, made_ = 0, v: any, painter: any, surface: Canvas, frames: Frames | null = null, playing = true, shown = 0, speed = 24, total = 0, last = 0, stop = false, began = 0
const hash = async (x: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('')

// The painter's colours as the repository has them, and as the session has them now.
const PANEL = ['back', 'seen', 'one', 'two', 'pair'] as const, given: Look = Object.fromEntries(PANEL.map(k => [k, P.Panel[k.toUpperCase()]]))
let givenColours: string[] = []
function colour(l: Look = {}) { for (const k of PANEL) P.Panel[k.toUpperCase()] = l[k] || given[k]; const p = v?.record?.p; if (p) p.colours = givenColours.map((c, i) => l.colours?.[i] || c) }
let lastParams: Params = {}, opened: Promise<void> = Promise.resolve()
onmessage = ({ data: m }: MessageEvent<In>) => {
  if ('open' in m) { lastParams = m.open.params; opened = open(m.open); void opened.catch(e => post({ failed: (e as Error).message })) }
  // Whether the page found it kept for these parameters: if not, it is run here.
  else if ('cached' in m) { elsewhere = !!m.cached; if (!m.cached) void opened.then(run).catch(e => post({ failed: (e as Error).message })) }
  else if ('frames' in m && frames) { const f = new Float32Array(m.frames); for (let i = 0; i * frames.width < f.length; i++) frames.all[m.from + i] = f.slice(i * frames.width, (i + 1) * frames.width); made_ = Math.max(made_, m.from + f.length / frames.width) }
  else if ('look' in m) colour(m.look)
  else if ('play' in m) playing = m.play
  else if ('speed' in m) speed = m.speed
  else if ('picture' in m) {
    const c = surface.ctx.canvas as OffscreenCanvas; if (m.picture === 'png') void c.convertToBlob({ type: 'image/png' }).then(picture => post({ picture }))
    // Small, for a project's tile.
    else { const k = Math.min(1, 480 / c.width), t = new OffscreenCanvas(Math.round(c.width * k), Math.round(c.height * k)); t.getContext('2d')!.drawImage(c, 0, 0, t.width, t.height); void t.convertToBlob({ type: 'image/webp', quality: .8 }).then(picture => post({ picture, thumb: true })) }
  }
  else if ('again' in m) { painter = frames ? v.paint(frames) : v.painter; if (!frames) painter.start; shown = 0; playing = true; if (frames && !frames.all[0]) post({ refill: true }) }
}

async function open(o: Extract<In, { open: unknown }>['open']) {
  const t0 = performance.now(); base = o.fetch; ticket = o.ticket; v = await made(o.id); void t0
  for (const src of v.images ?? []) { try { images[src] = await createImageBitmap(await (await fetch(`${base}/recordings/${encodeURIComponent(o.id)}/${src.split('/').at(-1)}?t=${ticket}`)).blob()) } catch { /* said when drawn */ } }
  const p = v.record?.p, q = o.params; if (p) { for (const k of ['DEG', 'A', 'TICKS'] as const) if (q[k]) p[k] = q[k]; if (q.frames) { p.RUN = q.frames; v.frames = q.frames } }
  total = v.frames
  const runs = !!p, stamp = String(v.record?.stamp ?? ''), key = await hash(JSON.stringify([o.id, stamp, q]))
  const setup = p ? Object.fromEntries(['DEG', 'D', 'A', 'K', 'TICKS', 'RUN', 'VIEW', 'side', 'bodies'].map(k => [k, p[k]])) : undefined
  let bodies: Placed[] | undefined; try { bodies = p ? p.place(p).map((b: any) => ({ x: b.x, y: b.y, mx: b.mx, ways: b.ways, px: b.px ?? 0, py: b.py ?? 0, moves: !!b.moves, tag: b.tag ?? 0, launch: String(b.launch ?? 'given'), ecc: b.ecc ?? 0 })) : undefined } catch { /* laid only when it is run */ }
  // The session's own bodies, where they are not the picture's as it was laid.
  if (p && q.bodies) { const given = q.bodies; p.place = () => given.map(b => new P.Body({ ...b })) }
  // Only running it, beside the one that draws it: so that drawing never holds the run up.
  if (!o.canvas) { frames = new Frames(v.record.names, v.record.sizes); runner = true; return }
  o.canvas.width = v.width; o.canvas.height = v.height; surface = new Canvas(o.canvas.getContext('2d')!, v.width, v.height)
  givenColours = [...(p?.colours ?? [])]; colour(o.look)
  post({ about: { look: { ...given, colours: givenColours }, what: String(v.what ?? ''), frames: total, width: v.width, height: v.height, stamp, key, stride: runs ? v.record.sizes.reduce((a: number, b: number) => a + b, 0) : 0, live: !runs, runs, setup, bodies } })
  if (!runs) { painter = v.painter; painter.start; let warm = 0; while (warm < 1) { warm = painter.warm(80); post({ says: `Getting ready: ${Math.round(warm * 100)}%` }); await new Promise(r => setTimeout(r, 0)) } post({ says: '' }) }
  else { frames = new Frames(v.record.names, v.record.sizes); painter = v.paint(frames) }
  requestAnimationFrame(draw)
}

function draw(now: number) {
  if (stop) return; requestAnimationFrame(draw)
  if (!playing || now - last < 1000 / speed) return
  if (frames && !frames.all[shown]) return
  if (shown >= total) { if (frames && made_ >= total) { painter = v.paint(frames); shown = 0; if (!frames.all[0]) post({ refill: true }) } else return }
  last = now; painter.frame(surface, 1 / speed); shown++
  // A long run is not all held here: what was shown is let go, and read again from where it was kept when it is shown again.
  if (frames && elsewhere && total * frames.width * 4 > 3e8 && shown > 1) delete frames.all[shown - 2]
  post({ at: shown, made: frames ? made_ : total, seconds: began ? (performance.now() - began) / 1000 : 0 })
}

// ---- The run, on the graphics card: Panel.lay and the frame loop of record.gpu.ts, without its diagnostics ----
async function run() {
  const r = v.record, p = r.p, q = lastParams
  if (!(navigator as any).gpu) throw new Error('This browser has no graphics card to run it on (WebGPU). Its film, where one was made, is under Recorded')
  began = performance.now(); post({ says: 'Laying it out on the graphics card' })
  const how = { vacuum: !!q.vacuum, facing: !!q.facing, enhance: q.enhance ?? 0, a0_share: 1, own: q.own ?? 0, crowd: q.crowd !== false, a0_from: 0 }
  const w: any = await medium(p.side, p.A, p.K, p.tags, P.G, p.DEG, p.D, how)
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

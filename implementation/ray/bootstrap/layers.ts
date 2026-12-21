/*
 * Shared by the editor's picture worker (physics.orbitmines.com/interface/visual.worker.ts) and `ray visuals` (visuals.ts), so a
 * picture changed by hand in the editor is generated as it was seen there.
 *
 * LAYERS OF A PICTURE. What a painter draws in a frame is split into the parts a person would name: the methods its painting
 * branches into (the curves, the axes, the stars), each with what the painting draws between them as a part of its own. They are
 * found on the first frame, from which method drew each thing, and from then on every drawing knows the layer it belongs to.
 *
 * A frame is drawn as it always is, unless the layers are changed, or are to be shown: then it is recorded, layer by layer, with
 * the state each part begins in, and played onto the canvas - in its own order it is the same picture; in another, or with a
 * layer moved, turned, scaled, made see-through, blended otherwise or hidden, it is that, without running anything again.
 */
/** A layer moved (in canvas pixels), turned (radians), scaled about its middle, made see-through, blended otherwise, or hidden. */
export type LayerLook = { dx?: number, dy?: number, turn?: number, scale?: number, alpha?: number, blend?: string, hide?: boolean
  /** Its own colours: each it draws with ("#rrggbb") drawn as another, here only; or all of it in one (`tint`), keeping how see-through each is. */
  colours?: Record<string, string>, tint?: string
  /** How wide its lines are, how large its marks (dots, small squares) and its words, as times what they were. */
  width?: number, size?: number, text?: number, /** Its words in another typeface (a CSS family). */ font?: string
  /** A glow round everything in it, in pixels; its lines dashed (on, off). */ glow?: number, dash?: number[]
  /** Words it draws, written otherwise: what it said -> what it says. */ words?: Record<string, string>
  /** Single things it draws, by their place in it (the n-th thing it draws in a frame): moved, hidden or recoloured. */ marks?: Record<string, Mark>
  /** A copy of another layer (its id): drawn again with this look of its own. */ of?: string }
/** One thing a layer draws, changed by itself. */
export type Mark = { dx?: number, dy?: number, hide?: boolean, colour?: string }
export type Added = { id: string, kind: 'words' | 'ring' | 'arrow' | 'box', at: number[], size: number, colour: string, text?: string, width?: number }
/** How a picture is coloured and laid out by hand (session/Picture.ts' Look): drawn again at once, never run again. */
export type Look = { statics?: Record<string, string>, colours?: string[], swaps?: Record<string, string>, layers?: Record<string, LayerLook>, order?: string[], added?: Added[] }

export type Snap = { t: DOMMatrix, fill: unknown, stroke: unknown, width: number, alpha: number, op: GlobalCompositeOperation, font: string, align: CanvasTextAlign, base: CanvasTextBaseline, dash: number[], filter: string, smooth: boolean }
type Call = [string, unknown[]] | [string, unknown, true]
export type Segment = { layer: string, snap: Snap, calls: Call[] }
const DRAWS = new Set(['fillRect', 'strokeRect', 'clearRect', 'beginPath', 'moveTo', 'lineTo', 'arc', 'stroke', 'fill', 'fillText', 'drawImage', 'rect', 'closePath', 'quadraticCurveTo', 'bezierCurveTo', 'ellipse'])
const ASKS = new Set(['getTransform', 'measureText', 'createLinearGradient', 'createRadialGradient', 'getLineDash', 'createImageData', 'getImageData', 'putImageData'])
const snap = (c: OffscreenCanvasRenderingContext2D): Snap => ({ t: c.getTransform(), fill: c.fillStyle, stroke: c.strokeStyle, width: c.lineWidth, alpha: c.globalAlpha, op: c.globalCompositeOperation, font: c.font, align: c.textAlign, base: c.textBaseline, dash: c.getLineDash(), filter: c.filter, smooth: c.imageSmoothingEnabled })
function put(c: OffscreenCanvasRenderingContext2D, s: Snap) { c.setTransform(s.t); c.fillStyle = s.fill as string; c.strokeStyle = s.stroke as string; c.lineWidth = s.width; c.globalAlpha = s.alpha; c.globalCompositeOperation = s.op; c.font = s.font; c.textAlign = s.align; c.textBaseline = s.base; c.setLineDash(s.dash); c.filter = s.filter; c.imageSmoothingEnabled = s.smooth }

/** A context that keeps what is drawn on it, by layer, and answers what is asked of its state as the real one would. */
export class Recorder {
  segments: Segment[] = []; private cur: Segment | null = null; readonly shadow: OffscreenCanvasRenderingContext2D; readonly ctx: OffscreenCanvasRenderingContext2D
  /** Begun again for a frame, in the state the canvas is in. */
  from(like: OffscreenCanvasRenderingContext2D) { this.segments = []; this.cur = null; this.pending = []; (this.shadow as any).reset?.(); put(this.shadow, snap(like)); return this }
  /** The canvas left as the frame left it, for the next. */
  leave(c: OffscreenCanvasRenderingContext2D) { put(c, snap(this.shadow)) }
  constructor(w: number, h: number) {
    this.shadow = new OffscreenCanvas(w, h).getContext('2d')!
    const self = this
    this.ctx = new Proxy(this.shadow, {
      get(t, k: string) {
        const v = (t as any)[k]; if (typeof v !== 'function') return v
        if (ASKS.has(k)) return v.bind(t)
        return (...a: unknown[]) => { self.push([k, k === 'drawImage' && a[0] instanceof OffscreenCanvas ? [copy(a[0]), ...a.slice(1)] : a]); if (!DRAWS.has(k)) return v.apply(t, a) }
      },
      set(t, k: string, v) { self.push([k, v, true]); (t as any)[k] = v; return true },
    }) as OffscreenCanvasRenderingContext2D
  }
  /*
   * What was asked of it since the last thing drawn belongs to the layer of the next thing drawn (a path is known for what it is
   * only once it is stroked or filled): kept until then, with the state it began in.
   */
  private pending: Call[] = []; private began: Snap | null = null
  private push(c: Call) { if (!this.pending.length) this.began = snap(this.shadow); this.pending.push(c) }
  /** What was asked since the last thing drawn, given to this layer. */
  commit(layer: string) { if (!this.pending.length) return; if (this.cur?.layer !== layer) { this.cur = { layer, snap: this.began!, calls: [] }; this.segments.push(this.cur) } for (const c of this.pending) this.cur.calls.push(c); this.pending = [] }
  /** The frame is drawn: what is left belongs to the last layer. */
  end() { this.commit(this.cur?.layer ?? 'own|other') }
}
const copy = (c: OffscreenCanvas) => { const o = new OffscreenCanvas(c.width, c.height); o.getContext('2d')!.drawImage(c, 0, 0); return o }

// ---- Which layer is drawing now ----
/** What kind of thing a drawing is, as a person says it: a layer is a method of the painting and a kind of thing it draws. */
export function kindOf(op: string, box: number[] | null, W: number, H: number): string {
  if (op === 'a rectangle' && box && box[2] - box[0] >= W * .9 && box[3] - box[1] >= H * .9) return 'background'
  if (op === 'a rectangle' && box && box[2] - box[0] <= 7 && box[3] - box[1] <= 7) return 'dots'
  return op.startsWith('the words') ? 'words' : op === 'a dot' ? 'dots' : op === 'a circle\'s line' ? 'circles' : op === 'a line' ? 'lines' : op.startsWith('a field') ? 'field' : op.startsWith('the picture') ? 'pictures' : op.includes('rectangle') ? 'boxes' : 'shapes'
}
/** The method of the painting drawing now (`m:Class.method`), or `own`: what the painting draws itself. */
export let layerNow = 'own'
let depth = 0
export const begin = () => { depth = 0; layerNow = 'own' }
const go = (id: string) => { layerNow = id }
/** The methods a painting branches into, wrapped: entering one is entering its layer, leaving it the painting's own again. */
export function wrap(P: Record<string, any>, names: string[]) {
  for (const n of names) {
    const [cls, m] = n.split('.'), C = P[cls] ?? P[`_${cls}`]; if (!C || !m) continue
    for (const o of [C, C.prototype]) {
      const d = Object.getOwnPropertyDescriptor(o, m); if (!d || typeof d.value !== 'function' || d.value.__layer) continue
      const f = d.value, id = `m:${n}`, w = function (this: unknown, ...a: unknown[]) { if (depth++ === 0) go(id); try { return f.apply(this, a) } finally { if (--depth === 0) go('own') } }
      Object.defineProperty(w, '__layer', { value: true }); Object.defineProperty(w, 'name', { value: f.name }); Object.defineProperty(o, m, { ...d, value: w })
    }
  }
}
/** From the methods that drew each thing on the first frame, outermost first: where the painting branches, and into what. */
export function roots(paths: string[][]): string[] {
  const after = paths.map(p => { const r = [...p].reverse(), f = r.findLastIndex(x => /\.frame$/.test(x)); return r.slice(f + 1) }).filter(p => p.length)
  // The longest start every drawing shares; the layers are what comes after it (what is drawn in it itself is a layer of its own).
  let at = 0; while (after.every(p => p.length > at && p[at] === after[0][at])) at++
  return [...new Set(after.filter(p => p.length > at).map(p => p[at]))].filter(n => n.includes('.'))
}

// ---- Played back ----
/** The layers in the order they are drawn, as first drawn this frame or as the session put them. */
export function orderOf(segs: Segment[], order?: string[]) { const seen = [...new Set(segs.map(s => s.layer))]; if (!order?.length) return seen; return [...order.filter(x => seen.includes(x) || x.startsWith('u:') || x.startsWith('c:')), ...seen.filter(x => !order.includes(x))] }
/** The things drawn: each ends a mark of its layer. */
export const MARKS = new Set(['fill', 'stroke', 'fillRect', 'strokeRect', 'fillText', 'drawImage'])
const restyled = (l: LayerLook) => !!(l.colours || l.tint || l.width || l.size || l.text || l.font || l.glow || l.dash || l.words || l.marks)
/** A colour as this layer has it: its own colours, then its tint, keeping how see-through it was. */
function inked(c: unknown, l: LayerLook, mark?: Mark): unknown {
  if (typeof c !== 'string') return c; const to = mark?.colour ?? l.colours?.[coloured(c)?.hex ?? ''] ?? l.tint; if (!to) return c
  const r = coloured(c); if (!r) return c; const n = parseInt(to.slice(1), 16); return r.alpha === 1 ? to : `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${r.alpha})`
}
const fonted = (f: string, l: LayerLook) => { let out = f; if (l.text) out = out.replace(/([\d.]+)px/, (_, n) => `${+(+n * l.text!).toFixed(2)}px`); if (l.font) out = out.replace(/px\s+.*$/, `px ${l.font}`); return out }
export function play(c: OffscreenCanvasRenderingContext2D, segs: Segment[], looks: Record<string, LayerLook>, boxes: Record<string, number[]>, order: string[] | undefined, added: Added[], only?: string, base = new DOMMatrix()) {
  const reordered = !!order?.length, ids = reordered ? orderOf(segs, order) : null
  // A copy is drawn from the segments of the layer it copies, with its own look; it is drawn where the order puts it, else above what it copies.
  const copies = Object.entries(looks).filter(([k, l]) => k.startsWith('c:') && l.of).map(([k, l]) => [k, l.of!] as const), copy = (id: string, s: Segment): Segment => ({ ...s, layer: id })
  const of = (id: string): (Segment | Added)[] => id.startsWith('u:') ? added.filter(a => a.id === id) : id.startsWith('c:') ? segs.filter(s => s.layer === looks[id]?.of).map(s => copy(id, s)) : segs.filter(s => s.layer === id)
  const seq: (Segment | Added)[] = ids ? ids.flatMap(of) : [...segs.flatMap(s => [s, ...copies.filter(([k, o]) => o === s.layer && !order?.includes(k)).map(([k]) => copy(k, s))]), ...added.filter(a => !segs.some(s => s.layer === a.id))]
  const counted: Record<string, number> = {}
  for (const s of seq) {
    const id = 'layer' in s ? s.layer : s.id; if (only && id !== only) continue; const l = looks[id] ?? {}; if (l.hide && !only) { if ('layer' in s) counted[id] = (counted[id] ?? 0) + s.calls.filter(c => c.length === 2 && MARKS.has(c[0])).length; continue }
    c.save(); const b = boxes[id] ?? [0, 0, c.canvas.width, c.canvas.height], cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2
    const e = new DOMMatrix().translate(cx + (l.dx ?? 0), cy + (l.dy ?? 0)).rotate((l.turn ?? 0) * 180 / Math.PI).scale(l.scale ?? 1).translate(-cx, -cy), a = l.alpha ?? 1, blend = l.blend as GlobalCompositeOperation | undefined
    if (!('layer' in s)) { c.setTransform(base.multiply(e)); c.globalAlpha = a; if (blend) c.globalCompositeOperation = blend; drawAdded(c, s); c.restore(); continue }
    put(c, s.snap); c.setTransform(base.multiply(e).multiply(s.snap.t)); c.globalAlpha = s.snap.alpha * a; if (blend) c.globalCompositeOperation = blend
    const styled = restyled(l), marks = l.marks ?? {}
    if (styled) { c.fillStyle = inked(s.snap.fill, l) as string; c.strokeStyle = inked(s.snap.stroke, l) as string; if (l.width) c.lineWidth = s.snap.width * l.width; c.font = fonted(s.snap.font, l); if (l.dash) c.setLineDash(l.dash); if (l.glow) { c.shadowBlur = l.glow; c.shadowColor = l.tint ?? (typeof s.snap.stroke === 'string' ? s.snap.stroke : '#ffffff') } }
    // Which mark each call belongs to: what is asked before a thing is drawn is part of that thing.
    let n = counted[id] ?? 0, moved: DOMMatrix | null = null, fill = s.snap.fill, stroke = s.snap.stroke
    const markAt: number[] = []; if (styled) { let m = n; for (const call of s.calls) { markAt.push(m); if (call.length === 2 && MARKS.has(call[0])) m++ } }
    let saves = 0, at = -1
    for (const call of s.calls) {
      const k = call[0]; at++
      const mk = styled ? marks[markAt[at]] : undefined
      if (styled && (at === 0 || markAt[at] !== markAt[at - 1])) {
        if (moved) { c.setTransform(moved.inverse().multiply(c.getTransform())); moved = null }
        if (mk?.dx || mk?.dy) { moved = new DOMMatrix().translate(mk.dx ?? 0, mk.dy ?? 0); c.setTransform(moved.multiply(c.getTransform())) }
        if (mk?.colour || marks[markAt[at] - 1]?.colour) { c.fillStyle = inked(fill, l, mk) as string; c.strokeStyle = inked(stroke, l, mk) as string }
      }
      if (call.length === 3) {
        let v = k === 'globalAlpha' ? (call[1] as number) * a : k === 'globalCompositeOperation' && blend && call[1] === 'source-over' ? blend : call[1]
        if (styled) { if (k === 'fillStyle') { fill = v; v = inked(v, l, mk) } else if (k === 'strokeStyle') { stroke = v; v = inked(v, l, mk); if (l.glow && !l.tint && typeof call[1] === 'string') c.shadowColor = call[1] } else if (k === 'lineWidth' && l.width) v = (v as number) * l.width; else if (k === 'font') v = fonted(v as string, l) }
        (c as any)[k] = v; continue
      }
      let args = call[1] as unknown[]
      if (k === 'save') saves++; else if (k === 'restore') { if (!saves) continue; saves-- }
      if (k === 'setTransform') { c.setTransform((moved ?? new DOMMatrix()).multiply(base.multiply(e).multiply(new DOMMatrix(args as number[])))); continue }
      if (styled) {
        if (mk?.hide && MARKS.has(k)) { if (k === 'fill' || k === 'stroke') c.beginPath(); continue }
        if (k === 'setLineDash' && l.dash) continue
        if (k === 'fillText' && l.words?.[args[0] as string] !== undefined) args = [l.words[args[0] as string], ...args.slice(1)]
        if (l.size && k === 'arc') args = [args[0], args[1], (args[2] as number) * l.size, ...args.slice(3)]
        if (l.size && (k === 'fillRect' || k === 'strokeRect') && (args[2] as number) <= 7 && (args[3] as number) <= 7) { const [x, y, w, h] = args as number[]; args = [x + w / 2 - w * l.size / 2, y + h / 2 - h * l.size / 2, w * l.size, h * l.size] }
      }
      (c as any)[k](...args)
      if (k === 'restore' && styled) { fill = c.fillStyle; stroke = c.strokeStyle }
    }
    if (moved) c.setTransform(moved.inverse().multiply(c.getTransform()))
    counted[id] = n + s.calls.filter(x => x.length === 2 && MARKS.has(x[0])).length
    while (saves-- > 0) c.restore(); c.restore()
  }
}
/** A layer the session added of its own: words, a ring, an arrow or a box, where it was put. */
export function drawAdded(c: OffscreenCanvasRenderingContext2D, a: Added) {
  c.fillStyle = c.strokeStyle = a.colour; c.lineWidth = a.width ?? 3; const [x, y] = a.at, s = a.size
  if (a.kind === 'words') { c.font = `${Math.round(s)}px ui-sans-serif, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(a.text ?? '', x, y) }
  else if (a.kind === 'ring') { c.beginPath(); c.arc(x, y, s, 0, 2 * Math.PI); c.stroke() }
  else if (a.kind === 'box') c.strokeRect(x - s, y - s * .6, 2 * s, 1.2 * s)
  else if (a.kind === 'arrow') { const L = s * 2, h = Math.max(8, s * .35); c.beginPath(); c.moveTo(x - L / 2, y); c.lineTo(x + L / 2, y); c.stroke(); c.beginPath(); c.moveTo(x + L / 2, y); c.lineTo(x + L / 2 - h, y - h * .6); c.lineTo(x + L / 2 - h, y + h * .6); c.closePath(); c.fill() }
}
/** Where an added layer covers the canvas. */
export const addedBox = (a: Added) => { const s = a.size, w = a.kind === 'arrow' ? s : a.kind === 'words' ? s * Math.max(1, (a.text ?? '').length) * .3 : s; return [a.at[0] - w, a.at[1] - s, a.at[0] + w, a.at[1] + s] }

// ---- Applied where a picture is generated ----
/** Whether a look changes the layers at all: if not, a frame is drawn straight onto the canvas. */
export const changed = (l: Look) => !!(l.order?.length || l.added?.length || Object.values(l.layers ?? {}).some(x => Object.keys(x).length))
/** Where each layer lies, with those added by hand: what a layer is turned and scaled about. */
export function centres(boxes: Record<string, number[]>, added: Added[] = []) { const b = { ...boxes }; for (const a of added) b[a.id] = addedBox(a); return b }
/** A colour as it is written in the code, as its red, green and blue, and how much of it. */
export function coloured(c: string): { hex: string, alpha: number } | null {
  const two = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
  let m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(c); if (m) { const h = m[1].length < 5 ? [...m[1]].map(x => x + x).join('') : m[1]; return { hex: `#${h.slice(0, 6).toLowerCase()}`, alpha: h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1 } }
  m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?\s*\)$/.exec(c); return m ? { hex: `#${two(+m[1])}${two(+m[2])}${two(+m[3])}`, alpha: m[4] === undefined ? 1 : +m[4] } : null
}
/** A colour drawn in place of another (`swaps`, by "#rrggbb"), with the see-through of the one it replaces. */
export function swapped(c: string, instead: Record<string, string>): string {
  const r = coloured(c), to = r && instead[r.hex]; if (!to) return c
  const n = parseInt(to.slice(1), 16); return r.alpha === 1 ? to : `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${r.alpha})`
}
/** Where a rectangle of the drawing's own lies on the canvas, through the transform, widened by pad. */
export function quad(m: DOMMatrix, x: number, y: number, w: number, h: number, pad = 0) {
  const q = [Infinity, Infinity, -Infinity, -Infinity]
  for (const a of [x, x + w]) for (const c of [y, y + h]) { const X = m.a * a + m.c * c + m.e, Y = m.b * a + m.d * c + m.f; q[0] = Math.min(q[0], X - pad); q[1] = Math.min(q[1], Y - pad); q[2] = Math.max(q[2], X + pad); q[3] = Math.max(q[3], Y + pad) }
  return q
}
/**
 * WHAT IS KEPT BESIDE THE SEED. A picture changed in the editor is kept as `<id>.edits.json` next to the Ray file that declares it
 * (`visual "<id>"`): how it is run (`params`: its Setup's fields, the medium's switches, its painter's fields, its bodies, its
 * frames, its masses), how it is coloured and laid out (`look`), and where its painting branches into layers (`split`, as the
 * editor found it), so the layers named in `look` are the same ones here. The Ray stays as it is.
 */
export type Edits = { id: string, params?: { painter?: Record<string, unknown>, setup?: Record<string, unknown>, how?: Record<string, unknown>, bodies?: Record<string, unknown>[], frames?: number, mass?: number }, look?: Look, split?: string[], changed?: string }
/** Fields of a node that are a number, a truth or a few words, set from what was kept where they are still of that kind. */
export function setFields(node: any, values: Record<string, unknown> = {}) {
  const kinds: Record<string, string> = {}
  for (let o = Object.getPrototypeOf(node); o && o !== Object.prototype; o = Object.getPrototypeOf(o)) for (const k of Object.getOwnPropertyNames(o)) { const d = Object.getOwnPropertyDescriptor(o, k); if (d?.get && d.set && !(k in kinds)) try { kinds[k] = typeof node[k] } catch { /* not readable on its own */ } }
  for (const [k, v] of Object.entries(values)) if (kinds[k] && kinds[k] === typeof v) node[k] = v
}
/** Colours of the look put in place: the painter's named ones (`Class.NAME`) on the package, the bodies' on the run. */
export function colour(P: Record<string, any>, look: Look, p?: any) {
  for (const [k, c] of Object.entries(look.statics ?? {})) { const [cls, name] = k.split('.'), C = P[cls] ?? P[`_${cls}`]; if (C && c) C[name] = c }
  if (p && Array.isArray(p.colours) && look.colours?.length) p.colours = p.colours.map((c: string, i: number) => look.colours![i] || c)
}
/**
 * A SURFACE THAT KNOWS ITS LAYERS, for a page that draws onto a 2D context (`ray visuals`): every drawing noted as the editor's
 * worker notes it (what kind of thing it is, where), each frame recorded and played back with the look's layers changed.
 * `Base` is the package's Surface; the operations are Visual.ray's, a zero-argument one a getter.
 */
export function editedSurface(Base: any, ctx: OffscreenCanvasRenderingContext2D | { canvas: { width: number, height: number } } & Record<string, any>, look: Look, images: Record<string, CanvasImageSource> = {}) {
  const W = ctx.canvas.width, H = ctx.canvas.height, instead = look.swaps ?? {}
  class Edited extends Base {
    real: any = ctx; ctx: any = ctx; box = [Infinity, Infinity, -Infinity, -Infinity]; arcs = false; boxes: Record<string, number[]> = {}; recorder = new Recorder(W, H); off: OffscreenCanvas | null = null
    constructor() { super({ width: W, height: H }) }
    note(op: string, x: number, y: number, w: number, h: number, pad = 0) {
      const q = quad(this.ctx.getTransform(), x, y, w, h, pad), L = `${layerNow}|${kindOf(op, q, W, H)}`; this.recorder.commit(L)
      const b = this.boxes[L] ??= [Infinity, Infinity, -Infinity, -Infinity]; b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[2]); b[3] = Math.max(b[3], q[3])
    }
    extend(x: number, y: number, r = 0) { const b = this.box; b[0] = Math.min(b[0], x - r); b[1] = Math.min(b[1], y - r); b[2] = Math.max(b[2], x + r); b[3] = Math.max(b[3], y + r) }
    /** One frame of the painter, recorded and played back as the look has it. */
    step(painter: any, dt: number) {
      this.boxes = {}; this.ctx = this.recorder.from(this.real as any).ctx; begin()
      try { painter.frame(this, dt) } finally { this.ctx = this.real }
      this.recorder.end(); const r = this.real; r.save(); r.setTransform(1, 0, 0, 1, 0, 0); r.clearRect(0, 0, W, H); r.restore()
      play(r as any, this.recorder.segments, look.layers ?? {}, centres(this.boxes, look.added), look.order, look.added ?? []); this.recorder.leave(r as any)
    }
    fill_style(c: string) { this.ctx.fillStyle = swapped(c, instead); return null } stroke_style(c: string) { this.ctx.strokeStyle = swapped(c, instead); return null }
    line_width(w: number) { this.ctx.lineWidth = w; return null } alpha(a: number) { this.ctx.globalAlpha = a; return null }
    fill_rect(x: number, y: number, w: number, h: number) { this.ctx.fillRect(x, y, w, h); this.note('a rectangle', x, y, w, h); return null }
    stroke_rect(x: number, y: number, w: number, h: number) { this.ctx.strokeRect(x, y, w, h); this.note('the edge of a rectangle', x, y, w, h, this.ctx.lineWidth + 2); return null }
    clear_rect(x: number, y: number, w: number, h: number) { this.ctx.clearRect(x, y, w, h); return null }
    get begin_path() { this.ctx.beginPath(); this.box = [Infinity, Infinity, -Infinity, -Infinity]; this.arcs = false; this.segs = 0; this.lines = false; this.pen = false; return null }
    segs = 0; lines = false; pen = false
    move_to(x: number, y: number) { this.ctx.moveTo(x, y); this.extend(x, y); this.pen = true; return null }
    line_to(x: number, y: number) { this.ctx.lineTo(x, y); this.extend(x, y); if (this.pen) { this.segs++; this.lines = true } this.pen = true; return null }
    arc(x: number, y: number, r: number, a: number, b: number) { this.ctx.arc(x, y, Math.max(0, r), a, b); this.extend(x, y, Math.max(0, r)); this.arcs = true; this.segs++; this.pen = true; return null }
    get stroke() { this.ctx.stroke(); const b = this.box; this.note(this.arcs ? 'a circle\'s line' : 'a line', b[0], b[1], b[2] - b[0], b[3] - b[1], this.ctx.lineWidth + 3); return null }
    get fill() { this.ctx.fill(); const b = this.box; this.note(this.segs === 1 && !this.lines ? 'a dot' : 'a filled shape', b[0], b[1], b[2] - b[0], b[3] - b[1]); return null }
    font(f: string) { this.ctx.font = f; return null } text_align(a: CanvasTextAlign) { this.ctx.textAlign = a; return null } text_baseline(b: CanvasTextBaseline) { this.ctx.textBaseline = b; return null }
    fill_text(t: string, x: number, y: number) { this.ctx.fillText(t, x, y); const w = this.ctx.measureText(t).width, a = this.ctx.textAlign, h = parseFloat(this.ctx.font) || 12; this.note(`the words \u201c${t.slice(0, 40)}\u201d`, a === 'center' ? x - w / 2 : a === 'right' || a === 'end' ? x - w : x, y - h, w, h * 1.3); return null }
    measure(t: string) { return this.ctx.measureText(t).width }
    get save() { this.ctx.save(); return null } get restore() { this.ctx.restore(); return null }
    translate(x: number, y: number) { this.ctx.translate(x, y); return null } rotate(a: number) { this.ctx.rotate(a); return null } dash(s: number[]) { this.ctx.setLineDash(s); return null }
    image(src: string, x: number, y: number, w: number, h: number) { const im = images[src]; if (!im) throw new Error(`no image ${src} (name it in the Picture's images)`); this.ctx.drawImage(im, x, y, w, h); this.note(`the picture ${src.split('/').at(-1)}`, x, y, w, h); return null }
    field(rgb: ArrayLike<number>, cols: number, rows: number, x: number, y: number, w: number, h: number, blur: number) {
      const off = this.off && this.off.width === cols && this.off.height === rows ? this.off : (this.off = new OffscreenCanvas(cols, rows)), oc = off.getContext('2d')!, im = oc.createImageData(cols, rows)
      for (let c = 0, n = cols * rows; c < n; c++) { im.data[4 * c] = rgb[3 * c]; im.data[4 * c + 1] = rgb[3 * c + 1]; im.data[4 * c + 2] = rgb[3 * c + 2]; im.data[4 * c + 3] = 255 }
      oc.putImageData(im, 0, 0); this.ctx.save(); this.ctx.imageSmoothingEnabled = true; this.ctx.imageSmoothingQuality = 'high'; this.ctx.globalCompositeOperation = 'lighter'; if (blur > 0) this.ctx.filter = `blur(${blur}px)`; this.ctx.drawImage(off, x, y, w, h); this.ctx.restore(); this.note(`a field of ${cols} by ${rows} points`, x, y, w, h); return null
    }
    gradient_stroke(x0: number, x1: number, stops: string[], at: number[]) { const g = this.ctx.createLinearGradient(x0, 0, x1, 0); stops.forEach((c, i) => g.addColorStop(at[i], c)); this.ctx.strokeStyle = g; return null }
  }
  return new Edited()
}

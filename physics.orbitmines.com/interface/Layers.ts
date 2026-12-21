/*
 * LAYERS OF A PICTURE. What a painter draws in a frame is split into the parts a person would name: the methods its painting
 * branches into (the curves, the axes, the stars), each with what the painting draws between them as a part of its own. They are
 * found on the first frame, from which method drew each thing, and from then on every drawing knows the layer it belongs to.
 *
 * A frame is drawn as it always is, unless the layers are changed, or are to be shown: then it is recorded, layer by layer, with
 * the state each part begins in, and played onto the canvas - in its own order it is the same picture; in another, or with a
 * layer moved, turned, scaled, made see-through, blended otherwise or hidden, it is that, without running anything again.
 */
import type { LayerLook, Added } from '../session/Picture.ts'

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
export function orderOf(segs: Segment[], order?: string[]) { const seen = [...new Set(segs.map(s => s.layer))]; if (!order?.length) return seen; return [...order.filter(x => seen.includes(x) || x.startsWith('u:')), ...seen.filter(x => !order.includes(x))] }
export function play(c: OffscreenCanvasRenderingContext2D, segs: Segment[], looks: Record<string, LayerLook>, boxes: Record<string, number[]>, order: string[] | undefined, added: Added[], only?: string, base = new DOMMatrix()) {
  const reordered = !!order?.length, ids = reordered ? orderOf(segs, order) : null
  const seq: (Segment | Added)[] = ids ? ids.flatMap<Segment | Added>(id => id.startsWith('u:') ? added.filter(a => a.id === id) : segs.filter(s => s.layer === id)) : [...segs, ...added.filter(a => !segs.some(s => s.layer === a.id))]
  for (const s of seq) {
    const id = 'layer' in s ? s.layer : s.id; if (only && id !== only) continue; const l = looks[id] ?? {}; if (l.hide && !only) continue
    c.save(); const b = boxes[id] ?? [0, 0, c.canvas.width, c.canvas.height], cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2
    const e = new DOMMatrix().translate(cx + (l.dx ?? 0), cy + (l.dy ?? 0)).rotate((l.turn ?? 0) * 180 / Math.PI).scale(l.scale ?? 1).translate(-cx, -cy), a = l.alpha ?? 1, blend = l.blend as GlobalCompositeOperation | undefined
    if (!('layer' in s)) { c.setTransform(base.multiply(e)); c.globalAlpha = a; if (blend) c.globalCompositeOperation = blend; drawAdded(c, s); c.restore(); continue }
    put(c, s.snap); c.setTransform(base.multiply(e).multiply(s.snap.t)); c.globalAlpha = s.snap.alpha * a; if (blend) c.globalCompositeOperation = blend
    let saves = 0
    for (const call of s.calls) {
      const k = call[0]
      if (call.length === 3) { const v = k === 'globalAlpha' ? (call[1] as number) * a : k === 'globalCompositeOperation' && blend && call[1] === 'source-over' ? blend : call[1]; (c as any)[k] = v; continue }
      const args = call[1] as unknown[]
      if (k === 'save') saves++; else if (k === 'restore') { if (!saves) continue; saves-- }
      if (k === 'setTransform') { c.setTransform(base.multiply(e).multiply(new DOMMatrix(args as number[]))); continue }
      (c as any)[k](...args)
    }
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

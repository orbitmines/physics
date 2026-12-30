/*
 * THE STAGE OF A STRIP. The lanes of the editor's world (session/Strip.ts), drawn by the strip painter (session/Paint.ts) at
 * whatever size the stage has: so a rule on a line looks here as its film does, because it is drawn by the same program. Where each point was drawn is noted as it draws, which is how a point is found under the pointer.
 */
import { History, INKS, type Lane, type Strip } from '../session/Strip.ts'
import type { Setup } from '../physics/World.ts'
import { Ink, paint, type PaintLane } from '../session/Paint.ts'
import { onLine } from '../session/Strip.ts'
import { PlaneHistory, onPlane, paintPlane, framing } from '../session/Plane.ts'

type Area = { x: number, y: number, wide: number, high: number }
/** Drawn here, by the painter of session/Paint.ts: always ready. */
export const painter = (_then: () => void) => true

const surface = (ctx: CanvasRenderingContext2D, width: number, height: number, dots: [number, number][]) => {
  const no = null
  return {
    width, height,
    clear_rect: () => no, fill_style: (c: string) => { ctx.fillStyle = c; return no }, stroke_style: (c: string) => { ctx.strokeStyle = c; return no }, line_width: (w: number) => { ctx.lineWidth = w; return no }, alpha: (a: number) => { ctx.globalAlpha = a; return no },
    // The ground is the whole stage's.
    fill_rect: (x: number, y: number, w: number, h: number) => { if (x || y || w < width || h < height) ctx.fillRect(x, y, w, h); return no }, stroke_rect: (x: number, y: number, w: number, h: number) => { ctx.strokeRect(x, y, w, h); return no },
    get begin_path() { ctx.beginPath(); return no }, move_to: (x: number, y: number) => { ctx.moveTo(x, y); return no }, line_to: (x: number, y: number) => { ctx.lineTo(x, y); return no },
    arc: (x: number, y: number, r: number, a: number, b: number) => { ctx.arc(x, y, r, a, b); dots.push([x, y]); return no }, get stroke() { ctx.stroke(); return no }, get fill() { ctx.fill(); return no },
    font: (f: string) => { ctx.font = f; return no }, text_align: (a: CanvasTextAlign) => { ctx.textAlign = a; return no }, text_baseline: (b: CanvasTextBaseline) => { ctx.textBaseline = b; return no }, fill_text: (t: string, x: number, y: number) => { ctx.fillText(t, x, y); return no },
    dash: (s: number[]) => { ctx.setLineDash(s); return no },
  }
}
export class StripStage {
  readonly canvas = document.createElement('canvas')
  private history?: History
  private plane?: PlaneHistory
  private said = ''
  /** Moved and brought closer, as a hand on the stage does it. */
  k = 1; x = 0; y = 0
  /** Where each point of space was drawn last, in pixels of the page. */
  private dots = new Map<number, [number, number]>()
  private cell = 20
  fit() { this.k = 1; this.x = this.y = 0 }
  /** Drawn: the moment `phase` into the tick, or after `rules` of the one that follows; how far it is looked at is up to `until`. */
  draw(setup: Setup, strip: Strip, at: { tick: number, phase: number, rules: number, until: number, frame?: number }, area: Area, ratio: number, wide: number, high: number, marks: { points: number[], colour: string }[]) {
    this.ready(setup, strip)
    if (this.plane) { const p = this.plane, scene = at.frame !== undefined ? p.frame(at.frame, at.until) : p.at(at.tick), { canvas } = this, ctx = canvas.getContext('2d')!
      if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = strip.back ?? INKS.back; ctx.fillRect(0, 0, wide, high)
      const s = Math.min(area.wide * .97 / strip.width, area.high * .9 / strip.height) * this.k, left = area.x - strip.width * s / 2 + this.x, top = area.y - strip.height * s / 2 + this.y
      ctx.setTransform(s * ratio, 0, 0, s * ratio, left * ratio, top * ratio); paintPlane(ctx, scene, strip, framing(setup, strip)); this.dots.clear(); return }
    const h = this.history!, lane = at.frame !== undefined ? h.frame(at.frame, at.until) : at.rules ? h.within(at.tick, at.rules) : h.shown(at.tick, at.phase), last = strip.span !== undefined ? lane : h.last(Math.max(at.tick, Math.min(2000, at.until)))
    const { canvas } = this, ctx = canvas.getContext('2d')!; if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = strip.back ?? INKS.back; ctx.fillRect(0, 0, wide, high)
    const s = Math.min(area.wide * .97 / strip.width, area.high * .9 / strip.height) * this.k, left = area.x - strip.width * s / 2 + this.x, top = area.y - strip.height * s / 2 + this.y
    ctx.setTransform(s * ratio, 0, 0, s * ratio, left * ratio, top * ratio)
    const ink = new Ink(), given: Record<string, unknown> = { every: strip.every, even: strip.even, middle: strip.middle, top: strip.top, centre: strip.centre, span: strip.span, behind: strip.behind, front: strip.front, head: strip.head, dot: strip.dot, line: strip.line }
    for (const [k, v] of Object.entries(given)) if (v !== undefined) (ink as unknown as Record<string, unknown>)[k] = v
    const dots: [number, number][] = [], was = [Ink.NEUTRAL, Ink.SOURCE]; Ink.NEUTRAL = strip.neutral ?? INKS.neutral; Ink.SOURCE = strip.source ?? INKS.source
    try { paint(surface(ctx, strip.width, strip.height, dots), [[lane as PaintLane, last as PaintLane]], ink, [0]) } finally { [Ink.NEUTRAL, Ink.SOURCE] = was }
    // The painter draws a dot for each point of a lane, in the lane's order.
    this.dots.clear(); const shown: Lane['of'] = strip.every ? lane.of : []; shown.forEach((n, i) => { const d = dots[i]; if (d) this.dots.set(n, [left + d[0] * s, top + d[1] * s]) })
    const xs = [...this.dots.values()].map(d => d[0]).sort((a, b) => a - b); this.cell = Math.max(12, xs.length > 1 ? (xs.at(-1)! - xs[0]) / (xs.length - 1) : 40)
    for (const m of marks) { ctx.strokeStyle = m.colour; ctx.lineWidth = 1.5 / s; for (const n of m.points) { const d = this.dots.get(n); if (!d) continue; ctx.beginPath(); ctx.arc((d[0] - left) / s, (d[1] - top) / s, 12 / Math.max(1, s * .6), 0, 7); ctx.stroke() } }
  }
  /** How many frames the film of a strip has, to `until` (gen/visuals.mjs films it frame by frame). */
  frames(setup: Setup, strip: Strip, until: number): number { this.ready(setup, strip); return this.plane ? this.plane.frames(until) : this.history!.frames(until) }
  /** The line's history, or the plane's (session/Plane.ts) where the world is flat, made again only where it or the strip changed. */
  private ready(setup: Setup, strip: Strip) { const said = JSON.stringify([setup, strip]); if (said !== this.said) { this.said = said; this.plane = !onLine(setup) && onPlane(setup) ? new PlaneHistory(setup, strip) : undefined; this.history = this.plane ? undefined : new History(setup, strip) } }
  pick(x: number, y: number): number { let best = -1, least = Math.max(14, this.cell * .6); for (const [n, d] of this.dots) { const far = Math.hypot(d[0] - x, (d[1] - y) * .6); if (far < least) { least = far; best = n } } return best }
}

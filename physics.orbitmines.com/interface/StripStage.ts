/*
 * THE STAGE OF A STRIP. The lanes of the editor's world (session/Strip.ts), drawn by the repository's own painter, Strip.paint as
 * generated from Strip.ray, at whatever size the stage has: so a rule on a line looks here as its film does, because it is
 * drawn by the same program. Where each point was drawn is noted as it draws, which is how a point is found under the pointer.
 */
import { History, INKS, type Lane, type Strip } from '../session/Strip.ts'
import type { Setup } from '../physics/World.ts'

type Area = { x: number, y: number, wide: number, high: number }
let P: any, coming: Promise<unknown> | undefined
/** The generated classes, brought in the first time something is drawn with them. */
export const painter = (then: () => void) => P ? true : (coming ??= bring().then(x => { P = x }), void coming.then(then, () => { coming = undefined }), false)
/** From the server and not with the page, so that it is never older than what was generated last. */
let times = 0; const bring = (): Promise<any> => { const at = `/painter.js?${times}`; return import(/* webpackIgnore: true */ /* turbopackIgnore: true */ at) }
/** They were generated anew: what is drawn next is drawn with those. */
export const anew = (then: () => void) => { times = Date.now(); void bring().then(x => { P = x; then() }, () => { /* those there were are still good */ }) }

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
  private said = ''
  /** Moved and brought closer, as a hand on the stage does it. */
  k = 1; x = 0; y = 0
  /** Where each point of space was drawn last, in pixels of the page. */
  private dots = new Map<number, [number, number]>()
  private cell = 20
  fit() { this.k = 1; this.x = this.y = 0 }
  /** Drawn: the moment `phase` into the tick, or after `rules` of the one that follows; how far it is looked at is up to `until`. */
  draw(setup: Setup, strip: Strip, at: { tick: number, phase: number, rules: number, until: number }, area: Area, ratio: number, wide: number, high: number, marks: { points: number[], colour: string }[]) {
    const said = JSON.stringify([setup, strip]); if (said !== this.said) { this.said = said; this.history = new History(setup, strip) }
    const h = this.history!, lane = at.rules ? h.within(at.tick, at.rules) : h.shown(at.tick, at.phase), last = strip.span !== undefined ? lane : h.last(Math.max(at.tick, Math.min(2000, at.until)))
    const { canvas } = this, ctx = canvas.getContext('2d')!; if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = strip.back ?? INKS.back; ctx.fillRect(0, 0, wide, high)
    const s = Math.min(area.wide * .97 / strip.width, area.high * .9 / strip.height) * this.k, left = area.x - strip.width * s / 2 + this.x, top = area.y - strip.height * s / 2 + this.y
    ctx.setTransform(s * ratio, 0, 0, s * ratio, left * ratio, top * ratio)
    const ink = new P.Ink({}), given: Record<string, unknown> = { every: strip.every, even: strip.even, middle: strip.middle, top: strip.top, centre: strip.centre, span: strip.span, behind: strip.behind, front: strip.front, head: strip.head, dot: strip.dot, line: strip.line }
    for (const [k, v] of Object.entries(given)) if (v !== undefined) ink[k] = v
    const dots: [number, number][] = [], was = [P.Ink.NEUTRAL, P.Ink.SOURCE]; P.Ink.NEUTRAL = strip.neutral ?? INKS.neutral; P.Ink.SOURCE = strip.source ?? INKS.source
    try { P.Strip.paint(surface(ctx, strip.width, strip.height, dots), [[lane, last]], ink, [0]) } finally { [P.Ink.NEUTRAL, P.Ink.SOURCE] = was }
    // The painter draws a dot for each point of a lane, in the lane's order.
    this.dots.clear(); const shown: Lane['of'] = strip.every ? lane.of : []; shown.forEach((n, i) => { const d = dots[i]; if (d) this.dots.set(n, [left + d[0] * s, top + d[1] * s]) })
    const xs = [...this.dots.values()].map(d => d[0]).sort((a, b) => a - b); this.cell = Math.max(12, xs.length > 1 ? (xs.at(-1)! - xs[0]) / (xs.length - 1) : 40)
    for (const m of marks) { ctx.strokeStyle = m.colour; ctx.lineWidth = 1.5 / s; for (const n of m.points) { const d = this.dots.get(n); if (!d) continue; ctx.beginPath(); ctx.arc((d[0] - left) / s, (d[1] - top) / s, 12 / Math.max(1, s * .6), 0, 7); ctx.stroke() } }
  }
  pick(x: number, y: number): number { let best = -1, least = Math.max(14, this.cell * .6); for (const [n, d] of this.dots) { const far = Math.hypot(d[0] - x, (d[1] - y) * .6); if (far < least) { least = far; best = n } } return best }
}

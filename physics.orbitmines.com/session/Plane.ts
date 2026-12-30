/*
 * A WORLD ON A PLANE, AS A STRIP. The rule films draw a rule on a line (Strip.ts, Paint.ts); a rule that turns a ray (steering)
 * needs a plane. The same ink, laid out in two dimensions: each point a dot, each ray a head on its point with a faint bar behind
 * (where it came from) and a solid one in front (where it goes), coloured by its sign; a ray with a charge carries a ring.
 * One read a tick, after the whole tick, shown for as many frames as the strip's reads add up to.
 */
import { World, type Setup } from '../physics/World.ts'
import { INKS, type Strip } from './Strip.ts'

/** A charge's two inks, gold as the editor's CHARGE (interface/View.ts), purple for −. */
export const CHARGE_PLUS = '255,204,51', CHARGE_MINUS = '170,110,240'

export type Mark = { x: number, y: number, ux: number, uy: number, ink: string, charged: boolean }
export type Scene = { points: [number, number][], rays: Mark[], sources: [number, number][], /** each charged ray's path so far, in its ink */ trails: { ink: string, at: [number, number][] }[] }

/** Whether a world is a plane small enough to be drawn as one. */
export const onPlane = (s: Setup) => { const { space } = s; return space.geometry !== 'graph' && (space.geometry !== 'ways' || space.dimension === 2) && space.size[1] > 1 && space.size[2] === 1 && space.size[0] * space.size[1] <= 40000 }

export class PlaneHistory {
  private world: World
  private ticks: { scene: Scene, state: ReturnType<World['save']> }[] = []
  readonly strip: Strip
  constructor(setup: Setup, strip: Strip) { this.strip = strip; this.world = new World(setup); const s = this.scene(); s.trails = s.rays.filter(r => r.charged).map(r => ({ ink: r.ink, at: [[r.x, r.y]] })); this.ticks.push({ scene: s, state: this.world.save() }) }
  scene(): Scene {
    const { of, space } = this.world, { P, W } = space, at = space.at, u = space.unit, strip = this.strip, s: Scene = { points: [], rays: [], sources: [], trails: [] }
    for (let n = 0; n < P; n++) {
      if (!of.there[n] || of.into?.[n] >= 0) continue
      const x = at[n * 3], y = at[n * 3 + 1]; s.points.push([x, y]); if (of.source[n] >= 0) s.sources.push([x, y])
      for (let d = 0; d < W; d++) { const r = n * W + d; if (!of.active[r]) continue
        const ux = u[d * 3], uy = u[d * 3 + 1], l = Math.hypot(ux, uy) || 1, q = of.charge?.[r] ?? 0, sign = of.polarity?.[r] ?? 0
        // as the editor's 3D view inks them (View.ts): a charge gold (+) or purple (−), a polarity red (+) or blue (−)
        const ink = q > 0 ? CHARGE_PLUS : q < 0 ? CHARGE_MINUS : sign > 0 ? strip.plus ?? INKS.plus : sign < 0 ? strip.minus ?? INKS.minus : strip.neutral ?? INKS.neutral
        s.rays.push({ x, y, ux: ux / l, uy: uy / l, ink, charged: !!q }) }
    }
    return s
  }
  at(tick: number): Scene { while (this.ticks.length <= tick) { const before = this.ticks.at(-1)!; this.world.load(before.state); this.world.run(1); const s = this.scene(); s.trails = this.follow(before.scene, s); this.ticks.push({ scene: s, state: this.world.save() }) } return this.ticks[tick].scene }
  /** Each charged ray's path: the trail of the nearest charged ray of the same ink a tick before (a step is at most √2 apart). */
  private follow(before: Scene, now: Scene) {
    const was = before.rays.filter(r => r.charged).map((r, i) => ({ r, trail: before.trails[i] ?? { ink: r.ink, at: [[r.x, r.y]] as [number, number][] } }))
    const taken = new Set<number>(), out = now.rays.filter(r => r.charged).map(r => { let best = -1, d = 1.6
      was.forEach((w, i) => { const e = Math.hypot(w.r.x - r.x, w.r.y - r.y); if (!taken.has(i) && w.r.ink === r.ink && e < d) { d = e; best = i } })
      if (best >= 0) taken.add(best)
      return { ink: r.ink, at: [...(best >= 0 ? was[best].trail.at : []), [r.x, r.y] as [number, number]] } })
    // a ray that has gone (out of space, or annihilated) leaves its path drawn; so do the paths of rays gone before
    const gone = was.filter((_, i) => !taken.has(i)).map(w => w.trail), kept = before.trails.slice(before.rays.filter(r => r.charged).length)
    return [...out, ...gone, ...kept]
  }
  private get long() { return Math.max(1, this.strip.reads.reduce((a, r) => a + r.frames, 0)) }
  frames(until: number): number { return this.strip.first + this.strip.last + until * this.long }
  frame(f: number, until = Infinity): Scene { if (f < this.strip.first) return this.at(0); const t = 1 + Math.floor((f - this.strip.first) / this.long); return this.at(Math.min(t, until)) }
}

/** The plane drawn in the strip's own units (strip.width by strip.height), framed on `span` cells either side of `centre`, `top` above. */
export function paintPlane(ctx: CanvasRenderingContext2D, scene: Scene, strip: Strip, frame: { x0: number, x1: number, y0: number, y1: number, free?: boolean, fine?: number }) {
  const W = strip.width, H = strip.height, PAD = 12, cell = Math.min((W - 2 * PAD) / (frame.x1 - frame.x0 + 1), (H - 2 * PAD) / (frame.y1 - frame.y0 + 1))
  const X = (x: number) => W / 2 + (x - (frame.x0 + frame.x1) / 2) * cell, Y = (y: number) => H / 2 - (y - (frame.y0 + frame.y1) / 2) * cell
  const neutral = strip.neutral ?? INKS.neutral, dot = strip.dot ?? .6, line = strip.line ?? .16, behind = strip.behind ?? .32, front = strip.front ?? 1, head = strip.head ?? .97
  ctx.fillStyle = strip.back ?? INKS.back; ctx.fillRect(0, 0, W, H)
  const seen = (x: number, y: number) => x >= frame.x0 - .5 && x <= frame.x1 + .5 && y >= frame.y0 - .5 && y <= frame.y1 + .5
  // the lines between neighbouring points, faint, then the points
  const free = !!frame.free, fine = frame.fine ?? 1
  if (!free) { ctx.strokeStyle = `rgba(${neutral},${line})`; ctx.lineWidth = 1; ctx.beginPath()
  for (let x = Math.ceil(frame.x0); x <= frame.x1; x++) { ctx.moveTo(X(x), Y(frame.y0)); ctx.lineTo(X(x), Y(frame.y1)) }
  for (let y = Math.ceil(frame.y0); y <= frame.y1; y++) { ctx.moveTo(X(frame.x0), Y(y)); ctx.lineTo(X(frame.x1), Y(y)) }
  ctx.stroke() }
  // on a space without a lattice only every `fine`-th place is drawn, as a faint dot: the places are where rays may stand, not a grid
  ctx.fillStyle = `rgba(${neutral},${free ? dot * .5 : dot})`
  for (const [x, y] of scene.points) if (seen(x, y) && (!free || (Math.abs(Math.round(x * fine)) % fine === 0 && Math.abs(Math.round(y * fine)) % fine === 0))) { ctx.beginPath(); ctx.arc(X(x), Y(y), Math.max(1.2, Math.min(2.6, cell * .06)), 0, 7); ctx.fill() }
  for (const [x, y] of scene.sources) if (seen(x, y)) { const h = Math.max(6, cell * .32), src = strip.source ?? INKS.source
    ctx.fillStyle = `rgba(${src},0.14)`; ctx.fillRect(X(x) - h, Y(y) - h, 2 * h, 2 * h); ctx.strokeStyle = `rgba(${src},0.9)`; ctx.lineWidth = 1.5; ctx.strokeRect(X(x) - h, Y(y) - h, 2 * h, 2 * h) }
  const HEADW = Math.max(6, Math.min(12, cell * .22)), REACH = cell * .3, BAR = Math.max(2, Math.min(4.5, cell * .075)), BASE = HEADW * .45, TIP = HEADW * .55, LEN = REACH - BASE
  // where each charged ray has been: a faint line, so a turn is seen as a bend
  for (const t of scene.trails) { if (t.at.length < 2) continue; ctx.strokeStyle = `rgba(${t.ink},0.5)`; ctx.lineWidth = Math.max(1.5, cell * .05); ctx.setLineDash([]); ctx.beginPath(); t.at.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke() }
  const shown = scene.rays.filter(r => seen(r.x, r.y))
  for (const r of shown) { const px = X(r.x), py = Y(r.y), dx = r.ux, dy = -r.uy
    ctx.lineWidth = BAR; ctx.strokeStyle = `rgba(${r.ink},${behind})`; ctx.beginPath(); ctx.moveTo(px - dx * (BASE + LEN), py - dy * (BASE + LEN)); ctx.lineTo(px - dx * BASE, py - dy * BASE); ctx.stroke()
    ctx.strokeStyle = `rgba(${r.ink},${front})`; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + dx * (TIP + LEN), py + dy * (TIP + LEN)); ctx.stroke() }
  for (const r of shown) { const px = X(r.x), py = Y(r.y), dx = r.ux, dy = -r.uy, nx = -dy, ny = dx
    ctx.fillStyle = `rgba(${r.ink},${head})`; ctx.beginPath(); ctx.moveTo(px + dx * TIP, py + dy * TIP)
    ctx.lineTo(px - dx * BASE + nx * HEADW * .42, py - dy * BASE + ny * HEADW * .42); ctx.lineTo(px - dx * BASE - nx * HEADW * .42, py - dy * BASE - ny * HEADW * .42); ctx.fill()
    if (r.charged) { ctx.strokeStyle = `rgba(${r.ink},0.9)`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(px, py, HEADW * 1.15, 0, 7); ctx.stroke() } }
}

/** Where a plane's film looks: `span` cells either side of `centre` (x) and of `top` (y, as a centre), else the whole plane. */
export function framing(setup: Setup, strip: Strip) {
  const free = setup.space.geometry === 'ways', fine = free ? Math.max(1, Math.round(setup.space.fine ?? 1)) : 1
  const [nx, ny] = setup.space.size, hx = (nx - 1) / 2 / fine, hy = (ny - 1) / 2 / fine
  if (strip.span === undefined) return { x0: -hx, x1: hx, y0: -hy, y1: hy, free, fine }
  const cx = strip.centre ?? 0, cy = strip.top ?? 0, sy = strip.span * strip.height / strip.width
  return { x0: cx - strip.span, x1: cx + strip.span, y0: cy - sy, y1: cy + sy, free, fine }
}

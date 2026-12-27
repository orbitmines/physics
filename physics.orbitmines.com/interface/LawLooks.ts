/*
 * A LAW'S WORLD, DRAWN AS ITS EFFECT (session/Views.ts names which, per law). Not the cloud of rays: what the run makes of the law,
 * drawn crisp on one plane through the body - sharp lines, solid fills, the reference theory's expectation as thin lines in its colour (Colours.ts). Each painter
 * is a film look of kind 'law' (FilmStage.ts hands it here), so it is drawn from the world as it runs, tick by tick. Drawn at twice
 * the size it shows at, so its edges stay sharp.
 */
import type { SourceSetup } from '../physics/World.ts'
import type { Space } from '../physics/Space.ts'
import type { Moment } from '../session/Runner.ts'
import { REF } from './Colours.ts'

export type LawLook = {
  kind: 'law'
  /** what is drawn: a source's field and the pull on its test bodies; a moving body's crests ahead and behind */
  show: 'pull' | 'doppler'
  /** the twin run beside it (the world without the source), whose difference is the source's own field */
  beside?: { sources: SourceSetup[] }
  /** each test body's place (as the setup gives it) and its measured pull times R² (the law's test), for the arrows */
  pulls?: { at: [number, number, number], r2f: number }[]
}
export const lawSize = (look: LawLook): [number, number] => look.show === 'doppler' ? [2400, 960] : [1600, 1600]
type In = { space: Space, moment: Moment, sources: SourceSetup[], memory: object }

const BACK = '#08090d', LINE = '#5fe39a', WHITE = '#eef0f5', SOURCE = '#ffb02a', PUSH = '#6d8cff'
/** how lit a point is, of one */
const litOf = (m: Moment, n: number) => { if (m.lit) return m.lit[n]; let v = 0; for (let d = 0; d < m.W; d++) v += m.level === 'field' ? m.rays[n * m.W + d] / 255 : +(m.rays[n * m.W + d] > 0); return v / m.W }

/**
 * The plane z = 0 as a grid of cells, one a point. The grid's unit is the points' own spacing (not the lattice step, which on a
 * cubic lattice of ways is the diagonal: cells of that size would drop every third point and break each line drawn across them).
 */
type Plane = { cells: Int32Array, nx: number, ny: number, x0: number, y0: number, u: number }
const planes = new WeakMap<object, Plane>()
function plane(space: Space): Plane {
  let p = planes.get(space.at); if (p) return p
  const { P, at } = space, xs = new Set<number>(); for (let n = 0; n < P; n++) xs.add(at[n * 3]); const sx = [...xs].sort((a, b) => a - b)
  let u = Infinity; for (let i = 1; i < sx.length; i++) if (sx[i] - sx[i - 1] > 1e-6) u = Math.min(u, sx[i] - sx[i - 1]); if (!Number.isFinite(u)) u = 1
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; const keep: number[] = []
  for (let n = 0; n < P; n++) { if (Math.abs(at[n * 3 + 2]) > u / 2) continue; const x = Math.round(at[n * 3] / u), y = Math.round(at[n * 3 + 1] / u); keep.push(n, x, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  const nx = x1 - x0 + 1, ny = y1 - y0 + 1, cells = new Int32Array(Math.max(0, nx * ny)).fill(-1)
  for (let i = 0; i < keep.length; i += 3) cells[(keep[i + 2] - y0) * nx + keep[i + 1] - x0] = keep[i]
  planes.set(space.at, p = { cells, nx, ny, x0, y0, u }); return p
}
/** Where each body is, in cells. */
function bodiesAt(space: Space, m: Moment, k: number, u: number) {
  const sx = new Float64Array(k), sy = new Float64Array(k), c = new Float64Array(k)
  for (let p = 0; p < m.P; p++) { const s = m.source[p]; if (s >= 0 && s < k) { sx[s] += space.at[p * 3] / u; sy[s] += space.at[p * 3 + 1] / u; c[s]++ } }
  return Array.from({ length: k }, (_, s) => ({ x: sx[s] / c[s], y: sy[s] / c[s] }))
}
/** Kept between frames, per film: the body's path. */
const kept = new WeakMap<object, { key: string, tick: number, trail: [number, number][] }>()
const keep = (memory: object, key: string) => { let k = kept.get(memory); if (!k || k.key !== key) kept.set(memory, k = { key, tick: -1, trail: [] }); return k }

/** A grid made finer by `f` (bilinear), so its level lines come out smooth rather than in cell-sized steps; cells off the plane stay off. */
function finer(v: Float64Array, nx: number, ny: number, f: number) {
  const mx = (nx - 1) * f + 1, my = (ny - 1) * f + 1, out = new Float64Array(mx * my)
  for (let j = 0; j < my; j++) for (let i = 0; i < mx; i++) { const x = i / f, y = j / f, a = Math.min(nx - 2, Math.floor(x)), b = Math.min(ny - 2, Math.floor(y)), s = x - a, w = y - b
    out[j * mx + i] = v[b * nx + a] * (1 - s) * (1 - w) + v[b * nx + a + 1] * s * (1 - w) + v[(b + 1) * nx + a] * (1 - s) * w + v[(b + 1) * nx + a + 1] * s * w }
  return { v: out, mx, my }
}
/** Marching squares: the segments where the grid crosses `level`, in grid coordinates (saddles split by the cell's mean). */
function contour(v: Float64Array, nx: number, ny: number, level: number): [number, number, number, number][] {
  const out: [number, number, number, number][] = []
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = v[j * nx + i], b = v[j * nx + i + 1], c = v[(j + 1) * nx + i + 1], d = v[(j + 1) * nx + i]; if (!(Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c) && Number.isFinite(d))) continue
    const pts: [number, number][] = [], cut = (p: number, q: number, x0: number, y0: number, x1: number, y1: number) => { if ((p - level) * (q - level) < 0) { const t = (level - p) / (q - p); pts.push([x0 + t * (x1 - x0), y0 + t * (y1 - y0)]) } }
    cut(a, b, i, j, i + 1, j); cut(b, c, i + 1, j, i + 1, j + 1); cut(c, d, i + 1, j + 1, i, j + 1); cut(d, a, i, j + 1, i, j)
    if (pts.length === 2) out.push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]])
    else if (pts.length === 4) { const up = (a + b + c + d) / 4 > level === a > level; out.push(up ? [pts[0][0], pts[0][1], pts[3][0], pts[3][1]] : [pts[0][0], pts[0][1], pts[1][0], pts[1][1]], up ? [pts[1][0], pts[1][1], pts[2][0], pts[2][1]] : [pts[2][0], pts[2][1], pts[3][0], pts[3][1]]) }
  }
  return out
}
/** A solid tapered arrow from (x, y) by (dx, dy), `w` its shaft's width. */
function arrow(s: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, colour: string, w: number) {
  const L = Math.hypot(dx, dy); if (L < w) return; const ux = dx / L, uy = dy / L, px = -uy, py = ux, head = Math.min(L * .45, w * 4.5), hw = w * 2.2, bx = x + dx - ux * head, by = y + dy - uy * head
  s.fillStyle = colour; s.beginPath(); s.moveTo(x + px * w * .3, y + py * w * .3); s.lineTo(bx + px * w * .5, by + py * w * .5); s.lineTo(bx + px * hw, by + py * hw); s.lineTo(x + dx, y + dy)
  s.lineTo(bx - px * hw, by - py * hw); s.lineTo(bx - px * w * .5, by - py * w * .5); s.lineTo(x - px * w * .3, y - py * w * .3); s.closePath(); s.fill()
}
const disc = (s: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) => { s.beginPath(); s.arc(x, y, r, 0, 2 * Math.PI); s.fillStyle = fill; s.fill() }
/** a reference theory's own curve: thin and solid, in its colour (Colours.ts) */
const refLine = (s: CanvasRenderingContext2D, z: number, colour: string) => { s.setLineDash([]); s.lineWidth = 1.6 * z; s.strokeStyle = colour }

export function paintLaw(look: LawLook, ink: unknown, W: number, H: number, input: In) {
  const s = ink as CanvasRenderingContext2D; s.setLineDash([]); s.globalAlpha = 1; s.lineCap = 'round'; s.lineJoin = 'round'; s.fillStyle = BACK; s.fillRect(0, 0, W, H)
  if (look.show === 'pull') return pull(look, s, W, H, input)
  if (look.show === 'doppler') return doppler(s, W, H, input)
}

/**
 * The inverse square. The source's own field - the run less its twin, the test bodies alone - drawn as its level lines on the plane
 * through it: the line at R is where the field is as strong as 1/R² would have it at R, scaled by how strong it is far out (R 7-11).
 * So under 1/R² every green line sits on its violet (Newton) circle; where the field falls faster the lines draw in, slower they spread. Close
 * to the source (R ≲ 4) the field changes sign with direction - the lattice's ways - so that zone is hatched and no line is drawn in it.
 * Each test body's pull is an arrow toward the source, R²F long; the tick across its line is the length Newton gives every one alike.
 */
function pull(look: LawLook, s: CanvasRenderingContext2D, W: number, H: number, { space, moment, sources }: In) {
  const pl = plane(space), { nx, ny, cells, u } = pl, twin = (moment as Moment & { beside?: Moment }).beside, d = new Float64Array(nx * ny).fill(NaN), z = W / 800
  const src = bodiesAt(space, moment, Math.max(1, sources.length), u)[0], cx = src.x - pl.x0, cy = src.y - pl.y0
  // without a twin run beside it (a runner that keeps none), the vacuum's own level - the plane's median - stands in for it
  const paired = !!twin && twin.P === moment.P, vals: number[] = []
  if (!paired) for (let i = 0; i < cells.length; i++) if (cells[i] >= 0) vals.push(litOf(moment, cells[i]))
  const base = paired ? 0 : vals.sort((x, y) => x - y)[vals.length >> 1] ?? 0
  for (let i = 0; i < cells.length; i++) { const n = cells[i]; if (n >= 0) d[i] = litOf(moment, n) - (paired ? litOf(twin!, n) : base) }
  const r = (x: number, y: number) => Math.hypot(x - cx, y - cy)
  let a = 0, an = 0; for (let i = 0; i < d.length; i++) { const R = r(i % nx, Math.floor(i / nx)); if (R >= 7 && R <= 11 && Number.isFinite(d[i])) { a += d[i] * R * R; an++ } } a = an ? a / an : 0
  const onPlane = (look.pulls ?? []).filter(p => Math.abs(p.at[2]) < u / 2).map(p => Math.hypot(p.at[0], p.at[1]) / u)
  const reach = Math.min(Math.min(nx, ny) / 2, onPlane.length ? Math.max(...onPlane) * 1.15 + 1 : Math.min(nx, ny) / 2)
  const k = Math.min(W, H) / (2 * reach), X = (gx: number) => W / 2 + (gx - cx) * k, Y = (gy: number) => H / 2 - (gy - cy) * k
  // the near zone, hatched: there the field changes sign with direction, so no level line is drawn in it
  const NEAR = 5.5; s.save(); s.beginPath(); s.arc(X(cx), Y(cy), NEAR * k, 0, 2 * Math.PI); s.clip(); s.lineWidth = 1.2 * z; s.strokeStyle = 'rgba(238,240,245,.22)'; s.beginPath()
  for (let t = -NEAR * k * 2; t <= NEAR * k * 2; t += 12 * z) { s.moveTo(X(cx) + t - NEAR * k, Y(cy) + NEAR * k); s.lineTo(X(cx) + t + NEAR * k, Y(cy) - NEAR * k) } s.stroke(); s.restore()
  s.lineWidth = 1.2 * z; s.strokeStyle = 'rgba(238,240,245,.4)'; s.beginPath(); s.arc(X(cx), Y(cy), NEAR * k, 0, 2 * Math.PI); s.stroke()
  const radii: number[] = []; for (let R = NEAR + 3; R < reach; R += 2) radii.push(R)
  refLine(s, z, REF.newton); for (const R of radii) { s.beginPath(); s.arc(X(cx), Y(cy), R * k, 0, 2 * Math.PI); s.stroke() }
  if (a > 0) { const f = 6, g = finer(d, nx, ny, f); s.lineWidth = 2.6 * z; s.strokeStyle = LINE
    for (const R of radii) { s.beginPath(); for (const [x0, y0, x1, y1] of contour(g.v, g.mx, g.my, a / (R * R))) { if (r(x0 / f, y0 / f) < NEAR || r(x1 / f, y1 / f) < NEAR) continue; s.moveTo(X(x0 / f), Y(y0 / f)); s.lineTo(X(x1 / f), Y(y1 / f)) } s.stroke() } }
  disc(s, X(cx), Y(cy), 11 * z, SOURCE)
  const ps = (look.pulls ?? []).filter(p => Math.abs(p.at[2]) < u / 2), good = ps.filter(p => p.r2f > 0).map(p => p.r2f).sort((x, y) => x - y)
  const ref = good.length ? good[Math.floor(good.length / 2)] : 1, L = Math.min(W, H) * .09
  for (const p of ps) {
    const gx = p.at[0] / u - pl.x0, gy = p.at[1] / u - pl.y0, R = r(gx, gy); if (R < 1) continue
    const ux = (cx - gx) / R, uy = -(cy - gy) / R, px = -uy, py = ux, len = Math.max(-2, Math.min(2, p.r2f / ref)) * L
    // not yet measured: the test body alone
    if (!Number.isFinite(p.r2f)) { disc(s, X(gx), Y(gy), 6.5 * z, WHITE); continue }
    arrow(s, X(gx), Y(gy), ux * len, uy * len, p.r2f > 0 ? WHITE : PUSH, 3.2 * z)
    // Newton's length, the same for every test body: a crisp tick across the line toward the source
    const tx = X(gx) + ux * L, ty = Y(gy) + uy * L; s.lineWidth = 2.4 * z; s.strokeStyle = REF.newton; s.beginPath(); s.moveTo(tx - px * 12 * z, ty - py * 12 * z); s.lineTo(tx + px * 12 * z, ty + py * 12 * z); s.stroke()
    disc(s, X(gx), Y(gy), 6.5 * z, WHITE)
  }
}

/**
 * Doppler. A moving body's own rays, counted out from it along its path, ahead and behind: a crest wherever the count reaches one more
 * equal share of what that side holds (a tenth). The k-th crest ahead and the k-th behind are one wavefront, sent at one moment, so it is drawn as the circle through
 * both - its centre where the body was when it sent it. They crowd ahead and spread behind, as a moving source's crests do. The pink
 * circles (special relativity) are what a source moving so would send at even periods, growing at the speed the rays' front is seen to: where the green
 * follows them is the Doppler shift. The body's path is the line behind it.
 */
function doppler(s: CanvasRenderingContext2D, W: number, H: number, { space, moment, sources, memory }: In) {
  const pl = plane(space), { nx, ny, cells, u } = pl, row = new Float64Array(nx), z = H / 480
  for (let i = 0; i < nx; i++) { let v = 0, c = 0; for (let j = 0; j < ny; j++) { const n = cells[j * nx + i]; if (n >= 0) { v += litOf(moment, n); c++ } } row[i] = c ? v / c : 0 }
  const b = bodiesAt(space, moment, Math.max(1, sources.length), u)[0], bx = b.x - pl.x0, m = keep(memory, 'doppler')
  if (moment.tick < m.tick) m.trail = []
  if (moment.tick !== m.tick && Number.isFinite(bx)) { m.trail.push([moment.tick, bx]); m.tick = moment.tick }
  const i0 = Math.round(bx), cy = H / 2
  let k = W / nx, X = (gx: number) => (gx + .5) * k
  // the crests, ahead and behind
  const N = 7, at: number[][] = [[], []]
  ;[1, -1].forEach((dir, w) => { let all = 0; for (let i = i0 + dir; i >= 0 && i < nx; i += dir) all += row[i]; const unit = all / N; if (!(unit > 0)) return; let sum = 0, next = unit; for (let i = i0 + dir; i >= 0 && i < nx; i += dir) { const prev = sum; sum += row[i]; while (sum >= next - 1e-12 && at[w].length < N) { at[w].push(i - dir * .5 + dir * (next - prev) / Math.max(1e-12, row[i])); next += unit } } })
  // framed on the crests: the widest fits the height, the whole span the width
  const n0 = Math.min(at[0].length, at[1].length)
  if (n0 > 0) { const lo = Math.min(at[1][n0 - 1], bx - 1), hi = Math.max(at[0][n0 - 1], bx + 1), R = (at[0][n0 - 1] - at[1][n0 - 1]) / 2, mid = (lo + hi) / 2
    k = Math.min(W * .92 / (hi - lo), H * .46 / Math.max(1, R)); X = (gx: number) => W / 2 + (gx - mid) * k }
  // the rays' front, ahead: how fast it has gone since the start
  const tr = m.trail, t0 = tr.length ? tr[0][0] : moment.tick, x0 = tr.length ? tr[0][1] : bx, dt = Math.max(1, moment.tick - t0)
  let front = i0; for (let i = nx - 1; i > i0; i--) if (row[i] > 1e-4) { front = i; break } const c = Math.max(0, front - x0) / dt
  // the ghost: circles sent at even periods from the body's past places, grown at that speed since
  const n = Math.min(at[0].length, at[1].length)
  if (c > 0 && tr.length > 2 && n > 0) { const period = dt / n; refLine(s, z, REF.sr)
    for (let q = 1; q <= n; q++) { const te = moment.tick - q * period; if (te < t0) break; const p = tr.reduce((a, t) => Math.abs(t[0] - te) < Math.abs(a[0] - te) ? t : a, tr[0]); s.beginPath(); s.arc(X(p[1]), cy, c * (moment.tick - te) * k, 0, 2 * Math.PI); s.stroke() } }
  if (tr.length > 1) { s.lineWidth = 3 * z; s.strokeStyle = SOURCE; s.globalAlpha = .55; s.beginPath(); s.moveTo(X(x0), cy); s.lineTo(X(bx), cy); s.stroke(); s.globalAlpha = 1 }
  s.lineWidth = 2.8 * z; s.strokeStyle = LINE
  for (let q = 0; q < n; q++) { const ahead = at[0][q], behind = at[1][q], R = (ahead - behind) / 2 * k; if (R < 3 * z) continue; s.beginPath(); s.arc(X((ahead + behind) / 2), cy, R, 0, 2 * Math.PI); s.stroke() }
  disc(s, X(bx), cy, 10 * z, SOURCE)
}

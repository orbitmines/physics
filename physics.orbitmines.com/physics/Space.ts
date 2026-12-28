// A space is points, and which way leads where. How it is described is up to who describes it: a lattice cut out by a
// formula, its ends joined or twisted, any graph, points joined and parted by hand, or directions as fine as one likes. What
// comes out is always the same three lists (see Kernel.ts), so every rule runs in all of them.
import { formula, place, type Formula } from './Formula.ts'
import { GEOMETRIES, headings, opposites, type Vector } from './Geometry.ts'

/** `vacuum`: the empty vacuum goes on past the box. A shell along that face is held to an empty run of the same space (see Calm.ts). */
export type End = 'open' | 'closed' | 'twisted' | 'vacuum'
export type SpaceSetup = {
  /** A lattice by name, `ways` for directions evenly spread, or `graph` for points and edges written out. */
  geometry: string
  dimension?: 1 | 2 | 3
  /** With `ways`: how many, and how many places there are to a step. */
  ways?: number, fine?: number
  size: [number, number, number]
  /** What is at the far side of each axis: nothing, this side, or this side turned over. */
  ends: [End, End, End]
  /** Only the points for which this holds are part of space. */
  keep?: string
  /** Which of those are there from the start; the rest is room for it to grow into. */
  there?: string
  /** Where each point is drawn: three formulas. What is next to what is not changed by it. */
  drawn?: [string, string, string]
  /** `a b, b c, c a`: with `graph`. */
  graph?: string
}
/** Points, by where they are (`"1,-2,0"`), by a formula, or both. */
export type Selection = { at?: string[], where?: string }
/** What is done to space by hand, at a tick. */
export type Edit =
  | { do: 'join', from: string, to: string } | { do: 'part', from: string, to: string } | { do: 'remove' | 'add', points: Selection }
  | { do: 'fold', points: Selection, into: string } | { do: 'unfold', points: Selection }
  | { do: 'light' | 'darken', points: Selection, ways?: string, polarity?: number, charge?: number }

export type Space = {
  setup: SpaceSetup, D: number, P: number
  /** Ways each point has, of which the first `WAYS` are the lattice's. */
  W: number, WAYS: number
  /** Where each point is, from the middle, in steps of the lattice. */
  at: Float32Array, drawn: Float32Array
  across: Int32Array, opposite: Int32Array
  /** Directions: 256 long, and in whole steps. Per ray where points have ways of their own, else per way. */
  unit: Int32Array, offset: Int32Array
  extra: boolean
  /** Where a way leads when it leads between places: `spread` places each, and how much of each. For fields only. */
  spread: number, tap?: Int32Array, weight?: Float32Array
  /** Points taken out by hand. */
  holes?: Uint8Array
  /** Along an end that is `vacuum`: how much each point is held to the empty vacuum, every rule (1 is wholly, 0 not at all). */
  calm?: Float32Array
  /** How long a step is in the numbers of `at`. */
  step: number
  /** How many places there are to a step (`ways` with `fine`; 1 on a lattice): a ray's step, and so what a body's speed is counted in. */
  fine: number
  key: (n: number) => string, index: (key: string) => number
}
export const MOST = 6_000_000

export function space(setup: SpaceSetup, edits: Edit[] = []): Space {
  const made = setup.geometry === 'graph' ? graph(setup) : grid(setup)
  const joined = edits.filter(e => e.do === 'join' || e.do === 'part') as Extract<Edit, { do: 'join' | 'part' }>[], gone = edits.filter(e => e.do === 'remove') as Extract<Edit, { points: Selection }>[]
  const out = joined.length ? rejoin(made, joined) : made
  if (gone.length) {
    // A hole: every way into it leads nowhere.
    if (out.across === made.across) out.across = made.across.slice()
    out.holes = new Uint8Array(out.P)
    for (const e of gone) selected(out, e.points).forEach((on, n) => { if (on) { out.holes![n] = 1; for (let r = n * out.W; r < (n + 1) * out.W; r++) if (out.across[r] >= 0) { out.across[out.across[r]] = -1; out.across[r] = -1 } } })
    out.spread = 1; out.tap = out.weight = undefined
  }
  return out
}
/** What changes which way leads where: done before anything runs. The rest is done to a running world, at its tick. */
export const structural = (e: Edit) => e.do === 'join' || e.do === 'part' || e.do === 'remove'

const clamp = (n: number, most: number) => Math.max(1, Math.min(most, Math.round(Number(n) || 1)))
function grid(setup: SpaceSetup): Space {
  const fine = setup.geometry === 'ways' ? clamp(setup.fine ?? 1, 9) : 1, named = Object.hasOwn(GEOMETRIES, setup.geometry) ? GEOMETRIES[setup.geometry] : undefined
  if (!named && setup.geometry !== 'ways') throw new Error(`No lattice is called "${setup.geometry}". There is ${[...Object.keys(GEOMETRIES), 'ways', 'graph'].join(', ')}`)
  const D = named?.D ?? setup.dimension ?? 3, exact: Vector[] = named?.ways ?? headings(D, clamp(setup.ways ?? 24, 128)).map(v => v.map(c => c * fine) as Vector)
  // A ray stands on a place: a direction goes to the nearest one, its opposite to the opposite one.
  const ways = exact.map(v => v.map(c => Math.sign(c) * Math.round(Math.abs(c) - 1e-9)) as Vector), back = named?.back ?? opposites(exact), W = ways.length
  const size = setup.size.map((n, i) => i < D ? clamp(n, 1_000_000) : 1) as Vector, low = size.map(n => -Math.floor(n / 2)), box = size[0] * size[1] * size[2]
  if (box * W > MOST * 8 || box > MOST) throw new Error(`${box.toLocaleString('en')} points is more than this can hold (${MOST.toLocaleString('en')})`)
  const cell = (x: number, y: number, z: number) => (x - low[0]) + size[0] * ((y - low[1]) + size[1] * (z - low[2]))
  const mirrored = ways.map((v, d) => [0, 1, 2].map(axis => exact.findIndex(w => w.every((c, i) => Math.abs(c - (i === axis ? -exact[d][i] : exact[d][i])) < 1e-9))))

  /** Where way d out of a place leads, and along which way it goes on. */
  const go = (x: number, y: number, z: number, d: number): [number, number] => {
    const to = [x + ways[d][0], y + ways[d][1], z + ways[d][2]]; let along = d
    for (let i = 0; i < D; i++) {
      let over = false
      while (to[i] < low[i]) { to[i] += size[i]; over = !over } while (to[i] >= low[i] + size[i]) { to[i] -= size[i]; over = !over }
      if (over || to[i] !== [x, y, z][i] + ways[d][i]) {
        if (setup.ends[i] === 'open' || !setup.ends[i]) return [-1, -1]
        if (over && setup.ends[i] === 'twisted' && D > 1) { const j = (i + 1) % D; along = mirrored[along][j]; if (along < 0) throw new Error('These ways have no mirror image, so space can\'t be joined twisted'); to[j] = 2 * low[j] + size[j] - 1 - to[j]; while (to[j] < low[j]) to[j] += size[j]; while (to[j] >= low[j] + size[j]) to[j] -= size[j] }
      }
    }
    return [cell(to[0], to[1], to[2]), along]
  }
  const flat = D < 3, keep = setup.keep?.trim() ? formula(setup.keep) : undefined
  const kept = (x: number, y: number, z: number, i: number) => !keep || !!keep.of(...place(x / fine, y / fine, z / fine, flat, 0, i))
  // From the middle, everywhere the ways lead: a lattice's ways need not reach every whole place.
  const id = new Int32Array(box).fill(-1), order: number[] = [], where = (c: number): Vector => [c % size[0] + low[0], Math.floor(c / size[0]) % size[1] + low[1], Math.floor(c / size[0] / size[1]) + low[2]]
  const seen = new Uint8Array(box), queue = [cell(0, 0, 0)]; seen[queue[0]] = 1
  for (let q = 0; q < queue.length; q++) {
    const [x, y, z] = where(queue[q])
    for (let d = 0; d < W; d++) { const [to] = go(x, y, z, d); if (to >= 0 && !seen[to]) { seen[to] = 1; queue.push(to) } }
  }
  for (let c = 0; c < box; c++) if (seen[c]) { const [x, y, z] = where(c); if (kept(x, y, z, order.length)) { id[c] = order.length; order.push(c) } }
  const P = order.length
  if (!P) throw new Error('No point is left of this space')
  if (P * W > MOST * 4) throw new Error(`${(P * W).toLocaleString('en')} rays is more than this can hold`)

  const at = new Float32Array(P * 3), across = new Int32Array(P * W).fill(-1), opposite = new Int32Array(P * W)
  for (let n = 0; n < P; n++) {
    const p = where(order[n]); at.set(p.map(c => c / fine), n * 3)
    for (let d = 0; d < W; d++) {
      opposite[n * W + d] = n * W + back[d]
      const [to, along] = go(p[0], p[1], p[2], d); if (to >= 0 && id[to] >= 0) across[n * W + d] = id[to] * W + back[along]
    }
  }
  // Rounding and wrapping can bring two ways onto one: an edge is only one where both ends say so.
  for (let r = 0; r < across.length; r++) if (across[r] >= 0 && (across[across[r]] !== r || across[r] === r)) across[r] = -1
  const length = Math.hypot(...exact[0]), keys = (n: number) => { const [x, y, z] = where(order[n]); return `${x},${y},${z}` }
  const out: Space = {
    setup, D, P, W, WAYS: W, at, drawn: at, across, opposite, extra: false, spread: 1, step: length / fine, fine, key: keys,
    unit: Int32Array.from(exact.flatMap(v => { const l = Math.hypot(...v); return v.map(c => Math.round(c / l * 256)) })), offset: Int32Array.from(ways.flat()),
    index: key => { const [x, y, z] = key.split(',').map(Number); if (![x, y, z].every((c, i) => Number.isInteger(c) && c >= low[i] && c < low[i] + size[i])) return -1; return id[cell(x, y, z)] },
  }
  out.drawn = drawn(out)
  // The shell: the outer `reach` points (as deep as a step reaches) are the empty vacuum's outright; the 3 · reach inside them
  // are drawn toward it, more the further out, so what leaves the box goes on out instead of being sent back off a wall.
  if (setup.ends.some((e, i) => e === 'vacuum' && i < D)) {
    const reach = Math.max(1, ...ways.flat().map(Math.abs)) + (fine > 1 ? 1 : 0), deep = 4 * reach; out.calm = new Float32Array(P)
    for (let n = 0; n < P; n++) { const p = where(order[n]); for (let i = 0; i < D; i++) if (setup.ends[i] === 'vacuum') { const d = Math.min(p[i] - low[i], low[i] + size[i] - 1 - p[i]); if (d < deep) out.calm[n] = Math.max(out.calm[n], d < reach ? 1 : ((deep - d) / (deep - reach + 1)) ** 2) } }
  }
  // (A ray on a fine 'ways' space steps to the place nearest its way's end, `across`; the field steps there too, as the rays do -
  // spreading the step over the places around that end (`between`) made the field's rays go where no ray goes.)
  return out
}
/** A step that ends between places ends at each of those around it, by how near they are. */
function between(s: Space, exact: Vector[], size: Vector, low: number[], setup: SpaceSetup, find: (x: number, y: number, z: number) => number) {
  const { D, P, W } = s, T = 2 ** D, back = opposites(exact); if (P * W * T > MOST * 16) return
  const tap = new Int32Array(P * W * T).fill(-1), weight = new Float32Array(W * T), fine = Math.max(1, Math.round(setup.fine ?? 1))
  for (let d = 0; d < W; d++) for (let k = 0; k < T; k++) {
    const base = exact[d].map(Math.floor), corner = [0, 1, 2].map(i => k >> i & 1)
    weight[d * T + k] = [0, 1, 2].slice(0, D).reduce((a, i) => a * (corner[i] ? exact[d][i] - base[i] : 1 - exact[d][i] + base[i]), 1)
    for (let n = 0; n < P; n++) {
      const to = [0, 1, 2].map(i => Math.round(s.at[n * 3 + i] * fine) + (i < D ? base[i] + corner[i] : 0)); let out = false
      for (let i = 0; i < D; i++) if (to[i] < low[i] || to[i] >= low[i] + size[i]) { if (setup.ends[i] !== 'closed' && setup.ends[i] !== 'vacuum') out = true; else to[i] = ((to[i] - low[i]) % size[i] + size[i]) % size[i] + low[i] }
      const m = out ? -1 : find(to[0], to[1], to[2]); if (m >= 0) tap[(n * W + d) * T + k] = m * W + back[d]
    }
  }
  s.spread = T; s.tap = tap; s.weight = weight
}
function drawn(s: Space): Float32Array {
  if (!s.setup.drawn?.some(x => x.trim())) return s.at
  const [fx, fy, fz] = s.setup.drawn.map((x, i): Formula => formula(x.trim() || 'xyz'[i], undefined, 0)), out = new Float32Array(s.P * 3)
  for (let n = 0; n < s.P; n++) { const p = place(s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2], s.D < 3, 0, n); out[n * 3] = fx.of(...p); out[n * 3 + 1] = fy.of(...p); out[n * 3 + 2] = fz.of(...p) }
  return out.map(v => Number.isFinite(v) ? v : 0)
}

/** Points and edges written out: `a b, b c`. Laid out by letting neighbours pull and everything else push. */
function graph(setup: SpaceSetup): Space {
  const names: string[] = [], known = new Map<string, number>(), edges: [number, number][] = []
  const point = (x: string) => { let n = known.get(x); if (n === undefined) { known.set(x, n = names.length); names.push(x) } return n }
  for (const part of (setup.graph ?? '').split(/[,;\n]/)) { const chain = part.trim().split(/\s*(?:->|—|-|\s)\s*/).filter(Boolean); if (chain.length === 1) point(chain[0]); for (let i = 1; i < chain.length; i++) if (chain[i] !== chain[i - 1]) edges.push([point(chain[i - 1]), point(chain[i])]) }
  const P = names.length; if (!P) throw new Error('A graph is written as edges: `a b, b c, c a`')
  if (P > 4000) throw new Error('A graph written out has at most 4000 points')
  const D = setup.dimension ?? 3, at = new Float32Array(P * 3), start = headings(3, Math.max(2, P * 2))
  for (let n = 0; n < P; n++) at.set(start[n].map((c, i) => i < D ? c * Math.cbrt(P) : 0), n * 3)
  const rounds = Math.min(300, Math.ceil(4e7 / (P * P)))
  for (let k = 0; k < rounds; k++) {
    const move = new Float32Array(P * 3), heat = 0.4 * (1 - k / rounds)
    for (let a = 0; a < P; a++) for (let b = a + 1; b < P; b++) { const d = [0, 1, 2].map(i => at[a * 3 + i] - at[b * 3 + i]), q = Math.max(0.01, d[0] ** 2 + d[1] ** 2 + d[2] ** 2); for (let i = 0; i < 3; i++) { move[a * 3 + i] += d[i] / q; move[b * 3 + i] -= d[i] / q } }
    for (const [a, b] of edges) { const d = [0, 1, 2].map(i => at[a * 3 + i] - at[b * 3 + i]), l = Math.hypot(...d); for (let i = 0; i < 3; i++) { move[a * 3 + i] -= d[i] * l; move[b * 3 + i] += d[i] * l } }
    for (let n = 0; n < P; n++) { const l = Math.hypot(move[n * 3], move[n * 3 + 1], move[n * 3 + 2]) || 1; for (let i = 0; i < D; i++) at[n * 3 + i] += move[n * 3 + i] / l * Math.min(l, heat) }
  }
  const degree = new Int32Array(P); for (const [a, b] of edges) { degree[a]++; degree[b]++ }
  const W = Math.max(2, ...degree); if (W > 256) throw new Error('A point has at most 256 ways')
  const s: Space = { setup, D, P, W, WAYS: 0, at, drawn: at, across: new Int32Array(P * W).fill(-1), opposite: new Int32Array(P * W), unit: new Int32Array(P * W * 3), offset: new Int32Array(P * W * 3), extra: true, spread: 1, step: 1, fine: 1, key: n => names[n], index: k => known.get(k) ?? -1 }
  const used = new Int32Array(P)
  for (const [a, b] of edges) { const r = a * W + used[a]++, o = b * W + used[b]++; s.across[r] = o; s.across[o] = r }
  straight(s); s.drawn = drawn(s); return s
}
/** Which way is straight behind which, where that isn't said: the one most opposite, pairs first. */
function straight(s: Space, from = 0) {
  const { P, W } = s
  for (let r = 0; r < P * W; r++) if (s.across[r] >= 0 && r % W >= from) {
    const n = Math.floor(r / W), m = Math.floor(s.across[r] / W), d = [0, 1, 2].map(i => s.at[m * 3 + i] - s.at[n * 3 + i]), l = Math.hypot(...d) || 1
    for (let i = 0; i < 3; i++) { s.unit[r * 3 + i] = Math.round(d[i] / l * 256); s.offset[r * 3 + i] = Math.round(d[i]) }
  }
  for (let n = 0; n < P; n++) {
    const free = new Set<number>(); for (let d = from; d < W; d++) { s.opposite[n * W + d] = n * W + d; if (s.across[n * W + d] >= 0) free.add(d) }
    const pairs: [number, number, number][] = []; for (const a of free) for (const b of free) if (a < b) pairs.push([[0, 1, 2].reduce((x, i) => x + s.unit[(n * W + a) * 3 + i] * s.unit[(n * W + b) * 3 + i], 0), a, b])
    for (const [, a, b] of pairs.sort((x, y) => x[0] - y[0])) if (free.has(a) && free.has(b)) { s.opposite[n * W + a] = n * W + b; s.opposite[n * W + b] = n * W + a; free.delete(a); free.delete(b) }
  }
}
/** Points joined and parted by hand: each join is a way of its own, beside the lattice's. */
function rejoin(s: Space, edits: Extract<Edit, { do: 'join' | 'part' }>[]): Space {
  const more = new Int32Array(s.P), joins: [number, number][] = [], out: Space = { ...s, across: s.across.slice() }, parted = new Set<number>()
  for (const e of edits) {
    const a = s.index(e.from), b = s.index(e.to); if (a < 0 || b < 0 || a === b) continue
    if (e.do === 'join') { more[a]++; more[b]++; joins.push([a, b]); continue }
    const i = joins.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a)); if (i >= 0) { joins.splice(i, 1); more[a]--; more[b]--; continue }
    for (let d = 0; d < s.W; d++) { const o = out.across[a * s.W + d]; if (o >= 0 && Math.floor(o / s.W) === b) { out.across[o] = -1; out.across[a * s.W + d] = -1; parted.add(a); parted.add(b) } }
  }
  // A parted link is gone on both sides (DEG is a count that changes): neither point keeps a way to nowhere. Its ways leave the
  // lines they were on, and the ways left at the point are paired anew as lines, the most opposite first; one left over is a line
  // alone. Kept as ways leading nowhere, they were open ends inside the world (2026-12-28: ~300 rays a tick lost inside a nucleus).
  if (parted.size) {
    out.opposite = s.opposite.slice()
    for (const n of parted) {
      const live = [...Array(s.W).keys()].filter(d => out.across[n * s.W + d] >= 0), u = (d: number) => (s.extra ? n * s.W + d : d) * 3
      for (let d = 0; d < s.W; d++) out.opposite[n * s.W + d] = n * s.W + d
      const pairs: [number, number, number][] = []; for (const x of live) for (const y of live) if (x < y) pairs.push([[0, 1, 2].reduce((m, i) => m + s.unit[u(x) + i] * s.unit[u(y) + i], 0), x, y])
      const free = new Set(live); for (const [, x, y] of pairs.sort((p, q) => p[0] - q[0])) if (free.has(x) && free.has(y)) { out.opposite[n * s.W + x] = n * s.W + y; out.opposite[n * s.W + y] = n * s.W + x; free.delete(x); free.delete(y) }
    }
  }
  if (!joins.length) return out
  const W = s.W + more.reduce((m, x) => Math.max(m, x), 0), wide = (r: number) => r < 0 ? -1 : Math.floor(r / s.W) * W + r % s.W
  if (W > 256 || s.P * W > MOST * 4) throw new Error('Too many ways are joined at one point')
  const next: Space = { ...out, W, extra: true, across: new Int32Array(s.P * W).fill(-1), opposite: Int32Array.from({ length: s.P * W }, (_, r) => r), unit: new Int32Array(s.P * W * 3), offset: new Int32Array(s.P * W * 3), spread: 1, tap: undefined, weight: undefined }
  for (let n = 0; n < s.P; n++) for (let d = 0; d < s.W; d++) {
    const r = n * s.W + d, w = n * W + d, from = (s.extra ? r : d) * 3
    next.across[w] = wide(out.across[r]); next.opposite[w] = wide(out.opposite[r]); for (let i = 0; i < 3; i++) { next.unit[w * 3 + i] = s.unit[from + i]; next.offset[w * 3 + i] = s.offset[from + i] }
  }
  const used = new Int32Array(s.P)
  for (const [a, b] of joins) { const r = a * W + s.W + used[a]++, o = b * W + s.W + used[b]++; next.across[r] = o; next.across[o] = r }
  straight(next, s.W); return next
}

/**
 * A place named that is no point of the space (a lattice whose ways skip it, as fcc's odd sites): the point nearest it, said
 * aloud, so that nothing put there is lost without a word. Past the edge of the box there is none, and that is said too.
 */
const told = new Set<string>()
export function nearest(s: Space, key: string): number {
  const at = s.index(key); if (at >= 0) return at
  const c = key.split(',').map(Number), say = (m: string) => { if (!told.has(m)) { told.add(m); console.warn(m) } }
  if (c.length !== 3 || !c.every(Number.isFinite)) { say(`No point is at ${key}: nothing is put there`); return -1 }
  let best = -1, far = Infinity, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
  for (let n = 0; n < s.P; n++) { const p = s.key(n).split(',').map(Number); if (p.length !== 3) continue; for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]) }; const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2; if (d < far) { far = d; best = n } }
  if (best < 0 || c.some((x, i) => x < lo[i] || x > hi[i])) { say(`${key} is past the edge of the space: nothing is put there`); return -1 }
  say(`No point is at ${key} (this space's ways do not reach it): put on ${s.key(best)}, the nearest there is`)
  return best
}
/** The points a selection means. */
export function selected(s: Space, sel: Selection | undefined, t = 0): Uint8Array {
  const out = new Uint8Array(s.P); if (!sel) return out
  for (const key of sel.at ?? []) { const n = nearest(s, key); if (n >= 0) out[n] = 1 }
  if (sel.where?.trim()) { const f = formula(sel.where, undefined, s.step / 2); for (let n = 0; n < s.P; n++) if (f.of(...place(s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2], s.D < 3, t, n))) out[n] = 1 }
  return out
}

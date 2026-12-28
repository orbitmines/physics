// The rules as a field: instead of rays that are there or not, how likely each is to be there. Its kernels are made from the
// tables of Reading.ts and from nothing else, so changing a rule changes the field with it. Bodies are bodies here too: the
// same sources, standing on the same points, moved by the same rule.
//
// Every place gathers what comes to it, so no two threads write to one number, and the card can run it as it runs the rest.
import { equation, kinds, tables, SUM, type Table } from './Reading.ts'
import { HOLD, MASS, HELD_MOST, PAIRED, landOf, program, type Kernel } from './Kernel.ts'
import { World, tradesOf, type Layout, type Setup } from './World.ts'
import { hold } from './Calm.ts'
import { read } from '../ray/Program.ts'
import { COUNTING } from '../languages/JavaScript.ts'
import { Fast, HELPERS, make, shared, sharedOf, threads } from './Threads.ts'
import { formula, place } from './Formula.ts'
import { selected, structural, space, type Edit } from './Space.ts'

/** Sweeps of a row's steering already made (Field, ON AN EDITED SPACE), by the row's way, direction, frame and candidates. */
const SWEPT = new Map<string, Set<number>>()
/** A unit of round-off of a 32-bit real (2^-24): the field keeps its numbers as these, on the processor and on the card. */
const UNIT = '0.000000059604645'
type FieldState = { tick: number, pass: number, state: Int32Array, reals?: Float32Array, twin?: FieldState }
/** The charges of + rays a link's two ends are told apart by (m, z, p for -1, 0, +1), and the nine ordered pairs of them. */
const C3 = ['m', 'z', 'p'], PAIRS = C3.flatMap(a => C3.map(b => a + b))

/**
 * THE WHOLE SUB-CYCLES OF A SPACE'S CLOSED WAYS. From a link's far end, straight on (`opposite`) is a closed way; its link's far
 * end, straight on again, is the next link of the sub-cycle: every other link round a great circle, back to where it began. A
 * sub-cycle is kept only if a ray turned back on any of its ways (behind, then one step straight on: opposite[across[opposite[w]]])
 * lands on one of its ways, so that all of it lit alike meets alike on every link, turns back whole and lands on itself.
 */
export function subCycles(across: ArrayLike<number>, opposite: ArrayLike<number>, W: number, WAYS: number): { links: [number, number][], ways: number[] }[] {
  const closed = (r: number) => r >= 0 && r % W >= WAYS && across[r] >= 0, out: { links: [number, number][], ways: number[] }[] = [], seen = new Set<number>()
  for (let r = 0; r < across.length; r++) {
    if (!closed(r) || across[r] < r || seen.has(r)) continue
    const links = [r]; let end = across[r], round = false
    for (let k = 0; k < across.length; k++) {
      const x = opposite[end]; if (!closed(x)) break
      const y = opposite[across[x]]; if (!closed(y)) break
      const L = Math.min(y, across[y]); if (L === r) { round = true; break }
      if (links.includes(L)) break
      links.push(L); end = across[y]
    }
    if (!round) continue
    const ways = links.flatMap(L => [L, across[L]]), on = new Set(ways)
    if (!ways.every(w => closed(opposite[w]) && on.has(opposite[across[opposite[w]]]))) continue
    links.forEach(L => seen.add(L)); out.push({ links: links.map((L): [number, number] => [L, across[L]]), ways })
  }
  return out
}

export class Field {
  readonly world: World
  readonly setup: Setup
  readonly tables: Table[]
  /** Names of the lists, one for each kind of ray: `f0`, `f1`, … */
  readonly species: { name: string, kind: Record<string, number> }[]
  readonly reals: Float32Array
  readonly layout: Layout = {}
  readonly of: Record<string, Float32Array> = {}
  readonly kernels: { kernel: Kernel, run: () => void, rule: number }[]
  readonly extra: Record<string, Int32Array | Float32Array | Float64Array> = {}
  tick = 0
  pass = 0
  private setTick: (t: number) => void

  /**
   * `world` gives the space and the bodies, and is not run itself. `sent`: bodies take in only what they are sent, without S
   * holding it - what the derivation measures Newton's G on (gravity.newton); held is what they feel (rotation.curve).
   */
  constructor(world: World, sent = false) {
    this.world = world; this.setup = world.setup
    const { theory, readings } = world.setup, s = world.space, { kinds: every, tables: ts } = tables(theory, readings), { P, W } = s, K = every.length
    if (readings.holds !== 'one') throw new Error('The field is read for ways that hold one ray')
    // The landing (Kernel.ts landOf): what a landing puts aside is placed on the dark ways of its point, as the rays' darkc does
    const LAND0 = landOf(theory), LAND = LAND0 === 'darkc' ? 'dark' : LAND0
    // Whole sub-cycles are read where alike rays meeting turn back (a meeting, and a move that sends turned-back rays behind) and
    // the rays carry a polarity; on a space with none, nothing below changes.
    const turnsBack = ts.some(t => t.does === 'meet') && ts.some(t => t.does === 'move' && t.back.some(Boolean)) && every.some(k => (k.polarity ?? 0) !== 0)
    this.subs = turnsBack && s.extra ? subCycles(world.of.across, world.of.opposite, s.W, s.WAYS) : []
    this.whole = new Float64Array(this.subs.length)
    // A charge is steered by the polarities of the rays beside it as they are, not by their mean: where the field steers (G^XOR+XOR)
    // it reads what the steering does over every way they can stand, each way on its own (the one closure) - `noisy`.
    const noisy = ts.some(t => t.does === 'move' && t.steered) && s.D === 3, XS = noisy && (!!s.extra || (() => { for (let r = 0; r < s.P * s.W; r++) if (s.across[r] < 0) return true; return false })())
    this.tables = ts; this.species = every.map((kind, i) => ({ name: `f${i}`, kind }))
    // WHAT A POINT THAT MAKES RAYS DOES TO ITS OWN RAYS (Reading.ts `handing`, read off the rule's words): each set it keeps, a ray in
    // it as often as its way is that and it is (or is not) lit; each set's count over the point, its distribution taken exactly over
    // the rays (Poisson-binomial); k of a set drawn, so each of its rays is drawn with chance E[min(k, count)] / E[count]. CM: the most
    // rays a set can hold at a point. Where no draw can take a ray anywhere the rule's draws do nothing here, and nothing is added.
    const H = (ts.find(t => t.does === 'around' && t.hand) as Extract<Table, { does: 'around' }> | undefined)?.hand
    const fixed = (set: { word: string, is: boolean }[], n: number, d: number) => set.every(l => l.word === 'joined' ? (d >= s.WAYS) === l.is : l.word === 'ahead' ? (s.across[n * s.W + d] >= 0) === l.is : true)
    const CM = H ? H.sets.map(set => { let m = 0; for (let n = 0; n < s.P; n++) { let c = 0; for (let d = 0; d < s.W; d++) if (fixed(set, n, d)) c++; m = Math.max(m, c) } return m }) : []
    const counted = (c: any, at: number[]): number => 'num' in c ? c.num : 'set' in c ? at[c.set] : c.op === 'min' ? Math.min(counted(c.a, at), counted(c.b, at)) : c.op === '+' ? counted(c.a, at) + counted(c.b, at) : c.op === '-' ? counted(c.a, at) - counted(c.b, at) : counted(c.a, at) * counted(c.b, at)
    const grid: number[][] = H ? CM.reduce((all: number[][], m) => all.flatMap(g => [...Array(m + 1).keys()].map(c => [...g, c])), [[]]) : []
    const HB = !!H && H.draws.some(dr => grid.some(at => Math.min(Math.max(0, counted(dr.k, at)), at[dr.set]) > 0))
    const kindOf = (fields: Record<string, number>) => { const i = every.findIndex(k => Object.keys({ ...k, ...fields }).every(f => (k[f] ?? 0) === (fields[f] ?? 0))); if (i < 0) throw new Error(`no kind of ray carries ${JSON.stringify(fields)}`); return i }
    // (Each angle's weight is taken against the nearest angle's, exp(-k^2 (sin^2 - its least) / 2): the same shares, and where the
    // noise is narrow beside |B| they do not all go to nought - which dropped the turn, and the ray went straight.)
    // THE STEERING OVER THE NOISE. B = Σ_e p_e u_e over the lit ways beside a ray (not its own), each way lit and signed on its own:
    // mean μ = Σ m_e u_e, spread σ² = Σ (o_e − m_e²)/3 a direction (m the mean polarity, o how likely lit). It turns with chance
    // min(1, |B|): over B ~ N(μ, σ²), E[min(1, |B|)] = ∫₀¹ P(|B| > t) dt (Maxwell's, off centre). Where to: c = q d̂ × B, and the
    // rule takes the way most along d̂ with c on its side; over the angle of B round d̂ (the projected normal) into STEER angles,
    // each angle's way written once for the lattice (steer_to). Both charges at once: towp, towm, and `stp`/`stm` their sums.
    let WT = 1, FROM = 1, TIE = 1, XW0 = -1
    // Gauss-Hermite nodes (probabilists', weights summing to 1), for the exact steering at a row of its own (exact(), below)
    const GH5 = [[0, 0.5333333333], [1.3556261800, 0.2220759220], [-1.3556261800, 0.2220759220], [2.8569700139, 0.0112574113], [-2.8569700139, 0.0112574113]], GH3 = [[0, 0.6666666667], [1.7320508076, 0.1666666667], [-1.7320508076, 0.1666666667]]
    const STEER = 36
    if (noisy && !XS) {
      const W3 = s.W, to = new Int32Array(W3 * STEER * 2), basis = new Float32Array(W3 * 6), cs = new Float32Array(STEER * 2), U = Array.from({ length: W3 }, (_, d) => [0, 1, 2].map(i => s.unit[d * 3 + i] / 256.0001)), u = (d: number) => U[d], tied: number[][] = Array.from({ length: W3 * STEER * 2 }, () => [])
      for (let k = 0; k < STEER; k++) { cs[k * 2] = Math.cos(2 * Math.PI * (k + .5) / STEER); cs[k * 2 + 1] = Math.sin(2 * Math.PI * (k + .5) / STEER) }
      for (let d = 0; d < W3; d++) {
        const v = u(d), a = Math.abs(v[0]) < .9 ? [1, 0, 0] : [0, 1, 0], cr = (x: number[], y: number[]) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]
        let e1 = cr(v, a); const l1 = Math.hypot(...e1); e1 = e1.map(x => x / l1); const e2 = cr(v, e1)
        for (let i = 0; i < 3; i++) { basis[d * 6 + i] = e1[i]; basis[d * 6 + 3 + i] = e2[i] }
        for (const [qi, q] of [[0, 1], [1, -1]]) for (let k = 0; k < STEER; k++) {
          // B at this angle round d̂; c = q d̂ × B; the rule's choice, as Kernel.ts `steered` makes it
          const B = [0, 1, 2].map(i => cs[k * 2] * e1[i] + cs[k * 2 + 1] * e2[i]), c = cr(v, B).map(x => q * x)
          let best = -9, side = 0, pick = d
          for (let e = 0; e < W3; e++) { const w = u(e), over = w[0] * c[0] + w[1] * c[1] + w[2] * c[2], along = w[0] * v[0] + w[1] * v[1] + w[2] * v[2]
            if (e !== d && over > 0.0001 && (along > best + 0.001 || (along > best - 0.001 && over > side + 0.0001))) { best = along; side = over; pick = e } }
          to[(d * 2 + qi) * STEER + k] = pick
          // the ways as good as it, along and round alike (on EVEN24 the two ways along each axis): the rule splits them evenly
          if (pick !== d) for (let e = 0; e < W3; e++) { const w = u(e), over = w[0] * c[0] + w[1] * c[1] + w[2] * c[2], along = w[0] * v[0] + w[1] * v[1] + w[2] * v[2]
            if (e !== d && Math.abs(along - best) < 0.001 && Math.abs(over - side) < 0.0001) tied[(d * 2 + qi) * STEER + k].push(e) }
        }
      }
      Object.assign(this.extra, { steer_to: to, steer_basis: basis, steer_cs: cs })
      // Each way is steered onto a few ways only, the same at every point: `steer_slot` numbers them for the way steered
      // from (one of WT, in the order of the way they go to, -1 where it stays), and `steer_from` lists, for each way steered
      // onto, the ways it comes from in their order with the slot it is in (FROM of them, -1 past the last). Every other
      // way's share is nought, so only these are kept (`tow`): WT of towp a ray, then WT of towm.
      // A node split between TIE ways keeps a slot for each (`steer_slot`, TIE a node, -1 past the last), each a 1/TIE share.
      TIE = Math.max(1, ...tied.map(x => x.length))
      const into: number[][] = [...Array(W3)].map(() => []), slot = new Int32Array(W3 * STEER * 2 * TIE).fill(-1)
      for (let d = 0; d < W3; d++) into[d] = [...new Set(tied.slice(d * 2 * STEER, (d * 2 + 2) * STEER).flat())].filter(e => e !== d).sort((a, b) => a - b)
      WT = Math.max(1, ...into.map(x => x.length))
      for (let d = 0; d < W3; d++) for (let k = 0; k < STEER * 2; k++) tied[d * 2 * STEER + k].forEach((e, j) => { slot[(d * 2 * STEER + k) * TIE + j] = into[d].indexOf(e) })
      const from: [number, number][][] = [...Array(W3)].map(() => [])
      for (let e = 0; e < W3; e++) into[e].forEach((d, j) => from[d].push([e, j]))
      FROM = Math.max(1, ...from.map(x => x.length)); const list = new Int32Array(W3 * FROM * 2).fill(-1)
      for (let d = 0; d < W3; d++) from[d].sort((a, b) => a[0] - b[0]).forEach(([e, j], k) => { list[(d * FROM + k) * 2] = e; list[(d * FROM + k) * 2 + 1] = j })
      const back = new Int32Array(W3 * W3).fill(-1); into.forEach((ds, e) => ds.forEach((d, j) => { back[e * W3 + d] = j }))
      Object.assign(this.extra, { steer_slot: slot, steer_from: list, steer_into: back })
    }
    if (XS) {
      // ON AN EDITED SPACE the ways of a point are not the lattice's everywhere: a point with joins, or with lattice ways parted,
      // has ways of its own - and so has a point with a way that leads nowhere, on any space (at the box's faces the lattice's rows
      // would steer onto a way that is not there, where the rule takes only the ways that lead somewhere). Its rays get rows of their own (`steer_of`, a ray's row), made the same way from its own ways and
      // only those that still lead somewhere, as Kernel.ts `steered` takes them; every other point keeps the lattice's rows.
      const plain = space(world.setup.space, []), W0 = plain.W, W = s.W, same = plain.P === s.P && !plain.extra
      // Points whose ways are alike - which lead somewhere, and which way each points - share their rows (a box's faces: a few
      // dozen kinds of point, not one row set each): `own` holds one point of each kind, `at` every such point's rows.
      const own: number[] = [], kinds = new Map<string, number>(), at = new Map<number, number>()
      for (let n = 0; n < s.P; n++) { let o = !same
        for (let d = 0; d < W && !o; d++) { const live = s.across[n * W + d] >= 0; if (d >= W0 ? live : !live || live !== (plain.across[n * W0 + d] >= 0)) o = true }
        if (!o) continue
        let key = ''; for (let d = 0; d < W; d++) { key += s.across[n * W + d] >= 0 ? '1' : '0'; if (s.extra) { const u = (n * W + d) * 3; key += `${s.unit[u]},${s.unit[u + 1]},${s.unit[u + 2]};` } }
        let k = kinds.get(key); if (k === undefined) { k = own.length; kinds.set(key, k); own.push(n) }
        at.set(n, W0 + 1 + k * W) }
      XW0 = W0
      const base = W0 + 1, R = base + own.length * W, rowOf = new Int32Array(s.P * W).fill(W0)
      for (let n = 0; n < s.P; n++) { const b = at.get(n); for (let d = 0; d < W; d++) rowOf[n * W + d] = b !== undefined ? b + d : d < W0 ? d : W0 }
      // a row: the way's direction - also where the way leads nowhere, as the rule steers a ray by its own way's direction - and
      // the ways it may turn onto (index at its point, direction): only those that lead somewhere (Kernel.ts `steered`)
      const dir = (row: number): number[] | undefined => { if (row < W0) return [0, 1, 2].map(i => plain.unit[row * 3 + i] / 256.0001); if (row === W0) return undefined
        const k = row - base, n = own[Math.floor(k / W)], d = k % W, v = [0, 1, 2].map(i => s.unit[(s.extra ? n * W + d : d) * 3 + i] / 256.0001); return Math.hypot(...v) > 1e-6 ? v : undefined }
      const cands = (row: number): [number, number[]][] => { if (row < W0) return [...Array(W0).keys()].map(e => [e, dir(e)!]); if (row === W0) return []
        const k = row - base, n = own[Math.floor(k / W)], b = base + Math.floor(k / W) * W, out: [number, number[]][] = []; for (let e = 0; e < W; e++) { const v = dir(b + e); if (v && s.across[n * W + e] >= 0) out.push([e, v]) } return out }
      const to = new Int32Array(R * STEER * 2), basis = new Float32Array(R * 6), cs = new Float32Array(STEER * 2), tied: number[][] = Array.from({ length: R * STEER * 2 }, () => [])
      for (let k = 0; k < STEER; k++) { cs[k * 2] = Math.cos(2 * Math.PI * (k + .5) / STEER); cs[k * 2 + 1] = Math.sin(2 * Math.PI * (k + .5) / STEER) }
      const cr = (x: number[], y: number[]) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]
      for (let row = 0; row < R; row++) {
        const v = dir(row), d = row < W0 ? row : row === W0 ? -1 : (row - base) % W
        if (!v || Math.hypot(...v) < 1e-6) { for (let k = 0; k < STEER * 2; k++) to[row * STEER * 2 + k] = d; continue }
        const a = Math.abs(v[0]) < .9 ? [1, 0, 0] : [0, 1, 0]
        let e1 = cr(v, a); const l1 = Math.hypot(...e1); e1 = e1.map(x => x / l1); const e2 = cr(v, e1)
        for (let i = 0; i < 3; i++) { basis[row * 6 + i] = e1[i]; basis[row * 6 + 3 + i] = e2[i] }
        const cand = cands(row)
        for (const [qi, q] of [[0, 1], [1, -1]]) for (let k = 0; k < STEER; k++) {
          const B = [0, 1, 2].map(i => cs[k * 2] * e1[i] + cs[k * 2 + 1] * e2[i]), c = cr(v, B).map(x => q * x)
          let best = -9, side = 0, pick = d
          for (const [e, w] of cand) { const over = w[0] * c[0] + w[1] * c[1] + w[2] * c[2], along = w[0] * v[0] + w[1] * v[1] + w[2] * v[2]
            if (e !== d && over > 0.0001 && (along > best + 0.001 || (along > best - 0.001 && over > side + 0.0001))) { best = along; side = over; pick = e } }
          to[(row * 2 + qi) * STEER + k] = pick
          if (pick !== d) for (const [e, w] of cand) { const over = w[0] * c[0] + w[1] * c[1] + w[2] * c[2], along = w[0] * v[0] + w[1] * v[1] + w[2] * v[2]
            if (e !== d && Math.abs(along - best) < 0.001 && Math.abs(over - side) < 0.0001) tied[(row * 2 + qi) * STEER + k].push(e) }
        }
      }
      TIE = tied.reduce((a, x) => Math.max(a, x.length), 1)
      const into: number[][] = [...Array(R)].map(() => []), slot = new Int32Array(R * STEER * 2 * TIE).fill(-1)
      for (let row = 0; row < R; row++) { const d = row < W0 ? row : (row - base) % W; into[row] = [...new Set(tied.slice(row * 2 * STEER, (row * 2 + 2) * STEER).flat())].filter(e => e !== d).sort((a, b) => a - b) }
      // an own row is steered over the noise exactly (noise(), below): every way its choice can reach, from a fine sweep of B round it
      const swept = new Map<string, Set<number>>()
      for (let row = base; row < R; row++) { const v = dir(row), d = (row - base) % W; if (!v || Math.hypot(...v) < 1e-6) continue
        const e1 = [0, 1, 2].map(i => basis[row * 6 + i]), e2 = [0, 1, 2].map(i => basis[row * 6 + 3 + i]), cand = cands(row), got = new Set(into[row])
        // points alike in shape sweep alike: the sweep is kept by the row's direction, its frame and its candidates
        const key = [v, e1, e2, ...cand.map(([e, w]) => [e, ...w])].flat().map(x => x.toFixed(4)).join(','), was = swept.get(key)
        if (was) { for (const e of was) got.add(e); into[row] = [...got].sort((a, b) => a - b); continue }
        // (the same sweep, quicker: what each candidate is along the ray is the same at every angle, and a candidate not near the
        // best along cannot be picked or tie, so how far it is over is only worked out for those that are; alike rows on any field
        // built in this process sweep once - SWEPT)
        const once = `${d}|${key}`, kept = SWEPT.get(once), fresh = kept ?? new Set<number>()
        if (!kept) { const ce = cand.map(([e]) => e), cw = cand.map(([, w]) => w), cal = cw.map(w => w[0] * v[0] + w[1] * v[1] + w[2] * v[2]), N = cand.length
          for (const q of [1, -1]) for (let k = 0; k < 2880; k++) { const a = 2 * Math.PI * k / 2880, ca = Math.cos(a), sa = Math.sin(a)
            const B0 = ca * e1[0] + sa * e2[0], B1 = ca * e1[1] + sa * e2[1], B2 = ca * e1[2] + sa * e2[2]
            const c0 = q * (v[1] * B2 - v[2] * B1), c1 = q * (v[2] * B0 - v[0] * B2), c2 = q * (v[0] * B1 - v[1] * B0)
            let best = -9, side = 0, pick = d
            for (let i = 0; i < N; i++) { const e = ce[i], along = cal[i]; if (e === d || !(along > best - 0.001)) continue
              const w = cw[i], over = w[0] * c0 + w[1] * c1 + w[2] * c2
              if (over > 0.0001 && (along > best + 0.001 || (along > best - 0.001 && over > side + 0.0001))) { best = along; side = over; pick = e } }
            if (pick !== d) for (let i = 0; i < N; i++) { const e = ce[i], along = cal[i]; if (e === d || !(Math.abs(along - best) < 0.001)) continue
              const w = cw[i], over = w[0] * c0 + w[1] * c1 + w[2] * c2
              if (Math.abs(over - side) < 0.0001) fresh.add(e) } }
          SWEPT.set(once, fresh) }
        swept.set(key, fresh); for (const e of fresh) got.add(e)
        into[row] = [...got].sort((a, b) => a - b) }
      WT = into.reduce((a, x) => Math.max(a, x.length), 1)
      for (let row = 0; row < R; row++) for (let k = 0; k < STEER * 2; k++) tied[row * 2 * STEER + k].forEach((e, j) => { slot[(row * 2 * STEER + k) * TIE + j] = into[row].indexOf(e) })
      // the row a way at the same point has: the lattice's way itself, or the point's own
      const sib = (row: number, e: number) => row < W0 ? e : row === W0 ? W0 : base + Math.floor((row - base) / W) * W + e
      const from: [number, number][][] = [...Array(R)].map(() => [])
      for (let row = 0; row < R; row++) { const e = row < W0 ? row : row === W0 ? -1 : (row - base) % W; if (e < 0) continue; into[row].forEach((d, j) => from[sib(row, d)].push([e, j])) }
      FROM = from.reduce((a, x) => Math.max(a, x.length), 1); const list = new Int32Array(R * FROM * 2).fill(-1)
      for (let row = 0; row < R; row++) from[row].sort((a, b) => a[0] - b[0]).forEach(([e, j], k) => { list[(row * FROM + k) * 2] = e; list[(row * FROM + k) * 2 + 1] = j })
      const back = new Int32Array(R * W).fill(-1); into.forEach((ds, row) => ds.forEach((d, j) => { back[row * W + d] = j }))
      // what each way of an own row is along the row's way, and its direction, as the steering over the noise reads them at every node
      // (worked out here once, in the same steps the kernel took: the same numbers)
      const al = new Float64Array(R * W), uw = new Float64Array(R * W * 3)
      for (let row = base; row < R; row++) { const n = own[Math.floor((row - base) / W)], d = (row - base) % W, iv = (s.extra ? n * W + d : d) * 3, vx = s.unit[iv] / 256.0001, vy = s.unit[iv + 1] / 256.0001, vz = s.unit[iv + 2] / 256.0001
        for (let e = 0; e < W; e++) { const iu = (s.extra ? n * W + e : e) * 3, ux = s.unit[iu] / 256.0001, uy = s.unit[iu + 1] / 256.0001, uz = s.unit[iu + 2] / 256.0001
          al[row * W + e] = ux * vx + uy * vy + uz * vz; uw[(row * W + e) * 3] = ux; uw[(row * W + e) * 3 + 1] = uy; uw[(row * W + e) * 3 + 2] = uz } }
      // and its ways in rings by how far along they are, the furthest first: a ring holds the ways each within 0.0012 of the next,
      // so that rings are more than 0.0012 apart. A way of a ring further along than the best is always taken over it, and one of a
      // ring less far never: the rule's choice is made in the first ring with a way on c's side, going through that ring's ways in
      // their order, as going through all of them finds it; and a tie (within 0.001) is only within that ring
      const le = new Int32Array(R * W).fill(-1), lb = new Int32Array(R * W)
      for (let row = base; row < R; row++) { const n = own[Math.floor((row - base) / W)], d = (row - base) % W
        const es = [...Array(W).keys()].filter(e => e !== d && s.across[n * W + e] >= 0).sort((a, b) => al[row * W + b] - al[row * W + a] || a - b)
        const rings: number[][] = []; for (const e of es) { const last = rings[rings.length - 1]; if (last && !(al[row * W + last[last.length - 1]] - al[row * W + e] > 0.0012)) last.push(e); else rings.push([e]) }
        let k = 0; for (const ring of rings) { ring.sort((a, b) => a - b).forEach((e, j) => { le[row * W + k] = e; lb[row * W + k] = j === 0 ? 1 : 0; k++ }) } }
      Object.assign(this.extra, { steer_to: to, steer_basis: basis, steer_cs: cs, steer_slot: slot, steer_from: list, steer_into: back, steer_of: rowOf, steer_gh: new Float32Array([...GH5, ...GH3].flat()), steer_al: al, steer_u: uw, steer_le: le, steer_lb: lb })
    }
    // What a ray steps over is read off each ray beside in one piece, so the card fetches it at once: `pack` is a copy of a ray's
    // kinds (the charged first), then stp and stm, written just before it is read in the same pass.
    const slotOf = [...every.keys()].sort((a, b) => +!(every[a].charge ?? 0) - +!(every[b].charge ?? 0)), PK = Math.ceil((K + 2) / 8) * 8, TW = 2 * WT
    const pk = (r: string, i: number | 'p' | 'm') => `pack[${r} * ${PK} + ${i === 'p' ? K : i === 'm' ? K + 1 : slotOf.indexOf(i)}]`
    const lists: [string, number][] = [...every.flatMap((_, i): [string, number][] => [[`f${i}`, P * W], [`g${i}`, P * W]]), ['held', P * W], ...(LAND !== 'merge' ? every.map((_, i): [string, number] => [`ls${i}`, P * W]) : []), ...(this.subs.length ? PAIRS.map((k): [string, number] => [`pair_${k}`, P * W]) : []), ['grew', P * W], ['aim', P * W], ['much', P * W], ['full', P], ['space', P], ['lost', P], ['dark', P], ['turn', P], ['wdark', P], ['bx', P], ['by', P], ['bz', P], ['tap_weight', s.weight?.length ?? 1], ['push', 3 * Math.max(1, world.S)], ['store', 3 * Math.max(1, world.S)], ['fresh', P], ['pushp', 3 * P], ['pushg', P], ['win', P], ['away', P], ['face', P * W], ['taken', P * W], ['pc', P * 8], ['pr', P * 8], ['gain', P * W], ['fd', P * 4], ...(HB ? H!.draws.flatMap((_, j): [string, number][] => [[`hg${j}`, P * W], [`hs${j}`, P]]) : []), ...(ts.some(t => t.does === 'around') ? [['lsum', P * W]] as [string, number][] : []), ...(noisy || s.spread > 1 || ts.some(t => t.does === 'trade') ? [['pack', P * W * PK]] as [string, number][] : []), ...(noisy ? [['tow', P * W * 2 * WT], ['stp', P * W], ['stm', P * W]] as [string, number][] : [])]
    // Each list starts where a binding of the card may (256 bytes), so a card can hold them in more than one (Device.ts).
    // `pushl` is what a body's push owes past what its 32-bit `push` holds (owe, below): the two are the push.
    lists.push(['pushl', 3 * Math.max(1, world.S)])
    let at = 0; for (const [n, length] of lists) { at = Math.ceil(at / 64) * 64; this.layout[n] = { at, length }; at += length }
    // on every thread where the world is (Threads.ts)
    const many = typeof SharedArrayBuffer !== "undefined" && world.state.buffer instanceof SharedArrayBuffer ? threads() : 1
    this.reals = many > 1 ? sharedOf(Float32Array, Math.ceil(at / 64) * 64) : new Float32Array(Math.ceil(at / 64) * 64); for (const [n, l] of Object.entries(this.layout)) this.of[n] = this.reals.subarray(l.at, l.at + l.length)
    if (s.weight) this.of.tap_weight.set(s.weight)

    const kernels: { name: string, over: Kernel['over'], text: string, rule: number }[] = [], K1 = [...every.keys()], T = s.spread, flat = s.D < 3
    // What a body b sends on a way (Kernel.ts `spare`): what it stands of its step, alike on every way.
    const spares = theory.rules.some(r => JSON.stringify(r).includes('"spare"'))
    const spareOf = (b: string) => spares ? `\nsp := real(stand[${b}]) / 1024` : '\nsp := real(1)'
    const unit = (r: string, d: string, i: number) => `real(unit[${s.extra ? r : `(${d})`} * 3 + ${i}]) / 256.0001`
    /**
     * Adds `by` to a body's push `push[j]` and keeps what the sum rounds off in `pushl[j]`, handed on with the next one (an
     * error-free sum: t + e = a + y exactly, on 32-bit reals as on the processor's wider ones). A 32-bit push near a whole step
     * holds no less than 6e-8, so a far body's pull of 1e-8 a tick added to it alone would round to nothing, or to a whole unit.
     */
    const owe = (j: string, by: string, c: string) => `a${c}_ := push[${j}]\ny${c}_ := ${by} + pushl[${j}]\npush[${j}] = a${c}_ + y${c}_\nt${c}_ := push[${j}]\nv${c}_ := t${c}_ - a${c}_\npushl[${j}] = (a${c}_ - (t${c}_ - v${c}_)) + (y${c}_ - v${c}_)`
    /** What faces ray r over its edge, of each kind, as `b0`, `b1`, …: spread over a few places where a step ends between them. */
    const facing = (names: string[], at = (i: number) => `${names[i]}[max(o, 0)]`) => T === 1 ? `o := across[r]\n${names.map((n, i) => `b${i} := o >= 0 ? ${n}[max(o, 0)] : real(0)`).join('\n')}`
      : `${names.map((_, i) => `b${i} := real(0)`).join('\n')}\nArray.range(${T}).for(k => {\no := tap[r * ${T} + k]\nif o >= 0 {\n${names.map((_, i) => `b${i} = b${i} + tap_weight[(r - quotient(r, W) * W) * ${T} + k] * ${at(i)}`).join('\n')}\n}\n})`
    // WHAT A RAY KEEPS OF ITS HEADING THROUGH THE TRADES. A trade keeps the sum of the two headings, and what a ray carries goes
    // with it: so a point's mix is not spread evenly over its ways in a pass. One point alone, N of its ways lit, one pass of the
    // trades as Kernel.ts makes them (a start, a stride prime to their number, a direction, a coin each): λ_N is the heading a ray
    // keeps, Σ o_after·o_before / Σ o_before²; and of what it does not keep, 1/N is its own share of the point's heading, which no
    // trade takes from the point. keep_N = λ_N + (1 − λ_N)/N, written once for the lattice.
    // On a space with joins or parts (`extra`: a point's ways are its own) the lattice's own ways trade (World.ts tradesOf); a space
    // with no lattice ways at all trades nothing, so neither does the field.
    const trades = (!s.extra || s.WAYS > 0) && ts.some(t => t.does === 'trade'), mixes = trades && K1.length > 1
    if (mixes) this.extra.trade_keep = keeps(s)
    // Φ and φ, as a kernel counts them (Zelen and Severo, to 1e-7): written into a variable, `out`
    const pdf = (z: string) => `(0.3989422804 * exp(0 - (${z}) * (${z}) / 2))`
    const phi = (out: string, z: string) => `zz_ = ${z}\nza_ = max(zz_, 0 - zz_)\ntt_ = 1 / (1 + 0.2316419 * za_)\npp_ = ${pdf('za_')} * tt_ * (0.319381530 + tt_ * (0 - 0.356563782 + tt_ * (1.781477937 + tt_ * (0 - 1.821255978 + tt_ * 1.330274429))))\n${out} = zz_ >= 0 ? 1 - pp_ : pp_`
    // ON A POINT WITH WAYS OF ITS OWN the steering over the noise is taken exactly where the noise is nought: B over its mean and
    // spread (along the ray, and across it) at Gauss-Hermite nodes, 3 along and 5 by 5 across, and at each node the rule's own
    // choice (Kernel.ts \`steered\`: the way most along the ray with c = q d x B on its side, ties split evenly) and its chance to
    // turn, min(1, |B|). Where the polarities beside are sharp, every node is the mean: the rule itself.
    const exact = () => {
      // the nodes as loops over a table (`steer_gh`: 5 across, then 3 along), not written out: a kernel is read up to 100,000 characters
      const at = (k: string, s_: string) => `(${s_} > 0.000001 ? steer_gh[${k} * 2 + 1] : (${k} == 0 ? real(1) : real(0)))`
      const dot = (x: string) => x === 'v' ? 'steer_al[dr * W + e]' : `steer_u[(dr * W + e) * 3] * ${x}x + steer_u[(dr * W + e) * 3 + 1] * ${x}y + steer_u[(dr * W + e) * 3 + 2] * ${x}z`
      const tie = `e != d & over > 0.0001 & across[w] >= 0 & max(along - best, best - along) < 0.001 & max(over - side, side - over) < 0.0001`
      return `sgp := sqrt(max(real(0), spread - px))\nsgq := sqrt(max(real(0), px / 2))\ne1x := steer_basis[dr * 6]\ne1y := steer_basis[dr * 6 + 1]\ne1z := steer_basis[dr * 6 + 2]\ne2x := steer_basis[dr * 6 + 3]\ne2y := steer_basis[dr * 6 + 4]\ne2z := steer_basis[dr * 6 + 5]
Array.range(${2 * WT}).for(j => {\ntow[r * ${TW} + j] = real(0)\n})\nsp_ = real(0)\nsm_ = real(0)\nbx_ := real(0)\nby_ := real(0)\nbz_ := real(0)\ntt := real(0)\nwab := real(0)\nnrm := real(0)\ncx := real(0)\ncy := real(0)\ncz := real(0)\nbest := real(0)\nside := real(0)\nnt := 0\nlx := real(0)\nly := real(0)\nlz := real(0)\nqs := real(0)\nk0 := -1\nk1 := -1\nk2 := -1\nk3 := -1\npk_ := 0\ndn_ := 0\ncur_ := 0\nbl_ := 0
Array.range(5).for(ia => {\nArray.range(5).for(ib => {\nwab = ${at('ia', 'sgq')} * ${at('ib', 'sgq')}\nif wab > 0 {
bx_ = mx + sgq * (steer_gh[ia * 2] * e1x + steer_gh[ib * 2] * e2x)\nby_ = my + sgq * (steer_gh[ia * 2] * e1y + steer_gh[ib * 2] * e2y)\nbz_ = mz + sgq * (steer_gh[ia * 2] * e1z + steer_gh[ib * 2] * e2z)\ntt = real(0)
Array.range(3).for(il => {\nlx = bx_ + sgp * steer_gh[10 + il * 2] * vx\nly = by_ + sgp * steer_gh[10 + il * 2] * vy\nlz = bz_ + sgp * steer_gh[10 + il * 2] * vz\ntt = tt + (sgp > 0.000001 ? steer_gh[10 + il * 2 + 1] : (il == 0 ? real(1) : real(0))) * min(real(1), sqrt(lx * lx + ly * ly + lz * lz))\n})
Array.range(2).for(iq => {\nqs = iq == 0 ? real(1) : real(-1)\ncx = qs * (vy * bz_ - vz * by_)\ncy = qs * (vz * bx_ - vx * bz_)\ncz = qs * (vx * by_ - vy * bx_)\nnrm = sqrt(cx * cx + cy * cy + cz * cz)\nif nrm > 0.000001 {\ncx = cx / nrm\ncy = cy / nrm\ncz = cz / nrm\nbest = real(-9)\nside = real(0)\nnt = 0
pk_ = 0\ndn_ = 0\ncur_ = 0\nbl_ = 0\nArray.range(W).for(k => {\nif dn_ == 0 {\ne := steer_le[dr * W + k]\nif e < 0 {\ndn_ = 1\n} else {\nif steer_lb[dr * W + k] == 1 {\nif pk_ == 1 {\ndn_ = 1\n} else {\ncur_ = k\n}\n}\nif dn_ == 0 {\nalong := ${dot('v')}\nif along > best - 0.001 {\nover := ${dot('c')}\nif over > 0.0001 & (along > best + 0.001 | (along > best - 0.001 & over > side + 0.0001)) {\nbest = along\nside = over\npk_ = 1\nbl_ = cur_\n}\n}\n}\n}\n}\n})
k0 = -1\nk1 = -1\nk2 = -1\nk3 = -1\ndn_ = pk_ == 1 ? 0 : 1\nArray.range(W).for(k => {\nif dn_ == 0 {\nj_ := bl_ + k\nif j_ >= W {\ndn_ = 1\n} else {\ne := steer_le[dr * W + j_]\nif e < 0 | (k > 0 & steer_lb[dr * W + j_] == 1) {\ndn_ = 1\n} else {\nw := n * W + e\nalong := ${dot('v')}\nover := ${dot('c')}\nif ${tie} {\nif nt == 0 {\nk0 = e\n}\nif nt == 1 {\nk1 = e\n}\nif nt == 2 {\nk2 = e\n}\nif nt == 3 {\nk3 = e\n}\nnt = nt + 1\n}\n}\n}\n}\n})
if nt > 0 & nt <= 4 {\nArray.range(4).for(kk => {\nke := kk == 0 ? k0 : (kk == 1 ? k1 : (kk == 2 ? k2 : k3))\nif ke >= 0 {\njs := steer_into[dr * W + ke]\nif js >= 0 {\ntow[r * ${TW} + iq * ${WT} + js] = tow[r * ${TW} + iq * ${WT} + js] + wab * tt / real(nt)\nif iq == 0 {\nsp_ = sp_ + wab * tt / real(nt)\n} else {\nsm_ = sm_ + wab * tt / real(nt)\n}\n}\n}\n})\n}\nif nt > 4 {\nArray.range(W).for(e => {\nw := n * W + e\nif e != d & across[w] >= 0 {\nalong := ${dot('v')}\nif max(along - best, best - along) < 0.001 {\nover := ${dot('c')}\nif ${tie} {\njs := steer_into[dr * W + e]\nif js >= 0 {\ntow[r * ${TW} + iq * ${WT} + js] = tow[r * ${TW} + iq * ${WT} + js] + wab * tt / real(nt)\nif iq == 0 {\nsp_ = sp_ + wab * tt / real(nt)\n} else {\nsm_ = sm_ + wab * tt / real(nt)\n}\n}\n}\n}\n}\n})\n}\n}\n})\n}\n})\n})\nstp[r] = sp_\nstm[r] = sm_`
    }
    const noise = (sign: (f: string, of: string) => string) => `n := quotient(r, W)\nd := r - n * W\ndr := ${XS ? 'steer_of[r]' : 'd'}
vx := ${unit('r', 'd', 0)}\nvy := ${unit('r', 'd', 1)}\nvz := ${unit('r', 'd', 2)}
mx := real(0)\nmy := real(0)\nmz := real(0)\nspread := real(0)\npx := real(0)
Array.range(W).for(e => {\nif e != d {\nw := n * W + e\nm := nm_[w]\no := no_[w]\nex := ${unit('w', 'e', 0)}\ney := ${unit('w', 'e', 1)}\nez := ${unit('w', 'e', 2)}
mx = mx + m * ex\nmy = my + m * ey\nmz = mz + m * ez\nvv := max(real(0), o - m * m)\nspread = spread + vv\nal := ex * vx + ey * vy + ez * vz\npx = px + vv * (1 - al * al)\n}\n})
${XS && XW0 >= 0 ? `sp_ := real(0)\nsm_ := real(0)\nif dr > ${XW0} {\n${exact()}\n} else {\n` : ''}sg := sqrt(max(real(0.000001), spread / 3))\nmu := sqrt(mx * mx + my * my + mz * mz)\na := mu / sg
turn := real(0)\nsx := real(0)\ncdf := real(0)\nzz_ := real(0)\nza_ := real(0)\ntt_ := real(0)\npp_ := real(0)\nza := real(0)\nzb := real(0)\nzc := real(0)\nzd := real(0)
sx = 1 / sg\n${phi('za', 'sx - a')}\n${phi('zb', '0 - sx - a')}\n${phi('zc', 'sx')}\ncdf = a > 0.0001 ? za - zb - (${pdf('sx - a')} - ${pdf('sx + a')}) / a : 2 * zc - 1 - 2 * sx * ${pdf('sx')}\nup_ := max(real(0), 1 - cdf)\namep_ := (0 - (mu)) / sg\nbmep_ := (1 - (mu)) / sg\n${phi('za', 'amep_')}\n${phi('zb', 'bmep_')}\nep_ := (mu) * (mu) * (zb - za) + 2 * (mu) * sg * (${pdf('amep_')} - ${pdf('bmep_')}) + sg * sg * ((zb - za) + amep_ * ${pdf('amep_')} - bmep_ * ${pdf('bmep_')})\namen_ := (0 - (0 - mu)) / sg\nbmen_ := (1 - (0 - mu)) / sg\n${phi('za', 'amen_')}\n${phi('zb', 'bmen_')}\nen_ := (0 - mu) * (0 - mu) * (zb - za) + 2 * (0 - mu) * sg * (${pdf('amen_')} - ${pdf('bmen_')}) + sg * sg * ((zb - za) + amen_ * ${pdf('amen_')} - bmen_ * ${pdf('bmen_')})\nuu_ := 1 / (2 * sg * sg)\nturn = (a > 0.0001 ? (ep_ - en_) / mu : 1.5957691216 * sg * (1 - (1 + uu_) * exp(0 - uu_))) + up_
pl := mx * vx + my * vy + mz * vz\nqx := mx - pl * vx\nqy := my - pl * vy\nqz := mz - pl * vz
b1 := qx * steer_basis[dr * 6] + qy * steer_basis[dr * 6 + 1] + qz * steer_basis[dr * 6 + 2]\nb2 := qx * steer_basis[dr * 6 + 3] + qy * steer_basis[dr * 6 + 4] + qz * steer_basis[dr * 6 + 5]
sp := sqrt(max(real(0.000001), px / 2))\nk2 := sqrt(b1 * b1 + b2 * b2) / sp\nc1 := k2 > 0.000001 ? b1 / (k2 * sp) : real(1)\nc2 := k2 > 0.000001 ? b2 / (k2 * sp) : real(0)
${[...Array(WT).keys()].map(j => `tp${j} := real(0)\ntm${j} := real(0)`).join('\n')}
sum := real(0)\nsmin := real(1)\nArray.range(${STEER}).for(k => {\nct := steer_cs[k * 2] * c1 + steer_cs[k * 2 + 1] * c2\nif ct > 0 {\nsmin = min(smin, max(real(0), 1 - ct * ct))\n}\n})\nArray.range(${STEER}).for(k => {\nct := steer_cs[k * 2] * c1 + steer_cs[k * 2 + 1] * c2\nst2 := max(real(0), 1 - ct * ct)\nkc := k2 * ct\n${phi('zd', 'kc')}
g := exp(0 - k2 * k2 * (1 - smin) / 2) + kc * 2.5066283 * zd * exp(0 - k2 * k2 * (st2 - smin) / 2)\nsum = sum + g
${TIE > 1 ? `np_ := real(0)\nnm_ := real(0)\nArray.range(${TIE}).for(j => {\nif steer_slot[((dr * 2) * ${STEER} + k) * ${TIE} + j] >= 0 {\nnp_ = np_ + 1\n}\nif steer_slot[((dr * 2 + 1) * ${STEER} + k) * ${TIE} + j] >= 0 {\nnm_ = nm_ + 1\n}\n})\n` : ''}Array.range(${TIE}).for(j => {\nep := steer_slot[((dr * 2) * ${STEER} + k) * ${TIE} + j]\nem := steer_slot[((dr * 2 + 1) * ${STEER} + k) * ${TIE} + j]\n${[...Array(WT).keys()].map(j => `if ep == ${j} {\ntp${j} = tp${j} + g${TIE > 1 ? ' / np_' : ''}\n}\nif em == ${j} {\ntm${j} = tm${j} + g${TIE > 1 ? ' / nm_' : ''}\n}`).join('\n')}\n})\n})
${XS && XW0 >= 0 ? 'sp_ = real(0)\nsm_ = real(0)' : 'sp_ := real(0)\nsm_ := real(0)'}\n${[...Array(WT).keys()].map(j => `tp${j} = sum > 0 ? turn * tp${j} / sum : real(0)\ntm${j} = sum > 0 ? turn * tm${j} / sum : real(0)\nsp_ = sp_ + tp${j}\nsm_ = sm_ + tm${j}\ntow[r * ${TW} + ${j}] = tp${j}\ntow[r * ${TW} + ${WT + j}] = tm${j}`).join('\n')}\nstp[r] = sp_\nstm[r] = sm_${XS && XW0 >= 0 ? '\n}' : ''}\n${K1.map(i => `${pk('r', i)} = f${i}[r]`).join('\n')}\n${pk('r', 'p')} = sp_\n${pk('r', 'm')} = sm_`
    const copy = (name: string, rule: number, more = '') => kernels.push({ name: `${name}_done`, over: 'rays', rule, text: K1.map(i => `f${i}[r] = min(real(1), max(real(0), g${i}[r]))`).join('\n') + more })
    const sum = (n: string) => K1.map(i => `${n}${i}[r]`).join(' + ')
    // The same outcomes for every chosen kind are said once: `terms` collects what is not nought.
    const terms = (xs: [number, string][]) => { const ys = xs.filter(([w]) => Math.abs(w) > 1e-9); return ys.length ? ys.map(([w, t]) => Math.abs(w - 1) < 1e-9 ? t : `${num(w)} * ${t}`).join(' + ') : 'real(0)' }

    for (const t of ts) {
      const name = `field${t.rule}`
      if (t.does === 'meet') {
        // WHICH MEETINGS FOLD (World.settle, Vertex.choice): a meeting offers a fold only where both points still stand, and the
        // offer is taken only where its coin is the highest of every offer on either point. Points are not independent here: a
        // point created last tick (G/2) stands and has every way lit, so it meets on many edges at once. Each point is read as
        // that mixture - created last tick (its share is what creation lit, `dark`), or the rest, whose lit ways and standing
        // make up the mean - and the contest is taken exactly over it: E[1/(1 + K)] = integral over [0, 1] of prod (1 - p + p x) dx,
        // eight Gauss points.
        const standing = readings.folds === 'standing points' && T === 1
        if (standing) {
          const lit = (r: string) => `(${K1.map(i => `f${i}[${r}]`).join(' + ')})`
          const rest = (r: string, c: string) => `max(real(0), min(real(1), (${lit(r)} - ${c}) / max(real(0.000001), 1 - ${c})))`
          const sig = (n: string) => `(source[${n}] >= 0 ? real(1) : 1 - away[${n}])`
          const sigR = (n: string, c: string) => `max(real(0), min(real(1), (${sig(n)} - ${c}) / max(real(0.000001), 1 - ${c})))`
          kernels.push({ name: `${name}_face`, over: 'rays', rule: t.rule, text: `o := across[r]\nface[r] = real(0)\nif o >= 0 {\nm := quotient(o, W)\ncm := dark[m]\nface[r] = cm + (1 - cm) * ${rest('o', 'cm')} * ${sigR('m', 'cm')}\n}` })
          const X = [0.1834346425, 0.5255324099, 0.7966664774, 0.9602898565].flatMap(t => [(1 - t) / 2, (1 + t) / 2]), Wg = [0.3626837834, 0.3137066459, 0.2223810345, 0.1012285363].flatMap(w => [w / 2, w / 2])
          // each point's product over all its ways at the eight Gauss points, as created (C) and as the rest (R); a ray divides its own
          // way out again (each factor 1 - p + p x is at least x, so never nought)
          kernels.push({ name: `${name}_prod`, over: 'points', rule: t.rule, text: `c := dark[n]\n${X.map((x, k) => `c${k} := real(1)\nr${k} := real(1)`).join('\n')}\nArray.range(W).for(e => {\nq := n * W + e\na := face[q]\nb := ${rest('q', 'c')} * face[q]\n${X.map((x, k) => `c${k} = c${k} * (1 - a + a * ${x})\nr${k} = r${k} * (1 - b + b * ${x})`).join('\n')}\n})\n${X.map((x, k) => `pc[n * 8 + ${k}] = c${k}\npr[n * 8 + ${k}] = r${k}`).join('\n')}` })
          kernels.push({ name: `${name}_take`, over: 'rays', rule: t.rule, text: `n := quotient(r, W)\no := across[r]\ntaken[r] = real(0)\nif o >= 0 {\nm := quotient(o, W)\ncn := dark[n]\ncm := dark[m]
an := face[r]\nbn := ${rest('r', 'cn')} * face[r]\nam := face[o]\nbm := ${rest('o', 'cm')} * face[o]
ln := ${rest('r', 'cn')} * ${sigR('n', 'cn')}\nlm := ${rest('o', 'cm')} * ${sigR('m', 'cm')}
s := real(0)
${X.map((x, k) => `nc := pc[n * 8 + ${k}] / (1 - an + an * ${x})\nnr := pr[n * 8 + ${k}] / (1 - bn + bn * ${x})\nmc := pc[m * 8 + ${k}] / (1 - am + am * ${x})\nmr := pr[m * 8 + ${k}] / (1 - bm + bm * ${x})\ns = s + ${Wg[k]} * (cn * cm * nc * mc + cn * (1 - cm) * lm * nc * mr + (1 - cn) * ln * cm * nr * mc + (1 - cn) * (1 - cm) * ln * lm * nr * mr)`.replace(/\b(nc|nr|mc|mr) :=/g, k ? '$1 =' : '$1 :=')).join('\n')}
taken[r] = s\n}` })
        }
        const X = ['da', ...K1.map(i => `a${i}`)], Y = ['db', ...K1.map(i => `b${i}`)]
        // THE JOINT OF A LINK OF A SUB-CYCLE. The table above takes an edge's two ends as independent. On a link of a sub-cycle
        // (subCycles) they are not: with the chance T that the sub-cycle is whole both ends hold its + rays, and otherwise both are
        // free. What that adds to the product is given as pair_ab[r], the covariance of a + of charge a on r's end with a + of
        // charge b on the far end (closure, below); + with + gains it, what a row or a column gains is taken from its dark, dark
        // with dark gets the rest back, and `lam` scales it back where a term would fall below nought.
        const sub = this.subs.length > 0, cls = (k: number) => C3[(every[k].charge ?? 0) + 1], pos = (k: number) => (every[k].polarity ?? 0) > 0
        const pairT = (x: string, i: number, y: string, j: number) => {
          if (!sub) return `${x} * ${y}`
          const pi = i > 0 && pos(K1[i - 1]), pj = j > 0 && pos(K1[j - 1])
          return pi && pj ? `${x} * ${y} * (1 + lam * kx_${cls(K1[i - 1])}${cls(K1[j - 1])})` : pi && j === 0 ? `${x} * (${y} - lam * R${cls(K1[i - 1])})`
            : i === 0 && pj ? `(${x} - lam * C${cls(K1[j - 1])}) * ${y}` : i === 0 && j === 0 ? `(${x} * ${y} + lam * (${C3.map(c => `A${c} * R${c}`).join(' + ')}))` : `${x} * ${y}` }
        const pairs = !sub ? '' : [
          ...C3.flatMap(c => [`A${c} := ${['real(0)', ...K1.filter(k => pos(k) && cls(k) === c).map(k => `a${k}`)].join(' + ')}`, `B${c} := ${['real(0)', ...K1.filter(k => pos(k) && cls(k) === c).map(k => `b${k}`)].join(' + ')}`]),
          ...C3.flatMap(a => C3.map(b => `kx_${a}${b} := A${a} * B${b} > real(0.000000001) ? pair_${a}${b}[r] / (A${a} * B${b}) : real(0)`)),
          ...C3.flatMap(c => [`R${c} := ${C3.map(d => `B${d} * kx_${c}${d}`).join(' + ')}`, `C${c} := ${C3.map(d => `A${d} * kx_${d}${c}`).join(' + ')}`]),
          'lam := real(1)',
          ...C3.flatMap(c => [`if R${c} > 0 & R${c} * lam > db {\nlam = db / R${c}\n}`, `if C${c} > 0 & C${c} * lam > da {\nlam = da / C${c}\n}`]),
          `ex := ${C3.map(c => `A${c} * R${c}`).join(' + ')}`, 'if ex < 0 & 0 - ex * lam > da * db {\nlam = da * db / (0 - ex)\n}', ''].join('\n')
        const table = (f: (x: number, y: number) => number) => terms(X.flatMap((x, i) => Y.map((y, j): [number, string] => [f(i, j), pairT(x, i, y, j)])))
        // Over a few places a step each, what faces a ray is read off each in one piece (`pack`), copied out just before.
        if (T > 1) kernels.push({ name: `${name}_pack`, over: 'rays', rule: t.rule, text: K1.map(i => `${pk('r', i)} = f${i}[r]`).join('\n') })
        kernels.push({ name, over: 'rays', rule: t.rule, text: `${K1.map(i => `a${i} := f${i}[r]`).join('\n')}\n${T > 1 ? facing(K1.map(i => `f${i}`), i => pk('max(o, 0)', i)) : facing(K1.map(i => `f${i}`))}
da := max(real(0), 1 - (${K1.map(i => `a${i}`).join(' + ')}))\ndb := max(real(0), 1 - (${K1.map(i => `b${i}`).join(' + ')}))
${pairs}${K1.map(i => `g${i}[r] = ${table((x, y) => t.after[x][y][i + 1])}`).join('\n')}
held[r] = held[r] + ${table((x, y) => t.fold[x][y])}
back := opposite[r]\nlit := ${K1.map(i => `f${i}[back]`).join(' + ')}
grew[r] = (${table((x, y) => t.behind[x][y][0])}) * max(real(0), 1 - lit) + (${table((x, y) => t.behind[x][y][1])}) * min(real(1), lit)
much[r] = ${table((x, y) => t.own[x][y])} + ${table((x, y) => t.beyond[y][x])}\naim[r] = 2 * (${table((x, y) => t.fold[x][y])})` })
        // Room made behind a point is made at the point there: it is gathered from the ways that lead to it.
        // A fold moves a point's space into the point that holds it, so space is not lost by folding (World: `density` of the holder);
        // only what meets is counted as lost.
        kernels.push({ name: `${name}_space`, over: 'points', rule: t.rule, text: `more := real(0)\ngone := real(0)\nArray.range(W).for(d => {\nr := n * W + d\nmore = more + much[r]\ngone = gone + aim[r] / 2\no := across[r]\nif o >= 0 {\nmore = more + grew[opposite[o]]\n}\n})\nspace[n] = space[n] + more\nfresh[n] = more\nlost[n] = lost[n] + gone` })
        if (readings.carried === 'is pushed') {
          // A body whose point is folded stays whole and is handed the way to where its point sank (Kernel.ts swallow, G/S.v
          // `sinks`). An edge from a body's point to a point not the body's folds at the rate the meeting table gives, and which
          // of the two holds the other is even: half of it is the body's point sinking along that way. The mean is kept as a real
          // number, and handed to the body's momentum a whole step at a time (one a tick at most, the rest waits), so what it is given is the mean.
          // Each point keeps its own share (`pushp`) and each body gathers its points' after, along its own list of them (`body_head`,
          // `body_next`, kept as the body steps): on the graphics card many points adding to one body at once lost some.
          kernels.push({ name: `${name}_sinks`, over: 'points', rule: t.rule, text: `px := real(0)\npy := real(0)\npz := real(0)\nga := real(0)\nif source[n] >= 0 {\nArray.range(W).for(d => {\nr := n * W + d\no := across[r]\nif o >= 0 {\nif source[quotient(o, W)] != source[n] {\nk := ${readings.folds === 'standing points' && T === 1 ? 'taken[r] / 2' : 'aim[r] / 4'}\nu := ${s.extra ? 'r' : 'd'}\npx = px + k * real(offset[u * 3])\npy = py + k * real(offset[u * 3 + 1])\npz = pz + k * real(offset[u * 3 + 2])\nga = ga + max(k, 0 - k) * real(max(offset[u * 3], 0 - offset[u * 3]) + max(offset[u * 3 + 1], 0 - offset[u * 3 + 1]) + max(offset[u * 3 + 2], 0 - offset[u * 3 + 2]))\n}\n}\n})\n}\npushp[n * 3] = px\npushp[n * 3 + 1] = py\npushp[n * 3 + 2] = pz\npushg[n] = ga` })
          // S holds what it meets (spec/answers.md 2026-12-23): each tick it keeps half of what it held and takes in the push it met,
          // so what it holds is twice the push it meets on the mean. Let go in pairs at the vacuum it meets, it is handed the part
          // past Newton on top: g = g_N (1/2 + sqrt(1/4 + a0 / g_N)), g_N the held mean over its mass, a0 what that vacuum would
          // make of itself (wdark, the share of creation it does not block itself) at its gross growth (fresh, room a point a tick)
          // a D-th of it for a length (a reading: room shared alike over the D lengths, a0.empty). Read at the points next to the body's own, off the body.
          // m is what the body sends a tick (`weighs`, fractional: g_N = h / m, gravity.newton), not a mass a picture gives by hand to slow
          // its steps (read so, a hand-mass body's hold multiplies the dark push's drag ~300×, b .001, mass 4000: -5.9e-2 against -2.0e-4 a tick);
          // a0 m / g is read no further than the rays' whole numbers go (HELD_MOST). The field's numbers are 32-bit reals: its rays' chances
          // carry a round-off of UNIT (2^-24) each, so the held mean is known to no better than UNIT of the folds' gross push on the body
          // (`pushg`, summed as `ma`) - a body at rest in an even vacuum holds that much (measured 1e-9 a tick, its opposite ways 3e-9
          // apart: it is in the field's chances themselves, which no summing takes away). The hold reads g past that bound only,
          // going to nothing smoothly there (no step), so what it hands on is ν(g − ε) h (g − ε)/g, ε = UNIT·ma.
          kernels.push({ name: `${name}_pushed`, over: 'sources', rule: t.rule, text: `k := body_head[s]\nmx := real(0)\nmy := real(0)\nmz := real(0)\nma := real(0)\nvac := real(0)\nseen := real(0)\nArray.range(body_size[s]).for(i => {\nif k >= 0 {\nmx = mx + pushp[k * 3]\nmy = my + pushp[k * 3 + 1]\nmz = mz + pushp[k * 3 + 2]\nma = ma + pushg[k]\nArray.range(W).for(d => {\no := across[k * W + d]\nif o >= 0 {\nq := quotient(o, W)\nif source[q] != s {\nvac = vac + wdark[q] * fresh[q] / ${s.D}\nseen = seen + 1\n}\n}\n})\nk = body_next[k]\n}\n})\nstore[s * 3] = store[s * 3] - store[s * 3] / ${HOLD} + mx\nstore[s * 3 + 1] = store[s * 3 + 1] - store[s * 3 + 1] / ${HOLD} + my\nstore[s * 3 + 2] = store[s * 3 + 2] - store[s * 3 + 2] / ${HOLD} + mz\nhx := store[s * 3] / ${HOLD}\nhy := store[s * 3 + 1] / ${HOLD}\nhz := store[s * 3 + 2] / ${HOLD}\ng := sqrt(hx * hx + hy * hy + hz * hz)\nge := max(real(0), g - ma * ${UNIT})\nm := real(weighs[s]) / ${MASS}\na0 := seen > 0 ? vac / seen : real(0)\nnu := ${sent || world.setup.readings?.keeps === 'nothing' ? 'real(0)' : `ge > 0 ? (sqrt(0.25 + min(real(${HELD_MOST / 4096}), a0 * m / ge)) - 0.5) * ge / g : real(0)`}\n${([['x', 0], ['y', 1], ['z', 2]] as const).map(([c, i]) => owe(`s * 3 + ${i}`, `m${c} + nu * h${c}`, c)).join('\n')}\nArray.range(3).for(i => {\nw := 0\nif push[s * 3 + i] >= 1 {\nw = 1\n}\nif push[s * 3 + i] <= -1 {\nw = -1\n}\nmomentum[s * 3 + i] = momentum[s * 3 + i] + w\npush[s * 3 + i] = push[s * 3 + i] - real(w)\n})` })
        }
        copy(name, t.rule)
        // a point taken in a fold is swallowed: one of the two, either alike
        if (standing) kernels.push({ name: `${name}_away`, over: 'points', rule: t.rule, text: `if source[n] < 0 {\nt := real(0)\nArray.range(W).for(d => {\nt = t + taken[n * W + d]\n})\naway[n] = min(real(1), away[n] + t / 2)\n}` })
      }
      if (t.does === 'make') {
        if (t.then) kernels.push({ name: `${name}_then`, over: 'points', rule: -1, text: `w := real(1)\nArray.range(W).for(d => {\nr := n * W + d\nw = w * max(real(0), 1 - (${sum('f')}))\n})\nwdark[n] = w` })
        kernels.push({ name, over: 'points', rule: t.rule, text: `dark := ${t.then ? '(' : ''}there[n] == 1 & ${t.sources ? '1 == 1' : 'source[n] < 0'} ? real(1) : real(0)${t.then ? ') * wdark[n]' : ''}\nArray.range(W).for(d => {\nr := n * W + d\ndark = dark * max(real(0), 1 - (${sum('f')}))\n})\ndark = dark < 0.000000001 ? real(0) : dark\ndark_[n] = dark\nspace[n] = space[n] + ${num(t.grows)} * dark`.replace('dark_[n]', '@dark[n]').replace(/\bdark\b/g, 'none').replace('@none', 'dark') })
        // A creation hands a point back (G/2 `unfold`): itself if it was folded, else the last it holds, if it holds one - a
        // standing point holding (1 - s)/s on the mean, at least one at 1 - e^-(1 - s)/s.
        if (readings.folds === 'standing points' && T === 1) kernels.push({ name: `${name}_back`, over: 'points', rule: t.rule, text: `if source[n] < 0 {\na := away[n]\nh := a / max(real(0.000001), 1 - a)\naway[n] = max(real(0), a - dark[n] * (a + (1 - a) * (1 - exp(0 - h))))\n}` })
        kernels.push({ name: `${name}_lit`, over: 'rays', rule: t.rule, text: `none := dark[quotient(r, W)]\n${K1.map(i => t.lit[i + 1] ? `f${i}[r] = f${i}[r] + ${num(t.lit[i + 1])} * none` : '').filter(Boolean).join('\n')}\nheld[r] = held[r] * (1 - none)` })
      }
      if (t.does === 'trade' && trades) {
        // each kind's count is handed back over the ways as the solve lit them (Σv, not N), so it is kept exactly though the solve is a
        // few steps short of N (round 6: /t lost 647 lit and 137 charge in 20 ticks where the rays lose none). env TRADEX=0: as before
        const TRADEX = ((globalThis as any).process?.env?.TRADEX ?? '1') !== '0'
        // The trades keep how many rays a point has (N) and where they head (P), and every one of them is tried each tick in an order
        // that is no one's: they shuffle a point's rays over every way of holding N rays one a way with heading P alike. A way then
        // holds a ray as many ways do with one there at all - ρ_d = 1 / (1 + e^(a + b·o_d)), a and b such that the ρ add up to N and
        // their headings to P (Newton's steps from the even spread). (The rays are counted alike on every kind.) What a ray carries goes
        // with it (Kernel.ts trade): a way keeps `keep` of its own mix, the rest is the point's (trade_keep, over a ray's point: N − 1
        // others lit as the ways are, at N/W each); what that moves of a kind's count is handed back over the ways as they are lit, so
        // every kind is kept exactly, as every trade keeps it.
        // On a space with joins a point trades among its lattice ways only (MK), and at a point with join ways only among those not
        // parted; a join way is in no trade and is left as it is. A point missing any lattice way (mm_ < WAYS) is not solved: its
        // Newton system can be singular (a few ways left), so on the field such a point does not trade (on the rays its quads still do).
        const XT = s.extra && s.WAYS > 0, MK = XT ? `(d < ${s.WAYS} & (own_ == 0 | across[n * W + d] >= 0) ? real(1) : real(0))` : '', WN = XT ? String(s.WAYS) : 'W', mk = (x: string) => MK ? `${MK} * ${x}` : x
        const OWN = XT ? `own_ := 0\nArray.range(W - ${s.WAYS}).for(q => {\nif across[n * W + ${s.WAYS} + q] >= 0 {\nown_ = 1\n}\n})\nmm_ := 0\nArray.range(W).for(d => {\nmm_ = mm_ + ${MK}\n})\n` : ''
        // How /t is read (Readings.trades): where a pass makes fewer trades, a point's mix moves only a share MU of the way to where every
        // trade would take it - each share measured on the rays (refraction audit, 2026-12-27); on a coin q, q of the one-a-point share.
        // Facing pairs only: what is unpaired on a line stays, and the facing pairs spread evenly over the lines that are paired or dark.
        const TR = readings.trades ?? 'every match', coin = /^one a point on a coin of ([\d.]+)$/.exec(TR)
        const MUv = coin ? TRADE_SHARE['one a point'] * Math.max(0, Math.min(1, +coin[1])) : TRADE_SHARE[TR] ?? 1, HEADF = TR === 'head-on' || TR === 'one a point, head-on'
        const relax = (old: string, to: string) => MUv === 1 ? to : `${(1 - MUv).toFixed(6)} * ${old} + ${MUv.toFixed(6)} * ${to}`
        const L = (x: string) => `(${K1.map(i => `f${i}[${x}]`).join(' + ')})`, o = (d: string, i: number) => `real(offset[${d} * 3 + ${i}])`
        // Each point starts from where it ended last tick, so a few of Newton's steps are enough once it has settled.
        // Only the directions the lattice's ways span are solved for: on a plane or a line the rest have no say (and no curvature).
        const spans = [0, 1, 2].filter(i => { for (let k = 0; k < s.offset.length; k += 3) if (s.offset[k + i]) return true; return false })
        // a point solved for the first time starts from the even spread, far off: it is given more steps, once (COLD)
        const STEPS = 2, COLD = 6, v = ['a', 'bx', 'by', 'bz'], IX = [0, ...spans.map(i => i + 1)], basis = (i: number, d: string) => i === 0 ? 'real(1)' : o(d, i - 1)
        const solve = (): string => { // J x = g by elimination, J symmetric negative definite: no pivots needed
          let out = ''; for (const [ci, c] of IX.entries()) for (const r of IX.slice(ci + 1)) { out += `q${r}${c} := J${r}${c} / J${c}${c}\n`; for (const k of IX.slice(ci)) out += `J${r}${k} = J${r}${k} - q${r}${c} * J${c}${k}\n`; out += `g${r} = g${r} - q${r}${c} * g${c}\n` }
          for (const r of [...IX].reverse()) out += `x${r} := (g${r}${IX.filter(k => k > r).map(k => ` - J${r}${k} * x${k}`).join('')}) / J${r}${r}\n`
          return out + IX.map(i => `${v[i]} = ${v[i]} + max(real(-2), min(real(2), x${i}))`).join('\n') }
        const step = `${IX.flatMap(i => [`g${i} := real(0)`, ...IX.filter(k => k >= i).map(k => `J${i}${k} := real(0)`)]).join('\n')}
Array.range(W).for(d => {\nu := min(real(30), max(real(-30), a + bx * ${o('d', 0)} + by * ${o('d', 1)} + bz * ${o('d', 2)}))\nrho := ${MK || '1'} / (1 + exp(u))\nw := rho * (1 - rho)
${IX.map(i => `g${i} = g${i} + ${basis(i, 'd')} * rho`).join('\n')}\n${IX.flatMap(i => IX.filter(k => k >= i).map(k => `J${i}${k} = J${i}${k} + w * ${basis(i, 'd')} * ${basis(k, 'd')}`)).join('\n')}\n})
${['g0 = N - g0', 'g1 = px - g1', 'g2 = py - g2', 'g3 = pz - g3'].filter((_, i) => IX.includes(i)).join('\n')}\n${IX.flatMap(i => IX.filter(k => k > i).map(k => `J${k}${i} := J${i}${k}`)).join('\n')}
${IX.flatMap(i => IX.map(k => `J${i}${k} = 0 - J${i}${k}`)).join('\n')}\n${solve()}`
        // A point reads each of its rays whole (`pack`, copied out just before), one piece a ray, and works its new mix out there
        // before it is written back.
        const Lp = (x: string) => `(${K1.map(i => pk(x, i)).join(' + ')})`
        kernels.push({ name: `${name}_pack`, over: 'rays', rule: t.rule, text: K1.map(i => `${pk('r', i)} = f${i}[r]`).join('\n') })
        kernels.push({ name, over: 'points', rule: t.rule, text: `if there[n] == 1 {\n${OWN}N := real(0)\npx := real(0)\npy := real(0)\npz := real(0)\nArray.range(W).for(d => {\nr := n * W + d\nl := ${mk(Lp('r'))}\nN = N + l\npx = px + l * ${o('d', 0)}\npy = py + l * ${o('d', 1)}\npz = pz + l * ${o('d', 2)}\n})
if N > 0.001 & N < real(${WN}) - 0.001${XT ? ` & mm_ == ${s.WAYS}` : ''} {\n${K1.length > 1 ? `rho := N / real(${WN})\npk := real(1)\nArray.range(${WN} - 1).for(k => {\npk = pk * (1 - rho)\n})\nkeep := real(0)\nArray.range(${WN}).for(k => {\nkeep = keep + pk * trade_keep[k + 1]\npk = pk * real(${WN} - 1 - k) / real(k + 1) * rho / (1 - rho)\n})\n` : ''}${K1.map(i => `c${i} := real(0)\nk${i} := real(0)`).join('\n')}\nArray.range(W).for(d => {\nr := n * W + d\n${K1.map(i => `c${i} = c${i} + ${mk(pk('r', i))} / N`).join('\n')}\n})\na := fd[n * 4]\nbx := fd[n * 4 + 1]\nby := fd[n * 4 + 2]\nbz := fd[n * 4 + 3]\ncold := a == 0 & bx == 0 & by == 0 & bz == 0 ? 1 : 0
${Array.from({ length: STEPS }, () => `Array.range(1).for(it => {\n${step}\n})`).join('\n')}
if cold == 1 {
${Array.from({ length: COLD }, () => `Array.range(1).for(it => {\n${step}\n})`).join('\n')}
}
vs_ := real(0)
Array.range(W).for(d => {\nr := n * W + d\nl := ${Lp('r')}\nu := min(real(30), max(real(-30), a + bx * ${o('d', 0)} + by * ${o('d', 1)} + bz * ${o('d', 2)}))\nv := ${MK || '1'} / (1 + exp(u))
${K1.length > 1 ? `${K1.map(i => `${pk('r', i)} = v * (keep * (l > 0.000001 ? ${pk('r', i)} / l : c${i}) + (1 - keep) * c${i})\nk${i} = k${i} + ${pk('r', i)}`).join('\n')}\nvs_ = vs_ + v` : MK ? `f0[r] = ${MK} > 0 ? ${relax('f0[r]', 'v')} : f0[r]` : `f0[r] = ${relax('f0[r]', 'v')}`}\n})\n${K1.length > 1 ? `Array.range(W).for(d => {\nr := n * W + d\nl := ${Lp('r')}\n${XT ? `if ${MK} > 0 {\n` : ''}${K1.map(i => `f${i}[r] = ${relax(`f${i}[r]`, `max(real(0), ${pk('r', i)} + (c${i} * N - k${i}) * l / ${TRADEX ? 'max(real(0.000001), vs_)' : 'N'})`)}`).join('\n')}${XT ? '\n}' : ''}\n})\n` : ''}fd[n * 4] = a\nfd[n * 4 + 1] = bx\nfd[n * 4 + 2] = by\nfd[n * 4 + 3] = bz\n}\n}` })
        if (HEADF) kernels[kernels.length - 1].text = `if there[n] == 1 {\npp := real(0)\nee := real(0)\n${K1.map(i => `m${i} := real(0)`).join('\n')}\nArray.range(W).for(d => {\nr := n * W + d\no := opposite[r]\nl := ${Lp('r')}\nlo := ${Lp('o')}\npp = pp + l * lo\nee = ee + (1 - l) * (1 - lo)\n${K1.map(i => `m${i} = m${i} + ${pk('r', i)} * lo`).join('\n')}\n})\nif pp > 0.000000001 {\nkap := pp / (pp + ee)\nArray.range(W).for(d => {\nr := n * W + d\no := opposite[r]\nl := ${Lp('r')}\nlo := ${Lp('o')}\npn := kap * (l * lo + (1 - l) * (1 - lo))\n${K1.map(i => `f${i}[r] = ${relax(`f${i}[r]`, `max(real(0), ${pk('r', i)} * (1 - lo) + pn * m${i} / pp)`)}`).join('\n')}\n})\n}\n}`
      }
      if (t.does === 'around') {
        // A point lights the rays a step on along every line dark at it, all of them or none where one of those is lit already: it does,
        // and line d is dark, at D_d T_d times, for every other line, (1 - D_l (1 - T_l)) - D the line dark here, T both rays it would
        // light dark. What lands on a ray comes from the one point behind it.
        const L = (x: string) => `(${K1.map(i => `f${i}[${x}]`).join(' + ')})`, G = (x: string) => `lsum[${x}]`
        // How lit each ray is, added once for the gain to read (a point reads its neighbours' twice over).
        kernels.push({ name: `${name}_lit`, over: 'rays', rule: t.rule, text: `lsum[r] = ${L('r')}` })
        // A ray in set j: its way as the set needs (`joined`: past the lattice's ways; `ahead`: it leads somewhere), and lit or dark as it needs.
        const member = (j: number) => { const set = H!.sets[j], tests = set.filter(l => l.word !== 'active').map(l => l.word === 'joined' ? `${l.is ? '' : '!'}(d >= ${s.WAYS})` : `${l.is ? '' : '!'}(across[r] >= 0)`), act = set.filter(l => l.word === 'active').map(l => l.is ? `${G('r')}` : `max(real(0), 1 - ${G('r')})`)
          return `(${tests.length ? `${tests.join(' & ')} ? ` : ''}${act.length ? act.join(' * ') : 'real(1)'}${tests.length ? ' : real(0)' : ''})` }
        // Each set's count at the point, as a distribution (pK_c), and its mean; then each draw's chance a ray of its set: E[min(k, count)] / E[count] over every count there can be.
        const hset = () => `${H!.sets.map((_, j) => `${[...Array(CM[j] + 1).keys()].map(c => `p${j}_${c} := real(${c ? 0 : 1})`).join('\n')}\ne${j} := real(0)`).join('\n')}
if there[n] == 1 & made > 0.000001 {\nArray.range(W).for(d => {\nr := n * W + d\n${H!.sets.map((_, j) => `c${j} := ${member(j)}\ne${j} = e${j} + c${j}\n${[...Array(CM[j]).keys()].reverse().map(c => `p${j}_${c + 1} = p${j}_${c + 1} * (1 - c${j}) + p${j}_${c} * c${j}`).join('\n')}\np${j}_0 = p${j}_0 * (1 - c${j})`).join('\n')}\n})\n}
${H!.draws.map((dr, j) => { const terms = grid.map(at => [Math.min(Math.max(0, counted(dr.k, at)), at[dr.set]), at] as [number, number[]]).filter(([v]) => v > 0).map(([v, at]) => `${v} * ${at.map((c, q) => `p${q}_${c}`).join(' * ')}`)
  return `hs${j}[n] = e${dr.set} > 0.000001 ? (${terms.join(' + ') || 'real(0)'}) / e${dr.set} : real(0)` }).join('\n')}`
        kernels.push({ name: `${name}_gain`, over: 'points', rule: t.rule, text: `all := real(1)\nnone := real(1)\nArray.range(W).for(d => {\nr := n * W + d\nb := opposite[r]\nif r < b {\nq := across[r]\no := across[b]\ndl := (1 - ${G('r')}) * (1 - ${G('b')})\nt1 := q >= 0 ? 1 - ${G('opposite[q]')} : real(1)\nt2 := o >= 0 ? 1 - ${G('opposite[o]')} : real(1)\nall = all * (1 - dl * (1 - t1 * t2))\nnone = none * (1 - dl)\n}\n})
made := there[n] == 1 ? max(real(0), all - none) : real(0)\nmade_at_[n] = made
Array.range(W).for(d => {\nr := n * W + d\nb := opposite[r]\nif r < b & there[n] == 1 {\nq := across[r]\no := across[b]\ndl := (1 - ${G('r')}) * (1 - ${G('b')})\nt1 := q >= 0 ? 1 - ${G('opposite[q]')} : real(1)\nt2 := o >= 0 ? 1 - ${G('opposite[o]')} : real(1)\nrest := 1 - dl * (1 - t1 * t2)\np := rest > 0.000001 ? all / rest * dl * t1 * t2 : real(0)\nif q >= 0 {\ngain[opposite[q]] = gain[opposite[q]] + p\n}\nif o >= 0 {\ngain[opposite[o]] = gain[opposite[o]] + p\n}\n}\n})`.replace('made_at_[n]', 'wdark[n]') })
        // Where rays carry a polarity, a line lights an opposite pair: each ray it lights is + or − alike often, and nothing else.
        const paired = PAIRED.fields.filter(f => every.some(k => k[f] !== undefined)), made = every.map((k, i) => ({ k, i })).filter(({ k }) => paired.length ? Object.entries(k).every(([f, v]) => paired.includes(f) ? v !== 0 : v === 0) : true), share = made.length ? 1 / made.length : 1
        kernels.push({ name, over: 'rays', rule: t.rule, text: `if gain[r] > 0 {\nroom := max(real(0), 1 - ${L('r')})\ngot := min(room, gain[r])\n${(made.length ? made : [{ i: 0 }]).map(({ i }) => `f${i}[r] = f${i}[r] + got * ${num(share)}`).join('\n')}\ngain[r] = real(0)\n}` })
        // WHAT THE BODY DOES AFTER ITS UNFOLD (Kernel.ts `_hand`): once the pass's lights have landed, as the rays have it - the sets read
        // off the rays as they now are, and each ray of a drawn set gains as often as the point makes, it is in the set and is drawn, in
        // the room the lights left (so a draw never competes with a light for one ray).
        if (HB) kernels.push({ name: `${name}_hset`, over: 'points', rule: t.rule, text: `made := wdark[n]\n${hset()}` })
        if (HB) kernels.push({ name: `${name}_hand`, over: 'rays', rule: t.rule, text: `n := quotient(r, W)\nd := r - n * W\nmk := wdark[n]\nif there[n] == 1 & mk > 0.000001 {\nhv := real(0)\n${H!.draws.map((dr, j) => `m${j} := ${member(dr.set)}\nh${j} := mk * m${j} * hs${j}[n]\nhv = hv + h${j}`).join('\n')}\nif hv > 0 {\nroom := max(real(0), 1 - ${L('r')})\ngot := min(room, hv)\n${H!.puts.map(pt => `f${kindOf(pt.fields)}[r] = f${kindOf(pt.fields)}[r] + got * h${pt.draw} / hv`).join('\n')}\n}\n}` })
        if (t.back) kernels.push({ name: `${name}_back`, over: 'points', rule: t.rule, text: `if source[n] < 0 {\na := away[n]\nh := a / max(real(0.000001), 1 - a)\naway[n] = max(real(0), a - wdark[n] * (a + (1 - a) * (1 - exp(0 - h))))\n}` })
      }
      if (t.does === 'send') {
        // The ray lit is the one a step on: seen from it, the body is a step back.
        const is = (chosen: Record<string, number>) => theory.carried.map(f => `choose_${f}[s * W + d] * (1 - 2 * flip_${f}[s * W + d]) == ${chosen[f]}`).join(' & ') || '1 == 1'
        const spare = () => spareOf('s')
        // ... and it is pushed back by what it sends (G/S.1 `s.momentum = s.momentum - x.ray.along`): as often as a send there recoils,
        // which is read off the rule for each thing that may stand on the way already (`kick`: G/S.1 recoils on every send, onto a dark
        // way or a lit one, so it is 1 wherever it may send). Read before the send, off the ways as they stood. That is 0 for a body that sends alike every way and
        // stands in an even vacuum, and not 0 for one that sends more one way (a beam). Gathered per body along its own list of
        // points, as the push is, so no two threads write one number, and handed to its momentum the same tick, every whole step of it,
        // as the rays hand it (a send's recoil does not wait as the push does).
        const at = t.own ? 'q' : T === 1 ? 'qa' : ''
        if (at && JSON.stringify(theory.rules[t.rule]?.body ?? '').includes('"momentum"')) kernels.push({ name: `${name}_recoil`, over: 'sources', rule: t.rule, text: `k := body_head[s]\nrx := real(0)\nry := real(0)\nrz := real(0)\nArray.range(body_size[s]).for(i => {\nif k >= 0 {\nif on[s] > 0 {\nArray.range(W).for(d => {\nq := k * W + d\n${t.own ? '' : 'qq := across[q]\nqa := qq >= 0 ? opposite[max(qq, 0)] : -1\n'}if gate[s * W + d] > 0 & ${at} >= 0 {\nu := ${s.extra ? 'q' : 'd'}${spare()}\nkick := real(0)\n${K1.map(i => `x${i} := f${i}[max(${at}, 0)]`).join('\n')}\nx := max(real(0), 1 - (${K1.map(i => `x${i}`).join(' + ')}))\n${t.by.map(({ chosen, kick }) => `if ${is(chosen)} {\nkick = ${terms(kick.map((k, x): [number, string] => [k, x ? `x${x - 1}` : 'x']))}\n}`).join('\n')}\nsent := real(bright[s * W + d]) / 2147483647.5 * sp * kick\nrx = rx - sent * real(offset[u * 3])\nry = ry - sent * real(offset[u * 3 + 1])\nrz = rz - sent * real(offset[u * 3 + 2])\n}\n})\n}\nk = body_next[k]\n}\n})\n${([['x', 0], ['y', 1], ['z', 2]] as const).map(([c, i]) => owe(`s * 3 + ${i}`, `r${c}`, c)).join('\n')}\nArray.range(3).for(i => {\nArray.range(W).for(j => {\nw := 0\nif push[s * 3 + i] >= 1 {\nw = 1\n}\nif push[s * 3 + i] <= -1 {\nw = -1\n}\nmomentum[s * 3 + i] = momentum[s * 3 + i] + w\npush[s * 3 + i] = push[s * 3 + i] - real(w)\n})\n})` })
        kernels.push({ name, over: 'rays', rule: t.rule, text: `b := opposite[r]\n${t.own ? `Array.range(1).for(k => {\nq := r\npart := real(1)` : T === 1 ? `Array.range(1).for(k => {\nq := across[b]\npart := real(1)` : `Array.range(${T}).for(k => {\nq := tap[b * ${T} + k]\npart := tap_weight[(b - quotient(b, W) * W) * ${T} + k]`}
if q >= 0 {\nm := quotient(max(q, 0), W)\ns := source[m]\nif s >= 0 {\nd := q - m * W\nif on[s] > 0 & gate[s * W + d] > 0 {${spare()}\nsent := part * real(bright[s * W + d]) / 2147483647.5 * sp\n${K1.map(i => `x${i} := f${i}[r]`).join('\n')}\nx := max(real(0), 1 - (${K1.map(i => `x${i}`).join(' + ')}))
${t.by.map(({ chosen, after }) => `if ${is(chosen)} {\n${K1.map(i => `f${i}[r] = x${i} * (1 - sent) + sent * (${terms(after.map((row, x): [number, string] => [row[i + 1], x ? `x${x - 1}` : 'x']))})`).join('\n')}\n}`).join('\n')}\n}\n}\n}\n})` })
      }
      if (t.does === 'move') {
        const arrive = (i: number) => every.findIndex(k => theory.carried.every(f => k[f] === every[i][f]) && theory.fields.every(f => theory.carried.includes(f.name) || k[f.name] === (f.values.includes(0) ? 0 : f.values[0])))
        if (t.keeps) {
          // The keeping turn (Kernel.ts keep): a trade swaps which lane two rays of one heading start from, so on the mean a lane
          // gives to the lane beside it at the weight of its point's folds, q/W a way, and only into room that is empty.
          const F = (x: string) => `(${K1.map(i => `f${i}[${x}]`).join(' + ')})`
          kernels.push({ name: `${name}_keepq`, over: 'points', rule: t.rule, text: `folds := real(0)\nArray.range(W).for(d => {\nfolds = folds + held[n * W + d]\n})\nturn[n] = 2 * folds / (1 + 2 * folds)\nrho := real(0)\nArray.range(W).for(d => {\nrho = rho + ${F('n * W + d')}\n})\nlam := 3 * real(W - 1) / real(W) * turn[n] * rho / real(W)\nwin[n] = lam > 0.000001 ? (1 - exp(-lam)) / lam : real(1)` })
          // A trade is made only where the bidder's coin is the highest of every bid on both lanes (Kernel.ts keep: keep_bid on r and
          // on m). On the mean the other bids are the ray across's own and those aimed at either lane, each lane's (W - 1) candidates
          // bidding at its point's density and turn a way: λ = 3 (W - 1)/W · turn · ρ̄, and a bid wins at E[1/(1 + K)] = (1 - e^-λ)/λ.
          kernels.push({ name: `${name}_keep`, over: 'rays', rule: t.rule, text: `n := quotient(r, W)
d := r - n * W
out := real(0)
${K1.map(i => `in${i} := real(0)`).join('\n')}
if across[r] >= 0 {
Array.range(W).for(e => {
q := across[n * W + e]
if e != d & q >= 0 {
m := across[opposite[quotient(q, W) * W + d]]
if m >= 0 & m != r {
out = out + turn[n] * win[n] / real(W) * max(real(0), 1 - ${F('m')})
}
}
b := across[opposite[n * W + e]]
if e != d & b >= 0 {
a := across[quotient(b, W) * W + d]
if a >= 0 {
o := quotient(a, W)
g := o * W + d
if across[o * W + e] >= 0 & across[g] >= 0 & g != r {
${K1.map(i => `in${i} = in${i} + turn[o] * win[o] / real(W) * f${i}[g]`).join('\n')}
}
}
}
})
}
${K1.map(i => `g${i}[r] = f${i}[r] * (1 - out) + in${i} * max(real(0), 1 - ${F('r')})`).join('\n')}` })
          kernels.push({ name: `${name}_kept`, over: 'rays', rule: t.rule, text: K1.map(i => `f${i}[r] = min(real(1), max(real(0), g${i}[r]))`).join('\n') })
        }
        if (t.turns) {
          kernels.push({ name: `${name}_turn`, over: 'points', rule: t.rule, text: `folds := real(0)\nArray.range(W).for(d => {\nfolds = folds + held[n * W + d]\n})\nturn[n] = 2 * folds / (1 + 2 * folds)` })
          for (const i of K1) kernels.push({ name: `${name}_mean${i}`, over: 'points', rule: t.rule, text: `all := real(0)\nArray.range(W).for(d => {\nall = all + f${i}[n * W + d]\n})\nbx[n] = all / real(W)\nArray.range(W).for(d => {\nf${i}[n * W + d] = f${i}[n * W + d] * (1 - turn[n]) + turn[n] * bx[n]\n})` })
        }
        const sign = (f: string, of: string) => `(${K1.filter(i => every[i][f]).map(i => `${every[i][f] < 0 ? '0 - ' : ''}${of}${i}[r]`).join(' + ') || 'real(0)'})`.replace(/\+ 0 - /g, '- ')
        if (t.steered) kernels.push({ name: `${name}_field`, over: 'points', rule: t.rule, text: `x := real(0)\ny := real(0)\nz := real(0)\nArray.range(W).for(d => {\nr := n * W + d\np := ${sign('polarity', 'f')}\n${flat ? 'z = z + p' : `x = x + p * ${unit('r', 'd', 0)}\ny = y + p * ${unit('r', 'd', 1)}\nz = z + p * ${unit('r', 'd', 2)}`}\n})\nbx[n] = x\nby[n] = y\nbz[n] = z` },
          // Where each way is steered to by a + charge, and how often; a − charge goes where the opposite field would send it.
          // each ray's mean polarity and how likely it is lit, once (`_mo`, kept as the reals they are worked out in), read by every ray beside it
          ...(noisy ? [{ name: `${name}_mo`, over: 'rays' as const, rule: t.rule, text: `nm_[r] = ${sign('polarity', 'f')}\nno_[r] = ${K1.map(i => `f${i}[r]`).join(' + ')}` }, { name: `${name}_noise`, over: 'rays' as const, rule: t.rule, text: noise(sign) }] : []),
          ...(noisy ? [] : [1, -1]).map(q => ({ name: `${name}_aim${q > 0 ? 'p' : 'm'}`, over: 'rays' as const, rule: t.rule, text: `n := quotient(r, W)\nd := r - n * W\nvx := ${unit('r', 'd', 0)}\nvy := ${unit('r', 'd', 1)}\nvz := ${unit('r', 'd', 2)}\nown := ${sign('polarity', 'f')}
hx := bx[n]${flat ? '' : ' - own * vx'}\nhy := by[n]${flat ? '' : ' - own * vy'}\nhz := bz[n] - own${flat ? '' : ' * vz'}\nsize := sqrt(hx * hx + hy * hy + hz * hz)
cx := ${q > 0 ? '' : '0 - '}(vy * hz - vz * hy)\ncy := ${q > 0 ? '' : '0 - '}(vz * hx - vx * hz)\ncz := ${q > 0 ? '' : '0 - '}(vx * hy - vy * hx)\nbest := real(-9)\nside := real(0)\nto := d
Array.range(W).for(e => {\nw := n * W + e\nex := ${unit('w', 'e', 0)}\ney := ${unit('w', 'e', 1)}\nez := ${unit('w', 'e', 2)}\nover := ex * cx + ey * cy + ez * cz\nalong := ex * vx + ey * vy + ez * vz\nif e != d & over > 0.0001 & across[w] >= 0 & (along > best + 0.001 | (along > best - 0.001 & over > side)) {\nbest = along\nside = over\nto = e\n}\n})
${q > 0 ? 'aim[r]' : 'grew[r]'} = real(to)\nmuch[r] = min(real(1), size)` })))
        // A ray gathers from the point it was stepped from: the one standing behind it; `u` what comes straight on, `v` what
        // was turned back, `w` what was steered. Where more than one comes, what is left is what the arriving rule leaves.
        const from = (back: boolean, j: number) => K1.filter(i => t.back[i + 1] === back && arrive(i) === j), charge = (i: number) => t.steered ? every[i].charge ?? 0 : 0, rest = K1.filter(j => K1.some(i => arrive(i) === j)), turned = K1.some(i => t.back[i + 1]), bends = K1.some(i => charge(i))
        const groups = ['u', ...(turned ? ['v'] : []), ...(bends ? ['w'] : [])], aims = (q: number, of: string) => `${q > 0 ? 'aim' : 'grew'}[${of}] == real(d)`
        // Over the noise many rays beside can be steered onto one way: each its own arrival, added one by one as landing adds them.
        // Where meeting nothing leaves an arrival as it is (`both` with nought), the ways that are never steered onto this one add
        // nothing and are passed over: only the few `steer_from` lists are gone through, in the same order.
        const still = rest.every(j => [0, ...rest.map(i => i + 1)].every(a => Math.abs(t.both[a][0][j + 1] - (a === j + 1 ? 1 : 0)) < 1e-12))
        // WHERE THE LANDING READS ONLY SUMS (Reading.ts bySum: it keeps the fewest rays that carry what came): every arrival is added
        // into a chance over (Σpolarity, Σcharge), however many come, and what is left and put aside is read off that at the end.
        const sum = !!t.bySum && LAND !== 'merge' && (globalThis as any).process?.env?.LANDSUM !== '0', SU = SUM
        // The chance is a list over the (2·SUM + 1)² cells (S_, a cell a = Σpolarity + SUM, b = Σcharge + SUM at a·NS + b), gone through in
        // loops, so the code is as long at any SUM, and only over the cells it can have reached (a0_ … a1_, b0_ … b1_; the rest are 0): each
        // arrival adds, cell by cell in order, what stays (none) and what each kind moves on (to the cell its signs lead to, held at ±SUM)
        // into a fresh list, Sn_ - the same sums in the same order as one term a cell, so the same numbers.
        const NS = 2 * SU + 1, NC = NS * NS, dP = [0, ...rest.map(j => every[j].polarity ?? 0)], dQ = [0, ...rest.map(j => every[j].charge ?? 0)]
        let convN = 0
        const conv = (p: (j: number) => string, none: string) => { const c = convN++
          const grow = `a0_ = max(0, a0_ - ${-Math.min(...dP)})\na1_ = min(${NS - 1}, a1_ + ${Math.max(...dP)})\nb0_ = max(0, b0_ - ${-Math.min(...dQ)})\nb1_ = min(${NS - 1}, b1_ + ${Math.max(...dQ)})`
          const box = (body: string) => `Array.range(a1_ - a0_ + 1).for(ia${c}_ => {\nArray.range(b1_ - b0_ + 1).for(ib${c}_ => {\ncl${c}_ := (a0_ + ia${c}_) * ${NS} + b0_ + ib${c}_\n${body}\n})\n})\n`
          return `${box(`s${c}_ := S_[cl${c}_]\nif s${c}_ != 0 {\nSn_[cl${c}_] = Sn_[cl${c}_] + ${none} * s${c}_\n${rest.map(j => `t${c}_${j} := min(${NS - 1}, max(0, a0_ + ia${c}_ + ${every[j].polarity ?? 0})) * ${NS} + min(${NS - 1}, max(0, b0_ + ib${c}_ + ${every[j].charge ?? 0}))\nSn_[t${c}_${j}] = Sn_[t${c}_${j}] + ${p(j)} * s${c}_`).join('\n')}\n}`)}${grow}\n${box(`S_[cl${c}_] = Sn_[cl${c}_]\nSn_[cl${c}_] = real(0)`)}` }
        const sumInit = sum ? `S_ := Array.filled(${NC}, real(0))\nSn_ := Array.filled(${NC}, real(0))\nS_[${SU * NS + SU}] = real(1)\na0_ := ${SU}\na1_ := ${SU}\nb0_ := ${SU}\nb1_ := ${SU}\n` : ''
        // what is left and put aside, read off the cells as a sum over them with the table's weights (`${name}_bysum`, `_putsum`: a kind's
        // NC weights in a row, each as one term of it would have been written: below 1e-6 nothing, within 1e-9 of 1 one)
        const weigh = (w: number) => Math.abs(w) <= 1e-9 ? 0 : Math.abs(w - 1) < 1e-9 ? 1 : Number.isInteger(w) ? w : w < 1e-6 ? 0 : w
        if (sum) for (const [key, tab] of [['bysum', t.bySum!], ['putsum', t.putSum!]] as const) {
          const out = new Float64Array(rest.length * NC); rest.forEach((j, k) => { for (let a = 0; a < NS; a++) for (let b = 0; b < NS; b++) out[k * NC + a * NS + b] = weigh(tab[a][b][j + 1]) })
          this.extra[`${name}_${key}`] = out }
        const folded = !noisy || !bends ? '' : (() => { const side = (x: string) => [['0', `${x}_`], ...rest.map(j => [String(j + 1), `${x}${j}`])]
          const head = still ? `Array.range(${FROM}).for(k2 => {\ne := steer_from[(${XS ? 'steer_of[q]' : 'd'} * ${FROM} + k2) * 2]\nif e >= 0 {\ny := m * W + e\ntw_ := y * ${TW} + steer_from[(${XS ? 'steer_of[q]' : 'd'} * ${FROM} + k2) * 2 + 1]`
            : `Array.range(W).for(e => {\ny := m * W + e\nsl_ := steer_into[${XS ? 'steer_of[y]' : 'e'} * W + d]\nif e != d {\ntw_ := y * ${TW} + max(sl_, 0)`
          const tow = (i: number) => `tow[tw_${charge(i) > 0 ? '' : ` + ${WT}`}]${still ? '' : ' * real(sl_ >= 0 ? 1 : 0)'}`
          return `${head}\n${rest.map(j => `c${j} := ${from(false, j).filter(i => charge(i)).map(i => `part * ${pk('y', i)} * ${tow(i)}`).join(' + ') || 'real(0)'}`).join('\n')}\nc_ := max(real(0), 1 - (${rest.map(j => `c${j}`).join(' + ')}))\n${sum ? `${conv(j => `c${j}`, 'c_')}}\n})` : `w_ := max(real(0), 1 - (${rest.map(j => `w${j}`).join(' + ')}))\n${rest.map(j => `n${j} := ${terms(side('w').flatMap(([a, x]) => side('c').map(([b, y]): [number, string] => [t.both[+a][+b][j + 1], `${x} * ${y}`])))}`).join('\n')}\n${LAND !== 'merge' && t.placed ? rest.map(j => `ls${j}[r] = ls${j}[r] + ${terms(side('w').flatMap(([a, x]) => side('c').map(([b, y]): [number, string] => [t.placed![+a][+b][j + 1], `${x} * ${y}`])))}`).join('\n') + '\n' : ''}${rest.map(j => `w${j} = n${j}`).join('\n')}\n}\n})`}` })()
        const gathered = rest.map(j => [...from(false, j).map(i => charge(i) ? (noisy ? `u${j} = u${j} + part * ${pk('q', i)} * (1 - ${pk('q', charge(i) > 0 ? 'p' : 'm')})` : `if ${aims(charge(i), 'q')} {\nu${j} = u${j} + part * f${i}[q]\n} else {\nu${j} = u${j} + part * f${i}[q] * (1 - much[q])\n}\nArray.range(W).for(e => {\ny := m * W + e\nif ${aims(charge(i), 'y')} & e != d {\nw${j} = w${j} + part * f${i}[y] * much[y]\n}\n})`) : `u${j} = u${j} + part * ${noisy ? pk('q', i) : `f${i}[q]`}`), ...from(true, j).map(i => noisy ? `v${j} = v${j} + part * ${pk('o_', i)}` : `v${j} = v${j} + part * f${i}[opposite[q]]`)].join('\n')).filter(Boolean).join('\n')
        let left = 'u', joined = ''
        if (sum) {
          // the straight, the turned back, and (off the noise) what was steered: each an arrival added into the sums
          for (const g of groups) if (g !== 'w' || !(noisy && bends)) joined += `${g}all := max(real(1), ${rest.map(j => `${g}${j}`).join(' + ')})\n${g}_ := max(real(0), 1 - (${rest.map(j => `${g}${j}`).join(' + ')}) / ${g}all)\n` + conv(j => `${g}${j} / ${g}all`, `${g}_`)
          const at = (key: string, k: number, acc: string) => `Array.range(a1_ - a0_ + 1).for(ia_ => {\nArray.range(b1_ - b0_ + 1).for(ib_ => {\ncw_ := (a0_ + ia_) * ${NS} + b0_ + ib_\n${acc} = ${acc} + ${name}_${key}[${k * NC} + cw_] * S_[cw_]\n})\n})\n`
          // every sum read in one pass over the cells: each is added to in the same order as in a pass of its own, so the same numbers
          void at; joined += `${rest.map(j => `lp${j}_ := ls${j}[r]\nms${j} := real(0)`).join('\n')}\nArray.range(a1_ - a0_ + 1).for(ia_ => {\nArray.range(b1_ - b0_ + 1).for(ib_ => {\ncw_ := (a0_ + ia_) * ${NS} + b0_ + ib_\nsc_ := S_[cw_]\n${rest.map((j, k) => `lp${j}_ = lp${j}_ + ${name}_putsum[${k * NC} + cw_] * sc_\nms${j} = ms${j} + ${name}_bysum[${k * NC} + cw_] * sc_`).join('\n')}\n})\n})\n${rest.map(j => `ls${j}[r] = lp${j}_`).join('\n')}\n`; left = 'ms'
        }
        if (!sum) for (const [n, g] of groups.slice(1).entries()) {
          joined += `${left}_ := max(real(0), 1 - (${rest.map(j => `${left}${j}`).join(' + ')}))\n${g}all := max(real(1), ${rest.map(j => `${g}${j}`).join(' + ')})\n${rest.map(j => `${g}${j} = ${g}${j} / ${g}all`).join('\n')}\n${g}_ := 1 - (${rest.map(j => `${g}${j}`).join(' + ')})\n`
          const side = (x: string) => [['0', `${x}_`], ...rest.map(j => [String(j + 1), `${x}${j}`])]
          if (LAND !== 'merge' && t.placed) joined += rest.map(j => `ls${j}[r] = ls${j}[r] + ${terms(side(left).flatMap(([a, x]) => side(g).map(([b, y]): [number, string] => [t.placed![+a][+b][j + 1], `${x} * ${y}`])))}`).join('\n') + '\n'
          joined += rest.map(j => `m${n}${j} := ${terms(side(left).flatMap(([a, x]) => side(g).map(([b, y]): [number, string] => [t.both[+a][+b][j + 1], `${x} * ${y}`])))}`).join('\n') + '\n'; left = `m${n}`
        }
        kernels.push({ name: `${name}_step`, over: 'rays', rule: t.rule, text: `${LAND !== 'merge' && t.placed ? K1.map(j => `ls${j}[r] = real(0)\n`).join('') : ''}${groups.flatMap(g => rest.map(j => `${g}${j} := real(0)`)).join('\n')}\n${sumInit}b := opposite[r]\n${T === 1 ? 'Array.range(1).for(k => {\nq := across[b]\npart := real(1)' : `Array.range(${T}).for(k => {\nq := tap[b * ${T} + k]\npart := tap_weight[(b - quotient(b, W) * W) * ${T} + k]`}\nif q >= 0 {\nm := quotient(max(q, 0), W)\nd := q - m * W\n${noisy ? 'o_ := opposite[q]\n' : ''}${gathered}\n${folded}\n}\n})\n${joined}${K1.map(j => `g${j}[r] = ${rest.includes(j) ? `${left}${j}` : 'real(0)'}`).join('\n')}` })
        if (LAND === 'dark' && t.placed) { // what the landings put aside goes onto the point's dark ways, each as dark as it is, as far as they hold it
          const G = (x: string) => `(${K1.map(i => `g${i}[${x}]`).join(' + ')})`
          kernels.push({ name: `${name}_land`, over: 'points', rule: t.rule, text: `R := real(0)\nA := real(0)\n${K1.map(i => `L${i} := real(0)`).join('\n')}\nArray.range(W).for(d => {\nr := n * W + d\nif across[r] >= 0 {\nR = R + max(real(0), 1 - ${G('r')})\n}\n${K1.map(i => `L${i} = L${i} + ls${i}[r]`).join('\n')}\n})\n${K1.map(i => `A = A + L${i}`).join('\n')}\nif A > 0 & R > 0 {\nk := A > R ? 1 / A : 1 / R\nArray.range(W).for(d => {\nr := n * W + d\nif across[r] >= 0 {\nroom := max(real(0), 1 - ${G('r')})\n${K1.map(i => `g${i}[r] = g${i}[r] + k * room * L${i}`).join('\n')}\n}\n})\n}` })
        }
        if (readings.meets === 'on a point too') {
          // Two rays that land on one point from opposite sides meet there (Kernel.ts, `meets`): each arrival stays only where the
          // opposite one does not come, and what met is counted as lost, as across an edge (half a meeting at each of its two rays).
          const G = (x: string) => K1.map(i => `g${i}[${x}]`).join(' + ')
          kernels.push({ name: `${name}_meet`, over: 'points', rule: t.rule, text: `Array.range(W).for(d => {\nr := n * W + d\no := opposite[r]\nif o > r {\na := ${G('r')}\nb := ${G('o')}\n${K1.map(i => `g${i}[r] = g${i}[r] * (1 - b)\ng${i}[o] = g${i}[o] * (1 - a)`).join('\n')}\nlost[n] = lost[n] + a * b\n}\n})` })
        }
        copy(name, t.rule)
      }
    }
    if (kernels.some(k => k.name.endsWith('_mo'))) { this.extra.nm_ = new Float64Array(P * W); this.extra.no_ = new Float64Array(P * W) }
    const carry = ts.find(t => t.does === 'carry'), of = world.lowered, js = new Fast(); js.reals = new Set([...Object.keys(this.layout), ...Object.keys(this.extra).filter(n => !(this.extra[n] instanceof Int32Array))])
    if (s.tap) this.extra.tap = s.tap
    // `root` is the whole part of a square root (Ray, for the world's whole-number kernels, which the field runs too). The field's
    // own kernels are real, where it would floor to nought below 1 without a word: refuse it there, and say what to write.
    for (const k of kernels) if (/(^|[^\w.])root\(/.test(k.text)) throw new Error(`${k.name}: \`root\` is the whole part of a square root, for whole numbers; on the field's reals write \`sqrt\``)
    const made = kernels.map(k => { try { return { rule: k.rule, kernel: { name: k.name, over: k.over, body: program(k.text) } as Kernel } } catch (e) { throw new Error(`${k.name}: ${(e as Error).message}\n${k.text}`) } })
    const order = [...of.begin.map(kernel => ({ rule: -1, kernel })), ...made, ...(carry ? of.passes[carry.rule].kernels.map(kernel => ({ rule: carry.rule, kernel })) : [])].sort((a, b) => a.rule - b.rule)
    if (many > 1) for (const [n, x] of Object.entries(this.extra)) this.extra[n] = shared(x)
    const names = [...Object.keys(world.of), ...Object.keys(this.of), ...Object.keys(this.extra)].filter((n, i, all) => all.indexOf(n) === i), every_ = { ...world.of, ...this.of, ...this.extra }
    js.threaded = many > 1; js.ints = new Set(names.filter(n => every_[n] instanceof Int32Array))
    const code = `'use strict'; const P = ${P}, W = ${W}, S = ${world.S}, WAYS = ${s.WAYS}, FINE = ${s.fine ?? 1}, seed = ${world.setup.seed | 0}; let tick = 0
${names.map(n => `const ${n} = lists.${n}`).join('\n')}
function sqrt(x) { return Math.sqrt(x) }\n${COUNTING('').replace(/function root\(.*\n?/, 'function root(x) { return Math.floor(Math.sqrt(x)) }\n')}
${HELPERS}\n${order.map(x => js.kernel(x.kernel)).join('\n')}\nreturn { set(t) { tick = t }, runs: [${order.map(x => x.kernel.name).join(', ')}] }`
    const run = make(this, code, every_, order.map(x => x.kernel), { P, W, S: world.S }, many)
    this.setTick = run.set; this.kernels = order.map((x, i) => ({ ...x, run: run.runs[i] })); this.begin(); void K
    if (world.twin && s.calm) { this.twin = new Field(world.twin, sent); this.perPoint = Object.entries(this.layout).filter(([n, l]) => n !== 'push' && n !== 'pushl' && n !== 'store' && n !== 'tap_weight' && l.length % P === 0).map(([n, l]) => [l.at, this.twin!.layout[n].at, l.length / P]); this.calm() }
  }
  /** The empty run beside the box, where an end is `vacuum` (Calm.ts). */
  twin?: Field
  private perPoint: [number, number, number][] = []
  private calm() { if (this.twin && this.world.space.calm) { this.world.calm(); hold(this.reals, this.twin.reals, this.perPoint, this.world.space.calm) } }
  private kind(polarity: number, charge: number) { const { theory } = this.setup, k = kinds(theory).find(k => (k.polarity ?? polarity) === polarity && (k.charge ?? charge) === charge) ?? kinds(theory)[0]; return this.species.findIndex(s => Object.keys(k).every(f => s.kind[f] === k[f])) }
  private begin() {
    const { P, W, at, D } = this.world.space, { lit, polarity, charge } = this.setup.start ?? {}, flat = D < 3
    this.of.space.fill(1)
    if (lit?.trim()) {
      const f = formula(lit, undefined, this.world.space.step / 2), p = polarity?.trim() ? formula(polarity, undefined, 0.01) : null, c = charge?.trim() ? formula(charge, undefined, 0.01) : null
      for (let n = 0; n < P; n++) if (this.world.of.there[n] && this.world.of.source[n] < 0) {
        const x = place(at[n * 3], at[n * 3 + 1], at[n * 3 + 2], flat, 0, n), v = Math.max(0, Math.min(1, f.of(...x) || 0)), q = c ? Math.sign(c.of(...x)) : 0
        for (const sign of p ? [Math.sign(p.of(...x)) || 1] : [1, -1]) { const k = this.kind(sign, q); for (let d = 0; d < W; d++) this.of[`f${k}`][n * W + d] += p ? v : v / 2 }
      }
    }
    this.act()
  }
  private act() {
    for (const { tick, edit } of this.setup.events) if (tick === this.tick && !structural(edit) && (tick || edit.do === 'light' || edit.do === 'darken')) this.edit(edit)
  }
  edit(e: Edit) {
    const { W, P, D, unit, extra } = this.world.space, { tick } = this; {
      if (e.do === 'light' || e.do === 'darken') {
        const ways = e.ways?.trim() ? formula(e.ways, undefined, 0.2) : null, on = selected(this.world.space, e.points, tick), k = this.kind(e.polarity ?? 1, e.charge ?? 0)
        for (let n = 0; n < P; n++) if (on[n]) for (let d = 0; d < W; d++) { const u = (extra ? n * W + d : d) * 3; if (!ways || ways.of(...place(unit[u] / 256, unit[u + 1] / 256, unit[u + 2] / 256, D < 3, tick, d))) this.species.forEach((s, i) => { this.of[s.name][n * W + d] = e.do === 'light' && i === k ? 1 : 0 }) }
      } else this.world.edit(e)
    }
  }
  /** The next rule, everywhere. */
  step() {
    this.setTick(this.tick)
    if (this.pass === 0) for (const k of this.kernels) if (k.rule < 0) k.run()
    if (this.subs.length) this.closure('before')
    for (const k of this.kernels) if (k.rule === this.pass) k.run()
    if (this.twin) { this.twin.step(); this.calm() }
    if (++this.pass >= this.setup.theory.rules.length) { if (this.subs.length) this.closure('end'); this.pass = 0; this.tick++; this.world.tick = this.tick; this.act() }
  }
  /** The whole sub-cycles (subCycles) and the chance each is whole. */
  readonly subs: { links: [number, number][], ways: number[] }[]
  readonly whole: Float64Array
  private landed: (number[] | null)[] | null = null
  /*
   * THE SUB-CYCLE CLOSURE. Two populations: the free rays on the field, and T_c, the chance sub-cycle c is whole. Each is read
   * from the rules on the field, nothing from the rays:
   *   holds:  whole, every link of it meets alike and turns back, and lands on its own ways (subCycles checks the landing); at
   *           the meeting its links are given the joint of the two branches, T (H_r H_o / T) + (1 - T) (F_r F_o / (1 - T)), where
   *           H is the whole branch's + at an end (T, in the charges the end holds) and F = A - H the free part.
   *   breaks: where a − ray from outside lands on one of its ways in the move: the move run on the free part alone (its own +
   *           taken off, state put back after) says how much − lands on each way, q_w; it stays whole with prod (1 - q_w). A
   *           link parted (across changed) ends it.
   *   forms:  where every way of it is lit + in the free part: prod over its ways of (A_w - T) / (1 - T), at the tick's end.
   */
  private closure(when: 'before' | 'end') {
    const sp = this.species, acr = this.world.of.across, T = this.whole, subs = this.subs
    const cls = sp.map(x => (x.kind.polarity ?? 0) > 0 ? (x.kind.charge ?? 0) + 1 : -1), neg = sp.map(x => (x.kind.polarity ?? 0) < 0)
    const plus = (r: number) => { const a = [0, 0, 0]; for (let i = 0; i < sp.length; i++) if (cls[i] >= 0) a[cls[i]] += this.of[sp[i].name][r]; return a }
    const all = (a: number[]) => a[0] + a[1] + a[2]
    for (let k = 0; k < subs.length; k++) if (T[k] >= 0 && subs[k].links.some(([r, o]) => acr[r] !== o)) T[k] = -1
    const t = this.tables.find(x => x.rule === this.pass)
    if (when === 'before' && t?.does === 'meet') {
      const cv = PAIRS.map(k => this.of[`pair_${k}`])
      for (let k = 0; k < subs.length; k++) { for (const w of subs[k].ways) for (const v of cv) v[w] = 0
        const z = T[k]; if (!(z > 1e-12)) continue
        for (const [r, o] of subs[k].links) for (const [x, y] of [[r, o], [o, r]]) {
          const Ax = plus(x), Ay = plus(y), sx = all(Ax), sy = all(Ay), Hx = Ax.map(v => sx > 0 ? z * v / sx : 0), Hy = Ay.map(v => sy > 0 ? z * v / sy : 0)
          for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) cv[a * 3 + b][x] = Hx[a] * Hy[b] / z + (1 - z > 1e-9 ? (Ax[a] - Hx[a]) * (Ay[b] - Hy[b]) / (1 - z) : 0) - Ax[a] * Ay[b] } } }
    if (when === 'before' && t?.does === 'move' && subs.some((_, k) => T[k] > 0)) {
      const saved = this.save()
      for (let k = 0; k < subs.length; k++) if (T[k] > 0) for (const w of subs[k].ways) { const a = all(plus(w)), keep = a > 0 ? Math.max(0, 1 - T[k] / a) : 1; for (let i = 0; i < sp.length; i++) if (cls[i] >= 0) this.of[sp[i].name][w] *= keep }
      for (const k of this.kernels) if (k.rule === this.pass) k.run()
      this.landed = subs.map((c, k) => T[k] > 0 ? c.ways.map(w => { let v = 0; for (let i = 0; i < sp.length; i++) if (neg[i]) v += this.of[sp[i].name][w]; return Math.min(1, Math.max(0, v)) }) : null)
      this.load(saved) }
    if (when === 'end') {
      for (let k = 0; k < subs.length; k++) { if (T[k] < 0) continue
        // it stays whole by what lands on it; only the branch that was not whole can become whole (one that broke this tick
        // is not free rays that met whole)
        const q = this.landed?.[k], stay = q ? q.reduce((a, v) => a * (1 - v), 1) : 1, z = T[k]
        const A = subs[k].ways.map(w => all(plus(w))), form = 1 - z > 1e-9 ? A.reduce((a, v) => a * Math.min(1, Math.max(0, (v - z) / (1 - z))), 1) : 0
        T[k] = Math.min(z * stay + (1 - z) * form, ...A) }
      this.landed = null }
  }
  run(ticks = 1) { for (const to = this.tick + ticks; this.tick < to;) this.step() }
  /** How many rays there are, on average. */
  count() { let a = 0; for (const s of this.species) for (const x of this.of[s.name]) a += x; return a }
  save(): FieldState { return { tick: this.tick, pass: this.pass, state: this.world.state.slice(), reals: this.reals.slice(), ...(this.twin ? { twin: this.twin.save() } : {}) } }
  load(s: FieldState) {
    if (s.reals?.length !== this.reals.length) throw new Error('That is another field\'s'); this.world.state.set(s.state); this.reals.set(s.reals); this.tick = this.world.tick = s.tick; this.pass = s.pass
    if (this.twin) { if (s.twin) this.twin.load(s.twin); else { this.twin = new Field(new World(this.twin.setup)); while (this.twin.tick < s.tick || this.twin.pass < s.pass) this.twin.step() } }
  }
}
/** Written so that it is a number with something after the point, whatever it is. */
const num = (x: number) => Number.isInteger(x) ? `real(${x})` : x < 1e-6 ? 'real(0)' : String(x)
export { equation }

/** How far a point's mix moves toward its target in one pass of /t, under each reading of it (Readings.trades): measured on the rays,
 * the refraction audit 2026-12-27 (_todo_ there: refraction/scripts). As written every trade is made, so the mix goes all the way. */
const TRADE_SHARE: Record<string, number> = { 'every match': 1, 'one a point': .452, 'a ray once': .866, 'head-on': 1, 'one a point, head-on': .748, 'one try a point': .0122 }
/** λ_N + (1 − λ_N)/N for N = 0..W: what a ray keeps of its heading through one pass of the trades at a point of N rays (see Field). */
const KEEPS = new Map<string, Float32Array>()
function keeps(s: { W: number, WAYS?: number, offset: Int32Array, extra: boolean }): Float32Array {
  // on a space with joins, λ_N over the lattice's own ways (point 0's offsets are the lattice's), sized for all W
  const WL = s.extra ? s.WAYS! : s.W, id = `${s.W}:${WL}:${Array.from(s.offset.subarray(0, WL * 3)).join(',')}`, had = KEEPS.get(id); if (had) return had
  const W = WL, T = tradesOf(s), NT = T.length, TF = Int32Array.from(T.flat()), gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a, O = Int32Array.from(s.offset.subarray(0, W * 3))
  const strides = Array.from({ length: NT }, (_, k) => k + 1).filter(k => gcd(k, NT) === 1).filter((_, i, all) => i % Math.max(1, Math.floor(all.length / 8)) === 0).slice(0, 8), SN = strides.length, ST = Int32Array.from(strides)
  // the coin is xorshift32 on h (h ^= h << 13; h ^= h >>> 17; h ^= h << 5), read as (h >>> 0) / 2^32: written out where it is drawn
  let h = 0x2545f491
  const out = new Float32Array(s.W + 1).fill(1), at = new Int32Array(W), from = new Int32Array(W), all = Int32Array.from({ length: W }, (_, d) => d)
  for (let N = 2; N < W - 1 && NT; N++) { let up = 0, down = 0
    for (let k = 0; k < 4000; k++) {
      for (let i = W - 1; i > 0; i--) { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; const j = Math.floor((h >>> 0) / 4294967296 * (i + 1)), x = all[i]; all[i] = all[j]; all[j] = x }
      at.fill(-1); for (let i = 0; i < N; i++) { at[all[i]] = i; from[i] = all[i] }
      h ^= h << 13; h ^= h >>> 17; h ^= h << 5; const off = Math.floor((h >>> 0) / 4294967296 * NT)
      h ^= h << 13; h ^= h >>> 17; h ^= h << 5; const pick = Math.floor((h >>> 0) / 4294967296 * SN * 2), st = ST[pick % SN], back = pick >= SN
      for (let j = 0, at_ = off % NT; j < NT; j++, at_ = at_ + st >= NT ? at_ + st - NT : at_ + st) { const q = back ? NT - 1 - at_ : at_; h ^= h << 13; h ^= h >>> 17; h ^= h << 5; if (h >= 0) continue; const a = TF[q * 4], b = TF[q * 4 + 1], e = TF[q * 4 + 2], f = TF[q * 4 + 3]
        if (at[a] >= 0 && at[b] >= 0 && at[e] < 0 && at[f] < 0) { at[e] = at[a]; at[f] = at[b]; at[a] = at[b] = -1 } else if (at[a] < 0 && at[b] < 0 && at[e] >= 0 && at[f] >= 0) { at[a] = at[e]; at[b] = at[f]; at[e] = at[f] = -1 } }
      for (let d = 0; d < W; d++) if (at[d] >= 0) for (let i = 0; i < 3; i++) up += O[d * 3 + i] * O[from[at[d]] * 3 + i]
      for (let i = 0; i < N; i++) for (let x = 0; x < 3; x++) down += O[from[i] * 3 + x] ** 2 }
    const l = down ? up / down : 1; out[N] = l + (1 - l) / N }
  KEEPS.set(id, out); return out
}

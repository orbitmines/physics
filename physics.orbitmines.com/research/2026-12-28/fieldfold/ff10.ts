// JS prototype of the two-phase field (as Field.two() has it) plus creation-history tags: for each point, the field along its own lines
// conditioned on its last creation k ticks ago, run on the same tables (Reading.phases). TAGS=0 is two() as written.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { phases } = await import(join(here, 'physics/Reading.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const TH = process.env.TH ?? 'G', th = read.theory(readFileSync(join(here, 'physics/theories', `${TH}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), TT = +(process.env.T ?? 300), KM = +(process.env.TAGS ?? 4), D = +(process.env.D ?? 4)
// BODY (ff10): a fixed one-point body at '0,0,0' sending at bright BODY on each way (BODY=0: a dark body, a source that sends nothing)
const BODY = process.env.BODY, sources = BODY !== undefined ? [{ name: 'A', points: { at: ['0,0,0'] }, bright: BODY }] : []
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } } as any)
const { P, W, across, opposite } = w.space, t = phases(th, AS_WRITTEN), K = t.kinds.length, K1 = K + 1
const there = w.of.there, src = w.of.source
const first = (x: number, y: number, u: number) => { let v = 0; for (let z = 0; z <= K; z++) v += t.edge[x][y][u * K1 + z]; return v }
const second = (x: number, y: number, v: number) => { let s = 0; for (let u = 0; u <= K; u++) s += t.edge[x][y][u * K1 + v]; return s }
// a cell is K reals (kind 1..K); dark = 1 - sum
let f = new Float64Array(P * W * K)
for (let n = 0; n < P; n++) for (let d = 0; d < W; d++) for (let k = 0; k < K; k++) f[(n * W + d) * K + k] = .2 / K
const sum = (a: Float64Array, c: number) => { let s = 0; for (let k = 0; k < K; k++) s += a[c * K + k]; return s }
// E on one edge, ends (a at cell i of A, b at cell j of B): writes the new kinds into A' and B'
const edgeE = (A: Float64Array, i: number, B: Float64Array, j: number, A2: Float64Array, i2: number, B2: Float64Array | null, j2: number) => {
  const p = [1 - sum(A, i)], q = [1 - sum(B, j)]; for (let k = 0; k < K; k++) { p.push(A[i * K + k]); q.push(B[j * K + k]) }
  for (let u = 1; u <= K; u++) { let v = 0; for (let x = 0; x <= K; x++) for (let y = 0; y <= K; y++) v += p[x] * q[y] * first(x, y, u); A2[i2 * K + u - 1] = v }
  if (B2) for (let u = 1; u <= K; u++) { let v = 0; for (let x = 0; x <= K; x++) for (let y = 0; y <= K; y++) v += p[x] * q[y] * second(x, y, u); B2[j2 * K + u - 1] = v }
}
const routeInto = (src_: Float64Array, i: number, dst: Float64Array, j: number, add = 0) => { for (let jj = 0; jj < K; jj++) { let v = 0; for (let k = 0; k < K; k++) v += src_[i * K + k] * t.route[k][jj]; dst[j * K + jj] = add ? dst[j * K + jj] + v : v } }
const lights = (r: number) => { const z = opposite[r], ok = across[r] >= 0 && there[Math.floor(across[r] / W)] === 1, oz = z !== r && across[z] >= 0 && there[Math.floor(across[z] / W)] === 1; return ok ? (oz ? t.pair : t.lone) : null }
// the lines of a point: per direction d, cells o_0..o_D (heading out) and i_1..i_D (heading in): index list, -1 where the line ends
const NC = W * (2 * D + 1), lineOf = new Int32Array(P * NC).fill(-1)
for (let n = 0; n < P; n++) for (let d = 0; d < W; d++) { let o = n * W + d; const base = n * NC + d * (2 * D + 1); lineOf[base] = o
  for (let j = 1; j <= D; j++) { const i = across[o]; if (i < 0) break; lineOf[base + 2 * j - 1] = i; const o2 = opposite[i]; if (o2 === i) break; lineOf[base + 2 * j] = o2; o = o2 } }
// tags: per point, age k = 1..KM: weight c[k][n], cells tag[k][n*NC*K ...]
const c = Array.from({ length: KM + 2 }, () => new Float64Array(P)), tag = Array.from({ length: KM + 2 }, () => new Float64Array(P * NC * K))
const scratch = new Float64Array(NC * K), sc2 = new Float64Array(NC * K)
const dark = new Float64Array(P), nb = new Float64Array(P), tE0 = Array.from({ length: KM + 2 }, () => new Float64Array(P * NC * K)), MIXB = process.env.MIXB !== '0'
const tagE = (T: Float64Array, n: number, glob: Float64Array, condFirst: boolean) => {
  // in place: E on each direction's edges; edge j: (o_j, i_{j+1}); the last edge reads the global i_{D+1}
  const off = n * NC
  for (let d = 0; d < W; d++) { const b = d * (2 * D + 1)
    for (let j = 0; j < D + 1; j++) { const oc = lineOf[off + b + 2 * j]; if (oc < 0) break; const ic = j < D ? lineOf[off + b + 2 * j + 1] : -1
      const oIdx = off + b + 2 * j, iIdx = off + b + 2 * j + 1
      if (ic >= 0) { // both in the copy
        if (j === 0 && condFirst) { // condition: n's end dark after E
          const p = [1 - sum(T, oIdx)], q = [1 - sum(T, iIdx)]; for (let k = 0; k < K; k++) { p.push(T[oIdx * K + k]); q.push(T[iIdx * K + k]) }
          let Z = 0; const vv = new Array(K1).fill(0); for (let x = 0; x <= K; x++) for (let y = 0; y <= K; y++) for (let v = 0; v <= K; v++) { const pr = p[x] * q[y] * t.edge[x][y][0 * K1 + v]; Z += pr; vv[v] += pr }
          for (let k = 0; k < K; k++) { T[oIdx * K + k] = 0; T[iIdx * K + k] = Z > 0 ? vv[k + 1] / Z : 0 }
        } else { edgeE(T, oIdx, T, iIdx, sc2, 0, sc2, 1); for (let k = 0; k < K; k++) { T[oIdx * K + k] = sc2[k]; T[iIdx * K + k] = sc2[K + k] } }
      } else { const g = across[oc]; if (g < 0) { for (let k = 0; k < K; k++) T[oIdx * K + k] = 0 } else { edgeE(T, oIdx, glob, g, sc2, 0, null, 0); for (let k = 0; k < K; k++) T[oIdx * K + k] = sc2[k] } }
    } }
}
// /t at a point standing alone (Tick.ts: a hub's points do not trade): every match made, so a point's rays are spread over every way
// of holding N of them heading P alike (Field.ts, the maxent spread). Taken to first order about the field's own spread at the point:
// a tag's cells that differ from the field's by D_c move to D'_e = w_e phi_e . M^-1 sum_c D_c phi_c, w = rho(1 - rho), phi = (1, o).
const { tradesOf } = await import(join(here, 'physics/World.ts'))
// keep_N (Field.ts keeps(), run on the rays' own trade loop): what a ray keeps of its heading through one pass of /t at a point of N rays
function keeps(s: { W: number, WAYS?: number, offset: Int32Array, extra: boolean }): Float32Array {
  // on a space with joins, λ_N over the lattice's own ways (point 0's offsets are the lattice's), sized for all W
  const WL = s.extra ? s.WAYS! : s.W, id = `${s.W}:${WL}:${Array.from(s.offset.subarray(0, WL * 3)).join(',')}`, had = null as any; void had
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
  return out
}

const KEEP = keeps(w.space as any), KEEPMODE = process.env.KEEPMODE ?? 'keep'
console.log('keep_N', Array.from(KEEP).slice(0, 8).map(x => x.toFixed(3)).join(' '))
const keepAt = (x: number) => { let N = 0, live = 0; for (let d = 0; d < W; d++) if (across[x * W + d] >= 0) { live++; N += sum(gR, x * W + d) } const rho = Math.min(.999, Math.max(1e-6, N / Math.max(1, live)))
  let pk = Math.pow(1 - rho, live - 1), v = 0; for (let k = 0; k < live; k++) { v += pk * KEEP[Math.min(KEEP.length - 1, k + 1)]; pk = pk * (live - 1 - k) / (k + 1) * rho / (1 - rho) } return v }
const TRADE = process.env.TRADE !== '0', gR = new Float64Array(P * W), Minv = new Float64Array(P * 16), off3 = w.space.offset
const inv4 = (m: number[], out: Float64Array, at: number) => { // Gauss-Jordan on a 4x4 symmetric positive matrix
  const a = m.slice(), b = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
  for (let c = 0; c < 4; c++) { let p = a[c * 4 + c]; if (Math.abs(p) < 1e-12) p = 1e-12; for (let k = 0; k < 4; k++) { a[c * 4 + k] /= p; b[c * 4 + k] /= p }
    for (let r = 0; r < 4; r++) if (r !== c) { const q = a[r * 4 + c]; for (let k = 0; k < 4; k++) { a[r * 4 + k] -= q * a[c * 4 + k]; b[r * 4 + k] -= q * b[c * 4 + k] } } }
  for (let k = 0; k < 16; k++) out[at + k] = b[k] }
const phiE = (d: number, i: number) => i === 0 ? 1 : off3[d * 3 + i - 1]
const tradeSetup = () => { for (let x = 0; x < P; x++) { const m = new Array(16).fill(0); for (let d = 0; d < W; d++) { const r = x * W + d; if (across[r] < 0) continue; const rho = Math.min(1, Math.max(0, sum(gR, r))), wt = Math.max(1e-6, rho * (1 - rho)); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) m[i * 4 + k] += wt * phiE(d, i) * phiE(d, k) } inv4(m, Minv, x * 16) } }
const singleW = (x: number) => HUB && process.env.TW === 'single' ? singleOf(x) : 1 // since 6ebdc272 a hub's members trade on their out-ways too
// the cells cs (way numbers at x) of a tag, routed values vals (K each), moved by the trade toward the field's, in place
const tradeTag = (x: number, cs: number[], vals: Float64Array, at: number[]) => {
  const sw = singleW(x); if (!TRADE || sw < 1e-9) return
  if (KEEPMODE === 'keep') { const kp = keepAt(x); for (let i = 0; i < cs.length; i++) { let v = 0; for (let k = 0; k < K; k++) v += vals[at[i] + k]; const bg = sum(gR, cs[i]), want = Math.min(1, Math.max(0, bg + (v - bg) * ((1 - sw) + sw * kp))), sc = v > 1e-12 ? want / v : 0
      if (v > 1e-12) for (let k = 0; k < K; k++) vals[at[i] + k] *= sc; else for (let k = 0; k < K; k++) vals[at[i] + k] = want / K } return }
  const g = [0, 0, 0, 0], dl: number[] = []; for (let i = 0; i < cs.length; i++) { let v = 0; for (let k = 0; k < K; k++) v += vals[at[i] + k]; const dd = v - sum(gR, cs[i]); dl.push(dd); const d = cs[i] - x * W; for (let q = 0; q < 4; q++) g[q] += dd * phiE(d, q) }
  const y = [0, 0, 0, 0]; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) y[i] += Minv[x * 16 + i * 4 + k] * g[k]
  for (let i = 0; i < cs.length; i++) { const r = cs[i], d = r - x * W, rho = Math.min(1, Math.max(0, sum(gR, r))), wt = Math.max(1e-6, rho * (1 - rho)); let v2 = 0; for (let q = 0; q < 4; q++) v2 += wt * phiE(d, q) * y[q]
    const now = dl[i] + sum(gR, r), want = Math.min(1, Math.max(0, sum(gR, r) + (1 - sw) * dl[i] + sw * v2)), sc = now > 1e-12 ? want / now : 0
    if (now > 1e-12) for (let k = 0; k < K; k++) vals[at[i] + k] *= sc; else for (let k = 0; k < K; k++) vals[at[i] + k] = want / K } }
const tagP = (T: Float64Array, n: number, made: boolean) => {
  const off = n * NC
  // at the far points: i_j <-> o_j swap through route, plus the global creation there
  for (let d = 0; d < W; d++) { const b = d * (2 * D + 1)
    for (let j = 1; j <= D; j++) { const ic = lineOf[off + b + 2 * j - 1], oc = lineOf[off + b + 2 * j]; if (ic < 0) break
      const iI = off + b + 2 * j - 1, oI = off + b + 2 * j, x = Math.floor(ic / W)
      if (oc < 0) { for (let k = 0; k < K; k++) T[iI * K + k] = 0; continue }
      for (let k = 0; k < K * 2; k++) scratch[k] = 0
      routeInto(T, iI, scratch, 0); routeInto(T, oI, scratch, 1); tradeTag(x, [oc, ic], scratch, [0, K])
      const lo = lights(oc), li = lights(ic)
      for (let k = 0; k < K; k++) { T[oI * K + k] = Math.min(1, scratch[k] + (lo ? dark[x] * lo[k + 1] : 0)); T[iI * K + k] = Math.min(1, scratch[K + k] + (li ? dark[x] * li[k + 1] : 0)) } } }
  // at n: each arrival on along its line (cell w -> opposite[w]), or n lights its lines
  for (let d = 0; d < W; d++) { const r = n * W + d; scratch.subarray(d * K, d * K + K).set(T.subarray((off + d * (2 * D + 1)) * K, (off + d * (2 * D + 1)) * K + K)) }
  for (let d = 0; d < W; d++) { const r = n * W + d, z = opposite[r] - n * W, idx = off + d * (2 * D + 1); const lo = lights(r)
    for (let k = 0; k < K; k++) T[idx * K + k] = made ? (lo ? lo[k + 1] : 0) : 0
    if (!made) { let s = 0; for (let jj = 0; jj < K; jj++) { let v = 0; for (let k = 0; k < K; k++) v += scratch[z * K + k] * t.route[k][jj]; T[idx * K + jj] = v } } }
  if (!made && TRADE) { const cs: number[] = [], at: number[] = []; for (let d = 0; d < W; d++) if (across[n * W + d] >= 0) { cs.push(n * W + d); at.push(d * K) } for (let d = 0; d < W; d++) { const idx = off + d * (2 * D + 1); for (let k = 0; k < K; k++) sc2[d * K + k] = T[idx * K + k] } tradeTag(n, cs, sc2, at); for (let d = 0; d < W; d++) { const idx = off + d * (2 * D + 1); for (let k = 0; k < K; k++) T[idx * K + k] = sc2[d * K + k] } }
}
const quietOf = (T: Float64Array, n: number, at: 'start' | 'after', acc: { nb: number, arr: number }) => { void T; void n; void at; void acc }
// DIAGNOSTIC (CORR): the rays' measured quiet over the product of its own age bucket's marginals (vs10.ts, Gnf), put on the field's
// quiet: if the field then lands on the rays' rho, the age tags plus the pairs inside a point's 48 cells are all that is missing
const CORR = (process.env.CORR ?? '').split(',').filter(Boolean).map(Number), CF = [1, ...CORR.slice(0, -1)], CFR = CORR.length ? CORR.at(-1)! : 1
const PAIRW = +(process.env.PAIRW ?? 0), pw = new Float64Array(P).fill(1) // 1: the rest only, 2: the tags too
// PAIRJ: a pair layer on creation ages. Per pair of neighbouring points, the joint of their ages J[a][b] (a, b = 0..KM-1 the tags'
// ages, KM the rest). A point's quiet at age a then reads each neighbour's two cells (PAIRW's) by the neighbour's age given its own,
// and adjacent neighbours' ages go together by their own pair's J (a second-order cumulant over the neighbour pairs). J moves as
// the two points make rays: each point's chance to make at (a, b) is its quiet at a with that neighbour's factor read at b.
const PAIRJ = +(process.env.PAIRJ ?? 0), AG = KM + 1, FSEL = +(process.env.FSEL ?? 0), offH = new Float64Array(P)
const slot0 = new Int32Array(P + 1), slotM: number[] = [], slotWays: number[][] = []
const pairIx = new Map<number, number>(); let NPAIR = 0
const HUB = process.env.HUB !== '0', phi = new Float64Array(P * W), mu = new Float64Array(P * W).fill(1), mu2 = new Float64Array(P * W), Mf = new Float64Array(P * W), Qh = new Float64Array(P), Sz = new Float64Array(P)
const nbr = Array.from({ length: P }, (_, n) => { const m = new Map<number, number[]>(); for (let d = 0; d < W; d++) { const o = across[n * W + d]; if (o >= 0) { const y = Math.floor(o / W); (m.get(y) ?? m.set(y, []).get(y)!).push(n * W + d) } } return m })
const mem = new Float64Array(P)
// ROOTS (ff10): a point's role carried as its own variable: hs[0][n] = P(n stands alone), hs[k][n] = P(n is a root holding k members)
// (KS = k or more). A fold of hubs sized a and b makes one root holding a + b + 1, the other end a member (the edge's flip, half each);
// a hand-back takes members off a root (each member alone by its own chance, one by the root's own events), and a root left with
// none stands alone. single and root are read off it, not off phi as if a point's inner edges were independent.
const ROOTS = +(process.env.ROOTS ?? 0), RSEL = +(process.env.RSEL ?? 0), PICK = process.env.PICK !== '0', KS = +(process.env.KS ?? 24)
const hs = Array.from({ length: KS + 1 }, (_, k) => new Float64Array(P).fill(k === 0 ? 1 : 0)), dH = Array.from({ length: KS + 1 }, () => new Float64Array(P))
// UNFOLD (twophase 84a27718): a, as adopted - a quiet root hands back its newest member with no ray on it (none, nothing goes back), and
// quiet members hand themselves back; b - a root hands back nothing, only quiet members return themselves (hub quiet or not)
const UNFOLD = process.env.UNFOLD ?? 'a'
// UNFOLD=m1 (critic W62 M1, unfolds: 'whole hub'): /2's Vertex{neutral} is the whole hub - nothing in a hub unfolds or creates while any
// member carries a ray or is blocked; a wholly quiet hub's root creates and hands back its newest member. OCC=line (W62 M2): a ray routed
// through a hub occupies every member on its line, so a member's (and the root's) inner ways count as carrying, at the line's density.
const OCC = process.env.OCC ?? 'ways', qr1 = new Float64Array(P), pm1 = new Float64Array(P)
const ROOTA = +(process.env.ROOTA ?? 0), pR = new Float64Array(P), qaR = new Float64Array(P), qhR = new Float64Array(P)
const Vs = new Float64Array(P * W).fill(1), etaM = new Float64Array(P), rhoR = new Float64Array(P)
for (let n = 0; n < P; n++) { slot0[n] = slotM.length; for (const [m, ws] of nbr[n]) { slotM.push(m); slotWays.push(ws); if (m > n && !pairIx.has(n * P + m)) pairIx.set(n * P + m, NPAIR++) } } slot0[P] = slotM.length
const NS = slotM.length, dS = new Float64Array(NS * AG), prS = new Float64Array(NS), FS = new Float64Array(NS * AG), J = new Float64Array(NPAIR * AG * AG), J2 = new Float64Array(NPAIR * AG * AG)
const Gq = new Float64Array(P * AG), corrQ = new Float64Array(P).fill(1), Qa = new Float64Array(P * AG); let Jinit = false, commons: Map<number, [number, number, number][]> | null = null; const COMMON = process.env.COMMON !== '0'
const ageW = (x: number, i: number) => { if (i < KM) return c[i + 1][x]; let v = 1; for (let k = 1; k <= KM; k++) v -= c[k][x]; return Math.max(0, v) }
// J of (n, m) as n's age a, m's age b, whichever way the pair is stored
const Jat = (n: number, m: number, a: number, b: number) => n < m ? J[(pairIx.get(n * P + m)! * AG + a) * AG + b] : J[(pairIx.get(m * P + n)! * AG + b) * AG + a]
// the hub layer by kind of inner edge (pair-level, every parallel way alike): A[r] the pair of r inner with r's point the root and the
// other a member, B[r] inner with both members; phi = A[r] + A[across r] + B[r]
const qS = new Float64Array(P), qR = new Float64Array(P), qM = new Float64Array(P), hcl = new Float64Array(P)
const A = new Float64Array(P * W), B = new Float64Array(P * W), eta = new Float64Array(P), qMem = new Float64Array(P), qRoot = new Float64Array(P), noM = new Float64Array(P)
const phiAll = () => { for (let r = 0; r < P * W; r++) { const o = across[r]; phi[r] = o < 0 ? 0 : Math.min(1, A[r] + A[o] + B[r]) } }
const singleOf = (n: number) => { if (ROOTS) return hs[0][n]; let v = 1; for (const [, ws] of nbr[n]) v *= 1 - phi[ws[0]]; return v }
const rootOf = (n: number) => Math.max(0, 1 - mem[n] - singleOf(n))
const aOf = (n: number, ws: number[]) => Math.min(1, A[ws[0]] / Math.max(1e-9, 1 - mem[n]))
const gl = (l: number) => l > 1e-9 ? (1 - Math.exp(-l)) / l : 1
const pc = new Float64Array(P * W * K)
let fE0 = new Float64Array(f.length), g = new Float64Array(f.length)
const out: number[] = []; let folds = 0, unf = 0, fstat = [0, 0, 0]
const ST: Record<string, number> = {}; const st = (k: string, v: number) => { ST[k] = (ST[k] ?? 0) + v }; const RD = +(process.env.RD ?? 50)
const hop0 = new Int32Array(P).fill(-1); if (BODY !== undefined) { const o = w.space.index('0,0,0'); hop0[o] = 0; let fr = [o]; while (fr.length) { const nx: number[] = []; for (const n of fr) for (let d = 0; d < W; d++) { const x = across[n * W + d]; if (x < 0) continue; const y = Math.floor(x / W); if (hop0[y] < 0) { hop0[y] = hop0[n] + 1; nx.push(y) } } fr = nx } }
const hopNow = (tick: number) => { const z = [0, 0, 0, 0, 0, 0, 0], c_ = [0, 0, 0, 0, 0, 0, 0]; for (let n = 0; n < P; n++) if (hop0[n] >= 0 && hop0[n] < 7) { z[hop0[n]] += mem[n]; c_[hop0[n]]++ } console.log('  members by hop at t', tick, z.map((v, i) => c_[i] ? (v / c_[i]).toFixed(4) : '-').join(' ')) }
const PR = { held: new Float64Array(P), mem: new Float64Array(P), rho: new Float64Array(P), q: new Float64Array(P), fin: new Float64Array(P), out: new Float64Array(P), k: 0 }
for (let tick = 0; tick < TT; tick++) {
  const rdP = tick >= TT - RD; if (rdP) { PR.k++; for (let n = 0; n < P; n++) { PR.held[n] += 1 - singleOf(n); PR.mem[n] += mem[n]; let l = 0; for (let d = 0; d < W; d++) l += sum(f, n * W + d); PR.rho[n] += l } }
  fE0.set(f)
  const litN = (a: Float64Array) => { let v = 0; for (let r = 0; r < P * W; r++) if (across[r] >= 0) v += sum(a, r); return v }, L0 = litN(f)
  // E: block, then edges
  for (let n = 0; n < P; n++) { let v = 1; for (let d = 0; d < W; d++) { const o = across[n * W + d]; if (o >= 0) v *= Math.max(0, 1 - sum(f, opposite[o])) } nb[n] = v }
  // tags: E (their block read at E's start)
  const tq = Array.from({ length: KM + 1 }, () => new Float64Array(P)), tB = Array.from({ length: KM + 1 }, () => new Float64Array(P))
  for (let k = 1; k <= KM; k++) tE0[k].set(tag[k])
  for (let k = 1; k <= KM; k++) for (let n = 0; n < P; n++) if (c[k][n] > 1e-9) { const T = tag[k], off = n * NC; let v = 1; for (let d = 0; d < W; d++) { const ix = lineOf[off + d * (2 * D + 1) + 2]; if (ix >= 0) v *= Math.max(0, 1 - sum(T, off + d * (2 * D + 1) + 2)) } tB[k][n] = v; tagE(T, n, f, false) }
  if (HUB) for (let r = 0; r < P * W; r++) { const u = Math.max(1e-9, 1 - phi[r]); for (let k = 0; k < K; k++) pc[r * K + k] = Math.min(1, f[r * K + k] / u) }
  const fc = HUB ? pc : f
  for (let r = 0; r < P * W; r++) { const o = across[r]; if (o < 0) { for (let k = 0; k < K; k++) g[r * K + k] = 0; continue } edgeE(fc, r, fc, o, g, r, null, 0)
    if (HUB) { const u = 1 - phi[r]; for (let k = 0; k < K; k++) g[r * K + k] *= u; const p = [1 - sum(fc, r)], q = [1 - sum(fc, o)]; for (let k = 0; k < K; k++) { p.push(fc[r * K + k]); q.push(fc[o * K + k]) } let m = 0; for (let x = 0; x <= K; x++) for (let y = 0; y <= K; y++) m += p[x] * q[y] * t.fold[x][y]; Mf[r] = m } }
  ;[f, g] = [g, f]
  if (HUB) { // the folds at E's end: offers, each hub its best (mutual), no other edge between the two carrying, and the hubs merged
    const off = new Float64Array(P); for (let n = 0; n < P; n++) { let o = 0, sp = 0, sg = 1; for (let d = 0; d < W; d++) { const r = n * W + d; o += (1 - phi[r]) * Mf[r]; sp += phi[r]; sg *= 1 - phi[r] } Sz[n] = 1 + (sg < 1 - 1e-9 ? sp / (1 - sg) : 0) }
    for (let n = 0; n < P; n++) { let o = 0; for (let d = 0; d < W; d++) { const r = n * W + d, x = across[r]; if (x >= 0) o += (1 - phi[r]) * Mf[r] * (1 - mem[n]) * (1 - mem[Math.floor(x / W)]) } off[n] = o }
    const cnd = (r: number) => Math.min(1, sum(f, r) / Math.max(1e-9, 1 - phi[r])), carry = (r: number) => 1 - (1 - cnd(r)) * (1 - cnd(across[r]))
    const F = new Float64Array(P * W)
    // FSEL: a hub is one Vertex, so its offers are all its points' (n's own and each member's, by the chance it is n's)
    if (FSEL) for (let n = 0; n < P; n++) { let v = off[n]; for (const [x, wx] of nbr[n]) v += aOf(n, wx) * off[x]; offH[n] = v }
    // FSEL: what a fold says about the hubs that made it: a member x of n touching m is there only if no edge x-m carried (the veto),
    // and a member's offers make its hub's best less likely to be this one (the pick of small hubs); Bayes on each, given the fold
    const aSel = (n: number, m: number, x: number, wx: number[]) => { const a = aOf(n, wx); if (!FSEL || a < 1e-12) return a
      let p1 = 1; const ex = nbr[x].get(m); if (ex) for (const e of ex) p1 *= 1 - (1 - phi[e]) * carry(e)
      const lam = PICK ? Math.max(0, offH[n] - a * off[x]) : off[n], g0 = gl(lam), g1 = gl(PICK ? lam + off[x] : lam) * p1; return a * g1 / (a * g1 + (1 - a) * g0) }
    for (let r = 0; r < P * W; r++) { const o = across[r]; if (o < r) continue; const n = Math.floor(r / W), m = Math.floor(o / W), base = (1 - phi[r]) * Mf[r] * (1 - mem[n]) * (1 - mem[m]); if (base < 1e-12) continue
      let nc = 1; for (const e of nbr[n].get(m)!) if (e !== r) nc *= 1 - (1 - phi[e]) * carry(e)
      let vn = 1, vm = 1
      for (const [x, ws] of nbr[n]) { if (x === m) continue; const ex = nbr[x].get(m); if (!ex) continue; const pin = aOf(n, ws); for (const e of ex) vn *= 1 - pin * (1 - phi[e]) * carry(e) }
      for (const [x, ws] of nbr[m]) { if (x === n) continue; const ex = nbr[x].get(n); if (!ex) continue; const pin = aOf(m, ws); for (const e of ex) vm *= 1 - pin * (1 - phi[e]) * carry(e) }
      nc *= vn * vm; Vs[r] = vn; Vs[o] = vm
      if (process.env.XY !== '0') for (const [x, wx] of nbr[n]) { if (x === m) continue; const px = aOf(n, wx); if (px < 1e-6) continue; for (const [y, wy] of nbr[m]) { if (y === n || y === x) continue; const py = aOf(m, wy); if (py < 1e-6) continue; const ex = nbr[x].get(y); if (!ex) continue; for (const e of ex) nc *= 1 - px * py * (1 - phi[e]) * carry(e) } }
      const bodyF = src[n] >= 0 && src[m] >= 0 ? 0 : src[n] >= 0 || src[m] >= 0 ? .5 : 1
      F[r] = bodyF * base * (FSEL && PICK ? gl(Math.max(0, offH[n] + offH[m] - 2 * base)) : gl(Math.max(0, off[n] + off[m] - 2 * base))) * nc }
    // the merge: the fold pair's edges inner (the root either end, on the edge's flip), the folded hub's root edges become member-member,
    // each member beyond either end joined to the other end, and members beyond both ends joined to each other
    const dA = new Float64Array(P * W), dB = new Float64Array(P * W), dm = new Float64Array(P)
    const addA = (n: number, x: number, v: number) => { for (const r of nbr[n].get(x)!) dA[r] += v }
    const addB = (n: number, x: number, v: number) => { for (const r of nbr[n].get(x)!) { dB[r] += v; dB[across[r]] += v } }
    const Fe = (r: number) => F[Math.min(r, across[r])]
    const rd = tick >= TT - RD
    folds = 0
    for (let n = 0; n < P; n++) for (const [m, ws] of nbr[n]) { if (m <= n) continue; let Fp = 0; for (const r of ws) Fp += Fe(r); if (Fp < 1e-12) continue
      const wN = src[n] >= 0 ? 1 : src[m] >= 0 ? 0 : .5 // the chance n is the root of the fold (a body always is)
      folds += Fp; addA(n, m, Fp * wN); addA(m, n, Fp * (1 - wN)); dm[n] += Fp * (1 - wN); dm[m] += Fp * wN; if (rd) { PR.fin[n] += Fp * (1 - wN); PR.fin[m] += Fp * wN }
      if (ROOTS) { let vn = 0, vm = 0; for (const r of ws) { vn += Fe(r) * Vs[r]; vm += Fe(r) * Vs[across[r]] } vn /= Fp; vm /= Fp
        const wOf = (z: number, v: number) => { const sd = Math.max(1e-9, 1 - mem[z]), w0 = new Float64Array(KS + 1); let ab = 0; for (let k = 0; k <= KS; k++) { w0[k] = hs[k][z] / sd; ab += k * w0[k] }
          if (RSEL && ab > 1e-6) { let zz = 0; for (let k = 0; k <= KS; k++) { w0[k] *= Math.pow(Math.max(1e-12, v), k / ab); zz += w0[k] } for (let k = 0; k <= KS; k++) w0[k] /= Math.max(1e-15, zz) } else { let zz = 0; for (let k = 0; k <= KS; k++) zz += w0[k]; for (let k = 0; k <= KS; k++) w0[k] /= Math.max(1e-15, zz) } return w0 }
        const wn = wOf(n, vn), wm = wOf(m, vm)
        for (let a = 0; a <= KS; a++) { dH[a][n] -= Fp * wn[a]; dH[a][m] -= Fp * wm[a] }
        for (let a = 0; a <= KS; a++) { if (wn[a] < 1e-12) continue; for (let b = 0; b <= KS; b++) { const v = Fp * wn[a] * wm[b]; if (v < 1e-15) continue; const cc = Math.min(KS, a + b + 1); dH[cc][n] += v * wN; dH[cc][m] += v * (1 - wN) } }
        if (rd) { let an = 0, am = 0; for (let a = 0; a <= KS; a++) { an += a * wn[a]; am += a * wm[a] } st('fold:size-sum', Fp * (an + am)); st('fold:single-single', Fp * wn[0] * wm[0]) } }
      if (rd) { st('folds', Fp); st('new:root-root', Fp * ws.length) }
      const ax = new Map<number, number>(), by = new Map<number, number>()
      for (const [x, wx] of nbr[n]) { if (x === m) continue; const a = aSel(n, m, x, wx); if (a < 1e-12) continue; ax.set(x, a)
        addA(n, x, -Fp * (1 - wN) * a); addB(n, x, Fp * (1 - wN) * a); const ex = nbr[x].get(m); if (ex) { addA(m, x, Fp * (1 - wN) * a); addB(x, m, Fp * (1 - wN) * a); if (rd) st('new:one-hop', Fp * a * ex.length) } }
      for (const [y, wy] of nbr[m]) { if (y === n) continue; const b = aSel(m, n, y, wy); if (b < 1e-12) continue; by.set(y, b)
        addA(m, y, -Fp * wN * b); addB(m, y, Fp * wN * b); const ey = nbr[y].get(n); if (ey) { addA(n, y, Fp * wN * b); addB(y, n, Fp * wN * b); if (rd) st('new:one-hop', Fp * b * ey.length) } }
      for (const [x, a] of ax) for (const [y, b] of by) { if (x === y) continue; const exy = nbr[x].get(y); if (exy) { addB(x, y, Fp * a * b); if (rd) st('new:mem-mem', Fp * a * b * exy.length) } } }
    for (let r = 0; r < P * W; r++) { A[r] = Math.max(0, A[r] + dA[r]); B[r] = Math.max(0, B[r] + dB[r]) }
    for (let n = 0; n < P; n++) mem[n] = Math.min(1, mem[n] + dm[n])
    if (ROOTS) for (let n = 0; n < P; n++) { let z = 0; for (let k = 0; k <= KS; k++) { hs[k][n] = Math.max(0, hs[k][n] + dH[k][n]); dH[k][n] = 0; z += hs[k][n] } const want = 1 - mem[n]; if (z > 1e-12) for (let k = 0; k <= KS; k++) hs[k][n] *= want / z }
    phiAll()
  }
  // PAIRW: each way's two cells of a point's 48 (the arrival from neighbour m after E, and m's block cell a step on at the start) are
  // m's two ends of one line, so they go together by m's own creation age: read them off m's tags (a mixture over m's ages, the
  // cells independent within an age) and not as a product of the field's marginals. pw[n] is that per-way joint over the product.
  if (PAIRW && KM) { for (let n = 0; n < P; n++) { let v = 1; for (let d = 0; d < W; d++) { const r = n * W + d, x = across[r]; if (x < 0) continue
      const m = Math.floor(x / W), dm = x - m * W, z = opposite[x] - m * W, offm = m * NC, ai = offm + dm * (2 * D + 1) + 1, bi = offm + z * (2 * D + 1)
      const aBar = Math.min(1, sum(f, r)), bBar = z + m * W === x ? 0 : Math.min(1, sum(fE0, m * W + z)); let ct = 0, ta = 0, tb = 0, mix = 0
      for (let k = 1; k <= KM; k++) { const ck = c[k][m]; if (ck < 1e-9) continue; const ak = Math.min(1, sum(tag[k], ai)), bk = bBar ? Math.min(1, sum(tE0[k], bi)) : 0; ct += ck; ta += ck * ak; tb += ck * bk; mix += ck * (1 - ak) * (1 - bk) }
      const cr = 1 - ct; if (cr > 1e-6) { const ar = Math.min(1, Math.max(0, (aBar - ta) / cr)), br = Math.min(1, Math.max(0, (bBar - tb) / cr)); mix += cr * (1 - ar) * (1 - br) }
      const pr = (1 - aBar) * (1 - bBar); if (pr > 1e-9) v *= mix / pr } pw[n] = v } }
  if (PAIRJ && KM) {
    if (!Jinit) { Jinit = true; for (const [key, i] of pairIx) { const n = Math.floor(key / P), m = key % P; for (let a = 0; a < AG; a++) for (let b = 0; b < AG; b++) J[(i * AG + a) * AG + b] = ageW(n, a) * ageW(m, b) } }
    for (let n = 0; n < P; n++) for (let j = slot0[n]; j < slot0[n + 1]; j++) { const m = slotM[j]; let pr = 1; for (let b = 0; b < AG; b++) dS[j * AG + b] = 1
      for (const r of slotWays[j]) { const x = across[r], dm = x - m * W, z = opposite[x] - m * W, offm = m * NC, ai = offm + dm * (2 * D + 1) + 1, bi = offm + z * (2 * D + 1)
        const aBar = Math.min(1, sum(f, r)), bBar = z + m * W === x ? 0 : Math.min(1, sum(fE0, m * W + z)); pr *= (1 - aBar) * (1 - bBar); let ct = 0, ta = 0, tb = 0
        for (let k = 1; k <= KM; k++) { const ck = c[k][m]; const ak = Math.min(1, sum(tag[k], ai)), bk = bBar ? Math.min(1, sum(tE0[k], bi)) : 0; dS[j * AG + k - 1] *= (1 - ak) * (1 - bk); ct += ck; ta += ck * ak; tb += ck * bk }
        const cr = 1 - ct, ar = cr > 1e-6 ? Math.min(1, Math.max(0, (aBar - ta) / cr)) : aBar, br = cr > 1e-6 ? Math.min(1, Math.max(0, (bBar - tb) / cr)) : bBar; dS[j * AG + KM] *= (1 - ar) * (1 - br) }
      prS[j] = pr }
    for (let n = 0; n < P; n++) { const wn = Array.from({ length: AG }, (_, a) => ageW(n, a))
      for (let a = 0; a < AG; a++) { let g = 1; for (let j = slot0[n]; j < slot0[n + 1]; j++) { const m = slotM[j]; let z = 0, F = 0; for (let b = 0; b < AG; b++) { const p = Jat(n, m, a, b); z += p; F += p * dS[j * AG + b] }
          F = z > 1e-12 ? F / z : (() => { let v = 0; for (let b = 0; b < AG; b++) v += ageW(m, b) * dS[j * AG + b]; return v })(); FS[j * AG + a] = F; if (prS[j] > 1e-9) g *= F / prS[j] } Gq[n * AG + a] = g }
      let cum = 0; if (PAIRJ > 1) for (let j = slot0[n]; j < slot0[n + 1]; j++) for (let l = j + 1; l < slot0[n + 1]; l++) { const m = slotM[j], u = slotM[l]; if (m === u || !pairIx.has(Math.min(m, u) * P + Math.max(m, u))) continue
        let E1 = 0, E2 = 0, X = 0; for (let b = 0; b < AG; b++) { E1 += ageW(m, b) * dS[j * AG + b]; E2 += ageW(u, b) * dS[l * AG + b] } for (let b = 0; b < AG; b++) for (let e = 0; e < AG; e++) X += Jat(m, u, b, e) * dS[j * AG + b] * dS[l * AG + e]
        if (E1 * E2 > 1e-12) cum += (X - E1 * E2) / (E1 * E2) } corrQ[n] = Math.exp(cum); void wn }
  }
  // P: the quiet, mixed over the tags
  let cs = 0
  for (let n = 0; n < P; n++) { if (!(there[n] === 1 && src[n] < 0)) { dark[n] = 0; continue }
    let none = 1; for (let d = 0; d < W; d++) none *= Math.max(0, 1 - sum(f, n * W + d))
    if (!KM) { dark[n] = nb[n] * none; continue }
    let ct = 0, q = 0; for (let k = 1; k <= KM; k++) if (c[k][n] > 1e-9) { const T = tag[k], off = n * NC; let a = 1; for (let d = 0; d < W; d++) a *= Math.max(0, 1 - sum(T, off + d * (2 * D + 1))); tq[k][n] = Math.min(1, tB[k][n] * a * (CF[k] ?? 1) * (PAIRW > 1 ? pw[n] : 1) * (PAIRJ ? Gq[n * AG + k - 1] * corrQ[n] : 1)); ct += c[k][n]; q += c[k][n] * tq[k][n] }
    // the rest: the field's own cells with the tags' share taken off
    const cr = 1 - ct; let nbR = 1, arrR = 1, arrM = 1, arrRo = 1, arrS = 1
    if (cr > 1e-6) { for (let d = 0; d < W; d++) { const off = n * NC + d * (2 * D + 1)
      const o1 = lineOf[off + 2]; if (o1 >= 0) { let s = sum(fE0, o1); for (let k = 1; k <= KM; k++) if (c[k][n] > 1e-9) { /* tag's E-start o_1 is gone (E ran in place); use its block factor share */ } nbR *= 1 }
      let s = sum(f, n * W + d); for (let k = 1; k <= KM; k++) if (c[k][n] > 1e-9) s -= c[k][n] * sum(tag[k], off); arrR *= Math.max(0, 1 - Math.max(0, s / cr)); if (HUB) { const r = n * W + d, o = across[r], pr = Math.min(1, Math.max(0, s / cr) / Math.max(1e-9, 1 - phi[r])), im = o < 0 ? 0 : Math.min(1, (A[o] + B[r]) / Math.max(1e-9, mem[n])), ir = Math.min(1, A[r] / Math.max(1e-9, rootOf(n))); arrM *= 1 - (OCC === 'line' ? 1 : 1 - im) * pr; arrRo *= 1 - (OCC === 'line' ? 1 : 1 - ir) * pr; arrS *= 1 - pr } }
      // the block of the rest: nb's product with the tags' block factors taken off, per factor (a mean over the mixture)
      let nbm = nb[n]; let tb = 0; for (let k = 1; k <= KM; k++) tb += c[k][n] * tB[k][n]; nbR = Math.max(0, Math.min(1, (nbm - tb) / cr)) }
    if (PAIRW) nbR = Math.min(1, nbR * pw[n])
    if (PAIRJ) nbR = Math.min(1, nbR * Gq[n * AG + KM] * corrQ[n])
    qMem[n] = cr > 1e-6 ? nbR * arrM : 0; qRoot[n] = cr > 1e-6 ? nbR * arrRo : 0; noM[n] = cr > 1e-6 ? arrM : 0
    if (PAIRJ) { for (let k = 1; k <= KM; k++) Qa[n * AG + k - 1] = c[k][n] > 1e-9 ? tq[k][n] : 0; Qa[n * AG + KM] = Math.min(1, nbR * arrR) }
    if (!HUB) { dark[n] = q + cr * Math.min(1, nbR * arrR * CFR); cs += ct; continue }
    // by role: members are all in the rest (a member that makes rays is handed back); the tags' and the rest's other points split single : root
    const m = mem[n], Sg = singleOf(n), Ro = Math.max(0, 1 - m - Sg), fs = Sg + Ro > 1e-12 ? Sg / (Sg + Ro) : 1, nm = Math.max(0, 1 - m - ct)
    qS[n] = q * fs + nm * fs * nbR * arrS; qR[n] = q * (1 - fs) + nm * (1 - fs) * nbR * arrRo; qM[n] = m * nbR * arrM
    dark[n] = qS[n] + qR[n] + qM[n]; cs += ct }
  if (UNFOLD === 'm1' && HUB) { let gq = 0, gw = 0; for (let n = 0; n < P; n++) { gq += mem[n] * qMem[n]; gw += mem[n] } const gm = gw > 1e-12 ? gq / gw : 0
    for (let n = 0; n < P; n++) { qr1[n] = 0; pm1[n] = 0; if (!(there[n] === 1 && src[n] < 0)) continue; const R = rootOf(n); let sa = 0, sq = 0; for (const [y, wy] of nbr[n]) { const a = A[wy[0]]; sa += a; sq += a * qMem[y] } const pm = sa > 1e-9 ? sq / sa : gm
      let ph = 0; for (let k = 1; k <= KS; k++) ph += hs[k][n] * Math.pow(pm, k); qr1[n] = R > 1e-9 ? Math.min(1, qR[n] / R) : 0; pm1[n] = pm; qR[n] = qr1[n] * ph; qM[n] = 0; dark[n] = qS[n] + qR[n] + qM[n] } }
  if (tick >= TT - RD) for (let n = 0; n < P; n++) PR.q[n] += dark[n]
  const L1 = litN(f)
  if (HUB) { // a hub's quiet: messages along folded edges, each the chance the hub beyond is clear
    for (let it = 0; it < 4; it++) { for (let r = 0; r < P * W; r++) { const o = across[r]; if (o < 0 || phi[r] < 1e-9) { mu2[r] = 1; continue } const n = Math.floor(r / W), y = Math.floor(o / W); let v = 1
        for (let d = 0; d < W; d++) { const e = y * W + d, z = across[e]; if (z < 0 || Math.floor(z / W) === n) continue; v *= Math.max(0, (1 - phi[e] - sum(f, e)) + phi[e] * mu[e]) } mu2[r] = Math.min(1, v) } mu.set(mu2) }
    for (let n = 0; n < P; n++) { let h = 1; for (let d = 0; d < W; d++) { const r = n * W + d; if (across[r] >= 0) h *= (1 - phi[r]) + phi[r] * mu[r] } Qh[n] = dark[n] * h; hcl[n] = h } }
  // P: route and light
  if (!HUB) { for (let r = 0; r < P * W; r++) routeInto(f, opposite[r], g, r)
  gR.set(g); tradeSetup()
  for (let r = 0; r < P * W; r++) { const n = Math.floor(r / W), lo = lights(r); for (let k = 0; k < K; k++) g[r * K + k] = Math.min(1, Math.max(0, g[r * K + k] + (lo ? dark[n] * lo[k + 1] : 0))) } }
  else { // on along the line, through the hub's inner edges (a scan), and the lights of a quiet hub or of a quiet point on its own lines
    const tmp = new Float64Array(K)
    for (let r = 0; r < P * W; r++) { const n = Math.floor(r / W); for (let k = 0; k < K; k++) g[r * K + k] = 0; if (across[r] < 0) continue
      let z = opposite[r], wgt = 1; for (let s_ = 0; s_ < 8 && z >= 0; s_++) { routeInto(f, z, tmp, 0); for (let k = 0; k < K; k++) g[r * K + k] += wgt * tmp[k]; wgt *= phi[z]; if (wgt < 1e-9) break; const y = across[z]; if (y < 0) break; z = opposite[y] }
      for (let k = 0; k < K; k++) gR[r * K + k] = (1 - phi[r]) * g[r * K + k]
      const u = 1 - phi[r]; const lo = lights(r), z0 = opposite[r], o_ = across[r], oz = z0 !== r ? across[z0] : -1, m_ = mem[n], R_ = rootOf(n), hp = m_ + R_
        const outM = (x: number, ox: number) => ox < 0 ? 1 : 1 - Math.min(1, (A[ox] + B[x]) / Math.max(1e-9, m_)), outR = (x: number) => 1 - Math.min(1, A[x] / Math.max(1e-9, R_))
        const own = UNFOLD === 'm1' ? qS[n] + qR[n] * (1 - Math.min(1, phi[r] / Math.max(1e-9, hp))) : qS[n] + (qR[n] * outR(r) * (z0 !== r ? outR(z0) : 1) + qM[n] * outM(r, o_) * (z0 !== r ? outM(z0, oz) : 1)) * (1 - hcl[n]) + (qR[n] + qM[n]) * hcl[n] * (1 - Math.min(1, phi[r] / Math.max(1e-9, hp)))
      for (let k = 0; k < K; k++) g[r * K + k] = Math.min(1, Math.max(0, u * g[r * K + k] + (lo ? own * lo[k + 1] : 0))) }
    // /S.1: a body lights each of its ways that leads out of its hub and is dark, on a coin of its bright (a fixed body always stands)
    if (BODY !== undefined) { if (K !== 1) throw new Error('bodies: only one kind of ray here'); for (let n = 0; n < P; n++) { if (src[n] < 0) continue; const k = src[n]
      for (let d = 0; d < W; d++) { const r = n * W + d; if (across[r] < 0) continue; const b = w.of.bright[k * W + d] / 2147483647, free = Math.max(0, (1 - phi[r]) - sum(g, r)); g[r] = Math.min(1, g[r] + b * free) } } }
    // the hand-back at P's end: a quiet member, and the member a quiet root hands back
    tradeSetup()
    // the hand-back at P's end, by cause: a member quiet alone hands itself back; a root quiet alone hands back a member with no ray
    // that is not quiet; a quiet hub's root hands back a member. Each takes away every inner edge of the member handed back.
    unf = 0; const rd = tick >= TT - RD
    for (let n = 0; n < P; n++) { const hc = dark[n] > 1e-12 ? Math.min(1, Qh[n] / dark[n]) : 0; eta[n] = mem[n] > 1e-9 && UNFOLD !== 'm1' ? Math.min(1, qMem[n] * (UNFOLD === 'b' ? 1 : 1 - hc)) : 0; etaM[n] = eta[n]; if (rd) st('back:member-alone', mem[n] * eta[n]) }
    qaR.fill(0); qhR.fill(0); pR.fill(0); rhoR.fill(0)
    if (UNFOLD !== 'b') for (let x = 0; x < P; x++) { const R = rootOf(x); if (R < 1e-9) continue; const hc = dark[x] > 1e-12 ? Math.min(1, Qh[x] / dark[x]) : 0
      let sa = 0, none = 1; for (const [y, wy] of nbr[x]) { const a = A[wy[0]]; sa += a; none *= 1 - Math.min(1, a / R) * noM[y] * (1 - qMem[y]) }
      if (sa < 1e-12) continue; let alone = UNFOLD === 'm1' ? 0 : R * qRoot[x] * (1 - hc) * (1 - none); const hub = UNFOLD === 'm1' ? qR[x] : R * qRoot[x] * hc; rhoR[x] = Math.min(1, (alone + hub) / R)
      // ROOTA: the root hands back its newest member with no ray that is not quiet, of ALL its hub's members (nqnew), not only the
      // adjacent ones: with k members, 1 - (1 - p)^k, p the chance a member has no ray and is not quiet (its adjacent members' mean)
      if (ROOTS && ROOTA && UNFOLD !== 'm1') { let sp = 0; for (const [y, wy] of nbr[x]) sp += A[wy[0]] * noM[y] * (1 - qMem[y]); const pp = Math.min(1, sp / sa); pR[x] = pp; qaR[x] = qRoot[x] * (1 - hc); qhR[x] = qRoot[x] * hc
        let ex = 0; for (let k = 1; k <= KS; k++) ex += hs[k][x] * (1 - Math.pow(1 - pp, k)); alone = qaR[x] * ex }
      if (rd) { st('back:root-alone', alone); st('back:hub-quiet', hub) }
      for (const [y, wy] of nbr[x]) { const a = A[wy[0]]; if (a < 1e-12 || mem[y] < 1e-9) continue; eta[y] += (alone + hub) * a / sa / mem[y] } }
    if (ROOTS) { let gm = 0, gw = 0; for (let n = 0; n < P; n++) { gm += mem[n] * etaM[n]; gw += mem[n] } const eg = gw > 1e-12 ? gm / gw : 0, tmpH = new Float64Array(KS + 1)
      for (let n = 0; n < P; n++) { const R = 1 - mem[n] - hs[0][n]; if (R < 1e-9) { rhoR[n] = 0; continue }
        let sa = 0, se = 0; for (const [y, wy] of nbr[n]) { const a = A[wy[0]]; sa += a; se += a * etaM[y] } const e = sa > 1e-9 ? Math.min(1, se / sa) : eg, rr = rhoR[n]
        tmpH.fill(0); for (let k = 1; k <= KS; k++) { const hk = hs[k][n]; if (hk < 1e-15) continue; let cb = 1 // j kept of k: binomial(k, 1 - e)
          for (let j = 0; j <= k; j++) { if (j > 0) cb = cb * (k - j + 1) / j; const v = hk * cb * Math.pow(1 - e, j) * Math.pow(e, k - j); const rj = UNFOLD === 'm1' ? Math.min(1, qr1[n] * Math.pow(pm1[n], j)) : ROOTA ? Math.min(1, qaR[n] * (1 - Math.pow(1 - pR[n], j)) + qhR[n]) : rr; if (j === 0) tmpH[0] += v; else { tmpH[j - 1] += v * rj; tmpH[j] += v * (1 - rj) } } }
        let lost = 0; for (let k = 1; k <= KS; k++) hs[k][n] = tmpH[k]; lost = tmpH[0]; hs[0][n] += lost; rhoR[n] = 0
        if (rd) st('root->single', lost) } }
    for (let n = 0; n < P; n++) { eta[n] = Math.min(1, eta[n]); if (ROOTS) hs[0][n] += mem[n] * eta[n]; if (rd) PR.out[n] += mem[n] * eta[n]; mem[n] -= mem[n] * eta[n] }
    if (ROOTS && rd) { let ks = 0, rt = 0; for (let n = 0; n < P; n++) for (let k = 1; k <= KS; k++) { ks += k * hs[k][n]; rt += hs[k][n] } st('roots:members', ks); st('roots:tail', hs.at(-1)!.reduce((a, b) => a + b, 0)) }
    for (let r = 0; r < P * W; r++) { const o = across[r]; if (o < 0) continue; const n = Math.floor(r / W), m = Math.floor(o / W)
      const la = A[r] * eta[m]; A[r] -= la; unf += la; if (o > r) { const lb = B[r] * (1 - (1 - eta[n]) * (1 - eta[m])); B[r] -= lb; B[o] = B[r]; unf += lb } }
    for (let r = 0; r < P * W; r++) if (across[r] >= 0) unf += 0
    phiAll()
    if (rd) { st('lost:all', unf); let ph = 0, sg = 0, mm = 0, qq = 0, ra = 0; for (let r = 0; r < P * W; r++) if (across[r] > r) ph += phi[r]; for (let n = 0; n < P; n++) { sg += singleOf(n); mm += mem[n]; qq += dark[n]; ra += rootOf(n) } st('inner', ph); st('single', sg); st('members', mm); st('roots', ra); st('quiet', qq) } }
  ;[f, g] = [g, f]
  if (process.env.BEAT) { const L2 = litN(f); console.log('beat', tick, ((L0 - L1) / P).toFixed(6), ((L2 - L1) / P).toFixed(6), (L2 / P).toFixed(6)) }
  if (tick >= TT - RD) { const L2 = litN(f); st('rays/pt', L0); st('annihilated (E)', L0 - L1); st('created (P)', L2 - L1)
    for (let n = 0; n < P; n++) { let sa = 0, im = 0; for (const [x, ws] of nbr[n]) { sa += A[ws[0]]; im += A[nbr[x].get(n)![0]] + B[ws[0]] } st('adjMem*standing', sa); st('standing', 1 - mem[n]); st('innerPairs*member', im); st('innerPairs*root', sa) } }
  // tags: age, P, and the newborn (conditioned on its quiet, from E's start)
  if (KM) {
    if (tick === TT - 1) { const parts = []; let qa = 0; for (let n = 0; n < P; n++) qa += dark[n]; for (let k = 1; k <= KM; k++) { let a = 0, b = 0; for (let n = 0; n < P; n++) { a += c[k][n] * tq[k][n]; b += c[k][n] } parts.push(`Q${k} ${(a / b).toFixed(3)} (w ${(b / P).toFixed(4)})`) } console.log('quiet/pt', (qa / P).toFixed(5), parts.join(' ')) }
    const B = new Float64Array(NC * K)
    for (let n = 0; n < P; n++) {
      const off = n * NC
      if (dark[n] > 1e-9) { let ct = 0, qk = 0; for (let a = 1; a <= KM; a++) { ct += c[a][n]; qk += c[a][n] * tq[a][n] } const cr = Math.max(1e-9, 1 - ct), wr = MIXB ? Math.max(0, dark[n] - qk) : dark[n]
        for (let i = 0; i < NC; i++) { const cell = lineOf[off + i]; for (let k = 0; k < K; k++) { if (cell < 0) { B[i * K + k] = 0; continue }
          let rest = fE0[cell * K + k], mix = 0; if (MIXB) for (let a = 1; a <= KM; a++) if (c[a][n] > 1e-9) { const v = tE0[a][(off + i) * K + k]; rest -= c[a][n] * v; mix += c[a][n] * tq[a][n] * v }
          rest = MIXB ? Math.max(0, Math.min(1, rest / cr)) : fE0[cell * K + k]; B[i * K + k] = (wr * rest + mix) / dark[n] } } }
      for (let k = KM; k >= 1; k--) { if (k === KM) { c[k][n] = 0; continue } const wgt = c[k][n] * (1 - tq[k][n]); c[k + 1][n] = wgt; if (wgt > 1e-9) { tag[k + 1].set(tag[k].subarray(off * K, (off + NC) * K), off * K); tagP(tag[k + 1], n, false) } }
      c[1][n] = dark[n]
      if (dark[n] > 1e-9) { const T = tag[1]; T.set(B, off * K)
        for (let d = 0; d < W; d++) { const ix = off + d * (2 * D + 1) + 2; for (let k = 0; k < K; k++) T[ix * K + k] = 0 } // not blocked
        tagE(T, n, fE0, true); tagP(T, n, true) } }
  }
  if (PAIRJ && KM) { // the pair's ages move: each makes at (a, b) with its quiet at a, its factor from the other read at b
    const inc = (a: number) => a >= KM - 1 ? KM : a + 1
    // COMMON: a neighbour k of both lights or darkens both at once by its own age, so the two make rays together more often than
    // apart: kap = prod over common k of E_k[d_kn d_km] / (E_k[d_kn] E_k[d_km]), over k's ages (its tags)
    if (!commons) { commons = new Map(); for (const [key] of pairIx) { const n = Math.floor(key / P), m = key % P, l: [number, number, number][] = []
      for (let j = slot0[n]; j < slot0[n + 1]; j++) { const k = slotM[j]; if (k === m) continue; for (let i = slot0[m]; i < slot0[m + 1]; i++) if (slotM[i] === k) l.push([k, j, i]) } commons.set(key, l) } }
    for (const [key, i] of pairIx) { const n = Math.floor(key / P), m = key % P; let jn = -1, jm = -1
      for (let j = slot0[n]; j < slot0[n + 1]; j++) if (slotM[j] === m) jn = j; for (let j = slot0[m]; j < slot0[m + 1]; j++) if (slotM[j] === n) jm = j
      const o = i * AG * AG; J2.fill(0, o, o + AG * AG)
      let kap = 1; if (COMMON) for (const [k, j, l] of commons!.get(key)!) { let x = 0, e1 = 0, e2 = 0; for (let g = 0; g < AG; g++) { const wk = ageW(k, g); x += wk * dS[j * AG + g] * dS[l * AG + g]; e1 += wk * dS[j * AG + g]; e2 += wk * dS[l * AG + g] } if (e1 * e2 > 1e-12) kap *= x / (e1 * e2) }
      if (tick % 50 === 0 && i === 0) console.log('  kap of pair 0', kap.toFixed(4))
      for (let a = 0; a < AG; a++) for (let b = 0; b < AG; b++) { const z = J[o + a * AG + b]; if (z < 1e-15) continue
        const Fn = FS[jn * AG + a], Fm = FS[jm * AG + b], pn = Fn > 1e-12 ? Math.min(1, Qa[n * AG + a] * dS[jn * AG + b] / Fn) : 0, pm = Fm > 1e-12 ? Math.min(1, Qa[m * AG + b] * dS[jm * AG + a] / Fm) : 0
        const a1 = inc(a), b1 = inc(b), pnm = Math.min(pn, pm, pn * pm * kap); J2[o + 0 * AG + 0] += z * pnm; J2[o + 0 * AG + b1] += z * (pn - pnm); J2[o + a1 * AG + 0] += z * (pm - pnm); J2[o + a1 * AG + b1] += z * (1 - pn - pm + pnm) }
      // held to the points' own ages (one pass of proportional fitting each way)
      for (let a = 0; a < AG; a++) { let r = 0; for (let b = 0; b < AG; b++) r += J2[o + a * AG + b]; const t = ageW(n, a); for (let b = 0; b < AG; b++) J2[o + a * AG + b] = r > 1e-15 ? J2[o + a * AG + b] * t / r : t * ageW(m, b) }
      for (let b = 0; b < AG; b++) { let r = 0; for (let a = 0; a < AG; a++) r += J2[o + a * AG + b]; const t = ageW(m, b); for (let a = 0; a < AG; a++) J2[o + a * AG + b] = r > 1e-15 ? J2[o + a * AG + b] * t / r : 0 } }
    J.set(J2)
    if (tick % 50 === 0) { let cov = 0, nn = 0; for (const [key, i] of pairIx) { const n = Math.floor(key / P), m = key % P; cov += J[(i * AG + 0) * AG + 0] / Math.max(1e-12, ageW(n, 0) * ageW(m, 0)); nn++ } console.log('  J: both age 0 over the product', (cov / nn).toFixed(3)) }
  }
  if (tick === TT - 1 && !KM) { let qa = 0; for (let n = 0; n < P; n++) qa += dark[n]; console.log('quiet/pt', (qa / P).toFixed(5)) }
  let lit = 0, live = 0; for (let r = 0; r < P * W; r++) if (across[r] >= 0) { live++; lit += sum(f, r) }
  if (tick >= TT - 100) out.push(lit / live)
  if (BODY !== undefined && tick % 25 === 0) hopNow(tick)
  if (tick % 50 === 0) { let ph = 0, sg = 0; for (let r = 0; r < P * W; r++) ph += phi[r]; for (let n = 0; n < P; n++) { let v = 1; for (let d = 0; d < W; d++) v *= 1 - phi[n * W + d]; sg += v } let qq = 0; for (let n = 0; n < P; n++) qq += dark[n]; console.log('t', tick, 'rho', (lit / live).toFixed(5), 'phi', (ph / P / W).toFixed(4), 'single', (sg / P).toFixed(4), 'member', (mem.reduce((a, b) => a + b, 0) / P).toFixed(4), 'quiet', (qq / P).toFixed(5), 'folds/pt', (folds / P).toFixed(5), 'unf', (unf / P).toFixed(5), 'meet/offer/fold per pt', fstat.map(x => x.toFixed(4)).join(' ')) }
}
if (BODY !== undefined) { const at = w.space.at, o = w.space.index('0,0,0'), span = [0, 1, 2].map(i => { let lo = Infinity, hi = -Infinity; for (let n = 0; n < P; n++) { lo = Math.min(lo, at[n * 3 + i]); hi = Math.max(hi, at[n * 3 + i]) } return hi - lo + 1 })
  const sh = new Int32Array(P); for (let n = 0; n < P; n++) { let s = 0; for (let i = 0; i < 3; i++) { let d = Math.abs(at[n * 3 + i] - at[o * 3 + i]); d = Math.min(d, span[i] - d); s += d * d } sh[n] = Math.round(Math.sqrt(s)) }
  const R = Math.max(...sh) + 1, S = Array.from({ length: R }, () => [0, 0, 0, 0, 0])
  for (let n = 0; n < P; n++) { const z = S[sh[n]]; let lit = 0; for (let d = 0; d < W; d++) lit += sum(f, n * W + d); z[0]++; z[1] += PR.held[n] / PR.k; z[2] += PR.mem[n] / PR.k; z[3] += PR.rho[n] / PR.k / W; z[4] += PR.q[n] / PR.k }
  // hop shells: graph distance from the body over its ways (the test-builder's 'by hop shell'); per-point means dumped for any other shell
  const hop = new Int32Array(P).fill(-1); hop[o] = 0; let fr = [o]; while (fr.length) { const nx: number[] = []; for (const n of fr) for (let d = 0; d < W; d++) { const x = across[n * W + d]; if (x < 0) continue; const y = Math.floor(x / W); if (hop[y] < 0) { hop[y] = hop[n] + 1; nx.push(y) } } fr = nx }
  const HR = Math.max(...hop) + 1, HS = Array.from({ length: HR }, () => [0, 0, 0, 0, 0])
  for (let n = 0; n < P; n++) { const z = HS[hop[n]]; z[0]++; z[1] += PR.held[n] / PR.k; z[2] += PR.mem[n] / PR.k; z[3] += PR.rho[n] / PR.k / W; z[4] += PR.q[n] / PR.k }
  console.log('hop profile: BODY', BODY, 'L', L, '(held share = member, into >= 0)'); console.log('hop points  1-single member  rho     quiet')
  for (let r = 0; r < HR; r++) { const z = HS[r]; if (!z[0]) continue; console.log(String(r).padEnd(3), String(z[0]).padStart(6), (z[1] / z[0]).toFixed(5), (z[2] / z[0]).toFixed(5), (z[3] / z[0]).toFixed(5), (z[4] / z[0]).toFixed(5)) }
  // M6 (W62): per hop shell, the fold rate into membership per standing point and a member's held lifetime (members / hand-backs)
  console.log('M6 by hop: fold-in per standing point a tick, member lifetime (ticks)'); for (let r = 0; r < Math.min(HR, 8); r++) { let fi = 0, ou = 0, me = 0, c_ = 0; for (let n = 0; n < P; n++) if (hop[n] === r) { fi += PR.fin[n] / PR.k; ou += PR.out[n] / PR.k; me += PR.mem[n] / PR.k; c_++ } console.log('  ', r, (fi / Math.max(1e-12, c_ - me)).toFixed(5), (ou > 1e-12 ? me / ou : 0).toFixed(2)) }
  if (process.env.DUMP) (await import('node:fs')).writeFileSync(process.env.DUMP, JSON.stringify({ BODY, L, hop: Array.from(hop), sh: Array.from(sh), held: Array.from(PR.held, v => v / PR.k), mem: Array.from(PR.mem, v => v / PR.k), rho: Array.from(PR.rho, v => v / PR.k / W), q: Array.from(PR.q, v => v / PR.k) }))
  console.log('profile: BODY', BODY, 'L', L, 'read the last', PR.k, 'ticks'); console.log('r   points  held    member  rho     quiet')
  for (let r = 0; r < R; r++) { const z = S[r]; if (!z[0]) continue; console.log(String(r).padEnd(3), String(z[0]).padStart(6), (z[1] / z[0]).toFixed(4), (z[2] / z[0]).toFixed(4), (z[3] / z[0]).toFixed(4), (z[4] / z[0]).toFixed(5)) } }
for (const k of Object.keys(ST).sort()) console.log('  ' + k.padEnd(26), (ST[k] / RD / P).toFixed(5))
console.log(TH, 'TAGS', KM, 'D', D, 'rho (last 100)', (out.reduce((a, b) => a + b, 0) / out.length).toFixed(5))

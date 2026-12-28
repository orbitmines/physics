// Prototype of an order-free, in-place tick for G (no bodies): alternate a POINT phase (each point owns its ways) and an EDGE
// phase (each edge owns the two way-ends facing across it). Ways hold one bit, in place: no arriving/gave/was buffers.
// E: an edge with both ends lit is a meeting (/1: both gone); with one lit the ray crosses (/c): it now sits on the far end,
//    which at that point means "came from there". P: a point's map from what came in to what goes out: each ray straight on (the
//    way opposite the one it came in by), then /t's trades on its own ways (coins keyed by point, tick, trade), and /2: a point
//    nothing came into lights every line (all its ways) - CREATE=lines lights only its dark lines where any came in too (order test).
import { join } from 'node:path'
import { createHash } from 'node:crypto'
const here = process.env.HERE, { space } = await import(join(here, 'physics/Space.ts'))
const L = +(process.env.L ?? 12), T = +(process.env.T ?? 200), SEED = +(process.env.SEED ?? 1), LIT = +(process.env.LIT ?? .2), SHUF = +(process.env.SHUF ?? 0)
const s = space({ geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }), W = s.W, P = s.P, N = P * W
const across = s.across, opp = s.opposite, U = d => [s.offset[d * 3], s.offset[d * 3 + 1], s.offset[d * 3 + 2]]
// trades: unordered pairs {a,b} and {e,f} of a point's ways with the same sum of offsets, disjoint
const pairs = []; for (let a = 0; a < W; a++) for (let b = a + 1; b < W; b++) pairs.push([a, b])
const key = ([a, b]) => U(a).map((x, i) => x + U(b)[i]).join(','), by = new Map(); for (const p of pairs) { const k = key(p); if (!by.has(k)) by.set(k, []); by.get(k).push(p) }
const trades = []; for (const g of by.values()) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { const [a, b] = g[i], [e, f] = g[j]; if (new Set([a, b, e, f]).size === 4) trades.push([a, b, e, f]) }
const h32 = (...x) => { let h = 2166136261 ^ SEED; for (const v of x) { h = Math.imul(h ^ (v & 0xffff), 16777619); h = Math.imul(h ^ (v >>> 16), 16777619) } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0 }
const order = (n, t, salt) => { const o = Array.from({ length: n }, (_, i) => i); if (SHUF) for (let i = n - 1; i > 0; i--) { const j = h32(salt, t, i, 77) % (i + 1); [o[i], o[j]] = [o[j], o[i]] } return o }
function run(start, flipAt = -1) {
  const a = new Uint8Array(N); for (let r = 0; r < N; r++) if (across[r] >= 0 && (h32(1, r, 999) / 4294967296) < start) a[r] = 1
  if (flipAt >= 0) for (let d = 0; d < W; d++) if (across[flipAt * W + d] >= 0) a[flipAt * W + d] ^= 1
  const edges = []; for (let r = 0; r < N; r++) if (across[r] > r) edges.push(r)
  const rows = [], stats = [], inn = new Uint8Array(W), out = new Uint8Array(W)
  for (let t = 0; t < T; t++) {
    let met = 0, made = 0, traded = 0
    // E phase (in place, each edge only its own two ends)
    for (const i of order(edges.length, t, 1)) { const r = edges[i], q = across[r]; if (a[r] && a[q]) { a[r] = 0; a[q] = 0; met += 2 } else if (a[r] || a[q]) { const x = a[r]; a[r] = a[q]; a[q] = x } }
    // P phase (in place, each point only its own ways)
    for (const n of order(P, t, 2)) { let k = 0; for (let d = 0; d < W; d++) { inn[d] = a[n * W + d]; k += inn[d] }
      for (let d = 0; d < W; d++) out[d] = inn[opp[n * W + d] - n * W]
      if (k === 0) { made++; for (let d = 0; d < W; d++) out[d] = across[n * W + d] >= 0 ? 1 : 0 }
      else for (let j = 0; j < trades.length; j++) { const [p, q, e, f] = trades[j]; if (h32(3, n, t, j) & 1) { if (out[p] && out[q] && !out[e] && !out[f] && across[n*W+e] >= 0 && across[n*W+f] >= 0) { out[p] = out[q] = 0; out[e] = out[f] = 1; traded++ } else if (!out[p] && !out[q] && out[e] && out[f] && across[n*W+p] >= 0 && across[n*W+q] >= 0) { out[p] = out[q] = 1; out[e] = out[f] = 0 } } }
      for (let d = 0; d < W; d++) a[n * W + d] = out[d] }
    let lit = 0, live = 0; for (let r = 0; r < N; r++) if (across[r] >= 0) { live++; lit += a[r] }
    rows.push(lit / live); stats.push([met / P, made / P, traded / P])
  }
  return { a, rows, stats }
}
const mode = process.env.MODE ?? 'vac'
if (mode === 'vac') { const out = {}; for (const st of [.02, .2, .6]) { const { rows } = run(st); const tail = rows.slice(T / 2); out[st] = [rows[0], rows[9], rows[49], tail.reduce((x, y) => x + y, 0) / tail.length].map(x => +x.toFixed(4)) } console.log(JSON.stringify({ L, T, SEED, trades: trades.length, W, out })) }
if (mode === 'hash') { const { a } = run(LIT); console.log(SHUF, createHash('sha1').update(a).digest('hex').slice(0, 12)) }
if (mode === 'rows') { const { rows, stats } = run(LIT); for (let t = 0; t < T; t += Math.max(1, T / 10 | 0)) console.log(t, rows[t].toFixed(3), stats[t].map(x => x.toFixed(4)).join(' ')) }

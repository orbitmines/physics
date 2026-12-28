// pe.mjs with folds (2026-12-28): hubs as owners. A hub is a set of points (into[x] = its root, flat). An edge inside a hub is no
// edge: a ray reaching a member goes on by its own line's partner (opposite), and across inner edges in the same P phase, until it
// reaches a way out of the hub (the user: line identity kept). E: on an edge between two hubs, both ends lit is a meeting (/1):
// both gone, and the two hubs fold (union, smallest root; taken at the phase's end - a union is the same in any order). P: a hub
// nothing came into lights every way out of it (/2) and hands back its newest member (unfold, at the phase's end); otherwise its
// rays go on along their lines, traded two for two at a single point (/t; a hub of more than one point only routes, for now).
import { join } from 'node:path'
import { createHash } from 'node:crypto'
const here = process.env.HERE, { space } = await import(join(here, 'physics/Space.ts'))
const L = +(process.env.L ?? 10), T = +(process.env.T ?? 200), SEED = +(process.env.SEED ?? 1), LIT = +(process.env.LIT ?? .2), SHUF = +(process.env.SHUF ?? 0), BLOCK = +(process.env.BLOCK ?? 0), FOLD = +(process.env.FOLD ?? 1), TRADE = +(process.env.TRADE ?? 1)
const s = space({ geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }), W = s.W, P = s.P, N = P * W
const across = s.across, opp = s.opposite, U = d => [s.offset[d * 3], s.offset[d * 3 + 1], s.offset[d * 3 + 2]]
const pairs = []; for (let a = 0; a < W; a++) for (let b = a + 1; b < W; b++) pairs.push([a, b])
const key = ([a, b]) => U(a).map((x, i) => x + U(b)[i]).join(','), by = new Map(); for (const p of pairs) { const k = key(p); if (!by.has(k)) by.set(k, []); by.get(k).push(p) }
const trades = []; for (const g of by.values()) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { const [a, b] = g[i], [e, f] = g[j]; if (new Set([a, b, e, f]).size === 4) trades.push([a, b, e, f]) }
const h32 = (...x) => { let h = 2166136261 ^ SEED; for (const v of x) { h = Math.imul(h ^ (v & 0xffff), 16777619); h = Math.imul(h ^ (v >>> 16), 16777619) } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0 }
const order = (n, t, salt) => { const o = Array.from({ length: n }, (_, i) => i); if (SHUF) for (let i = n - 1; i > 0; i--) { const j = h32(salt, t, i, 77, SHUF) % (i + 1); [o[i], o[j]] = [o[j], o[i]] } return o }
const ptOf = r => Math.floor(r / W)
export function run(start, T, flip = -1) {
  const blocked = new Uint8Array(P), a = new Uint8Array(N), into = new Int32Array(P).fill(-1), foldT = new Int32Array(P)
  for (let r = 0; r < N; r++) if (across[r] >= 0 && (h32(1, r, 999) / 4294967296) < start) a[r] = 1
  if (flip >= 0) for (let d = 0; d < W; d++) if (across[flip * W + d] >= 0) a[flip * W + d] ^= 1
  const root = n => into[n] < 0 ? n : into[n]
  const edges = []; for (let r = 0; r < N; r++) if (across[r] > r) edges.push(r)
  const rows = [], lit0 = []
  const PATCH = +(process.env.PATCH ?? -1), T0 = +(process.env.T0 ?? 200), inP = new Uint8Array(P)
  if (PATCH >= 0) { const xs = Array.from({ length: P }, (_, n) => s.key(n).split(',').map(Number)), c = xs[0].map((_, i) => { const v = xs.map(x => x[i]).sort((p, q) => p - q); return v[v.length >> 1] }); for (let n = 0; n < P; n++) inP[n] = xs[n].every((x, i) => Math.abs(x - c[i]) <= PATCH) ? 1 : 0 }
  for (let t = 0; t < T; t++) {
    let met = 0, made = 0, back = 0
    // PATCH: at T0 the points of a cube round the middle are emptied (each now lights fully in P: the blink's seed)
    if (PATCH >= 0 && t === T0) for (let n = 0; n < P; n++) if (inP[n]) for (let d = 0; d < W; d++) { a[n * W + d] = 0; const q = across[n * W + d]; if (q >= 0) a[q] = 0 }
    // E: edges between two hubs, membership as the phase began; unions taken at its end
    const unions = []
    // BLOCK (creation's 'none where a ray a step on was lit'): an edge whose end at m is lit, heading away from n along n's line,
    // marks n (n is the point behind m on that line). An OR into one bit: the same in any order.
    if (BLOCK) for (const r of edges) for (const x of [r, across[r]]) if (a[x]) { const y = across[opp[x]]; if (y >= 0) blocked[ptOf(y)] = 1 }
    for (const i of order(edges.length, t, 1)) { const r = edges[i], q = across[r]; if (root(ptOf(r)) === root(ptOf(q))) continue
      if (a[r] && a[q]) { a[r] = 0; a[q] = 0; met += 2; if (FOLD) unions.push([root(ptOf(r)), root(ptOf(q)), r]) } else if (a[r] || a[q]) { const x = a[r]; a[r] = a[q]; a[q] = x } }
    // unions: the partition is the same in any order; the root is the smallest point of the union
    if (unions.length) { const par = new Int32Array(P).map((_, i) => i), f = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x }
      const MUT = +(process.env.MUTUAL ?? 1), pick = new Map(), hk = (x, y, j) => h32(5, t, Math.min(x, y), Math.max(x, y), j)
      // MUTUAL: each hub takes one of the meetings it had (the least coin of its edges), and two fold where each took the other
      if (MUT) unions.forEach(([x, y, e]) => { for (const z of [x, y]) { const c = hk(x, y, e), o = pick.get(z); if (!o || c < o[0] || (c === o[0] && e < o[1])) pick.set(z, [c, e]) } })
      unions.forEach(([x, y, e]) => { if (MUT && !(pick.get(x)[1] === e && pick.get(y)[1] === e)) return; const fx = f(x), fy = f(y); if (fx !== fy) par[Math.max(fx, fy)] = Math.min(fx, fy) })
      const was = Int32Array.from(into); for (let n = 0; n < P; n++) { const r0 = f(root(n)); const nr = r0 === n ? -1 : r0; if (nr !== was[n] && was[n] < 0 && nr >= 0) foldT[n] = t + 1; into[n] = nr }
      // a point that was a root and is now held: its members follow (already flat via f(root(n)))
    }
    // P: each hub owns its members' ways
    const members = new Map(); for (let n = 0; n < P; n++) { const h = root(n); if (!members.has(h)) members.set(h, []); members.get(h).push(n) }
    const hubs = [...members.keys()], unfolds = []
    for (const i of order(hubs.length, t, 2)) { const h = hubs[i], ms = members.get(h); let k = 0; for (const m of ms) for (let d = 0; d < W; d++) k += a[m * W + d]
      if (k === 0 && !blocked[h]) { made++; for (const m of ms) for (let d = 0; d < W; d++) { const r = m * W + d, q = across[r]; if (q >= 0 && root(ptOf(q)) !== h) a[r] = 1 }
        if (ms.length > 1) { let best = -1; for (const m of ms) if (m !== h && (best < 0 || foldT[m] > foldT[best] || (foldT[m] === foldT[best] && m > best))) best = m; unfolds.push(best) } ; continue }
      if (ms.length === 1) { const n = h, out = new Uint8Array(W); for (let d = 0; d < W; d++) out[d] = a[opp[n * W + d]]
        if (TRADE) for (let j = 0; j < trades.length; j++) { const [p, q, e, f] = trades[j]; if (h32(3, n, t, j) & 1) { if (out[p] && out[q] && !out[e] && !out[f] && across[n*W+e] >= 0 && across[n*W+f] >= 0) { out[p] = out[q] = 0; out[e] = out[f] = 1 } else if (!out[p] && !out[q] && out[e] && out[f] && across[n*W+p] >= 0 && across[n*W+q] >= 0) { out[p] = out[q] = 1; out[e] = out[f] = 0 } } }
        for (let d = 0; d < W; d++) a[n * W + d] = out[d]; continue }
      // a hub of several points: a member nothing came into lights its ways out of the hub and is handed back (itself, or the root its
      // newest member - G's unfold: 'into[x] < 0 ? last : x'); the rest route each arrival along its line through inner edges to a way out
      const quiet = new Set(); for (const m of ms) { let km = 0; for (let d = 0; d < W; d++) km += a[m * W + d]; if (km === 0 && !blocked[m]) quiet.add(m) }
      const outs = []; for (const m of ms) for (let d = 0; d < W; d++) { const r = m * W + d, q = across[r]; if (!a[r]) continue; if (q >= 0 && root(ptOf(q)) === h) continue
        let x = opp[r], hops = 0; while (true) { const y = across[x]; if (y < 0 || root(ptOf(y)) !== h || hops > ms.length * W) break; x = opp[y]; hops++ }
        outs.push(x) }
      for (const m of ms) for (let d = 0; d < W; d++) a[m * W + d] = 0
      for (const x of outs) a[x] = 1
      for (const m of quiet) { made++; for (let d = 0; d < W; d++) { const r = m * W + d, q = across[r]; if (q >= 0 && root(ptOf(q)) !== h && !a[r]) a[r] = 1 }
        if (m !== h) unfolds.push(m); else { let best = -1; for (const x of ms) if (x !== h && !quiet.has(x) && (best < 0 || foldT[x] > foldT[best] || (foldT[x] === foldT[best] && x > best))) best = x; if (best >= 0) unfolds.push(best) } }
    }
    for (const x of unfolds) { into[x] = -1; back++ }
    blocked.fill(0)
    let lit = 0, live = 0, held = 0; for (let r = 0; r < N; r++) if (across[r] >= 0 && root(ptOf(r)) === ptOf(r) || true) { if (across[r] >= 0) { live++; lit += a[r] } }
    for (let n = 0; n < P; n++) if (into[n] >= 0) held++
    let pl = 0, pn = 0; if (PATCH >= 0) for (let n = 0; n < P; n++) if (inP[n]) for (let d = 0; d < W; d++) if (across[n * W + d] >= 0) { pn++; pl += a[n * W + d] }
    rows.push([lit / live, met / P, made / P, held / P, back / P, pn ? pl / pn : 0])
  }
  return { a, into, rows }
}
const mode = process.env.MODE ?? 'rows'
if (mode === 'rows') { const { rows } = run(LIT, T); for (let t = 0; t < T; t += Math.max(1, T / 12 | 0)) console.log(t, rows[t].map(x => x.toFixed(4)).join(' ')) ; const tail = rows.slice(T / 2); console.log('mean2nd', [0,1,2,3].map(i => (tail.reduce((x, y) => x + y[i], 0) / tail.length).toFixed(4)).join(' ')) }
if (mode === 'hash') { const { a, into } = run(LIT, T); console.log(SHUF, createHash('sha1').update(a).update(Buffer.from(into.buffer)).digest('hex').slice(0, 12)) }

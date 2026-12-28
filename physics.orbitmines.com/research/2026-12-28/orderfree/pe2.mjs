// pe.mjs with folds (2026-12-28): hubs as owners. A hub is a set of points (into[x] = its root, flat). An edge inside a hub is no
// edge: a ray reaching a member goes on by its own line's partner (opposite), and across inner edges in the same P phase, until it
// reaches a way out of the hub (the user: line identity kept). E: on an edge between two hubs, both ends lit is a meeting (/1):
// both gone, and the two hubs fold (union, smallest root; taken at the phase's end - a union is the same in any order). P: a hub
// nothing came into lights every way out of it (/2) and hands back its newest member (unfold, at the phase's end); otherwise its
// rays go on along their lines, traded two for two at a single point (/t; a hub of more than one point only routes, for now).
import { join } from 'node:path'
import { createHash } from 'node:crypto'
const here = process.env.HERE, { space } = await import(join(here, 'physics/Space.ts'))
const L = +(process.env.L ?? 10), T = +(process.env.T ?? 200), SEED = +(process.env.SEED ?? 1), LIT = +(process.env.LIT ?? .2), SHUF = +(process.env.SHUF ?? 0), BLOCK = +(process.env.BLOCK ?? 0), POL = +(process.env.POL ?? 0), CH = +(process.env.CH ?? 0), FOLD = +(process.env.FOLD ?? 1), REV = +(process.env.REV ?? 0), HUBT = +(process.env.HUBT ?? 0), STANDING = +(process.env.STANDING ?? 1), NOCARRY = +(process.env.NOCARRY ?? 1), TRADE = +(process.env.TRADE ?? 1)
// WIND (the critic's fix-ranking 4): a charged ray meeting a neutral one of opposite polarity annihilates; R1's gate only for two charged
const WIND = +(process.env.WIND ?? 0)
const s = space({ geometry: 'EVEN24', size: [+(process.env.LX ?? L), +(process.env.LY ?? L), +(process.env.LZ ?? L)], ends: ['joined', 'joined', 'joined'] }), W = s.W, P = s.P, N = P * W
const across = s.across, opp = s.opposite, U = d => [s.offset[d * 3], s.offset[d * 3 + 1], s.offset[d * 3 + 2]]
const pairs = []; for (let a = 0; a < W; a++) for (let b = a + 1; b < W; b++) pairs.push([a, b])
const key = ([a, b]) => U(a).map((x, i) => x + U(b)[i]).join(','), by = new Map(); for (const p of pairs) { const k = key(p); if (!by.has(k)) by.set(k, []); by.get(k).push(p) }
const trades = []; for (const g of by.values()) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { const [a, b] = g[i], [e, f] = g[j]; if (new Set([a, b, e, f]).size === 4) trades.push([a, b, e, f]) }
const h32 = (...x) => { let h = 2166136261 ^ SEED; for (const v of x) { h = Math.imul(h ^ (v & 0xffff), 16777619); h = Math.imul(h ^ (v >>> 16), 16777619) } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0 }
const order = (n, t, salt) => { const o = Array.from({ length: n }, (_, i) => i); if (SHUF) for (let i = n - 1; i > 0; i--) { const j = h32(salt, t, i, 77, SHUF) % (i + 1); [o[i], o[j]] = [o[j], o[i]] } return o }
const ptOf = r => Math.floor(r / W)
export function run(start, T, flip = -1, hook = null, flipAt = 0) {
  const blocked = new Uint8Array(P), pl = new Int8Array(N), ch = new Int8Array(N), a = new Uint8Array(N), into = new Int32Array(P).fill(-1), foldT = new Int32Array(P)
  const STREAM = +(process.env.STREAM ?? 0) // a +x stream: only ways leaning +x lit, at `start` (conservation.momentum's moving start)
  for (let r = 0; r < N; r++) if (across[r] >= 0 && (!STREAM || s.offset[(r % W) * 3] > 0) && (h32(1, r, 999) / 4294967296) < start) { a[r] = 1; pl[r] = h32(2, r, 998) & 1 ? 1 : -1; if (CH) ch[r] = (h32(4, r, 997) % 3) - 1 }
  const root = n => into[n] < 0 ? n : into[n]
  const edges = []; for (let r = 0; r < N; r++) if (across[r] > r) edges.push(r)
  const rows = [], lit0 = []
  const PATCH = +(process.env.PATCH ?? -1), T0 = +(process.env.T0 ?? 200), inP = new Uint8Array(P)
  if (PATCH >= 0) { const xs = Array.from({ length: P }, (_, n) => s.key(n).split(',').map(Number)), c = xs[0].map((_, i) => { const v = xs.map(x => x[i]).sort((p, q) => p - q); return v[v.length >> 1] }); for (let n = 0; n < P; n++) inP[n] = xs[n].every((x, i) => Math.abs(x - c[i]) <= PATCH) ? 1 : 0 }
  for (let t = 0; t < T; t++) {
    let met = 0, made = 0, back = 0, bounced = 0, nocarry = 0
    if (flip >= 0 && t === flipAt) for (let d = 0; d < W; d++) if (across[flip * W + d] >= 0) a[flip * W + d] ^= 1
    // PATCH: at T0 the points of a cube round the middle are emptied (each now lights fully in P: the blink's seed)
    if (PATCH >= 0 && t === T0) for (let n = 0; n < P; n++) if (inP[n]) for (let d = 0; d < W; d++) { a[n * W + d] = 0; pl[n * W + d] = 0; const q = across[n * W + d]; if (q >= 0) { a[q] = 0; pl[q] = 0 } }
    // E: edges between two hubs, membership as the phase began; unions taken at its end
    const unions = []
    // BLOCK (creation's 'none where a ray a step on was lit'): an edge whose end at m is lit, heading away from n along n's line,
    // marks n (n is the point behind m on that line). An OR into one bit: the same in any order.
    if (BLOCK) for (const r of edges) for (const x of [r, across[r]]) if (a[x]) { const y = across[opp[x]]; if (y >= 0) blocked[ptOf(y)] = 1 }
    for (const i of order(edges.length, t, 1)) { const r = edges[i], q = across[r]; if (root(ptOf(r)) === root(ptOf(q))) continue
      if (a[r] && a[q] && POL && (pl[r] === pl[q] || (CH && ch[r] + ch[q] !== 0 && !(WIND && (ch[r] === 0 || ch[q] === 0))))) { bounced += 2 } else if (a[r] && a[q]) { a[r] = 0; a[q] = 0; pl[r] = pl[q] = 0; ch[r] = ch[q] = 0; met += 2; if (FOLD && (!STANDING || (into[ptOf(r)] < 0 && into[ptOf(q)] < 0))) unions.push([root(ptOf(r)), root(ptOf(q)), r]) } else if (a[r] || a[q]) { const x = a[r]; a[r] = a[q]; a[q] = x; const y = pl[r]; pl[r] = pl[q]; pl[q] = y; const z = ch[r]; ch[r] = ch[q]; ch[q] = z } }
    // unions: the partition is the same in any order; the root is the smallest point of the union
    if (unions.length) { const par = new Int32Array(P).map((_, i) => i), f = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x }
      const MUT = +(process.env.MUTUAL ?? 1), pick = new Map(), hk = (x, y, j) => h32(5, t, Math.min(x, y), Math.max(x, y), j)
      // MUTUAL: each hub takes one of the meetings it had (the least coin of its edges), and two fold where each took the other
      if (MUT) unions.forEach(([x, y, e]) => { for (const z of [x, y]) { const c = hk(x, y, e), o = pick.get(z); if (!o || c < o[0] || (c === o[0] && e < o[1])) pick.set(z, [c, e]) } })
      // NOCARRY (the critic's (a), 2026-12-28): no fold while another edge between the two hubs carries a ray - read at the phase's end
      const carries = new Set(); if (NOCARRY) for (const r of edges) { const q = across[r], x = root(ptOf(r)), y = root(ptOf(q)); if (x !== y && (a[r] || a[q])) carries.add(Math.min(x, y) * P + Math.max(x, y)) }
      unions.forEach(([x, y, e]) => { if (MUT && !(pick.get(x)[1] === e && pick.get(y)[1] === e)) return; if (NOCARRY && carries.has(Math.min(x, y) * P + Math.max(x, y))) { nocarry++; return } const fx = f(x), fy = f(y); if (fx !== fy) par[Math.max(fx, fy)] = Math.min(fx, fy) })
      const was = Int32Array.from(into); for (let n = 0; n < P; n++) { const r0 = f(root(n)); const nr = r0 === n ? -1 : r0; if (nr !== was[n] && was[n] < 0 && nr >= 0) foldT[n] = t + 1; into[n] = nr }
      // a point that was a root and is now held: its members follow (already flat via f(root(n)))
    }
    const SP = () => { let x = 0; for (let r = 0; r < N; r++) x += pl[r]; return x }, sE = process.env.DBG ? SP() : 0
    // P: each hub owns its members' ways
    const members = new Map(); for (let n = 0; n < P; n++) { const h = root(n); if (!members.has(h)) members.set(h, []); members.get(h).push(n) }
    const hubs = [...members.keys()], unfolds = []
    const hubSum = (ms) => { let x = 0; for (const m of ms) for (let d = 0; d < W; d++) x += pl[m * W + d]; return x }
    for (const i of order(hubs.length, t, 2)) { const h = hubs[i], ms = members.get(h); const s0_ = process.env.DBG ? hubSum(ms) : 0; try { let k = 0; for (const m of ms) for (let d = 0; d < W; d++) k += a[m * W + d]
      // a hub's line is its ways joined through inner edges (line identity kept): its two ends out of the hub are one line's two
      // ways, so they are lit as one opposite pair (a lone end, whose line runs into a wall, lights alone, as G's /2 has it)
      const endOf = r => { let x = opp[r], hops = 0; while (true) { const y = across[x]; if (y < 0 || root(ptOf(y)) !== h || hops > ms.length * W) break; x = opp[y]; hops++ } return x }
      if (k === 0 && !blocked[h]) { made++; for (const m of ms) for (let d = 0; d < W; d++) { const r = m * W + d, q = across[r]; if (q >= 0 && root(ptOf(q)) !== h) { const o = endOf(r), qo = across[o], lo = Math.min(r, o); if (o !== r && qo >= 0 && root(ptOf(qo)) !== h) { if (r !== lo) continue; a[r] = a[o] = 1; const sg = POL ? (h32(7, t, lo) & 1 ? 1 : -1) : 0; pl[r] = sg; pl[o] = -sg; ch[r] = ch[o] = 0 } else if (!POL) { a[r] = 1; ch[r] = 0 } } }
        if (ms.length > 1) { let best = -1; for (const m of ms) if (m !== h && (best < 0 || foldT[m] > foldT[best] || (foldT[m] === foldT[best] && m > best))) best = m; unfolds.push(best) } ; continue }
      if (ms.length === 1) { const n = h, out = new Uint8Array(W), op = new Int8Array(W), oc = new Int8Array(W); for (let d = 0; d < W; d++) { out[d] = a[opp[n * W + d]]; op[d] = pl[opp[n * W + d]]; oc[d] = ch[opp[n * W + d]] }
        // REV (the user's 'state-chosen, reversible' /t): one trade, chosen from what every trade keeps - the count and the heading
        // sum - and the tick; a swap keeps both, so the map is its own inverse (a bijection), with no coin and no point's name in it
        if (TRADE && REV) { let k = 0, sx = 0, sy = 0, sz = 0; for (let d = 0; d < W; d++) if (out[d]) { k++; sx += s.offset[d * 3]; sy += s.offset[d * 3 + 1]; sz += s.offset[d * 3 + 2] }
          const j = h32(9, t, k, sx + 64, sy + 64, sz + 64) % trades.length, [p, q, e, f] = trades[j]
          const sw = (x, y) => { const u = out[x]; out[x] = out[y]; out[y] = u; const v = op[x]; op[x] = op[y]; op[y] = v; const w = oc[x]; oc[x] = oc[y]; oc[y] = w }
          if (out[p] && out[q] && !out[e] && !out[f] && across[n*W+e] >= 0 && across[n*W+f] >= 0 || !out[p] && !out[q] && out[e] && out[f] && across[n*W+p] >= 0 && across[n*W+q] >= 0) { sw(p, e); sw(q, f) } }
        else if (TRADE) for (let j = 0; j < trades.length; j++) { const [p, q, e, f] = trades[j]; if (h32(3, n, t, j) & 1) { if (out[p] && out[q] && !out[e] && !out[f] && across[n*W+e] >= 0 && across[n*W+f] >= 0) { out[p] = out[q] = 0; out[e] = out[f] = 1; op[e] = op[p]; op[f] = op[q]; op[p] = op[q] = 0; oc[e] = oc[p]; oc[f] = oc[q]; oc[p] = oc[q] = 0 } else if (!out[p] && !out[q] && out[e] && out[f] && across[n*W+p] >= 0 && across[n*W+q] >= 0) { out[p] = out[q] = 1; out[e] = out[f] = 0; op[p] = op[e]; op[q] = op[f]; op[e] = op[f] = 0; oc[p] = oc[e]; oc[q] = oc[f]; oc[e] = oc[f] = 0 } } }
        for (let d = 0; d < W; d++) { a[n * W + d] = out[d]; pl[n * W + d] = out[d] ? op[d] : 0; ch[n * W + d] = out[d] ? oc[d] : 0 } continue }
      // a hub of several points: a member nothing came into lights its ways out of the hub and is handed back (itself, or the root its
      // newest member - G's unfold: 'into[x] < 0 ? last : x'); the rest route each arrival along its line through inner edges to a way out
      const quiet = new Set(); for (const m of ms) { let km = 0; for (let d = 0; d < W; d++) km += a[m * W + d]; if (km === 0 && !blocked[m]) quiet.add(m) }
      const outs = []; for (const m of ms) for (let d = 0; d < W; d++) { const r = m * W + d, q = across[r]; if (!a[r]) continue // a ray on an inner way (its edge became inner at a fold) is routed too: nothing is lost
        let x = opp[r], hops = 0; while (true) { const y = across[x]; if (y < 0 || root(ptOf(y)) !== h || hops > ms.length * W) break; x = opp[y]; hops++ }
        outs.push([x, pl[r], ch[r], hops, r]) }
      // two rays on one line inside a hub, heading alike, reach one way out: the one ahead (fewer inner steps) leaves, the one behind waits on its way
      outs.sort((p, q) => p[3] - q[3]); { const took = new Set(); for (const o of outs) { if (took.has(o[0])) o[0] = o[4]; took.add(o[0]) } }
      for (const m of ms) for (let d = 0; d < W; d++) { a[m * W + d] = 0; pl[m * W + d] = 0; ch[m * W + d] = 0 }
      if (process.env.DBG) { const seen = new Map(); for (const [x, v] of outs) seen.set(x, (seen.get(x) ?? 0) + 1); const dup = [...seen.values()].filter(c => c > 1).length; if (dup) console.error('t', t, 'hub', h, 'size', ms.length, 'collisions', dup) }
      for (const [x, v, c] of outs) { a[x] = 1; pl[x] = v; ch[x] = c }
      // HUBT: /t at a hub too - at each member, on its ways out of the hub, as at a single point
      if (HUBT && TRADE) for (const m of ms) { const ext = d => { const q = across[m * W + d]; return q >= 0 && root(ptOf(q)) !== h }
        if (REV) { let k = 0, sx = 0, sy = 0, sz = 0; for (let d = 0; d < W; d++) if (a[m * W + d]) { k++; sx += s.offset[d * 3]; sy += s.offset[d * 3 + 1]; sz += s.offset[d * 3 + 2] }
          const [p, q, e, f] = trades[h32(9, t, k, sx + 64, sy + 64, sz + 64) % trades.length], A = x => a[m * W + x]
          if ((A(p) && A(q) && !A(e) && !A(f) || !A(p) && !A(q) && A(e) && A(f)) && ext(p) && ext(q) && ext(e) && ext(f)) for (const [x, y] of [[p, e], [q, f]]) { const X = m * W + x, Y = m * W + y; [a[X], a[Y]] = [a[Y], a[X]]; [pl[X], pl[Y]] = [pl[Y], pl[X]]; [ch[X], ch[Y]] = [ch[Y], ch[X]] } }
        else for (let j = 0; j < trades.length; j++) { const [p, q, e, f] = trades[j]; if (!(h32(3, m, t, j) & 1) || !ext(p) || !ext(q) || !ext(e) || !ext(f)) continue; const A = x => a[m * W + x]
          if (A(p) && A(q) && !A(e) && !A(f) || !A(p) && !A(q) && A(e) && A(f)) for (const [x, y] of [[p, e], [q, f]]) { const X = m * W + x, Y = m * W + y; [a[X], a[Y]] = [a[Y], a[X]]; [pl[X], pl[Y]] = [pl[Y], pl[X]]; [ch[X], ch[Y]] = [ch[Y], ch[X]] } } }
      for (const m of quiet) { made++; for (let d = 0; d < W; d++) { const r = m * W + d, q = across[r]; const o = opp[r], qo = across[o]; if (o !== r && q >= 0 && qo >= 0 && root(ptOf(q)) !== h && root(ptOf(qo)) !== h && r < o && !a[r] && !a[o]) { a[r] = a[o] = 1; const sg = POL ? (h32(7, t, r) & 1 ? 1 : -1) : 0; pl[r] = sg; pl[o] = -sg; ch[r] = ch[o] = 0 } }
        if (m !== h) unfolds.push(m); else { let best = -1; for (const x of ms) if (x !== h && !quiet.has(x) && (best < 0 || foldT[x] > foldT[best] || (foldT[x] === foldT[best] && x > best))) best = x; if (best >= 0) unfolds.push(best) } }
    } finally { if (process.env.DBG) { const s1_ = hubSum(ms); if (s1_ !== s0_) console.error('t', t, 'hub', h, 'size', ms.length, 'delta', s1_ - s0_) } } }
    const sP = process.env.DBG ? SP() : 0
    for (const x of unfolds) { into[x] = -1; back++ }
    blocked.fill(0)
    let lit = 0, live = 0, held = 0; for (let r = 0; r < N; r++) if (across[r] >= 0 && root(ptOf(r)) === ptOf(r) || true) { if (across[r] >= 0) { live++; lit += a[r] } }
    for (let n = 0; n < P; n++) if (into[n] >= 0) held++
    let plt = 0, pn = 0; if (PATCH >= 0) for (let n = 0; n < P; n++) if (inP[n]) for (let d = 0; d < W; d++) if (across[n * W + d] >= 0) { pn++; plt += a[n * W + d] }
    if (process.env.DBG && t > 0) { const z = SP(); if (globalThis.__last !== undefined && (sE !== globalThis.__last || sP !== sE || z !== sP)) console.error('t', t, 'E', sE - globalThis.__last, 'P', sP - sE, 'U', z - sP) ; globalThis.__last = z } else if (process.env.DBG) globalThis.__last = SP()
    if (hook) hook(t, a, into, pl, ch)
    let sp = 0, sq = 0; for (let r = 0; r < N; r++) { sp += pl[r]; sq += ch[r] }
    rows.push([lit / live, met / P, made / P, held / P, back / P, pn ? plt / pn : 0, sp, bounced / P, sq, nocarry / P])
  }
  return { a, into, rows }
}
const mode = process.env.MODE ?? 'rows'
if (mode === 'rows') { const { rows } = run(LIT, T); for (let t = 0; t < T; t += Math.max(1, T / 12 | 0)) console.log(t, rows[t].map(x => x.toFixed(4)).join(' ')) ; const tail = rows.slice(T / 2); console.log('mean2nd', [0,1,2,3].map(i => (tail.reduce((x, y) => x + y[i], 0) / tail.length).toFixed(4)).join(' ')) }
if (mode === 'hash') { let P_, C_; const { a, into } = run(LIT, T, -1, (t, a, i, p, c) => { P_ = p; C_ = c }); console.log(SHUF, createHash('sha1').update(a).update(Buffer.from(into.buffer)).update(Buffer.from(P_.buffer)).update(Buffer.from(C_.buffer)).digest('hex').slice(0, 12)) }
export const geo = { s, W, P, N, across, opp, ptOf }

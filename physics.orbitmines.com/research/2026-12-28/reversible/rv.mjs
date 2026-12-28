// A whole-tick reversible prototype (2026-12-28). Two phases, each an involution, so a tick is a bijection and turning every ray
// (reading each cell's ray as arriving instead of leaving: no data change) runs it back.
// State, per way-end cell: a (lit), pl (polarity), ch (charge); per edge: f, folded (kept on both its ends). Nothing else: hubs are
// the components of folded edges, read off f each phase.
// E, each edge: open, one end lit: the ray crosses. Open, both lit and annihilating (G: always; XOR: opposite polarity; XOR+XOR:
//   and charges cancelling): the edge folds, the two rays stay in its cells as the fold's record (exposed). Folded with an exposed
//   record: it unfolds, the two rays live again, each arrived at its own end (so P sends them apart). Anything else: as it is.
// P, each hub (a point alone, or a component of folded edges), on its open cells: each arrival goes on along its line through the
//   hub's folded edges and leaves by the line's other end (line identity kept); at a point alone, a state-chosen trade (REV, keyed
//   by the count and the heading sum, equivariant under turning). Records: where C holds, every record of the hub turns
//   exposed <-> hidden (hidden: the second cell's polarity flipped; G: its lit bit cleared).
import { join } from 'node:path'
const here = process.env.HERE, { space } = await import(join(here, 'physics/Space.ts'))
const L = +(process.env.L ?? 10), SEED = +(process.env.SEED ?? 1), POL = +(process.env.POL ?? 0), CH = +(process.env.CH ?? 0), TRADE = +(process.env.TRADE ?? 1), C = process.env.C ?? 'quiet', LINE = +(process.env.LINE ?? 0), MAKE = +(process.env.MAKE ?? 0), BATH = +(process.env.BATH ?? 0), FB = +(process.env.FB ?? 0)
const s = space({ geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }), W = s.W, P = s.P, N = P * W
const across = s.across, opp = s.opposite, off = s.offset, ptOf = r => Math.floor(r / W)
const h32 = (...x) => { let h = 2166136261 ^ SEED; for (const v of x) { h = Math.imul(h ^ (v & 0xffff), 16777619); h = Math.imul(h ^ (v >>> 16), 16777619) } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0 }
// trades: two ways for two with the same offset sum; the opp map takes a trade to a trade
const pairs = []; for (let a = 0; a < W; a++) for (let b = a + 1; b < W; b++) pairs.push([a, b])
const vs = d => [off[d * 3], off[d * 3 + 1], off[d * 3 + 2]], key = ([a, b]) => vs(a).map((x, i) => x + vs(b)[i]).join(',')
const by = new Map(); for (const p of pairs) { const k = key(p); if (!by.has(k)) by.set(k, []); by.get(k).push(p) }
const trades = []; for (const [k, g] of by) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { const [a, b] = g[i], [e, f] = g[j]; if (new Set([a, b, e, f]).size === 4) trades.push({ ab: [a, b], ef: [e, f], k }) }
const tkey = t => [t.ab.slice().sort((x, y) => x - y).join('.'), t.ef.slice().sort((x, y) => x - y).join('.')].sort().join('|')
const tidx = new Map(trades.map((t, i) => [tkey(t), i]))
const od = d => opp[d] // a point's ways are 0..W-1 at point 0 too: opp of way index d at any point is the same offset
const oppIdx = trades.map(t => tidx.get(tkey({ ab: t.ab.map(d => opp[d] % W), ef: t.ef.map(d => opp[d] % W) })))
const bySum = new Map(); trades.forEach((t, i) => { if (!bySum.has(t.k)) bySum.set(t.k, []); bySum.get(t.k).push(i) })
export const geo = { s, W, P, N, across, opp, ptOf }
const annihilating = (a, pl, ch, x, y) => a[x] && a[y] && (!POL || (pl[x] === -pl[y] && (!CH || ch[x] + ch[y] === 0)))
export function make(start) {
  const a = new Uint8Array(N), pl = new Int8Array(N), ch = new Int8Array(N), f = new Uint8Array(N)
  for (let r = 0; r < N; r++) if (across[r] >= 0 && h32(1, r, 999) / 4294967296 < start) { a[r] = 1; pl[r] = POL ? (h32(2, r, 998) & 1 ? 1 : -1) : 0; if (CH) ch[r] = (h32(4, r, 997) % 3) - 1 }
  if (FB) for (let r = 0; r < N; r++) if (across[r] > r && h32(6, r, 996) / 4294967296 < FB) { f[r] = f[across[r]] = 1 }
  return { a, pl, ch, f, t: 0, claims: [] }
}
const edges = []; for (let r = 0; r < N; r++) if (across[r] > r) edges.push(r)
const sw = (S, r, q) => { const { a, pl, ch } = S; [a[r], a[q]] = [a[q], a[r]]; [pl[r], pl[q]] = [pl[q], pl[r]]; [ch[r], ch[q]] = [ch[q], ch[r]] }
export function E(S, st) {
  const { a, pl, ch, f } = S
  for (const r of edges) { const q = across[r]
    if (!f[r]) {
      if (a[r] !== a[q]) { [a[r], a[q]] = [a[q], a[r]]; [pl[r], pl[q]] = [pl[q], pl[r]]; [ch[r], ch[q]] = [ch[q], ch[r]] }
      else if (annihilating(a, pl, ch, r, q)) { f[r] = f[q] = 1; st.fold++; if (LINE) sw(S, r, q) } // LINE: the pair goes on through each other, carried in the fold
    } else if (annihilating(a, pl, ch, r, q)) { f[r] = f[q] = 0; st.unfold++; if (LINE) sw(S, r, q) }
    else if (LINE && (a[r] || a[q])) sw(S, r, q) // inside a fold the carried rays cross as any ray does
  }
}
function hubs(f) { const par = new Int32Array(P).map((_, i) => i), find = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x }
  for (const r of edges) if (f[r]) { const x = find(ptOf(r)), y = find(ptOf(across[r])); if (x !== y) par[Math.max(x, y)] = Math.min(x, y) }
  const m = new Map(); for (let n = 0; n < P; n++) { const h = find(n); if (!m.has(h)) m.set(h, []); m.get(h).push(n) } return m }
// toggling a record: exposed <-> hidden. The record lives on (lo, hi) = its edge's two cells, lo < hi.
const toggle = (S, lo, hi) => { if (POL) S.pl[hi] = -S.pl[hi]; else S.a[hi] ^= 1 }
const isRecord = (S, lo, hi) => LINE ? S.a[lo] + S.a[hi] : POL ? S.a[lo] && S.a[hi] : S.a[lo] === 1
function Pp0(S, st) {
  const { a, pl, ch, f } = S, M = hubs(f); S.claims = []
  for (const [h, ms] of M) {
    let k = 0; const open = [], recs = []
    for (const m of ms) for (let d = 0; d < W; d++) { const r = m * W + d; if (across[r] < 0) continue; if (f[r]) { if (r < across[r] && isRecord(S, r, across[r])) recs.push([r, across[r]]) } else { open.push(r); k += a[r] } }
    // records: where C holds, every record of the hub flips exposed <-> hidden (C is read off what routing keeps: the count k)
    const c = LINE ? false : C === 'quiet' ? k === 0 : C === 'busy' ? k > 0 : false
    if (c) for (const [lo, hi] of recs) { toggle(S, lo, hi); st.toggle++ }
    if (ms.length === 1 && MAKE) { // MAKE: a point nothing came into lights every line as a pair (G's /2), and its exact inverse: every way
      // arriving lit in that very pattern goes dark. An involution of the point's cells: {all dark} <-> {all lit, the pattern}
      const n = h, sg = r => POL ? ((h32(7, Math.min(r, opp[r])) & 1 ? 1 : -1) * (r < opp[r] ? 1 : -1)) : 0
      let live = 0, all = true; for (let d = 0; d < W; d++) { const r = n * W + d; if (across[r] < 0) continue; live++; if (!a[r] || pl[r] !== -sg(r) || ch[r]) all = false }
      if (k === 0) { for (let d = 0; d < W; d++) { const r = n * W + d; if (across[r] < 0) continue; a[r] = 1; pl[r] = sg(r); ch[r] = 0 } st.made++; continue }
      if (all && k === live) { for (let d = 0; d < W; d++) { const r = n * W + d; a[r] = 0; pl[r] = 0; ch[r] = 0 } st.unmade++; continue } }
    if (ms.length === 1) { const n = h, X = new Uint8Array(W), Xp = new Int8Array(W), Xc = new Int8Array(W)
      // straight on: what arrived by way d leaves by opp d
      for (let d = 0; d < W; d++) { const r = n * W + d, o = opp[r]; X[o - n * W] = a[r]; Xp[o - n * W] = pl[r]; Xc[o - n * W] = ch[r] }
      if (TRADE && k >= 2) { // state-chosen trade on what leaves: keyed by (k, offset sum), equivariant under the opp map
        let sx = 0, sy = 0, sz = 0; for (let d = 0; d < W; d++) if (X[d]) { sx += off[d * 3]; sy += off[d * 3 + 1]; sz += off[d * 3 + 2] }
        const fits = j => { const t = trades[j]; return (X[t.ab[0]] && X[t.ab[1]] && !X[t.ef[0]] && !X[t.ef[1]]) || (!X[t.ab[0]] && !X[t.ab[1]] && X[t.ef[0]] && X[t.ef[1]]) }
        // the candidates: trades whose pair sums are in the config's... any trade; pick j by a hash of the canonical (k, ±sum)
        const pos = sx > 0 || (sx === 0 && (sy > 0 || (sy === 0 && sz > 0)))
        let j = -1
        if (sx || sy || sz) { const j0 = h32(9, k, pos ? sx + 64 : -sx + 64, pos ? sy + 64 : -sy + 64, pos ? sz + 64 : -sz + 64) % trades.length; j = pos ? j0 : oppIdx[j0] }
        else { // a zero sum: only trades the opp map keeps
          const sym = trades.map((_, i) => i).filter(i => oppIdx[i] === i); if (sym.length) j = sym[h32(9, k, 1) % sym.length] }
        if (j >= 0 && fits(j)) { const t = trades[j], sw = (x, y) => { [X[x], X[y]] = [X[y], X[x]]; [Xp[x], Xp[y]] = [Xp[y], Xp[x]]; [Xc[x], Xc[y]] = [Xc[y], Xc[x]] }
          // which of e, f takes a's ray: the one whose sum pairing keeps order under opp too (a<->e, b<->f as the trade lists them)
          sw(t.ab[0], t.ef[0]); sw(t.ab[1], t.ef[1]); st.trade++ } }
      for (let d = 0; d < W; d++) { const r = n * W + d; a[r] = X[d]; pl[r] = Xp[d]; ch[r] = Xc[d] } continue }
    // a hub: each arrival leaves by its line's other end
    if (LINE) { const mi = []; for (const m of ms) for (let d = 0; d < W; d++) { const x = m * W + d; if (across[x] >= 0 && f[x] && a[x]) { const o = opp[x], inner = across[o] >= 0 && f[o], y = inner ? o : x
          // BATH (the critic's (4)): at its segment's end a carried ray goes on, claiming the edge ahead to fold and the one behind to unfold (settled at P's end)
          if (BATH && !inner && across[o] >= 0) S.claims.push([o, x, pl[x], ch[x]]); else mi.push([y, pl[x], ch[x]]); a[x] = 0; pl[x] = 0; ch[x] = 0 } }
      for (const [y, p, q] of mi) { if (a[y]) st.clash++; a[y] = 1; pl[y] = p; ch[y] = q; st.carried++ } }
    const mv = []; for (const r of open) if (a[r]) { let x = opp[r], hops = 0; while (across[x] >= 0 && f[x] && hops <= ms.length * W) { x = opp[across[x]]; hops++ } mv.push([x, pl[r], ch[r]]); }
    for (const r of open) { a[r] = 0; pl[r] = 0; ch[r] = 0 }
    for (const [x, p, q] of mv) { if (a[x]) st.clash++; a[x] = 1; pl[x] = p; ch[x] = q }
  }
}
export function Pp(S, st) { Pp0(S, st); if (BATH) settle(S, st) }
function settle(S, st) { const { a, pl, ch, f } = S, cnt = new Map()
  for (const [o] of S.claims) { const e = Math.min(o, across[o]); cnt.set(e, (cnt.get(e) ?? 0) + 1) }
  for (const [o, x, p, q] of S.claims) { const e = Math.min(o, across[o])
    if (cnt.get(e) === 1 && !a[o] && !a[across[o]] && !f[o]) { f[o] = f[across[o]] = 1; a[o] = 1; pl[o] = p; ch[o] = q; st.moved++
      if (!a[x] && !a[across[x]]) { f[x] = f[across[x]] = 0; st.left++ } }
    else { if (a[x]) st.clash++; a[x] = 1; pl[x] = p; ch[x] = q } } // else it turns back on its own way
  S.claims = [] }
export function stats(S) { const { a, f } = S; let lit = 0, live = 0, rec = 0, folds = 0
  for (let r = 0; r < N; r++) { if (across[r] < 0) continue; if (f[r]) { if (r < across[r]) { folds++; rec += isRecord(S, r, across[r]) ? (LINE ? isRecord(S, r, across[r]) : 1) : 0 } } else { live++; lit += a[r] } }
  const M = hubs(f); let held = 0, big = 0; for (const ms of M.values()) { if (ms.length > 1) held += ms.length; big = Math.max(big, ms.length) }
  let sp = 0, sq = 0; for (let r = 0; r < N; r++) if (a[r] && !f[r]) { sp += S.pl[r]; sq += S.ch[r] }
  return { rho: lit / live, folds: folds / P, rec: rec / P, held: held / P, big, sp, sq } }
export const snap = S => Buffer.concat([S.a, S.pl, S.ch, S.f].map(x => Buffer.from(x.buffer.slice(0))))

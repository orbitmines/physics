// The second-order (Fredkin) tick over the two-phase rules (the user 2026-12-28, "Fixed 2x memory"): S(t+1) = F(S(t)) (-) S(t-1),
// F = one two-phase tick of G's rules as they stand (meetings annihilate and fold, a point nothing came into lights every line and
// is handed back a fold, the block); (-) is XOR on bits and subtraction mod 3 on the signed fields. Per cell a, pl, ch; per edge f.
// Run back: swap the two slices. FK=0: F alone (the two-phase tick, dissipative). FORM=dev: S(t+1) = R S(t) (+) D(S(t)) (+) R^-1 S(t) (+) S(t-1),
// R the reversible streaming, D = F (+) R the many-to-one part: free rays stay ballistic (the critic's trap), the deviation runs on.
import { join } from 'node:path'
const here = process.env.HERE, { space } = await import(join(here, 'physics/Space.ts'))
const L = +(process.env.L ?? 10), SEED = +(process.env.SEED ?? 1), POL = +(process.env.POL ?? 0), CH = +(process.env.CH ?? 0), FK = +(process.env.FK ?? 1), FORM = process.env.FORM ?? 'plain'
const s = space({ geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }), W = s.W, P = s.P, N = P * W, across = s.across, opp = s.opposite, ptOf = r => Math.floor(r / W)
const h32 = (...x) => { let h = 2166136261 ^ SEED; for (const v of x) { h = Math.imul(h ^ (v & 0xffff), 16777619); h = Math.imul(h ^ (v >>> 16), 16777619) } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0 }
const edges = []; for (let r = 0; r < N; r++) if (across[r] > r) edges.push(r)
export const geo = { s, W, P, N, across, opp, ptOf }
export const blank = () => ({ a: new Uint8Array(N), pl: new Int8Array(N), ch: new Int8Array(N), f: new Uint8Array(N) })
export function start(lit, stream = false) { const S = blank(); for (let r = 0; r < N; r++) if (across[r] >= 0 && (!stream || s.offset[(r % W) * 3] > 0) && h32(1, r, 999) / 4294967296 < lit) { S.a[r] = 1; S.pl[r] = POL ? (h32(2, r, 998) & 1 ? 1 : -1) : 0; if (CH) S.ch[r] = (h32(4, r, 997) % 3) - 1 } return S }
const copy = S => ({ a: S.a.slice(), pl: S.pl.slice(), ch: S.ch.slice(), f: S.f.slice() })
function hubs(f) { const par = new Int32Array(P).map((_, i) => i), find = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x }
  for (const r of edges) if (f[r]) { const x = find(ptOf(r)), y = find(ptOf(across[r])); if (x !== y) par[Math.max(x, y)] = Math.min(x, y) }
  const m = new Map(); for (let n = 0; n < P; n++) { const h = find(n); if (!m.has(h)) m.set(h, []); m.get(h).push(n) } return m }
// F: one two-phase tick (dissipative, as G's rules are). REV: only the reversible streaming (crossing, alike no-swap, routing)
export function F(S0, t, st, REV = false) {
  const S = copy(S0), { a, pl, ch, f } = S, blocked = new Uint8Array(P)
  for (const r of edges) for (const x of [r, across[r]]) if (a[x] && !f[x]) { const y = across[opp[x]]; if (y >= 0) blocked[ptOf(y)] = 1 }
  for (const r of edges) { const q = across[r]; if (f[r]) continue
    const meet = a[r] && a[q], ann = !REV && meet && (!POL || (pl[r] === -pl[q] && (!CH || ch[r] + ch[q] === 0)))
    if (ann) { a[r] = a[q] = 0; pl[r] = pl[q] = ch[r] = ch[q] = 0; f[r] = f[q] = 1; st.met++ } else if (!meet && (a[r] || a[q])) { [a[r], a[q]] = [a[q], a[r]]; [pl[r], pl[q]] = [pl[q], pl[r]]; [ch[r], ch[q]] = [ch[q], ch[r]] } }
  const M = hubs(f)
  for (const [h, ms] of M) { let k = 0; for (const m of ms) for (let d = 0; d < W; d++) { const r = m * W + d; if (across[r] >= 0 && !f[r]) k += a[r] }
    const endOf = r => { let x = opp[r], hops = 0; while (across[x] >= 0 && f[x] && hops <= ms.length * W) { x = opp[across[x]]; hops++ } return x }
    if (!REV && k === 0 && !blocked[h]) { st.made++
      for (const m of ms) for (let d = 0; d < W; d++) { const r = m * W + d; if (across[r] < 0 || f[r]) continue; const o = endOf(r); if (o < r || f[o] || across[o] < 0) continue; const sg = POL ? (h32(7, t, r) & 1 ? 1 : -1) : 0; a[r] = 1; pl[r] = sg; ch[r] = 0; if (o !== r) { a[o] = 1; pl[o] = -sg; ch[o] = 0 } }
      let lo = -1; for (const m of ms) for (let d = 0; d < W; d++) { const r = m * W + d; if (across[r] >= 0 && f[r] && r < across[r] && (lo < 0 || r < lo)) lo = r } if (lo >= 0) { f[lo] = f[across[lo]] = 0 }
      continue }
    const mv = []; for (const m of ms) for (let d = 0; d < W; d++) { const r = m * W + d; if (across[r] < 0 || f[r] || !a[r]) continue; mv.push([endOf(r), pl[r], ch[r]]); a[r] = 0; pl[r] = 0; ch[r] = 0 }
    for (const [x, p, q] of mv) { if (a[x]) st.clash++; a[x] = 1; pl[x] = p; ch[x] = q } }
  return S
}
const m3 = (x, y) => (((x - y) % 3) + 4) % 3 - 1, p3 = (x, y) => (((x + y) % 3) + 4) % 3 - 1
const sub = (n, p) => { for (let r = 0; r < N; r++) { n.a[r] ^= p.a[r]; n.f[r] ^= p.f[r]; n.pl[r] = m3(n.pl[r], p.pl[r]); n.ch[r] = m3(n.ch[r], p.ch[r]) } return n }
const add = (n, p) => { for (let r = 0; r < N; r++) { n.a[r] ^= p.a[r]; n.f[r] ^= p.f[r]; n.pl[r] = p3(n.pl[r], p.pl[r]); n.ch[r] = p3(n.ch[r], p.ch[r]) } return n }
// R^-1 of the streaming: turn (read cells as arrivals), stream, turn back = the two phases in reverse order on the reversible core
const Rinv = (S, t, st) => { const A = F(S, t, st, true); return A } // the reversible core is its own inverse on this cell reading only up to the phase order: approximated
export function step(prev, cur, t, st) { if (!FK) return F(cur, t, st)
  if (FORM === 'plain') return sub(F(cur, t, st), prev)
  return sub(add(F(cur, t, st), Rinv(cur, t, st)), prev) }
export function stats(S) { let lit = 0, open = 0, folds = 0, sp = 0, sq = 0; for (let r = 0; r < N; r++) { if (across[r] < 0) continue; if (S.f[r]) { if (r < across[r]) folds++ } else { open++; lit += S.a[r]; if (S.a[r]) { sp += S.pl[r]; sq += S.ch[r] } } } return { rho: lit / open, folds: folds / P, sp, sq, lit } }
export const same = (A, B) => { let k = 0, n = 0; for (const x of ['a', 'pl', 'ch', 'f']) for (let r = 0; r < N; r++) { n++; if (A[x][r] === B[x][r]) k++ } return k / n }

// T3: G's own /c + /t + /1 in a dark box (creation and sources removed from the theory, a control, not physics). Random sets of K rays
// in a small cluster; for TT ticks record the state, and look for displaced recurrences: the lit set at t2 equal to the lit set at t1
// shifted by d != 0 (as a set of (point, way)), with |d|/(t2 - t1) < 1. Also Σ heading (exact), ray count, trades a tick, spread.
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-qa/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const th: any = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8')); th.rules = th.rules.filter((r: any) => r.id === '/1' || r.id === '/c' || r.id === '/t')
const N = +(process.env.N ?? 16), TT = +(process.env.TT ?? 64), TRIALS = +(process.env.TRIALS ?? 200), GEO = process.env.GEO ?? 'EVEN24'
const space = GEO === 'EVEN24' ? { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] } : { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [N, N, N], ends: ['closed', 'closed', 'closed'] }
const w: any = new World({ theory: th, space, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' }, sources: [] } as any)
const s = w.space, W = s.W, P = s.P, R = P * W, S0 = w.save()
const pos = (n: number) => [s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2]], L = (s.at.length / 3) ? null : null
const ext = [0, 1, 2].map(i => { let lo = 1e9, hi = -1e9; for (let n = 0; n < P; n++) { lo = Math.min(lo, s.at[n * 3 + i]); hi = Math.max(hi, s.at[n * 3 + i]) } return [lo, hi] })
const box = ext.map(([lo, hi]) => hi - lo + (GEO === 'EVEN24' ? 1 : .5)), wrap = (v: number, i: number) => { let x = v % box[i]; if (x > box[i] / 2) x -= box[i]; if (x < -box[i] / 2) x += box[i]; return x }
const centre = (() => { let best = 0, bd = 1e9; for (let n = 0; n < P; n++) { const d = Math.hypot(...pos(n)); if (d < bd) { bd = d; best = n } } return best })()
const near = [...Array(P).keys()].filter(n => Math.hypot(...[0, 1, 2].map(i => wrap(s.at[n * 3 + i] - s.at[centre * 3 + i], i))) < (+(process.env.RAD ?? 1.6)))
let rng = 12345; const rand = () => (rng = (rng * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff
const out: any[] = [], tally = { trials: 0, recur: 0, recurSlow: 0, headingBroken: 0 }
for (let tr = 0; tr < TRIALS; tr++) {
  const K = 2 + (tr % 7); w.load(S0); w.of.active.fill(0); const lit = new Set<number>()
  const CTRL = tr < +(process.env.CTRL ?? 0), d0 = Math.floor(rand() * W)
  const CONV = !CTRL && process.env.CONV && tr % 2 === 0
  if (CONV) { // aimed: each ray placed tau steps back along its way from the centre (one or two meeting ticks), so they converge
    let guard = 0; while (lit.size < K && guard++ < 1000) { const d = Math.floor(rand() * W), tau = 1 + Math.floor(rand() * 3); let n = centre, ok = true
      for (let k = 0; k < tau; k++) { const b = s.across[n * W + s.opposite[n * W + d]]; if (b < 0) { ok = false; break } n = Math.floor(b / W) }
      if (ok && s.across[n * W + d] >= 0) lit.add(n * W + d) } }
  else while (lit.size < K) { const n = near[Math.floor(rand() * near.length)], d = CTRL ? d0 : Math.floor(rand() * W), r = n * W + d; if (s.across[r] >= 0) lit.add(r) }
  for (const r of lit) w.of.active[r] = 1
  const H = () => { const h = [0, 0, 0]; let c = 0; for (let r = 0; r < R; r++) if (w.of.active[r]) { c++; for (let i = 0; i < 3; i++) h[i] += s.offset[(r % W) * 3 + i] } return [h, c] }
  const [h0] = H(), hist: { set: number[], cm: number[], c: number }[] = []; let broke = false, trades = 0, prevKey = ''
  for (let t = 0; t <= TT; t++) {
    const set: number[] = []; for (let r = 0; r < R; r++) if (w.of.active[r]) set.push(r)
    if (!set.length) { hist.push({ set, cm: [0, 0, 0], c: 0 }); break }
    // centre of the lit points (unwrapped about the first ray's point)
    const n0 = Math.floor(set[0] / W), cm = [0, 1, 2].map(i => set.reduce((a, r) => a + wrap(s.at[Math.floor(r / W) * 3 + i] - s.at[n0 * 3 + i], i), 0) / set.length + s.at[n0 * 3 + i])
    hist.push({ set, cm, c: set.length }); { const k = set.map(r => r % W).sort((a, b) => a - b).join(','); if (prevKey && k !== prevKey) trades++; prevKey = k }
    const [h, c] = H(); if (h.some((v, i) => v !== h0[i])) broke = true
    if (t < TT) { const pre = Uint8Array.from(w.of.active); w.run(1); let moved = 0; for (let r = 0; r < R; r++) if (w.of.active[r] && !pre[r]) moved++ }
  }
  // displaced recurrences: same ways, points shifted by one d
  const key = (set: number[]) => set.map(r => r % W).sort((a, b) => a - b).join(',')
  let rec: any = null
  for (let t2 = 1; t2 < hist.length && !rec; t2++) for (let t1 = 0; t1 < t2 && !rec; t1++) {
    const A = hist[t1].set, B = hist[t2].set; if (A.length !== B.length || !A.length || key(A) !== key(B)) continue
    const d = [0, 1, 2].map(i => wrap(s.at[Math.floor(B[0] / W) * 3 + i] - s.at[Math.floor(A.find(r => r % W === B[0] % W)! / W) * 3 + i], i))
    const shifted = new Set(A.map(r => { const p = pos(Math.floor(r / W)).map((v, i) => v + d[i]); return r % W + ':' + p.map((v, i) => wrap(v, i).toFixed(2)).join(',') }))
    const ok = B.every(r => shifted.has(r % W + ':' + pos(Math.floor(r / W)).map((v, i) => wrap(v, i).toFixed(2)).join(',')))
    const dl = Math.hypot(...d); if (ok && dl > 1e-9) rec = { t1, t2, d, v: dl / (t2 - t1), K: A.length }
  }
  tally.trials++; if (broke) tally.headingBroken++
  if (rec) { tally.recur++; if (rec.v < .999) tally.recurSlow++ }
  out.push({ K, final: hist[hist.length - 1].c, rec, broke, trades, ctrl: CTRL })
}
const ctrl = out.filter(o => o.ctrl); console.error('control: recur', ctrl.filter(o => o.rec).length, 'of', ctrl.length, ctrl.map(o => o.rec?.v?.toFixed(3)).join(' '))
const slow = out.filter(o => o.rec && o.rec.v < .999)
console.log(JSON.stringify({ GEO, N, TT, tally, slow: slow.slice(0, 20), byK: [2, 3, 4, 5, 6, 7, 8].map(K => { const o = out.filter(x => x.K === K); return [K, o.length, o.filter(x => x.rec).length, +(o.reduce((a, x) => a + x.final, 0) / o.length).toFixed(2), +(o.reduce((a, x) => a + x.trades, 0) / o.length).toFixed(2)] }) }))

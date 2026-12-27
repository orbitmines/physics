// J1 (scratch, not a rule): a closed space whose joins are carried by the heading of the rays on them, three readings.
// Built as the researcher's T5 harness (r8/t5/t5.mjs): the closed space is kept in a storage half (x > CUTX), its lattice ways to the
// outside become joins (y, d) <-> (q + D_i, dq) onto the arena; the arena way the join takes is cut while it is taken; re-pointing a join
// moves its ambient end x_i = q + D_i, and the ray on that ambient slot goes with it. Uncovered points keep what they had (ghost).
// MOVE: a = each join on its own: an inward ray on it (lit at x heading in, the join's inner end dark) moves D_i one hop along that way;
//       b = each join moves with chance |h| along the way nearest h, h the mean (in - out) heading over its own point's and its graph
//           neighbours' joins;  c = the whole piece: S += H(t - LAG), H the summed (in - out) heading; when S along a way's unit reaches 1,
//           every join steps one hop along it and S loses that unit. LAG = the closed graph's diameter (news through its own rays).
//       none = joins held (the twin).
// DRIVE=k,Tend: every k ticks from T0 to Tend all joins step +x (one 0.5 hop), then the rule alone. SRC=R: a held source b SRCB at AX - R.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.APP
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts'))
const theory = read.theory(readFileSync(process.env.THFILE ?? join(here, 'physics/theories/G.ray'), 'utf8'))
const NX = +(process.env.NX ?? 69), NY = +(process.env.NY ?? 25), T = +(process.env.T ?? 200), T0 = +(process.env.T0 ?? 40), TL = 20
const MOVE = process.env.MOVE ?? 'none', CX = +(process.env.CX ?? 11), AX = +(process.env.AX ?? -3), CUTX = +(process.env.CUTX ?? 4.75), SEEDS = +(process.env.SEEDS ?? 1), S0 = +(process.env.S0 ?? 1)
const [DK, DEND] = (process.env.DRIVE ?? '0,0').split(',').map(Number), SRC = process.env.SRC ? +process.env.SRC : null
const GG = process.env.GRAPH === '24' ? JSON.parse(readFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/graphs2.json', 'utf8')).S3_24 : JSON.parse(readFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/graphs.json', 'utf8')).S3
const X4 = GG.X, NV = X4.length
const adj = Array.from({ length: NV }, () => []); for (const [a, b] of GG.E) { adj[a].push(b); adj[b].push(a) }
const diam = (() => { let m = 0; for (let s = 0; s < NV; s++) { const d = new Array(NV).fill(-1); d[s] = 0; const q = [s]; for (let i = 0; i < q.length; i++) for (const b of adj[q[i]]) if (d[b] < 0) { d[b] = d[q[i]] + 1; q.push(b) } m = Math.max(m, ...d) } return m })()
const LAG = +(process.env.LAG ?? diam)
const spaceSetup = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [NX, NY, NY], ends: ['open', 'open', 'open'] }
const plain = new World({ theory, space: spaceSetup, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' }, sources: [] }), s0 = plain.space, W0 = s0.W
const ck = (x, y, z) => `${Math.round(x * 2)},${Math.round(y * 2)},${Math.round(z * 2)}`, at = new Map(); for (let n = 0; n < s0.P; n++) at.set(ck(s0.at[n * 3], s0.at[n * 3 + 1], s0.at[n * 3 + 2]), n)
const P3 = n => [s0.at[n * 3], s0.at[n * 3 + 1], s0.at[n * 3 + 2]], ptOf = (n, dx) => at.get(ck(s0.at[n * 3] + dx[0], s0.at[n * 3 + 1] + dx[1], s0.at[n * 3 + 2] + dx[2])) ?? -1
// each lattice way's hop, read at the box's middle point
const mid = at.get(ck(0, 0, 0)), hop = [...Array(W0).keys()].map(d => { const o = s0.across[mid * W0 + d]; if (o < 0) return [0, 0, 0]; const b = Math.floor(o / W0); return [0, 1, 2].map(i => s0.at[b * 3 + i] - s0.at[mid * 3 + i]) }), hn = hop.map(h => Math.hypot(...h) || 1), hu = hop.map((h, d) => h.map(c => c / hn[d]))
const R0 = n => Math.hypot(s0.at[n * 3] - CX, s0.at[n * 3 + 1], s0.at[n * 3 + 2]), order = [...Array(s0.P).keys()].sort((a, b) => R0(a) - R0(b) || a - b), ball = order.slice(0, NV), inBall = new Set(ball)
const vr = X4.map(v => Math.hypot(v[0], v[1], v[2])), vorder = [...X4.keys()].sort((a, b) => vr[a] - vr[b]), assign = new Array(NV), taken = new Set()
for (let i = 0; i < NV;) { const shell = vorder.filter(v => Math.abs(vr[v] - vr[vorder[i]]) < 1e-6), pts = ball.slice(i, i + shell.length)
  for (const v of shell) { let best = -1, bd = -9; const u = X4[v].slice(0, 3).map(c => c / (vr[v] || 1)); for (const p of pts) if (!taken.has(p)) { const q = [s0.at[p * 3] - CX, s0.at[p * 3 + 1], s0.at[p * 3 + 2]], rp = Math.hypot(...q) || 1, d = (q[0] * u[0] + q[1] * u[1] + q[2] * u[2]) / rp; if (d > bd) { bd = d; best = p } } assign[v] = best; taken.add(best) }
  i += shell.length }
const vertexAt = new Map(assign.map((p, v) => [p, v]))
const edits = []
for (const a of ball) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (inBall.has(b) && a < b) edits.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } }
for (const [a, b] of GG.E) edits.push({ do: 'join', from: s0.key(assign[a]), to: s0.key(assign[b]) })
let srcKey = null; if (SRC !== null) { const n = at.get(ck(AX - SRC, 0, 0)); if (n === undefined) throw new Error('source not on the lattice'); srcKey = s0.key(n) }
const res = []
for (let seed = S0; seed < S0 + SEEDS; seed++) {
  const w = new World({ theory, space: spaceSetup, events: [...edits.map(edit => ({ tick: 0, edit })), { tick: TL, edit: { do: 'light', points: { at: ball.map(n => s0.key(n)) }, polarity: 1, charge: 0, ways: `i >= ${W0}` } }],
    readings: AS_WRITTEN, seed, start: { lit: '.2' }, sources: srcKey ? [{ name: 'S', points: { at: [srcKey] }, bright: process.env.SRCB ?? '.05' }] : [] })
  const s = w.space, W = s.W, acr = w.of.across
  for (const p of ball) { const v = vertexAt.get(p), ways = [...Array(W - W0).keys()].map(k => W0 + k).filter(d => s.across[p * W + d] >= 0)
    const dir = d => { const q = Math.floor(s.across[p * W + d] / W), u = vertexAt.get(q); return X4[u].map((c, i) => c - X4[v][i]) }, free = new Set(ways), pairs = []
    for (const a of ways) for (const b of ways) if (a < b) pairs.push([dir(a).reduce((x, c, i) => x + c * dir(b)[i], 0), a, b])
    pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[p * W + a] = p * W + b; s.opposite[p * W + b] = p * W + a; free.delete(a); free.delete(b) } }
  w.of.opposite.set(s.opposite)
  const L = []; for (const y of ball) for (let d = 0; d < W0; d++) { const o = acr[y * W + d]; if (o < 0) continue; const q = Math.floor(o / W); if (inBall.has(q)) continue; L.push([y, d, q, o % W]) }
  for (const [y, d, q, dq] of L) { acr[y * W + d] = -1; acr[q * W + dq] = -1 }
  for (let n = 0; n < s.P; n++) for (let d = 0; d < W0; d++) { const o = acr[n * W + d]; if (o < 0) continue; const m = Math.floor(o / W); if ((s.at[n * 3] < CUTX) !== (s.at[m * 3] < CUTX)) { acr[n * W + d] = -1; acr[o] = -1 } }
  const base = Int32Array.from(acr), keys = ['active', 'polarity', 'charge', 'bounced'].filter(k => w.of[k]?.length === s.P * W), A = keys.map(k => w.of[k])
  const D = L.map(() => [AX - CX, 0, 0]), J = L.map(() => null), owner = new Map()
  // the joins of a ball point and of its graph neighbours (reading b)
  const byY = new Map(); L.forEach(([y], i) => { if (!byY.has(y)) byY.set(y, []); byY.get(y).push(i) })
  const nbJ = L.map(([y]) => { const v = vertexAt.get(y); return [y, ...adj[v].map(u => assign[u])].flatMap(z => byY.get(z) ?? []) })
  const unplace = i => { const j = J[i]; if (!j) return null; const r = j.x * W + j.dq, mv = A.map(a => a[r]); A.forEach(a => a[r] = 0); acr[r] = base[r]; if (base[r] >= 0) acr[base[r]] = r; owner.delete(r); J[i] = null; return mv }
  const place = (i, mv) => { const [y, d, q, dq] = L[i], x = ptOf(q, D[i]); if (x < 0 || x * 1 !== x) return false; const r = x * W + dq; if (owner.has(r) || s.at[x * 3] >= CUTX) return false
    if (base[r] >= 0) acr[base[r]] = -1; acr[r] = y * W + d; acr[y * W + d] = r; owner.set(r, i); J[i] = { x, dq }
    if (mv && mv[0]) A.forEach((a, k) => a[r] = mv[k]); return true }
  let fails = 0
  const step = (i, dv) => { const old = D[i].slice(), mv = unplace(i); D[i] = D[i].map((c, k) => c + dv[k]); if (!place(i, mv)) { D[i] = old; if (!place(i, mv)) { fails++; acr[L[i][0] * W + L[i][1]] = -1 } return 0 } return 1 }
  for (let i = 0; i < L.length; i++) if (!place(i, null)) { fails++; acr[L[i][0] * W + L[i][1]] = -1 }
  const flowOf = i => { const j = J[i]; if (!j) return 0; const a = w.of.active[j.x * W + j.dq], b = w.of.active[L[i][0] * W + L[i][1]]; return a - b }
  const Hhist = [], S = [0, 0, 0], rows = [], coin = (() => { let h = (seed * 2654435761) >>> 0; return () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296 } })()
  let moves = 0
  for (let t = 1; t <= T; t++) {
    if (t >= T0) {
      if (DK && t < DEND) { if ((t - T0) % DK === 0) for (let i = 0; i < L.length; i++) moves += step(i, [.5, 0, 0]) }
      else if (MOVE === 'a') { const go = []; for (let i = 0; i < L.length; i++) if (J[i] && w.of.active[J[i].x * W + J[i].dq] && !w.of.active[L[i][0] * W + L[i][1]]) go.push(i); for (const i of go) moves += step(i, hop[L[i][3]]) }
      else if (MOVE === 'b') { const fl = L.map((_, i) => flowOf(i)), go = []
        for (let i = 0; i < L.length; i++) { const h = [0, 0, 0]; for (const k of nbJ[i]) for (let c = 0; c < 3; c++) h[c] += fl[k] * hu[L[k][3]][c]; const m = nbJ[i].length || 1, hh = h.map(c => c / m), sz = Math.hypot(...hh)
          if (sz > 0 && coin() < Math.min(1, sz)) { let bd = -9, bw = 0; for (let d = 0; d < W0; d++) { const dot = hu[d][0] * hh[0] + hu[d][1] * hh[1] + hu[d][2] * hh[2]; if (dot > bd) { bd = dot; bw = d } } go.push([i, bw]) } }
        for (const [i, d] of go) moves += step(i, hop[d]) }
      else if (MOVE === 'c') { const H = [0, 0, 0]; for (let i = 0; i < L.length; i++) { const f = flowOf(i); if (f) for (let c = 0; c < 3; c++) H[c] += f * hu[L[i][3]][c] } Hhist.push(H)
        if (Hhist.length > LAG) { const Hd = Hhist[Hhist.length - 1 - LAG]; for (let c = 0; c < 3; c++) S[c] += Hd[c] }
        let bd = -9, bw = 0; for (let d = 0; d < W0; d++) { const dot = hu[d][0] * S[0] + hu[d][1] * S[1] + hu[d][2] * S[2]; if (dot > bd) { bd = dot; bw = d } }
        if (bd >= 1) { for (let i = 0; i < L.length; i++) moves += step(i, hop[bw]); for (let c = 0; c < 3; c++) S[c] -= hu[bw][c] } }
    }
    w.run(1)
    if (t % 5 === 0) { const cx = D.reduce((a, d) => a + d[0], 0) / D.length, cy = D.reduce((a, d) => a + d[1], 0) / D.length, cz = D.reduce((a, d) => a + d[2], 0) / D.length
      const sp = Math.sqrt(D.reduce((a, d) => a + (d[0] - cx) ** 2 + (d[1] - cy) ** 2 + (d[2] - cz) ** 2, 0) / D.length); let cl = 0; for (const p of ball) for (let e = W0; e < W; e++) cl += w.of.active[p * W + e]
      rows.push([t, +(cx - (AX - CX)).toFixed(3), +cy.toFixed(3), +cz.toFixed(3), +sp.toFixed(3), cl, moves, +S.map(v => v.toFixed(2)).join('|').length ? S.map(v => +v.toFixed(2)) : 0]) }
  }
  res.push({ seed, joins: L.length, fails, rows })
  console.error(`seed ${seed} joins ${L.length} fails ${fails} lag ${LAG} last`, JSON.stringify(rows.at(-1)))
}
writeFileSync(process.env.OUT ?? 'j1.json', JSON.stringify({ MOVE, GRAPH: process.env.GRAPH ?? '600', SRC, DRIVE: process.env.DRIVE ?? '', T0, T, res }))

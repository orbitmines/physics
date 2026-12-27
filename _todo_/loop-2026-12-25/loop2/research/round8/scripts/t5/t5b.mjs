// T5b (scratch): two intact 600-cell nuclei built in place (hyd §29's construction) at x = -R/2 (A) and +R/2 (B), held. Read the heading
// each takes in through its boundary ways (every lattice way from a ball point to a point outside it): F = Σ u (a + b - 2ab), u the way
// into the ball. Twin: the same points, B joined but not lit (BLIT=0). Difference = what B does to A (and A to B, by the mirror).
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.APP ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-clk/physics.orbitmines.com/'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts'))
const theory = read.theory(readFileSync(process.env.THFILE ?? '/tmp/claude-1000/s/682900924797/scratchpad/r8/clk/own.ray', 'utf8'))
const NX = +(process.env.NX ?? 77), NY = +(process.env.NY ?? 41), T = +(process.env.T ?? 300), R = +process.env.R, BLIT = +(process.env.BLIT ?? 1), ALIT = +(process.env.ALIT ?? 1), seed = +(process.env.SEED ?? 1), TL = 20
const G = JSON.parse(readFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/graphs.json', 'utf8')).S3, X4 = G.X, NV = X4.length
const spaceSetup = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [NX, NY, NY], ends: ['open', 'open', 'open'] }
const plain = new World({ theory, space: spaceSetup, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [] }), s0 = plain.space, W0 = s0.W
const mkBall = (cx) => { const Rr = n => Math.hypot(s0.at[n * 3] - cx, s0.at[n * 3 + 1], s0.at[n * 3 + 2]), order = [...Array(s0.P).keys()].sort((a, b) => Rr(a) - Rr(b) || a - b), ball = order.slice(0, NV)
  const vr = X4.map(v => Math.hypot(v[0], v[1], v[2])), vorder = [...X4.keys()].sort((a, b) => vr[a] - vr[b]), assign = new Array(NV), taken = new Set()
  for (let i = 0; i < NV;) { const shell = vorder.filter(v => Math.abs(vr[v] - vr[vorder[i]]) < 1e-6), pts = ball.slice(i, i + shell.length)
    for (const v of shell) { let best = -1, bd = -9; const u = X4[v].slice(0, 3).map(c => c / (vr[v] || 1)); for (const p of pts) if (!taken.has(p)) { const rp = Rr(p) || 1, d = ((s0.at[p * 3] - cx) * u[0] + s0.at[p * 3 + 1] * u[1] + s0.at[p * 3 + 2] * u[2]) / rp; if (d > bd) { bd = d; best = p } } assign[v] = best; taken.add(best) }
    i += shell.length }
  return { ball, inBall: new Set(ball), assign, vertexAt: new Map(assign.map((p, v) => [p, v])), cx, rad: Rr(ball[NV - 1]) } }
const balls = [mkBall(-R / 2), mkBall(R / 2)]; console.error('ball radius', balls.map(b => b.rad.toFixed(2)), 'centres', balls.map(b => b.cx))
const NOB = !!process.env.NOB, edits = []
for (const B of (NOB ? balls.slice(0, 1) : balls)) { for (const a of B.ball) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (B.inBall.has(b) && a < b) edits.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } }
  for (const [a, b] of G.E) edits.push({ do: 'join', from: s0.key(B.assign[a]), to: s0.key(B.assign[b]) }) }
const ev = balls.map((B, k) => (k === 0 ? ALIT : BLIT && !NOB) ? { tick: TL, edit: { do: 'light', points: { at: B.ball.map(n => s0.key(n)) }, polarity: 1, charge: 0 } } : null).filter(Boolean)
const w = new World({ theory, space: spaceSetup, events: [...edits.map(edit => ({ tick: 0, edit })), ...ev], readings: { ...AS_WRITTEN, carried: 'goes along', holds: 'one' }, seed, start: { lit: '.2' }, sources: [] })
const s = w.space, W = s.W, acr = w.of.across
for (const B of (NOB ? balls.slice(0, 1) : balls)) for (const p of B.ball) { const v = B.vertexAt.get(p), ways = [...Array(W - W0).keys()].map(k => W0 + k).filter(d => s.across[p * W + d] >= 0)
  const dir = d => { const q = Math.floor(s.across[p * W + d] / W), u = B.vertexAt.get(q); return X4[u].map((c, i) => c - X4[v][i]) }, free = new Set(ways), pairs = []
  for (const a of ways) for (const b of ways) if (a < b) pairs.push([dir(a).reduce((x, c, i) => x + c * dir(b)[i], 0), a, b])
  pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[p * W + a] = p * W + b; s.opposite[p * W + b] = p * W + a; free.delete(a); free.delete(b) } }
w.of.opposite.set(s.opposite)
const lists = balls.map(B => { const L = []; for (const y of B.ball) for (let d = 0; d < W0; d++) { const o = acr[y * W + d]; if (o < 0) continue; const q = Math.floor(o / W); if (B.inBall.has(q)) continue; L.push([y * W + d, o]) } return L })
const F = () => { const sp = []; const r = lists.map(L => { let fx = 0, fy = 0, fz = 0, nin = 0, nout = 0, fi = 0, fo = 0; for (const [ry, rx] of L) { const a = w.of.active[rx], b = w.of.active[ry]; if (a === b) continue; if (a) { nin++; fi += s.offset[rx * 3] } else { nout++; fo += s.offset[rx * 3] } fx += s.offset[rx * 3]; fy += s.offset[rx * 3 + 1]; fz += s.offset[rx * 3 + 2] } sp.push(fi, fo); return [fx, fy, fz, nin, nout] }); r.push(sp); return r }
const rows = []; let closed = [0, 0]
for (let t = 1; t <= T; t++) { const f = F(); w.run(1); if (t >= 40) rows.push(f.flat()) }
balls.forEach((B, k) => { for (const p of B.ball) for (let d = W0; d < W; d++) closed[k] += w.of.active[p * W + d] })
console.error('R', R, 'BLIT', BLIT, 'joins', lists.map(L => L.length), 'closed lit at end', closed)
writeFileSync(process.env.OUT ?? 't5b.json', JSON.stringify({ NX, NY, R, BLIT, ALIT, NOB, seed, T, t0: 40, closed, rows }))

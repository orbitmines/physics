// T5 harness (scratch, not a rule): the intact 600-cell nucleus as a closed space kept off to one side (its lattice ways to the outside cut),
// joined to the arena by an explicit join list: every lattice way from a ball point y (way d) to an outside point q becomes a join
// (y, d) <-> (q + Δ, dq), Δ = arena centre − ball centre. The ambient points the closed space covers (y + Δ) are cut off while covered.
// Re-pointing moves Δ by one lattice step (+x); rays on the join ways go with them; nothing else moves, no point's state is swapped.
// T5a: DRIVE=k re-points every k ticks from T0 on. T5b: TWO=R (coordinate units) puts a second closed space at the arena centre + R x̂
// (a second copy of the nucleus, its own storage ball). Read per tick: F = Σ_j u_j (in_j + out_j − 2 in_j out_j), the heading the closed
// space takes through its joins (u_j the way into it), per closed space.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const FLD = process.env.FIELD ? await import(join(process.env.APP ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-clk/physics.orbitmines.com/', 'physics/Field.ts')) : null
const here = process.env.APP ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-clk/physics.orbitmines.com/'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts'))
const theory = read.theory(readFileSync(process.env.THFILE ?? '/tmp/claude-1000/s/682900924797/scratchpad/r8/clk/own.ray', 'utf8'))
const NX = +(process.env.NX ?? 81), NY = +(process.env.NY ?? 41), T = +(process.env.T ?? 260), T0 = +(process.env.T0 ?? 60), DRIVE = +(process.env.DRIVE ?? 0), TWO = process.env.TWO ? +process.env.TWO : null, TL = 20
const EXPOSE = process.env.EXPOSE ?? 'ghost', RHO = +(process.env.RHO ?? .2), STEP = +(process.env.STEP ?? .5), CX = +(process.env.CX ?? 14), AX = +(process.env.AX ?? -8), CUTX = +(process.env.CUTX ?? 4.75), SEEDS = +(process.env.SEEDS ?? 1), S0 = +(process.env.SEED0 ?? 1), CUT1 = process.env.CUT1
const G = JSON.parse(readFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/graphs.json', 'utf8')).S3, X4 = G.X, NV = X4.length
const spaceSetup = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [NX, NY, NY], ends: ['open', 'open', 'open'] }
const plain = new World({ theory, space: spaceSetup, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [] }), s0 = plain.space, W0 = s0.W
const ck = (x, y, z) => `${Math.round(x * 2)},${Math.round(y * 2)},${Math.round(z * 2)}`, at = new Map(); for (let n = 0; n < s0.P; n++) at.set(ck(s0.at[n * 3], s0.at[n * 3 + 1], s0.at[n * 3 + 2]), n)
const mkBall = (cx, cy = 0) => { const R = n => Math.hypot(s0.at[n * 3] - cx, s0.at[n * 3 + 1] - cy, s0.at[n * 3 + 2]), order = [...Array(s0.P).keys()].sort((a, b) => R(a) - R(b) || a - b), ball = order.slice(0, NV)
  const vr = X4.map(v => Math.hypot(v[0], v[1], v[2])), vorder = [...X4.keys()].sort((a, b) => vr[a] - vr[b]), assign = new Array(NV), taken = new Set()
  for (let i = 0; i < NV;) { const shell = vorder.filter(v => Math.abs(vr[v] - vr[vorder[i]]) < 1e-6), pts = ball.slice(i, i + shell.length)
    for (const v of shell) { let best = -1, bd = -9; const u = X4[v].slice(0, 3).map(c => c / (vr[v] || 1)); for (const p of pts) if (!taken.has(p)) { const rp = R(p) || 1, d = ((s0.at[p * 3] - cx) * u[0] + (s0.at[p * 3 + 1] - cy) * u[1] + s0.at[p * 3 + 2] * u[2]) / rp; if (d > bd) { bd = d; best = p } } assign[v] = best; taken.add(best) }
    i += shell.length }
  return { ball, inBall: new Set(ball), assign, vertexAt: new Map(assign.map((p, v) => [p, v])), cx, cy } }
const CY = TWO !== null ? +(process.env.CY ?? 4.5) : 0, balls = [mkBall(CX, -CY)]; if (TWO !== null) balls.push(mkBall(CX, CY))
const edits = []
for (const B of balls) { for (const a of B.ball) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (B.inBall.has(b) && a < b) edits.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } }
  for (const [a, b] of G.E) edits.push({ do: 'join', from: s0.key(B.assign[a]), to: s0.key(B.assign[b]) }) }
if (CUT1) { const [ea, eb] = G.E[+CUT1]; edits.push({ do: 'part', from: s0.key(balls[0].assign[ea]), to: s0.key(balls[0].assign[eb]) }) }
const res = []
for (let seed = S0; seed < S0 + SEEDS; seed++) {
  const ev = balls.map(B => ({ tick: TL, edit: { do: 'light', points: { at: B.ball.map(n => s0.key(n)) }, polarity: 1, charge: 0 } }))
  const w = new World({ theory, space: spaceSetup, events: [...edits.map(edit => ({ tick: 0, edit })), ...ev], readings: { ...AS_WRITTEN, carried: 'goes along', holds: 'one' }, seed, start: { lit: '.2' }, sources: [] })
  const s = w.space, W = s.W, acr = w.of.across
  for (const B of balls) for (const p of B.ball) { const v = B.vertexAt.get(p), ways = [...Array(W - W0).keys()].map(k => W0 + k).filter(d => s.across[p * W + d] >= 0)
    const dir = d => { const q = Math.floor(s.across[p * W + d] / W), u = B.vertexAt.get(q); return X4[u].map((c, i) => c - X4[v][i]) }, free = new Set(ways), pairs = []
    for (const a of ways) for (const b of ways) if (a < b) pairs.push([dir(a).reduce((x, c, i) => x + c * dir(b)[i], 0), a, b])
    pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[p * W + a] = p * W + b; s.opposite[p * W + b] = p * W + a; free.delete(a); free.delete(b) } }
  w.of.opposite.set(s.opposite)
  // the join lists: (y, d, q, dq) from the lattice as built; then cut them (the closed space kept aside)
  const lists = balls.map(B => { const L = []; for (const y of B.ball) for (let d = 0; d < W0; d++) { const o = acr[y * W + d]; if (o < 0) continue; const q = Math.floor(o / W); if (B.inBall.has(q)) continue; L.push([y, d, q, o % W]) } return L })
  for (const L of lists) for (const [y, d, q, dq] of L) { acr[y * W + d] = -1; acr[q * W + dq] = -1 }
  // the storage half (x > CUTX) is its own space: every lattice edge across the plane is cut, so the arena's end there is one more open face
  for (let n = 0; n < s.P; n++) for (let d = 0; d < W0; d++) { const o = acr[n * W + d]; if (o < 0) continue; const m = Math.floor(o / W); if ((s.at[n * 3] < CUTX) !== (s.at[m * 3] < CUTX)) { acr[n * W + d] = -1; acr[o] = -1 } }
  const fld = FLD ? new FLD.Field(w, true) : null, SP = fld ? fld.species.map((_, i) => fld.of[`f${i}`]) : null
  const lit = fld ? (r) => { let a = 0; for (const A of SP) a += A[r]; return a } : (r) => w.of.active[r]
  const keysOf = fld ? Object.keys(fld.of).filter(k => fld.of[k]?.length === s.P * W && !/^f\d+$/.test(k)) : []
  if (fld) console.error('field per-way arrays besides the shares:', keysOf.join(' '))
  const base = Int32Array.from(acr), ptOf = (n, dx) => at.get(ck(s0.at[n * 3] + dx[0], s0.at[n * 3 + 1] + dx[1], s0.at[n * 3 + 2] + dx[2])) ?? -1
  const arenaOf = (k) => k === 0 ? AX : AX + TWO, rayKeys = ['active', 'polarity', 'charge', 'bounced'].filter(k => w.of[k]?.length === s.P * W)
  const shift = balls.map((B, k) => [arenaOf(k) - B.cx, -B.cy, 0]), placed = balls.map(() => null), covered = balls.map(() => new Set()); let exposedCalls = 0
  const stores = () => fld ? [...SP, ...keysOf.map(k => fld.of[k])] : rayKeys.map(k => w.of[k]), NSP = fld ? SP.length : 0
  const place = (k) => { const B = balls[k], L = lists[k], Δ = shift[k], old = placed[k], moved = [], A = stores()
    if (old) { for (const j of old) { const r = j.x * W + j.dq; moved.push(A.map(a => a[r])); A.forEach(a => a[r] = 0) }
      for (const j of old) { acr[j.x * W + j.dq] = base[j.x * W + j.dq] >= 0 ? base[j.x * W + j.dq] : (j.f >= 0 ? j.f * W + j.d : -1); if (j.f >= 0) acr[j.f * W + j.d] = j.x * W + j.dq } }
    const now = []; for (const [y, d, q, dq] of L) { const x = ptOf(q, Δ), f = ptOf(y, Δ); if (x < 0) { acr[y * W + d] = -1; continue } now.push({ y, d, x, dq, f }) }
    for (const j of now) { acr[j.y * W + j.d] = j.x * W + j.dq; acr[j.x * W + j.dq] = j.y * W + j.d; if (j.f >= 0) acr[j.f * W + j.d] = -1 }
    // what was on a join goes with it; where it lands on a way that holds something (a ray heading into the point now covered):
    // rays - a lit join ray replaces it (counted lost), a dark one leaves it; field - the same in the mean, m_i + (1 - m) o_i
    let lost = 0; if (old) now.forEach((j, i) => { const mv = moved[i]; if (!mv) return; const r = j.x * W + j.dq
      if (fld) { let m = 0; for (let q = 0; q < NSP; q++) m += mv[q]; let o = 0; for (let q = 0; q < NSP; q++) o += A[q][r]; lost += m * o; for (let q = 0; q < NSP; q++) A[q][r] = mv[q] + (1 - m) * A[q][r]; for (let q = NSP; q < A.length; q++) if (m > .5) A[q][r] = mv[q] }
      else { if (A[0][r] && mv[0]) lost++; if (mv[0]) A.forEach((a, q) => a[r] = mv[q]) } })
    // the points the closed space uncovers (under it before, not now): ghost = as they were kept, dark = no rays, vac = each way lit on a coin at RHO (polarity on a coin, no charge)
    const cov = new Set(B.ball.map(y => ptOf(y, Δ)).filter(n => n >= 0))
    if (old && EXPOSE !== 'ghost') for (const n of covered[k]) if (!cov.has(n)) for (let d = 0; d < W; d++) { const r = n * W + d; A.forEach(a => a[r] = 0)
      if (EXPOSE === 'vac' && acr[r] >= 0) { const h = Math.imul(r ^ Math.imul(seed + 7, 0x9e3779b1) ^ Math.imul(exposedCalls, 0x85ebca6b), 0xc2b2ae35) >>> 0; if (h / 4294967296 < RHO) { w.of.active[r] = 1; if (w.of.polarity) w.of.polarity[r] = (h & 1) ? 1 : -1 } } }
    exposedCalls++; covered[k] = cov
    placed[k] = now; return lost }
  // restore of the lattice needs the plain lattice partner: base has the cut; take it from s0 (W0 ways) widened to W
  for (const k of balls.keys()) place(k)
  const F = () => placed.map((Lj, k) => { let fx = 0, fy = 0, fz = 0, nin = 0, nout = 0; const fb = [0, 0, 0, 0, 0, 0, 0, 0]; const cx = balls[k].cx + shift[k][0]
    for (const j of Lj) { const a = lit(j.x * W + j.dq), b = lit(j.y * W + j.d); const g = a + b - 2 * a * b; if (!g) continue; nin += a * (1 - b); nout += b * (1 - a); const r = j.x * W + j.dq; fx += g * s.offset[r * 3]; fy += g * s.offset[r * 3 + 1]; fz += g * s.offset[r * 3 + 2]
      // by face: front (x ahead of the centre) 0, back 1: Fx of what came in, Fx of what went out, count in, count out
      const side = s.at[j.x * 3] >= cx ? 0 : 1; fb[side * 4] += a * (1 - b) * s.offset[r * 3]; fb[side * 4 + 1] += b * (1 - a) * s.offset[r * 3]; fb[side * 4 + 2] += a * (1 - b); fb[side * 4 + 3] += b * (1 - a) }
    return [fx, fy, fz, nin, nout, ...fb] })
  const rows = [], lostT = [0]; let closed = 0
  for (let t = 1; t <= T; t++) {
    if (DRIVE && t >= T0 && (t - T0) % DRIVE === 0) { shift[0][0] += STEP; lostT[0] += place(0) }
    const f = F(); if (fld) fld.run(1); else w.run(1)
    if (t >= T0) rows.push(f.map(v => v.map(x => +x.toFixed(3))))
  }
  for (const p of balls[0].ball) for (let d = W0; d < W; d++) closed += lit(p * W + d)
  res.push({ seed, rows, lost: lostT[0], closedLitEnd: closed, joins: lists.map(L => L.length) })
  console.error('seed', seed, 'joins', lists.map(L => L.length), 'closed lit at end', closed, 'lost', lostT[0])
}
writeFileSync(process.env.OUT ?? 't5.json', JSON.stringify({ EXPOSE, NX, NY, DRIVE, TWO, AX, CX, T0, T, res }))

// L3/D1-pre round an intact closed space (hyd v2b.mjs's nucleus build): per pass and per shell, the events (ways switched), the change of
// lit and of space, the radial current; KIND=intact|none (the twin: the same box and seed, no joins, no lighting), LEVEL=field|rays, ENDS,
// L, T0, TT, OUT, TREAD/READINGS (engine.mjs). One run per process; the difference and fits in research/2026-12-25/r8/l3 (x_an2.py, x_fit.py).
// Kit checks written beside the numbers: plateau (Φ at r 10 per 10-tick window), edges (the read shells against the open ends), twin.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here, DATA, READ } from './engine.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(process.env.THEORY ?? join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const L = +(process.env.L ?? 32)
const G = JSON.parse(readFileSync(DATA + 'hyd/graphs.json', 'utf8')).S3, X4 = G.X, NV = X4.length
const space = { geometry: process.env.GEOM ?? 'EVEN24', size: [L, L, L], ends: (process.env.ENDS ?? 'open,open,open').split(',') }
const probe = new World({ theory, space, events: [], readings: READ, seed: +(process.env.SEED ?? 1), start: { lit: '0' }, sources: [] }), s0 = probe.space
const rad = n => Math.hypot(s0.at[n * 3], s0.at[n * 3 + 1], s0.at[n * 3 + 2])
const order = [...Array(s0.P).keys()].sort((a, b) => rad(a) - rad(b) || a - b), ball = order.slice(0, NV), inBall = new Set(ball)
const vr = X4.map(v => Math.hypot(v[0], v[1], v[2])), vorder = [...X4.keys()].sort((a, b) => vr[a] - vr[b]), assign = new Array(NV), taken = new Set()
for (let i = 0; i < NV; ) { const shell = vorder.filter(v => Math.abs(vr[v] - vr[vorder[i]]) < 1e-6), pts = ball.slice(i, i + shell.length)
  for (const v of shell) { let best = -1, bd = -9; const u = X4[v].slice(0, 3).map(c => c / (vr[v] || 1)); for (const p of pts) if (!taken.has(p)) { const rp = rad(p) || 1, d = (s0.at[p * 3] * u[0] + s0.at[p * 3 + 1] * u[1] + s0.at[p * 3 + 2] * u[2]) / rp; if (d > bd) { bd = d; best = p } } assign[v] = best; taken.add(best) }
  i += shell.length }
const vertexAt = new Map(assign.map((p, v) => [p, v])), vertexOfKey = new Map(assign.map((p, v) => [s0.key(p), v]))
const kind = process.env.KIND ?? 'intact', B = +(process.env.B ?? 8), X0 = +(process.env.X0 ?? -16), RD = +(process.env.RD ?? 1.5), K = +(process.env.K ?? 6), SETTLE = +(process.env.SETTLE ?? 60), T = +(process.env.T ?? 160)
const joined = kind === 'intact', edits = []
if (joined) { const W0 = s0.W
  for (const a of ball) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (inBall.has(b) && a < b) edits.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } }
  for (const [a, b] of G.E) edits.push({ do: 'join', from: s0.key(assign[a]), to: s0.key(assign[b]) }) }
const ballKeys = ball.map(n => s0.key(n))
const events = [...edits.map(edit => ({ tick: 0, edit })), ...(kind === 'intact' ? [{ tick: 1, edit: { do: 'light', points: { at: ballKeys }, polarity: 1, charge: 0, ways: `i >= ${s0.W}` } }] : [])]
const mk = () => { const sources = []
  const w = new World({ theory, space, events, readings: READ, seed: +(process.env.SEED ?? 1), start: { lit: process.env.LIT ?? '.2' }, sources })
  const s = w.space
  if (joined) { const W = s.W, WAYS = s.WAYS
    for (const p0 of ball) { const p = s.index(s0.key(p0)), v = vertexAt.get(p0), ways = [...Array(W - WAYS).keys()].map(k => WAYS + k).filter(d => s.across[p * W + d] >= 0)
      const dir = d => { const q = Math.floor(s.across[p * W + d] / W), u = vertexOfKey.get(s.key(q)); return X4[u].map((c, i) => c - X4[v][i]) }, free = new Set(ways), pairs = []
      for (const a of ways) for (const b of ways) if (a < b) pairs.push([dir(a).reduce((x, c, i) => x + c * dir(b)[i], 0), a, b])
      pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[p * W + a] = p * W + b; s.opposite[p * W + b] = p * W + a; free.delete(a); free.delete(b) } }
    w.of.opposite.set(s.opposite) }
  return process.env.LEVEL === 'rays' ? { world: w, rays: true } : new Field(w, true) }
import { writeFileSync } from 'node:fs'
const LEVEL = process.env.LEVEL ?? 'field', T0 = +(process.env.T0 ?? 60), TT = +(process.env.TT ?? 120)
const run = mk(), w = run.world, sp = w.space, P = sp.P, W = sp.W, WAYS = sp.WAYS ?? W, rules = w.rules.map(r => r.id ?? r), NR = rules.length
const F = LEVEL === 'rays' ? null : run, names = F ? F.species.map(x => x.name) : []
const litAt = r => { if (!F) return w.of.active[r] ? 1 : 0; let q = 0; for (const nm of names) q += F.of[nm][r]; return q }
const RB = Math.floor(L / 2) - 5, shell = new Int32Array(P), rh = []
for (let n = 0; n < P; n++) { const x = sp.at[n * 3], y = sp.at[n * 3 + 1], z = sp.at[n * 3 + 2], r = Math.hypot(x, y, z); shell[n] = r === 0 ? 0 : Math.min(RB, Math.round(r)); rh.push(r ? [x / r, y / r, z / r] : [0, 0, 0]) }
const U = [...Array(W).keys()].map(d => [sp.offset[d * 3], sp.offset[d * 3 + 1], sp.offset[d * 3 + 2]])
const nsh = new Float64Array(RB + 1); for (let n = 0; n < P; n++) nsh[shell[n]]++
const z = () => new Float64Array(RB + 1), a = { ev: rules.map(z), dl: rules.map(z), ds: rules.map(z), J: z(), Prr: z(), lit: z(), sp: z() }
const spaceOf = n => F ? F.of.space[n] : (w.of.there[n] === 1 && w.of.into[n] < 0 ? w.of.density[n] : 0)
const snap = () => { const o = new Float64Array(P * W); for (let r = 0; r < P * W; r++) o[r] = litAt(r); return o }
let ticks = 0, wJ = 0, wn = 0; const phi10 = []
let centreN = 0, cbest = 1e9; for (let n = 0; n < P; n++) { const r = Math.hypot(sp.at[n * 3], sp.at[n * 3 + 1], sp.at[n * 3 + 2]); if (r < cbest) { cbest = r; centreN = n } }
for (let t = 0; t < TT; t++) { const on = t >= T0; if (on) ticks++
  for (let k = 0; k < NR; k++) { const before = on ? snap() : null, sb = on ? Float64Array.from({ length: P }, (_, n) => spaceOf(n)) : null
    if (F) F.step(); else w.step(); if (!on) continue
    for (let n = 0; n < P; n++) { const k2 = shell[n]; let up = 0, dn = 0
      for (let d = 0; d < W; d++) { const r = n * W + d, dv = litAt(r) - before[r]; if (dv > 0) up += dv; else dn -= dv }
      a.dl[k][k2] += up - dn; a.ds[k][k2] += spaceOf(n) - sb[n]; a.ev[k][k2] += up + dn } }
  if (on) for (let n = 0; n < P; n++) { const k2 = shell[n]; let j = 0, p = 0, c = 0
    for (let d = 0; d < W; d++) { const v = litAt(n * W + d); if (!v) continue; c += v; if (d >= WAYS) continue; const cr = (U[d][0] * rh[n][0] + U[d][1] * rh[n][1] + U[d][2] * rh[n][2]); j += v * cr; p += v * cr * cr }
    a.J[k2] += j; a.Prr[k2] += p; a.lit[k2] += c; a.sp[k2] += spaceOf(n); if (k2 === 10) wJ += j }
  if (on) { wn++; if (wn % 10 === 0) { phi10.push(wJ / 10); wJ = 0 } }
  if (t % 10 === 0) console.error('t', t, new Date().toISOString().slice(11, 19), (process.memoryUsage().rss / 1e6).toFixed(0) + 'MB')
}
const per = x => [...x].map(v => v / ticks)
const { plateau, edges, twin } = await import(join(here, 'session/Measure.ts'))
const readPts = [...Array(P).keys()].filter(n => shell[n] > 0 && shell[n] < RB)
const edits0 = []; { const W0 = s0.W; for (const a of ball) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (inBall.has(b) && a < b) edits0.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } } for (const [a, b] of G.E) edits0.push({ do: 'join', from: s0.key(assign[a]), to: s0.key(assign[b]) }) }
const otherEvents = kind === 'intact' ? [] : [...edits0.map(edit => ({ tick: 0, edit })), { tick: 1, edit: { do: 'light', points: { at: ballKeys }, polarity: 1, charge: 0, ways: `i >= ${s0.W}` } }]
const mine = { theory, space, events, readings: READ, seed: +(process.env.SEED ?? 1), start: { lit: process.env.LIT ?? '.2' }, sources: [] }, other = { ...mine, events: otherEvents }
const checks = [plateau(phi10), edges(sp, readPts, { from: centreN }), twin(mine, other, ['events'])]
writeFileSync(process.env.OUT, JSON.stringify({ L, kind, LEVEL, T0, TT, rules, nsh: [...nsh], checks, runs: [{ ev: a.ev.map(per), dl: a.dl.map(per), ds: a.ds.map(per), J: per(a.J), Prr: per(a.Prr), lit: per(a.lit), sp: per(a.sp) }] })); console.error('done')

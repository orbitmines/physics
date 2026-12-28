// CLOUD (2026-12-28): the polarity and charge round an intact closed space, per shell, against the twin. Built as nucprof.mjs
// (hyd v2b.mjs's nucleus). Reads per shell, every tick from T0: + and − polarity and charge ±1 on lattice ways and on joined ways.
// Was: L3/D1-pre round an intact closed space (hyd v2b.mjs's nucleus build): per pass and per shell, the events (ways switched), the change of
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
// an electron added once (EQ its charge; ER inner,outer radius; ET its tick): lattice ways of the shell lit −
const EQ = process.env.EQ, ER = (process.env.ER ?? '4,6').split(',').map(Number), ET = +(process.env.ET ?? 30)
const eKeys = EQ === undefined ? [] : [...Array(s0.P).keys()].filter(n => rad(n) >= ER[0] && rad(n) < ER[1]).map(n => s0.key(n))
const events = [...edits.map(edit => ({ tick: 0, edit })), ...(eKeys.length ? [{ tick: ET, edit: { do: 'light', points: { at: eKeys }, polarity: -1, charge: +EQ, ways: `i < ${s0.W}` } }] : []), ...(kind === 'intact' && !process.env.NOLIGHT ? [{ tick: 1, edit: { do: 'light', points: { at: ballKeys }, polarity: 1, charge: 0, ways: `i >= ${s0.W}` } }] : [])]
const mk = () => { const sources = JSON.parse(process.env.SRC ?? "[]")
  const w = new World({ theory, space, events, readings: READ, seed: +(process.env.SEED ?? 1), start: { lit: process.env.LIT ?? '.2', ...(process.env.SCH ? { charge: process.env.SCH } : {}), ...(process.env.SPOL ? { polarity: process.env.SPOL } : {}) }, sources })
  const s = w.space
  if (joined) { const W = s.W, WAYS = s.WAYS
    for (const p0 of ball) { const p = s.index(s0.key(p0)), v = vertexAt.get(p0), ways = [...Array(W - WAYS).keys()].map(k => WAYS + k).filter(d => s.across[p * W + d] >= 0)
      const dir = d => { const q = Math.floor(s.across[p * W + d] / W), u = vertexOfKey.get(s.key(q)); return X4[u].map((c, i) => c - X4[v][i]) }, free = new Set(ways), pairs = []
      for (const a of ways) for (const b of ways) if (a < b) pairs.push([dir(a).reduce((x, c, i) => x + c * dir(b)[i], 0), a, b])
      pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[p * W + a] = p * W + b; s.opposite[p * W + b] = p * W + a; free.delete(a); free.delete(b) } }
    // GONE=1: a parted link is gone on both sides (DEG dynamic): at each ball point the lattice ways that still lead somewhere are paired
    // anew as lines, most opposite first, and a way that leads nowhere is a line of its own that nothing reaches
    if (process.env.GONE) for (const p0 of ball) { const p = s.index(s0.key(p0)), live = [...Array(WAYS).keys()].filter(d => s.across[p * W + d] >= 0), u = d => [0, 1, 2].map(j => s.unit[(p * W + d) * 3 + j])
      for (let d = 0; d < WAYS; d++) if (s.across[p * W + d] < 0) s.opposite[p * W + d] = p * W + d
      const free = new Set(live), pairs = []; for (const a of live) for (const b of live) if (a < b) pairs.push([u(a).reduce((x, c, i) => x + c * u(b)[i], 0), a, b])
      pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[p * W + a] = p * W + b; s.opposite[p * W + b] = p * W + a; free.delete(a); free.delete(b) }
      for (const a of free) s.opposite[p * W + a] = p * W + a }
    w.of.opposite.set(s.opposite) }
  return process.env.LEVEL === 'rays' ? { world: w, rays: true } : new Field(w, true) }

import { writeFileSync } from 'node:fs'
const LEVEL = process.env.LEVEL ?? 'field', T0 = +(process.env.T0 ?? 60), TT = +(process.env.TT ?? 120)
const run = mk(), w = run.world, sp = w.space, P = sp.P, W = sp.W, WAYS = sp.WAYS ?? W
const F = LEVEL === 'rays' ? null : run
const kinds = F ? F.species.map(x => [x.name, x.kind.polarity ?? 0, x.kind.charge ?? 0]) : null
const RB = Math.floor(L / 2) - 2, shell = new Int32Array(P)
for (let n = 0; n < P; n++) { const r = Math.hypot(sp.at[n * 3], sp.at[n * 3 + 1], sp.at[n * 3 + 2]); shell[n] = Math.min(RB, Math.round(r)) }
const nsh = new Float64Array(RB + 1); for (let n = 0; n < P; n++) nsh[shell[n]]++
// q: [lattice +pol, lattice −pol, lattice +charge, lattice −charge, joined +pol, joined −pol, joined +ch, joined −ch]
const Q = 8, acc = new Float64Array((RB + 1) * Q), series = []
const readQ = () => { const o = new Float64Array((RB + 1) * Q)
  for (let n = 0; n < P; n++) { const k = shell[n] * Q
    for (let d = 0; d < W; d++) { const r = n * W + d, j = d >= WAYS ? 4 : 0
      if (F) { for (const [nm, p, c] of kinds) { const v = F.of[nm][r]; if (!v) continue; o[k + j + (p > 0 ? 0 : 1)] += v; if (c > 0) o[k + j + 2] += v; else if (c < 0) o[k + j + 3] += v } }
      else if (w.of.active[r]) { o[k + j + (w.of.polarity[r] > 0 ? 0 : 1)]++; const c = w.of.charge[r]; if (c > 0) o[k + j + 2]++; else if (c < 0) o[k + j + 3]++ } } }
  return o }
let ticks = 0, NR = w.rules.length
const SPLIT = process.env.SPLIT ? new Float64Array(12) : null, ballIdx = new Set(ball.map(n => w.space.index(s0.key(n))))
const snapP = () => Int32Array.from(w.of.active, (a, r) => a ? w.of.polarity[r] : 0)
const LEAVE = [0, 0], KC = new Float64Array(7), PC = new Map(), PW = new Map()
{ let dead = 0, deadBall = 0; const bI = new Set(ball.map(n => w.space.index(s0.key(n)))); for (let r = 0; r < w.space.across.length; r++) if (w.space.across[r] < 0) { dead++; if (bI.has(Math.floor(r / W))) deadBall++ } console.error('ways leading nowhere', dead, 'of them at ball points', deadBall, 'W', W, 'P', P) }
const PP = process.env.PERPASS ? w.rules.map(() => [0, 0]) : null, sq = () => { let q = 0, p = 0; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { q += w.of.charge[r]; p += w.of.polarity[r] } return [q, p] }
for (let t = 0; t < TT; t++) { for (let k = 0; k < NR; k++) { const lv = PP && w.rules[k].id === '/c' ? (() => { let p = 0, c = 0; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r] && w.space.across[r] < 0) { p += w.of.polarity[r]; c++ } return [p, c] })() : null; if (lv) { LEAVE[0] += lv[0]; LEAVE[1] += lv[1]; if (t < 3) console.error('t', t, 'on dead ways', lv) }
    const b = PP ? sq() : null, b0 = SPLIT && w.rules[k].id === (process.env.SPLIT) ? snapP() : null; F ? F.step() : w.step(); if (b0) { const a0 = snapP(); for (let r = 0; r < a0.length; r++) if (a0[r] !== b0[r]) { const n = Math.floor(r / W), j = (r % W) >= WAYS ? 1 : 0, ib = ballIdx.has(n) ? 0 : 2, nw = a0[r] - b0[r]; if (b0[r] === 0) { if (a0[r] > 0) SPLIT[ib + j]++; else SPLIT[4 + ib + j]++ } else SPLIT[8 + ib + j] += nw } } if (PP) { const a = sq(); PP[k][0] += a[0] - b[0]; PP[k][1] += a[1] - b[1] } }
  if (SPLIT && t % 10 === 9) console.error('split [ball lattice, ball joined, out lattice, out joined] lit +', [...SPLIT.slice(0, 4)], 'lit −', [...SPLIT.slice(4, 8)], 'resigned', [...SPLIT.slice(8)])
  if (PP && t % 10 === 9) console.error('rays on ways that lead nowhere before /c: Σp', LEAVE[0], 'count', LEAVE[1])
  if (PP && t % 10 === 9) console.error('per pass Σq, Σp to t', t, JSON.stringify(w.rules.map((r, k) => [r.id ?? k, PP[k][0], PP[k][1]])))
  const o = readQ(); if (t >= T0) { ticks++; for (let i = 0; i < o.length; i++) acc[i] += o[i] }
  // the net polarity on lattice ways outside the ball (r >= 4) and within it, a tick
  let out = 0, inn = 0, jn = 0; for (let s = 0; s <= RB; s++) { const v = o[s * Q] - o[s * Q + 1]; if (s >= 4) out += v; else inn += v; jn += o[s * Q + 4] - o[s * Q + 5] }
  let qa = 0, qin = 0, mi = 0, jl = 0; for (let k2 = 0; k2 <= RB; k2++) { const c = o[k2 * Q + 2] - o[k2 * Q + 3] + o[k2 * Q + 6] - o[k2 * Q + 7]; qa += c; if (k2 < 8) { qin += c; mi += o[k2 * Q + 1] } jl += o[k2 * Q + 4] + o[k2 * Q + 5] }
  if (process.env.KCOUNT && t >= T0) { const K = KC; for (const p of ballIdx) { let c = 0, l = 0, ll = 0, lj = 0; for (let d = 0; d < W; d++) { const r = p * W + d; if (w.space.across[r] < 0) continue; if (w.of.active[r]) { if (d >= WAYS) lj++; else ll++ } else if (d >= WAYS) c++; else l++ } K[0] += c; K[1] += l; K[2] += Math.min(c, l); K[3] += ll; K[4] += lj; K[5] += (c > 0 && l === 0) ? 1 : 0; PC.set(p, [(PC.get(p)?.[0] ?? 0) + c, (PC.get(p)?.[1] ?? 0) + l]); const pw = PW.get(p) ?? new Float64Array(W); for (let d = 0; d < W; d++) { const r = p * W + d; if (w.space.across[r] >= 0 && !w.of.active[r]) pw[d]++ } PW.set(p, pw) } K[6]++ }
  series.push([t, inn, out, jn, qa, qin, mi, jl])
  if (t % 10 === 0) console.error('t', t, new Date().toISOString().slice(11, 19), inn.toFixed(2), out.toFixed(2), jn.toFixed(2), 'q', qa.toFixed(1), 'qin', qin.toFixed(1), '-in', mi.toFixed(1), 'jl', jl.toFixed(0)) }
writeFileSync(process.env.OUT, JSON.stringify({ L, kind, LEVEL, T0, TT, RB, nsh: [...nsh], Q, mean: [...acc].map(v => v / ticks), series })); if (process.env.KCOUNT) { const pb = ps => { let f = [1]; for (const q of ps) { const g = new Array(f.length + 1).fill(0); for (let c = 0; c < f.length; c++) { g[c] += f[c] * (1 - q); g[c + 1] += f[c] * q } f = g } return f }
  let ind = 0; for (const [p, pw] of PW) { const cl = [], la = []; for (let d = 0; d < W; d++) { if (w.space.across[p * W + d] < 0) continue; (d >= WAYS ? cl : la).push(pw[d] / KC[6]) } const A = pb(cl), B2 = pb(la); for (let a = 0; a < A.length; a++) for (let b = 0; b < B2.length; b++) ind += A[a] * B2[b] * Math.min(a, b) }
  console.error('Σ E[min] with each way dark independently, at its own mean, a tick', ind.toFixed(1)) }
if (process.env.KCOUNT) { let m = 0; for (const [c, l] of PC.values()) m += Math.min(c, l) / KC[6]; console.error('Σ min(mean closed, mean lattice) over ball points, a tick', m.toFixed(1)) }
if (process.env.KCOUNT) console.error('ball, a tick: dark closed', (KC[0] / KC[6]).toFixed(1), 'dark lattice', (KC[1] / KC[6]).toFixed(1), 'sum min(closed, lattice)', (KC[2] / KC[6]).toFixed(1), 'lit lattice', (KC[3] / KC[6]).toFixed(1), 'lit joined', (KC[4] / KC[6]).toFixed(1), 'points with closed dark but no lattice dark', (KC[5] / KC[6]).toFixed(1)); console.error('done')

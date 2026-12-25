// A nucleus of space: 120 points at the middle of a 48-way lattice, their lattice ways among themselves parted and joined as
// the 600-cell (S3), straight on along its great circles. No source: rays are lit on it once, then only the rules act.
// args: tag N space(S3|plain) nucleus(all|hemi|circle|minus|none) electronTick(0=none) secondTick(0=none) until
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory0 = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8')), off = (process.env.RULESOFF ?? '').split(',').filter(Boolean), theory = off.length ? { ...theory0, rules: theory0.rules.filter(r => !off.includes(r.id ?? r.name)) } : theory0
const [tag, N = '17', kind = 'S3', nuc = 'all', te = '0', t2 = '0', until = '90', TL = '20'] = process.argv.slice(2), tl = +TL
const G = process.env.GRAPH ? JSON.parse(readFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/graphs2.json', 'utf8'))[process.env.GRAPH] : JSON.parse(readFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/graphs.json', 'utf8')).S3, X4 = G.X, NV = G.X.length
const spaceSetup = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [+N, +N, +N], ends: ['open', 'open', 'open'] }
const plain = new World({ theory, space: spaceSetup, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [] }), s0 = plain.space
const R = (n) => Math.hypot(s0.at[n * 3], s0.at[n * 3 + 1], s0.at[n * 3 + 2])
const order = [...Array(s0.P).keys()].sort((a, b) => R(a) - R(b) || a - b), ball = order.slice(0, NV), inBall = new Set(ball)
// 600-cell vertex -> ball point: by how far its (x,y,z) is from the axis w, then by direction
const vr = X4.map(v => Math.hypot(v[0], v[1], v[2])), vorder = [...X4.keys()].sort((a, b) => vr[a] - vr[b]), assign = new Array(NV), taken = new Set()
for (let i = 0; i < NV; ) { const shell = vorder.filter(v => Math.abs(vr[v] - vr[vorder[i]]) < 1e-6), pts = ball.slice(i, i + shell.length)
  for (const v of shell) { let best = -1, bd = -9; const u = X4[v].slice(0, 3).map(c => c / (vr[v] || 1)); for (const p of pts) if (!taken.has(p)) { const rp = R(p) || 1, d = (s0.at[p * 3] * u[0] + s0.at[p * 3 + 1] * u[1] + s0.at[p * 3 + 2] * u[2]) / rp; if (d > bd) { bd = d; best = p } } assign[v] = best; taken.add(best) }
  i += shell.length }
const SHELL = +(process.env.SHELLR ?? 2.7); console.error("ball radius", R(ball[ball.length - 1]).toFixed(2), "shell", SHELL)
const vertexAt = new Map(assign.map((p, v) => [p, v]))
const edits = []
if (kind === 'S3') {
  const W0 = s0.W; for (const a of ball) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (inBall.has(b) && a < b) edits.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } }
  for (const [a, b] of G.E) edits.push({ do: 'join', from: s0.key(assign[a]), to: s0.key(assign[b]) })
} else { const far = order[order.length - 1], far2 = order[order.length - 2]; edits.push({ do: 'join', from: s0.key(far), to: s0.key(far2) }) }
const ballKeys = ball.map(n => s0.key(n)), shellKeys = [...Array(s0.P).keys()].filter(n => Math.abs(R(n) - SHELL) < .05).map(n => s0.key(n))
const pick = nuc === 'hemi' ? assign.filter((p, v) => X4[v][3] > 1e-9) : nuc === 'circle' ? assign.filter((p, v) => Math.abs(X4[v][2]) < 1e-9 && Math.abs(X4[v][3]) < 1e-9 || false) : ball
const ev = []
if (nuc !== 'none') ev.push({ tick: tl, edit: { do: 'light', points: { at: pick.map(n => s0.key(n)) }, polarity: nuc === 'minus' ? -1 : 1, charge: +(process.env.QN ?? 0), ...(process.env.FRAC ? { ways: `i - ${process.env.FRAC} * floor(i / ${process.env.FRAC}) == 0` } : {}) } })
if (+te) ev.push({ tick: +te, edit: { do: 'light', points: { at: shellKeys }, polarity: -1, charge: +(process.env.QE ?? 0), ...(process.env.EK ? { ways: `i - ${process.env.EK} * floor(i / ${process.env.EK}) == 0` } : {}) } })
for (const tx of (process.env.MORE ?? '').split(',').filter(Boolean)) ev.push({ tick: +tx, edit: { do: 'light', points: { at: shellKeys }, polarity: +(process.env.MOREPOL ?? -1), charge: +(process.env.QE ?? 0), ...(process.env.EK ? { ways: `i - ${process.env.EK} * floor(i / ${process.env.EK}) == 0` } : {}) } })
if (+t2) ev.push({ tick: +t2, edit: { do: 'light', points: { at: shellKeys }, polarity: -1, charge: 0 } })
const mk = (events) => { const w = new World({ theory, space: spaceSetup, events: [...edits.map(edit => ({ tick: 0, edit })), ...events], readings: { ...AS_WRITTEN, carried: 'goes along', holds: process.env.HOLDS ?? 'one' }, seed: globalThis.__seed ?? 1, start: { lit: '.2' }, sources: process.env.SRC ? [{ name: 'out', points: { where: `(x - ${process.env.SRC}) * (x - ${process.env.SRC}) + y * y + z * z < .5` }, bright: '.2', polarity: '1', charge: '1' }] : [] })
  const s = w.space
  if (kind === 'S3') { const W = s.W, WAYS = s0.W
    for (const p of ball) { const v = vertexAt.get(p), ways = [...Array(W - WAYS).keys()].map(k => WAYS + k).filter(d => s.across[p * W + d] >= 0)
      const dir = d => { const q = Math.floor(s.across[p * W + d] / W), u = vertexAt.get(q); return X4[u].map((c, i) => c - X4[v][i]) }, free = new Set(ways), pairs = []
      for (const a of ways) for (const b of ways) if (a < b) pairs.push([dir(a).reduce((x, c, i) => x + c * dir(b)[i], 0), a, b])
      pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[p * W + a] = p * W + b; s.opposite[p * W + b] = p * W + a; free.delete(a); free.delete(b) } }
    w.of.opposite.set(s.opposite) }
  return { w } }

// THE CUT AND REJOIN ON THE RAYS. CUT: one (any fold on the link) | empties (a fold, and the link's two ways are dark after it) | both
// (a fold recorded at both of the link's ways in one tick). JOIN: none | made2 (a creation at both ends in one tick) | made1 (at either)
// | linkdark (the link's two ways both dark) | pointsdark (every way of both points dark) | edge (a creation at a lattice neighbour of an end).
const CUT = process.env.CUT ?? 'one', JOIN = process.env.JOIN ?? 'none', seeds = +(process.env.SEEDS ?? 4)
const runs = [], dump = { at: [], ticks: {} }
const OPS = (process.env.OPS ?? '30').split(',').map(Number), S = seeds, T = Math.max(...OPS)
const ws = []; for (let seed = 1; seed <= S; seed++) { globalThis.__seed = seed; ws.push(mk(ev).w) }
const sp = ws[0].space, W = sp.W, idx = assign.map(p => sp.index(s0.key(p))), u = (r) => [0, 1, 2].map(i => sp.unit[r * 3 + i] / 256)
for (let t = 1; t <= T; t++) { for (const w of ws) w.run(1); if (!OPS.includes(t)) continue
  // per nucleus point, B from the closed ways only, and from all ways: its spread over seeds against the independent-ways one
  for (const part of ['closed', 'all']) { let act = 0, ind = 0, cc = 0, cn = 0
    for (const n of idx) { const ways = [...Array(W).keys()].filter(e => sp.across[n * W + e] >= 0 && (part === 'all' || e >= 48))
      const p = ws.map(w => ways.map(e => w.of.active[n * W + e] * w.of.polarity[n * W + e]))
      const B = p.map(row => [0, 1, 2].map(i => row.reduce((a, x, k) => a + x * u(n * W + ways[k])[i], 0)))
      const mB = [0, 1, 2].map(i => B.reduce((a, b) => a + b[i], 0) / S); act += B.reduce((a, b) => a + b.reduce((x, y, i) => x + (y - mB[i]) ** 2, 0), 0) / (S - 1)
      ways.forEach((e, k) => { const m = p.reduce((a, r) => a + r[k], 0) / S, v = p.reduce((a, r) => a + (r[k] - m) ** 2, 0) / (S - 1); const uu = u(n * W + e); ind += v * (uu[0] ** 2 + uu[1] ** 2 + uu[2] ** 2) })
      // mean correlation of two closed ways' polarity at one point
      if (part === 'closed') for (let a = 0; a < ways.length; a++) for (let b = a + 1; b < ways.length; b++) { const xa = p.map(r => r[a]), xb = p.map(r => r[b]), ma = xa.reduce((x, y) => x + y) / S, mb = xb.reduce((x, y) => x + y) / S, va = xa.reduce((x, y) => x + (y - ma) ** 2, 0), vb = xb.reduce((x, y) => x + (y - mb) ** 2, 0); if (va > 0 && vb > 0) { cc += xa.reduce((x, y, k) => x + (y - ma) * (xb[k] - mb), 0) / Math.sqrt(va * vb); cn++ } } }
    console.log(JSON.stringify({ t, part, varB_rays: +act.toFixed(1), varB_independent: +ind.toFixed(1), ratio: +(act / ind).toFixed(3), meanPairCorr: cn ? +(cc / cn).toFixed(3) : null, pairs: cn })) } }

// A nucleus of space: 120 points at the middle of a 48-way lattice, their lattice ways among themselves parted and joined as
// the 600-cell (S3), straight on along its great circles. No source: rays are lit on it once, then only the rules act.
// args: tag N space(S3|plain) nucleus(all|hemi|circle|minus|none) electronTick(0=none) secondTick(0=none) until
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory0 = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8')), off = (process.env.RULESOFF ?? '').split(',').filter(Boolean), theory = off.length ? { ...theory0, rules: theory0.rules.filter(r => !off.includes(r.id ?? r.name)) } : theory0
const [tag, N = '17', kind = 'S3', nuc = 'all', te = '0', t2 = '0', until = '90', TL = '20'] = process.argv.slice(2), tl = +TL
const G = JSON.parse(readFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/graphs.json', 'utf8')).S3, X4 = G.X
const spaceSetup = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [+N, +N, +N], ends: ['open', 'open', 'open'] }
const plain = new World({ theory, space: spaceSetup, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [] }), s0 = plain.space
const R = (n) => Math.hypot(s0.at[n * 3], s0.at[n * 3 + 1], s0.at[n * 3 + 2])
const order = [...Array(s0.P).keys()].sort((a, b) => R(a) - R(b) || a - b), ball = order.slice(0, 120), inBall = new Set(ball)
// 600-cell vertex -> ball point: by how far its (x,y,z) is from the axis w, then by direction
const vr = X4.map(v => Math.hypot(v[0], v[1], v[2])), vorder = [...X4.keys()].sort((a, b) => vr[a] - vr[b]), assign = new Array(120), taken = new Set()
for (let i = 0; i < 120; ) { const shell = vorder.filter(v => Math.abs(vr[v] - vr[vorder[i]]) < 1e-6), pts = ball.slice(i, i + shell.length)
  for (const v of shell) { let best = -1, bd = -9; const u = X4[v].slice(0, 3).map(c => c / (vr[v] || 1)); for (const p of pts) if (!taken.has(p)) { const rp = R(p) || 1, d = (s0.at[p * 3] * u[0] + s0.at[p * 3 + 1] * u[1] + s0.at[p * 3 + 2] * u[2]) / rp; if (d > bd) { bd = d; best = p } } assign[v] = best; taken.add(best) }
  i += shell.length }
const vertexAt = new Map(assign.map((p, v) => [p, v]))
const edits = []
if (kind === 'S3') {
  const W0 = s0.W; for (const a of ball) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (inBall.has(b) && a < b) edits.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } }
  for (const [a, b] of G.E) edits.push({ do: 'join', from: s0.key(assign[a]), to: s0.key(assign[b]) })
} else { const far = order[order.length - 1], far2 = order[order.length - 2]; edits.push({ do: 'join', from: s0.key(far), to: s0.key(far2) }) }
const ballKeys = ball.map(n => s0.key(n)), shellKeys = [...Array(s0.P).keys()].filter(n => Math.abs(R(n) - 2.7) < .05).map(n => s0.key(n))
const pick = nuc === 'hemi' ? assign.filter((p, v) => X4[v][3] > 1e-9) : nuc === 'circle' ? assign.filter((p, v) => Math.abs(X4[v][2]) < 1e-9 && Math.abs(X4[v][3]) < 1e-9 || false) : ball
const ev = []
if (nuc !== 'none') ev.push({ tick: tl, edit: { do: 'light', points: { at: pick.map(n => s0.key(n)) }, polarity: nuc === 'minus' ? -1 : 1, charge: +(process.env.QN ?? 0), ...(process.env.FRAC ? { ways: `i - ${process.env.FRAC} * floor(i / ${process.env.FRAC}) == 0` } : {}) } })
if (+te) ev.push({ tick: +te, edit: { do: 'light', points: { at: shellKeys }, polarity: -1, charge: +(process.env.QE ?? 0) } })
if (+t2) ev.push({ tick: +t2, edit: { do: 'light', points: { at: shellKeys }, polarity: -1, charge: +(process.env.QE ?? 0) } })
const mk = (events) => { const w = new World({ theory, space: spaceSetup, events: [...edits.map(edit => ({ tick: 0, edit })), ...events], readings: { ...AS_WRITTEN, carried: 'goes along', holds: process.env.HOLDS ?? 'one' }, seed: 1, start: { lit: '.2' }, sources: [] })
  const s = w.space
  if (kind === 'S3') { const W = s.W, WAYS = s0.W
    for (const p of ball) { const v = vertexAt.get(p), ways = [...Array(W - WAYS).keys()].map(k => WAYS + k).filter(d => s.across[p * W + d] >= 0)
      const dir = d => { const q = Math.floor(s.across[p * W + d] / W), u = vertexAt.get(q); return X4[u].map((c, i) => c - X4[v][i]) }, free = new Set(ways), pairs = []
      for (const a of ways) for (const b of ways) if (a < b) pairs.push([dir(a).reduce((x, c, i) => x + c * dir(b)[i], 0), a, b])
      pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[p * W + a] = p * W + b; s.opposite[p * W + b] = p * W + a; free.delete(a); free.delete(b) } }
    w.of.opposite.set(s.opposite) }
  return { w, f: new Field(w) } }
const A = mk(ev), O = mk([]), s = A.w.space, W = s.W, names = A.f.species.map(x => x.name), pol = A.f.species.map(x => x.kind.polarity ?? 0)
const idx = assign.map(p => s.index(s0.key(p)))
const NB = 16, RM = (+N - 1) / 4, P = s.P
const netAt = (f, q) => { let v = 0; for (let e = 0; e < W; e++) for (let i = 0; i < names.length; i++) if (pol[i]) v += f.of[names[i]][q * W + e] * pol[i]; return v }
const Ys = [(x, y, z) => 1, (x, y, z) => z, (x, y, z) => x, (x, y, z) => y, (x, y, z) => (3 * z * z - 1) / 2, (x, y, z) => x * z, (x, y, z) => y * z, (x, y, z) => x * x - y * y, (x, y, z) => x * y]
const cell = [], wsum = Ys.map(() => new Float64Array(NB)); for (let q = 0; q < P; q++) { const x = s.at[q * 3], y = s.at[q * 3 + 1], z = s.at[q * 3 + 2], r = Math.hypot(x, y, z); if (r < 1.6 || r >= RM) continue; const b = Math.floor(r / RM * NB), ys = Ys.map(Y => Y(x / r, y / r, z / r)); cell.push([q, b, ys]); ys.forEach((v, k) => wsum[k][b] += v * v) }
const rows = {}, t0 = performance.now(), dumpT = new Set((process.env.DUMP ?? '').split(',').filter(Boolean).map(Number)), plane = [...Array(P).keys()].filter(q => Math.abs(s.at[q * 3 + 1]) < .3), dump = { at: plane.map(q => [s.at[q * 3], s.at[q * 3 + 2]]), ticks: {} }
const rulesN = theory.rules.map(r => r.id ?? r.name), THETA = +(process.env.THETA ?? .5), lastH = {}, lastHO = {}
let links = G.E.length
for (let t = 1; t <= +until; t++) { if (process.env.TRACE && t >= tl && t <= tl + 3) { for (let p = 0; p < rulesN.length; p++) { A.f.step(); O.f.step(); let a = 0, b = 0; for (const q of idx) { a += netAt(A.f, q) - netAt(O.f, q); for (let e = 0; e < W; e++) for (let i = 0; i < names.length; i++) b += A.f.of[names[i]][q * W + e] - O.f.of[names[i]][q * W + e] } console.error(`t${t} after ${String(rulesN[p]).padEnd(5)} nucleus net ${a.toFixed(1).padStart(8)} rays ${b.toFixed(1).padStart(8)}`) } } else { A.f.run(1); O.f.run(1) }
  { // SNAP (prototype): a fold on a link of the nucleus parts it - the link's two ends are cut, in both worlds
    const held = A.f.of.held, heldO = O.f.of.held, acr = A.w.of.across, acrO = O.w.of.across, cut = []
    for (const p of idx) for (let d = s0.W; d < W; d++) { const r = p * W + d, o = acr[r]; if (o < 0 || o < r) continue
      const fo = (held[r] - (lastH[r] ?? 0)) + (held[o] - (lastH[o] ?? 0)) - ((heldO[r] - (lastHO[r] ?? 0)) + (heldO[o] - (lastHO[o] ?? 0)))
      if (fo > THETA && t > tl) cut.push([r, o, fo]) }
    for (const [r, o] of cut) { acr[r] = -1; acr[o] = -1; acrO[r] = -1; acrO[o] = -1 }
    for (const p of idx) for (let d = s0.W; d < W; d++) { const r = p * W + d; lastH[r] = held[r]; lastHO[r] = heldO[r] }
    if (cut.length) { links -= cut.length; console.error(tag, 't', t, 'parted', cut.length, 'links; left', links) } }
  const v = idx.map(q => netAt(A.f, q) - netAt(O.f, q)), proj = Ys.map(() => new Float64Array(NB)); let outside = 0
  for (const [q, b, ys] of cell) { const d = netAt(A.f, q) - netAt(O.f, q); outside += d; ys.forEach((y, k) => proj[k][b] += d * y) }
  if (dumpT.has(t)) dump.ticks[t] = plane.map(q => +(netAt(A.f, q) - netAt(O.f, q)).toPrecision(5))
  rows[t] = { links, v, outside, proj: proj.map((p, k) => Array.from(p, (x, b) => wsum[k][b] ? x / wsum[k][b] : 0)) }
  if (t % 10 === 0) console.error(tag, t, ((performance.now() - t0) / 1000).toFixed(0) + 's', 'nucleus net', v.reduce((a, b) => a + b, 0).toFixed(2), 'outside', outside.toFixed(2)) }
if (dumpT.size) writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/plane_${tag}.json`, JSON.stringify(dump))
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/snap_${tag}.json`, JSON.stringify({ W, RM, NB, rows, nball: 120, nshell: shellKeys.length, edits: edits.length }))
console.error(tag, 'done; W', W, 'edits', edits.length, 'shell points', shellKeys.length)

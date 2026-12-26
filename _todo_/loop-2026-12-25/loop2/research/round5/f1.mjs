// A nucleus of space: 120 points at the middle of a 48-way lattice, their lattice ways among themselves parted and joined as
// the 600-cell (S3), straight on along its great circles. No source: rays are lit on it once, then only the rules act.
// args: tag N space(S3|plain) nucleus(all|hemi|circle|minus|none) electronTick(0=none) secondTick(0=none) until
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.APP ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wt8/physics.orbitmines.com/'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory0 = read.theory(readFileSync(join(here, 'physics/theories/' + (process.env.TH ?? 'XOR+XOR') + '.ray'), 'utf8')), off = (process.env.RULESOFF ?? '').split(',').filter(Boolean), theory = off.length ? { ...theory0, rules: theory0.rules.filter(r => !off.includes(r.id ?? r.name)) } : theory0
const SEED = +(process.env.SEED ?? 1)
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
if (+t2) ev.push({ tick: +t2, edit: { do: 'light', points: { at: shellKeys }, polarity: -1, charge: 0 } })
const mk = (events) => { const w = new World({ theory, space: spaceSetup, events: [...edits.map(edit => ({ tick: 0, edit })), ...events], readings: { ...AS_WRITTEN, carried: 'goes along', holds: process.env.HOLDS ?? 'one' }, seed: SEED, start: { lit: '.2' }, sources: [] })
  const s = w.space
  if (kind === 'S3') { const W = s.W, WAYS = s0.W
    for (const p of ball) { const v = vertexAt.get(p), ways = [...Array(W - WAYS).keys()].map(k => WAYS + k).filter(d => s.across[p * W + d] >= 0)
      const dir = d => { const q = Math.floor(s.across[p * W + d] / W), u = vertexAt.get(q); return X4[u].map((c, i) => c - X4[v][i]) }, free = new Set(ways), pairs = []
      for (const a of ways) for (const b of ways) if (a < b) pairs.push([dir(a).reduce((x, c, i) => x + c * dir(b)[i], 0), a, b])
      pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[p * W + a] = p * W + b; s.opposite[p * W + b] = p * W + a; free.delete(a); free.delete(b) } }
    w.of.opposite.set(s.opposite) }
  return { w } }

// F1(i), round 5: the phase class on the sealed 600-cell. A ray's class is (its place along its great circle + the tick) mod 2.
// Per circle: rays of each class, from the nucleus lit (+) on, rays only, /t off (RULESOFF), several seeds.
const A0 = mk(ev), s = A0.w.space, W = s.W, ballIdx = assign.map(p => s.index(s0.key(p))), ballSet = new Set(ballIdx)
// the directed great circles: follow a ray on a joined way r -> across[r] until it comes back
const circ = new Int32Array(s.P * W).fill(-1), pos = new Int32Array(s.P * W).fill(-1), lens = [], vsets = []
for (const p of ballIdx) for (let d = s0.W; d < W; d++) { const r0 = p * W + d; if (s.across[r0] < 0 || circ[r0] >= 0) continue
  const seq = []; let r = r0; for (let k = 0; k < 40; k++) { seq.push(r); const q = s.across[r]; r = q < 0 ? -1 : s.opposite[q]; if (r < 0 || r === r0) break }
  if (r !== r0) continue
  const vs = seq.map(x => Math.floor(x / W)), key = [...vs].sort((a, b) => a - b).join(',')
  let id = vsets.indexOf(key); let origin = null
  if (id < 0) { id = vsets.length; vsets.push(key); lens.push(seq.length) }
  seq.forEach((x, k) => { circ[x] = id })
  // place along the circle: index of the vertex in the first directed trace of this circle
  if (!globalThis.__order) globalThis.__order = {}
  if (!globalThis.__order[id]) globalThis.__order[id] = vs
  const ord = globalThis.__order[id]; seq.forEach(x => { pos[x] = ord.indexOf(Math.floor(x / W)) }) }
const C = vsets.length
console.error('circles', C, 'lengths', [...new Set(lens)].join(','))
const SEEDS = +(process.env.SEEDS ?? 4), rows = {}
for (let sd = 1; sd <= SEEDS; sd++) { const w = mk(ev).w
  for (let t = 1; t <= +until; t++) { w.run(1)
    if (t % 10 === 0 || t === tl + 1) { const a = new Float64Array(C), b = new Float64Array(C)
      for (let r = 0; r < s.P * W; r++) if (w.of.active[r] && circ[r] >= 0) { if ((pos[r] + w.tick) % 2 === 0) a[circ[r]]++; else b[circ[r]]++ }
      const tot = a.reduce((x, y) => x + y, 0) + b.reduce((x, y) => x + y, 0)
      let imb = 0, imb2 = 0, both = 0, one = 0; for (let c = 0; c < C; c++) { imb += Math.abs(a[c] - b[c]); if (a[c] > 0 && b[c] > 0) both++; else if (a[c] + b[c] > 0) one++ }
      const A_ = a.reduce((x, y) => x + y, 0), B_ = b.reduce((x, y) => x + y, 0)
      const row = rows[t] ??= { tot: 0, A: 0, B: 0, imb: 0, both: 0, one: 0 }
      row.tot += tot / SEEDS; row.A += A_ / SEEDS; row.B += B_ / SEEDS; row.imb += imb / SEEDS; row.both += both / SEEDS; row.one += one / SEEDS } } }
console.log(JSON.stringify({ circles: C, len: lens[0], rows }))

// copies.mjs (elements why.md §24): two unjoined copies of the twin 600-cell (copy A = sheets 0, 1; copy B = sheets 2, 3), glued
// into one lattice so that neither copy is nearer the middle. Every point lit + by a coin (one way in FRAC), no electron; the net
// on each copy-sheet vertex's own ways (lit minus unlit twin), every tick, written as modes.mjs writes it.
//   GLUE = radial     A on the inner two shells, B on the outer two (§20, for comparison)
//        | interleave the inner 240 points shared by A0 and B0 alternately in order of radius, the outer 240 by A1 and B1
//        | mirror     B is A reflected through the middle: A on one of each pair of opposite points, B on the other
//        | samepts    B on A's own points, its vertices relabelled at random (seed GS), one relabelling per sheet; a point then
//                     has the ways of both copies, each paired straight on within its own copy-sheet
//   LEVEL = rays | field; EDITOR_WT (engine); LS (coin); WSEED; FRAC; RULESOFF
// args: tag until N
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
const here = (process.env.EDITOR_WT ?? '/tmp/claude-1000/s/682900924797/scratchpad/elem-wt') + '/physics.orbitmines.com/', LEVEL = process.env.LEVEL ?? 'rays'
const ELEM = '/home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/', OUT = '/home/fadi/Desktop/orbitmines/scratch-elements-pics/derived/modes/'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory0 = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8')), off = (process.env.RULESOFF ?? '').split(',').filter(Boolean), theory = off.length ? { ...theory0, rules: theory0.rules.filter(r => !off.includes(r.id ?? r.name)) } : theory0
const [tag, until = '40', N = '13'] = process.argv.slice(2), TL = 4, GLUE = process.env.GLUE ?? 'interleave'
const G = JSON.parse(readFileSync(ELEM + 'derived/s3.json', 'utf8')), X4 = G.X, NV = X4.length
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const grng = rng(+(process.env.GS ?? 7)), shuffle = (xs) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(grng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const spaceSetup = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [+N, +N, +N], ends: ['open', 'open', 'open'] }
const s0 = new World({ theory, space: spaceSetup, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [] }).space
const at = (n) => [s0.at[n * 3], s0.at[n * 3 + 1], s0.at[n * 3 + 2]], R = (n) => Math.hypot(...at(n))
const order = [...Array(s0.P).keys()].sort((a, b) => R(a) - R(b) || a - b)
// a sheet's 120 points -> its vertices, as modes.mjs 'radial': vertices nearest the axis w take the points nearest the middle, then by direction
const vr = X4.map(v => Math.hypot(v[0], v[1], v[2])), vorder = [...X4.keys()].sort((a, b) => vr[a] - vr[b])
const radial = (ball) => { const out = new Array(NV), taken = new Set(), pts = [...ball].sort((a, b) => R(a) - R(b) || a - b)
  for (let i = 0; i < NV; ) { const shell = vorder.filter(v => Math.abs(vr[v] - vr[vorder[i]]) < 1e-6), cand = pts.slice(i, i + shell.length)
    for (const v of shell) { let best = -1, bd = -9; const u = X4[v].slice(0, 3).map(c => c / (vr[v] || 1)); for (const p of cand) if (!taken.has(p)) { const x = at(p), d = (x[0] * u[0] + x[1] * u[1] + x[2] * u[2]) / (R(p) || 1); if (d > bd) { bd = d; best = p } } out[v] = best; taken.add(best) }
    i += shell.length }
  return out }
let ballAll, assign
if (GLUE === 'radial') { ballAll = order.slice(0, 4 * NV); assign = [0, 1, 2, 3].map(sh => radial(ballAll.slice(sh * NV, (sh + 1) * NV))) }
else if (GLUE === 'interleave') { ballAll = order.slice(0, 4 * NV); const inner = ballAll.slice(0, 2 * NV), outer = ballAll.slice(2 * NV)
  assign = [radial(inner.filter((_, i) => i % 2 === 0)), radial(outer.filter((_, i) => i % 2 === 0)), radial(inner.filter((_, i) => i % 2 === 1)), radial(outer.filter((_, i) => i % 2 === 1))] }
else if (GLUE === 'mirror') { const key = (x) => x.map(c => Math.round(c * 1000)).join(','), byKey = new Map([...Array(s0.P).keys()].map(n => [key(at(n)), n]))
  const pairs = []; for (const n of order) { const m = byKey.get(key(at(n).map(c => -c))); if (m === undefined || m === n) continue; const x = at(n), first = x.find(c => Math.abs(c) > 1e-9) > 0; if (first) pairs.push([n, m]) }
  const take = pairs.slice(0, 2 * NV), A = take.map(p => p[0]), mir = new Map(take.map(([a, b]) => [a, b]))
  const A0 = radial(A.slice(0, NV)), A1 = radial(A.slice(NV)); assign = [A0, A1, A0.map(p => mir.get(p)), A1.map(p => mir.get(p))]; ballAll = take.flat() }
else if (GLUE === 'samepts') { ballAll = order.slice(0, 2 * NV); const A0 = radial(ballAll.slice(0, NV)), A1 = radial(ballAll.slice(NV)), s0p = shuffle([...Array(NV).keys()]), s1p = shuffle([...Array(NV).keys()])
  assign = [A0, A1, s0p.map(v => A0[v]), s1p.map(v => A1[v])] }
else throw new Error('GLUE ' + GLUE)
const inBall = new Set(ballAll)
// the edges, each with its role: [p, q, sheet, v_p, v_q, twin]
const edges = []
for (let sh = 0; sh < 4; sh++) for (const [a, b] of G.E) edges.push([assign[sh][a], assign[sh][b], sh, a, b, false])
for (const c of [0, 2]) for (let v = 0; v < NV; v++) edges.push([assign[c][v], assign[c + 1][v], c, v, v, true])
const edits = []
{ const W0 = s0.W; for (const a of ballAll) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (inBall.has(b) && a < b) edits.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } } }
for (const [p, q] of edges) edits.push({ do: 'join', from: s0.key(p), to: s0.key(q) })
const lrng = rng(+(process.env.LS ?? 1)), nucPts = [...inBall].sort((a, b) => a - b).filter(() => lrng() < .5)
const ev = [{ tick: TL, edit: { do: 'light', points: { at: nucPts.map(n => s0.key(n)) }, polarity: 1, charge: 1, ...(process.env.FRAC ? { ways: `i - ${process.env.FRAC} * floor(i / ${process.env.FRAC}) == 0` } : {}) } }]
let roleWays = null   // [sheet * NV + v] -> the ray indices of that copy-sheet vertex's own ways (its sheet's links, and its twin link)
const mk = (events) => { const w = new World({ theory, space: spaceSetup, events: [...edits.map(edit => ({ tick: 0, edit })), ...events], readings: { ...AS_WRITTEN, carried: 'goes along', holds: 'one' }, seed: +(process.env.WSEED ?? 1), start: { lit: '.2' }, sources: [] })
  const s = w.space, W = s.W, WAYS = s0.W, rw = [...Array(4 * NV)].map(() => [])
  // hand each joined way at p to one edge record ending at p (the ways to q, in order, to the records p-q in order)
  const recs = new Map(); edges.forEach((e, i) => { for (const [x, y, vx, vy] of [[e[0], e[1], e[3], e[4]], [e[1], e[0], e[4], e[3]]]) { const k = `${x},${y}`; if (!recs.has(k)) recs.set(k, []); recs.get(k).push({ sh: e[5] ? (x === e[0] ? e[2] : e[2] + 1) : e[2], v: vx, u: vy, twin: e[5], i }) } })
  for (const p of ballAll) { const qp = s.index(s0.key(p)), used = new Map(), mine = new Map()
    for (let d = WAYS; d < W; d++) { const o = s.across[qp * W + d]; if (o < 0) continue; const q = s0.index(s.key(Math.floor(o / W))), k = `${p},${q}`, n = used.get(k) ?? 0, list = recs.get(k)
      if (!list || n >= list.length) continue; used.set(k, n + 1); const r = list[n], role = r.sh * NV + r.v; rw[role].push(qp * W + d)
      if (!r.twin) { if (!mine.has(role)) mine.set(role, []); mine.get(role).push([d, r.u]) } }
    // straight on: within each copy-sheet vertex's own ways, by 4D geometry (most opposite first)
    for (const [role, ws] of mine) { const v = role % NV, dir = (u) => X4[u].map((c, i) => c - X4[v][i]), pairs = [], free = new Set(ws.map(x => x[0]))
      for (const [a, ua] of ws) for (const [b, ub] of ws) if (a < b) pairs.push([dir(ua).reduce((x, c, i) => x + c * dir(ub)[i], 0), a, b])
      pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[qp * W + a] = qp * W + b; s.opposite[qp * W + b] = qp * W + a; free.delete(a); free.delete(b) } } }
  w.of.opposite.set(s.opposite); roleWays = rw
  if (LEVEL !== 'rays') { const f = new Field(w), names = f.species.map(x => x.name), pol = f.species.map(x => x.kind.polarity ?? 0)
    return { w, run: () => f.run(1), net: (r) => { let x = 0; for (let i = 0; i < names.length; i++) if (pol[i]) x += f.of[names[i]][r] * pol[i]; return x } } }
  return { w, run: () => w.run(1), net: (r) => w.of.active[r] ? (w.of.polarity[r] < 0 ? -1 : 1) : 0 } }
const A = mk(ev), O = mk([]), perv = {}, t0 = performance.now()
for (let t = 1; t <= +until; t++) { A.run(); O.run()
  perv[t] = roleWays.map(ws => +ws.reduce((x, r) => x + A.net(r) - O.net(r), 0).toPrecision(6))
  if (t % 10 === 0) console.error(tag, t, ((performance.now() - t0) / 1000).toFixed(0) + 's') }
mkdirSync(OUT, { recursive: true })
writeFileSync(OUT + `${tag}.json`, JSON.stringify({ kind: 'S3x4', glue: GLUE, level: LEVEL, editor: here, LS: +(process.env.LS ?? 1), lit: nucPts.length, perv, ways: roleWays.map(w => w.length) }))
console.error(tag, 'done', GLUE, LEVEL, 'points', inBall.size, 'edges', edges.length, 'ways per role', Math.min(...roleWays.map(w => w.length)), Math.max(...roleWays.map(w => w.length)))

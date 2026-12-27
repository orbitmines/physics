// modes7.mjs: modes6.mjs with GLUE=stereo (§41).
// modes6.mjs (round six, §27-29): modes.mjs plus (1) a graph's own straight-on pairs when its JSON has them (G.pair: class joins,
//   quotients), (2) SYMM=anti|sym: the nucleus lit on whole points, a coin per pair of opposite points, + on one and - (anti: the
//   twisted sector) or + (sym) on its opposite, (3) the graph's name in the output.
// modes.mjs: the nucleus space's own level order, read from the dynamics (elements why.md §12). Copy of atom.mjs with:
//   GLUE = radial (as atom.mjs: by |xyz| then direction) | rot (the same after a random 4D rotation of the 600-cell, seed GS)
//          | shuffle (600-cell points onto the ball's points at random, seed GS) | shell (onto a spherical shell of lattice points, no
//          point at the middle; random assignment, seed GS)
//   LS = seed of a coin per nucleus point: lit + (one way in FRAC) or not. No point, pole or axis is named; no electron.
//   Records the net polarity on each 600-cell point's own ways, both sheets, every tick (perv).
// An atom of element Z on the rules, field level, CPU. Built on hyd/js/snap.mjs (the glued 600-cell, straight on along its
// great circles, the cut prototype). No source. The nucleus: Z of the S3's 120 points lit + (every way, charge QN), taken as a
// cap from the pole w = 1. The electrons: the same number of rays lit - on shell points r = RS, picked evenly over the shell
// (golden-angle order), at tick TE. Everything is the difference from an unlit twin.
// args: tag Z kind(S3|S3x2|plain) until N
// env: NONUC=1 (no nucleus lit), THETA (a tick's folds on a link that cut it; 0 = no cut), LAND (bounce), HOLDS, RULESOFF (/t on edited spaces), QN QE, TE, RS, DUMPALL
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
const here = (process.env.EDITOR_WT ?? '/tmp/claude-1000/s/682900924797/scratchpad/elem-wt') + '/physics.orbitmines.com/'   // EDITOR_WT=…/elem-wt16: hyd main16 (hand-back, noisy steering on joined ways)
const LEVEL = process.env.LEVEL ?? 'field'   // rays: run the World itself (§21)
const ELEM = '/home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/', PICS = '/home/fadi/Desktop/orbitmines/scratch-elements-pics/'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory0 = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8')), off = (process.env.RULESOFF ?? '').split(',').filter(Boolean), theory = off.length ? { ...theory0, rules: theory0.rules.filter(r => !off.includes(r.id ?? r.name)) } : theory0
const [tag, ZS = '1', kind = 'S3', until = '80', N = '13'] = process.argv.slice(2), Z = +ZS, TL = +(process.env.TL ?? 4), TE = +(process.env.TE ?? 6), RS = +(process.env.RS ?? 2.7)
const G = JSON.parse(readFileSync((process.env.GRAPHDIR ?? ELEM + 'derived/') + (process.env.GRAPH ?? 's3') + '.json', 'utf8')), NV = G.X.length   // GRAPH=rp3: antipodes identified (§16)
const GLUE = process.env.GLUE ?? 'radial', rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const grng = rng(+(process.env.GS ?? 7))
// a random rotation of R^4: Gram-Schmidt on gaussian columns
const gauss = () => { let u = 0, v = 0; while (!u) u = grng(); v = grng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) }
const Q = []; for (let i = 0; i < 4; i++) { let c = [0, 1, 2, 3].map(gauss); for (const q of Q) { const d = c.reduce((x, y, k) => x + y * q[k], 0); c = c.map((y, k) => y - d * q[k]) } const n = Math.hypot(...c); Q.push(c.map(y => y / n)) }
const X4 = GLUE === 'rot' ? G.X.map(v => Q.map(q => q.reduce((x, y, k) => x + y * v[k], 0))) : G.X
const spaceSetup = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [+N, +N, +N], ends: ['open', 'open', 'open'] }
const plain = new World({ theory, space: spaceSetup, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [] }), s0 = plain.space
const R = (n) => Math.hypot(s0.at[n * 3], s0.at[n * 3 + 1], s0.at[n * 3 + 2])
const order = [...Array(s0.P).keys()].sort((a, b) => R(a) - R(b) || a - b)
const sheets = kind === 'S3x4' ? 4 : kind === 'S3x2' ? 2 : 1   // S3x4: two unjoined copies of the twin space (§20)
const RSH = +(process.env.RSH ?? 3.2), shellOrder = [...Array(s0.P).keys()].sort((a, b) => Math.abs(R(a) - RSH) - Math.abs(R(b) - RSH) || a - b)
const ballAll = GLUE === 'shell' ? [...shellOrder.slice(0, NV * sheets)].sort((a, b) => R(a) - R(b) || a - b) : order.slice(0, NV * sheets), inBall = new Set(ballAll)
// 600-cell vertex -> lattice point, sheet by sheet (sheet 0 the inner 120, sheet 1 the next 120): by |xyz| of the vertex, then direction
// GLUE=stereo (§41, Demkov-Ostrovsky): the vertices go onto the ball's points in the order of their stereographic radius from the
// pole w = -1, rho = |xyz| / (1 - w) (w = -1 at the middle, w = +1 outermost), then by direction - the conformal map of S3 into flat
// space, as the Maxwell fish-eye has it. (radial ranks by |xyz|, which puts both poles at the middle.)
const vr = X4.map(v => Math.hypot(v[0], v[1], v[2])), rho = X4.map((v, i) => GLUE === 'stereo' ? (v[3] > 1 - 1e-9 ? 1e9 : vr[i] / (1 - v[3])) : vr[i]), vorder = [...X4.keys()].sort((a, b) => rho[a] - rho[b])
const assign = [...Array(sheets)].map(() => new Array(NV))
for (let sh = 0; sh < sheets; sh++) { const ball = ballAll.slice(sh * NV, (sh + 1) * NV), taken = new Set()
  // within a sheet, the vertices nearest the axis w take the points nearest the middle
  const pts = [...ball].sort((a, b) => R(a) - R(b) || a - b)
  for (let i = 0; i < NV; ) { const shell = vorder.filter(v => Math.abs(rho[v] - rho[vorder[i]]) < 1e-6), cand = pts.slice(i, i + shell.length)
    for (const v of shell) { let best = -1, bd = -9; const u = X4[v].slice(0, 3).map(c => c / (vr[v] || 1)); for (const p of cand) if (!taken.has(p)) { const rp = R(p) || 1, d = (s0.at[p * 3] * u[0] + s0.at[p * 3 + 1] * u[1] + s0.at[p * 3 + 2] * u[2]) / rp; if (d > bd) { bd = d; best = p } } assign[sh][v] = best; taken.add(best) }
    i += shell.length }
  if (GLUE === 'shuffle' || GLUE === 'shell') { const pts2 = [...ball]; for (let i = pts2.length - 1; i > 0; i--) { const j = Math.floor(grng() * (i + 1)); [pts2[i], pts2[j]] = [pts2[j], pts2[i]] } for (let v = 0; v < NV; v++) assign[sh][v] = pts2[v] } }
const vertexAt = new Map(); assign.forEach((a, sh) => a.forEach((p, v) => vertexAt.set(p, [sh, v])))
const edits = []
if (kind !== 'plain') {
  const W0 = s0.W; for (const a of ballAll) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (inBall.has(b) && a < b) edits.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } }
  for (let sh = 0; sh < sheets; sh++) for (const [a, b] of G.E) edits.push({ do: 'join', from: s0.key(assign[sh][a]), to: s0.key(assign[sh][b]) })
  // TWIST=k (§21): point v of the first sheet joined to g·v of the second (derived/twist_k.json, g of order k; 1 = the plain twin)
  const tw = process.env.TWIST ? JSON.parse(readFileSync(ELEM + `derived/twist_${process.env.TWIST}.json`, 'utf8')) : null
  for (let c = 0; c + 1 < sheets; c += 2) for (let v = 0; v < NV; v++) edits.push({ do: 'join', from: s0.key(assign[c][v]), to: s0.key(assign[c + 1][tw ? tw[v] : v]) })
} else { const far = order[order.length - 1], far2 = order[order.length - 2]; edits.push({ do: 'join', from: s0.key(far), to: s0.key(far2) }) }
// the nucleus of element Z: a cap of Z vertices from the pole w = 1 (on sheet 0); on plain space the Z points nearest the middle
const lrng = rng(+(process.env.LS ?? 1)), nucPts = ballAll.filter(() => lrng() < .5)
const shellAll = [...Array(s0.P).keys()].filter(n => Math.abs(R(n) - RS) < .05)
const golden = (n) => { const x = s0.at[n * 3] / R(n), y = s0.at[n * 3 + 1] / R(n), z = s0.at[n * 3 + 2] / R(n); return [z, Math.atan2(y, x)] }
// evenly over the shell: a Fibonacci sphere's i-th direction takes the nearest free shell point
const nE = Math.round(Z * 60 / 48), ePts = [], freeS = new Set(shellAll)
for (let i = 0; i < nE && freeS.size; i++) { const zc = 1 - 2 * (i + .5) / nE, ph = i * Math.PI * (3 - Math.sqrt(5)), rr = Math.sqrt(1 - zc * zc), u = [rr * Math.cos(ph), rr * Math.sin(ph), zc]
  let best = -1, bd = -9; for (const p of freeS) { const d = (s0.at[p * 3] * u[0] + s0.at[p * 3 + 1] * u[1] + s0.at[p * 3 + 2] * u[2]) / R(p); if (d > bd) { bd = d; best = p } } ePts.push(best); freeS.delete(best) }
const SYMM = process.env.SYMM, antipode = G.X.map(x => G.X.findIndex(y => y.every((c, i) => Math.abs(c + x[i]) < 1e-6)))
const symEv = () => { const plus = [], minus = []; for (let v = 0; v < NV; v++) { const a = antipode[v]; if (a < v) continue; if (lrng() < .5) continue; const sg = lrng() < .5 ? 1 : -1
    ;(sg > 0 ? plus : minus).push(assign[0][v]); ((SYMM === 'anti') === (sg > 0) ? minus : plus).push(assign[0][a]) }
  return [plus, minus].map((pts, k) => ({ tick: TL, edit: { do: 'light', points: { at: pts.map(q => s0.key(q)) }, polarity: k ? -1 : 1, charge: +(process.env.QN ?? 1) } })).filter(e => e.edit.points.at.length) }
// §35: DRIVE=P repeats the nucleus's light every P ticks from TL (a periodic + drive); POLD=-1 drives with - instead
const nucEv = (tick) => ({ tick, edit: { do: 'light', points: { at: nucPts.map(n => s0.key(n)) }, polarity: +(process.env.POLD ?? 1), charge: +(process.env.QN ?? 1), ...(process.env.FRAC ? { ways: `i - ${process.env.FRAC} * floor(i / ${process.env.FRAC}) == 0` } : {}) } })
const ev = SYMM ? symEv() : process.env.NONUC === '1' ? [] : process.env.DRIVE ? Array.from({ length: Math.floor((+until - TL) / +process.env.DRIVE) + 1 }, (_, j) => nucEv(TL + j * +process.env.DRIVE)) : [nucEv(TL)]
// §36 AUFBAU=n,start,gap,npts,frac: electrons one at a time, each the same quantum of - (npts shell points picked on a coin, one way in frac lit)
if (process.env.AUFBAU) { const [na, st, gap, np, fr] = process.env.AUFBAU.split(',').map(Number)
  for (let i = 0; i < na; i++) { const r = rng(1000 * (+(process.env.LS ?? 1)) + i), pool = [...shellAll], pick = []; while (pick.length < np && pool.length) pick.push(pool.splice(Math.floor(r() * pool.length), 1)[0])
    ev.push({ tick: st + i * gap, edit: { do: 'light', points: { at: pick.map(n => s0.key(n)) }, polarity: -1, charge: +(process.env.QE ?? 1), ways: `i - ${fr} * floor(i / ${fr}) == 0` } }) } }
if (TE > 0) ev.push({ tick: TE, edit: { do: 'light', points: { at: ePts.map(n => s0.key(n)) }, polarity: -1, charge: +(process.env.QE ?? 1) } })
const mk = (events) => { const w = new World({ theory, space: spaceSetup, events: [...edits.map(edit => ({ tick: 0, edit })), ...events], readings: { ...AS_WRITTEN, carried: 'goes along', holds: process.env.HOLDS ?? 'one' }, seed: +(process.env.WSEED ?? 1), start: { lit: '.2' }, sources: [] })
  const s = w.space
  if (kind !== 'plain') { const W = s.W, WAYS = s0.W
    for (const p of ballAll) { const [sh, v] = vertexAt.get(p), ways = [...Array(W - WAYS).keys()].map(k => WAYS + k).filter(d => s.across[p * W + d] >= 0)
      const other = d => vertexAt.get(Math.floor(s.across[p * W + d] / W)), inS = ways.filter(d => other(d)[0] === sh)
      const dir = d => { const u = other(d)[1], sg = X4[u].reduce((x, c, i) => x + c * X4[v][i], 0) >= 0 ? 1 : -1; return X4[u].map((c, i) => sg * c - X4[v][i]) }   , free = new Set(inS), pairs = []   // dir: on RP3 the representative nearest v, free = new Set(inS), pairs = []
      if (G.pair) { const wayTo = new Map(); for (const d of inS) { const u = other(d)[1]; if (!wayTo.has(u)) wayTo.set(u, []); wayTo.get(u).push(d) }   // parallel ways (§31): the i-th to u, by index
        for (const [u, u2, i = 0] of G.pair[v]) { const a = wayTo.get(u)?.[i], b = wayTo.get(u2)?.[i]; if (a == null || b == null) throw new Error('pair not found'); s.opposite[p * W + a] = p * W + b } continue }
      for (const a of inS) for (const b of inS) if (a < b) pairs.push([dir(a).reduce((x, c, i) => x + c * dir(b)[i], 0), a, b])
      pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[p * W + a] = p * W + b; s.opposite[p * W + b] = p * W + a; free.delete(a); free.delete(b) } }
    w.of.opposite.set(s.opposite) }
  if (LEVEL !== 'rays') return { w, f: new Field(w) }
  // the rays as a one-kind 'field': net polarity per way, refreshed after every tick of the World
  const net = new Float64Array(w.space.P * w.space.W), f = { species: [{ name: 'net', kind: { polarity: 1 } }], of: { net, held: new Float64Array(net.length) },
    refresh() { const a = w.of.active, p = w.of.polarity; for (let r = 0; r < net.length; r++) net[r] = a[r] ? (p[r] < 0 ? -1 : p[r] > 0 ? 1 : 0) : 0 }, run(n) { w.run(n); this.refresh() } }
  f.refresh(); return { w, f } }
const A = mk(ev), O = mk([]), s = A.w.space, W = s.W, names = A.f.species.map(x => x.name), pol = A.f.species.map(x => x.kind.polarity ?? 0), P = s.P
const idx = ballAll.map(p => s.index(s0.key(p)))
const NB = 24, RM = (+N - 1) / 4
const netAt = (f, q) => { let v = 0; for (let e = 0; e < W; e++) for (let i = 0; i < names.length; i++) if (pol[i]) v += f.of[names[i]][q * W + e] * pol[i]; return v }
const bin = new Int32Array(P).fill(-1), inNuc = new Uint8Array(P); for (const q of idx) inNuc[q] = 1
for (let q = 0; q < P; q++) { const r = Math.hypot(s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]); if (r < RM) bin[q] = Math.floor(r / RM * NB) }
const plane = [...Array(P).keys()].filter(q => Math.abs(s.at[q * 3 + 1]) < .3), dump = { at: plane.map(q => [s.at[q * 3], s.at[q * 3 + 2]]), ticks: {} }
const cloudPts = [...Array(P).keys()].filter(q => !inNuc[q] && bin[q] >= 0)
const THETA = +(process.env.THETA ?? 0), lastH = {}, lastHO = {}
let links = G.E.length * sheets
const PERV = process.env.PERV === '1', perv = {}, ABS = process.env.ABS === '1'   // ABS: the lit world's own net, no unlit twin taken off (§21 filling)
// per 600-cell vertex (sheet 0): net polarity on its own S3 ways (A - O), the vacuum's lit share on them (O), the folds the vacuum made there this tick (O)
const s3ways = (q) => { const out = []; for (let d = s0.W; d < W; d++) if (s.across[q * W + d] >= 0) out.push(q * W + d); return out }
const vq = assign.flat().map(p => s.index(s0.key(p))), vw = vq.map(s3ways), lastHv = new Float64Array(P * W)
const rows = {}, t0 = performance.now()
for (let t = 1; t <= +until; t++) { A.f.run(1); O.f.run(1)
  if (THETA > 0 && kind !== 'plain') { // the cut prototype (hyd 11.5/12.2): a tick's folds on a nucleus link past THETA part it; rays on cut ways dropped
    const held = A.f.of.held, heldO = O.f.of.held, acr = A.w.of.across, acrO = O.w.of.across, cut = []
    for (const p of idx) for (let d = s0.W; d < W; d++) { const r = p * W + d, o = acr[r]; if (o < 0 || o < r) continue
      const fo = (held[r] - (lastH[r] ?? 0)) + (held[o] - (lastH[o] ?? 0)) - ((heldO[r] - (lastHO[r] ?? 0)) + (heldO[o] - (lastHO[o] ?? 0)))
      if (t > TL && fo > THETA) cut.push([r, o]) }
    for (const [r, o] of cut) { acr[r] = -1; acr[o] = -1; acrO[r] = -1; acrO[o] = -1 }
    for (const p of idx) for (let d = s0.W; d < W; d++) { const r = p * W + d; if (acr[r] < 0) for (const F of [A.f, O.f]) for (const nm of names) F.of[nm][r] = 0; lastH[r] = held[r]; lastHO[r] = heldO[r] }
    links -= cut.length }
  const prof = new Float64Array(NB), cnt = new Float64Array(NB); let nuc = 0, outside = 0, minus = 0
  for (let q = 0; q < P; q++) { const d = netAt(A.f, q) - netAt(O.f, q); if (inNuc[q]) nuc += d; else { outside += d; if (bin[q] >= 0) { prof[bin[q]] += d; cnt[bin[q]]++ } } }
  if (process.env.DUMPALL === '1' || t % 10 === 0 || t === +until) dump.ticks[t] = plane.map(q => +(netAt(A.f, q) - netAt(O.f, q)).toPrecision(5))
  rows[t] = { nuc, outside, links, prof: Array.from(prof) }
  if (process.env.CLOUD && t >= +process.env.CLOUD) { if (!rows.cloudAt) rows.cloudAt = cloudPts.map(q => [s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]].map(x => +x.toFixed(3)))
    rows['c' + t] = cloudPts.map(q => +(netAt(A.f, q) - netAt(O.f, q)).toPrecision(4)) }
  if (PERV) { const heldO = O.f.of.held; perv[t] = vq.map((q, v) => { let net = 0
      for (const r of vw[v]) for (let i = 0; i < names.length; i++) if (pol[i]) net += (A.f.of[names[i]][r] - (ABS ? 0 : O.f.of[names[i]][r])) * pol[i]
      return +net.toPrecision(6) }) }
  if (t % 10 === 0) console.error(tag, t, ((performance.now() - t0) / 1000).toFixed(0) + 's', 'nucleus', nuc.toFixed(2), 'outside', outside.toFixed(2), 'links', links) }
mkdirSync(PICS + 'planes', { recursive: true })

writeFileSync(PICS + `derived/modes/${tag}.json`, JSON.stringify({ graph: process.env.GRAPH ?? 's3', symm: SYMM ?? '', Z, kind, N: +N, NB, RM, nNuc: nucPts.length, nE: ePts.length, nShell: shellAll.length, rows, perv: PERV ? perv : undefined, glue: GLUE, twist: process.env.TWIST ?? '1', level: LEVEL, editor: here, GS: +(process.env.GS ?? 7), LS: +(process.env.LS ?? 1), lit: nucPts.length, env: { THETA, LAND: process.env.LAND ?? 'merge', HOLDS: process.env.HOLDS ?? 'one', RULESOFF: process.env.RULESOFF ?? '', QN: process.env.QN ?? 1, QE: process.env.QE ?? 1, TE, RS } }))
console.error(tag, 'done; W', W, 'edits', edits.length, 'nucleus points', nucPts.length, 'electron points', ePts.length, 'of', shellAll.length)

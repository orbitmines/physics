// A nucleus of space: 120 points at the middle of a 48-way lattice, their lattice ways among themselves parted and joined as
// the 600-cell (S3), straight on along its great circles. No source: rays are lit on it once, then only the rules act.
// args: tag N space(S3|plain) nucleus(all|hemi|circle|minus|none) electronTick(0=none) secondTick(0=none) until
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts'))
const theory0 = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8')), off = (process.env.RULESOFF ?? '').split(',').filter(Boolean), theory = off.length ? { ...theory0, rules: theory0.rules.filter(r => !off.includes(r.id ?? r.name)) } : theory0
const [tag, N = '17', kind = 'S3', nuc = 'all', te = '0', t2 = '0', until = '90', TL = '20'] = process.argv.slice(2), tl = +TL
const G = process.env.GRAPH ? JSON.parse(readFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/graphs2.json', 'utf8'))[process.env.GRAPH] : JSON.parse(readFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/graphs.json', 'utf8')).S3, X4 = G.X, NV = G.X.length
const spaceSetup = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [+N, +N, +N], ends: ['open', 'open', 'open'] }
const plain = new World({ theory, space: spaceSetup, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [] }), s0 = plain.space
// WHEELER'S CHARGE WITHOUT CHARGE, as the rules have it: the 600-cell's two halves (w > 0, and w < 0 with half the w = 0 circle) are
// placed as two mouths, at x = +D and x = -D; its links join them, so one closed space has two mouths far apart in the lattice.
const D = +(process.env.WORM ?? 5), cen = [[D, 0, 0], [-D, 0, 0]], Rc = (n, c) => Math.hypot(s0.at[n * 3] - c[0], s0.at[n * 3 + 1] - c[1], s0.at[n * 3 + 2] - c[2])
const half = v => X4[v][3] > 1e-9 ? 0 : X4[v][3] < -1e-9 ? 1 : (X4[v][0] > 1e-9 || (Math.abs(X4[v][0]) < 1e-9 && (X4[v][1] > 1e-9 || (Math.abs(X4[v][1]) < 1e-9 && X4[v][2] > 0)))) ? 0 : 1
const assign = new Array(NV), mouthOf = new Map(), ball = []
for (const h of [0, 1]) { const vs = [...X4.keys()].filter(v => half(v) === h).sort((a, b) => Math.abs(X4[b][3]) - Math.abs(X4[a][3]) || a - b)
  const pts = [...Array(s0.P).keys()].sort((a, b) => Rc(a, cen[h]) - Rc(b, cen[h]) || a - b).slice(0, vs.length), taken = new Set()
  for (const v of vs) { const vr = Math.hypot(X4[v][0], X4[v][1], X4[v][2]) || 1, u = X4[v].slice(0, 3).map(c => c / vr); let best = -1, bd = -9
    for (const p of pts) if (!taken.has(p)) { const q = [0, 1, 2].map(i => s0.at[p * 3 + i] - cen[h][i]), rp = Math.hypot(...q) || 1, d = (q[0] * u[0] + q[1] * u[1] + q[2] * u[2]) / rp - (taken.size < pts.length ? 0 : 0) + (rp < 1e-9 ? 9 : 0) * (Math.abs(X4[v][3]) > .99 ? 1 : -1); if (d > bd) { bd = d; best = p } }
    assign[v] = best; taken.add(best); mouthOf.set(best, h); ball.push(best) } }
const inBall = new Set(ball), R = (n) => Math.min(Rc(n, cen[0]), Rc(n, cen[1]))
const SHELL = +(process.env.SHELLR ?? 2.7); console.error("ball radius", R(ball[ball.length - 1]).toFixed(2), "shell", SHELL)
const vertexAt = new Map(assign.map((p, v) => [p, v]))
const edits = []
if (kind === 'S3') {
  const W0 = s0.W; for (const a of ball) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (inBall.has(b) && a < b) edits.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } }
  for (const [a, b] of G.E) if (!process.env.NOLINK || half(a) === half(b)) edits.push({ do: 'join', from: s0.key(assign[a]), to: s0.key(assign[b]) })
} else { const far = order[order.length - 1], far2 = order[order.length - 2]; edits.push({ do: 'join', from: s0.key(far), to: s0.key(far2) }) }
const ballKeys = ball.map(n => s0.key(n)), shellAll = h => [...Array(s0.P).keys()].filter(n => Math.abs(Rc(n, cen[h]) - SHELL) < .05), shellKeys = shellAll(+(process.env.EMOUTH ?? 0)).map(n => s0.key(n))
const pick = nuc === 'A' ? ball.filter(p => mouthOf.get(p) === 0) : nuc === 'hemi' ? assign.filter((p, v) => X4[v][3] > 1e-9) : nuc === 'circle' ? assign.filter((p, v) => Math.abs(X4[v][2]) < 1e-9 && Math.abs(X4[v][3]) < 1e-9 || false) : ball
const ev = []
if (nuc !== 'none') ev.push({ tick: tl, edit: { do: 'light', points: { at: pick.map(n => s0.key(n)) }, polarity: nuc === 'minus' ? -1 : 1, charge: +(process.env.QN ?? 0), ...(process.env.FRAC ? { ways: `i - ${process.env.FRAC} * floor(i / ${process.env.FRAC}) == 0` } : {}) } })
if (+te) ev.push({ tick: +te, edit: { do: 'light', points: { at: shellKeys }, polarity: -1, charge: +(process.env.QE ?? 0), ...(process.env.EK ? { ways: `i - ${process.env.EK} * floor(i / ${process.env.EK}) == 0` } : {}) } })
for (const tx of (process.env.MORE ?? '').split(',').filter(Boolean)) ev.push({ tick: +tx, edit: { do: 'light', points: { at: shellKeys }, polarity: +(process.env.MOREPOL ?? -1), charge: +(process.env.QE ?? 0), ...(process.env.EK ? { ways: `i - ${process.env.EK} * floor(i / ${process.env.EK}) == 0` } : {}) } })
for (const it of (process.env.ADD ?? '').split(';').filter(Boolean)) { const [tx, pol, q, ek] = it.split(':').map(Number); ev.push({ tick: tx, edit: { do: 'light', points: { at: shellKeys }, polarity: pol, charge: q, ...(ek > 1 ? { ways: `i - ${ek} * floor(i / ${ek}) == 0` } : {}) } }) }
for (const it of (process.env.ADDN ?? '').split(';').filter(Boolean)) { const [tx, pol, q, ways] = it.split(':'); ev.push({ tick: +tx, edit: { do: 'light', points: { at: ballKeys }, polarity: +pol, charge: +q, ways: ways === 'all' ? 'i >= 0' : ways === 'lat' ? `i < ${s0.W}` : ways === 'clo3' ? `i >= ${s0.W} & i - 3 * floor(i / 3) == 0` : `i >= ${s0.W}` } }) }
// G1 (Bell on the two mouths): PROBES = tick:mouth:setting;...  a − lit on that mouth's shell, on the ways i mod 4 == setting
for (const it of (process.env.PROBES ?? '').split(';').filter(Boolean)) { const [tx, h, st] = it.split(':').map(Number); ev.push({ tick: tx, edit: { do: 'light', points: { at: shellAll(h).map(n => s0.key(n)) }, polarity: -1, charge: +(process.env.PQ ?? 0), ways: `i < ${s0.W} & i - 4 * floor(i / 4) == ${st}` } }) }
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
for (let seed = +(process.env.SEED0 ?? 1); seed < +(process.env.SEED0 ?? 1) + seeds; seed++) {
  const mk2 = (events) => { const st = mk(events); return st }
  globalThis.__seed = seed; const { w } = mk(ev)
  const s = w.space, W = s.W, idx = assign.map(p => s.index(s0.key(p))), acr = w.of.across, act = w.of.active, pol = w.of.polarity
  const links = []; for (const p of idx) for (let d = s0.W; d < W; d++) { const r = p * W + d, o = acr[r]; if (o > r) links.push([r, o]) }
  const nbr = (p) => { const out = []; for (let d = 0; d < s0.W; d++) { const o = acr[p * W + d]; if (o >= 0) out.push(Math.floor(o / W)) } return out }
  const SH = [0, 1].map(h => [...Array(s0.P).keys()].filter(n => { const r = Rc(n, cen[h]); return r > 2.2 && r < 4.2 }).map(n => s.index(s0.key(n))))
  const gone = new Set(), rows = []; let cuts = 0, joins = 0, handed = 0
  const plane = [...Array(s.P).keys()].filter(q => Math.abs(s.at[q * 3 + 1]) < .3); if (seed === 1) dump.at = plane.map(q => [s.at[q * 3], s.at[q * 3 + 2]])
  for (let t = 1; t <= +until; t++) {
    const before = Int32Array.from(w.of.struck)
    if (process.env.TRACE && t >= +process.env.TRT && t <= +process.env.TRT + 6) { const rn = theory.rules.map(x => x.id ?? x.name); for (let p = 0; p < rn.length; p++) { w.step(); let a = 0; for (const q of idx) for (let e = 0; e < W; e++) a += act[q * W + e] * pol[q * W + e]; const J = [0, 0, 0, 0]; for (const q of idx) for (let e = 0; e < W; e++) if (act[q * W + e]) J[(e >= s0.W ? 0 : 2) + (pol[q * W + e] > 0 ? 0 : 1)]++; console.error('  J+ J- L+ L-', J.join(' ')); let bp = 0, bm = 0; for (let x = 0; x < act.length; x++) if (act[x]) { if (pol[x] > 0) bp++; else bm++ }
 console.error(`t${t} after ${String(rn[p]).padEnd(5)} nucleus net ${a.toFixed(1).padStart(8)} box+ ${bp} box- ${bm}`) } } else w.run(1)
    if (t > tl) {
      const tick = w.tick, made = (n) => w.of.made_at[n] === tick
      for (let k = 0; k < links.length; k++) { if (gone.has(k)) continue; const [r, o] = links[k], fr = w.of.struck[r] !== before[r], fo = w.of.struck[o] !== before[o]
        const yes = CUT === 'off' ? false : CUT === 'one' ? fr || fo : CUT === 'both' ? fr && fo : (fr || fo) && !act[r] && !act[o]
        if (yes) { gone.add(k); cuts++; acr[r] = -1; acr[o] = -1 } }
      for (const k of [...gone]) { const [r, o] = links[k], a = Math.floor(r / W), b = Math.floor(o / W)
        if (!(t > tl + 0)) continue
        let back = false
        if (JOIN === 'made2') back = made(a) && made(b)
        else if (JOIN === 'made1') back = made(a) || made(b)
        else if (JOIN === 'linkdark') back = !act[r] && !act[o]
        else if (JOIN === 'pointsdark') { back = true; for (let e = 0; e < W && back; e++) if (act[a * W + e] || act[b * W + e]) back = false }
        else if (JOIN === 'edge') back = nbr(a).some(made) || nbr(b).some(made)
        if (back && JOIN !== 'none') { gone.delete(k); joins++; acr[r] = o; acr[o] = r } }
      for (const k of gone) { const [r, o] = links[k]; act[r] = 0; act[o] = 0; pol[r] = 0; pol[o] = 0 } }
    if (process.env.HANDBACK && t > tl) { const tick = w.tick, ch = w.of.charge // a creation at a nucleus point: its pair's + onto the point's dark joined ways, its - onto dark lattice ways, one for one
      for (const p of idx) if (w.of.made_at[p] === tick) { const jd = [], ld = []; for (let e = 0; e < W; e++) { const x = p * W + e; if (!act[x] && acr[x] >= 0) (e >= s0.W ? jd : ld).push(x) }
        const m = Math.min(jd.length, ld.length); for (let i = 0; i < m; i++) { act[jd[i]] = 1; pol[jd[i]] = 1; if (ch) ch[jd[i]] = 1; act[ld[i]] = 1; pol[ld[i]] = -1; if (ch) ch[ld[i]] = 0 } handed += m } }
    let v = 0; const pv = idx.map(q => { let x = 0; for (let e = 0; e < W; e++) x += act[q * W + e] * pol[q * W + e]; return x }); for (const x of pv) v += x
    if (process.env.DUMP && seed === 1) { dump.ticks[t] = plane.map(q => { let x = 0; for (let e = s0.W; e < W; e++) x += act[q * W + e] * pol[q * W + e]; return x }) }
    let jw = 0; for (const q of idx) for (let e = s0.W; e < W; e++) jw += act[q * W + e] * pol[q * W + e]
    const jm = [0, 0], sm = [0, 0]; for (const q of idx) { const h = mouthOf.get(assign[idx.indexOf(q)]) ; for (let e = s0.W; e < W; e++) jm[h] += act[q * W + e] * pol[q * W + e] }
    for (const h of [0, 1]) for (const n of SH[h]) for (let e = 0; e < s0.W; e++) sm[h] += act[n * W + e] * pol[n * W + e]
    rows.push({ t, jw, jm, sm, net: v, links: links.length - gone.size, pv: t % 2 === 0 ? pv : undefined })
  }
  runs.push({ seed, cuts, joins, rows })
  console.error(tag, 'seed', seed, 'mouth jw A/B', [10, 30, 60, 100, 140].filter(t => t <= +until).map(t => rows[t - 1].jm.join('/')).join(' '), 'shells A/B', [10, 30, 60, 100, 140].filter(t => t <= +until).map(t => rows[t - 1].sm.join('/')).join(' '), 'cuts', cuts, 'joins', joins, 'handed', handed, 'jw', [10, 40, 80, 120].filter(t => t <= +until).map(t => rows[t - 1].jw).join('/'), 'net/links at', [22, 30, 45, 58, 70, 98, 120, 140].filter(t => t <= +until).map(t => `${t}:${rows[t - 1].net}/${rows[t - 1].links}`).join(' '))
}
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/r8/g1/bell_${tag}.json`, JSON.stringify(runs))
if (process.env.DUMP) writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/r8/g1/plane_${tag}.json`, JSON.stringify(dump))

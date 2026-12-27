// A nucleus of space: 120 points at the middle of a 48-way lattice, their lattice ways among themselves parted and joined as
// the 600-cell (S3), straight on along its great circles. No source: rays are lit on it once, then only the rules act.
// args: tag N space(S3|plain) nucleus(all|hemi|circle|minus|none) electronTick(0=none) secondTick(0=none) until
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts'))
const theory0 = read.theory(readFileSync(process.env.THEORY ?? join(here, 'physics/theories/XOR+XOR.ray'), 'utf8')), off = (process.env.RULESOFF ?? '').split(',').filter(Boolean), theory = off.length ? { ...theory0, rules: theory0.rules.filter(r => !off.includes(r.id ?? r.name)) } : theory0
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
if (process.env.SPREAD) { // a different kind of space (hyd §28 reading 5): the 600-cell's points spread through the lattice, each at its geodesic
  // distance from one pole times SPREAD, so its loops are big circles whose points are lattice points among vacuum points
  const S = +process.env.SPREAD, used = new Set(); ball.length = 0; inBall.clear()
  for (let v = 0; v < NV; v++) { const [x, y, z, w4] = X4[v], n3 = Math.hypot(x, y, z), rr = S * Math.acos(Math.max(-1, Math.min(1, w4))) / Math.PI, d = n3 > 1e-9 ? [x / n3, y / n3, z / n3] : [0, 0, 1], tg = d.map(c => c * rr)
    let best = -1, bd = 1e9; for (let p = 0; p < s0.P; p++) { if (used.has(p)) continue; const e = Math.hypot(s0.at[p * 3] - tg[0], s0.at[p * 3 + 1] - tg[1], s0.at[p * 3 + 2] - tg[2]); if (e < bd) { bd = e; best = p } }
    used.add(best); assign[v] = best; ball.push(best); inBall.add(best) } }
const SHELL = +(process.env.SHELLR ?? 2.7); console.error("ball radius", R(ball[ball.length - 1]).toFixed(2), "shell", SHELL)
const srcKey = process.env.SRC ? (() => { let best = 0, bd = 1e9; for (let p = 0; p < s0.P; p++) { const d = Math.hypot(s0.at[p * 3] - +process.env.SRC, s0.at[p * 3 + 1], s0.at[p * 3 + 2]); if (d < bd) { bd = d; best = p } } return s0.key(best) })() : null
const vertexAt = new Map(assign.map((p, v) => [p, v]))
const edits = []
if (kind === 'S3') {
  const W0 = s0.W; for (const a of ball) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (inBall.has(b) && a < b) edits.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } }
  for (const [a, b] of G.E) edits.push({ do: 'join', from: s0.key(assign[a]), to: s0.key(assign[b]) })
} else { const far = order[order.length - 1], far2 = order[order.length - 2]; edits.push({ do: 'join', from: s0.key(far), to: s0.key(far2) }) }
const ballKeys = ball.map(n => s0.key(n)), shellKeys = [...Array(s0.P).keys()].filter(n => Math.abs(R(n) - SHELL) < .05).map(n => s0.key(n))
console.error('matched points: nucleus', ballKeys.length, 'shell', shellKeys.length, 'source', srcKey ? srcKey + ' at ' + (() => { const n = s0.index(srcKey); return [s0.at[n*3], s0.at[n*3+1], s0.at[n*3+2]].map(v => v.toFixed(2)).join(',') + ' asked ' + process.env.SRC })() : 'none', 'box span', [...Array(s0.P).keys()].reduce((m, n) => Math.max(m, s0.at[n*3]), -1e9).toFixed(2))
if (process.env.SRC && Math.abs(s0.at[s0.index(srcKey)*3] - +process.env.SRC) > .3) throw new Error('the source asked for is not in the box')
const pick = process.env.MODE ? JSON.parse(readFileSync(process.env.MODEFILE ?? '/tmp/claude-1000/s/682900924797/scratchpad/hyd/modes38.json', 'utf8'))[process.env.MODE].verts.map(v => assign[v]) : nuc === 'hemi' ? assign.filter((p, v) => X4[v][3] > 1e-9) : nuc === 'circle' ? assign.filter((p, v) => Math.abs(X4[v][2]) < 1e-9 && Math.abs(X4[v][3]) < 1e-9 || false) : ball
const ev = []
if (nuc !== 'none') ev.push({ tick: tl, edit: { do: 'light', points: { at: pick.map(n => s0.key(n)) }, polarity: nuc === 'minus' ? -1 : 1, charge: +(process.env.QN ?? 0), ...(process.env.NUCW === 'closed' ? { ways: `i >= ${s0.W}` } : process.env.NUCW?.startsWith('closed') ? { ways: `i >= ${s0.W} & i - ${process.env.NUCW.slice(6)} * floor(i / ${process.env.NUCW.slice(6)}) == 0` } : {}), ...(process.env.FRAC ? { ways: `i - ${process.env.FRAC} * floor(i / ${process.env.FRAC}) == 0` } : {}) } })
if (+te) ev.push({ tick: +te, edit: { do: 'light', points: { at: shellKeys }, polarity: -1, charge: +(process.env.QE ?? 0), ...(process.env.EK ? { ways: `i - ${process.env.EK} * floor(i / ${process.env.EK}) == 0` } : {}) } })
for (const tx of (process.env.MORE ?? '').split(',').filter(Boolean)) ev.push({ tick: +tx, edit: { do: 'light', points: { at: shellKeys }, polarity: +(process.env.MOREPOL ?? -1), charge: +(process.env.QE ?? 0), ...(process.env.EK ? { ways: `i - ${process.env.EK} * floor(i / ${process.env.EK}) == 0` } : {}) } })
for (const it of (process.env.ADD ?? '').split(';').filter(Boolean)) { const [tx, pol, q, ek] = it.split(':').map(Number); ev.push({ tick: tx, edit: { do: 'light', points: { at: shellKeys }, polarity: pol, charge: q, ...(ek > 1 ? { ways: `i - ${ek} * floor(i / ${ek}) == 0` } : {}) } }) }
for (const it of (process.env.QBALL ?? '').split(';').filter(Boolean)) { const [tx, pol, q, K, cx, rad] = it.split(':'); ev.push({ tick: +tx, edit: { do: 'light', points: { where: `(x - ${cx}) * (x - ${cx}) + y * y + z * z < ${(+rad) ** 2}` }, polarity: +pol, charge: +q, ways: `i - ${K} * floor(i / ${K}) == 0` } }) }
for (const it of (process.env.QBOX ?? '').split(';').filter(Boolean)) { const [tx, pol, q, K, lo, hi] = it.split(':'); ev.push({ tick: +tx, edit: { do: 'light', points: { where: `x * x + y * y + z * z > ${(+lo) ** 2} & x * x + y * y + z * z < ${(+hi) ** 2}` }, polarity: +pol, charge: +q, ways: `i - ${K} * floor(i / ${K}) == 0` } }) }
for (const it of (process.env.ADDW ?? '').split(';').filter(Boolean)) { const [tx, pol, q, ways] = it.split(':'); ev.push({ tick: +tx, edit: { do: 'light', points: { at: shellKeys }, polarity: +pol, charge: +q, ways } }) }
for (const it of (process.env.ADDN ?? '').split(';').filter(Boolean)) { const [tx, pol, q, ways] = it.split(':'); ev.push({ tick: +tx, edit: { do: 'light', points: { at: ballKeys }, polarity: +pol, charge: +q, ways: ways === 'all' ? 'i >= 0' : ways === 'lat' ? `i < ${s0.W}` : ways === 'clo3' ? `i >= ${s0.W} & i - 3 * floor(i / 3) == 0` : `i >= ${s0.W}` } }) }
if (+t2) ev.push({ tick: +t2, edit: { do: 'light', points: { at: shellKeys }, polarity: -1, charge: 0 } })
const mk = (events) => { const w = new World({ theory, space: spaceSetup, events: [...edits.map(edit => ({ tick: 0, edit })), ...events], readings: { ...AS_WRITTEN, carried: process.env.CARRIED ?? 'goes along', holds: process.env.HOLDS ?? 'one' }, seed: globalThis.__seed ?? 1, start: { lit: '.2' }, sources: [...(process.env.SRC ? [{ name: 'out', points: { at: [srcKey] }, bright: process.env.SRCB ?? '.2', polarity: '1', charge: process.env.SRCQ ?? '1' }] : []), ...(process.env.NSRC ? [{ name: 'nucleus', points: { at: ballKeys }, bright: process.env.NSRCB ?? '.2', polarity: process.env.NSRC, charge: process.env.NSRCQ ?? '0' }] : [])] })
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
  // PATTERN READINGS (prototype, outside the rules; hyd §28). PAT = turn:<dir>:<pol>:<cond> | planes | dstart
  const PAT = process.env.PAT ?? '', ch = w.of.charge, opp = w.of.opposite, W0 = s0.W, P3 = (q) => [s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]]
  const unitOf = (x) => { const o = acr[x]; if (o < 0) return null; const a = P3(Math.floor(x / W)), b = P3(Math.floor(o / W)), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = Math.hypot(...d) || 1; return d.map(c => c / n) }
  const latU = new Map(); for (const p of idx) latU.set(p, [...Array(W0).keys()].map(d => unitOf(p * W + d)))
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const CLOCK = !!process.env.CLOCK, clocklog = {}
  let released = 0, moved = 0
  const lightAt = (x, pl, q) => { act[x] = 1; pol[x] = pl; if (ch) ch[x] = q; released++ }
  const pattern = (pre, t) => { if (t <= tl) return
    const [kind, dir, pp, cond] = PAT.split(':')
    if (kind === 'turn') { const want = []
      for (const p of idx) for (let d = W0; d < W; d++) { const r = p * W + d; if (!act[r] || acr[r] < 0) continue
        if (cond === 'lit' && !act[acr[r]]) continue
        if (cond === 'bounced' && !(w.of.bounced && w.of.bounced[r])) continue
        if (cond === 'broken' && act[acr[r]]) continue
        const out = unitOf(r); let v = out
        if (dir !== 'back' && dir !== 'fwd') { const e = opp[r]; if (e < 0 || acr[e] < 0) continue; const inn = unitOf(e).map(c => -c), turn = [out[0] - inn[0], out[1] - inn[1], out[2] - inn[2]]; if (Math.hypot(...turn) < 1e-6) continue; v = dir === 'outward' ? turn.map(c => -c) : turn }
        else if (dir === 'back') v = out.map(c => -c)
        let best = -1, bd = -2; latU.get(p).forEach((u, k) => { if (u && !act[p * W + k] && !pre[p * W + k]) { const c = dot(u, v); if (c > bd) { bd = c; best = k } } })
        if (best >= 0) want.push([p * W + best, pp === 'same' ? pol[r] : -pol[r]]) }
      for (const [x, pl] of want) if (!act[x]) lightAt(x, pl, 0) }
    else if (kind === 'planes' || kind === 'dstart') {
      for (const p of idx) { let kc = 0; for (let d = W0; d < W; d++) { const r = p * W + d; if (act[r] && !pre[r] && pol[r] > 0) kc++ }
        if (!kc) continue
        const fresh = []; for (let d = 0; d < W0; d++) { const x = p * W + d; if (act[x] && !pre[x] && pol[x] < 0 && !(ch && ch[x])) fresh.push(x) }
        const moving = fresh.slice(0, kc); if (!moving.length) continue
        const dark = [...Array(W0).keys()].filter(d => !act[p * W + d] && !pre[p * W + d] && latU.get(p)[d])
        let score
        if (kind === 'planes') { const ch3 = []; for (let d = W0; d < W; d++) { const r = p * W + d; if (acr[r] >= 0 && act[r] && act[acr[r]]) ch3.push(unitOf(r)) }
          if (!ch3.length) continue; score = (d) => Math.max(...ch3.map(c => Math.abs(dot(c, latU.get(p)[d])))) }
        else { let first = null; for (let d = W0; d < W; d++) { const r = p * W + d; if (acr[r] >= 0 && !act[r]) { first = unitOf(r); break } }
          if (!first) continue; score = (d) => dot(first, latU.get(p)[d]) }
        const tgt = dark.sort((a, b) => score(b) - score(a)).slice(0, moving.length)
        moving.slice(0, tgt.length).forEach((x, i) => { act[x] = 0; lightAt(p * W + tgt[i], -1, 0); released--; moved++ }) } } }
  let urh, rbin, angPts; const shellAcc = [], angAcc = []; let shellPts, cpts; const cloud = []; const shelllog = {}; const cutlog = {}, bothlog = {}, pairlog = {}, opplog = {}, turnlog = {}, ptlog = {}, pairlog2 = {}
  const gone = new Set(), rows = [], qcen = {}, fluxlog = []; let fluxPts; let cuts = 0, joins = 0, handed = 0
  const plane = [...Array(s.P).keys()].filter(q => Math.abs(s.at[q * 3 + 1]) < .3); if (seed === +(process.env.SEED0 ?? 1)) dump.at = plane.map(q => [s.at[q * 3], s.at[q * 3 + 2]])
  for (let t = 1; t <= +until; t++) {
    const before = Int32Array.from(w.of.struck)
    if (process.env.TRACE && t >= +process.env.TRT && t <= +process.env.TRT + 6) { const rn = theory.rules.map(x => x.id ?? x.name); for (let p = 0; p < rn.length; p++) { w.step(); let a = 0; for (const q of idx) for (let e = 0; e < W; e++) a += act[q * W + e] * pol[q * W + e]; const J = [0, 0, 0, 0]; for (const q of idx) for (let e = 0; e < W; e++) if (act[q * W + e]) J[(e >= s0.W ? 0 : 2) + (pol[q * W + e] > 0 ? 0 : 1)]++; console.error('  J+ J- L+ L-', J.join(' ')); let bp = 0, bm = 0; for (let x = 0; x < act.length; x++) if (act[x]) { if (pol[x] > 0) bp++; else bm++ }
 console.error(`t${t} after ${String(rn[p]).padEnd(5)} nucleus net ${a.toFixed(1).padStart(8)} box+ ${bp} box- ${bm}`) } } else { const pre = PAT || CLOCK ? Uint8Array.from(act) : null, prp = CLOCK ? Int8Array.from(pol) : null; w.run(1); if (PAT) pattern(pre, t)
      if (CLOCK) { let ch = 0, adv = 0, lit0 = 0, hb = 0; for (const p of idx) { for (let d = W0; d < W; d++) { const r = p * W + d; if (pre[r]) lit0++
          if (pre[r] !== act[r] || (act[r] && prp[r] !== pol[r])) ch++
          const o = acr[r]; if (pre[r] && o >= 0) { const nx = opp[o]; if (nx >= 0 && act[nx] && !pre[nx]) adv++ } }
          for (let d = 0; d < W0; d++) { const x = p * W + d; if (act[x] && !pre[x] && pol[x] < 0) hb++ } }
        clocklog[t] = [ch, adv, lit0, hb] } }
    if (t > tl) {
      const tick = w.tick, made = (n) => w.of.made_at[n] === tick
      for (let k = 0; k < links.length; k++) { if (gone.has(k)) continue; const [r, o] = links[k], fr = w.of.struck[r] !== before[r], fo = w.of.struck[o] !== before[o]
        const yes = acr[r] !== o ? false : CUT === 'off' ? false : CUT === 'one' ? fr || fo : CUT === 'both' ? fr && fo : (fr || fo) && !act[r] && !act[o]
        if (yes) { gone.add(k); cuts++; acr[r] = -1; acr[o] = -1; if (process.env.CUTLOG) { (cutlog[t] ??= []).push(k); (bothlog[t] ??= []).push((fr ? 1 : 0) + (fo ? 2 : 0) + 4 * ((w.of.struck[r] - before[r]) + (w.of.struck[o] - before[o]))) } } }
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
    if (process.env.DUMP && seed === +(process.env.SEED0 ?? 1)) { dump.ticks[t] = plane.map(q => { let x = 0; for (let e = s0.W; e < W; e++) x += act[q * W + e] * pol[q * W + e]; return x }) }
    if (process.env.LATDUMP && seed === (+(process.env.SEED0 ?? 1))) { (dump.lat ??= {})[t] = plane.map(q => { let a = 0, b = 0, c = 0, d = 0; const ch = w.of.charge; for (let e = 0; e < s0.W; e++) { const x = q * W + e; if (act[x]) { if (pol[x] > 0) { if (ch && ch[x] !== 0) d++; else a++ } else if (ch && ch[x] !== 0) c++; else b++ } } return [a, b, c, d] }) }
    if (process.env.SHELLLOG) { const un = w.of.unit, ch = w.of.charge, sh = (shellPts ??= [...Array(s.P).keys()].filter(q => { const r = Math.hypot(s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]); return r > 1.9 && r < 2.5 })), o = [0, 0, 0, 0, 0, 0]
      for (const q of sh) for (let e = 0; e < s0.W; e++) { const x = q * W + e; if (!act[x]) continue; const out = un[x * 3] * s.at[q * 3] + un[x * 3 + 1] * s.at[q * 3 + 1] + un[x * 3 + 2] * s.at[q * 3 + 2] > 0; const k = (pol[x] > 0 ? 0 : 3) + (ch && ch[x] ? (ch[x] > 0 ? 1 : 2) : 0); if (out) o[k]++ }
      (shelllog[t] = o) }
    if (process.env.CLOUDT) { const wins = process.env.CLOUDT.split(',').map(x => x.split('-').map(Number)), k = wins.findIndex(([a, b]) => t >= a && t <= b)
      cpts ??= [...Array(s.P).keys()].filter(q => { const r = Math.hypot(s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]); const [lo, hi] = (process.env.CLR ?? '1.6,4.3').split(',').map(Number); return r > lo && r < hi })
      if (k >= 0) { const acc = (cloud[k] ??= new Array(cpts.length).fill(0)), n = wins[k][1] - wins[k][0] + 1; cpts.forEach((q, i) => { let v = 0; for (let e = 0; e < s0.W; e++) v += act[q * W + e] * pol[q * W + e]; acc[i] += v / n }) } }
    if (process.env.SHELLS) { const wins = process.env.SHELLS.split(',').map(x => x.split('-').map(Number)), k = wins.findIndex(([a0, b0]) => t >= a0 && t <= b0)
      if (k >= 0) {
        if (!urh) { urh = new Float32Array(s.P * s0.W); rbin = new Int16Array(s.P); const [alo, ahi] = (process.env.ANG ?? '3,9').split(',').map(Number); angPts = []
          for (let q = 0; q < s.P; q++) { const x = s.at[q * 3], y = s.at[q * 3 + 1], z = s.at[q * 3 + 2], rr = Math.hypot(x, y, z); rbin[q] = Math.min(60, Math.floor(rr)); if (rr >= alo && rr < ahi) angPts.push(q)
            for (let e = 0; e < s0.W; e++) { const xx = (q * W + e) * 3; urh[q * s0.W + e] = rr > 1e-9 ? (w.of.unit[xx] * x + w.of.unit[xx + 1] * y + w.of.unit[xx + 2] * z) / rr : 0 } } }
        const n = wins[k][1] - wins[k][0] + 1, S = (shellAcc[k] ??= Array.from({ length: 61 }, () => [0, 0, 0, 0, 0, 0])), A = (angAcc[k] ??= new Float64Array(angPts.length * 3)), chg = w.of.charge
        const at1 = new Map(); angPts.forEach((q, i) => at1.set(q, i))
        for (let q = 0; q < s.P; q++) { let pl = 0, pf = 0, qq = 0, qf = 0, hf = 0, nl = 0; for (let e = 0; e < s0.W; e++) { const x = q * W + e; if (!act[x]) continue; const u = urh[q * s0.W + e], c = chg ? chg[x] : 0; pl += pol[x]; pf += pol[x] * u; qq += c; qf += c * u; hf += u; nl++ }
          const B = S[rbin[q]]; B[0] += pl / n; B[1] += pf / n; B[2] += qq / n; B[3] += qf / n; B[4] += hf / n; B[5] += nl / n
          const i = at1.get(q); if (i !== undefined) { A[i * 3] += pl / n; A[i * 3 + 1] += pf / n; A[i * 3 + 2] += qq / n } } } }
    if (process.env.FLUXLOG) { const rr0 = +process.env.FLUXLOG; fluxPts ??= [...Array(s.P).keys()].filter(q => Math.abs(Math.hypot(s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]) - rr0) < .5)
      let fl = 0, nl = 0, pl = 0; for (const q of fluxPts) { const x = s.at[q * 3], y = s.at[q * 3 + 1], z = s.at[q * 3 + 2], rr = Math.hypot(x, y, z) || 1
        for (let e = 0; e < s0.W; e++) { const k = q * W + e; if (!act[k]) continue; const ur = (w.of.unit[k * 3] * x + w.of.unit[k * 3 + 1] * y + w.of.unit[k * 3 + 2] * z) / rr / 256; fl += ur; pl += pol[k] * ur; nl++ } }
      fluxlog.push([t, +fl.toFixed(2), +pl.toFixed(2), nl]) }
    let jw = 0; for (const q of idx) for (let e = s0.W; e < W; e++) jw += act[q * W + e] * pol[q * W + e]
    if (process.env.PTLOG && t >= 26 && t <= 44 && t % 2 === 0) (ptlog[t] = idx.map(q => Array.from({ length: W }, (_, e) => act[q * W + e] * pol[q * W + e])))
    if (process.env.TURNLOG && t >= 28 && t <= 40) { const un = w.of.unit; let sum = 0, cnt = 0, sz = 0; for (const q of idx) for (let e = s0.W; e < W; e++) { const r = q * W + e; if (!act[r] || pol[r] <= 0) continue
        let bx = 0, by = 0, bz = 0; for (let f = 0; f < W; f++) { const x = q * W + f; if (f === e || !act[x]) continue; bx += pol[x] * un[x * 3]; by += pol[x] * un[x * 3 + 1]; bz += pol[x] * un[x * 3 + 2] }
        const b = Math.hypot(bx, by, bz) / 256; sum += Math.min(1, b); sz += b; cnt++ } (turnlog[t] = [sum, cnt, sz]) }
    if (process.env.PAIRLOG && t >= 20 && t <= +(process.env.PAIRT ?? 120)) { const ch = w.of.charge, bo = w.of.bounced, code = (r) => act[r] ? 1 + (pol[r] > 0 ? 6 : 0) + (ch[r] + 1) * 2 + bo[r] : 0; (pairlog2[t] = links.map(([r, o]) => [code(r), code(o)])) }
    if (process.env.PAIRLOG && t >= 20 && t <= 90) (pairlog[t] = links.map(([r, o]) => [act[r] * pol[r], act[o] * pol[o]]))
    if (process.env.PAIRLOG && t >= 25 && t <= 45) { const op = w.of.opposite, out = []; for (const q of idx) for (let e = s0.W; e < W; e++) { const r = q * W + e, o = op[r]; if (acr[r] >= 0 && o > r) out.push([act[r] * pol[r], act[o] * pol[o], Math.floor(o / W) === q && (o % W) >= s0.W ? 1 : 0]) } (opplog[t] = out) }
    if (process.env.QCEN) { const ch = w.of.charge; let pp = 0, px = 0, pa = 0, mm = 0, mx = 0, ma = 0; for (let q = 0; q < s.P; q++) { const X = s.at[q * 3]; for (let e = 0; e < W; e++) { const x = q * W + e; if (!act[x] || !ch[x]) continue; if (ch[x] > 0) { pp++; px += X; pa += Math.abs(X) } else { mm++; mx += X; ma += Math.abs(X) } } } (qcen[t] = [pp, px / Math.max(1, pp), pa / Math.max(1, pp), mm, mx / Math.max(1, mm), ma / Math.max(1, mm)]) }
    let qc = 0, ql6 = 0, qlb = 0; { const ch = w.of.charge; for (const q of idx) for (let e = s0.W; e < W; e++) if (act[q * W + e]) qc += ch[q * W + e]; for (let q = 0; q < s.P; q++) { const rr = Math.hypot(s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]); for (let e = 0; e < s0.W; e++) { const x = q * W + e; if (act[x] && ch[x]) { qlb += ch[x]; if (rr <= 6) ql6 += ch[x] } } } }
    rows.push({ t, mom: w.of.momentum ? Array.from(w.of.momentum.slice(0, 3)) : null, qc, ql6, qlb, jw, net: v, links: links.length - gone.size, pv: t % 2 === 0 ? pv : undefined, cw: process.env.CWLOG && t % 2 === 0 ? idx.map(q => { let x = 0; for (let e = s0.W; e < W; e++) x += act[q * W + e]; return x }) : undefined })
  }
  runs.push({ seed, fluxlog, qcen, cuts, joins, released, moved, clocklog, shellAcc, angAcc: angAcc.map(a => Array.from(a, v => +v.toFixed(4))), angPos: angPts ? angPts.map(q => [s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]]) : [], shellN: (() => { if (!rbin) return []; const c = new Array(61).fill(0); for (let q = 0; q < s.P; q++) c[rbin[q]]++; return c })(), parted: links.filter(([r, o]) => acr[r] !== o).length, rows, ...(process.env.CUTLOG ? { shelllog, cloud, lpos: links.map(([r, o]) => [Math.floor(r / W), Math.floor(o / W)].map(q => [s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]])), cpos: cpts ? cpts.map(q => [s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]]) : [], cutlog, bothlog, pairlog, pairlog2, opplog, turnlog, ptlog, units: process.env.PTLOG ? idx.slice(0, 24).map(q => Array.from({ length: W * 3 }, (_, i) => w.of.unit[(q * W) * 3 + i])) : [], acr0: process.env.PTLOG ? idx.map(q => Array.from({ length: W }, (_, e) => acr[q * W + e])) : [], links: links.map(([r, o]) => [Math.floor(r / W), Math.floor(o / W)]), x4: (() => { const vOf = new Map(idx.map((q, v) => [q, v])); return links.map(([r, o]) => [X4[vOf.get(Math.floor(r / W))], X4[vOf.get(Math.floor(o / W))]]) })(), lnext: (() => { const at = new Map(); links.forEach(([r, o], i) => { at.set(r, [i, 0]); at.set(o, [i, 1]) }); const op = w.of.opposite; return links.map(([r, o]) => [at.get(op[r]) ?? null, at.get(op[o]) ?? null]) })() } : {}) })
  console.error(tag, 'seed', seed, 'cuts', cuts, 'joins', joins, 'handed', handed, 'jw', [10, 40, 80, 120].filter(t => t <= +until).map(t => rows[t - 1].jw).join('/'), 'net/links at', [22, 30, 45, 58, 70, 98, 120, 140].filter(t => t <= +until).map(t => `${t}:${rows[t - 1].net}/${rows[t - 1].links}`).join(' '))
}
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/rsnap_${tag}.json`, JSON.stringify(runs))
if (process.env.DUMP) writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/plane_${tag}.json`, JSON.stringify(dump))

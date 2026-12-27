// E2 on the field (newton.ts's reading: momentum + f.of.push, F64, read at plateau): a held test body B at (R,0,0) beside a
// nucleus of space (the 600-cell joined onto the 120 points nearest the middle, as rsnap.mjs builds it), intact (+ lit on its
// closed ways at tick 1) or broken (not lit), or beside an ordinary source on the same 120 points (plain lattice), or nothing.
// args: kind(intact|broken|src|none) R [bright of src]
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.APP
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(process.env.THEORY ?? join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const [kind, Rs, bs = '.01'] = process.argv.slice(2), R = +Rs, L = +(process.env.L ?? 32), bB = process.env.BB ?? '.01'
const G = JSON.parse(readFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/graphs.json', 'utf8')).S3, X4 = G.X, NV = X4.length
const space = { geometry: process.env.GEOM ?? 'EVEN24', size: [L, L, L], ends: ['closed', 'closed', 'closed'] }
const probe = new World({ theory, space, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' }, sources: [] }), s0 = probe.space
const rad = n => Math.hypot(s0.at[n * 3], s0.at[n * 3 + 1], s0.at[n * 3 + 2])
const order = [...Array(s0.P).keys()].sort((a, b) => rad(a) - rad(b) || a - b), ball = order.slice(0, NV), inBall = new Set(ball)
const vr = X4.map(v => Math.hypot(v[0], v[1], v[2])), vorder = [...X4.keys()].sort((a, b) => vr[a] - vr[b]), assign = new Array(NV), taken = new Set()
for (let i = 0; i < NV; ) { const shell = vorder.filter(v => Math.abs(vr[v] - vr[vorder[i]]) < 1e-6), pts = ball.slice(i, i + shell.length)
  for (const v of shell) { let best = -1, bd = -9; const u = X4[v].slice(0, 3).map(c => c / (vr[v] || 1)); for (const p of pts) if (!taken.has(p)) { const rp = rad(p) || 1, d = (s0.at[p * 3] * u[0] + s0.at[p * 3 + 1] * u[1] + s0.at[p * 3 + 2] * u[2]) / rp; if (d > bd) { bd = d; best = p } } assign[v] = best; taken.add(best) }
  i += shell.length }
const vertexAt = new Map(assign.map((p, v) => [p, v])), vertexOfKey = new Map(assign.map((p, v) => [s0.key(p), v]))
let bp = 0, bd = 1e9; for (let p = 0; p < s0.P; p++) { const d = Math.hypot(s0.at[p * 3] - R, s0.at[p * 3 + 1], s0.at[p * 3 + 2]); if (d < bd) { bd = d; bp = p } }
const bKey = s0.key(bp), bAt = [0, 1, 2].map(i => s0.at[bp * 3 + i])
if (Math.abs(bAt[0] - R) > .3 || inBall.has(bp)) throw new Error('the test body asked for is not placed')
const joined = kind === 'intact' || kind === 'broken', edits = []
if (joined) { const W0 = s0.W
  for (const a of ball) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (inBall.has(b) && a < b) edits.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } }
  for (const [a, b] of G.E) edits.push({ do: 'join', from: s0.key(assign[a]), to: s0.key(assign[b]) }) }
const ballKeys = ball.map(n => s0.key(n))
const events = [...edits.map(edit => ({ tick: 0, edit })), ...(kind === 'intact' ? [{ tick: 1, edit: { do: 'light', points: { at: ballKeys }, polarity: 1, charge: 0, ways: `i >= ${s0.W}` } }] : [])]
const sources = [...(kind === 'src' ? [{ name: 'A', points: { at: ballKeys }, bright: bs }] : []), { name: 'B', points: { at: [bKey] }, bright: bB, ...(process.env.BPOL ? { polarity: process.env.BPOL } : {}) }]
const w = new World({ theory, space, events, readings: AS_WRITTEN, seed: 1, start: { lit: process.env.LIT ?? '.2' }, sources })
const s = w.space
if (joined) { const W = s.W, WAYS = s.WAYS
  for (const p0 of ball) { const p = s.index(s0.key(p0)), v = vertexAt.get(p0), ways = [...Array(W - WAYS).keys()].map(k => WAYS + k).filter(d => s.across[p * W + d] >= 0)
    const dir = d => { const q = Math.floor(s.across[p * W + d] / W), u = vertexOfKey.get(s.key(q)); return X4[u].map((c, i) => c - X4[v][i]) }, free = new Set(ways), pairs = []
    for (const a of ways) for (const b of ways) if (a < b) pairs.push([dir(a).reduce((x, c, i) => x + c * dir(b)[i], 0), a, b])
    pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[p * W + a] = p * W + b; s.opposite[p * W + b] = p * W + a; free.delete(a); free.delete(b) } }
  w.of.opposite.set(s.opposite) }
const f = new Field(w, true), iB = sources.length - 1
const Pb = () => w.of.momentum[iB * 3] + f.of.push[iB * 3] + (f.of.pushl ? f.of.pushl[iB * 3] : 0)
const plusOnClosed = () => { if (!joined) return 0; let a = 0; const W = s.W; for (const p0 of ball) { const p = s.index(s0.key(p0)); for (let d = s.WAYS; d < W; d++) { const r = p * W + d; if (s.across[r] < 0) continue; for (const x of f.species) if ((x.kind.polarity ?? 0) > 0) a += f.of[x.name][r] } } return a }
console.error(`matched: ball ${ball.length} (joined ${joined}, ${edits.length} edits), body ${bKey} at ${bAt.map(v => v.toFixed(2))}, subcycles ${f.subs?.length ?? 0}`)
const T = +(process.env.T ?? 300), win = +(process.env.WIN ?? 20), out = [], t00 = Date.now()
let p0 = Pb()
for (let t = win; t <= T; t += win) { f.run(win); const p1 = Pb(); out.push({ t, pull: (p1 - p0) / win, plus: +plusOnClosed().toFixed(2) }); p0 = p1; console.error("t", t, "s", ((Date.now() - t00) / 1000).toFixed(0), JSON.stringify(out.at(-1))) }
console.log(JSON.stringify({ kind, R, bx: bAt[0], bs: kind === 'src' ? +bs : 0, bB: +bB, L, geom: space.geometry, rows: out }))

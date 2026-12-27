// V2b (scratch): beam deflection past an intact closed space (XOR+XOR, field F64), nucleus built as e2f.mjs builds it. Beam disc at x=X0,
// centred y=-B (nucleus at the origin); + deflection = toward the nucleus. Twin: the same nucleus, no beam. KIND=intact|none.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.APP
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(process.env.THEORY ?? join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const L = +(process.env.L ?? 32)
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
const kind = process.env.KIND ?? 'intact', B = +(process.env.B ?? 8), X0 = +(process.env.X0 ?? -16), RD = +(process.env.RD ?? 1.5), K = +(process.env.K ?? 6), SETTLE = +(process.env.SETTLE ?? 60), T = +(process.env.T ?? 160), READ = +(process.env.READ ?? 4)
const joined = kind === 'intact', edits = []
if (joined) { const W0 = s0.W
  for (const a of ball) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (inBall.has(b) && a < b) edits.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } }
  for (const [a, b] of G.E) edits.push({ do: 'join', from: s0.key(assign[a]), to: s0.key(assign[b]) }) }
const ballKeys = ball.map(n => s0.key(n))
const events = [...edits.map(edit => ({ tick: 0, edit })), ...(kind === 'intact' ? [{ tick: 1, edit: { do: 'light', points: { at: ballKeys }, polarity: 1, charge: 0, ways: `i >= ${s0.W}` } }] : [])]
const mk = () => { const sources = []
  const w = new World({ theory, space, events, readings: AS_WRITTEN, seed: 1, start: { lit: process.env.LIT ?? '.2' }, sources })
  const s = w.space
  if (joined) { const W = s.W, WAYS = s.WAYS
    for (const p0 of ball) { const p = s.index(s0.key(p0)), v = vertexAt.get(p0), ways = [...Array(W - WAYS).keys()].map(k => WAYS + k).filter(d => s.across[p * W + d] >= 0)
      const dir = d => { const q = Math.floor(s.across[p * W + d] / W), u = vertexOfKey.get(s.key(q)); return X4[u].map((c, i) => c - X4[v][i]) }, free = new Set(ways), pairs = []
      for (const a of ways) for (const b of ways) if (a < b) pairs.push([dir(a).reduce((x, c, i) => x + c * dir(b)[i], 0), a, b])
      pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[p * W + a] = p * W + b; s.opposite[p * W + b] = p * W + a; free.delete(a); free.delete(b) } }
    w.of.opposite.set(s.opposite) }
  return new Field(w, true) }
const F = mk(), O = mk(), sp = F.world.space, P = sp.P, W = sp.W, names = F.species.map(x => x.name)
const un = [...Array(W).keys()].map(d => { const o = [0, 1, 2].map(j => sp.offset[d * 3 + j]), l = Math.hypot(...o) || 1; return o.map(c => c / l) })
const WAYS = sp.WAYS ?? W, fwd = [...Array(WAYS).keys()].filter(d => un[d][0] > Math.cos(25 * Math.PI / 180))
const disc = [...Array(P).keys()].filter(n => Math.abs(sp.at[n * 3] - X0) < .01 && Math.hypot(sp.at[n * 3 + 1] + B, sp.at[n * 3 + 2]) < RD)
const lightOne = names.find((nm, i) => (F.species[i].kind.polarity ?? 0) > 0 && !(F.species[i].kind.charge)) ?? names[0]
console.error(`kind ${kind} L ${L} B ${B} disc ${disc.length} fwd ${fwd.length} W ${W} WAYS ${WAYS} species ${names.join(',')} beam species ${lightOne} edits ${edits.length}`)
F.run(SETTLE); O.run(SETTLE)
const H = () => { const o = [0, 0, 0]; for (let r = 0; r < P * W; r++) { const d = r % W; if (d >= WAYS) continue; let q = 0; for (const nm of names) q += F.of[nm][r] - O.of[nm][r]; if (q) for (let c = 0; c < 3; c++) o[c] += q * un[d][c] } return o }
const out = []
for (let t = 0; t <= T; t++) {
  if (t < K) for (const n of disc) for (const d of fwd) { const r = n * W + d; const tot = names.reduce((a, nm) => a + F.of[nm][r], 0); F.of[lightOne][r] += Math.max(0, 1 - tot) }
  if (t % READ === 0) { const h = H(); out.push({ t, H: h.map(v => +v.toExponential(4)), defl: +(h[1] / h[0]).toExponential(4) }); console.error(JSON.stringify(out.at(-1))) }
  F.run(1); O.run(1)
}
console.log(JSON.stringify({ kind, L, B, X0, RD, K, out }))
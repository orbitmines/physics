// B2(b)/(c), G only, on the field: a closed space (600-cell or 24-cell joined onto the points nearest (R,0,0), lit on its closed
// ways at tick 1) beside an ordinary held source A at the middle, or with no source (the twin). Reads, every WIN ticks, the
// closed space's heading along x (sum over its points' lit ways of share x unit_x; closed ways read by the lattice offset
// they join across), and its content on closed ways. args: graph(600|24) R srcBright(0 = none)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.APP
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(process.env.THEORY ?? join(here, 'physics/theories/G.ray'), 'utf8'))
const [gk, Rs, bs] = process.argv.slice(2), R = +Rs, L = +(process.env.L ?? 24)
const GG = JSON.parse(readFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/graphs2.json', 'utf8'))[gk === '24' ? 'S3_24' : 'S3_120'], X4 = GG.X, NV = X4.length
const space = { geometry: 'EVEN24', size: [L, L, L], ends: ['closed', 'closed', 'closed'] }
const probe = new World({ theory, space, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' }, sources: [] }), s0 = probe.space
const rad = n => Math.hypot(s0.at[n * 3] - R, s0.at[n * 3 + 1], s0.at[n * 3 + 2])
const order = [...Array(s0.P).keys()].sort((a, b) => rad(a) - rad(b) || a - b), ball = order.slice(0, NV), inBall = new Set(ball)
const vr = X4.map(v => Math.hypot(v[0], v[1], v[2])), vorder = [...X4.keys()].sort((a, b) => vr[a] - vr[b]), assign = new Array(NV), taken = new Set()
for (let i = 0; i < NV; ) { const shell = vorder.filter(v => Math.abs(vr[v] - vr[vorder[i]]) < 1e-6), pts = ball.slice(i, i + shell.length)
  for (const v of shell) { let best = -1, bd = -9; const u = X4[v].slice(0, 3).map(c => c / (vr[v] || 1)); for (const p of pts) if (!taken.has(p)) { const q = [s0.at[p * 3] - R, s0.at[p * 3 + 1], s0.at[p * 3 + 2]], rp = Math.hypot(...q) || 1, d = (q[0] * u[0] + q[1] * u[1] + q[2] * u[2]) / rp; if (d > bd) { bd = d; best = p } } assign[v] = best; taken.add(best) }
  i += shell.length }
const vertexOfKey = new Map(assign.map((p, v) => [s0.key(p), v]))
let sp = 0, sd = 1e9; for (let p = 0; p < s0.P; p++) { const d = Math.hypot(s0.at[p * 3], s0.at[p * 3 + 1], s0.at[p * 3 + 2]); if (d < sd) { sd = d; sp = p } }
if (inBall.has(sp)) throw new Error('the source sits in the closed space')
const edits = [], W0 = s0.W
for (const a of ball) for (let d = 0; d < W0; d++) { const o = s0.across[a * W0 + d]; if (o >= 0) { const b = Math.floor(o / W0); if (inBall.has(b) && a < b) edits.push({ do: 'part', from: s0.key(a), to: s0.key(b) }) } }
for (const [a, b] of GG.E) edits.push({ do: 'join', from: s0.key(assign[a]), to: s0.key(assign[b]) })
const ballKeys = ball.map(n => s0.key(n))
const events = [...edits.map(edit => ({ tick: 0, edit })), { tick: 1, edit: { do: 'light', points: { at: ballKeys }, polarity: 1, ways: `i >= ${W0}` } }]
const sources = +bs > 0 ? [{ name: 'A', points: { at: [s0.key(sp)] }, bright: bs }] : []
const w = new World({ theory, space, events, readings: AS_WRITTEN, seed: 1, start: { lit: process.env.LIT ?? '.197869' }, sources }), s = w.space, W = s.W, WAYS = s.WAYS
for (const p0 of ball) { const p = s.index(s0.key(p0)), v = vertexOfKey.get(s0.key(p0)), ways = [...Array(W - WAYS).keys()].map(k => WAYS + k).filter(d => s.across[p * W + d] >= 0)
  const dir = d => { const u = vertexOfKey.get(s.key(Math.floor(s.across[p * W + d] / W))); return X4[u].map((c, i) => c - X4[v][i]) }, free = new Set(ways), pairs = []
  for (const a of ways) for (const b of ways) if (a < b) pairs.push([dir(a).reduce((x, c, i) => x + c * dir(b)[i], 0), a, b])
  pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[p * W + a] = p * W + b; s.opposite[p * W + b] = p * W + a; free.delete(a); free.delete(b) } }
w.of.opposite.set(s.opposite)
const f = new Field(w, true), idx = ball.map(p0 => s.index(s0.key(p0)))
const ux = r => { const o = s.across[r]; if (o < 0) return 0; const a = Math.floor(r / W), b = Math.floor(o / W); let dx = s.at[b * 3] - s.at[a * 3], dy = s.at[b * 3 + 1] - s.at[a * 3 + 1], dz = s.at[b * 3 + 2] - s.at[a * 3 + 2]; const l = Math.hypot(dx, dy, dz) || 1; return dx / l }
const read1 = () => { let hx = 0, hl = 0, cl = 0, tot = 0; for (const p of idx) for (let d = 0; d < W; d++) { const r = p * W + d; let q = 0; for (const x of f.species) q += f.of[x.name][r]; tot += q; if (d >= WAYS) { cl += q; hx += q * ux(r) } else hl += q * ux(r) } return { hx, hl, cl, tot } }
console.error(`matched: ${gk}-cell ${ball.length} points centred ${R},0,0, ${edits.length} edits, source ${sources.length ? s0.key(sp) + ' b ' + bs : 'none'}, subcycles ${f.subs?.length ?? 0}, species ${f.species.length}`)
const T = +(process.env.T ?? 120), win = +(process.env.WIN ?? 10), out = [], t00 = Date.now()
for (let t = win; t <= T; t += win) { f.run(win); const x = read1(); out.push({ t, ...x }); console.error('t', t, 's', ((Date.now() - t00) / 1000).toFixed(0), JSON.stringify(x)) }
console.log(JSON.stringify({ gk, R, bs: +bs, L, rows: out }))

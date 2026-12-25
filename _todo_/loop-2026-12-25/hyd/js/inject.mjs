// Linear response to one tick's sending (sign s) on top of a steady nucleus (bright bg): B + eps*(C_s - O) at tick 41, minus B.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const here = '/tmp/claude-1000/s/682900924797/scratchpad/hyd-wt/physics.orbitmines.com/'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const [tag, N = '29', bg = '.25', sgn = '1', eps = '.2', until = '90'] = process.argv.slice(2)
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const make = (bright, polarity) => { const w = new World({ theory, space: { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [+N, +N, +N], ends: ['open', 'open', 'open'] }, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [{ name: 'nucleus', points: { where: 'r < .7' }, bright, polarity, charge: '1' }] }); return { w, f: new Field(w) } }
const O = make('0', '1'), C = make('t == 40 ? .5 : 0', sgn), B = make(bg, '1'), D = make(bg, '1')
const sp = B.w.space, P = sp.P, W = sp.W, NB = 80
let cx = 0, cy = 0, cz = 0, k = 0; for (let q = 0; q < P; q++) if (B.w.of.source[q] >= 0) { cx += sp.at[q * 3]; cy += sp.at[q * 3 + 1]; cz += sp.at[q * 3 + 2]; k++ } cx /= k; cy /= k; cz /= k
let RM = 0; for (let q = 0; q < P; q++) RM = Math.max(RM, Math.abs(sp.at[q * 3] - cx))
const b = new Int32Array(P), cnt = new Float64Array(NB); for (let q = 0; q < P; q++) { const r = Math.hypot(sp.at[q * 3] - cx, sp.at[q * 3 + 1] - cy, sp.at[q * 3 + 2] - cz); b[q] = r < RM ? Math.floor(r / RM * NB) : -1; if (b[q] >= 0) cnt[b[q]]++ }
const names = B.f.species.map(s => s.name), pol = B.f.species.map(s => s.kind.polarity ?? 0)
const read1 = (f) => { const plus = new Float64Array(NB), minus = new Float64Array(NB); for (let q = 0; q < P; q++) { if (b[q] < 0) continue; for (let e = 0; e < W; e++) { const r = q * W + e; for (let i = 0; i < names.length; i++) { const v = f.of[names[i]][r]; if (pol[i] > 0) plus[b[q]] += v / W; else if (pol[i] < 0) minus[b[q]] += v / W } } } return [Array.from(plus, (v, i) => cnt[i] ? v / cnt[i] : 0), Array.from(minus, (v, i) => cnt[i] ? v / cnt[i] : 0)] }
const t0 = performance.now()
for (let t = 1; t <= 41; t++) { O.f.run(1); C.f.run(1); B.f.run(1); D.f.run(1) }
const e = +eps; for (let i = 0; i < D.f.reals.length; i++) D.f.reals[i] += e * (C.f.reals[i] - O.f.reals[i])
const free = []; const resp = {}, back = {}
for (let t = 42; t <= +until; t++) { B.f.run(1); D.f.run(1); C.f.run(1); O.f.run(1)
  const [bp, bm] = read1(B.f), [dp, dm] = read1(D.f), [cp, cm] = read1(C.f), [op, om] = read1(O.f)
  resp[t] = { dplus: dp.map((v, i) => (v - bp[i]) / e), dminus: dm.map((v, i) => (v - bm[i]) / e), fplus: cp.map((v, i) => v - op[i]), fminus: cm.map((v, i) => v - om[i]) }; back[t] = { bp, bm, op, om }
  if (t % 10 === 0) console.error(tag, t, ((performance.now() - t0) / 1000).toFixed(0) + 's') }
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/inj_${tag}.json`, JSON.stringify({ bin: { NB, RM }, resp, back }))
console.error(tag, 'done')

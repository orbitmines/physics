// A nucleus whose dipole turns about z once every P ticks: what the strobed field's m=1 part does with radius.
import { writeFileSync } from 'node:fs'
import { make } from './common.mjs'
const [tag, N = '21', P = '20', until = '80'] = process.argv.slice(2), w = (2 * Math.PI / +P).toFixed(6)
const pat = `(x * cos(${w} * t) + y * sin(${w} * t))`
const B = make(+N, `.5 * abs(${pat})`, `${pat} >= 0 ? 1 : -1`), O = make(+N, '0', '1')
const sp = B.w.space, Pp = sp.P, W = sp.W, NB = 40, names = B.f.species.map(s => s.name), pol = B.f.species.map(s => s.kind.polarity ?? 0)
let RM = 0; const c = [0, 0, 0]; let k = 0; for (let q = 0; q < Pp; q++) if (B.w.of.source[q] >= 0) { for (let i = 0; i < 3; i++) c[i] += sp.at[q * 3 + i]; k++ } c.forEach((v, i) => c[i] = v / k)
for (let q = 0; q < Pp; q++) RM = Math.max(RM, Math.abs(sp.at[q * 3] - c[0]))
const read = (f, g) => { const cx = new Float64Array(NB), cy = new Float64Array(NB), nn = new Float64Array(NB); for (let q = 0; q < Pp; q++) { const X = sp.at[q * 3] - c[0], Y = sp.at[q * 3 + 1] - c[1], Z = sp.at[q * 3 + 2] - c[2], r = Math.hypot(X, Y, Z); if (!r || r >= RM) continue; const b = Math.floor(r / RM * NB); let s = 0; for (let e = 0; e < W; e++) for (let i = 0; i < names.length; i++) if (pol[i]) s += (f.of[names[i]][q * W + e] - g.of[names[i]][q * W + e]) * pol[i]; s /= W; cx[b] += s * X / r; cy[b] += s * Y / r; nn[b] += (X * X + Y * Y) / (r * r) } return { x: Array.from(cx, (v, i) => nn[i] ? v / nn[i] : 0), y: Array.from(cy, (v, i) => nn[i] ? v / nn[i] : 0) } }
const out = { RM, NB, P: +P, rows: {} }
for (let t = 1; t <= +until; t++) { B.f.run(1); O.f.run(1); if (t > 40) out.rows[t] = read(B.f, O.f) }
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/rot_${tag}.json`, JSON.stringify(out)); console.error(tag, 'done')

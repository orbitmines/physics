// Response to a pulse with and without a steady nucleus underneath. args: tag N bg pulse pol until
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const here = '/tmp/claude-1000/s/682900924797/scratchpad/hyd-wt/physics.orbitmines.com/'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const [tag, N = '33', bright = '0', polar = '1', until = '100', Yp = '1'] = process.argv.slice(2)
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const w = new World({ theory, space: { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [+N, +N, +N], ends: ['open', 'open', 'open'] }, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [{ name: 'nucleus', points: { where: 'r < .7' }, bright, polarity: polar, charge: '1' }] })
const f = new Field(w), sp = w.space, P = sp.P, W = sp.W, NB = 80, proj = new Function('x', 'y', 'z', `return ${Yp}`)
let cx = 0, cy = 0, cz = 0, k = 0; for (let q = 0; q < P; q++) if (w.of.source[q] >= 0) { cx += sp.at[q * 3]; cy += sp.at[q * 3 + 1]; cz += sp.at[q * 3 + 2]; k++ } cx /= k; cy /= k; cz /= k
let RM = 0; for (let q = 0; q < P; q++) RM = Math.max(RM, Math.abs(sp.at[q * 3] - cx))
const b = new Int32Array(P), cc = new Float64Array(NB), wt = new Float64Array(P)
for (let q = 0; q < P; q++) { const X = sp.at[q * 3] - cx, Yv = sp.at[q * 3 + 1] - cy, Z = sp.at[q * 3 + 2] - cz, r = Math.hypot(X, Yv, Z); b[q] = r < RM ? Math.floor(r / RM * NB) : -1; wt[q] = r ? proj(X / r, Yv / r, Z / r) : 1; if (b[q] >= 0) cc[b[q]] += wt[q] * wt[q] }
const names = f.species.map(s => s.name), pol = f.species.map(s => s.kind.polarity ?? 0)
const rows = {}, per = {}, t0 = performance.now()
for (let t = 1; t <= +until; t++) { f.run(1); const row = new Float64Array(NB), sp2 = names.map(() => new Float64Array(NB))
  for (let q = 0; q < P; q++) { if (b[q] < 0) continue; let s = 0; for (let e = 0; e < W; e++) { const r = q * W + e; for (let i = 0; i < names.length; i++) { const v = f.of[names[i]][r]; sp2[i][b[q]] += v / W * wt[q]; if (pol[i]) s += v * pol[i] } } row[b[q]] += s / W * wt[q] }
  rows[t] = Array.from(row, (v, i) => cc[i] ? v / cc[i] : 0); per[t] = Object.fromEntries(names.map((n, i) => [n, Array.from(sp2[i], (v, j) => cc[j] ? v / cc[j] : 0)])) }
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/bg_${tag}.json`, JSON.stringify({ bin: { NB, RM }, rows, per, names, pol, ms: performance.now() - t0 }))
console.error(tag, 'done', ((performance.now() - t0) / 1000).toFixed(0) + 's', 'species', names.join(','), 'pol', pol.join(','))

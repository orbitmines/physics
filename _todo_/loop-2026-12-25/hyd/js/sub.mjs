// A nucleus of two halves, + above and - below (or + - + in z for a quadrupole), each sending alike every way, steadily.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const [tag, N = '21', kind = 'dip', ticks = '60', R0 = '.7'] = process.argv.slice(2)
const parts = kind === 'dip' ? [[`r < ${R0} & z > 0`, '1'], [`r < ${R0} & z < 0`, '-1']] : kind === 'iso' ? [[`r < ${R0}`, '1']] : [[`r < ${R0} & z > .3`, '1'], [`r < ${R0} & z < -.3`, '1'], [`r < ${R0} & z <= .3 & z >= -.3`, '-1']]
const w = new World({ theory, space: { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [+N, +N, +N], ends: ['open', 'open', 'open'] }, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: parts.map(([where, polarity], i) => ({ name: 'n' + i, points: { where }, bright: '.5', polarity, charge: '1' })) })
const f = new Field(w), sp = w.space, P = sp.P, W = sp.W, NB = 40, names = f.species.map(s => s.name), pol = f.species.map(s => s.kind.polarity ?? 0)
const npts = parts.map((_, k) => { let c = 0; for (let q = 0; q < P; q++) if (w.of.source[q] === k) c++; return c })
let RM = 0; for (let q = 0; q < P; q++) RM = Math.max(RM, Math.abs(sp.at[q * 3]))
f.run(+ticks)
const Ys = { 0: (x, y, z) => 1, 1: (x, y, z) => z, 2: (x, y, z) => (3 * z * z - 1) / 2, 3: (x, y, z) => (5 * z * z * z - 3 * z) / 2 }
const out = { RM, NB, npts, proj: {} }
for (const [l, Y] of Object.entries(Ys)) { const a = new Float64Array(NB), nn = new Float64Array(NB)
  for (let q = 0; q < P; q++) { const X = sp.at[q * 3], Yv = sp.at[q * 3 + 1], Z = sp.at[q * 3 + 2], r = Math.hypot(X, Yv, Z); if (r >= RM) continue; const b = Math.floor(r / RM * NB), yv = r ? Y(X / r, Yv / r, Z / r) : 1; let s = 0; for (let e = 0; e < W; e++) for (let i = 0; i < names.length; i++) if (pol[i]) s += f.of[names[i]][q * W + e] * pol[i]; a[b] += s / W * yv; nn[b] += yv * yv }
  out.proj[l] = Array.from(a, (v, i) => nn[i] ? v / nn[i] : 0) }
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/sub_${tag}.json`, JSON.stringify(out)); console.error(tag, 'done', npts)

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
export const here = process.env.APP ?? '/tmp/claude-1000/s/682900924797/scratchpad/hyd-wt/physics.orbitmines.com/'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
export const make = (N, bright, polarity) => { const w = new World({ theory, space: { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [N, N, N], ends: ['open', 'open', 'open'] }, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [{ name: 'nucleus', points: { where: 'r < .7' }, bright, polarity, charge: '1' }] }); return { w, f: new Field(w) } }
export function reader(B, NB = 80) {
  const sp = B.w.space, P = sp.P, W = sp.W
  let cx = 0, cy = 0, cz = 0, k = 0; for (let q = 0; q < P; q++) if (B.w.of.source[q] >= 0) { cx += sp.at[q * 3]; cy += sp.at[q * 3 + 1]; cz += sp.at[q * 3 + 2]; k++ } cx /= k; cy /= k; cz /= k
  let RM = 0; for (let q = 0; q < P; q++) RM = Math.max(RM, Math.abs(sp.at[q * 3] - cx))
  const b = new Int32Array(P), cnt = new Float64Array(NB); for (let q = 0; q < P; q++) { const r = Math.hypot(sp.at[q * 3] - cx, sp.at[q * 3 + 1] - cy, sp.at[q * 3 + 2] - cz); b[q] = r < RM ? Math.floor(r / RM * NB) : -1; if (b[q] >= 0) cnt[b[q]]++ }
  const names = B.f.species.map(s => s.name), pol = B.f.species.map(s => s.kind.polarity ?? 0)
  const read1 = (f) => { const plus = new Float64Array(NB), minus = new Float64Array(NB); const arrs = names.map(n => f.of[n]); for (let q = 0; q < P; q++) { const bq = b[q]; if (bq < 0) continue; for (let e = 0; e < W; e++) { const r = q * W + e; for (let i = 0; i < arrs.length; i++) { const v = arrs[i][r]; if (pol[i] > 0) plus[bq] += v / W; else if (pol[i] < 0) minus[bq] += v / W } } } return [Array.from(plus, (v, i) => cnt[i] ? v / cnt[i] : 0), Array.from(minus, (v, i) => cnt[i] ? v / cnt[i] : 0)] }
  return { read1, NB, RM, cnt: Array.from(cnt) }
}

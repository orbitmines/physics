// `node gen/orbitals/measure.mjs <lm> [N] [until] [bins]`: the rules' response to one tick's sending, G(r, τ), for gen/orbitals.ts.
//
// The nucleus (r < .7) of G^XOR+XOR sends once, at tick 40, |Y_lm| by direction with the sign of Y_lm; the field's polarity is read
// every tick after, projected on Y_lm, shell by shell, out to the box's half-width (RM): rows[t][bin]. 48 ways, fine 2, open ends,
// start lit .2, carried 'goes along' - as the R_*.json in this folder were made (on the card, scratchpad hy/measure48.sh through
// the editor's Device; the same kernels run here on the CPU, so this is also the CPU check of those files). Writes R_<lm>.json.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const here = new URL('../..', import.meta.url).pathname
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
/** The six patterns, as the files were made: what the nucleus sends by direction (the editor's formula) and the same as a projection. */
export const Y = {
  '00': ['1', '1'], '10': ['z', 'z'], '11': ['x', 'x'], '20': ['(3 * z^2 - 1) / 2', '(3*z*z-1)/2'], '21': ['2 * z * x', '2*z*x'],
  '32': ['2.598 * z * (x^2 - y^2)', '2.598*z*(x*x-y*y)'],
}
export function measure(c) {
  const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
  const w = new World({ theory, space: { geometry: 'ways', ways: c.ways, fine: c.fine, dimension: 3, size: [c.N, c.N, c.N], ends: ['open', 'open', 'open'] }, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [{ name: 'nucleus', points: { where: 'r < .7' }, bright: `t == 40 ? .5 * abs(${c.Y}) : 0`, polarity: `${c.Y} >= 0 ? 1 : -1`, charge: '1' }] })
  const f = new Field(w), sp = w.space, P = sp.P, W = sp.W, NB = c.bins ?? 100, proj = new Function('x', 'y', 'z', `return ${c.proj}`)
  let cx = 0, cy = 0, cz = 0, k = 0; for (let q = 0; q < P; q++) if (w.of.source[q] >= 0) { cx += sp.at[q * 3]; cy += sp.at[q * 3 + 1]; cz += sp.at[q * 3 + 2]; k++ } cx /= k; cy /= k; cz /= k
  let RM = 0; for (let q = 0; q < P; q++) RM = Math.max(RM, Math.abs(sp.at[q * 3] - cx))
  const b = new Int32Array(P), cc = new Float64Array(NB), wt = new Float64Array(P)
  for (let q = 0; q < P; q++) { const X = sp.at[q * 3] - cx, Yv = sp.at[q * 3 + 1] - cy, Z = sp.at[q * 3 + 2] - cz, r = Math.hypot(X, Yv, Z); b[q] = r < RM ? Math.floor(r / RM * NB) : -1; wt[q] = r ? proj(X / r, Yv / r, Z / r) : 0; if (b[q] >= 0) cc[b[q]] += wt[q] * wt[q] }
  const rows = {}, t0 = performance.now(), names = f.species.map(s => s.name), pol = f.species.map(s => s.kind.polarity ?? 0)
  f.run(40)
  for (let t = 41; t <= c.until; t++) { f.run(1); const row = new Float64Array(NB)
    for (let q = 0; q < P; q++) { if (b[q] < 0) continue; let s = 0; for (let e = 0; e < W; e++) { const r = q * W + e; for (let i = 0; i < names.length; i++) if (pol[i]) s += f.of[names[i]][r] * pol[i] } row[b[q]] += s / W * wt[q] }
    rows[t] = Array.from(row, (v, i) => cc[i] ? v / cc[i] : 0); if (c.log) console.error('tick', t, ((performance.now() - t0) / 1000).toFixed(0) + 's') }
  return { bin: { NB, RM, step: sp.step }, rows, ms: performance.now() - t0, space: { ways: c.ways, fine: c.fine, N: c.N } }
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const [lm = '00', N = '41', until = '100', bins = '100'] = process.argv.slice(2), big = lm.endsWith('big'), [Ys, proj] = Y[lm.replace('big', '')]
  const out = measure({ ways: 48, fine: 2, N: +N, until: +until, bins: +bins, Y: Ys, proj, log: true })
  const to = process.env.OUT ?? join(here, 'gen/orbitals', `R_${lm}.json`); writeFileSync(to, JSON.stringify(out)); console.error('wrote', to)
}

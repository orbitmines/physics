// node aniso.ts N b "x,y,z" ...: field level; the mixed pull (both send, less each alone, plus neither) on B toward A along the separation, Ewald-corrected
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/critic-wt/physics.orbitmines.com'
const { read } = await import(E + '/ray/Program.ts'); const { AS_WRITTEN, World } = await import(E + '/physics/World.ts'); const { Field } = await import(E + '/physics/Field.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/${process.env.TH ?? 'G'}.ray`, 'utf8'))
const N = +process.argv[2], b = process.argv[3], pa = process.argv[4], pb = process.argv[5], vecs = process.argv.slice(6).map(s => s.split(",").map(Number))
function erfc(x: number) { const t = 1 / (1 + .5 * Math.abs(x)), y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (.37409196 + t * (.09678418 + t * (-.18628806 + t * (.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-.82215223 + t * .17087277))))))))); return x >= 0 ? y : 2 - y }
function images(r: number[], L: number) { // Ewald force of a 1/r^2 source with neutral background, along r, times R^2
  const a = 5.6 / L, F = [0, 0, 0], n = [-3, -2, -1, 0, 1, 2, 3], R = Math.hypot(...r)
  for (const i of n) for (const j of n) for (const k of n) { const v = [r[0] - L * i, r[1] - L * j, r[2] - L * k], d = Math.hypot(...v); if (d < 1e-9) continue; const g = erfc(a * d) + 2 * a * d / Math.sqrt(Math.PI) * Math.exp(-a * a * d * d); for (let m = 0; m < 3; m++) F[m] += v[m] / d ** 3 * g }
  for (const i of n) for (const j of n) for (const k of n) { if (!i && !j && !k) continue; const kv = [i, j, k].map(c => 2 * Math.PI * c / L), k2 = kv[0] ** 2 + kv[1] ** 2 + kv[2] ** 2; const g = 4 * Math.PI / L ** 3 / k2 * Math.exp(-k2 / (4 * a * a)) * Math.sin(kv[0] * r[0] + kv[1] * r[1] + kv[2] * r[2]); for (let m = 0; m < 3; m++) F[m] += kv[m] * g }
  return (F[0] * r[0] + F[1] * r[1] + F[2] * r[2]) / R * R * R }
for (const v of vecs) {
  const a = v.map(c => -Math.floor(c / 2)), bb = a.map((c, i) => c + v[i]), R = Math.hypot(...v), u = v.map(c => c / R)
  const go = (A: string, B: string) => { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, sources: [{ name: 'A', points: { at: [a.join(',')] }, bright: A, polarity: pa, charge: process.env.QA ?? "0" }, { name: 'B', points: { at: [bb.join(',')] }, bright: B, polarity: pb, charge: process.env.QB ?? "0" }], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } })
    const f: any = new Field(w, true), p = () => [0, 1, 2].map(i => w.of.momentum[3 + i] + f.of.push[3 + i]); f.run(30); const x = p(); f.run(60); const y = p(); return -[0, 1, 2].reduce((s, i) => s + (y[i] - x[i]) * u[i], 0) / 60 }
  const both = go(b, b), oa = go('0', b), ob = go(b, '0'), none = go('0', '0'), mix = (both - oa - ob + none) / (+b * +b), e = images(v, N)
  console.log(JSON.stringify({ v, R: +R.toFixed(3), total: both - none, mix, images: +e.toFixed(4), K: mix * R * R / e }))
}

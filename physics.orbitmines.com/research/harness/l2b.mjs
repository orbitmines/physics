// L2 audit (scratch): Shapiro timing on G's field with the source held SETTLE (>= 250) ticks first, central in an open box SX x SY x SZ,
// and the pulse moved instead: a 9-point disc at (X0, -B, 0), its forward ways lit to 1 for K ticks. Four worlds, all seed 1:
// A source + pulse, Bw source only, C pulse only, D nothing. The pulse's excess with the source is A - Bw; without it, C - D.
// Read per tick, at the planes x = XP (list): the excess heading flux on ways with u_x > 0, and its y and z centroids;
// at the slab x = 0: the excess x-heading's y mean and y rms (the pulse's width where it passes the source).
// During settling: the source's outward heading flux on the shell |r - B| < .5 round it, Bw - D, every 25 ticks.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here, DATA, READ } from './engine.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/G.ray'), 'utf8'))
const SX = +(process.env.SX ?? 52), SY = +(process.env.SY ?? 48), SZ = +(process.env.SZ ?? 32), B = +(process.env.B ?? 8), X0 = +(process.env.X0 ?? -20), RD = 1.5, K = +(process.env.K ?? 1)
const XPS = (process.env.XP ?? '8,14,20').split(',').map(Number), SETTLE = +(process.env.SETTLE ?? 250), T = +(process.env.T ?? 320)
const mk = src => new Field(new World({ theory, space: { geometry: 'EVEN24', size: [SX, SY, SZ], ends: ['open', 'open', 'open'] }, events: [], readings: READ, seed: 1, start: { lit: '.197869' },
  sources: src ? [{ name: 'S', points: { at: ['0,0,0'] }, bright: process.env.SB ?? '.05' }] : [] }), true)
const A = mk(true), Bw = mk(true), C = mk(false), D = mk(false), sp = A.world.space, P = sp.P, W = sp.W, nm = A.species.map(x => x.name)[0]
const at = n => [sp.at[n * 3], sp.at[n * 3 + 1], sp.at[n * 3 + 2]]
const si = sp.index('0,0,0'); console.error('source at', at(si), 'points', P, 'box', SX, SY, SZ, 'extent', [0, 1, 2].map(c => { let lo = 1e9, hi = -1e9; for (let n = 0; n < P; n++) { lo = Math.min(lo, sp.at[n * 3 + c]); hi = Math.max(hi, sp.at[n * 3 + c]) } return [lo, hi] }))
const un = [...Array(W).keys()].map(d => { const o = [0, 1, 2].map(j => sp.offset[d * 3 + j]), l = Math.hypot(...o) || 1; return o.map(c => c / l) })
const fwd = [...Array(W).keys()].filter(d => un[d][0] > Math.cos(25 * Math.PI / 180))
const disc = [...Array(P).keys()].filter(n => Math.abs(sp.at[n * 3] - X0) < .01 && Math.hypot(sp.at[n * 3 + 1] + B, sp.at[n * 3 + 2]) < RD)
console.error(`B ${B} disc ${disc.length} points at x ${X0} y ${-B}, forward ways ${fwd.length}`)
const shell = [...Array(P).keys()].filter(n => Math.abs(Math.hypot(...at(n)) - B) < .5)
const shellFlux = () => { let s = 0; for (const n of shell) { const p = at(n), r = Math.hypot(...p); for (let d = 0; d < W; d++) { const q = Bw.of[nm][n * W + d] - D.of[nm][n * W + d]; s += q * (un[d][0] * p[0] + un[d][1] * p[1] + un[d][2] * p[2]) / r } } return s }
const settle = []
for (let t = 0; t < SETTLE; t += 25) { for (const f of [A, Bw, C, D]) f.run(Math.min(25, SETTLE - t)); settle.push([t + 25, +shellFlux().toExponential(5)]); console.error('settle', JSON.stringify(settle.at(-1))) }
const planes = XPS.map(x => [...Array(P).keys()].filter(n => Math.abs(sp.at[n * 3] - x) < .01)), slab = [...Array(P).keys()].filter(n => Math.abs(sp.at[n * 3]) < .01)
const rd = (F, O, ns) => { let fx = 0, m = 0, my = 0, mz = 0; for (const n of ns) { const y = sp.at[n * 3 + 1], z = sp.at[n * 3 + 2]; for (let d = 0; d < W; d++) { if (un[d][0] <= 1e-9) continue; const q = F.of[nm][n * W + d] - O.of[nm][n * W + d]; fx += q * un[d][0]; m += q; my += q * y; mz += q * z } } return [fx, m, my, mz] }
const wid = (F, O) => { let m = 0, my = 0, myy = 0; for (const n of slab) { const y = sp.at[n * 3 + 1]; for (let d = 0; d < W; d++) { const q = (F.of[nm][n * W + d] - O.of[nm][n * W + d]) * un[d][0]; m += q; my += q * y; myy += q * y * y } } return [m, my, myy] }
const rows = { src: [], none: [] }, wsum = { src: [0, 0, 0], none: [0, 0, 0] }
for (let t = 0; t <= T; t++) {
  if (t < K) for (const F of [A, C]) for (const n of disc) for (const d of fwd) { const r = n * W + d; F.of[nm][r] = 1 }
  rows.src.push(planes.map(ns => rd(A, Bw, ns).map(v => +v.toExponential(6)))); rows.none.push(planes.map(ns => rd(C, D, ns).map(v => +v.toExponential(6))))
  const a = wid(A, Bw), c = wid(C, D); for (let i = 0; i < 3; i++) { wsum.src[i] += a[i]; wsum.none[i] += c[i] }
  if (t % 20 === 0) console.error('t', t, JSON.stringify(rows.src.at(-1).map(r => r[0].toExponential(3))), 'width', (Math.sqrt(wsum.none[2] / wsum.none[0] - (wsum.none[1] / wsum.none[0]) ** 2)).toFixed(3))
  for (const f of [A, Bw, C, D]) f.run(1)
}
console.log(JSON.stringify({ B, X0, XPS, SX, SY, SZ, SETTLE, K, settle, wsum, rows }))

// V2 (scratch): light deflection by heading. G on the field (F64), EVEN24 closed box L. A held dim source at (0, B, 0) (or none); a packet:
// on the disc x = X0, y² + z² < RD², the ways within 25° of +x are lit to 1 for K ticks from SETTLE on. Twin: the same box with no packet.
// V2o: open box; read per tick the excess heading flux through the plane x = XP (points on it, lattice ways with u_x > 0), its y centroid,
// and the box sum as before. Read every READ ticks: the packet's excess heading H = Σ_box (beam − twin) Σ_d share u_d; the deflection is H_y / H_x (+ = toward +y).
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.APP
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(process.env.THFILE ?? join(here, 'physics/theories/G.ray'), 'utf8'))
const L = +(process.env.L ?? 52), B = process.env.B !== undefined ? +process.env.B : null, X0 = +(process.env.X0 ?? -16), RD = +(process.env.RD ?? 1.5), K = +(process.env.K ?? 6)
const XP = +(process.env.XP ?? 15), SETTLE = +(process.env.SETTLE ?? 60), T = +(process.env.T ?? 160), READ = +(process.env.READ ?? 4)
const mk = () => { const w = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['open', 'open', 'open'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' },
  sources: B !== null ? [{ name: 'S', points: { at: [`0,${B},0`] }, bright: process.env.SB ?? '.05' }] : [] }); return new Field(w, true) }
const F = mk(), O = mk(), sp = F.world.space, P = sp.P, W = sp.W, names = F.species.map(x => x.name)
if (B !== null) { const n = sp.index(`0,${B},0`); console.error('source at', [0, 1, 2].map(i => sp.at[n * 3 + i])) }
const un = [...Array(W).keys()].map(d => { const o = [0, 1, 2].map(j => sp.offset[d * 3 + j]), l = Math.hypot(...o) || 1; return o.map(c => c / l) })
const fwd = [...Array(W).keys()].filter(d => un[d][0] > Math.cos(25 * Math.PI / 180))
const disc = [...Array(P).keys()].filter(n => Math.abs(sp.at[n * 3] - X0) < .01 && Math.hypot(sp.at[n * 3 + 1], sp.at[n * 3 + 2]) < RD)
console.error(`L ${L} B ${B} disc ${disc.length} points, forward ways ${fwd.length} (${fwd.map(d => un[d].map(c => c.toFixed(2)).join(',')).join(' ')})`)
F.run(SETTLE); O.run(SETTLE)
const H = () => { const o = [0, 0, 0]; for (let r = 0; r < P * W; r++) { let q = 0; for (const nm of names) q += F.of[nm][r] - O.of[nm][r]; if (q) { const d = r % W; for (let c = 0; c < 3; c++) o[c] += q * un[d][c] } } return o }
const plane = [...Array(P).keys()].filter(n => Math.abs(sp.at[n * 3] - XP) < .01)
console.error(`plane x=${XP}: ${plane.length} points`)
const flux = () => { let fx = 0, fy = 0, fz = 0, m = 0, my = 0, mz = 0; for (const n of plane) { const y = sp.at[n * 3 + 1], z = sp.at[n * 3 + 2]; for (let d = 0; d < W; d++) { if (un[d][0] <= 1e-9) continue; const r = n * W + d; let q = 0; for (const nm of names) q += F.of[nm][r] - O.of[nm][r]; fx += q * un[d][0]; fy += q * un[d][1]; fz += q * un[d][2]; m += q; my += q * y; mz += q * z } } return [fx, fy, fz, m, my, mz] }
const acc = [0, 0, 0, 0, 0, 0], rows = []
const out = []
for (let t = 0; t <= T; t++) {
  if (t < K) for (const n of disc) for (const d of fwd) { const r = n * W + d; const tot = names.reduce((a, nm) => a + F.of[nm][r], 0), add = 1 - tot; F.of[names[0]][r] += add }
  if (t % READ === 0) { const h = H(); out.push({ t, H: h.map(v => +v.toExponential(4)), defl: +(h[1] / h[0]).toExponential(4) }); console.error(JSON.stringify(out.at(-1))) }
  const fl = flux(); for (let i = 0; i < 6; i++) acc[i] += fl[i]; rows.push(fl.map(v => +v.toExponential(4)))
  if (t % READ === 0) console.error('flux', t, JSON.stringify(fl.map(v => +v.toExponential(3))), 'acc defl', (acc[1] / acc[0]).toExponential(3), 'ycent', (acc[4] / acc[3]).toExponential(3), 'zcent', (acc[5] / acc[3]).toExponential(3))
  F.run(1); O.run(1)
}
console.log(JSON.stringify({ L, B, X0, XP, RD, K, out, rows, acc }))

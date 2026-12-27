// V1 (scratch): a vortex ring of excess heading in G's vacuum, on the field (F64), against an unraised twin. Also the shear-wave decay
// that gives the vacuum's ν. MODE=ring: at points within a of the ring circle (radius R0, axis x, centre 0), each way's share is raised by
// s g(ρ) (u_d · e), e the poloidal unit round the core, g = 1 - (ρ/a)^2; Σ_d u_d·e = 0, so no point's lit count changes. MODE=shear:
// every way raised by s sin(2π m x / L) (u_d · ŷ). Seeded after SETTLE ticks; then read every READ ticks.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here, DATA, READ as READS } from './engine.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(process.env.THFILE ?? join(here, 'physics/theories/G.ray'), 'utf8'))
const L = +(process.env.L ?? 48), MODE = process.env.MODE ?? 'ring', R0 = +(process.env.R0 ?? 6), A = +(process.env.CORE ?? 1.5), S = +(process.env.S ?? .05), M = +(process.env.M ?? 1)
const SETTLE = +(process.env.SETTLE ?? 40), T = +(process.env.T ?? 120), READ = +(process.env.READ ?? 4), SRC = process.env.SRC ? +process.env.SRC : null
const mk = () => { const w = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['closed', 'closed', 'closed'] }, events: [], readings: READS, seed: 1, start: { lit: '.197869' },
  sources: SRC !== null ? [{ name: 'S', points: { at: [`${SRC},0,0`] }, bright: process.env.SRCB ?? '.05' }] : [] }); return new Field(w, true) }
const F = mk(), O = mk(), sp = F.world.space, P = sp.P, W = sp.W
const un = [...Array(W).keys()].map(d => { const o = [0, 1, 2].map(j => sp.offset[d * 3 + j]), l = Math.hypot(...o) || 1; return o.map(c => c / l) })
const names = F.species.map(x => x.name)
F.run(SETTLE); O.run(SETTLE)
const xyz = n => [sp.at[n * 3], sp.at[n * 3 + 1], sp.at[n * 3 + 2]]
let raised = 0, clipped = 0
for (let n = 0; n < P; n++) { const [x, y, z] = xyz(n); let g = 0, e = null
  if (MODE === 'ring') { const rr = Math.hypot(y, z); if (rr < 1e-9) continue; const ex = [0, y / rr, z / rr], dr = rr - R0, rho = Math.hypot(x, dr); if (rho >= A || rho < 1e-9) continue; g = 1 - (rho / A) ** 2
    // poloidal unit round the core: in the (x, radial) plane, perpendicular to (x, dr): (−dr, x) → e = −dr x̂ + x r̂
    const ux = -dr / rho, ur = x / rho; e = [ux, ur * ex[1], ur * ex[2]] }
  else { g = Math.sin(2 * Math.PI * M * x / L); e = [0, 1, 0] }
  for (let d = 0; d < W; d++) { const r = n * W + d, dot = un[d][0] * e[0] + un[d][1] * e[1] + un[d][2] * e[2], add = S * g * dot
    for (const nm of names) { const v = F.of[nm][r] + add / names.length, c = Math.min(1, Math.max(0, v)); if (c !== v) clipped++; F.of[nm][r] = c } raised++ } }
console.error(`mode ${MODE} L ${L} R0 ${R0} core ${A} s ${S} m ${M} src ${SRC}: raised ${raised} ways, clipped ${clipped}, species ${names.length}`)
const h = n => { const o = [0, 0, 0]; for (let d = 0; d < W; d++) { const r = n * W + d; let q = 0; for (const nm of names) q += F.of[nm][r] - O.of[nm][r]; for (let c = 0; c < 3; c++) o[c] += q * un[d][c] } return o }
const out = []
for (let t = 0; t <= T; t += READ) {
  if (t) { F.run(READ); O.run(READ) }
  let H = [0, 0, 0], E = 0, Ex = 0, circ = 0, amp = 0, dn = 0
  for (let n = 0; n < P; n++) { const v = h(n), [x, y, z] = xyz(n); for (let c = 0; c < 3; c++) H[c] += v[c]; const e2 = v[0] ** 2 + v[1] ** 2 + v[2] ** 2; E += e2; Ex += e2 * x
    if (MODE === 'ring') { const rr = Math.hypot(y, z); if (rr > 1e-9) circ += (z * v[1] - y * v[2]) * 0 + (v[0] * (R0 - rr) + (v[1] * y + v[2] * z) / rr * x) * 0 }
    else amp += v[1] * Math.sin(2 * Math.PI * M * x / L)
    let q = 0; for (let d = 0; d < W; d++) for (const nm of names) q += F.of[nm][n * W + d] - O.of[nm][n * W + d]; dn += q }
  // the circulation: the poloidal heading's line sum round the core, read in the plane z = 0 at y > 0, about the energy centroid
  const xc = Ex / (E || 1)
  if (MODE === 'ring') { for (let n = 0; n < P; n++) { const [x, y, z] = xyz(n); if (Math.abs(z) > .01 || y <= 0) continue; const dr = y - R0, dx = x - xc, rho = Math.hypot(dx, dr); if (rho < .5 || rho > A + 1) continue; const v = h(n); circ += (v[0] * (-dr) + v[1] * dx) / rho } }
  out.push({ t, H: H.map(v => +v.toExponential(3)), E: +E.toExponential(4), xc: +xc.toFixed(4), circ: +circ.toExponential(4), amp: +amp.toExponential(4), dn: +dn.toExponential(3) })
  console.error(JSON.stringify(out.at(-1)))
}
console.log(JSON.stringify({ MODE, L, R0, A, S, M, SRC, out }))

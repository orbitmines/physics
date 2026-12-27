// Calibration of the flux kit's shells (Measure.ts `around`, whole shells at round(R / step)): a field with exactly 1/R² radial
// flux at every point (the known answer: the same flux through every shell) summed over the same shells, on the same lattice and
// box as gravity.inverse-square (cube 24 open) or gravity.gauss (cube 20 open). What it gives per shell, against its mean, is the
// part of a shell-to-shell difference the kit itself makes.   L=24 nice -n 19 node --import ./server/ray.ts research/audit/shells.ts
import { read, write } from '../../ray/Program.ts'
import THEORIES from '../../session/theories.ts'
import { World, AS_WRITTEN } from '../../physics/World.ts'
const L = +(process.env.L ?? 24)
const w = new World({ theory: read.theory(write.theory(read.theory(THEORIES.G))), space: { geometry: 'EVEN24', size: [L, L, L], ends: ['open', 'open', 'open'] } as any, sources: [], events: [], start: {}, seed: 1, readings: AS_WRITTEN })
const s = w.space, o = s.index('0,0,0'), O = [0, 1, 2].map(i => s.at[o * 3 + i]), sh = new Map<number, { r: number, n: number, f: number, f3: number }>()
let lo = Infinity, hi = -Infinity
for (let n = 0; n < s.P; n++) { const d = [0, 1, 2].map(i => s.at[n * 3 + i] - O[i]), R = Math.hypot(...d), k = Math.round(R / s.step), x = sh.get(k) ?? { r: 0, n: 0, f: 0, f3: 0 }
  lo = Math.min(lo, d[0]); hi = Math.max(hi, d[0]); x.r += R; x.n++; if (R) x.f += 1 / R ** 2; sh.set(k, x) }
const rows = [...sh.entries()].sort((a, b) => a[0] - b[0]).map(([k, x]) => ({ k, r: +(x.r / x.n).toFixed(3), points: x.n, flux: +x.f.toFixed(3) }))
console.log(JSON.stringify({ L, P: s.P, step: s.step, x: [lo, hi], rows }))

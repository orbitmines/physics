// Q2: H(t) = (dV/dt)/V/D on both levels, closed box, settled start. CREATE=all: a point makes room as all the space it holds does.
import { world, Field } from './lib.ts'
const N = +(process.env.N ?? 10), T = +(process.env.T ?? 30), D = 3, lvl = process.env.LVL ?? 'field'
const w: any = world([], N, { lit: process.env.LIT ?? '.197869' })
const rays = () => { let r = 0; for (let i = 0; i < w.of.active.length; i++) r += w.of.active[i] ? 1 : 0; return r / w.of.active.length }
if (lvl === 'field') {
  const f: any = new Field(w), P = w.space.P, V = () => f.of.space.reduce((a: number, b: number) => a + b, 0) / P, rho = () => f.count() / f.of.f0.length
  let v = V(); for (let t = 1; t <= T; t++) { f.run(); const u = V(); if (t % 2 === 0 || t < 6) console.log(`${process.env.CREATE ?? 'written'} field t ${t} rho ${rho().toFixed(5)} V/pt ${u.toPrecision(5)} dV/pt ${(u - v).toFixed(4)} H=dV/V/D ${((u - v) / v / D).toFixed(4)}`); v = u }
} else {
  const V = () => { let s = 0; for (let n = 0; n < w.space.P; n++) if (w.of.into[n] < 0) s += w.of.density[n]; return s / w.space.P }
  let v = V(); for (let t = 1; t <= T; t++) { w.run(1); const u = V(); if (t % 2 === 0 || t < 6) console.log(`${process.env.CREATE ?? 'written'} rays t ${t} rho ${rays().toFixed(5)} V/pt ${u.toPrecision(5)} dV/pt ${(u - v).toFixed(4)} H=dV/V/D ${((u - v) / v / D).toFixed(4)}`); v = u }
}

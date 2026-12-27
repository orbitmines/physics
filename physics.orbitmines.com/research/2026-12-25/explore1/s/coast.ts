// Q1: a lone body going at p/m = q (hand mass held high so it keeps its speed), in the settled vacuum, closed box: what it gains a
// tick along its way, and that over what it weighs (its own mass, what it sends): the self-acceleration. Hold off/on.
import { world, Field, P, pt, MASS } from './lib.ts'
const N = +(process.env.N ?? 32), M = 2000, sent = (process.env.HOLD ?? 'off') === 'off'
const bs = (process.env.BS ?? '0,.005,.02,.08,.25').split(','), qs = (process.env.QS ?? '.1,.5').split(',').map(Number)
for (const q of qs) for (const b of bs) {
  const w: any = world([{ points: pt(-10), bright: b, moves: true, mass: M, momentum: [Math.round(q * M), 0, 0] }], N); const f: any = new Field(w, sent)
  f.run(10); const a = P(w, f, 0); const x0 = w.of.position?.[0]; f.run(30); const g = P(w, f, 0).map((v, i) => (v - a[i]) / 30)
  const m = w.of.weighs[0] / MASS
  console.log(`${process.env.PUSHW ?? 'c0'} hold ${sent ? 'off' : 'on'} q ${q} b ${b} weighs ${m.toFixed(4)}: dp/dt x ${g[0].toExponential(3)} (y ${g[1].toExponential(1)}) a_self = /weighs ${(m > 0 ? g[0] / m : NaN).toExponential(3)}`)
}

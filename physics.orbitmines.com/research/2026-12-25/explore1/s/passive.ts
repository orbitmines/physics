// Q3: force from a point A on a dim body B of 1, 19, 81 points, at equal mass (every lit way). PUSHW picks the push reading.
import { world, Field, P, pt, ball, MASS } from './lib.ts'
const XA = +(process.env.XA ?? -4), XB = +(process.env.XB ?? 4), bA = process.env.BA ?? '.3', sent = (process.env.HOLD ?? 'off') === 'off', T0 = 40, T = 80, xa = XA, xb = XB
function F(A: any, B: any) { const w: any = world([A, B], +(process.env.N ?? 20)); const f: any = new Field(w, sent); f.run(T0); const a = P(w, f, 1)[0]; f.run(T); return { F: (P(w, f, 1)[0] - a) / T, m: w.of.weighs[1] / MASS } }
const A = { points: pt(xa), bright: bA }, A0 = { ...A, bright: '0' }
const shapes: [number, any][] = [[1, pt(xb)], [19, ball(xb, 2.5)], [81, ball(xb, 6.5)]]
const Ms = (process.env.MS ?? '0.024,0.24,0.96').split(',').map(Number)
for (const [n, where] of shapes) {
  const dark = F(A, { points: where, bright: '0' }).F
  for (const M of Ms) {
    const b = M / (n * 24), B = { points: where, bright: String(b) }
    const on = F(A, B), alone = F(A0, B)
    const Fx = on.F - alone.F
    console.log(`${process.env.PUSHW ?? 'c0'} hold ${sent ? 'off' : 'on'} bA ${bA} | B ${String(n).padStart(2)} pts M ${M} (weighs ${on.m.toFixed(4)}) b ${b.toExponential(2)}: F ${Fx.toExponential(3)}  a=F/m ${(Fx / on.m).toExponential(3)}  dark ${dark.toExponential(3)}  alone ${alone.F.toExponential(2)}`)
  }
}

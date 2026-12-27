// Q1: the rules' own pull against distance, hold off: a dim point B at R from a dim point A, box 28 closed. Is there a far tail (1/R)?
import { world, Field, P, pt, MASS } from './lib.ts'
const sent = (process.env.HOLD ?? 'off') === 'off', bA = process.env.BA ?? '.05', bB = process.env.BB ?? '.01', N = +(process.env.N ?? 28), T0 = +(process.env.T0 ?? 60), T = 60
function run(a: string, x: number) { const w: any = world([{ points: pt(+(process.env.XA ?? -9)), bright: a }, { points: pt(x), bright: bB }], N); const f: any = new Field(w, sent); f.run(T0); const p = P(w, f, 1)[0]; f.run(T); return { F: (P(w, f, 1)[0] - p) / T, m: w.of.weighs[1] / MASS } }
for (const R of (process.env.RS ?? '2,3,4,6,8,10,12,14').split(',').map(Number)) {
  const XA = +(process.env.XA ?? -9), on = run(bA, XA + R), off = run('0', XA + R), g = (on.F - off.F) / on.m
  console.log(`${process.env.PUSHW ?? 'c0'} hold ${sent ? 'off' : 'on'} R ${R}: a ${g.toExponential(4)}  a R^2 ${(g * R * R).toExponential(3)}  sqrt(|a| .0156) ${Math.sqrt(Math.abs(g) * .0156).toExponential(3)}`)
}

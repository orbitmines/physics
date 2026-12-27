// Q4: the third law per kind of body. A at x -4, B at x 4, box 20 closed, field. Force on each from the other (both on, minus the
// body alone with the other dark), along x. Imbalance = (F_A + F_B) / mean |F|.
import { world, Field, P, pt, ball, MASS } from './lib.ts'
const sent = (process.env.HOLD ?? 'off') === 'off', T0 = +(process.env.T0 ?? 40), T = +(process.env.T ?? 60)
function run(A: any, B: any) { const w: any = world([A, B]); const f: any = new Field(w, sent); f.run(T0); const a = [P(w, f, 0), P(w, f, 1)]; f.run(T); const b = [P(w, f, 0), P(w, f, 1)]; return { A: (b[0][0] - a[0][0]) / T, B: (b[1][0] - a[1][0]) / T, mA: w.of.weighs[0] / MASS, mB: w.of.weighs[1] / MASS } }
const dark = (s: any) => ({ ...s, bright: '0' })
const cases: [string, any, any][] = [
  ['points .04 / .01', { points: pt(-4), bright: '.04' }, { points: pt(4), bright: '.01' }],
  ['points .01 / .0025', { points: pt(-4), bright: '.01' }, { points: pt(4), bright: '.0025' }],
  ['points .004 / .001', { points: pt(-4), bright: '.004' }, { points: pt(4), bright: '.001' }],
  ['points .04 / .001', { points: pt(-4), bright: '.04' }, { points: pt(4), bright: '.001' }],
  ['points .01 / .01', { points: pt(-4), bright: '.01' }, { points: pt(4), bright: '.01' }],
  ['19 pts M .96 / point .01', { points: ball(-4, 2.5), bright: String(.96 / (19 * 24)) }, { points: pt(4), bright: '.01' }],
  ['81 pts M .96 / point .01', { points: ball(-4, 6.5), bright: String(.96 / (81 * 24)) }, { points: pt(4), bright: '.01' }],
  ['point .04 / point .01 going y b .1', { points: pt(-4), bright: '.04' }, { points: pt(4, -5), bright: '.01', moves: true, mass: 2000, momentum: [0, 200, 0] }],
]
for (const [name, A, B] of cases.filter((_, i) => (process.env.ONLY ?? '0,1,2,3,4,5,6,7').split(',').map(Number).includes(i))) {
  const both = run(A, B), Aal = run(A, dark(B)), Bal = run(dark(A), B)
  const FA = both.A - Aal.A, FB = both.B - Bal.B
  console.log(`${process.env.PUSHW ?? 'c0'} hold ${sent ? 'off' : 'on'} ${name.padEnd(36)} mA ${both.mA.toFixed(3)} mB ${both.mB.toFixed(3)}: F_A ${FA.toExponential(3)} F_B ${FB.toExponential(3)} sum ${(FA + FB).toExponential(2)} imbalance ${((FA + FB) / ((Math.abs(FA) + Math.abs(FB)) / 2)).toFixed(3)}  F_B/F_A ${(-FB / FA).toFixed(3)}`)
}

// Q1: does going through the vacuum near a mass add a pull toward it? B (point, dim) going along y past A, at x 8 from A;
// against B at rest at the same places along its path (averaged). Every force: with A on minus A dark.
import { world, Field, P, pt, MASS } from './lib.ts'
const sent = (process.env.HOLD ?? 'off') === 'off', bA = process.env.BA ?? '.05', bB = process.env.BB ?? '.01', q = +(process.env.Q ?? .25), M = 2000, T0 = 20, T = 30
const beta = q / Math.sqrt(1 + q * q), span = beta * T, y0 = -Math.round(span / 2) - Math.round(beta * T0)
function run(a: string, B: any) { const w: any = world([{ points: pt(-4), bright: a }, B]); const f: any = new Field(w, sent); f.run(T0); const p = P(w, f, 1); f.run(T); return P(w, f, 1).map((v, i) => (v - p[i]) / T) }
const go = (y: number) => ({ points: pt(4, y), bright: bB, moves: true, mass: M, momentum: [0, Math.round(q * M), 0] })
const moving = run(bA, go(y0)), movingAlone = run('0', go(y0))
const ys = [-Math.round(span / 2), -Math.round(span / 4), 0, Math.round(span / 4), Math.round(span / 2)]
const rest = ys.map(y => { const B = { points: pt(4, y), bright: bB }; const a = run(bA, B), z = run('0', B); return a.map((v, i) => v - z[i]) })
const R = rest[0].map((_, i) => rest.reduce((s, r) => s + r[i], 0) / rest.length)
const Mv = moving.map((v, i) => v - movingAlone[i])
console.log(`${process.env.PUSHW ?? 'c0'} hold ${sent ? 'off' : 'on'} bA ${bA} bB ${bB} beta ${beta.toFixed(3)} path y ${y0 + Math.round(beta * T0)}..: from A, going: Fx ${Mv[0].toExponential(3)} Fy ${Mv[1].toExponential(3)} | at rest on the path: Fx ${R[0].toExponential(3)} Fy ${R[1].toExponential(3)} | extra radial ${(Mv[0] - R[0]).toExponential(3)} = ${((Mv[0] - R[0]) / R[0]).toFixed(3)} of the pull; selfpush alone Fy ${movingAlone[1].toExponential(3)}`)

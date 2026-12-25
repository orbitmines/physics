// A hydrogen state (session/Presets.ts) as what the nucleus sends: |Y_lm| by direction with the sign of Y_lm, as the old renders had
// it, and over a period of P ticks a sending S solved from how the rules carry one tick's sending (gen/orbitals.ts): |S| how often,
// sign(S) which sign, so that at the end of each period the field round the nucleus has R_nl's nodes where R_nl has them.
import { SENDING } from './OrbitalSending.ts'
export const STATES: [number, number, number][] = [[1, 0, 0], [2, 0, 0], [2, 1, 0], [2, 1, 1], [3, 0, 0], [3, 1, 0], [3, 2, 0], [3, 2, 1], [4, 0, 0], [4, 1, 0], [4, 2, 1], [4, 3, 2]]
const Y: Record<string, string> = { '0,0': '1', '1,0': 'z', '1,1': 'sqrt(1 - z^2) * cos(φ)', '2,0': '(3 * z^2 - 1) / 2', '2,1': 'z * sqrt(1 - z^2) * cos(φ)', '2,2': '(1 - z^2) * cos(2 * φ)', '3,0': '(5 * z^3 - 3 * z) / 2', '3,1': 'sqrt(1 - z^2) * (5 * z^2 - 1) * cos(φ)', '3,2': '(1 - z^2) * z * cos(2 * φ)' }
/** The rules' own fall-off round a nucleus sending every tick, e^(-r/ℓ)/r: what the pictures are drawn against (gen/orbitals.ts). */
export const RANGE = 3.1
/** S over a period, as a formula in t: a halving tree of comparisons on t mod P, so it is never deep. */
const table = (S: number[], P: number, of: (v: number) => string) => {
  const at = (a: number, b: number): string => b - a === 1 ? of(S[a]) : `(mod(t, ${P}) < ${(a + b) >> 1} ? ${at(a, (a + b) >> 1)} : ${at((a + b) >> 1, b)})`
  return at(0, P)
}
export function state(n: number, l: number, m: number) {
  const s = SENDING[`${n},${l},${m}`]; if (!s) throw new Error(`No sending made for ${n}${'spdf'[l]}${m || ''}: run gen/orbitals.ts`)
  const y = Y[`${l},${m}`]; let YM = 0; for (let i = 0; i <= 400; i++) for (let j = 0; j <= 40; j++) { const z = -1 + i / 200, ph = j / 40 * 2 * Math.PI; YM = Math.max(YM, Math.abs(new Function('z', 'φ', 'sqrt', 'cos', `return ${y.replace(/\^/g, '**')}`)(z, ph, Math.sqrt, Math.cos))) }
  return { n, l, m, P: s.P, box: s.box, ways: s.ways ?? 24, fine: s.fine ?? 3, fall: s.fall, reach: s.reach, name: `${n}${'spdf'[l]}${m ? m : ''}`,
    bright: `.5 * abs(${y}) / ${+YM.toFixed(6)} * ${table(s.S, s.P, v => String(+Math.abs(v).toFixed(4)))}`,
    polarity: `(${y} >= 0 ? 1 : -1) * ${table(s.S, s.P, v => v >= 0 ? '1' : '-1')}`, sending: { P: s.P, S: s.S, T: s.T } }
}

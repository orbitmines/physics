// A hydrogen state (session/Presets.ts) as what the nucleus sends, as the old renders had it (scratch/rays-run.ts): |Y_lm| by direction, sign(Y_lm) in
// polarity, and R_nl over a period of P ticks, its size how often and its sign which, sent so that radius r carries τ = r at the strobe.
export const STATES: [number, number, number][] = [[1, 0, 0], [2, 0, 0], [2, 1, 0], [2, 1, 1], [3, 0, 0], [3, 1, 0], [3, 2, 0], [3, 2, 1], [4, 0, 0], [4, 1, 0], [4, 2, 1], [4, 3, 2]]
const Y: Record<string, string> = { '0,0': '1', '1,0': 'z', '1,1': 'sqrt(1 - z^2) * cos(φ)', '2,0': '(3 * z^2 - 1) / 2', '2,1': 'z * sqrt(1 - z^2) * cos(φ)', '2,2': '(1 - z^2) * cos(2 * φ)', '3,0': '(5 * z^3 - 3 * z) / 2', '3,1': 'sqrt(1 - z^2) * (5 * z^2 - 1) * cos(φ)', '3,2': '(1 - z^2) * z * cos(2 * φ)' }
const fact = (k: number): number => k <= 1 ? 1 : k * fact(k - 1), choose = (a: number, b: number) => fact(a) / (fact(b) * fact(a - b))
const lag = (k: number, a: number) => [...Array(k + 1).keys()].map(i => ({ i, c: (i % 2 ? -1 : 1) * choose(k + a, k - i) / fact(i) }))
export function state(n: number, l: number, m: number, A = 8) {
  const a0 = A / (n * n), P = Math.round(4 * n * n * a0), rho = `(2 * tau / ${+(n * a0).toFixed(6)})`
  const L = lag(n - l - 1, 2 * l + 1).map(({ i, c }) => `${+c.toFixed(6)} * ${rho}^${i}`).join(' + ')
  const Rx = `${rho}^${l} * exp(0 - ${rho} / 2) * (${L})`
  const Rv = (tau: number) => { const r = 2 * tau / (n * a0); return r ** l * Math.exp(-r / 2) * lag(n - l - 1, 2 * l + 1).reduce((s, { i, c }) => s + c * r ** i, 0) }
  let RM = 0; for (let t = 0; t < P; t++) RM = Math.max(RM, Math.abs(Rv(t)))
  const y = Y[`${l},${m}`]; let YM = 0; for (let i = 0; i <= 400; i++) for (let j = 0; j <= 40; j++) { const z = -1 + i / 200, ph = j / 40 * 2 * Math.PI; YM = Math.max(YM, Math.abs(new Function('z', 'φ', 'sqrt', 'cos', `return ${y.replace(/\^/g, '**')}`)(z, ph, Math.sqrt, Math.cos))) }
  const R = (s: string) => s.replace(/tau/g, `mod(0 - t, ${P})`)
  return { n, l, m, P, a0, name: `${n}${'spdf'[l]}${m ? m : ''}`,
    bright: R(`.5 * abs(${y}) / ${+YM.toFixed(6)} * abs(${Rx}) / ${+RM.toFixed(6)}`),
    polarity: R(`(${y} >= 0 ? 1 : -1) * (${Rx} >= 0 ? 1 : -1)`) }
}

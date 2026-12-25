/*
 * `node gen/orbitals.ts`: what the nucleus of each hydrogen state sends over its period, solved from how the rules carry a sending.
 *
 * The rules don't carry a sign out at one step a tick: Refraction turns every lit way each tick, so the field takes what the nucleus
 * sends a step or two, then spreads and screens it (e^(-r/ℓ)/r, ℓ ≈ 3 steps). So R_nl sent over time does not arrive as R_nl over
 * radius. What the rules do with one tick's sending is measured instead, on the card in the editor itself (gen/orbitals/measure.mjs):
 * the nucleus sends once, |Y_lm| by direction with the sign of Y_lm, and the field's polarity is read every tick after, projected on
 * Y_lm, shell by shell: G(r, τ). It adds up (twice the sending gives 1.86 times the field, the same shape), so a period's sending S
 * strobed at its end is F(r) = Σ_τ G(r, τ) S(-τ mod P). S is solved so that F, against the field of a nucleus sending every tick
 * (E = Σ_τ G, the rules' own fall-off), is R_nl - nodes where R_nl has them - and is sent as |S| how often and sign(S) which sign.
 * Nothing about hydrogen is put into the rules: the form is the nucleus's sending, and where its signs end up is the rules' doing.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const here = new URL('..', import.meta.url).pathname, dir = process.env.ORBITALS ?? join(here, 'gen', 'orbitals')
export const STATES: [number, number, number][] = [[1, 0, 0], [2, 0, 0], [2, 1, 0], [2, 1, 1], [3, 0, 0], [3, 1, 0], [3, 2, 0], [3, 2, 1], [4, 0, 0], [4, 1, 0], [4, 2, 1], [4, 3, 2]]
/** The period, the nucleus's size, and where the innermost node can stand: the field turns a sign no nearer than ~1.6 steps out. */
const P = 20, NUCLEUS = .7, INNER = 1.8, PEAK = 3
const fact = (k: number): number => k <= 1 ? 1 : k * fact(k - 1)
const lag = (k: number, a: number, x: number) => { let l0 = 1, l1 = 1 + a - x; if (k === 0) return l0; for (let i = 1; i < k; i++) { const l2 = ((2 * i + 1 + a - x) * l1 - (i + a) * l0) / (i + 1); l0 = l1; l1 = l2 } return l1 }
const R = (n: number, l: number, rho: number) => rho ** l * Math.exp(-rho / 2) * lag(n - l - 1, 2 * l + 1, rho)
function nodes(n: number, l: number) { const out: number[] = []; let was = R(n, l, 1e-4); for (let i = 1; i <= 60000; i++) { const rho = i / 1000, v = R(n, l, rho); if (Math.sign(v) !== Math.sign(was) && v !== 0) out.push(rho); was = v } return out }
function solve(A: number[][], b: number[]) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k] } } return M.map((r, i) => r[n] / r[i]) }

/** Where R_nl has fallen to a hundredth of its largest: the fit runs out to there, so the cloud fades as hydrogen's does. */
function fades(n: number, l: number) { let most = 0, at = 0; for (let i = 1; i <= 60000; i++) { const v = Math.abs(R(n, l, i / 1000)); if (v > most) most = v; else if (v < most * .01 && i / 1000 > at) at = i / 1000 } let last = 0; for (let i = 60000; i >= 1; i--) if (Math.abs(R(n, l, i / 1000)) > most * .01) { last = i / 1000; break } return last }

export type Sending = { n: number, l: number, m: number, P: number, scale: number, box: number, ways: number, fine: number, S: number[], fall: number[], reach: number, want: number[], got: number[], err: number, /** two tones, by lag */ T: number[], errT: number }
export function design(n: number, l: number, m: number): Sending {
  const big = n === 4 && l === 0 && existsSync(join(dir, 'R_00big.json')), file = join(dir, `R_${l}${m}${big ? 'big' : ''}.json`), d = JSON.parse(readFileSync(file, 'utf8')), { NB, RM } = d.bin
  const taus = Object.keys(d.rows).map(Number).filter(t => t > 40 && t <= 40 + 60).map(t => t - 40), G = taus.map(t => d.rows[String(40 + t)] as number[])
  const r = [...Array(NB).keys()].map(i => (i + .5) / NB * RM), E = r.map((_, i) => G.reduce((s, g) => s + g[i], 0))
  const ns = nodes(n, l), scale = ns.length ? INNER / ns[0] : PEAK / (2 * n), rmax = Math.min(RM * .95, fades(n, l) * scale)
  // from where the rules' own fall-off keeps one sign: close in, a pattern the ways resolve only roughly (l = 3) can turn over
  let from = NUCLEUS + .2; for (let i = 1; i < NB && r[i] < rmax; i++) if (E[i - 1] !== 0 && E[i] !== 0 && Math.sign(E[i]) !== Math.sign(E[i - 1])) from = Math.max(from, r[i] + .3)
  const use = r.map((x, i) => x > from && x < rmax && Math.abs(E[i]) > 0)
  const A = r.map(() => new Array(P).fill(0)); taus.forEach((t, k) => { for (let i = 0; i < NB; i++) A[i][((-t % P) + P) % P] += G[k][i] })
  const rows = r.map((_, i) => i).filter(i => use[i]), Aw = rows.map(i => A[i].map(v => v / Math.abs(E[i]))), bw0 = rows.map(i => R(n, l, r[i] / scale)), bm = Math.max(...bw0.map(Math.abs)), bw = bw0.map(v => v / bm)
  const AtA = [...Array(P).keys()].map(a => [...Array(P).keys()].map(b => Aw.reduce((s, row) => s + row[a] * row[b], 0))), tr = AtA.reduce((s, row, i) => s + row[i], 0)
  const Atb = [...Array(P).keys()].map(a => Aw.reduce((s, row, k) => s + row[a] * bw[k], 0)), S0 = solve(AtA.map((row, i) => row.map((v, j) => v + (i === j ? 1e-3 * tr / P : 0))), Atb)
  const most = Math.max(...S0.map(Math.abs)), S = S0.map(v => v / most), fit = Aw.map(row => row.reduce((s, v, j) => s + v * S[j], 0))
  const c = fit.reduce((s, v, k) => s + v * bw[k], 0) / bw.reduce((s, v) => s + v * v, 0), err = Math.sqrt(fit.reduce((s, v, k) => s + (v - c * bw[k]) ** 2, 0) / bw.reduce((s, v) => s + (c * v) ** 2, 0))
  if (process.env.DEBUG === `${n}${l}${m}`) console.log('from', from, 'rmax', rmax, rows.map((i, k) => `${r[i].toFixed(2)}:${fit[k].toFixed(3)}/${(c * bw[k]).toFixed(3)}`).join(' '))
  const got: number[] = []; for (let k = 1; k < rows.length; k++) if (Math.sign(fit[k]) !== Math.sign(fit[k - 1])) got.push(+r[rows[k]].toFixed(2))
  // The same fit held to two tones: S(lag) = c0 + c1 cos ωlag + s1 sin ωlag + c2 cos 2ωlag + s2 sin 2ωlag, ω = 2π/P. The field
  // resolves only about five numbers of a period's sending (each tone it turns into one damped wave rolling out), and these five
  // fit every state as well as the free twenty do: what the nucleus sends is its period's fundamental and octave.
  const tone = (lag: number) => [1, Math.cos(2 * Math.PI * lag / P), Math.sin(2 * Math.PI * lag / P), Math.cos(4 * Math.PI * lag / P), Math.sin(4 * Math.PI * lag / P)]
  const Bp = [...Array(P).keys()].map(j => tone(((P - j) % P) || P)), Aw5 = Aw.map(row => [0, 1, 2, 3, 4].map(q => row.reduce((s, v, j) => s + v * Bp[j][q], 0)))
  const T0 = solve([0, 1, 2, 3, 4].map(a => [0, 1, 2, 3, 4].map(b => Aw5.reduce((s, row) => s + row[a] * row[b], 0))), [0, 1, 2, 3, 4].map(a => Aw5.reduce((s, row, k) => s + row[a] * bw[k], 0)))
  const ST = Bp.map(b => b.reduce((s, v, q) => s + v * T0[q], 0)), tm = Math.max(...ST.map(Math.abs)), T = T0.map(v => +(v / tm).toFixed(4))
  const fitT = Aw.map(row => row.reduce((s, v, j) => s + v * ST[j] / tm, 0)), cT = fitT.reduce((s, v, k) => s + v * bw[k], 0) / bw.reduce((s, v) => s + v * v, 0)
  const errT = Math.sqrt(fitT.reduce((s, v, k) => s + (v - cT * bw[k]) ** 2, 0) / bw.reduce((s, v) => s + (cT * v) ** 2, 0))
  const filled = E.map((v, i) => { if (v) return v; let a = i, b = i; while (a > 0 && !E[a]) a--; while (b < NB - 1 && !E[b]) b++; return E[a] && E[b] ? (E[a] + E[b]) / 2 : E[a] || E[b] })
  const top = Math.max(...filled.map(Math.abs)), fall = filled.map(v => +(v / top).toExponential(3))
  return { n, l, m, P, fall, reach: RM, scale: +scale.toFixed(4), box: d.space?.N ?? (big ? 87 : 59), ways: d.space?.ways ?? 24, fine: d.space?.fine ?? 3, S: S.map(v => +v.toFixed(4)), want: ns.map(x => +(x * scale).toFixed(2)), got, err: +err.toFixed(3), T, errT: +errT.toFixed(3) }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = STATES.filter(([, l, m]) => existsSync(join(dir, `R_${l}${m}.json`))).map(([n, l, m]) => design(n, l, m))
  for (const s of out) console.log(`${s.n}${'spdf'[s.l]}${s.m || ''}`.padEnd(5), 'nodes want', JSON.stringify(s.want).padEnd(20), 'got', JSON.stringify(s.got).padEnd(20), 'err', s.err, 'two tones', s.errT)
  if (process.argv.includes('--write')) writeFileSync(join(here, 'session', 'OrbitalSending.ts'), `// Made by gen/orbitals.ts from the rules' measured response (gen/orbitals/R_*.json): what each state's nucleus sends over its period.\nexport const SENDING: Record<string, { P: number, box: number, ways: number, fine: number, S: number[], fall: number[], reach: number, /** the same as two tones, by lag: c0, c1, s1, c2, s2 */ T: number[] }> = ${JSON.stringify(Object.fromEntries(out.map(s => [`${s.n},${s.l},${s.m}`, { P: s.P, box: s.box, ways: s.ways, fine: s.fine, fall: s.fall, reach: s.reach, S: s.S, T: s.T }])))}\n`)
}

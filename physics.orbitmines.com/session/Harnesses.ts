// GENERAL HARNESSES (session/Laws.ts's tests' own measurements, each used by several laws): waves on the field (plane modes, read for
// their frequency and damping), slits (what arrives at a screen from apertures opened alone and together), an orbit's reader (a
// track's period, eccentricity, precession and swept area), and a cloud about a held nucleus (its radial form and its ring-down). Kept
// apart from session/Measure.ts, which is in the engine's fingerprint (an edit there measures every law again): a law using one of
// these raises its test's version when the harness it uses changes. None reads a theory's name: each reads what the theory's field
// carries (its species and their signs) and its own settled vacuum.
import type { Setup, World } from '../physics/World.ts'
import type { Ask, Measured, Row } from './Measure.ts'
import { made } from '../physics/Card.ts'
import type { Field } from '../physics/Field.ts'

const ran = (rows: Row[], t0: number, level: 'rays' | 'field' = 'field', more: Partial<Measured> = {}): Measured => ({ ticks: 0, points: 0, ways: 0, level, rows, bodies: [], seconds: (Date.now() - t0) / 1000, runs: rows.length, ...more })
/** The signed fields a field's species carry: those taking both a + and a − value (polarity, charge), not a flag (0 or 1). */
const signedOf = (species: { kind: Record<string, number> }[]) => [...new Set(species.flatMap(s => Object.keys(s.kind)))].filter(g => species.some(s => s.kind[g] > 0) && species.some(s => s.kind[g] < 0))
const fieldOf = (setup: Setup) => made(setup, 'field', false, { card: false }) as Field
export const fitLine = (x: number[], y: number[]) => { const n = x.length, mx = x.reduce((a, v) => a + v, 0) / n, my = y.reduce((a, v) => a + v, 0) / n
  let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2 } const slope = sxy / sxx
  const res = y.map((v, i) => v - my - slope * (x[i] - mx)), se = n > 2 ? Math.sqrt(res.reduce((a, v) => a + v * v, 0) / (n - 2) / sxx) : NaN
  return { slope, at: my - slope * mx, se } }

// ---- Waves: plane modes on the field ----
/**
 * A plane mode (readings `wave`): the field settled `settle` ticks in a box whose ends are joined, then the shares on the chosen ways
 * (`ways`: 'axis' the +x ways, 'forward' every way leaning +x, 'all' every way) raised by 1 + A cos(k x), k = 2π m / Lx, against
 * the same field unraised (its twin, run alongside: the settled vacuum's own drift is taken off). Read every tick: the mode's complex
 * amplitude C_k = Σ_x E(x) e^{−ikx} of the excess E, of the lit density (Σ share) and of the heading along x (Σ share u_x). A wave
 * keeps |C_k| and turns its phase at ω = −dφ/dt; diffusion keeps the phase and loses |C_k| at γ ∝ k²; transport alone turns it at
 * ω = c_x k with no loss. Rows: m, k, tick, and re/im of each.
 */
export type WaveReadings = { wave?: { modes?: number[], amp?: number, ways?: 'axis' | 'forward' | 'all', settle?: number, ticks?: number } }
export function waves(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = [], o = (setup.readings as WaveReadings).wave ?? {}, modes = o.modes ?? [1, 2, 3, 4], A = o.amp ?? .5, S = o.settle ?? 40, T = o.ticks ?? Math.max(8, (ask.ticks ?? 80) - S)
  const twin = fieldOf(setup); twin.run(S)
  const sp = twin.world.space, W = sp.W, P = sp.P, O = sp.offset, Lx = setup.space.size[0], names = twin.species.map(s => s.name)
  const xs = Array.from({ length: P }, (_, n) => sp.at[n * 3]), x0 = Math.min(...xs)
  const ways = [...Array(W).keys()].filter(d => o.ways === 'all' ? true : o.ways === 'forward' ? O[d * 3] > 0 : O[d * 3] > 0 && O[d * 3 + 1] === 0 && O[d * 3 + 2] === 0)
  const lines = (f: Field) => { const D = new Float64Array(Lx), H = new Float64Array(Lx); for (const nm of names) { const a = f.of[nm]; for (let r = 0; r < P * W; r++) { if (!a[r]) continue; const n = Math.floor(r / W), i = Math.round(xs[n] - x0) % Lx; D[i] += a[r]; H[i] += a[r] * O[(r % W) * 3] } } return { D, H } }
  const tw: { D: Float64Array, H: Float64Array }[] = [lines(twin)]; for (let t = 1; t <= T; t++) { twin.run(1); tw.push(lines(twin)) }
  // field 0: every species raised alike (a mode of the lit density); field j > 0: a mode of the j-th sign the species carry (each
  // species raised by its sign, + up where − is down, and read as Σ share × sign: a polarity or charge wave, where the theory has one)
  const signs = signedOf(twin.species), sgn = (j: number, nm: string) => j === 0 ? 1 : (twin.species.find(s => s.name === nm)!.kind[signs[j - 1]] ?? 0)
  const signedLines = (f: Field, j: number) => { const D = new Float64Array(Lx), H = new Float64Array(Lx); for (const nm of names) { const a = f.of[nm], g = sgn(j, nm); if (!g) continue; for (let r = 0; r < P * W; r++) { if (!a[r]) continue; const n = Math.floor(r / W), i = Math.round(xs[n] - x0) % Lx; D[i] += a[r] * g; H[i] += a[r] * g * O[(r % W) * 3] } } return { D, H } }
  const tws = signs.map((_, j) => [] as { D: Float64Array, H: Float64Array }[]); if (signs.length) { const t2 = fieldOf(setup); t2.run(S); for (let t = 0; t <= T; t++) { if (t > 0) t2.run(1); signs.forEach((_, j) => tws[j].push(signedLines(t2, j + 1))) } }
  for (let j = 0; j <= signs.length; j++) for (const m of modes) {
    const f = fieldOf(setup), k = 2 * Math.PI * m / Lx; f.run(S)
    for (let n = 0; n < P; n++) { const c = A * Math.cos(k * (xs[n] - x0)); for (const d of ways) for (const nm of names) { const a = f.of[nm], r = n * W + d; a[r] = Math.max(0, Math.min(1, a[r] * (1 + c * sgn(j, nm)))) } }
    for (let t = 0; t <= T; t++) { if (t > 0) f.run(1); const { D, H } = j ? signedLines(f, j) : lines(f), b = j ? tws[j - 1][t] : tw[t]; let dr = 0, di = 0, hr = 0, hi = 0
      for (let i = 0; i < Lx; i++) { const c = Math.cos(k * i), s = Math.sin(k * i), e = D[i] - b.D[i], h = H[i] - b.H[i]; dr += e * c; di -= e * s; hr += h * c; hi -= h * s }
      rows.push({ field: j, m, k, tick: t, re: dr, im: di, hre: hr, him: hi }) }
  }
  return ran(rows, t0, 'field', { ...({ signs } as object) })
}
/** The signs a wave run carried, in the order of its rows' `field` (field j is signs[j − 1]; field 0 the lit density). */
export const waveSigns = (m: Measured) => ((m as unknown as { signs?: string[] }).signs ?? [])
/** Each mode's frequency ω (the phase's turn a tick, fitted over ticks `from` on) and damping γ (−d ln|C|/dt), of the density or the heading. */
export function modesOf(m: Measured, { of = 'heading', from = 2, field = 0 }: { of?: 'density' | 'heading', from?: number, field?: number } = {}) {
  return [...new Set(m.rows.map(r => r.m))].map(mm => { const rs = m.rows.filter(r => r.m === mm && (r.field ?? 0) === field && r.tick >= from), k = rs[0].k
    const re = rs.map(r => of === 'heading' ? r.hre : r.re), im = rs.map(r => of === 'heading' ? r.him : r.im), amp = re.map((v, i) => Math.hypot(v, im[i]))
    let ph = re.map((v, i) => Math.atan2(im[i], v)); for (let i = 1; i < ph.length; i++) { while (ph[i] - ph[i - 1] > Math.PI) ph[i] -= 2 * Math.PI; while (ph[i] - ph[i - 1] < -Math.PI) ph[i] += 2 * Math.PI }
    // read only while the mode stands clear of the float's floor (a thousandth of where it started): a phase of nothing is noise
    const t = rs.map(r => r.tick), live = amp.map((a, i) => i).filter(i => amp[i] > 1e-3 * amp[0]), first = live.findIndex((v, j) => v !== j), run = first < 0 ? live : live.slice(0, first)
    const w = run.length >= 4 ? fitLine(run.map(i => t[i]), run.map(i => ph[i])) : { slope: NaN, se: NaN }, g = run.length >= 3 ? fitLine(run.map(i => t[i]), run.map(i => Math.log(amp[i]))) : { slope: NaN, se: NaN }
    return { m: mm, k, omega: -w.slope, omegaSe: w.se, gamma: -g.slope, kept: amp.at(-1)! / Math.max(1e-300, amp[0]), amp0: amp[0], ticks: run.length } })
}
/** ω against k: the linear (a k) and quadratic (b k²) parts, least squares through the origin, and which carries ω at the largest k. */
export function dispersionOf(all: ReturnType<typeof modesOf>) {
  const ms = all.filter(x => Number.isFinite(x.omega)), k = ms.map(x => x.k), w = ms.map(x => x.omega); let s2 = 0, s3 = 0, s4 = 0, y1 = 0, y2 = 0
  for (let i = 0; i < k.length; i++) { s2 += k[i] ** 2; s3 += k[i] ** 3; s4 += k[i] ** 4; y1 += w[i] * k[i]; y2 += w[i] * k[i] ** 2 }
  const det = s2 * s4 - s3 * s3, a = (y1 * s4 - y2 * s3) / det, b = (s2 * y2 - s3 * y1) / det, K = Math.max(...k)
  const lin = Math.abs(a * K), quad = Math.abs(b * K * K)
  // the damping's power of k: diffusion gives 2
  const live = ms.filter(x => x.gamma > 0), gp = live.length >= 2 ? fitLine(live.map(x => Math.log(x.k)), live.map(x => Math.log(x.gamma))).slope : NaN
  return { a, b, linearShare: lin / Math.max(1e-300, lin + quad), quadraticShare: quad / Math.max(1e-300, lin + quad), gammaPower: gp,
    group: ms.length >= 2 ? fitLine(k, w).slope : NaN, phase: ms.map(x => x.omega / x.k), q: ms.map(x => x.omega / Math.max(1e-300, Math.abs(x.gamma))) }
}

// ---- Slits: apertures opened alone and together ----
/**
 * Slits (readings `slits`): the field settled in a slab (x by y by a thin z, ends joined), then at the plane x = `at` the shares on
 * the +x ways raised by 1 + A, only at the open apertures (each a band of y, every z), against the same field unraised. What arrives
 * at the screen x = `screen` is the excess heading along x there (Σ share u_x, which the rules keep; `of: 'density'` for Σ share), by y, summed over ticks (every arrival counted once it is there). Each
 * subset of the apertures is its own world (`open`: which, a string of their letters), so the patterns can be added: I₂ = P_AB −
 * P_A − P_B (interference: 0 for anything that adds as a density), I₃ = P_ABC − P_AB − P_AC − P_BC + P_A + P_B + P_C (Sorkin's: 0
 * under Born's rule, whatever the interference). Rows: open, y, p.
 */
export type SlitReadings = { slits?: { apertures: [number, number][], at?: number, screen?: number, amp?: number, settle?: number, ticks?: number, sets?: string[], /** what arrives: 'heading' (Σ share u_x, which the rules keep: the default) or 'density' (Σ share, which the vacuum takes back) */ of?: 'heading' | 'density' } }
export function slits(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = [], o = (setup.readings as SlitReadings).slits!, A = o.amp ?? 1, S = o.settle ?? 40, T = o.ticks ?? Math.max(8, (ask.ticks ?? 60) - S)
  const letters = o.apertures.map((_, i) => String.fromCharCode(65 + i)), sets = o.sets ?? subsets(letters)
  const twin = fieldOf(setup); twin.run(S)
  const sp = twin.world.space, W = sp.W, P = sp.P, O = sp.offset, names = twin.species.map(s => s.name), at = o.at ?? -8, screen = o.screen ?? 8, heading = (o.of ?? 'heading') === 'heading'
  const ys = [...new Set(Array.from({ length: P }, (_, n) => sp.at[n * 3 + 1]))].sort((a, b) => a - b), yi = new Map(ys.map((y, i) => [y, i]))
  const axis = [...Array(W).keys()].filter(d => O[d * 3] > 0 && O[d * 3 + 1] === 0 && O[d * 3 + 2] === 0)
  const onScreen = [...Array(P).keys()].filter(n => sp.at[n * 3] === screen)
  const read = (f: Field) => { const p = new Float64Array(ys.length); for (const n of onScreen) { let s = 0; for (const nm of names) { const a = f.of[nm]; for (let d = 0; d < W; d++) s += a[n * W + d] * (heading ? O[d * 3] : 1) } p[yi.get(sp.at[n * 3 + 1])!] += s } return p }
  const base: Float64Array[] = []; for (let t = 1; t <= T; t++) { twin.run(1); base.push(read(twin)) }
  for (const set of sets) {
    const f = fieldOf(setup); f.run(S); const open = o.apertures.filter((_, i) => set.includes(letters[i]))
    for (let n = 0; n < P; n++) { if (sp.at[n * 3] !== at) continue; const y = sp.at[n * 3 + 1]; if (!open.some(([lo, hi]) => y >= lo && y <= hi)) continue
      for (const d of axis) for (const nm of names) { const a = f.of[nm], r = n * W + d; a[r] = Math.min(1, a[r] * (1 + A)) } }
    const sum = new Float64Array(ys.length); for (let t = 1; t <= T; t++) { f.run(1); const p = read(f), b = base[t - 1]; for (let i = 0; i < ys.length; i++) sum[i] += p[i] - b[i] }
    ys.forEach((y, i) => rows.push({ set: sets.indexOf(set), y, p: sum[i] }))
  }
  return ran(rows, t0, 'field', { checks: [], centre: [screen, 0, 0], ...({ sets } as object) })
}
const subsets = (ls: string[]) => { const out: string[] = []; for (let b = 1; b < 1 << ls.length; b++) out.push(ls.filter((_, i) => b & (1 << i)).join('')); return out }
/** The screen's patterns by set, and I₂, I₃ from them (each a pattern by y; their sizes against the patterns' own). */
export function slitsOf(m: Measured, sets: string[]) {
  const ys = [...new Set(m.rows.map(r => r.y))].sort((a, b) => a - b), P = (s: string) => { const i = sets.indexOf(s); return ys.map(y => m.rows.find(r => r.set === i && r.y === y)?.p ?? NaN) }
  const add = (...xs: [number, number[]][]) => ys.map((_, i) => xs.reduce((a, [c, v]) => a + c * v[i], 0)), norm = (v: number[]) => v.reduce((a, x) => a + Math.abs(x), 0)
  const has = (s: string) => sets.includes(s)
  const I2 = has('AB') ? add([1, P('AB')], [-1, P('A')], [-1, P('B')]) : undefined
  const I3 = has('ABC') ? add([1, P('ABC')], [-1, P('AB')], [-1, P('AC')], [-1, P('BC')], [1, P('A')], [1, P('B')], [1, P('C')]) : undefined
  const signs = (v: number[]) => { const big = Math.max(...v.map(Math.abs)); let c = 0, last = 0; for (const x of v) { if (Math.abs(x) < .05 * big) continue; const s = Math.sign(x); if (last && s !== last) c++; last = s } return c }
  const width = (v: number[]) => { const tot = v.reduce((a, x) => a + Math.max(0, x), 0), mu = v.reduce((a, x, i) => a + Math.max(0, x) * ys[i], 0) / tot; return Math.sqrt(v.reduce((a, x, i) => a + Math.max(0, x) * (ys[i] - mu) ** 2, 0) / tot) }
  return { ys, P, I2, I3, i2: I2 ? norm(I2) / Math.max(1e-300, norm(add([1, P('A')], [1, P('B')]))) : NaN, i3: I3 && I2 ? norm(I3) / Math.max(1e-300, norm(I2)) : NaN, i3abs: I3 ? norm(I3) / Math.max(1e-300, norm(P('ABC'))) : NaN, fringes: I2 ? signs(I2) : 0, width }
}

// ---- Orbits: a track's reader ----
/**
 * An orbit read off a track (Measure's Ask.track, or any list of ticks and places): the second body's place relative to the first's
 * (or to `centre`), in the plane of the motion. Reads the angle swept (unwrapped), the periods (each full turn's ticks), the
 * eccentricity (r's extremes, (r_max − r_min)/(r_max + r_min)), the periapsis's turn per orbit beyond 2π (precession), and the swept
 * area's rate (Kepler's second law: its spread over the run).
 */
export function orbitOf(track: { tick: number, at: number[][] }[], { body = 1, centre }: { body?: number, centre?: number[] } = {}) {
  const rel = track.map(l => { const c = centre ?? l.at[0], p = l.at[body]; return [p[0] - c[0], p[1] - c[1], p[2] - c[2]] }), t = track.map(l => l.tick)
  // the plane: the mean angular momentum's direction; read in it
  const L = [0, 0, 0]; for (let i = 1; i < rel.length; i++) { const a = rel[i - 1], b = rel[i]; L[0] += a[1] * b[2] - a[2] * b[1]; L[1] += a[2] * b[0] - a[0] * b[2]; L[2] += a[0] * b[1] - a[1] * b[0] }
  const ln = Math.hypot(...L) || 1, n = L.map(v => v / ln), e1 = Math.abs(n[0]) < .9 ? [1, 0, 0] : [0, 1, 0], dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const u = e1.map((v, i) => v - dot(e1, n) * n[i]), un = Math.hypot(...u), U = u.map(v => v / un), V = [n[1] * U[2] - n[2] * U[1], n[2] * U[0] - n[0] * U[2], n[0] * U[1] - n[1] * U[0]]
  const xy = rel.map(p => [dot(p, U), dot(p, V)]), r = xy.map(p => Math.hypot(p[0], p[1]))
  const th = xy.map(p => Math.atan2(p[1], p[0])); for (let i = 1; i < th.length; i++) { while (th[i] - th[i - 1] > Math.PI) th[i] -= 2 * Math.PI; while (th[i] - th[i - 1] < -Math.PI) th[i] += 2 * Math.PI }
  const swept = th.at(-1)! - th[0], turns = Math.abs(swept) / (2 * Math.PI)
  const periods: number[] = []; let mark = th[0]; let since = t[0]; for (let i = 1; i < th.length; i++) if (Math.abs(th[i] - mark) >= 2 * Math.PI) { const f = (2 * Math.PI - Math.abs(th[i - 1] - mark)) / Math.abs(th[i] - th[i - 1]); const at = t[i - 1] + f * (t[i] - t[i - 1]); periods.push(at - since); since = at; mark += Math.sign(th[i] - mark) * 2 * Math.PI }
  const rmax = Math.max(...r), rmin = Math.min(...r), ecc = (rmax - rmin) / Math.max(1e-300, rmax + rmin)
  // periapses: local minima of r (smoothed over 3 looks), their angles
  const peri: number[] = []; for (let i = 2; i < r.length - 2; i++) if (r[i] < r[i - 1] && r[i] <= r[i + 1] && r[i] < r[i - 2] && r[i] <= r[i + 2]) peri.push(th[i])
  const precession = peri.length >= 2 ? ((peri.at(-1)! - peri[0]) / (peri.length - 1)) - Math.sign(swept) * 2 * Math.PI : NaN
  // the swept area's rate, look by look: ½ r² dθ/dt
  const rate = th.slice(1).map((v, i) => .5 * ((r[i] + r[i + 1]) / 2) ** 2 * (v - th[i]) / Math.max(1e-300, t[i + 1] - t[i])), rm = rate.reduce((a, v) => a + v, 0) / Math.max(1, rate.length)
  const arealSpread = Math.sqrt(rate.reduce((a, v) => a + (v - rm) ** 2, 0) / Math.max(1, rate.length - 1)) / Math.max(1e-300, Math.abs(rm))
  const a = (rmax + rmin) / 2
  return { turns, swept, periods, period: periods.length ? periods.reduce((x, y) => x + y, 0) / periods.length : NaN, ecc, rmin, rmax, a, precession, arealRate: rm, arealSpread, bound: turns >= 1 && rmax < 3 * Math.max(1e-9, r[0]), r, th, t }
}
/** A Kepler orbit, exact (the orbit reader's known answer): semi-major axis a, eccentricity e, period T, a periapsis turning by `prec` an orbit, looked at every `every` ticks for `ticks`. */
export function keplerTrack({ a, e, T, prec = 0, ticks, every = 1 }: { a: number, e: number, T: number, prec?: number, ticks: number, every?: number }) {
  const out: { tick: number, at: number[][], pull: number[][] }[] = []
  for (let t = 0; t <= ticks; t += every) { const M = 2 * Math.PI * t / T; let E = M; for (let i = 0; i < 50; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E))
    const nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)), r = a * (1 - e * Math.cos(E)), w = prec * t / T
    out.push({ tick: t, at: [[0, 0, 0], [r * Math.cos(nu + w), r * Math.sin(nu + w), 0]], pull: [[0, 0, 0], [0, 0, 0]] }) }
  return out
}

// ---- A cloud about a held nucleus ----
/**
 * A cloud (readings `cloud`): the field settled with a held nucleus (the world's sources) and without it (the twin, run alongside),
 * the cloud being the difference: by shell about the nucleus, the excess lit density and each signed field's excess (Σ share × sign
 * over the species, for every sign the theory's species carry), read every tick over the last `window` ticks of `settle`. Then a
 * kick: every share within `kick.r` of the nucleus raised by 1 + kick.amp, against the same world unkicked, and the shells' excess
 * over that read every tick for `ring` ticks: the cloud's ring-down (its lines, their widths). Rows: kind ('form' | 'ring'), tick,
 * r, lit, and one column per signed field.
 */
export type CloudReadings = { cloud?: { settle?: number, window?: number, shells?: number, kick?: { r: number, amp: number }, ring?: number } }
export function cloud(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), rows: Row[] = [], o = (setup.readings as CloudReadings).cloud ?? {}, S = o.settle ?? 160, win = o.window ?? 40, R = o.shells ?? 10, ring = o.ring ?? 80, kick = o.kick ?? { r: 3, amp: .5 }
  const body = fieldOf(setup), twin = fieldOf({ ...setup, sources: [] })
  const sp = body.world.space, W = sp.W, P = sp.P, sp0 = setup.sources[0], o0 = sp.index(sp0?.points && 'at' in sp0.points && sp0.points.at ? sp0.points.at[0] : '0,0,0')
  const signs = signedOf(body.species)
  const shell = Int32Array.from({ length: P }, (_, n) => Math.round(Math.hypot(sp.at[n * 3] - sp.at[o0 * 3], sp.at[n * 3 + 1] - sp.at[o0 * 3 + 1], sp.at[n * 3 + 2] - sp.at[o0 * 3 + 2])))
  const count = new Float64Array(R + 1); for (let n = 0; n < P; n++) if (shell[n] <= R) count[shell[n]]++
  const read = (f: Field) => { const lit = new Float64Array(R + 1), sg = signs.map(() => new Float64Array(R + 1))
    f.species.forEach(s => { const a = f.of[s.name]; for (let n = 0; n < P; n++) { const k = shell[n]; if (k > R) continue; let v = 0; for (let d = 0; d < W; d++) v += a[n * W + d]; lit[k] += v; signs.forEach((g, j) => { sg[j][k] += v * (s.kind[g] ?? 0) }) } })
    return { lit, sg } }
  const push = (kind: number, tick: number, a: ReturnType<typeof read>, b: ReturnType<typeof read>) => { for (let k = 0; k <= R; k++) rows.push({ kind, tick, r: k, n: count[k], lit: (a.lit[k] - b.lit[k]) / Math.max(1, count[k]), ...Object.fromEntries(signs.map((g, j) => [g, (a.sg[j][k] - b.sg[j][k]) / Math.max(1, count[k])])) }) }
  body.run(S - win); twin.run(S - win); for (let t = S - win; t < S; t++) { body.run(1); twin.run(1); push(0, t + 1, read(body), read(twin)) }
  // the ring: a kicked copy against the unkicked body (the same world, the same ticks: a field is deterministic, so only the kick differs)
  if (ring > 0) { const kicked = fieldOf(setup); kicked.run(S)
    for (let n = 0; n < P; n++) if (shell[n] <= kick.r) for (const s of kicked.species) { const a = kicked.of[s.name]; for (let d = 0; d < W; d++) a[n * W + d] = Math.min(1, a[n * W + d] * (1 + kick.amp)) }
    for (let t = 1; t <= ring; t++) { kicked.run(1); body.run(1); push(1, S + t, read(kicked), read(body)) } }
  return ran(rows, t0, 'field', { centre: [sp.at[o0 * 3], sp.at[o0 * 3 + 1], sp.at[o0 * 3 + 2]] })
}
/** A cloud's form (kind 0, averaged over its window): by shell the excess of `of` ('lit' or a sign); its radial distribution r²ρ's
 * peak, its mean radius, its 1/e length, and how steady it was (the last quarter of the window against the first). */
export function cloudOf(m: Measured, of = 'lit') {
  const form = m.rows.filter(r => r.kind === 0), R = Math.max(...form.map(r => r.r)), ticks = [...new Set(form.map(r => r.tick))].sort((a, b) => a - b), q = Math.max(1, Math.floor(ticks.length / 4))
  const mean = (ts: number[]) => Array.from({ length: R + 1 }, (_, k) => { const xs = form.filter(r => r.r === k && ts.includes(r.tick)).map(r => r[of] ?? 0); return xs.reduce((a, v) => a + v, 0) / Math.max(1, xs.length) })
  const rho = mean(ticks), early = mean(ticks.slice(0, q)), late = mean(ticks.slice(-q))
  const n = Array.from({ length: R + 1 }, (_, k) => form.find(r => r.r === k)?.n ?? 0)
  // the radial distribution: what the shell holds (ρ times its points), from r 1 (the nucleus's own point is its source, not its cloud)
  const held = rho.map((v, k) => k === 0 ? 0 : v * n[k]), tot = held.reduce((a, v) => a + Math.abs(v), 0)
  const peak = held.reduce((b, v, k) => Math.abs(v) > Math.abs(held[b]) ? k : b, 1), mr = held.reduce((a, v, k) => a + Math.abs(v) * k, 0) / Math.max(1e-300, tot)
  const live = rho.map((v, k) => k).filter(k => k >= 1 && Math.abs(rho[k]) > 1e-12 && Math.sign(rho[k]) === Math.sign(rho[1]))
  const decay = live.length >= 3 ? -1 / fitLine(live, live.map(k => Math.log(Math.abs(rho[k])))).slope : NaN
  const drift = early.reduce((a, v, k) => a + Math.abs(late[k] - v), 0) / Math.max(1e-300, early.reduce((a, v) => a + Math.abs(v), 0))
  return { rho, held, n, peak, meanR: mr, decay, drift, R }
}
/** A cloud's ring-down (kind 1): the kick's excess summed over shells up to `upTo`, tick by tick: its damping (a fit of ln|x| on its
 * envelope's maxima), its oscillation (sign changes, the mean spacing between them: half a period each), and a line's quality Q = ω/2γ. */
export function ringOf(m: Measured, of = 'lit', upTo = 4) {
  const rs = m.rows.filter(r => r.kind === 1), ticks = [...new Set(rs.map(r => r.tick))].sort((a, b) => a - b)
  const x = ticks.map(t => rs.filter(r => r.tick === t && r.r <= upTo).reduce((a, r) => a + (r[of] ?? 0) * r.n, 0))
  const zeros: number[] = []; for (let i = 1; i < x.length; i++) if (x[i] && x[i - 1] && Math.sign(x[i]) !== Math.sign(x[i - 1])) zeros.push(ticks[i - 1] + x[i - 1] / (x[i - 1] - x[i]) * (ticks[i] - ticks[i - 1]))
  const half = zeros.length >= 2 ? (zeros.at(-1)! - zeros[0]) / (zeros.length - 1) : NaN, omega = Math.PI / half
  const peaks: number[] = []; for (let i = 1; i < x.length - 1; i++) if (Math.abs(x[i]) >= Math.abs(x[i - 1]) && Math.abs(x[i]) >= Math.abs(x[i + 1]) && Math.abs(x[i]) > 0) peaks.push(i)
  const env = peaks.length >= 3 ? peaks : x.map((_, i) => i).filter(i => Math.abs(x[i]) > 0)
  const g = env.length >= 3 ? fitLine(env.map(i => ticks[i]), env.map(i => Math.log(Math.abs(x[i])))) : { slope: NaN, se: NaN }
  // exponential, memoryless: the log of |x|'s envelope against a line, its residual's share
  const fit = env.length >= 3 ? env.map(i => Math.log(Math.abs(x[i])) - (g.slope * ticks[i] + (fitLine(env.map(j => ticks[j]), env.map(j => Math.log(Math.abs(x[j])))).at))) : []
  const straight = fit.length ? Math.sqrt(fit.reduce((a, v) => a + v * v, 0) / fit.length) : NaN
  return { x, ticks, zeros: zeros.length, omega, gamma: -g.slope, Q: omega / Math.max(1e-300, 2 * -g.slope), straight }
}

// ---- A join against the plain space ----
/** Hop distances (BFS over the space's own ways: `across`, joins and all) from a set of points; −1 where none reaches. */
export function hops(sp: { P: number, W: number, across: ArrayLike<number> }, from: number[]) {
  const d = new Int32Array(sp.P).fill(-1), q: number[] = []; for (const f of from) { d[f] = 0; q.push(f) }
  for (let h = 0; h < q.length; h++) { const n = q[h]; for (let w = 0; w < sp.W; w++) { const o = sp.across[n * sp.W + w]; if (o < 0) continue; const m = Math.floor(o / sp.W); if (d[m] < 0) { d[m] = d[n] + 1; q.push(m) } } }
  return d
}
/**
 * A join (consistency.joins-local): the world as set (its events join points by hand) against the same world without its joins (the
 * plain space: the same start, sources and seed), on the asked level. Each point's lit ways, its own ways only (a join's way has no
 * twin in the plain space). Distance is hops over the joined space's own ways, the join one hop like any other (`d`), and beside it
 * the plain lattice's (`dl`). Two reads:
 *  - the front, ticks 0-8: the farthest point where the two differ at all, in both distances (run by run: only where the two runs
 *    start alike, which a join breaks on the rays, whose draws are keyed by the way's index and a join widens every point's ways);
 *  - the aggregate: each point's lit, averaged over ticks `from` to the end, seed by seed (rows kind 1: seed, n, d, dl, a, b).
 */
export function joined(setup: Setup, ask: Ask): Measured {
  const t0 = Date.now(), level = ask.level ?? 'field', rows: Row[] = [], seeds = level === 'field' ? 1 : Math.max(1, ask.seeds ?? 1), T = ask.ticks, from = ask.from ?? Math.floor(T / 3)
  const ends = setup.events.filter(e => e.edit.do === 'join').flatMap(e => [(e.edit as { from: string }).from, (e.edit as { to: string }).to])
  const plainSetup = { ...setup, events: setup.events.filter(e => e.edit.do !== 'join') }
  for (let k = 0; k < seeds; k++) { const seed = (setup.seed + k * 7919) | 0
    const a = made({ ...setup, seed }, level, false, { card: false }), b = made({ ...plainSetup, seed }, level, false, { card: false })
    const isField = (x: unknown): x is Field => !!(x as Field).species, wa = isField(a) ? a.world : a as World, wb = isField(b) ? b.world : b as World
    const sa = wa.space, sb = wb.space, P = sb.P, Wb = sb.W, at = ends.map(e => sa.index(e)).filter(n => n >= 0), dj = hops(sa, at), dl = hops(sb, at)
    const litOf = (x: World | Field, W: number) => { const v = new Float64Array(P); if (isField(x)) { for (const s of x.species) { const arr = x.of[s.name]; for (let n = 0; n < P; n++) for (let d = 0; d < Wb; d++) v[n] += arr[n * W + d] } } else { const ac = x.of.active; for (let n = 0; n < P; n++) for (let d = 0; d < Wb; d++) v[n] += ac[n * W + d] ? 1 : 0 } return v }
    const sumA = new Float64Array(P), sumB = new Float64Array(P); let reads = 0
    for (let t = 0; t <= T; t++) { if (t > 0) { a.run(1); b.run(1) }
      if (t > 8 && t < from) continue
      const la = litOf(a, sa.W), lb = litOf(b, Wb)
      if (t <= 8) { let fj = 0, fl = 0; for (let n = 0; n < P; n++) if (la[n] !== lb[n]) { fj = Math.max(fj, dj[n]); fl = Math.max(fl, dl[n]) } rows.push({ kind: 0, seed: k, tick: t, front: fj, frontLattice: fl }) }
      if (t >= from) { for (let n = 0; n < P; n++) { sumA[n] += la[n]; sumB[n] += lb[n] } reads++ } }
    for (let n = 0; n < P; n++) rows.push({ kind: 1, seed: k, n, d: dj[n], dl: dl[n], a: sumA[n] / reads, b: sumB[n] / reads })
  }
  return ran(rows, t0, level)
}
/** The aggregate difference by joined hops from the join's ends: its mean and standard error (over seeds where more than one, else over the shell's points), and the front's reads. */
export function joinedOf(m: Measured) {
  const agg = m.rows.filter(r => r.kind === 1), D = Math.max(...agg.map(r => r.d)), seeds = [...new Set(agg.map(r => r.seed))]
  const by = Array.from({ length: D + 1 }, (_, d) => { const per = seeds.map(s => { const xs = agg.filter(r => r.seed === s && r.d === d); return xs.reduce((u, r) => u + r.a - r.b, 0) / Math.max(1, xs.length) })
    const xs = seeds.length > 1 ? per : agg.filter(r => r.d === d).map(r => r.a - r.b), mu = xs.reduce((u, v) => u + v, 0) / Math.max(1, xs.length), se = xs.length > 1 ? Math.sqrt(xs.reduce((u, v) => u + (v - mu) ** 2, 0) / (xs.length - 1) / xs.length) : 0
    const base = agg.filter(r => r.d === d).reduce((u, r) => u + r.b, 0) / Math.max(1, agg.filter(r => r.d === d).length)
    return { d, mu, se, base, n: agg.filter(r => r.d === d && r.seed === seeds[0]).length } })
  const fronts = m.rows.filter(r => r.kind === 0)
  return { by, fronts, start: fronts.filter(r => r.tick === 0).map(r => r.front) }
}

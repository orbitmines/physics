/*
 * THE TWO LEVELS ARE ONE DYNAMICS, DERIVED HERE. The rays (World.ts) are the rules as written: every way holds a ray or none,
 * n(x, d) ∈ {0, 1}, and every rule is a kernel over them with its own draws. The field (Field.ts) is the same rules read off by
 * letting them happen (Reading.ts): ρ(x, d), how likely the way is lit. What is proved here is what the one is of the other:
 *
 *   1. the field is the mean of the rays, ρ = ⟨n⟩, for one pass of every rule, from a start where no way knows of another;
 *   2. what the rules then do that the field leaves out is nothing but how the ways come to know of each other - the connected
 *      correlations - and how far the levels drift apart is that, to the measured ray;
 *   3. so every theorem the field derives holds on the rays, by as much as (2) says: checked where it can be counted.
 *
 * Every number is a run on both levels of the same rules, kept in derivations/<theory>.json under `dynamics`.
 */
import { World, AS_WRITTEN, type Setup } from './World.ts'
import { Field } from './Field.ts'
import type { Theory } from '../ray/Program.ts'

const EVEN = (N: number): Setup['space'] => ({ geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] })
const stat = (v: number[]) => { const m = v.reduce((a, b) => a + b, 0) / v.length, e = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, v.length - 1) / v.length); return { m, e } }

/** What is counted after a pass: on every way, n, n·dₓ and n·(dₓ² − |d|²/3) summed, d the way's step; at the body's point, n; and the body's momentum. */
export type Seen = { name: string, rays: number, err: number, field: number }
export type Pass = { id: string, name: string, seen: Seen[] }
const SEEN = ['N', 'P_{x}', 'Q_{xx}', 'n_{S}', 'p_{x}']

/*
 * RUN: one pass of each rule alone, from a start where every way is lit on its own coin, at a chance that changes from place
 * to place and from heading to heading - ρ(x, d) = .2 + .08 sin(2πx/N) + .12 d̂ₓ - so nothing a rule could do is hidden by the
 * start being even. The rays are lit from those chances, seed by seed; the field is given the chances themselves. What begins
 * every tick (the kernels of no rule) is run first on both, as a tick would.
 */
export function onePass(theory: Theory, seeds = 48, N = 12): Pass[] {
  const setup = (seed: number): Setup => ({ theory, space: EVEN(N), events: [], readings: AS_WRITTEN, seed, start: { lit: '0' },
    sources: [{ name: 'A', points: { where: 'x * x + y * y + z * z < .5' }, bright: '.5', moves: true, mass: 50, momentum: [20, 0, 0] }] })
  const chance = (w: World, r: number) => { const s = w.space, n = Math.floor(r / s.W), d = r % s.W, u = (s.extra ? r : d) * 3, x = s.at[n * 3] / s.step * Math.SQRT2
    return .2 + .08 * Math.sin(2 * Math.PI * x / N) + .12 * s.unit[u] / 256 }
  const seen = (w: World, of: ArrayLike<number>) => { const s = w.space, W = s.W, k = w.of.source.indexOf(0); let n = 0, px = 0, q = 0, at = 0
    for (let r = 0; r < of.length; r++) { const u = (r % W) * 3, dx = s.offset[u], dd = s.offset[u] ** 2 + s.offset[u + 1] ** 2 + s.offset[u + 2] ** 2; n += of[r]; px += of[r] * dx; q += of[r] * (dx * dx - dd / 3) }
    for (let d = 0; d < W; d++) at += of[k * W + d]
    return [n / of.length, px / of.length, q / of.length, at / W, w.of.momentum[0]] }
  const begin = (x: { kernels: { rule: number, run: () => void }[] }) => { for (const k of x.kernels) if (k.rule < 0) k.run() }
  return theory.rules.map((rule, i) => {
    const runs: number[][] = []
    for (let seed = 1; seed <= seeds; seed++) {
      const w = new World(setup(seed * 7919)); begin(w); let h = seed * 2654435761 >>> 0
      const coin = () => { h = (h + 0x6D2B79F5) >>> 0; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }
      for (let r = 0; r < w.of.active.length; r++) w.of.active[r] = w.of.source[Math.floor(r / w.space.W)] < 0 && coin() < chance(w, r) ? 1 : 0
      const a = seen(w, w.of.active); w.pass = i; w.step(); const b = seen(w, w.of.active); runs.push(b.map((v, j) => v - a[j]))
    }
    const f = new Field(new World(setup(1))); begin(f)
    for (let r = 0; r < f.of.f0.length; r++) f.of.f0[r] = f.world.of.source[Math.floor(r / f.world.space.W)] < 0 ? chance(f.world, r) : 0
    const a = seen(f.world, f.of.f0); f.pass = i; f.step(); const b = seen(f.world, f.of.f0)
    return { id: rule.id, name: rule.name, seen: SEEN.map((name, j) => { const { m, e } = stat(runs.map(x => x[j])); return { name, rays: m, err: e, field: b[j] - a[j] } }) }
  })
}

/*
 * RUN: the vacuum settled on the rays, counted at every tick's start and over every pass: ρ, how often two ways facing each other
 * over an edge are both lit, what /1 takes and /2 lights - beside what the field's products say at the rays' own ρ.
 */
export type Settled = { N: number, ticks: number, rho: number, both: number, lost: number, made: number }
export function settled(theory: Theory, N = 12, ticks = 200): Settled {
  const w = new World({ theory, space: EVEN(N), sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.02' } })
  const L = w.of.active.length, s = w.space, ids = theory.rules.map(r => r.id), i1 = ids.indexOf('/1'), i2 = ids.indexOf('/2')
  w.run(80); let rho = 0, lost = 0, made = 0, both = 0
  for (let t = 0; t < ticks; t++) for (let i = 0; i < ids.length; i++) {
    if (i === 0) { const a = w.of.active; let c = 0, b = 0, m = 0; for (let r = 0; r < L; r++) { c += a[r]; const o = s.across[r]; if (o >= 0) { m++; b += a[r] & a[o] } } rho += c / L / ticks; both += b / m / ticks }
    const before = w.count('active'); w.step(); const d = (w.count('active') - before) / L
    if (i === i1) lost -= d / ticks; if (i === i2) made += d / ticks
  }
  return { N, ticks, rho, both, lost, made }
}

/*
 * RUN: a body going at p/m = q, on the rays, as sends() has it on the field (Derivation.ts): only movement, emission and transport
 * on, so nothing takes a ray it sent; what it sends from its second tick on over what it sends held, seed by seed.
 */
export type RaysSend = { q: number, v: number, sent: number, err: number }
export function raysSend(theory: Theory, q: number, seeds = 16, T = 10): RaysSend {
  const only = { ...theory, rules: theory.rules.filter(r => ['/c', '/S.1', '/S.v'].includes(r.id)) }, M = 2000
  const go = (p: number, seed: number) => { const w = new World({ theory: only, space: EVEN(24), events: [], readings: AS_WRITTEN, seed, start: { lit: '0' }, sources: [{ name: 'A', points: { where: 'x * x + y * y + z * z < .5' }, bright: '.5', moves: p !== 0, mass: M, momentum: [Math.round(p * M), 0, 0] }] })
    w.run(1); const first = w.count('active'); w.run(T); return w.count('active') - first }
  const held = stat(Array.from({ length: seeds }, (_, s) => go(0, s * 31 + 1))).m, moving = Array.from({ length: seeds }, (_, s) => go(q, s * 31 + 7) / held), { m, e } = stat(moving)
  return { q, v: q / Math.sqrt(1 + q * q), sent: m, err: e }
}

/*
 * RUN: what a full shuffle of a point's rays does that keeps how many there are and their summed step EXACTLY, as the trades of
 * the rays do (Kernel.ts `trade`): every way of lighting the point's ways, bucketed by (N, P), each bucket's mean spread. Then
 * the start onePass draws, point by point, shuffled so: the spread it comes to, beside the field's (which keeps N and P only
 * on average: every way read on its own, ρ_d = 1/(1 + e^(a + b·d))).
 */
export function shuffle(theory: Theory, N = 12, reps = 20): number | undefined {
  const w = new World({ theory, space: EVEN(N), events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' }, sources: [] }), s = w.space, W = s.W
  if (W > 24) return
  const off = Array.from({ length: W }, (_, d) => [s.offset[d * 3], s.offset[d * 3 + 1], s.offset[d * 3 + 2]]), q = off.map(o => o[0] ** 2 - (o[0] ** 2 + o[1] ** 2 + o[2] ** 2) / 3)
  const key = (n: number, x: number, y: number, z: number) => ((n * 64 + x + 32) * 64 + y + 32) * 64 + z + 32, sum = new Map<number, [number, number]>()
  for (let m = 0; m < 2 ** W; m++) { let n = 0, x = 0, y = 0, z = 0, Q = 0; for (let d = 0; d < W; d++) if (m >> d & 1) { n++; x += off[d][0]; y += off[d][1]; z += off[d][2]; Q += q[d] } const k = key(n, x, y, z), b = sum.get(k); if (b) { b[0] += Q; b[1]++ } else sum.set(k, [Q, 1]) }
  let h = 12345, dQ = 0, count = 0; const coin = () => { h = (h + 0x6D2B79F5) >>> 0; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  for (let r = 0; r < reps; r++) for (let p = 0; p < s.P; p++) { const x0 = s.at[p * 3] / s.step * Math.SQRT2; let n = 0, x = 0, y = 0, z = 0, Q0 = 0
    for (let d = 0; d < W; d++) if (coin() < .2 + .08 * Math.sin(2 * Math.PI * x0 / N) + .12 * s.unit[d * 3] / 256) { n++; x += off[d][0]; y += off[d][1]; z += off[d][2]; Q0 += q[d] }
    const b = sum.get(key(n, x, y, z))!; dQ += b[0] / b[1] - Q0; count++ }
  return dQ / count / W
}

/*
 * RUN: what crosses the cubes round one held body on the rays, a tick, as alone() counts it on the field (Derivation.ts): every
 * lit way inside a cube that steps out of it, less every one outside that steps in, counted as the tick begins. The vacuum's own
 * crossings even out over ticks and seeds; what is left is the body's.
 */
export type RaysOut = { N: number, bright: string, R: number[], outflow: number[], err: number[] }
export function raysOutflow(theory: Theory, N = 16, bright = '.4', seeds = 6, from = 40, ticks = 120): RaysOut {
  const R = [2, 3, 4, 5], per: number[][] = R.map(() => [])
  for (let seed = 1; seed <= seeds; seed++) {
    const w = new World({ theory, space: EVEN(N), sources: [{ name: 'A', points: { where: 'x * x + y * y + z * z < .5' }, bright }], events: [], readings: AS_WRITTEN, seed: seed * 101, start: { lit: '.197869' } })
    const s = w.space, W = s.W, c = s.index('0,0,0'), at = (n: number) => [0, 1, 2].map(i => Math.round((s.at[n * 3 + i] - s.at[c * 3 + i]) / s.step * Math.SQRT2)), far = (x: number[]) => Math.max(...x.map(Math.abs))
    const cells = Array.from({ length: s.P }, (_, n) => at(n)), sums = R.map(() => 0)
    w.run(from)
    for (let t = 0; t < ticks; t++) { const a = w.of.active
      for (let n = 0; n < s.P; n++) { const x = cells[n], fx = far(x); if (fx > R.at(-1)! + 1) continue
        for (let d = 0; d < W; d++) if (a[n * W + d]) { const fy = far(x.map((v, i) => v + s.offset[d * 3 + i])); R.forEach((r, k) => { if (fx <= r && fy > r) sums[k]++; else if (fx > r && fy <= r) sums[k]-- }) } }
      w.run(1) }
    R.forEach((_, k) => per[k].push(sums[k] / ticks))
  }
  return { N, bright, R, outflow: per.map(v => stat(v).m), err: per.map(v => stat(v).e) }
}

export type Levels = { pass: Pass[], settled: Settled, send: RaysSend[], shuffle?: number, out?: RaysOut }
export function levels(theory: Theory): Levels {
  return { pass: onePass(theory), settled: settled(theory), send: [.5, 1, 2].map(q => raysSend(theory, q)), shuffle: shuffle(theory), out: raysOutflow(theory) }
}

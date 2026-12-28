// Numbers out of a run, for whoever would rather have those than a picture. The same for a page, a script and a model.
import { World, type Setup } from '../physics/World.ts'
import { Field } from '../physics/Field.ts'
import { deviceOf, made, release } from '../physics/Card.ts'
import type { Level } from './Session.ts'
import type { Space } from '../physics/Space.ts'

export type Ask = { /** On the field on the processor: after the first tick, every nonzero real moved one ulp (alternately up and down) - the field's own chaos, read against the unmoved run. */ nudge?: boolean, /** Ticks run before the first read (the fold sector settles in ~30, critic W33): what is read starts there. */ settle?: number, /** Every tick's row too (`series`), run by run: on the processor only, as the card hands a run back whole (its runs are the processor's to the bit: a replay on the processor gives them); `false` to skip. */ full?: boolean, /** The row quantities the law's judge reads: only these must have settled (the plateau check). Where left out, how much is lit, and each sign's sum where signs are carried: never what the judge does not read (G's space grows ~0.8 a point a tick, research §10.47, and is no judge's). */ reads?: string[], /** The field on the graphics card (physics/Card.ts made): `field` wherever it can, `false` never (a law that must stay on the processor); left out, where it is large and the card is this job's */ card?: 'field' | false, ticks: number, /** Detectors: at each of these points (`x,y,z`; `x,y,z@w` for its way w alone, one slot; `x,y,z@6+7` for ways 6 and 7 together: on EVEN24 the two parallel +x slots, one whole mode), every tick, how many of its ways are lit (a click each): what two detectors see, for g²(τ) (`clicks`, run by run). */ clicks?: string[], every?: number, level?: 'rays' | 'field', /** How many runs with other draws are averaged, and spread over. */ seeds?: number, /** Shells around a point: `true` for the middle, or where. */ around?: string | true, /** From which tick the shells are averaged. */ from?: number, /** The shells' averaging split in this many windows one after the other, each given (`windows`): whether what crosses them has settled. */ windows?: number, /** Each body's place and pull (momentum + push), every `every` ticks (`track`). */ track?: boolean,/** The space cut in cubes this many steps wide, and how much is lit in each at the last tick (`cells`): whether the vacuum is the same everywhere. */ cells?: number, /** Each sign's sum apart (`polarity+`, `polarity-`, `charge+`, `charge-`): a sum kept is only a test where both signs come and go. */ signs?: boolean, /** The field's bodies take in only what they are sent (Field's `sent`: what Newton's G is read on). */ sent?: boolean }
export type Row = Record<string, number>
export type Measured = { /** Ask.full: every tick's row, run by run (on the processor) */ series?: Row[][], /** Ask.clicks: per run, per detector, the lit ways at it each tick from the first */ clicks?: number[][][], ticks: number, points: number, ways: number, level: 'rays' | 'field', /** where it ran (physics/Card.ts made): the processor, or the graphics card */ device?: 'cpu' | 'card', /** a field run on the card, checked against the processor: the same world run CROSS ticks on both, the share of its reals the same to the bit and the largest difference */ cross?: { ticks: number, same: number, far: number, used?: false }, rows: Row[], shells?: Row[], bodies: { source: number, points: number, at: number[], momentum: number[] }[], hash?: number, seconds: number, runs: number, /** what was checked of these numbers before they were given (above) */ checks?: Check[], /** what crossed each shell outward, window by window (Ask.windows): r and out·points */ windows?: { r: number, flux: number }[][], /** where the shells are round, as the space places it */ centre?: number[], /** Ask.cells: the lit share of every cube at the last tick, run by run one after the other, and how many ways each holds */ cells?: { lit: number, ways: number }[], /** Ask.track: per look, the tick and each body's place (its points' middle) and pull (momentum + push) */ track?: { tick: number, at: number[][], pull: number[][] }[], /** how long a step is in the numbers of `at`: a ray's way in one tick */ step?: number }
const centre = (s: Space) => { let best = -1, d = Infinity; for (let n = 0; n < s.P; n++) { const r = Math.hypot(...s.key(n).split(',').map(Number)); if (r < d) { d = r; best = n } } return best }
const round = (x: number) => Number.isFinite(x) ? +x.toPrecision(6) : 0

/**
 * Where measurements are kept to go on from (`memo`, set by the laws' worker): a law's test is several runs, and a worker stopped
 * half way (a machine restarted) takes up the runs it had done instead of running them again. Keyed by all a run depends on;
 * only runs of a minute or more are kept. A run taken up so keeps no last state (`keepStates`).
 */
/** How many ticks a field on the card is run on the processor beside it, to check it (`cross`). */
const CROSS = 20
/** The card is used where its first CROSS ticks keep at least this share of the reals to the bit, and none further off than this of itself (or of 1). */
const CROSS_SAME = .5, CROSS_FAR = 2 ** -16
/** Measurements this process checked on the card and ran on the processor instead (a run's meta keeps it: Runs.ts `fellBack`). */
export const crossed = { checked: 0, fellBack: 0 }
let memo: { get: (key: string) => Measured | undefined, set: (key: string, m: Measured) => void, key: (setup: Setup, ask: Ask) => string } | null = null
export function memoize(m: typeof memo) { memo = m }
export function measure(setup: Setup, ask: Ask, until = Infinity): Measured {
  const k = memo ? memo.key(setup, ask) : '', had = k ? memo!.get(k) : undefined; if (had) return had
  const t = performance.now(), m = measureRun(setup, ask, until); if (k && performance.now() - t > 60_000) memo!.set(k, m); return m
}
function measureRun(setup: Setup, ask: Ask, until: number): Measured {
  const started = performance.now(), seeds = Math.max(1, Math.min(200, Math.round(ask.seeds ?? 1))), level = ask.level ?? 'rays', runs = level === 'field' ? 1 : seeds, ticks = Math.max(0, Math.min(1e6, Math.round(ask.ticks))), every = Math.max(1, Math.round(ask.every ?? Math.max(1, ticks / 40))), from = ask.from ?? Math.floor(ticks / 2)
  const nw = Math.max(1, Math.round(ask.windows ?? 1)), wins: Map<number, { r: number, points: number, out: number, looks: Set<number> }>[] = []
  const clicks: number[][][] = []
  const series: Row[][] = []
  let cross: Measured['cross'], noCard = false
  const all: Row[][] = [], shells = new Map<number, Row>(); let looked = 0, last!: World, lastField: Field | undefined, track: NonNullable<Measured['track']> = [], cells: NonNullable<Measured['cells']> = []
  let before: World | Field | undefined
  for (let k = 0; k < runs; k++) {
    if (before) release(before)
    let what = made({ ...setup, seed: (setup.seed + k * 7919) | 0 }, level, !!ask.sent, { card: noCard ? false : ask.card })
    // THE CROSS-CHECK, the same for every theory. A field on the card is worked out in double-floats, the processor's but for the last
    // bit of a few numbers: the first run of each measurement runs the same world its first ticks on both and says how near (kept with
    // what is measured). Where they are not that near - most reals to the bit, none further than 2^-16 of itself (or of 1) - the card
    // is not used for this measurement: it runs on the processor, and says so (`cross.used: false`).
    if (k === 0 && what instanceof Field && deviceOf(what) === 'card') { const T = Math.min(ticks, CROSS), a = made({ ...setup, seed: setup.seed | 0 }, 'field', !!ask.sent, { card: 'field' }) as Field, b = made({ ...setup, seed: setup.seed | 0 }, 'field', !!ask.sent, { card: false }) as Field
      a.run(T); b.run(T); const x = a.reals, y = b.reals; let same = 0, far = 0, worse = 0; for (let i = 0; i < y.length; i++) { if (Object.is(x[i], y[i])) same++; else { const d = Math.abs(x[i] - y[i]); far = Math.max(far, d); worse = Math.max(worse, d / Math.max(1, Math.abs(y[i]))) } }
      const near = same / Math.max(1, y.length) >= CROSS_SAME && worse <= CROSS_FAR; crossed.checked++; if (!near) crossed.fellBack++
      cross = { ticks: T, same: round(same / Math.max(1, y.length)), far: round(far), ...(near ? {} : { used: false }) }; release(a)
      if (!near) { noCard = true; release(what); what = made({ ...setup, seed: (setup.seed + k * 7919) | 0 }, level, !!ask.sent, { card: false }) } }
    const world = what instanceof Field ? what.world : what, { P, W, at, unit, extra, step } = world.space, rows: Row[] = []; last = world; lastField = what instanceof Field ? what : undefined
    const middle = typeof ask.around === 'string' ? world.space.index(ask.around) : -1, o = middle >= 0 ? [...at.subarray(middle * 3, middle * 3 + 3)] : [0, 0, 0]; if (typeof ask.around === 'string' && middle < 0) throw new Error(`There is no point ${ask.around}`)
    const lit = (r: number, sign?: 'polarity' | 'charge') => { if (what instanceof Field) { let a = 0; for (const s of what.species) a += what.of[s.name][r] * (sign ? s.kind[sign] ?? 0 : 1); return a } return world.of.active[r] * (sign ? world.of[sign]?.[r] ?? 0 : 1) }
    const folds = what instanceof Field ? what.of.held : world.of.folds, field = (f: string) => setup.theory.carried.includes(f)
    const row = (): Row => {
      let a = 0, p = 0, q = 0, f = 0, gone = 0, space = 0; for (let r = 0; r < P * W; r++) { a += lit(r); if (field('polarity')) p += lit(r, 'polarity'); if (field('charge')) q += lit(r, 'charge'); f += folds[r] }
      let away = 0, free = 0; for (let n = 0; n < P; n++) { if (world.of.into[n] >= 0) gone++; space += what instanceof Field ? what.of.space[n] : world.of.into[n] < 0 ? world.of.density[n] : 0; if (what instanceof Field && world.of.source[n] < 0) { away += what.of.away[n]; free++ } }
      // how much of space stands, unfolded: the rays' points not folded into another; the field's share 1 − away (Field.ts `_away`)
      const standing = what instanceof Field ? 1 - away / Math.max(1, free) : 1 - gone / P
      const parts: Row = {}; if (ask.signs) for (const k of ['polarity', 'charge'] as const) if (field(k)) { let up = 0, down = 0; for (let r = 0; r < P * W; r++) { const v = lit(r, k); if (v > 0) up += v; else down -= v } parts[`${k}+`] = round(up / P / W); parts[`${k}-`] = round(down / P / W) }
      return { ...parts, tick: what.tick, lit: round(a / P / W), ...(field('polarity') ? { polarity: round(p / P / W) } : {}), ...(field('charge') ? { charge: round(q / P / W) } : {}), folds: round(f / P), ...(what instanceof Field ? {} : { folded: round(gone / P) }), standing: round(standing), space: round(space / P) }
    }
    const look = () => { const S = setup.sources.length, at3 = Array.from({ length: S }, () => [0, 0, 0, 0]); for (let n = 0; n < P; n++) { const b = world.of.source[n]; if (b >= 0 && b < S) { for (let i = 0; i < 3; i++) at3[b][i] += at[n * 3 + i]; at3[b][3]++ } }
      const f = what instanceof Field ? what.of : undefined
      return { tick: what.tick, at: at3.map(a => a.slice(0, 3).map(x => round(x / Math.max(1, a[3])))), pull: at3.map((_, b) => [0, 1, 2].map(i => world.of.momentum[b * 3 + i] + (f?.push?.[b * 3 + i] ?? 0) + (f?.pushl?.[b * 3 + i] ?? 0))) } }
    const dets = (ask.clicks ?? []).map(spec => { const [key, way] = spec.split('@'), n = world.space.index(key); if (n < 0) throw new Error(`There is no point ${key}`); return { n, ways: way === undefined ? [] : way.split('+').map(Number) } }), run: number[][] = dets.map(() => [])
    const click = () => dets.forEach(({ n, ways }, d) => { let c = 0; if (ways.length) for (const w of ways) c += lit(n * W + w); else for (let w = 0; w < W; w++) c += lit(n * W + w); run[d].push(round(c)) })
    const full = ask.full !== false && deviceOf(what) === 'cpu', each: Row[] = []
        if (ask.settle) what.run(Math.max(0, Math.round(ask.settle)))
        rows.push(row()); if (ask.track && k === 0) track.push(look()); click(); if (full) each.push(row())
        if (ask.nudge && what instanceof Field && deviceOf(what) === 'cpu') { what.run(1); const u = new Uint32Array(what.reals.buffer, what.reals.byteOffset, what.reals.length); for (let i = 0; i < u.length; i++) if (what.reals[i] !== 0 && Number.isFinite(what.reals[i])) u[i] += i % 2 ? 1 : -1 }
    while (what.tick < ticks) {
      if (performance.now() - started > until) throw new Error(`This takes longer than ${Math.round(until / 1000)} seconds: fewer ticks, fewer points, or fewer runs`)
      // as many ticks at once as nothing is read between (on the graphics card each run comes back whole, physics/Card.ts)
      what.run(full || dets.length || ask.around && what.tick >= from ? 1 : Math.max(1, Math.min(ticks - what.tick, every - what.tick % every, ask.around ? from - what.tick : Infinity))); if (what.tick % every === 0 || what.tick === ticks) { rows.push(row()); if (ask.track && k === 0) track.push(look()) }
      if (dets.length) click()
      if (full) each.push(what.tick % every === 0 || what.tick === ticks ? rows[rows.length - 1] : row())
      if (ask.around && what.tick > from) {
        looked++
        for (let n = 0; n < P; n++) {
          const d = [0, 1, 2].map(i => at[n * 3 + i] - o[i]), R = Math.hypot(...d), shell = Math.round(R / step), s = shells.get(shell) ?? { r: 0, points: 0, lit: 0, out: 0, polarity: 0, charge: 0, folds: 0 }; let a = 0, out = 0, p = 0, q = 0, f = 0
          for (let w = 0; w < W; w++) { const r = n * W + w, v = lit(r); a += v; f += folds[r]; if (v && R) { const u = (extra ? r : w) * 3; out += v * (unit[u] * d[0] + unit[u + 1] * d[1] + unit[u + 2] * d[2]) / 256 / R } if (v) { if (field('polarity')) p += lit(r, 'polarity'); if (field('charge')) q += lit(r, 'charge') } }
          s.r += R; s.points++; s.lit += a / W; s.out += out / W; s.polarity += p / W; s.charge += q / W; s.folds += f; shells.set(shell, s)
          if (nw > 1) { const k = Math.min(nw - 1, Math.floor((what.tick - from - 1) * nw / Math.max(1, ticks - from))), m = (wins[k] ??= new Map()), x = m.get(shell) ?? { r: 0, points: 0, out: 0, looks: new Set<number>() }; x.r += R; x.points++; x.out += out / W; x.looks.add(what.tick); m.set(shell, x) }
        }
      }
    }
    if (ask.cells) { const k = ask.cells * step, cs = new Map<string, { a: number, n: number }>(); for (let n = 0; n < P; n++) { const c = [0, 1, 2].map(i => Math.floor(at[n * 3 + i] / k)).join(','), x = cs.get(c) ?? { a: 0, n: 0 }; for (let w = 0; w < W; w++) x.a += lit(n * W + w); x.n += W; cs.set(c, x) }
      for (const x of cs.values()) if (x.n >= W * 4) cells.push({ lit: round(x.a / x.n), ways: x.n }) }
    if (dets.length) clicks.push(run)
    if (full) series.push(each)
    keep(setup, k, what); before = what
    all.push(rows)
  }
  const rows = all[0].map((first, i) => Object.fromEntries(Object.keys(first).flatMap(k => { const xs = all.map(r => r[i][k]), mean = xs.reduce((a, x) => a + x, 0) / runs; return k === 'tick' || runs === 1 ? [[k, first[k]]] : [[k, round(mean)], [`${k}±`, round(Math.sqrt(xs.reduce((a, x) => a + (x - mean) ** 2, 0) / (runs - 1) / runs))]] })))
  const { P, W, at } = last.space, bodies = setup.sources.map((_, s) => { const here = [...Array(P).keys()].filter(n => last.of.source[n] === s); return { source: s, points: here.length, at: [0, 1, 2].map(i => round(here.reduce((a, n) => a + at[n * 3 + i], 0) / Math.max(1, here.length))), momentum: [0, 1, 2].map(i => last.of.momentum[s * 3 + i] + round(lastField?.of.push?.[s * 3 + i] ?? 0)) } })
  const lits = rows.map(r => r.lit), around = typeof ask.around === 'string' ? last.space.index(ask.around) : ask.around ? centre(last.space) : -1
  const asked = setup.sources.flatMap(s => s.points.at ?? []).concat(typeof ask.around === 'string' ? [ask.around] : [])
  // settled: the quantities the judge reads (Ask.reads), each - not the rows it never looks at
  const signed = (k: string) => k === 'polarity' || k === 'charge'
  const read = new Set(ask.reads ?? ['lit', 'polarity', 'charge'])
  const moving = Object.keys(rows[0] ?? {}).filter(k => k !== 'tick' && !k.endsWith('±') && read.has(k)).map(k => [k, plateau(rows.map(r => r[k]), signed(k) ? { scale: lits } : {})] as const).filter(([, c]) => !c.ok)
  const settled: Check = moving.length ? { name: 'plateau', ok: false, says: moving.map(([k, c]) => `${k} ${c.says}`).join('; '), value: moving[0][1].value } : { ...plateau(lits), says: `what the judge reads settled (${[...read].filter(k => k in (rows[0] ?? {})).join(', ') || 'lit'}): ${plateau(lits).says.replace(/^settled: /, '')}` }
  // the fold sector: how much of space stands must have settled too, whatever the judge reads (a lit-settled start begins it at 1)
  const stands = rows.map(r => r.standing).filter(x => x !== undefined), foldsC: Check = stands.length ? { ...plateau(stands, { tolerance: .02 }), name: 'folds' } : { name: 'folds', ok: null, says: 'no standing read' }
  foldsC.says = `the share of space standing, ${foldsC.says}`
  const checks: Check[] = [settled, foldsC,
    // every place read: the shells' centre and each tracked body at each look (its nearest point); the shells themselves are each
    // checked by the judge that reads them (`reach`), as only it knows which it reads
    (() => { const read = [...(around >= 0 ? [around] : []), ...track.flatMap(l => l.at.map(p => nearest(last.space, p)).filter(n => n >= 0))]
      return read.length ? edges(last.space, [...new Set(read)], {}) : { name: 'edges', ok: null, says: 'no place read' } as Check })(),
    asked.length ? matched(last.space, asked) : { name: 'matched', ok: null, says: 'nothing asked by place' },
    // the field's forms of the trades readings stand in a share for the rays' relaxing, not yet derived (the refraction audit): under
    // 'one a point' the rays spread headings 1.4 times what the field does, enough to turn theorems. Not to be read as the rule's.
    ...(level === 'field' && setup.readings.trades && setup.readings.trades !== 'every match' ? [{ name: 'form', ok: false, says: `field form approximate: under /t ${setup.readings.trades} the field stands in a share for the rays' relaxing (the rays spread headings 1.4 times as much under 'one a point'); read it on the rays` } as Check] : []),
    runs > 1 ? floor(lits.at(-1) ?? 0, { seeds: all.map(r => r.at(-1)!.lit) }) : { name: 'floor', ok: null, says: level === 'field' ? 'the field draws nothing: a floor is a mirror read' : 'one run: no seed spread' }]
  const out: Measured = {
    ...(around >= 0 ? { centre: [0, 1, 2].map(i => last.space.drawn[around * 3 + i]) } : {}), checks, ticks, points: P, ways: W, level, device: deviceOf(lastField ?? last), rows, bodies, runs, seconds: round((performance.now() - started) / 1000), ...(level === 'rays' && runs === 1 ? { hash: last.hash() } : {}),
    ...(cross ? { cross } : {}), ...(ask.track ? { track, step: last.space.step } : {}), ...(ask.clicks?.length ? { clicks } : {}), ...(series.length ? { series } : {}), ...(ask.cells ? { cells } : {}),
    ...(nw > 1 ? { windows: wins.map(m => [...m.entries()].sort((a, b) => a[0] - b[0]).map(([, x]) => ({ r: round(x.r / x.points), flux: round(x.out / x.looks.size) }))) } : {}),
    ...(ask.around ? { shells: [...shells.entries()].sort((a, b) => a[0] - b[0]).map(([, s]) => ({ r: round(s.r / s.points), points: Math.round(s.points / Math.max(1, looked)), lit: round(s.lit / s.points), out: round(s.out / s.points), ...(setup.theory.carried.includes('polarity') ? { polarity: round(s.polarity / s.points) } : {}), ...(setup.theory.carried.includes('charge') ? { charge: round(s.charge / s.points) } : {}), folds: round(s.folds / s.points) })) } : {}),
  }
  if (before) release(before)
  return out
}
// ---- The checks every reading goes through ----
// A number read off a run is said only with these beside it. Each is a flag: passed, failed (and why), or not asked of this reading
// (null, with why not). `checked` puts a value and its checks together, and what it says lists every check that failed: no verdict
// can be read off a failed check unlabelled.
/** Ask.nudge is read (the chaos check, session/Laws.ts, runs only where it is). */
export const NUDGES = true
export type CheckName = 'chaos' | 'folds' | 'plateau' | 'edges' | 'active' | 'matched' | 'identity' | 'twin' | 'floor' | 'form' | 'calibrated'
export type Check = { name: CheckName, ok: boolean | null, says: string, value?: number }
export type Checked<T> = { value: T, checks: Check[], ok: boolean, failed: CheckName[], says: string }
const fmt = (x: number) => Number.isFinite(x) ? String(+x.toPrecision(3)) : String(x)
export const SAYS_CHECK: Record<CheckName, string> = { chaos: 'outside its own chaos', folds: 'the folds settled', plateau: 'settled', edges: 'far from the ends', active: 'the switch acts', matched: 'on the points asked', identity: 'rays followed', twin: 'against its twin', floor: 'above the noise', calibrated: 'the kit reads a known answer right', form: 'the field form is faithful'}
export function checked<T>(value: T, checks: Check[]): Checked<T> {
  const failed = checks.filter(c => c.ok === false).map(c => c.name), ok = failed.length === 0
  const v = typeof value === 'number' ? fmt(value) : JSON.stringify(value)
  return { value, checks, ok, failed, says: ok ? v : `${v} (unchecked: ${checks.filter(c => c.ok === false).map(c => c.says).join('; ')})` }
}
/** At a plateau: the mean of the last `window` reads moved less than `tolerance` (of the series' size) from the window before. */
/**
 * At a plateau: the mean of the last `window` reads moved less than `tolerance` of the quantity's size from the window before, or
 * by no more than 3 standard errors of the two windows' means (a quantity that only fluctuates is settled however small it is).
 * `scale`: the size a signed quantity is measured against (its gross, or how much is lit), not its own mean: a sum that sits at
 * zero has no size of its own, and against it every fluctuation would read as a fall (research/test-audit.md, kit finding 1).
 */
export function plateau(series: number[], { window = Math.max(2, Math.floor(series.length / 4)), tolerance = .01, scale }: { window?: number, tolerance?: number, scale?: number[] } = {}): Check {
  if (series.length < 2 * window) return { name: 'plateau', ok: false, says: `only ${series.length} reads: too few to tell a plateau (${2 * window} wanted)` }
  const mean = (xs: number[]) => xs.reduce((a, x) => a + x, 0) / xs.length, A = series.slice(-2 * window, -window), B = series.slice(-window), last = mean(B), before = mean(A)
  // the scatter about a straight line through both windows, not about each window's mean: a steady climb is no scatter
  const xs = series.slice(-2 * window), n2 = xs.length, mx = (n2 - 1) / 2, my = mean(xs), sxx = xs.reduce((a, _, i) => a + (i - mx) ** 2, 0), slope = xs.reduce((a, y, i) => a + (i - mx) * (y - my), 0) / sxx
  const resid = Math.sqrt(xs.reduce((a, y, i) => a + (y - my - slope * (i - mx)) ** 2, 0) / Math.max(1, n2 - 2)), se = resid * Math.sqrt(2 / window)
  const size = Math.max(1e-12, ...(scale ?? series).slice(-2 * window).map(Math.abs)), moved = (last - before) / size
  if (Math.abs(last - before) <= 3 * se && se > 0 && Math.abs(moved) >= tolerance) return { name: 'plateau', ok: true, says: `settled: the last ${window} reads moved ${fmt(moved * 100)}%, within 3 standard errors of the windows' means`, value: moved }
  return Math.abs(moved) < tolerance ? { name: 'plateau', ok: true, says: `settled: the last ${window} reads moved ${fmt(moved * 100)}%`, value: moved }
    : { name: 'plateau', ok: false, says: `still ${moved > 0 ? 'rising' : 'falling'}: ${fmt(moved * 100)}% over the last ${window} reads`, value: moved }
}
/** The point nearest a place. */
export function nearest(space: Space, p: number[]) { let best = -1, d = Infinity; for (let n = 0; n < space.P; n++) { const q = space.at.subarray(n * 3, n * 3 + 3), e = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; if (e < d) { d = e; best = n } } return best }
/**
 * How far a whole shell of radius R round `centre` reaches from the box's open ends, in units of place: the least, over each open
 * axis, of the room each side leaves beyond R. The box is the real one: an even box N spans -N/2 .. N/2 - 1, so its middle is half a
 * unit off the origin, and each side is counted on its own.
 */
export function reach(space: Space, centre: number[], R: number) {
  const b = box(space); let room = Infinity
  for (let i = 0; i < b.D; i++) if (b.ends[i] === 'open') room = Math.min(room, centre[i] - R - b.low[i], b.high[i] - centre[i] - R)
  return room
}
type Box = { low: number[], high: number[], ends: string[], D: number }
function box(space: Space): Box {
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity]
  for (let n = 0; n < space.P; n++) space.key(n).split(',').map(Number).forEach((c, i) => { if (c < low[i]) low[i] = c; if (c > high[i]) high[i] = c })
  return { low, high, ends: space.setup.ends, D: space.D }
}
/** How far every read point is from the box's ends, in steps of the lattice, and where the box wraps, how near the source's nearest
 * image is: a read needs `margin` steps to an open end, and the source's image at least twice as far as the source itself. */
export function edges(space: Space, read: number[], { from, margin = 4 }: { from?: number, margin?: number } = {}): Check {
  const b = box(space), c = (n: number) => space.key(n).split(',').map(Number), src = from !== undefined ? c(from) : undefined
  let nearEnd = Infinity, worst = Infinity; const wraps: number[] = []
  for (let i = 0; i < b.D; i++) if (b.ends[i] === 'closed' || b.ends[i] === 'twisted') wraps.push(i)
  for (const n of read) { const p = c(n)
    for (let i = 0; i < b.D; i++) if (!wraps.includes(i)) nearEnd = Math.min(nearEnd, p[i] - b.low[i], b.high[i] - p[i])
    if (src && wraps.length) { const direct = Math.hypot(...p.map((x, i) => x - src[i])); if (direct > 0) for (const i of wraps) { const L = b.high[i] - b.low[i] + 1, d = [...p.map((x, k) => x - src[k])]; d[i] = L - Math.abs(d[i]); worst = Math.min(worst, Math.hypot(...d) / direct) } } }
  const wrap = wraps.length ? `wraps on ${wraps.map(i => 'xyz'[i]).join('')}${src ? `, nearest image ${fmt(worst)}× as far as the source` : ''}` : 'no axis wraps'
  const ok = nearEnd >= margin && (!src || !wraps.length || worst >= 2)
  const mid = b.low.map((l, i) => (l + b.high[i]) / 2), off = Math.max(...mid.map(Math.abs))
  return { name: 'edges', ok, says: `${read.length} place${read.length === 1 ? '' : 's'} read, the nearest ${Number.isFinite(nearEnd) ? `${fmt(nearEnd)} steps from an open end` : 'with no open end'} (${margin} wanted); ${wrap}${off ? `; the box's middle is ${fmt(off)} off the origin (each side counted alone)` : ''}`, value: nearEnd }
}
/** The reading or rule under test acts: the result differs when it is switched (a switch that does nothing can't pass). */
export function active(on: number | string, off: number | string, { tolerance = 0, what = 'the switch' } = {}): Check {
  const same = typeof on === 'number' && typeof off === 'number' ? Math.abs(on - off) <= tolerance * Math.max(Math.abs(on), Math.abs(off), 1e-300) : on === off
  return { name: 'active', ok: !same, says: same ? `${what} changes nothing: ${on} either way` : `${what} acts: ${on} against ${off}` }
}
/** Sources and probes sit exactly on points: each place asked for (`x,y,z` as the space's keys) is a point of the space. */
export function matched(space: Space, keys: string[]): Check {
  const off = keys.filter(k => space.index(k) < 0)
  return { name: 'matched', ok: off.length === 0, says: off.length ? `${off.length} of ${keys.length} places are no point (they vanish silently): ${off.slice(0, 4).join(' ')}` : `all ${keys.length} places are points` }
}
/** Where tags are used, the rays are followed by identity through the trades (World `follow`), not by a nearest-heading guess. */
export function identity(world: World, tagged: boolean): Check {
  if (!tagged) return { name: 'identity', ok: null, says: 'no tags' }
  const on = !!world.setup.follow && !!world.of.follow
  return { name: 'identity', ok: on, says: on ? 'tags follow their rays through /t' : 'tags are used, but the rays are not followed through /t (World follow)' }
}
/** A difference read against a twin: the same seed, space and rules, and only what is asked differs. */
export function twin(a: Setup, b: Setup, differ: (keyof Setup)[] = ['sources']): Check {
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])] as (keyof Setup)[], differs = keys.filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]))
  const extra = differs.filter(k => !differ.includes(k))
  return { name: 'twin', ok: a.seed === b.seed && extra.length === 0, says: extra.length ? `the twin differs in ${extra.join(', ')} too` : `the same seed and setup, only ${differs.join(', ') || 'nothing'} differs` }
}
/** The noise floor: a value is read only where it stands `k` floors above it. The floor is the seeds' spread (standard error), or on the
 * field, where nothing is drawn, the difference between reads that symmetry says are equal. */
export function floor(value: number, { seeds, mirror, k = 3 }: { seeds?: number[], mirror?: [number, number][], k?: number }): Check {
  let f: number | undefined, how = ''
  if (seeds && seeds.length > 1) { const m = seeds.reduce((a, x) => a + x, 0) / seeds.length; f = Math.sqrt(seeds.reduce((a, x) => a + (x - m) ** 2, 0) / (seeds.length - 1) / seeds.length); how = `${seeds.length} seeds' spread` }
  else if (mirror?.length) { f = Math.sqrt(mirror.reduce((a, [x, y]) => a + (x - y) ** 2, 0) / mirror.length); how = `${mirror.length} mirror pairs` }
  if (f === undefined) return { name: 'floor', ok: false, says: 'no floor: one seed and no mirror reads' }
  const ok = Math.abs(value) >= k * f
  return { name: 'floor', ok, says: `${ok ? '' : 'within the noise: '}${fmt(value)} against a floor of ${fmt(f)} (${how}, ${k} wanted)`, value: f }
}
export const csv = (rows: Row[]) => rows.length ? `${Object.keys(rows[0]).join(',')}\n${rows.map(r => Object.values(r).join(',')).join('\n')}\n` : ''
export type { Level }
/**
 * Each run's last state, for whoever keeps results (server/laws.worker.ts): a long run can be continued or read again without being
 * run again. Off unless asked (`keepStates(true)`); `takeStates` hands what was kept and forgets it.
 */
type Kept = { setup: Omit<Setup, 'theory'>, run: number, tick: number, pass: number, state: Int32Array, reals?: Float64Array | Float32Array }
let keeping = false, kept: Kept[] = [], sink: ((k: Kept) => void) | undefined
/** `true`: each last state kept here until taken; a function: each handed to it as it comes (a world of 48³ holds ~1 GB: a measurement
 * of fifteen worlds held whole is more than the computer has, so the laws' worker writes each away at once). */
export function keepStates(on: boolean | ((k: Kept) => void)) { keeping = !!on; sink = typeof on === 'function' ? on : undefined; kept = [] }
export function takeStates(): Kept[] { const k = kept; kept = []; return k }
function keep(setup: Setup, run: number, what: World | Field) {
  if (!keeping) return; const { theory: _, ...rest } = setup, s = what.save() as { tick: number, pass: number, state: Int32Array, reals?: Float64Array | Float32Array }
  const k: Kept = { setup: rest, run, tick: s.tick, pass: s.pass, state: s.state, ...(s.reals ? { reals: s.reals } : {}) }; if (sink) sink(k); else kept.push(k)
}

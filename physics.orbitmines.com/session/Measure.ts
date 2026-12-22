// Numbers out of a run, for whoever would rather have those than a picture. The same for a page, a script and a model.
import { World, type Setup } from '../physics/World.ts'
import { Field } from '../physics/Field.ts'
import type { Level } from './Session.ts'

export type Ask = { ticks: number, every?: number, level?: 'rays' | 'field', /** How many runs with other draws are averaged, and spread over. */ seeds?: number, /** Shells around a point: `true` for the middle, or where. */ around?: string | true, /** From which tick the shells are averaged. */ from?: number }
export type Row = Record<string, number>
export type Measured = { ticks: number, points: number, ways: number, level: 'rays' | 'field', rows: Row[], shells?: Row[], bodies: { source: number, points: number, at: number[], momentum: number[] }[], hash?: number, seconds: number, runs: number }
const round = (x: number) => Number.isFinite(x) ? +x.toPrecision(6) : 0

export function measure(setup: Setup, ask: Ask, until = Infinity): Measured {
  const started = performance.now(), seeds = Math.max(1, Math.min(200, Math.round(ask.seeds ?? 1))), level = ask.level ?? 'rays', runs = level === 'field' ? 1 : seeds, ticks = Math.max(0, Math.min(1e6, Math.round(ask.ticks))), every = Math.max(1, Math.round(ask.every ?? Math.max(1, ticks / 40))), from = ask.from ?? Math.floor(ticks / 2)
  const all: Row[][] = [], shells = new Map<number, Row>(); let looked = 0, last!: World, lastField: Field | undefined
  for (let k = 0; k < runs; k++) {
    const world = new World({ ...setup, seed: (setup.seed + k * 7919) | 0 }), what = level === 'field' ? new Field(world) : world, { P, W, at, unit, extra, step } = world.space, rows: Row[] = []; last = world; lastField = what instanceof Field ? what : undefined
    const middle = typeof ask.around === 'string' ? world.space.index(ask.around) : -1, o = middle >= 0 ? [...at.subarray(middle * 3, middle * 3 + 3)] : [0, 0, 0]; if (typeof ask.around === 'string' && middle < 0) throw new Error(`There is no point ${ask.around}`)
    const lit = (r: number, sign?: 'polarity' | 'charge') => { if (what instanceof Field) { let a = 0; for (const s of what.species) a += what.of[s.name][r] * (sign ? s.kind[sign] ?? 0 : 1); return a } return world.of.active[r] * (sign ? world.of[sign]?.[r] ?? 0 : 1) }
    const folds = what instanceof Field ? what.of.held : world.of.folds, field = (f: string) => setup.theory.carried.includes(f)
    const row = (): Row => {
      let a = 0, p = 0, q = 0, f = 0, gone = 0, space = 0; for (let r = 0; r < P * W; r++) { a += lit(r); if (field('polarity')) p += lit(r, 'polarity'); if (field('charge')) q += lit(r, 'charge'); f += folds[r] }
      for (let n = 0; n < P; n++) { if (world.of.into[n] >= 0) gone++; space += what instanceof Field ? what.of.space[n] : world.of.into[n] < 0 ? world.of.density[n] : 0 }
      return { tick: what.tick, lit: round(a / P / W), ...(field('polarity') ? { polarity: round(p / P / W) } : {}), ...(field('charge') ? { charge: round(q / P / W) } : {}), folds: round(f / P), ...(what instanceof Field ? {} : { folded: round(gone / P) }), space: round(space / P) }
    }
    rows.push(row())
    while (what.tick < ticks) {
      if (performance.now() - started > until) throw new Error(`This takes longer than ${Math.round(until / 1000)} seconds: fewer ticks, fewer points, or fewer runs`)
      what.run(1); if (what.tick % every === 0 || what.tick === ticks) rows.push(row())
      if (ask.around && what.tick > from) {
        looked++
        for (let n = 0; n < P; n++) {
          const d = [0, 1, 2].map(i => at[n * 3 + i] - o[i]), R = Math.hypot(...d), shell = Math.round(R / step), s = shells.get(shell) ?? { r: 0, points: 0, lit: 0, out: 0, polarity: 0, charge: 0, folds: 0 }; let a = 0, out = 0, p = 0, q = 0, f = 0
          for (let w = 0; w < W; w++) { const r = n * W + w, v = lit(r); a += v; f += folds[r]; if (v && R) { const u = (extra ? r : w) * 3; out += v * (unit[u] * d[0] + unit[u + 1] * d[1] + unit[u + 2] * d[2]) / 256 / R } if (v) { if (field('polarity')) p += lit(r, 'polarity'); if (field('charge')) q += lit(r, 'charge') } }
          s.r += R; s.points++; s.lit += a / W; s.out += out / W; s.polarity += p / W; s.charge += q / W; s.folds += f; shells.set(shell, s)
        }
      }
    }
    all.push(rows)
  }
  const rows = all[0].map((first, i) => Object.fromEntries(Object.keys(first).flatMap(k => { const xs = all.map(r => r[i][k]), mean = xs.reduce((a, x) => a + x, 0) / runs; return k === 'tick' || runs === 1 ? [[k, first[k]]] : [[k, round(mean)], [`${k}±`, round(Math.sqrt(xs.reduce((a, x) => a + (x - mean) ** 2, 0) / (runs - 1) / runs))]] })))
  const { P, W, at } = last.space, bodies = setup.sources.map((_, s) => { const here = [...Array(P).keys()].filter(n => last.of.source[n] === s); return { source: s, points: here.length, at: [0, 1, 2].map(i => round(here.reduce((a, n) => a + at[n * 3 + i], 0) / Math.max(1, here.length))), momentum: [0, 1, 2].map(i => last.of.momentum[s * 3 + i] + round(lastField?.of.push?.[s * 3 + i] ?? 0)) } })
  return {
    ticks, points: P, ways: W, level, rows, bodies, runs, seconds: round((performance.now() - started) / 1000), ...(level === 'rays' && runs === 1 ? { hash: last.hash() } : {}),
    ...(ask.around ? { shells: [...shells.entries()].sort((a, b) => a[0] - b[0]).map(([, s]) => ({ r: round(s.r / s.points), points: Math.round(s.points / Math.max(1, looked)), lit: round(s.lit / s.points), out: round(s.out / s.points), ...(setup.theory.carried.includes('polarity') ? { polarity: round(s.polarity / s.points) } : {}), ...(setup.theory.carried.includes('charge') ? { charge: round(s.charge / s.points) } : {}), folds: round(s.folds / s.points) })) } : {}),
  }
}
export const csv = (rows: Row[]) => rows.length ? `${Object.keys(rows[0]).join(',')}\n${rows.map(r => Object.values(r).join(',')).join('\n')}\n` : ''
export type { Level }

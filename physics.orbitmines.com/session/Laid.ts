// A picture's world as the editor's own. A picture drawn from a world of rays lays that world in the repository's code (a line of
// points, rays lit on some, a source with a plan) and runs some of G's rules on it, a tick at a time; the drawing worker reads
// it as it was laid (Picture.ts, Seed). Here it is said in the session's words: the same points, the same rays lit, the same
// sources and only the same rules switched on, drawn as the film draws it (Strip.ts). From then on it is a
// world like any other: it is what is run, by the rules as they are written here, and every part of it is edited as any is.
import type { Seed } from './Picture.ts'
import type { Event, SourceSetup } from '../physics/World.ts'
import type { SpaceSetup } from '../physics/Space.ts'
import { framesOf, History } from './Strip.ts'
import { AS_WRITTEN } from '../physics/World.ts'
import type { Theory } from '../ray/Program.ts'
import type { Clock, Look } from './Session.ts'

const FPS = 24

export type Laid = { space: SpaceSetup, sources: SourceSetup[], events: Event[], seed: number, rules: string[] | 'all', look: Partial<Look>, clock: Partial<Clock>, /** Where the repository's 0 on the line is here. */ shift: number }
export function laid(s: Seed): Laid {
  const xs = [...s.points.map(p => p[0] ?? 0), ...s.sources.map(x => x.at[0] ?? 0)], low = Math.min(...xs), high = Math.max(...xs)
  // Room for it to grow into, as the repository's world has (its margin), at each end.
  const size = high - low + 1 + 2 * s.margin, from = low - s.margin, half = Math.floor(size / 2), key = (c: number) => `${c - from - half},0,0`
  const at = (c: number) => c - from - half, there = s.points.map(p => at(p[0] ?? 0)).sort((a, b) => a - b)
  const whole = there.every((x, i) => !i || x === there[i - 1] + 1)
  const space: SpaceSetup = {
    geometry: s.geometry === 'LINE2' ? 'LINE2' : s.geometry, size: [size, 1, 1], ends: ['open', 'open', 'open'],
    ...(there.length < size ? { there: whole ? `x >= ${there[0]} & x <= ${there.at(-1)}` : there.map(x => `x == ${x}`).join(' | ') } : {}),
  }
  const events: Event[] = []
  for (const r of s.rays) events.push({ tick: 0, edit: { do: 'light', points: { at: [key(r.at[0] ?? 0)] }, ways: (r.way[0] ?? 0) > 0 ? 'x > 0' : 'x < 0' } })
  const sources: SourceSetup[] = s.sources.map((x, i) => ({
    name: x.plan ? `chooses ${x.plan.map(p => p || '·').join(' ')}` : `body ${i + 1}`, points: { at: [key(x.at[0] ?? 0)] }, bright: x.plan ? '1' : '.5',
    ...(x.plan ? { plan: x.plan } : {}), mass: x.weight ?? 1, ...(x.moves ? { moves: true, momentum: [x.momentum[0] ?? 0, 0, 0] as [number, number, number] } : {}),
  }))
  return {
    space, sources, events, seed: s.seed, rules: s.rules,
    look: { points: 'lit', rays: 'yes', links: true, dark: true, folded: true, exposure: false, where: '', history: 0, ...(s.strip ? { strip: { ...s.strip, ...(s.strip.centre === undefined ? {} : { centre: s.strip.centre + at(0) }) } } : { history: s.ticks, size: 1.4 }) },
    // As fast as the film: so many of its frames a tick, twenty-four a second; and from the start again once it has been seen.
    clock: { playing: true, speed: s.strip ? +(FPS / framesOf(s.strip)).toFixed(3) : 2, until: s.ticks, loop: s.strip ? +(s.strip.last / framesOf(s.strip)).toFixed(2) : 1 }, shift: at(0),
  }
}

/*
 * THE SAME COINS. Which of two points holds the other where they fold, and whether a ray turns past one, is thrown for; the
 * repository throws from a sequence of its own. What a film shows is one such throw, so the seed here is the first with which
 * this world does the same, for as long as it is filmed. Where none is found it stays as it was: the same rules, other throws.
 */
export function thrown(s: Seed, w: Laid, theory: Theory): number {
  if (!s.lanes || !s.per || !w.look.strip) return w.seed
  const round = (x: number) => Math.round(x * 1e4), text = (points: number[], sides: number[][], sources: number[], off: number) => JSON.stringify([[...new Set(points.map(p => round(p - off)))].sort((a, b) => a - b), sides.map(([p, d]) => `${round(p - off)}${d > 0 ? '>' : '<'}`).sort(), sources.map(p => round(p - off)).sort((a, b) => a - b)])
  const want = s.lanes.map(l => text(l.points, l.sides, l.sources, 0)), rules = { ...theory, rules: theory.rules.filter(r => w.rules === 'all' || w.rules.includes(r.id)) }
  for (let k = 0; k < 400; k++) {
    const seed = w.seed + k, h = new History({ theory: rules, space: w.space, sources: w.sources, events: w.events, readings: AS_WRITTEN, seed }, w.look.strip)
    const got = (f: number) => { const l = h.frame(f); return text(l.points, l.sides.map(x => [x.at, x.sign]), l.sources, w.shift) }
    if (want.every((x, i) => got(i * s.per!) === x)) return seed
  }
  return w.seed
}

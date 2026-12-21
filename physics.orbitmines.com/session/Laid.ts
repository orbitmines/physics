// A picture's world as the editor's own. A picture drawn from a world of rays lays that world in the repository's code (a line of
// points, rays lit on some, a source with a plan) and runs some of G's rules on it, a tick at a time; the drawing worker reads
// it as it was laid (Picture.ts, Seed). Here it is said in the session's words: the same points, the same rays lit, the same
// sources and only the same rules switched on, its history drawn a row a tick as the strip draws it. From then on it is a
// world like any other: it is what is run, by the rules as they are written here, and every part of it is edited as any is.
import type { Seed } from './Picture.ts'
import type { Event, SourceSetup } from '../physics/World.ts'
import type { SpaceSetup } from '../physics/Space.ts'
import type { Clock, Look } from './Session.ts'

export type Laid = { space: SpaceSetup, sources: SourceSetup[], events: Event[], seed: number, rules: string[] | 'all', look: Partial<Look>, clock: Partial<Clock> }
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
    look: { points: 'lit', rays: 'yes', links: true, dark: true, folded: true, exposure: false, where: '', history: s.ticks, size: 1.4 },
    clock: { playing: true, speed: 2, until: s.ticks },
  }
}

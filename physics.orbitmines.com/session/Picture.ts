// One of the repository's pictures as part of a session: which, and with what given it. Run by interface/visual.worker.ts.
/** A body as the repository's pictures place it (Body in physics.ray): where, how heavy, how many ways, and how it is let go. */
export type Placed = { x: number, y: number, mx: number, ways: number, px: number, py: number, moves: boolean, tag: number, launch: string, ecc: number }
export type Params = { /** The session's own bodies, where they are not the picture's as it was laid. */ bodies?: Placed[], DEG?: number, A?: number, TICKS?: number, frames?: number, mass?: number, vacuum?: boolean, facing?: boolean, enhance?: number, own?: number, crowd?: boolean }
/** What the page says to the picture's worker, and what it is told. */
export type In =
  | { open: { id: string, /** None: this one only runs it, and another draws it. */ canvas?: OffscreenCanvas, params: Params, look?: Look, fetch: string, ticket: string } }
  | { frames: ArrayBuffer, from: number } | { cached: number } | { play: boolean } | { again: true } | { speed: number } | { picture: 'png' | 'thumb' } | { look: Look }
export type Out = { about: { what: string, frames: number, width: number, height: number, stamp: string, key: string, /** Numbers in a frame of its run. */ stride: number, live: boolean, runs: boolean, setup?: Record<string, number | string>, bodies?: Placed[], /** Its colours as the repository has them. */ look?: Look } } | { at: number, made: number, seconds: number } | { made: ArrayBuffer, from: number } | { done: true } | { failed: string } | { says: string } | { picture: Blob, thumb?: boolean } | { refill: true }
/** What is assigned at `@id/visual`. */
/** How the repository's painter colours it: drawn again at once, never run again. */
export type Look = { back?: string, seen?: string, one?: string, two?: string, pair?: string, colours?: string[] }
export const COLOURS: [keyof Look, string][] = [['back', 'Background'], ['seen', 'What is seen, drawn over it'], ['one', 'The first body\'s field'], ['two', 'The second body\'s field'], ['pair', 'Where both are']]
export type Shown = { id: string, params: Params, look?: Look, /** How many bodies were laid as the session's own when it was opened. */ seeded?: number }
/** What can be given a run of the Medium, and what each is: changed, it is another run, kept by itself. */
export const PARAMS: { key: keyof Params, name: string, about: string, kind: 'number' | 'switch', min?: number, max?: number }[] = [
  { key: 'mass', name: 'Mass, times', about: 'Every body\'s mass, times this', kind: 'number', min: 0.01, max: 100 },
  { key: 'DEG', name: 'Ways out of a point', about: 'The lattice\'s ways, which a0 rides on', kind: 'number', min: 2, max: 64 },
  { key: 'A', name: 'Headings', about: 'How many headings the plane is read on', kind: 'number', min: 8, max: 512 },
  { key: 'TICKS', name: 'Ticks a frame', about: 'How many ticks one frame of the film spans', kind: 'number', min: 1, max: 1024 },
  { key: 'frames', name: 'Frames', about: 'How long the film is', kind: 'number', min: 1, max: 4000 },
  { key: 'vacuum', name: 'Settled vacuum underneath', about: 'The settled vacuum under what the bodies add (Medium.vacuum)', kind: 'switch' },
  { key: 'facing', name: 'Facing off the closure', about: 'Medium.facing', kind: 'switch' },
  { key: 'crowd', name: 'Crowding', about: 'What already stands at a place takes from what arrives there (Medium.crowd)', kind: 'switch' },
]

/** Where a body stands as the editor keeps it: on the nearest point. */
export const keyOf = (b: { x: number, y: number }) => `${Math.round(b.x)},${Math.round(b.y)},0`
type Kept = { name: string, points: { at: string[] }, bright: string, order: number, moves?: boolean, mass?: number, momentum?: number[], picture?: Placed }
/** The picture's bodies, as the session's own: one body each, on the nearest point, with the picture's body kept beside it. */
export function seeded(bodies: Placed[]): Kept[] {
  const heaviest = Math.max(...bodies.map(b => b.mx), 1e-30)
  return bodies.map((b, i) => ({ name: `Body ${i + 1}${b.mx === heaviest ? ', the heaviest' : ''}`, points: { at: [keyOf(b)] }, bright: String(+Math.max(.01, .5 * b.mx / heaviest).toFixed(3)), order: i, moves: b.moves, mass: Math.max(1, Math.round(20 * b.mx / heaviest)), momentum: [b.px, b.py, 0], picture: b }))
}
/**
 * The session's bodies as the picture runs them: each as it was laid, with what was changed in the editor - moved to another
 * point, made heavier, held or let go, given another push - and new ones as heavy as their mass says. None while nothing was.
 */
export function placed(sources: Kept[], seededCount: number | undefined): Placed[] | undefined {
  const laid = sources.filter(s => s.picture), heaviest = Math.max(...laid.map(s => s.picture!.mx), 1e-30), unit = heaviest / 20
  const out = sources.map(s => {
    const b = s.picture, at = s.points?.at?.[0], xy = at?.split(',').map(Number) ?? [0, 0]
    if (!b) return { x: xy[0], y: xy[1], mx: (s.mass ?? 1) * unit, ways: laid[0]?.picture?.ways ?? 8, px: s.momentum?.[0] ?? 0, py: s.momentum?.[1] ?? 0, moves: !!s.moves, tag: 0, launch: 'given', ecc: 0 }
    const was = seeded([b])[0].mass!, stays = at === keyOf(b)
    return { ...b, x: stays ? b.x : xy[0], y: stays ? b.y : xy[1], mx: s.mass === undefined || s.mass === Math.max(1, Math.round(20 * b.mx / heaviest)) || !was ? b.mx : s.mass * unit, moves: !!s.moves, px: s.momentum?.[0] ?? b.px, py: s.momentum?.[1] ?? b.py }
  })
  const same = seededCount !== undefined && sources.length === seededCount && sources.every((s, i) => s.picture && JSON.stringify(out[i]) === JSON.stringify(s.picture))
  return same || seededCount === undefined ? undefined : out
}

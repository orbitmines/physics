// One of the repository's pictures as part of a session: which, and with what given it. Run by interface/visual.worker.ts.
/** A body as the repository's pictures place it (Body in physics.ray): where, how heavy, how many ways, and how it is let go. */
export type Placed = { x: number, y: number, mx: number, ways: number, px: number, py: number, moves: boolean, tag: number, launch: string, ecc: number }
export type Value = number | boolean | string
/**
 * What a picture is run with, beside the session's bodies: any field of its setup (Setup in physics.ray), any of the medium's
 * own switches, how many frames, and every mass times a number. Changed, it is another run, kept by itself.
 */
export type Params = {
  /** The painter's own fields, where it is drawn as it goes (there is no Setup). */
  painter?: Record<string, Value>
  /** The session's own bodies, where they are not the picture's as it was laid. */ bodies?: Placed[], setup?: Record<string, Value>, how?: Record<string, Value>, frames?: number, mass?: number }
/** How it is coloured: any colour its painter reads (`Class.NAME`), and each body's. Drawn again at once, never run again. */
export type Look = { statics?: Record<string, string>, colours?: string[], /** Any colour it draws with, by what it is ("#rrggbb"), and the one drawn in its place. */ swaps?: Record<string, string>,
  /** Each layer as changed by hand: by its id (`m:Class.method`, `own:N` for what the painting draws between them, `u:N` for one added here). */ layers?: Record<string, LayerLook>,
  /** The order the layers are drawn in, bottom first, where it was changed. */ order?: string[], /** Layers the session added of its own. */ added?: Added[] }
/** A layer moved (in canvas pixels), turned (radians), scaled about its middle, made see-through, blended otherwise, or hidden. */
import type { LayerLook, Added, Mark } from '../../implementation/ray/bootstrap/layers.ts'
export type { LayerLook, Added, Mark }
/** A layer of the picture as it is told to the page: what it is called, what it covers, what it draws with, and how much; a small picture of it alone. */
export type Layer = { id: string, name: string, by?: string, box: number[], ops: number, colours: string[], /** The words it draws, as written. */ texts?: string[], thumb?: ImageBitmap }
/** One thing that was drawn where the page was clicked: what it was, in what colour, and the methods that drew it, innermost first. */
/** What was drawn at a place: the shape, its colour, the methods drawing it, and the settings read while it was drawn (`setup.X`, `painter.X`). */
export type Hit = { /** The layer it is part of, and which of its things this is (the n-th it draws in a frame). */ layer?: string, mark?: number, /** What it says, where it is words. */ text?: string, /** The Ray statement that drew it, `line:col` in its file, where the picture is traced. */ at?: string, op: string, colour: string, /** The colour the painter gave, where another is drawn in its place. */ given?: string, alpha: number, by: string[], reads?: string[], values?: Record<string, number> }
/** A field of what renders it: its name, what it is now, and what the repository has. */
export type Field = { name: string, value: Value, given: Value }
/** What the page says to the picture's worker, and what it is told. */
export type In =
  | { open: { id: string, /** None: this one only runs it, and another draws it. */ canvas?: OffscreenCanvas, params: Params, look?: Look, fetch: string, ticket: string, /** Classes of the package as the session changed them, in JavaScript, put in place of the package's before it is made. */ code?: Record<string, string>, /** Tell which Ray statement drew what (the code is marked with `Trace.at`). */ trace?: boolean } }
  | { frames: ArrayBuffer, from: number } | { cached: number } | { play: boolean } | { again: true } | { /** Run on the processor, though that is very slow. */ anyway: true } | { speed: number } | { picture: 'png' | 'thumb' } | { look: Look }
  | { inspect: { x: number, y: number } } | { /** Draw each layer alone, small, and tell them. */ thumbs: true }
import type { Strip } from './Strip.ts'
/**
 * A WORLD A PICTURE LAYS, as the repository's code laid it before running it: its lattice, its points, the rays lit on them,
 * its sources (with the plan of a scripted one), and which rules it runs, a tick at a time (all of them, or those named).
 */
export type Seed = {
  geometry: string, seed: number, margin: number, ticks: number, rules: string[] | 'all'
  points: number[][], rays: { at: number[], way: number[] }[]
  sources: { at: number[], plan?: string[], weight?: number, moves: boolean, momentum: number[] }[]
  /** How it is filmed, where it is a strip (Strip.ts). */
  strip?: Strip
  /** What it reads, lane by lane, and for how many frames each: which coins it threw is told from that (Laid.ts). */
  lanes?: { points: number[], sides: number[][], sources: number[] }[], per?: number
}
export type About = {
  /** The worlds it lays, where it is drawn from a world of rays: what the session is made of, so it is edited as any world. */
  seeds?: Seed[]
 
  /** The classes whose fields are changed (the Setup, the painter) and whose run records the layers: for what each means. */
  classes?: string[]
 
  /** The painter's own fields that can be changed, where it is drawn as it goes. */
  painting?: Field[]
 
  /** The datasets it read: changed, it is made again. */
  reads?: string[]
 
  what: string, frames: number, width: number, height: number, stamp: string, key: string, /** Numbers in a frame of its run. */ stride: number, live: boolean, runs: boolean,
  /** Every field of its setup, and every switch of the medium that runs it. */ setup: Field[], how: Field[],
  bodies?: Placed[], /** What each frame of the run records, and how many numbers each. */ layers: { name: string, size: number }[],
  /** The class of its painter, and how long it took to set up. */ painter: string, seconds: number
}
/** `drawn`: the colours it draws with that have no name, the most used first. */
export type Palette = { statics: Record<string, string>, colours: string[], drawn: string[] }
export type Out = { about: About } | { palette: Palette } | { inspected: { x: number, y: number, frame: number, hits: Hit[] } }
  | { at: number, made: number, seconds: number } | { made: ArrayBuffer, from: number } | { says: string } | { slow: string } | { failed: string } | { needs: { ids: string[], said: string } } | { done: true } | { picture: Blob, thumb?: boolean } | { refill: true }
  /** Where each Ray statement drew in the last frame, `line:col` -> [x0, y0, x1, y1] on the canvas; and what was changed and failed to be put in place. */
  | { drawn: Record<string, number[]> } | { code: string } | { layers: Layer[] } | { /** Where the painting branches into layers: the methods, `Class.method`. */ split: string[] }
/** What is assigned at `@id/visual`. */
export type Shown = { id: string, params: Params, look?: Look, /** How many bodies were laid as the session's own when it was opened. */ seeded?: number, /** Whether the world it lays was laid as the session's own: from then on that world is what is drawn. */ world?: boolean }
/** Older sessions said some fields of the setup and the medium by name. */
export function params(x: Params & Record<string, unknown>): Params {
  const out: Params = { ...x }, setup = { ...(x.setup ?? {}) }, how = { ...(x.how ?? {}) }
  for (const k of ['DEG', 'A', 'TICKS']) if (x[k] !== undefined) { setup[k] = x[k] as Value; delete (out as Record<string, unknown>)[k] }
  for (const k of ['vacuum', 'facing', 'enhance', 'own', 'crowd']) if (x[k] !== undefined) { how[k] = x[k] as Value; delete (out as Record<string, unknown>)[k] }
  if (Object.keys(setup).length) out.setup = setup; if (Object.keys(how).length) out.how = how; return out
}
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

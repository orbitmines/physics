/*
 * A WORLD ON A LINE, AS A STRIP. The repository draws a rule on a line with one painter (Strip.paint, Strip.ray): each ray a head
 * on its point with a bar behind and one in front, each point a dot, a source a square with what it does written over it. That
 * painter is what draws here too; what is said here is what it is given: the editor's world read into lanes, at the moments of a
 * tick the film reads them. A strip is how a world is seen (Look), so it is changed there like everything else of it.
 */
import { World, type Setup } from '../physics/World.ts'
import { kinds } from '../physics/Reading.ts'
import { line, type Node } from '../ray/Program.ts'

/** Read once in each tick, after a rule (or the whole of it), shown for so many frames. */
export type Read = {
  after?: string, frames: number
  /** How far a fold is drawn shut, from the first of its frames to the last, in so many steps. */
  closed: [number, number], steps?: number
  /** Only in a tick in which something is folded by then. */
  folded?: boolean
  /** A point made in this tick isn't drawn until something stands on it. */
  late?: boolean
}
export type Strip = {
  width: number, height: number, first: number, last: number, reads: Read[]
  /** The Ink (Strip.ray): which points are drawn, how a fold is, where it looks, how strongly each part is inked. */
  every?: boolean, even?: boolean, middle?: boolean, top?: number, centre?: number, span?: number
  behind?: number, front?: number, head?: number, dot?: number, line?: number
  /** Colours: as r,g,b where the painter takes three numbers, and the ground it is drawn on. */
  back?: string, neutral?: string, plus?: string, minus?: string, source?: string
  /** Write what happened over the source (the rule films do; the video's band does not). */
  says?: boolean
}
export const STRIP: Strip = { width: 900, height: 110, first: 40, last: 40, reads: [{ frames: 40, closed: [1, 1] }], every: true, top: 36 }
export const INKS = { back: '#08090d', neutral: '140,147,168', plus: '205,92,92', minus: '74,168,235', source: '74,168,235' }

export type Lane = { points: number[], sides: { at: number, sign: number, ink: string }[], sources: number[], says: string, /** Which point of space each of `points` is. */ of: number[] }
/** Whether a world can be seen as one. */
export const onLine = (s: Setup) => { const { space } = s; return space.geometry !== 'graph' && space.geometry !== 'ways' && space.size[1] === 1 && space.size[2] === 1 && space.size[0] <= 4000 }

type Held = { reads: Lane[][], state: ReturnType<World['save']> }
/** Every moment of a world, read as lanes: kept, as a line is small, so that any of them is there at once. */
export class History {
  private world: World
  private ticks: Held[] = []
  readonly setup: Setup
  readonly strip: Strip
  private whole: Lane
  private emits: boolean[]
  constructor(setup: Setup, strip: Strip) {
    this.setup = setup; this.strip = strip; this.world = new World(setup); this.whole = this.lane(1)
    this.emits = setup.theory.rules.map(r => r.over === 'Boundary' && /\bemits\b/.test(r.where ? line(r.where as Node) : ''))
    this.ticks.push({ reads: [[this.whole]], state: this.world.save() })
  }
  /** The world as a lane, as Strip.lane reads one: every point that stands, every ray, every point a body is on. */
  lane(closed: number, stood?: Int32Array): Lane {
    const w = this.world, { of, space } = w, { P, W } = space, { strip } = this, at = (n: number) => space.at[n * 3], many = kinds(this.setup.theory, true).length > 1
    const root = (n: number) => { let k = n; while (of.into[k] >= 0) k = of.into[k]; return k }, held = new Map<number, number[]>()
    if (strip.middle) for (let n = 0; n < P; n++) if (of.into[n] >= 0) held.set(of.into[n], [...held.get(of.into[n]) ?? [], n])
    const place = (n: number) => { const k = root(n); if (!strip.middle) return at(k); const h = held.get(k) ?? [], mid = h.reduce((a, x) => a + at(x), at(k)) / (h.length + 1); return at(n) + (mid - at(n)) * closed }
    const l: Lane = { points: [], sides: [], sources: [], says: '', of: [] }
    for (let n = 0; n < P; n++) {
      if (!of.there[n]) continue
      if (closed !== 1 || of.into[n] < 0) { const p = place(n); if (!stood || stood[n]) { l.points.push(p); l.of.push(n) } }
      for (let d = 0; d < W; d++) { const r = n * W + d; if (!of.active[r]) continue; const s = many ? (of.charge?.[r] || of.polarity?.[r]) ?? 0 : 0; l.sides.push({ at: place(n), sign: Math.sign(space.unit[d * 3]), ink: s > 0 ? strip.plus ?? INKS.plus : s < 0 ? strip.minus ?? INKS.minus : strip.neutral ?? INKS.neutral }) }
      if (of.source[n] >= 0) l.sources.push(at(n))
    }
    return l
  }
  /** One tick further, read at each of its moments. */
  private go() {
    const w = this.world, { strip } = this, ids = this.setup.theory.rules.map(r => r.id), last = ids.length - 1, reads: Lane[][] = strip.reads.map(() => []), of = w.of, W = w.space.W
    let stood = of.there.slice(), lit = '', went = ''
    const until = strip.reads.map(r => { if (r.after === undefined) return last; const i = ids.indexOf(r.after); return i < 0 ? -1 : i })
    // Read after the last rule there is of it: one put in after what the film reads last is run by then, too.
    const end = Math.max(...until); until.forEach((u, i) => { if (u === end) until[i] = last })
    for (let i = 0; i <= last; i++) {
      const was = this.emits[i] ? of.active.slice() : undefined, sources = [...of.source]
      if (!i || until.includes(i - 1)) stood = of.there.slice()
      w.step()
      if (was) { let left = false, right = false; for (let r = 0; r < was.length; r++) if (of.active[r] && !was[r]) { if (w.space.unit[(r % W) * 3] > 0) right = true; else left = true } lit = left && right ? 'emits both ways' : left ? 'emits left' : right ? 'emits right' : '' }
      if (this.setup.theory.rules[i].over === 'Source') for (let n = 0; n < sources.length; n++) if (sources[n] >= 0 && of.source[n] < 0) { const to = of.source.indexOf(sources[n]); if (to >= 0) went = to > n ? 'steps right' : 'steps left' }
      const folded = of.into.some(k => k >= 0)
      strip.reads.forEach((r, k) => {
        if (until[k] !== i || (r.folded && !folded)) return
        const steps = r.steps ?? 1; for (let s = 0; s < steps; s++) reads[k].push(this.lane(steps < 2 ? r.closed[0] : r.closed[0] + (r.closed[1] - r.closed[0]) * s / (steps - 1), r.late ? stood : undefined))
      })
    }
    if (!last && last < 0) w.run(1)
    this.whole = this.lane(1); const says = went ? lit ? `${went}, ${lit}` : went : lit
    if (says && this.strip.says !== false) for (const r of reads) for (const l of r) l.says = says
    if (!reads.some(r => r.length)) reads.push([this.whole])
    this.ticks.push({ reads, state: w.save() })
  }
  at(tick: number): Lane[][] { while (this.ticks.length <= tick) { this.world.load(this.ticks.at(-1)!.state); this.go() } return this.ticks[tick].reads }
  /** What is shown so far into a tick, from 0 to 1. */
  shown(tick: number, phase = 1): Lane {
    const { strip } = this, reads = this.at(tick); if (!tick) return reads[0][0]
    const long = reads.map((r, i) => r.length ? strip.reads[i]?.frames ?? 1 : 0), all = long.reduce((a, b) => a + b, 0); let at = Math.min(all - 1e-9, Math.max(0, phase) * all)
    for (let i = 0; i < reads.length; i++) { if (!reads[i].length) continue; if (at < long[i]) return reads[i][Math.min(reads[i].length - 1, Math.floor(at / long[i] * reads[i].length))]; at -= long[i] }
    return this.last(tick)
  }
  last(tick: number): Lane { return this.at(tick).filter(r => r.length).at(-1)!.at(-1)! }
  /** After so many rules of the tick that follows `tick`. */
  within(tick: number, rules: number): Lane { this.at(tick); this.world.load(this.ticks[tick].state); for (let i = 0; i < rules; i++) this.world.step(); return this.lane(1) }
  /** How many frames its film has, to `until`: the first, every read a tick shows, and the last. */
  frames(until: number): number { let n = this.strip.first + this.strip.last; for (let t = 1; t <= until; t++) n += this.at(t).reduce((a, r, i) => a + (r.length ? this.strip.reads[i]?.frames ?? 1 : 0), 0); return n }
  /** What the repository's painter shows at a frame of its film: tick after tick, each for as long as what is read in it is shown. */
  frame(f: number, until = Infinity): Lane {
    if (f < this.strip.first) return this.at(0)[0][0]; f -= this.strip.first
    for (let t = 1; t <= until; t++) { const reads = this.at(t), long = reads.reduce((a, r, i) => a + (r.length ? this.strip.reads[i]?.frames ?? 1 : 0), 0); if (f < long) return this.shown(t, (f + .5) / long); f -= long }
    return this.last(until)
  }
}
/** How many frames a tick takes. */
export const framesOf = (s: Strip) => s.reads.reduce((a, r) => a + r.frames, 0)

// What a session is: locations in the graph, under `@id`. Everything someone does is an assignment to one of these, so
// everything is shared, saved and undone the same way, whoever does it: a person, another device, or a model.
import { commits, ray, type Instance, type Ray } from '../ray/Ray.ts'
import type { Commit, Graph, Value } from '../ray/Graph.ts'
import { join, uuid } from '../ray/Location.ts'
import { read, write, type Field as RayField, type Rule, type Theory } from '../ray/Program.ts'
import { AS_WRITTEN, SPACE, type Event, type Setup, type SourceSetup } from '../physics/World.ts'
import { READINGS, type Readings } from '../physics/Kernel.ts'
import type { SpaceSetup, Selection } from '../physics/Space.ts'
import { GEOMETRIES } from '../physics/Geometry.ts'
import { carry } from './Offers.ts'
import THEORIES from './theories.ts'

export { THEORIES }
export type Level = 'rays' | 'field' | 'both'
import type { FilmLook } from './Looks.ts'
import type { Strip } from './Strip.ts'
export type Look = {
  /** What a point is coloured by. */
  points: 'nothing' | 'lit' | 'polarity' | 'charge' | 'density' | 'folds' | 'met' | 'made' | 'space' | 'flow'
  rays: 'yes' | 'no' | 'flow'
  /** How many ticks before the one shown are drawn beside it, a row each: a world's history as one picture. */
  history?: number
  /** A world on a line drawn as the repository's strips are, and how. */
  strip?: Strip
  /** Drawn as one of the old films was (session/Looks.ts): its own painter, on this world. */
  film?: FilmLook
  /** Averaged since this was put on: a long exposure. */
  exposure: boolean
  /** Only the points for which this holds are shown, so that one can look inside. */
  where: string
  size: number, strength: number, links: boolean, folded: boolean, dark: boolean
  /** Another shape laid over it, by formula: how strongly at a place. Never something the rules made, and marked so. */
  beside: string
  /** Each layer's own colour, where it has one tone (`#ffa02a`); colours that say something (signs, more or less than the vacuum) are kept. */
  tint?: { points?: string, rays?: string, beside?: string }
  /** How much of each layer shows, 0 to 1. */
  opacity?: { points?: number, rays?: number, beside?: number, bodies?: number }
  /** Laid over each other (`glow`, as light in front hides what is behind) or added up, light on light (`add`). */
  blend?: 'glow' | 'add'
}
export const LOOK: Look = { points: 'lit', rays: 'yes', exposure: false, where: '', size: 1, strength: 1, links: false, folded: true, dark: true, beside: '' }
export type Clock = { playing: boolean, speed: number, /** Somewhere to go to; `n` so that the same tick can be asked for twice. */ to?: { tick: number, n: string }, until?: number, /** From the start again once it is there, after so many ticks' time. */ loop?: number, /** One rule further, each time this is another. */ rule?: string, /** Never run past a multiple of this without showing it (a strobe: Orbital.ts). */ every?: number }
export type Talk = { who: string, name: string, text: string, when: number, kind?: 'said' | 'did' | 'failed', about?: About }
/** What something said is about: the part of the session it was said at, and the points that were chosen. */
export const ABOUTS = ['rule', 'newrule', 'space', 'body', 'newbody', 'start', 'look', 'points', 'setup', 'hand', 'run', 'measure', 'theorem', 'picture', 'data'] as const
export type About = { kind?: typeof ABOUTS[number], key?: string, chosen?: Selection }
/** Things to pick from, each what would be assigned where. */
export type Offer = { question: string, name: string, when: number, options: { name: string, about: string, does: { at: string, value?: Value, drop?: true }[] }[] }
export type Shape = {
  name: string, made: number, seed: number, level: Level, note: string
  theory: { name: string, fields: RayField[], carried: string[], rules: Record<string, { program: Rule, order: number, on: boolean }> }
  space: SpaceSetup, readings: Readings, start: NonNullable<Setup['start']>, look: Look, clock: Clock
  sources: Record<string, SourceSetup & { order: number }>
  events: Record<string, Event>
  talk: Record<string, Talk>
  allow: { talk: boolean }
}
export type Session = Ray<Shape>
export const session = (instance: Instance, id: string) => ray<Shape>(instance, id)

const value = <T>(graph: Graph, at: string): T | undefined => graph.at(at).one?.value as T | undefined
const sorted = <T extends { order: number }>(xs: [string, T][]) => xs.sort((a, b) => a[1].order - b[1].order || (a[0] < b[0] ? -1 : 1))
export const rulesOf = (graph: Graph, id: string) => sorted(graph.children(`${id}/theory/rules`).map(k => [k, value(graph, `${id}/theory/rules/${k}`)] as [string, Shape['theory']['rules'][string]]).filter(([, r]) => r?.program))
export const sourcesOf = (graph: Graph, id: string) => sorted(graph.children(`${id}/sources`).map(k => [k, value(graph, `${id}/sources/${k}`)] as [string, Shape['sources'][string]]).filter(([, s]) => s))
export const eventsOf = (graph: Graph, id: string) => graph.children(`${id}/events`).map(k => [k, value(graph, `${id}/events/${k}`)] as [string, Event]).filter(([, e]) => e?.edit).sort((a, b) => a[1].tick - b[1].tick || (a[0] < b[0] ? -1 : 1))
export function theoryOf(graph: Graph, id: string, all = false): Theory {
  const t: Theory = { name: String(value(graph, `${id}/theory/name`) ?? 'Theory'), fields: value(graph, `${id}/theory/fields`) ?? [], carried: value(graph, `${id}/theory/carried`) ?? [], rules: rulesOf(graph, id).filter(([, r]) => all || r.on !== false).map(([, r]) => r.program) }
  // What others put into the graph is only believed as something that can be written and read back.
  return read.theory(write.theory(t))
}
/** The world this session describes. */
export function setupOf(graph: Graph, id: string): Setup {
  return {
    theory: theoryOf(graph, id), space: value(graph, `${id}/space`) ?? SPACE, readings: readingsOf(graph, id), seed: Number(value(graph, `${id}/seed`) ?? 1) | 0,
    sources: sourcesOf(graph, id).map(([, { order: _, ...s }]) => s), events: eventsOf(graph, id).map(([, e]) => e), start: value(graph, `${id}/start`) ?? {},
    ...(lookOf(graph, id).film?.kind === 'panel' ? { parts: true } : {}),
  }
}
export function readingsOf(graph: Graph, id: string): Readings {
  const said = value<Partial<Readings>>(graph, `${id}/readings`) ?? {}
  return Object.fromEntries(Object.entries(AS_WRITTEN).map(([k, v]) => [k, (READINGS[k as keyof Readings] as string[]).includes(said[k as keyof Readings] as string) ? said[k as keyof Readings] : v])) as Readings
}
export const lookOf = (graph: Graph, id: string): Look => ({ ...LOOK, ...value<Partial<Look>>(graph, `${id}/look`) })
export const clockOf = (graph: Graph, id: string): Clock => ({ playing: false, speed: 8, ...value<Partial<Clock>>(graph, `${id}/clock`) })
export const levelOf = (graph: Graph, id: string): Level => { const l = value<Level>(graph, `${id}/level`); return l === 'field' || l === 'both' ? l : 'rays' }

/** A theory put where another was. */
export function useTheory(graph: Graph, id: string, t: Theory, on: string[] | 'all' = 'all'): Commit[] {
  return [graph.drop(`${id}/theory/rules`), ...commits(graph, `${id}/theory`, { name: t.name, fields: t.fields as unknown as Value, carried: t.carried }), ...t.rules.map((program, order) => ({ id: uuid(), at: `${id}/theory/rules/${key()}`, add: [{ id: uuid(), value: { program, order, on: on === 'all' || on.includes(program.id) } as unknown as Value }] }))]
}
export const key = () => uuid().slice(0, 8)
/** Something to start from: only what it says is changed. */
export type Preset = {
  id: string, group: string, name: string, about: string, theory?: string, space?: SpaceSetup, sources?: SourceSetup[], events?: Event[], start?: Setup['start'], readings?: Partial<Readings>, look?: Partial<Look>, level?: Level, seed?: number, speed?: number
  /** Only these of the theory's rules switched on: a film of a few of them. */
  rules?: string[] | 'all'
  /** How it plays from the start. */
  clock?: Partial<Clock>
}
export function usePreset(graph: Graph, id: string, p: Preset): Commit[] {
  const put = (at: string, v: unknown): Commit => ({ id: uuid(), at: join(id, at), add: [{ id: uuid(), value: v as Value }] })
  return [
    graph.drop(`${id}/events`), graph.drop(`${id}/sources`), ...useTheory(graph, id, read.theory(THEORIES[p.theory ?? 'G']), p.rules),
    ...commits(graph, id, { space: (p.space ?? SPACE) as unknown as Value, readings: { ...AS_WRITTEN, ...p.readings }, start: (p.start ?? {}) as Value, look: { ...LOOK, ...p.look } as unknown as Value, level: p.level ?? 'rays', seed: p.seed ?? 1, clock: { playing: false, speed: p.speed ?? 8, ...p.clock, to: { tick: 0, n: key() } }, note: p.about, name: p.name }),
    ...(p.sources ?? []).map((s, order) => put(`sources/${key()}`, { ...s, order })), ...(p.events ?? []).map(e => put(`events/${key()}`, e)),
  ]
}
/** What a page asks the server for, and what it is told. */
export type Peer = { id: string, name: string, host: boolean, model?: boolean, kind: 'page' | 'server', view?: number[] }
export type Step = { id: string, who: string, name: string, when: number, what: string, undone?: boolean, /** Whose: a hash of their browser's key (Link.ofMe). */ of?: string }
export type Up =
  | { hello: string, key?: string, /** Known only to one browser: whose steps are whose, also after coming back. */ self?: string, name: string, kind?: 'page' } | { commit: Commit[], what?: string } | { undo?: string, redo?: string } | { view: number[] } | { ask: string, args?: Record<string, Value>, n: number } | { snapshot: true } | { takeover: true } | { answer: string, value: Value } | { seen: number } | { tick: number }
export type Down =
  | { data: string, by: string }
  | { welcome: { id: string, me: string, may: { edit: boolean, run: boolean }, entries: [string, unknown][], here: boolean, ticket: string, tick: number } } | { commit: Commit[], who: string, /** Undone or done again: news to its author too. */ again?: boolean } | { peers: Peer[], host: string } | { steps: Step[] } | { view: number[], of: string } | { answer: Value, n: number } | { failed: string, n?: number } | { say: { id: string, text?: string, tool?: string, done?: boolean, name: string } } | { wants: 'picture' | 'about', id: string } | { room: number }

/*
 * SPACE OF ANOTHER DIMENSION, AND WHAT WAS SAID OF IT. Space changed to `next`, with every formula of the session carried along
 * where its dimension changes (Offers.ts, carry): each body's points, sending and signs, how it begins, where it is looked inside
 * and the shape laid beside it (a slice across an axis that is gone is no slice: all of it is seen). So a magnet sending `sign(z)` in space sends `sign(y)` once space is a plane.
 */
export function respace(graph: Graph, id: string, next: SpaceSetup): Commit[] {
  // An end said otherwise (`joined`, `wrapped`) is read as space reads it: anything but open goes round. Only the three names are kept.
  if (next.ends) next = { ...next, ends: next.ends.map(e => e === 'open' || e === 'closed' || e === 'twisted' || e === 'vacuum' ? e : e ? 'closed' : 'open') as SpaceSetup['ends'] }
  const was = value<SpaceSetup>(graph, `${id}/space`), from = dimensionOf(was), to = dimensionOf(next), out: Commit[] = [graph.set(`${id}/space`, next as unknown as Value)]
  if (!from || !to || from === to) return out
  const c = (f: string | undefined) => f === undefined ? undefined : carry(f, from, to), cs = (s: Selection) => s.where ? { ...s, where: carry(s.where, from, to) } : s
  for (const [k, s] of sourcesOf(graph, id)) out.push(graph.set(`${id}/sources/${k}`, { ...s, points: cs(s.points), bright: carry(s.bright, from, to), ...(s.polarity !== undefined ? { polarity: c(s.polarity) } : {}), ...(s.charge !== undefined ? { charge: c(s.charge) } : {}) } as unknown as Value))
  const start = value<Setup['start']>(graph, `${id}/start`); if (start) out.push(graph.set(`${id}/start`, Object.fromEntries(Object.entries(start).map(([k, f]) => [k, c(f as string)])) as Value))
  const look = value<Partial<Look>>(graph, `${id}/look`); if (look && (look.where || look.beside)) { const w = c(look.where) ?? '', lost = w !== look.where && /\b0\b/.test(w) && !/\b0\b/.test(look.where ?? ''); out.push(graph.set(`${id}/look`, { ...look, where: lost ? '' : w, beside: c(look.beside) ?? '' } as unknown as Value)) }
  return out
}
/** How many axes a space has, as it is set up; none where that is only known once it is laid (a written graph). */
export function dimensionOf(s: SpaceSetup | undefined): number | undefined { if (!s || s.geometry === 'graph') return; return GEOMETRIES[s.geometry]?.D ?? s.dimension ?? 3 }

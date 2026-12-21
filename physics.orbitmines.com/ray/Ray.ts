// The typed way to hold a location: `session.sources[id].bright.one`, `.set("…")`, `.add("…")`. Fields are locations, so
// nothing has to be declared for a new one to be saved, synced and permissioned.
import { Many } from './Many.ts'
import type { Commit, Entry, Graph, Value } from './Graph.ts'
import { type Location, WHO, join, name } from './Location.ts'

/** Another location, as a value. */
export type Ref = { '@': Location }
export const ref = (x: Location | Ray<any>): Ref => ({ '@': typeof x === 'string' ? x : x.$.at })
export const isRef = (x: unknown): x is Ref => !!x && typeof x === 'object' && typeof (x as Ref)['@'] === 'string'

/** Where commits go: the server applies them, a page applies and sends them. */
export interface Instance { graph: Graph, commit(...commits: Commit[]): void }

export class Handle {
  readonly instance: Instance
  readonly at: Location
  constructor(instance: Instance, at: Location) { this.instance = instance; this.at = at }
  get graph() { return this.instance.graph }
  get id() { return name(this.at) }
  get entries(): Many<Entry> { return this.graph.at(this.at) }
  get exists() { return this.graph.has(this.at) || this.graph.children(this.at).length > 0 }
  get who() { return this.graph.at(join(this.at, WHO)).map(x => x.value) }
}

type Plain = string | number | boolean | null | undefined
type Field<T> = {
  readonly $: Handle
  /** The latest of the values. */
  readonly one: T | undefined
  /** All of the values, superposed. */
  readonly all: Many<T>
  set(value: T): void
  add(value: T): void
  remove(value?: T): void
  /** Everything at and under this location. */
  drop(): void
}
export type Ray<T> = 0 extends 1 & T ? any : Field<T> & (T extends Plain | Ref | Plain[] ? {} : {
  readonly each: T extends Record<string, infer C> ? Many<Ray<C>> : never
} & { readonly [K in keyof T]-?: Ray<NonNullable<T[K]>> })

const methods = {
  $: (h: Handle) => h,
  one: (h: Handle) => h.entries.one?.value,
  all: (h: Handle) => h.entries.map(x => x.value),
  each: (h: Handle) => new Many(h.graph.children(h.at).filter(x => !/^(\.who|=|&=|\(\))$/.test(x))).map(x => ray(h.instance, join(h.at, x))),
  set: (h: Handle) => (value: Value) => h.instance.commit(h.graph.set(h.at, value)),
  add: (h: Handle) => (value: Value) => { if (!h.entries.some(x => JSON.stringify(x.value) === JSON.stringify(value))) h.instance.commit(h.graph.add(h.at, value)) },
  remove: (h: Handle) => (value?: Value) => h.instance.commit(h.graph.remove(h.at, value)),
  drop: (h: Handle) => () => h.instance.commit(h.graph.drop(h.at)),
} as const

export function ray<T = any>(instance: Instance, at: Location): Ray<T> {
  const handle = new Handle(instance, at)
  return new Proxy({}, {
    get(_, key) {
      if (typeof key === 'symbol' || key === 'then' || key === 'toJSON') return undefined
      return key in methods ? methods[key as keyof typeof methods](handle) : ray(instance, join(at, key))
    },
    set() { throw new Error(`Assign with .set(…)`) },
  }) as Ray<T>
}

/** Several fields at once, as one step (one undo). */
export function commits(graph: Graph, at: Location, fields: Record<string, Value | undefined>): Commit[] {
  return Object.entries(fields).filter(([, v]) => v !== undefined).flatMap(([key, value]) =>
    graph.at(join(at, key)).count === 1 && JSON.stringify(graph.at(join(at, key)).one!.value) === JSON.stringify(value) ? [] : [graph.set(join(at, key), value!)])
}

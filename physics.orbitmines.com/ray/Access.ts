// Who may: only *who*, at a location (Ray's Access.ray). What a location does not say, the one above it says, at the same
// method. There are no accounts here: who someone is, is which links they hold. `#<hash>` is whoever holds that link, and
// `@here` whoever sits at the computer that serves this.
import type { Commit, Graph, Value } from './Graph.ts'
import { type Location, type Method, WHO, join, upwards, valid } from './Location.ts'

/** A caller is a superposition of names. Verified by the server. */
export type Caller = { me: string, names: ReadonlySet<string> }
export const HERE = '@here', SYSTEM = '@physics'
export const system: Caller = { me: SYSTEM, names: new Set([SYSTEM, HERE]) }

export function allows(graph: Graph, caller: Caller, at: Location, method: Method = ''): boolean {
  if (caller.names.has(SYSTEM)) return true
  for (const x of upwards(at)) {
    const here = graph.at(join(x, method, WHO))
    if (here.count) return here.some(e => caller.names.has(String(e.value)))
  }
  return false
}
/** Who may is said by the server alone; everything else by whom it says. */
export const mayCommit = (graph: Graph, caller: Caller, { at }: Commit) =>
  caller.names.has(SYSTEM) || (valid(at) && !at.split('/').includes(WHO) && allows(graph, caller, at, '='))
export const say = (graph: Graph, at: Location, method: Method, who: Value[]): Commit =>
  ({ ...graph.set(join(at, method, WHO), who[0]), add: who.map((value, i) => ({ id: `${i}${Math.random().toString(36).slice(2)}`, value })) })

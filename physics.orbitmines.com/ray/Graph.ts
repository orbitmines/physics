import { Many } from './Many.ts'
import { type Location, depth, parent, name, uuid } from './Location.ts'

export type Value = string | number | boolean | null | Value[] | { [key: string]: Value }
/** One of the values at a location: what, by whom, when. */
export type Entry = { id: string, value: Value, who: string, when: number }
/** Any mutation is an assignment somewhere: entries added to, and entries removed from a location. `drop` takes what is under it. */
export type Commit = { id: string, at: Location, add?: { id: string, value: Value }[], remove?: string[], drop?: true, who?: string, when?: number }

/** Every instance (the server, each page) holds one of these: all of it, or a mirror of what it may read. */
export class Graph {
  private entries = new Map<Location, Map<string, Entry>>()
  private below = new Map<Location, Set<string>>()
  private listeners = new Map<string, Set<() => void>>()
  private versions = new Map<string, number>()

  // ---- Reading ----
  at(at: Location): Many<Entry> {
    const here = this.entries.get(at)
    if (!here) return new Many()
    return new Many(here.size === 1 ? here.values() : [...here.values()].sort((a, b) => b.when - a.when || (a.id < b.id ? 1 : -1)))
  }
  has(at: Location) { return this.entries.has(at) }
  children(at: Location): string[] { return [...this.below.get(at) ?? []] }
  *walk(at: Location, max = Infinity): Generator<Location> {
    if (this.entries.has(at)) yield at
    if (max > 0) for (const child of this.below.get(at) ?? []) yield* this.walk(at ? `${at}/${child}` : child, max - 1)
  }

  // ---- Writing ----
  /** Applies a commit, and gives what it removed: together they make its inverse. */
  apply(commit: Commit): { at: Location, entry: Entry }[] {
    const gone: { at: Location, entry: Entry }[] = []
    if (commit.drop) for (const at of [...this.walk(commit.at)]) {
      for (const entry of this.entries.get(at)!.values()) gone.push({ at, entry })
      this.entries.delete(at)
      this.prune(at)
      this.touch(at)
    }
    for (const id of commit.remove ?? []) {
      const entry = this.entries.get(commit.at)?.get(id)
      if (entry) { gone.push({ at: commit.at, entry }); this.take(commit.at, id) }
    }
    for (const { id, value } of commit.add ?? [])
      this.put(commit.at, { id, value, who: commit.who ?? '', when: commit.when ?? Date.now() })
    this.touch(commit.at)
    return gone
  }
  put(at: Location, entry: Entry) {
    let here = this.entries.get(at)
    if (!here) {
      this.entries.set(at, here = new Map())
      for (let x = at; x; x = parent(x)) {
        const above = parent(x)
        let set = this.below.get(above)
        if (!set) this.below.set(above, set = new Set())
        if (set.has(name(x))) break
        set.add(name(x))
        this.bump(`keys:${above}`)
      }
    }
    here.set(entry.id, entry)
  }
  take(at: Location, id: string) {
    const here = this.entries.get(at)
    if (!here?.delete(id) || here.size) return
    this.entries.delete(at)
    this.prune(at)
  }
  private prune(at: Location) {
    for (let x = at; x && !this.entries.has(x) && !this.below.get(x)?.size; x = parent(x)) {
      this.below.delete(x)
      this.below.get(parent(x))?.delete(name(x))
      this.bump(`keys:${parent(x)}`)
    }
  }
  /** What a mirror holds under a location is replaced by what its source says. */
  replace(prefix: Location, max: number, entries: [Location, Entry][]) {
    for (const at of [...this.walk(prefix)]) if (depth(at, prefix) <= max) {
      for (const id of [...this.entries.get(at)!.keys()]) this.take(at, id)
      this.touch(at)
    }
    for (const [at, entry] of entries) { this.put(at, entry); this.touch(at) }
    this.touch(prefix)
  }

  // ---- Following ----
  private bump(key: string) {
    this.versions.set(key, (this.versions.get(key) ?? 0) + 1)
    this.listeners.get(key)?.forEach(f => f())
  }
  touch(at: Location) { for (let x = at; x; x = parent(x)) this.bump(x) }
  /** Any change at or under a location; with `keys:` before it, only which children there are. */
  version(key: string) { return this.versions.get(key) ?? 0 }
  follow(key: string, f: () => void) {
    let set = this.listeners.get(key)
    if (!set) this.listeners.set(key, set = new Set())
    set.add(f)
    return () => { set.delete(f); if (!set.size) this.listeners.delete(key) }
  }

  // ---- Commits, made against what is held now ----
  set(at: Location, value: Value): Commit { return { id: uuid(), at, remove: this.at(at).map(x => x.id).values.slice(), add: [{ id: uuid(), value }] } }
  add(at: Location, value: Value): Commit { return { id: uuid(), at, add: [{ id: uuid(), value }] } }
  remove(at: Location, value?: Value): Commit {
    const same = JSON.stringify(value)
    return { id: uuid(), at, remove: this.at(at).where(x => value === undefined || JSON.stringify(x.value) === same).map(x => x.id).values.slice() }
  }
  drop(at: Location): Commit { return { id: uuid(), at, drop: true } }
}

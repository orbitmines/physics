// Sessions, one file each: what is at every location, and what was done to it, so that it can be undone.
import { createHash, randomBytes } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Graph, type Commit, type Entry, type Value } from '../ray/Graph.ts'
import { HERE, allows, say, type Caller } from '../ray/Access.ts'
import { WHO } from '../ray/Location.ts'
import type { Step } from '../session/Session.ts'
import { config, log } from './config.ts'

export const hashed = (key: string) => `#${createHash('sha256').update(key).digest('base64url')}`
/** From the link that may change things follows the one that may only look; not the other way round. */
export const viewing = (key: string) => createHash('sha256').update(`only looking:${key}`).digest('base64url').slice(0, 24)
type Done = Step & { commits: Commit[], back: Commit[], /** Whose it is, also when they come back: never sent to others. */ by?: string }
type Kept = { id: string, key: string, tick?: number, entries: [string, Entry][], steps: Done[] }
const OPEN = /^(clock|look|talk|name|note|offer|chosen|published)(\/|$)/, ID = /^@[a-z0-9]{6,20}$/

export class Stored {
  readonly graph = new Graph()
  steps: Done[] = []
  readonly id: string
  /** Kept so that its owner can share it again; it never leaves but in a link they ask for. */
  readonly key: string
  used = Date.now()
  /** Where it was when it was last run: the rest follows from the setup. */
  tick = 0
  timer?: NodeJS.Timeout; /** Removed: never written again. */ dropped = false
  /** `again`: made by undo or redo, so it is news to its author too. */
  onchange: (commits: Commit[], who: string, again?: boolean) => void = () => { }
  onsteps: () => void = () => { }
  /** Told after each save, and when one is removed: the repository's copy (Repo.ts). */
  static saved: (s: Stored) => void = () => { }
  static gone: (id: string) => void = () => { }
  constructor(id: string, key: string) { this.id = id; this.key = key }
  get file() { return join(config.data, `${this.id.slice(1)}.json`) }
  commit(commits: Commit[], who: string, name: string, what = '', by = who) {
    const when = Date.now(), made = commits.map(c => ({ ...c, who, when })), back: Commit[] = []
    for (const c of made) { const gone = this.graph.apply(c); back.unshift({ id: c.id, at: c.at, remove: c.add?.map(a => a.id) ?? [] }, ...gone.map(({ at, entry }) => ({ id: c.id, at, add: [{ id: entry.id, value: entry.value }] }))) }
    const own = made.filter(c => !OPEN.test(c.at.slice(this.id.length + 1)))
    if (own.length && what !== '-') {
      const at = (cs: Commit[]) => [...new Set(cs.map(c => c.at))].sort().join(), last = this.steps.at(-1)
      // Dragging something is one step, not a hundred.
      if (last && !last.undone && last.who === who && when - last.when < 2000 && at(last.commits) === at(made) && last.what === what) { last.commits = made; last.when = when }
      else { this.steps = [...this.steps.filter(s => !s.undone || s.when > when - 36e5), { id: randomBytes(6).toString('hex'), who, name, when, what: what || 'changed something', commits: made, back, by }].slice(-300) }
      this.onsteps()
    }
    this.onchange(made, who); this.save()
  }
  /** What one step did is taken back, whatever was done after it; or done again. Without saying which: the last of their own. */
  undo(id: string | undefined, again: boolean, by?: string) {
    const own = this.steps.filter(x => by === undefined || (x.by ?? x.who) === by), s = id ? this.steps.find(x => x.id === id) : again ? own.find((x, i) => x.undone && own.slice(i).every(y => y.undone)) : own.filter(x => !x.undone).at(-1)
    if (!s || !!s.undone !== again) return false
    const commits = again ? s.commits : s.back, when = Date.now(); for (const c of commits) this.graph.apply({ ...c, when }); s.undone = !again
    this.onchange(commits.map(c => ({ ...c, when })), s.who, true); this.onsteps(); this.save(); return s
  }
  /** Without what only the server keeps; whose it is only as `of`, a short hash of the browser's own key, which that browser can make and no other. */
  shown(): Step[] { return this.steps.slice(-100).map(({ commits: _, back: __, by, ...s }) => ({ ...s, of: createHash('sha256').update(String(by ?? s.who)).digest('base64url').slice(0, 12) })) }
  save() { this.used = Date.now(); this.timer ??= setTimeout(() => this.now(), 700) }
  now() {
    clearTimeout(this.timer); this.timer = undefined; if (this.dropped) return
    const entries: [string, Entry][] = []; for (const at of this.graph.walk('')) for (const e of this.graph.at(at)) entries.push([at, e])
    const kept: Kept = { id: this.id, key: this.key, tick: this.tick, entries, steps: this.steps.slice(-100) }
    try { writeFileSync(this.file + '.new', JSON.stringify(kept), { mode: 0o600 }); renameSync(this.file + '.new', this.file); Stored.saved(this) } catch (e) { log('A session could not be saved:', (e as Error).message) }
  }
  may(caller: Caller) { return { look: allows(this.graph, caller, this.id), edit: allows(this.graph, caller, this.id, '='), run: allows(this.graph, caller, this.id, '()') } }
}
export class Store {
  private open = new Map<string, Stored>()
  get(id: string): Stored | undefined {
    if (!ID.test(id)) return; const had = this.open.get(id); if (had) return had
    const at = join(config.data, `${id.slice(1)}.json`); if (!existsSync(at)) return
    try { const k = JSON.parse(readFileSync(at, 'utf8')) as Kept, s = new Stored(id, k.key); for (const [x, e] of k.entries) s.graph.put(x, e); s.steps = k.steps ?? []; s.tick = k.tick ?? 0; this.open.set(id, s); return s } catch (e) { log(`${at} can't be read:`, (e as Error).message) }
  }
  make(): Stored {
    const s = new Stored(`@${randomBytes(5).toString('hex')}`, randomBytes(18).toString('base64url')); this.open.set(s.id, s)
    const edit = hashed(s.key), view = hashed(viewing(s.key))
    for (const c of [say(s.graph, s.id, '', [HERE, edit, view]), say(s.graph, s.id, '=', [HERE, edit]), say(s.graph, s.id, '()', [HERE]), say(s.graph, `${s.id}/allow`, '=', [HERE])]) s.graph.apply(c)
    return s
  }
  list() {
    const when = new Map(readdirSync(config.data).filter(x => /^[a-z0-9]{6,20}\.json$/.test(x)).map(x => [`@${x.slice(0, -5)}`, statSync(join(config.data, x)).mtimeMs])); for (const s of this.open.values()) when.set(s.id, Math.max(when.get(s.id) ?? 0, s.used)) // one just begun may not be written yet
    return [...when].map(([id, when]) => ({ id, when })).sort((a, b) => b.when - a.when).slice(0, 60)
      .map(x => ({ ...x, name: String(this.get(x.id)?.graph.at(`${x.id}/name`).one?.value ?? 'Session') }))
  }
  latest() { const [first] = [...this.open.values()].sort((a, b) => b.used - a.used), [x] = this.list(); return first ?? (x && this.get(x.id)) }
  drop(id: string) { const s = this.get(id); if (!s) return; this.open.delete(id); /* a save still to come would write it back */ clearTimeout(s.timer); s.timer = undefined; s.dropped = true; rmSync(s.file, { force: true }); Stored.gone(id); /* and the picture of it on the projects' tile */ rmSync(join(config.data, 'thumbs', `${id.slice(1)}.webp`), { force: true }) }
  close() { for (const s of this.open.values()) s.now() }
}
export { WHO, type Value }

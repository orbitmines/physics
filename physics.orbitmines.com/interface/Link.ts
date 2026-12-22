// This page's end of a session: a mirror of its graph, who else is there, and the world, run here or sent by who runs it.
import type { There } from '../session/Offers.ts'
import { useSyncExternalStore } from 'react'
import { Graph, type Commit, type Entry, type Value } from '../ray/Graph.ts'
import { uuid } from '../ray/Location.ts'
import { system } from '../ray/Access.ts'
import type { Instance } from '../ray/Ray.ts'
import { clockOf, key, levelOf, lookOf, setupOf, session, type About, type Down, type Peer, type Session, type Step, type Up } from '../session/Session.ts'
import type { Shown, Saved } from '../session/Runner.ts'
import { spaceOf } from '../session/Runner.ts'
import { unpack } from '../session/Pack.ts'
import type { Selection, Space } from '../physics/Space.ts'
import type { Setup } from '../physics/World.ts'
void system
type Saying = { id: string, text: string, tool?: string, name: string }
const self = () => { try { let x = localStorage.getItem('self'); if (!x) localStorage.setItem('self', x = `${uuid()}${uuid()}`); return x } catch { return undefined } }
export class Link implements Instance {
  readonly graph = new Graph()
  readonly id: string
  readonly key: string | undefined
  session: Session
  me = ''
  ticket = ''
  may = { edit: false, run: false }
  here = false
  peers: Peer[] = []
  host = ''
  steps: Step[] = []
  saying: Saying | null = null
  problem = ''
  /** Said once, and gone after a while. */
  notice = ''
  joined = false
  gone = false
  shown: Shown | null = null
  shownAt = 0
  setup: Setup | null = null
  space: Space | null = null
  views = new Map<string, number[]>()
  picture: () => Promise<string> = async () => ''
  /** What is there now, for what is offered (session/Offers.ts): the space's dimension, the theory's fields, what is in it. */
  get there(): There { const id = this.id, g = this.graph, s = g.at(`${id}/space`).one?.value as { ends?: string[] } | undefined; return { D: this.space?.D ?? 3, carried: (g.at(`${id}/theory/carried`).one?.value as string[] | undefined) ?? [], bodies: g.children(`${id}/sources`).length, joined: !!s?.ends?.some(e => e !== 'open'), data: 0 } }
  /** Where one of the repository's pictures is shown, what it shows: asked before the world's own (Visual.tsx). */
  pictured: (() => Promise<string>) | null = null
  /** How the repository's picture that is shown is set up, for a model: said by what draws it. */
  about: () => Promise<any> = async () => null
  private socket?: WebSocket
  private asked = new Map<number, [(x: any) => void, (e: Error) => void]>()
  private n = 0
  private listeners = new Set<() => void>()
  /** How often each dataset was changed since this page opened, and by whom last: what reads it is made again. */
  data: Record<string, number> = {}
  dataBy = ''
  private version = 0
  private worker?: Worker
  private saved?: Uint8Array
  private wants = new Map<number, (s: Saved[]) => void>()
  private running = false
  private said = ''
  private t?: ReturnType<typeof setTimeout>
  private away = 500
  /** Where it was when it was last run, before anything is shown here. */
  private was = 0
  private told = -1
  private telling?: ReturnType<typeof setTimeout>
  /** What is chosen in space here: said along with anything said. */
  chosen: Selection | null = null
  /** Which steps are this browser's own (Step.of). */
  ofMe = ''
  /** What others (or a model) changed here and this page has not opened since: `space`, `sources/<k>`, `theory/rules/<k>`, `look`… */
  fresh = new Set<string>()
  /** Seen: no longer marked as changed by others. */
  seen(...what: string[]) { let n = 0; for (const w of what) if (this.fresh.delete(w)) n++; if (n) this.changed() }
  /** The last of one's own steps that undo would take back, and that redo would do again. */
  get ownLast() { const own = this.steps.filter(s => s.of && s.of === this.ofMe); return { undo: own.filter(s => !s.undone).at(-1), redo: own.find((s, i) => s.undone && own.slice(i).every(y => y.undone)) } }
  private readonly name: () => string
  constructor(id: string, key: string | undefined, name: () => string) { this.id = `@${id}`; this.key = key; this.name = name; this.session = session(this, this.id); this.connect(); this.graph.follow(this.id, () => this.changed())
    // A page that is left may be kept by the browser with its connection open: it would go on running what nobody sees.
    addEventListener('pagehide', () => { this.where(); this.socket?.close() }); addEventListener('pageshow', e => { if (e.persisted && !this.socket && !this.gone) this.connect() })
  }

  // ---- Following ----
  bump = () => { this.version++; this.listeners.forEach(f => f()) }
  follow = (f: () => void) => { this.listeners.add(f); return () => { this.listeners.delete(f) } }
  now = () => this.version
  tell(says: string) { this.notice = says; this.bump(); setTimeout(() => { if (this.notice === says) { this.notice = ''; this.bump() } }, 5000) }

  // ---- The server ----
  private connect() {
    const s = this.socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ray`); s.binaryType = 'arraybuffer'
    s.onopen = () => { const me = self(); this.send({ hello: this.id, key: this.key, self: me, name: this.name() }); if (me && crypto.subtle) { /* as the server keeps it (Hub: `#` and a hash of the key), hashed once more */ const b64 = (h: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(h))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), sha = (x: string) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(x)); void sha(me.slice(0, 80)).then(h => sha(`#${b64(h)}`)).then(h => { this.ofMe = b64(h).slice(0, 12); this.changed() }) } }
    // A connection the server took and never answered (as one made while it starts again can be) is let go and made anew: else the page waits on it for ever.
    setTimeout(() => { if (this.socket === s && !this.joined && !this.gone) s.close() }, 5000)
    s.onclose = () => { this.socket = undefined; if (this.gone) return; this.joined = false; this.peers = []; this.host = ''; this.decide(); this.bump(); setTimeout(() => { if (!this.socket && !this.gone) this.connect() }, this.away = Math.min(8000, this.away * 1.6)) }
    s.onmessage = ({ data }) => typeof data === 'string' ? this.got(JSON.parse(data)) : void this.bytes(new Uint8Array(data as ArrayBuffer))
  }
  send(x: Up) { if (this.socket?.readyState === 1) this.socket.send(JSON.stringify(x)) }
  /** How often what the pictures run was generated again. */
  anew = 0
  ask<T = any>(what: string, args: Record<string, unknown> = {}): Promise<T> { const n = ++this.n; if (this.socket?.readyState !== 1) return Promise.reject(new Error('Not connected')); this.send({ ask: what, args: args as Record<string, Value>, n }); return new Promise((a, b) => this.asked.set(n, [a, b])) }
  private got(m: Down) {
    if ('welcome' in m) { const w = m.welcome; this.me = w.me; this.may = w.may; this.here = w.here; this.ticket = w.ticket; this.was = w.tick ?? 0; this.joined = true; this.away = 500; this.graph.replace(this.id, Infinity, w.entries as [string, Entry][]); this.changed() }
    else if ('commit' in m) { /* one's own change is here already; one's own undone or done again is not */ if (m.who !== this.me || m.again) for (const c of m.commit) this.graph.apply(c); if (m.who !== this.me) for (const c of m.commit) { const p = c.at.slice(this.id.length + 1).split('/'); if (c.at.startsWith(`${this.id}/`) && p[0]) this.fresh.add(p[0] === 'sources' || p[0] === 'views' || (p[0] === 'theory' && p[1] === 'rules') ? p.slice(0, p[0] === 'theory' ? 3 : 2).join('/') : p[0]) } }
    else if ('peers' in m) { this.peers = m.peers; this.host = m.host; for (const p of m.peers) if (p.view) this.views.set(p.id, p.view); this.decide() }
    else if ('steps' in m) this.steps = m.steps
    else if ('data' in m) { if (m.data === '*') this.anew++; else this.data = { ...this.data, [m.data]: (this.data[m.data] ?? 0) + 1 }; this.dataBy = m.by }
    else if ('view' in m) this.views.set(m.of, m.view)
    else if ('answer' in m) { this.asked.get(m.n)?.[0](m.answer); this.asked.delete(m.n) }
    else if ('failed' in m) { if (m.n !== undefined) { this.asked.get(m.n)?.[1](new Error(m.failed)); this.asked.delete(m.n) } else if (!this.joined) { this.problem = m.failed; this.gone = true; this.socket?.close() } else { this.tell(m.failed); this.socket?.close() } }
    else if ('say' in m) this.saying = m.say.done ? null : { id: m.say.id, text: m.say.text ?? '', tool: m.say.tool, name: m.say.name }
    else if ('wants' in m) void (m.wants === 'about' ? this.about() : this.picture()).then(value => this.send({ answer: m.id, value }))
    this.bump()
  }
  private async bytes(x: Uint8Array) {
    if (x[0] === 2) { this.saved = x.slice(1); return }
    // One at a time, and only the latest of those that came meanwhile: else a slow device falls behind, or shows them out of order.
    this.coming = x; if (this.opening) return; this.opening = true
    while (this.coming) { const next = this.coming; this.coming = undefined; if (this.running) break; try { const s = await unpack<Shown>(next.subarray(1)); if (!this.running) this.show(s) } catch { /* the next one */ } }
    this.coming = undefined; this.opening = false
  }
  private coming?: Uint8Array
  private opening = false
  commit(...commits: Commit[]) { this.done('', ...commits) }
  /** Done here at once, and sent: what it was is said beside it, so that it can be found and undone. */
  done(what: string, ...commits: Commit[]) {
    if (!commits.length) return; if (!this.may.edit) return this.tell('This link only looks: ask for one that may change things')
    if (!this.joined) return this.tell('Not connected: nothing is changed until it is again')
    for (const c of commits) this.graph.apply({ ...c, who: this.me, when: Date.now() }); this.send({ commit: commits, what })
    this.did = what; const was = what; clearTimeout(this.didTimer); this.didTimer = setTimeout(() => { if (this.did === was) { this.did = ''; this.bump() } }, 4500)
  }
  /** What this page did last, said for a moment with a way to take it back. */
  did = ''
  private didTimer?: ReturnType<typeof setTimeout>
  /** Whether a model may be talked to here: whoever has this running, and others where they said so. */
  get talks() { return this.may.edit && (this.here || (this.graph.at(`${this.id}/allow`).one?.value as { talk?: boolean } | undefined)?.talk === true) }
  /** Said in the conversation, about some part of the session where that is given. Its key there. */
  say(text: string, about: About = {}) { const when = Date.now(), k = `${when}${key()}`, of = { ...about, ...(this.chosen && JSON.stringify(this.chosen).length < 20000 ? { chosen: this.chosen } : {}) }; this.commit(this.graph.set(`${this.id}/talk/${k}`, { who: this.me, name: this.name(), text: text.trim(), when, ...(Object.keys(of).length ? { about: of } : {}) } as unknown as Value)); return k }
  undo(id?: string) { this.send({ undo: id ?? '' }) }
  redo(id?: string) { this.send({ redo: id ?? '' }) }

  // ---- The world ----
  get mine() { return this.running }
  /** Whether it is run here: where this page was given it, or where nobody else does. */
  private decide() {
    const run = this.joined && this.host === this.me || !this.host || !this.joined
    if (run !== this.running) {
      this.running = run
      if (run) { this.worker = new Worker('/runner.js', { type: 'module' }); this.worker.onmessage = e => this.ran(e.data); this.worker.onerror = e => { this.problem = e.message || 'The runner did not start'; this.bump() }; this.said = ''; this.load(this.saved, this.shown?.tick ?? this.was) } else { this.worker?.terminate(); this.worker = undefined }
    }
    this.worker?.postMessage({ sharing: this.host === this.me && this.peers.length > 1 })
  }
  private ran(m: { shown?: Shown, share?: 1 | 2, bytes?: Uint8Array, failed?: string, state?: number, saved?: Saved[] }) {
    if (m.shown) { if (this.problem) { this.problem = ''; this.bump() } this.show(m.shown) }
    if (m.share && m.bytes) { if (m.share === 2) this.saved = m.bytes; const all = new Uint8Array(m.bytes.length + 1); all[0] = m.share; all.set(m.bytes, 1); if (this.socket?.readyState === 1 && this.socket.bufferedAmount < 8e6) this.socket.send(all) }
    if (m.failed) { this.problem = m.failed; this.bump() }
    if (m.state !== undefined) { this.wants.get(m.state)?.(m.saved!); this.wants.delete(m.state) }
  }
  private show(s: Shown) { this.shown = s; this.shownAt = performance.now(); if (this.running && this.told !== s.tick) this.telling ??= setTimeout(() => this.where(), 1500); this.moments.forEach(f => f()) }
  /** Which tick it is at, for whoever goes on with it. */
  private where() { clearTimeout(this.telling); this.telling = undefined; if (this.running && this.joined && this.shown && this.told !== this.shown.tick) this.send({ tick: this.told = this.shown.tick }) }
  readonly moments = new Set<() => void>()
  state(): Promise<Saved[]> { if (!this.worker) return Promise.reject(new Error('Another page runs this: take it over first')); const n = ++this.n; this.worker.postMessage({ state: n }); return new Promise(r => this.wants.set(n, r)) }
  private changed() { clearTimeout(this.t); this.t = setTimeout(() => this.load(), 40); this.bump(); this.follows() }
  /** Opened here at: a session someone pointed those watching to after this is gone to (\`open\`, server/Tools.ts). */
  private readonly since = Date.now()
  private going = false
  private follows() {
    const to = this.graph.at(`${this.id}/goto`).one?.value as { id?: string, when?: number } | undefined
    if (!to?.id || (to.when ?? 0) <= this.since || to.id === this.id || this.going) return
    this.going = true; void fetch(`/goto?id=${encodeURIComponent(to.id)}`).then(r => r.ok ? r.json() : Promise.reject(new Error())).then((x: { link: string }) => location.assign(x.link)).catch(() => { setTimeout(() => { this.going = false; this.follows() }, 2000) })
  }
  private load(from?: Uint8Array, tick?: number) {
    if (!this.graph.has(`${this.id}/space`)) return
    try {
      const setup = setupOf(this.graph, this.id), level = levelOf(this.graph, this.id), clock = clockOf(this.graph, this.id), text = JSON.stringify([setup, level, lookOf(this.graph, this.id).exposure]), shape = JSON.stringify([setup.space, setup.events.filter(e => ['join', 'part', 'remove'].includes(e.edit.do))])
      if (shape !== this.shape) { this.space = spaceOf(setup); this.shape = shape }
      this.setup = setup
      if (text !== this.said || from || tick !== undefined) { this.said = text; this.worker?.postMessage({ load: { setup, level, exposing: lookOf(this.graph, this.id).exposure, from, ...(tick ? { on: { clock, tick } } : {}) } }) }
      this.worker?.postMessage({ clock }); if (!this.worker) this.problem = ''
    } catch (e) { this.problem = (e as Error).message }
    this.bump()
  }
  private shape = ''
  close() { this.gone = true; this.worker?.terminate(); this.socket?.close() }
}
export const useLink = (l: Link) => useSyncExternalStore(l.follow, l.now)

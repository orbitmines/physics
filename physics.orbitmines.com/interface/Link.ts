// This page's end of a session: a mirror of its graph, who else is there, and the world, run here or sent by who runs it.
import { useSyncExternalStore } from 'react'
import { Graph, type Commit, type Entry, type Value } from '../ray/Graph.ts'
import { system } from '../ray/Access.ts'
import type { Instance } from '../ray/Ray.ts'
import { clockOf, levelOf, lookOf, setupOf, session, type Down, type Peer, type Session, type Step, type Up } from '../session/Session.ts'
import type { Shown, Saved } from '../session/Runner.ts'
import { spaceOf } from '../session/Runner.ts'
import { unpack } from '../session/Pack.ts'
import type { Space } from '../physics/Space.ts'
import type { Setup } from '../physics/World.ts'
void system
type Saying = { id: string, text: string, tool?: string, name: string }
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
  private socket?: WebSocket
  private asked = new Map<number, [(x: any) => void, (e: Error) => void]>()
  private n = 0
  private listeners = new Set<() => void>()
  private version = 0
  private worker?: Worker
  private saved?: Uint8Array
  private wants = new Map<number, (s: Saved[]) => void>()
  private running = false
  private said = ''
  private t?: ReturnType<typeof setTimeout>
  private away = 500
  private readonly name: () => string
  constructor(id: string, key: string | undefined, name: () => string) { this.id = `@${id}`; this.key = key; this.name = name; this.session = session(this, this.id); this.connect(); this.graph.follow(this.id, () => this.changed()) }

  // ---- Following ----
  bump = () => { this.version++; this.listeners.forEach(f => f()) }
  follow = (f: () => void) => { this.listeners.add(f); return () => { this.listeners.delete(f) } }
  now = () => this.version
  tell(says: string) { this.notice = says; this.bump(); setTimeout(() => { if (this.notice === says) { this.notice = ''; this.bump() } }, 5000) }

  // ---- The server ----
  private connect() {
    const s = this.socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ray`); s.binaryType = 'arraybuffer'
    s.onopen = () => this.send({ hello: this.id, key: this.key, name: this.name() })
    s.onclose = () => { this.socket = undefined; if (this.gone) return; this.joined = false; this.peers = []; this.host = ''; this.decide(); this.bump(); setTimeout(() => this.connect(), this.away = Math.min(8000, this.away * 1.6)) }
    s.onmessage = ({ data }) => typeof data === 'string' ? this.got(JSON.parse(data)) : void this.bytes(new Uint8Array(data as ArrayBuffer))
  }
  send(x: Up) { if (this.socket?.readyState === 1) this.socket.send(JSON.stringify(x)) }
  ask<T = any>(what: string, args: Record<string, unknown> = {}): Promise<T> { const n = ++this.n; if (this.socket?.readyState !== 1) return Promise.reject(new Error('Not connected')); this.send({ ask: what, args: args as Record<string, Value>, n }); return new Promise((a, b) => this.asked.set(n, [a, b])) }
  private got(m: Down) {
    if ('welcome' in m) { const w = m.welcome; this.me = w.me; this.may = w.may; this.here = w.here; this.ticket = w.ticket; this.joined = true; this.away = 500; this.graph.replace(this.id, Infinity, w.entries as [string, Entry][]); this.changed() }
    else if ('commit' in m) { if (m.who !== this.me) for (const c of m.commit) this.graph.apply(c) }
    else if ('peers' in m) { this.peers = m.peers; this.host = m.host; for (const p of m.peers) if (p.view) this.views.set(p.id, p.view); this.decide() }
    else if ('steps' in m) this.steps = m.steps
    else if ('view' in m) this.views.set(m.of, m.view)
    else if ('answer' in m) { this.asked.get(m.n)?.[0](m.answer); this.asked.delete(m.n) }
    else if ('failed' in m) { if (m.n !== undefined) { this.asked.get(m.n)?.[1](new Error(m.failed)); this.asked.delete(m.n) } else if (!this.joined) { this.problem = m.failed; this.gone = true; this.socket?.close() } else { this.tell(m.failed); this.socket?.close() } }
    else if ('say' in m) this.saying = m.say.done ? null : { id: m.say.id, text: m.say.text ?? '', tool: m.say.tool, name: m.say.name }
    else if ('wants' in m) void this.picture().then(value => this.send({ answer: m.id, value }))
    this.bump()
  }
  private async bytes(x: Uint8Array) {
    if (x[0] === 2) { this.saved = x.slice(1); return }
    if (this.running) return
    try { this.show(await unpack<Shown>(x.subarray(1))) } catch { /* the next one */ }
  }
  commit(...commits: Commit[]) { this.done('', ...commits) }
  /** Done here at once, and sent: what it was is said beside it, so that it can be found and undone. */
  done(what: string, ...commits: Commit[]) {
    if (!commits.length) return; if (!this.may.edit) return this.tell('This link only looks: ask for one that may change things')
    if (!this.joined) return this.tell('Not connected: nothing is changed until it is again')
    for (const c of commits) this.graph.apply({ ...c, who: this.me, when: Date.now() }); this.send({ commit: commits, what })
  }
  undo(id?: string) { this.send({ undo: id ?? '' }) }
  redo(id?: string) { this.send({ redo: id ?? '' }) }

  // ---- The world ----
  get mine() { return this.running }
  /** Whether it is run here: where this page was given it, or where nobody else does. */
  private decide() {
    const run = this.joined && this.host === this.me || !this.host || !this.joined
    if (run !== this.running) {
      this.running = run
      if (run) { this.worker = new Worker('/runner.js', { type: 'module' }); this.worker.onmessage = e => this.ran(e.data); this.worker.onerror = e => { this.problem = e.message || 'The runner did not start'; this.bump() }; this.said = ''; this.load(this.saved) } else { this.worker?.terminate(); this.worker = undefined }
    }
    this.worker?.postMessage({ sharing: this.host === this.me && this.peers.length > 1 })
  }
  private ran(m: { shown?: Shown, share?: 1 | 2, bytes?: Uint8Array, failed?: string, state?: number, saved?: Saved[] }) {
    if (m.shown) { if (this.problem) { this.problem = ''; this.bump() } this.show(m.shown) }
    if (m.share && m.bytes) { if (m.share === 2) this.saved = m.bytes; const all = new Uint8Array(m.bytes.length + 1); all[0] = m.share; all.set(m.bytes, 1); if (this.socket?.readyState === 1 && this.socket.bufferedAmount < 8e6) this.socket.send(all) }
    if (m.failed) { this.problem = m.failed; this.bump() }
    if (m.state !== undefined) { this.wants.get(m.state)?.(m.saved!); this.wants.delete(m.state) }
  }
  private show(s: Shown) { this.shown = s; this.shownAt = performance.now(); this.moments.forEach(f => f()) }
  readonly moments = new Set<() => void>()
  state(): Promise<Saved[]> { if (!this.worker) return Promise.reject(new Error('Another page runs this: take it over first')); const n = ++this.n; this.worker.postMessage({ state: n }); return new Promise(r => this.wants.set(n, r)) }
  private changed() { clearTimeout(this.t); this.t = setTimeout(() => this.load(), 40); this.bump() }
  private load(from?: Uint8Array) {
    if (!this.graph.has(`${this.id}/space`)) return
    try {
      const setup = setupOf(this.graph, this.id), level = levelOf(this.graph, this.id), clock = clockOf(this.graph, this.id), text = JSON.stringify([setup, level, lookOf(this.graph, this.id).exposure]), shape = JSON.stringify([setup.space, setup.events.filter(e => ['join', 'part', 'remove'].includes(e.edit.do))])
      if (shape !== this.shape) { this.space = spaceOf(setup); this.shape = shape }
      this.setup = setup
      if (text !== this.said || from) { this.said = text; this.worker?.postMessage({ load: { setup, level, exposing: lookOf(this.graph, this.id).exposure, from } }) }
      this.worker?.postMessage({ clock }); if (!this.worker) this.problem = ''
    } catch (e) { this.problem = (e as Error).message }
    this.bump()
  }
  private shape = ''
  close() { this.gone = true; this.worker?.terminate(); this.socket?.close() }
}
export const useLink = (l: Link) => useSyncExternalStore(l.follow, l.now)

// Everyone who is in a session, and whose machine runs it: the first that came and may change it. When that one leaves,
// the next goes on from the last world it was sent.
import { randomBytes } from 'node:crypto'
import { HERE, allows, mayCommit, type Caller } from '../ray/Access.ts'
import type { Commit, Value } from '../ray/Graph.ts'
import { WHO, under, uuid } from '../ray/Location.ts'
import type { Down, Peer, Up } from '../session/Session.ts'
import { Socket } from './Socket.ts'
import { Store, hashed, viewing, type Stored } from './Store.ts'
import { log, owner } from './config.ts'

export const store = new Store()
type One = { socket?: Socket, peer: Peer, caller: Caller, by?: string, may: { look: boolean, edit: boolean, run: boolean }, stop?: () => void }
/** Told when a model changed the rules of a session: what someone described became a rule. */
export const described = new Set<(r: Room, who: string) => void>()
export class Room {
  readonly peers = new Set<One>()
  host = ''
  /** The last whole world, for whoever has to go on with it. */
  saved?: Buffer
  readonly stored: Stored
  readonly asked = new Map<string, (x: Value) => void>()
  constructor(stored: Stored) {
    this.stored = stored
    stored.onchange = (commit, who, again) => { this.all({ commit: commit.filter(c => !c.at.split('/').includes(WHO)), who, ...(again ? { again } : {}) }); if (who.startsWith('@model:') && commit.some(c => under(c.at, `${stored.id}/theory`) || c.at === `${stored.id}/theory`)) described.forEach(f => f(this, who)) }; stored.onsteps = () => this.all({ steps: stored.shown() })
  }
  all(x: Down, but?: One) { const text = JSON.stringify(x); for (const p of this.peers) if (p !== but) p.socket?.send(text) }
  bytes(kind: number, x: Uint8Array, but?: One) { const all = Buffer.concat([Buffer.from([kind]), x]); if (kind === 2) this.saved = all; for (const p of this.peers) if (p !== but && kind === 1) p.socket?.bytes(all) }
  join(p: One) { this.peers.add(p); if (!this.host && p.may.edit) this.host = p.peer.id; this.tell() }
  leave(p: One) { this.peers.delete(p); p.stop?.(); if (this.host === p.peer.id) this.give([...this.peers].find(x => x.may.edit)); else this.tell() }
  give(p?: One) { const was = this.host; this.host = p?.peer.id ?? ''; if (p && was !== this.host && this.saved) p.socket?.send(JSON.stringify({ room: 1 } satisfies Down)), p.socket?.bytes(this.saved); this.tell() }
  tell() { for (const p of this.peers) p.peer.host = p.peer.id === this.host; this.all({ peers: [...this.peers].map(p => p.peer), host: this.host }) }
  /** Asked of a page, which alone can see: a picture, or how what it shows is set up. */
  ask(what: 'picture' | 'about'): Promise<Value> {
    const pages = [...this.peers].filter(p => p.socket), to = pages.find(p => p.peer.id === this.host) ?? pages[0]
    if (!to) return Promise.reject(new Error('Nobody has this session open, so there is no picture of it: open its address in a browser'))
    const id = uuid(); to.socket!.send(JSON.stringify({ wants: what, id } satisfies Down))
    return new Promise((resolve, reject) => { const t = setTimeout(() => { this.asked.delete(id); reject(new Error('The page did not answer in time')) }, 15_000); this.asked.set(id, x => { clearTimeout(t); this.asked.delete(id); resolve(x) }) })
  }
}
const rooms = new Map<string, Room>()
/** Told to every page open here: a dataset changed, so whatever reads it is made again. */
export function everyone(x: Down) { for (const r of rooms.values()) r.all(x) }
export const room = (s: Stored) => { let r = rooms.get(s.id); if (!r) rooms.set(s.id, r = new Room(s)); return r }
/** The room of a session, where there is one now. */
export const roomOf = (id: string) => rooms.get(id)

export const callerOf = (here: boolean, key?: string): Caller => ({ me: here ? HERE : 'guest', names: new Set([...(here || key === owner ? [HERE] : []), ...(key ? [hashed(key)] : [])]) })
/** Whether someone may, and that what they give is what may be given. */
export function check(s: Stored, caller: Caller, commits: Commit[]): string | undefined {
  if (!Array.isArray(commits) || commits.length > 5000) return 'That is not a change'
  for (const c of commits) {
    if (!c || typeof c.at !== 'string' || c.at === s.id || !under(c.at, s.id) || !mayCommit(s.graph, caller, c)) return 'You may look here, and not change it'
    if (c.drop && [...s.graph.walk(c.at)].some(at => at.split('/').includes(WHO))) return 'That can\'t be taken away'
    if ((c.add !== undefined && !(Array.isArray(c.add) && c.add.length <= 50 && c.add.every(a => typeof a?.id === 'string' && a.id.length < 80 && a.value !== undefined))) || (c.remove !== undefined && !(Array.isArray(c.remove) && c.remove.every(x => typeof x === 'string'))) || JSON.stringify(c.add ?? 0).length > 1e6) return 'That is not a change'
  }
}
const cleaned = (cs: Commit[]) => cs.map(({ id, at, add, remove, drop }) => ({ id: String(id).slice(0, 80), at, ...(add ? { add: add.map(a => ({ id: a.id, value: a.value })) } : {}), ...(remove ? { remove } : {}), ...(drop ? { drop: true as const } : {}) }))
export type Asks = Record<string, (o: { stored: Stored, room: Room, caller: Caller, name: string, may: One['may'] }, args: Record<string, Value>) => Promise<Value> | Value>
/** Tickets for what a page loads by address: recordings. They hold for as long as the page is open. */
export const tickets = new Map<string, { id: string, here: boolean, edit: boolean }>()

export function connect(socket: Socket, here: boolean, asks: Asks, said: (room: Room, text: string, name: string, may: One['may'], about?: unknown) => void) {
  let at: Room | undefined, one: One | undefined; const ticket = randomBytes(16).toString('base64url'); tickets.set(ticket, { id: '', here, edit: false })
  const send = (x: Down) => socket.send(JSON.stringify(x))
  socket.onmessage = text => {
    let m: Up; try { m = JSON.parse(text) } catch { return socket.close(1003) }
    try {
      if ('hello' in m) {
        if (at) return; const key = typeof m.key === 'string' ? m.key.slice(0, 200) : undefined, caller = callerOf(here, key), s = store.get(String(m.hello)); if (!s) return send({ failed: 'There is no such session here, or it was removed' })
        const may = s.may(caller); if (!may.look) return send({ failed: 'This link doesn\'t open this session' })
        const me = randomBytes(5).toString('hex'), entries: [string, unknown][] = []; for (const x of s.graph.walk(s.id)) if (!x.split('/').includes(WHO)) for (const e of s.graph.at(x)) entries.push([x, e])
        tickets.set(ticket, { id: s.id, here: caller.names.has(HERE), edit: may.edit }); at = room(s); one = { socket, caller, may, by: typeof m.self === 'string' && m.self.length > 15 ? hashed(m.self.slice(0, 80)) : me, peer: { id: me, name: String(m.name ?? '').slice(0, 40) || 'Someone', host: false, kind: 'page' } }
        send({ welcome: { id: s.id, me, may, entries, here: caller.names.has(HERE), ticket, tick: s.tick } }); send({ steps: s.shown() }); at.join(one); if (at.saved && at.host !== me) socket.bytes(at.saved); return
      }
      if (!at || !one) return
      const s = at.stored
      if ('commit' in m) { const bad = check(s, one.caller, m.commit); if (bad) return send({ failed: bad }); s.commit(cleaned(m.commit), one.peer.id, one.peer.name, String(m.what ?? '').slice(0, 120), one.by) }
      else if ('undo' in m || 'redo' in m) { if (!one.may.edit) return send({ failed: 'You may look here, and not change it' }); const id = 'undo' in m ? m.undo : (m as { redo?: string }).redo; s.undo(typeof id === 'string' && id ? id : undefined, 'redo' in m, one.by) }
      else if ('view' in m) { if (Array.isArray(m.view) && m.view.length <= 12 && m.view.every(x => typeof x === 'number')) { one.peer.view = m.view; at.all({ view: m.view, of: one.peer.id }, one) } }
      else if ('tick' in m) { if (at.host === one.peer.id && Number.isSafeInteger(m.tick) && m.tick >= 0 && s.tick !== m.tick) { s.tick = m.tick; s.save() } }
      else if ('takeover' in m) { if (one.may.edit) at.give(one) }
      else if ('answer' in m) at.asked.get(String(m.answer))?.(m.value)
      else if ('ask' in m) {
        const n = m.n, f = Object.hasOwn(asks, m.ask) ? asks[m.ask] : undefined; if (!f) return send({ failed: 'That can\'t be asked', n })
        void Promise.resolve().then(() => f({ stored: s, room: at!, caller: one!.caller, name: one!.peer.name, may: one!.may }, (m as { args?: Record<string, Value> }).args ?? {})).then(answer => send({ answer: answer ?? null, n }), e => send({ failed: (e as Error).message, n }))
      }
      if ('commit' in m) for (const c of m.commit) if (c.at.startsWith(`${s.id}/talk/`)) { const v = c.add?.[0]?.value as { text?: string, about?: unknown } | undefined; if (typeof v?.text === 'string') said(at, v.text.slice(0, 20_000), one.peer.name, one.may, v.about) }
    } catch (e) { log('A message could not be followed:', e); send({ failed: 'That could not be done' }) }
  }
  // Only from the one whose machine runs it: a picture (1), or the whole world (2).
  socket.onbytes = x => { if (at && one && at.host === one.peer.id && (x[0] === 1 || x[0] === 2)) at.bytes(x[0], x.subarray(1), one) }
  socket.onclose = () => { tickets.delete(ticket); if (at && one) at.leave(one) }
}
export { allows, WHO }

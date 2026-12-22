import './ray.ts'
import http, { type IncomingMessage, type ServerResponse } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { basename, join } from 'node:path'
import { Worker } from 'node:worker_threads'
import { addresses, config, local, log, named, owner } from './config.ts'
import { Socket } from './Socket.ts'
import { HERE } from '../ray/Access.ts'
import type { Value } from '../ray/Graph.ts'
const { proving } = await import('./Proving.ts')
const { openPage } = await import('./Browser.ts')
const repo_ = await import('./Repository.ts'), edits_ = await import('./Edits.ts'), rays = await import('./RayService.ts')
const { meant } = await import('./Describing.ts')
const { callerOf, connect, described, everyone, room, roomOf, store, tickets } = await import('./Hub.ts'), { answer } = await import('./Mcp.ts'), models = await import('./Models.ts'), { recordings, recorded } = await import('./Recordings.ts'), { measured } = await import('./work.ts'), languages = await import('./Languages.ts'), { kept, keep, pictures, plain: plainOf } = await import('./Kept.ts'), projects = await import('./Projects.ts'), kept_ = await import('./Theories.ts'), memo_ = await import('./Memo.ts'), made_ = await import('./Made.ts'), data_ = await import('./Data.ts'), sets = await import('./Datasets.ts')
const { clockOf, levelOf, lookOf, setupOf, usePreset } = await import('../session/Session.ts'), { PRESETS } = await import('../session/Presets.ts'), { World } = await import('../physics/World.ts'), { viewing } = await import('./Store.ts'), { pages } = await import('./pages.ts')
type Room = ReturnType<typeof room>; type Asks = Parameters<typeof connect>[2]

const TYPES: Record<string, string> = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', webm: 'video/webm', json: 'application/json', f32: 'application/octet-stream', map: 'application/json' }
// Rules are made into programs in the page, which is what `unsafe-eval` is for; nothing is loaded from anywhere else.
const POLICY = `default-src 'none'; script-src 'self' 'unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self' ws: wss:; base-uri 'none'; form-action 'none'; frame-src 'self'; frame-ancestors 'none'`
const end = (r: ServerResponse, status: number, text = '') => void r.writeHead(status, { 'content-type': 'text/plain; charset=utf-8' }).end(text)
/** Whether this comes from the computer itself, and not through something that stands in front of it. */
const here = (q: IncomingMessage) => !config.url && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(q.socket.remoteAddress ?? '') && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(q.headers.host ?? '') && !['x-forwarded-for', 'forwarded', 'x-real-ip', 'cf-connecting-ip', 'via'].some(h => q.headers[h])
/** A page of another site can't speak as who has it open. */
const ours = (q: IncomingMessage) => { const o = q.headers.origin; if (!o) return true; try { return new URL(o).host === q.headers.host || o === config.url } catch { return false } }
const raw = async (q: IncomingMessage, most = 4e6) => { const parts: Buffer[] = []; let n = 0; for await (const x of q) { n += x.length; if (n > most) throw new Error('Too large'); parts.push(x) } return Buffer.concat(parts) }, body = async (q: IncomingMessage, most = 4e6) => (await raw(q, most)).toString('utf8')

// ---- The server as one who runs a session ----
const serving = new Map<string, () => void>()
function serve(r: Room) {
  if (serving.has(r.stored.id)) return; const { stored } = r, w = new Worker(new URL('./host.worker.ts', import.meta.url)), caller = callerOf(true)
  const load = (from?: Uint8Array, tick = 0) => { try { w.postMessage({ load: { setup: setupOf(stored.graph, stored.id), level: levelOf(stored.graph, stored.id), exposing: lookOf(stored.graph, stored.id).exposure, from, ...(tick ? { on: { clock: clockOf(stored.graph, stored.id), tick } } : {}) } }) } catch { /* said by who changed it */ } }, clock = () => w.postMessage({ clock: clockOf(stored.graph, stored.id) })
  const off = stored.graph.follow(stored.id, () => { clearTimeout(t); t = setTimeout(() => { load(); clock() }, 60) }); let t: NodeJS.Timeout
  const one = { peer: { id: `server${stored.id}`, name: 'This server', host: false, kind: 'server' as const }, caller, may: stored.may(caller), stop }
  function stop() { off(); clearTimeout(t); void w.terminate(); serving.delete(stored.id) }
  w.on('message', m => { if (m.failed) r.all({ failed: m.failed }); else if (m.tick !== undefined) { if (r.host === one.peer.id && stored.tick !== m.tick) { stored.tick = m.tick; stored.save() } } else if (r.host === one.peer.id) r.bytes(m.kind, m.bytes) }); w.on('error', e => { log('A session stopped here:', (e as Error).message); r.leave(one) })
  serving.set(stored.id, () => r.leave(one)); r.join(one); load(r.saved?.subarray(1), stored.tick); clock(); r.give(one)
}

// ---- What a page asks ----
const only = (names: ReadonlySet<string>) => { if (!names.has(HERE)) throw new Error('Only who has this running can do that') }
const asks: Asks = {
  links: ({ stored, may, caller }) => ({ look: viewing(stored.key), ...(may.edit ? { edit: stored.key } : {}), ...(caller.names.has(HERE) ? { addresses: config.url ? [config.url] : [`http://localhost:${config.port}`, ...(local ? [] : addresses().map(a => `http://${a}:${config.port}`))], local: local && !config.url } : {}) }),
  // Every dataset, read and changed the same way by anyone who may edit (and by a model, server/Tools.ts).
  datasets: () => sets.datasets() as unknown as Value,
  dataset: (_, { id, from, count }) => sets.readDataset(String(id), Number(from) || 0, Math.min(5000, Number(count) || 200)) as unknown as Value,
  change_dataset: ({ may, name }, { id, change }) => { if (!may.edit) throw new Error('This link only looks'); const d = sets.changeDataset(String(id), change as never, name); everyone({ data: String(id), by: name }); return d as unknown as Value },
  take_back_dataset: ({ may }, { id }) => { if (!may.edit) throw new Error('This link only looks'); const t = sets.takeBack(String(id)); everyone({ data: String(id), by: '' }); return t },
  doc: (_, { classes, names }) => memo_.doc((Array.isArray(classes) ? classes : []).map(String).slice(0, 8), (Array.isArray(names) ? names : []).map(String)) as unknown as Value,
  dataset_rows: (_, { text }) => sets.rowsOf(String(text)) as unknown as Value,
  // The repository itself: only for who sits here, as it is their files and their computer that runs it.
  repo: async ({ caller }) => { only(caller.names); return { root: basename(config.repository), ...await repo_.status(), sources: await repo_.sources(), commands: Object.entries(repo_.COMMANDS).filter(([, c]) => !c.own).map(([id, { name, about, names }]) => ({ id, name, about, names: names ?? '' })) } as unknown as Value },
  repo_file: ({ caller }, { path }) => { only(caller.names); return repo_.file(String(path)) },
  /** Any session kept here, removed by who runs this server (from Projects): its peers are let go, its file and picture removed. */
  /** A session's name, from the list of projects: whoever runs this only. Who has it open is sent its state again. */
  rename: ({ caller }, { id, name }) => { only(caller.names); const k = `@${String(id).replace(/^@/, '')}`, n = String(name ?? '').trim().slice(0, 80); if (!/^@[a-z0-9]{6,20}$/.test(k)) throw new Error('No such session'); if (!n) throw new Error('A name, please'); const s = store.get(k); if (!s) throw new Error('No such session'); s.commit([s.graph.set(`${k}/name`, n)], '@physics', 'physics', `called it ${n}`); s.save(); for (const p of [...(roomOf(k)?.peers ?? [])]) p.socket?.close(); return null },
  forget: ({ caller }, { id }) => { only(caller.names); const k = `@${String(id).replace(/^@/, '')}`; if (!/^@[a-z0-9]{6,20}$/.test(k)) throw new Error('No such session'); for (const p of [...(roomOf(k)?.peers ?? [])]) p.socket?.close(); store.drop(k); return null },
  /** What was kept beside a picture's Ray: anyone may see it. */
  edits_of: (_, { id }) => (edits_.read(String(id)) ?? null) as never,
  /** A picture's edits written beside its Ray, by who runs this server: at once, as they are made. */
  edits_keep: ({ caller }, { id, params, look, split }) => { only(caller.names); return { path: edits_.write({ id: String(id), params: params as never, look: look as never, split: Array.isArray(split) ? split.map(String) : undefined }) } },
  repo_write: async ({ caller }, { path, text, when }) => { only(caller.names); return await repo_.write(String(path), String(text), when === undefined || when === null ? undefined : Number(when)) },
  repo_find: async ({ caller }, { text }) => { only(caller.names); return await repo_.find(String(text)) as unknown as Value },
  repo_diff: async ({ caller }, { path, step }) => { only(caller.names); return step ? await repo_.show(String(step)) : await repo_.diff(String(path)) }, repo_log: async ({ caller }) => { only(caller.names); return await repo_.log() as unknown as Value },
  repo_keep: async ({ caller }, { says, paths }) => { only(caller.names); return await repo_.keep(String(says), (paths as string[]).map(String)) as unknown as Value }, repo_back: async ({ caller }, { path }) => { only(caller.names); return await repo_.back(String(path)) },
  repo_start: ({ caller, name }, { what, names }) => { only(caller.names); return repo_.start(String(what), (Array.isArray(names) ? names : []).map(String), name) as unknown as Value }, repo_stop: ({ caller }, { id }) => { only(caller.names); return repo_.stop(Number(id)) },
  repo_jobs: ({ caller }) => { only(caller.names); return repo_.listed() as unknown as Value }, repo_printed: ({ caller }, { id, from }) => { only(caller.names); return repo_.printed(Number(id), Number(from) || 0) as unknown as Value },
  proof: ({ stored, caller, name }, { go }) => { if (go) only(caller.names); return proving(stored, name, !!go) },
  open_browser: async ({ caller, stored }) => { only(caller.names); return await openPage(`/s/${stored.id.slice(1)}`) },
  theorems: () => repo_.theorems() as unknown as Value,
  /** One theorem's derivation, step by step: anyone may read what follows from the theory. */
  derivation: (_, { id }) => repo_.derivation(String(id)) as unknown as Value,
  // A class as a changed version of its file reads, written as `ray gen` would write it: for a picture's blocks, run at once.
  ray_emit: async ({ may }, { file, text, classes, trace }) => { if (!may.edit) throw new Error('This link only looks'); if (String(text).length > 6e5) throw new Error('That is too long'); return await rays.emit(String(file), String(text), (Array.isArray(classes) ? classes : []).map(String).slice(0, 40), (Array.isArray(trace) ? trace : []).map(String).slice(0, 40)) },
  ray_state: () => rays.state(),
  theories: () => kept_.theories() as unknown as Value, keep_theory: ({ may, name }, { text }) => { if (!may.edit) throw new Error('This link only looks'); return kept_.keepTheory(String(text), name) as unknown as Value },
  forget_theory: ({ caller }, { name }) => { only(caller.names); kept_.forgetTheory(String(name)); return true },
  recordings: () => recordings() as unknown as Value, pictures: () => pictures() as unknown as Value, projects: ({ caller }) => projects.projects(caller.names.has(HERE)) as unknown as Value, languages: async ({ caller }) => caller.names.has(HERE) ? languages.here : [],
  // Only a program made here from the session itself, never one that was sent.
  run: async ({ stored, caller }, { language, ticks }) => { only(caller.names); return languages.run(String(language), new World(setupOf(stored.graph, stored.id)).written(Math.max(1, Math.min(2000, Math.round(Number(ticks)) || 50)), 'A session')) as unknown as Value },
  measure: async ({ stored, may }, a) => { if (!may.edit) throw new Error('This link only looks'); return measured(setupOf(stored.graph, stored.id), a as never) as unknown as Value },
  models: ({ caller }) => { only(caller.names); return models.shown() }, model: ({ caller }, a) => { only(caller.names); return models.set(a as never) },
  hush: ({ stored, may }) => { if (may.edit) models.hush(stored.id); return null },
  serve: ({ room, caller }, { on }) => { only(caller.names); if (on) serve(room); else serving.get(room.stored.id)?.(); return !!on },
  drop: ({ room, stored, caller }) => { only(caller.names); models.hush(stored.id); serving.get(stored.id)?.(); for (const p of [...room.peers]) p.socket?.close(); store.drop(stored.id); return null },
}
const said = (r: Room, text: string, name: string, may: { run: boolean, edit: boolean }, about?: unknown) => {
  // The model is its owner's: others talk to it only where that was allowed, and never while it can write in the repository.
  const allowed = may.run || (may.edit && (r.stored.graph.at(`${r.stored.id}/allow`).one?.value as { talk?: boolean } | undefined)?.talk === true && !models.works())
  if (allowed && !text.startsWith('//')) models.talk(r, meant(r.stored, text, about), name)
}
const make = (preset?: string) => projects.made(preset); void usePreset; void PRESETS

const app = await pages()
repo_.lend(models.works)
// A rule that was described goes to the prover too, once it is left alone for a while: only where who has this running is there, as
// it is minutes of their computer, and one proof a session, of the rules as they are now.
const soon = new Map<string, NodeJS.Timeout>(), last = new Map<string, number>()
described.add((r, who) => {
  const { stored } = r; clearTimeout(soon.get(stored.id)); if (![...r.peers].some(p => p.socket && p.caller.names.has(HERE))) return
  soon.set(stored.id, setTimeout(() => { try { const was = last.get(stored.id); if (was !== undefined) repo_.stop(was); const p = proving(stored, who, true) as { job?: number }; if (p.job !== undefined) last.set(stored.id, p.job); else last.delete(stored.id); r.all({ data: '@proof', by: who }) } catch (e) { log('It could not be given to the prover:', (e as Error).message) } }, 20_000).unref())
})
// What the pictures run was generated again: they are put together from it, and every one that is open is made anew.
repo_.done(j => { if (!j.code && (j.what === 'gen' || j.what === 'pictures' || j.what === 'measure' || j.what === 'data')) void app.again().then(() => everyone({ data: '*', by: j.by }), e => log('The pictures could not be put together:', (e as Error).message)) })
// The page itself: Next, which in development puts it together again whenever a part of it changes (and keeps what is open).
// Without a build of it (`next build`, which `npm start` makes) it is put together as it is asked for, as in development.
const built = existsSync(join(config.here, process.env.NEXT_DIST ?? '.next', 'BUILD_ID')); if (!config.watch && !built) log('No build of the page (npm start makes one): it is put together as it is asked for')
const { default: next } = await import('next'), developed = config.watch || !built, site = next({ dev: developed, dir: config.here, hostname: 'localhost', port: config.port }), page = site.getRequestHandler()
await site.prepare()
const PAGE_POLICY = config.watch ? POLICY.replace("script-src 'self' 'unsafe-eval'", "script-src 'self' 'unsafe-eval' 'unsafe-inline'") : POLICY.replace("script-src 'self' 'unsafe-eval'", "script-src 'self' 'unsafe-eval' 'unsafe-inline'")
const server = http.createServer(async (q, r) => {
  try {
    r.setHeader('content-security-policy', POLICY); r.setHeader('x-content-type-options', 'nosniff'); r.setHeader('referrer-policy', 'no-referrer'); r.setHeader('cross-origin-resource-policy', 'same-origin')
    if (!named(q.headers.host)) return end(r, 421, 'Not known by that name')
    const url = new URL(q.url ?? '/', 'http://x'), path = url.pathname, me = here(q)
    if (path === '/mcp') {
      // For models. A key says which session; without one only this computer, and never a page.
      const key = /^Bearer (.+)$/.exec(q.headers.authorization ?? '')?.[1]?.trim(), own = key ? models.lent.get(key) : undefined; if (q.headers.origin) return end(r, 403, 'Not for pages')
      if (q.method !== 'POST') return end(r, 405); const wants = url.searchParams.get('session') ?? '', s = own ? store.get(own.id) : wants ? store.get(wants.startsWith('@') ? wants : `@${wants}`) : me || key === owner ? store.latest() ?? make() : undefined
      const may = s?.may(callerOf(me && !key, key)), edit = !!own || !!may?.edit; if (!s || !(own || may?.look)) return end(r, 401, 'No session by that key')
      const m = JSON.parse(await body(q)), o = { stored: s, room: room(s), name: own?.name ?? (String(url.searchParams.get('name') ?? q.headers['x-name'] ?? 'A model').replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0, 40) || 'A model'), edit, here: !!own || me }
      const out = Array.isArray(m) ? (await Promise.all(m.map(x => answer(x, o)))).filter(Boolean) : await answer(m, o); if (!out || (Array.isArray(out) && !out.length)) return void r.writeHead(202).end()
      return void r.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(out))
    }
    if (path === '/sessions') {
      const may = me || url.searchParams.get('owner') === owner || q.headers['x-owner'] === owner; if (!ours(q)) return end(r, 403)
      if (q.method === 'POST') {
        if (!may && !config.open) return end(r, 403, 'Only who has this running can begin a session here'); if (q.headers['x-new'] !== '1') return end(r, 400); const a = JSON.parse(await body(q, 1e4) || '{}') as { preset?: string, copy?: string, key?: string }
        // A copy only of what the one asking may look at.
        const from = a.copy ? store.get(String(a.copy)) : undefined; if (a.copy && !(from && (from.may(callerOf(me, a.key)).look || from.graph.at(`${from.id}/published`).one?.value))) return end(r, 404, 'There is no such session to copy')
        const s = from ? projects.copied(from) : make(a.preset); return void r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ id: s.id, key: s.key })) }
      return void r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ sessions: may ? store.list() : [], may: may || config.open, presets: PRESETS.map(({ id, group, name, about }) => ({ id, group, name, about })) }))
    }
    const pk = /^\/kept\/([\w.-]+)\/plain$/.exec(path)
    if (pk) {
      // A picture's run as it is given: what another picture reads of it, as the repository reads `<id>.frames`.
      if (!tickets.has(url.searchParams.get('t') ?? '') || !ours(q)) return end(r, 403); const got = plainOf(pk[1]); if (!got) return end(r, 404)
      if (url.searchParams.get('about') === '1') return void r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(got.about))
      return void (r.writeHead(200, { 'content-type': 'application/octet-stream', 'content-length': statSync(got.file).size }), createReadStream(got.file).pipe(r))
    }
    const k = /^\/kept\/([\w.-]+)\/([0-9a-f]{24})$/.exec(path)
    if (k) {
      // What a run made, for whoever has a session open here: shown again, or kept as it is made.
      if (!tickets.has(url.searchParams.get('t') ?? '') || !ours(q)) return end(r, 403)
      if (q.method === 'PUT') { const x = JSON.parse(String(q.headers['x-about'] ?? '{}')); keep(k[2], { ...x, id: k[1] }, await raw(q, 64e6)); return end(r, 204) }
      const at = kept(k[1], k[2], url.searchParams.get('stamp') ?? '', url.searchParams.get('plain') === '1'); if (!at) return end(r, 404)
      return void (r.writeHead(200, { 'content-type': 'application/octet-stream', 'content-length': statSync(at).size, 'cache-control': 'private, max-age=3600' }), createReadStream(at).pipe(r))
    }
    const mo = /^\/memo\/([\w.-]+)$/.exec(path)
    if (mo) {
      // Answers of the package's pure methods for a picture: read by anyone who has a session here, added to by those who may edit.
      const t = tickets.get(url.searchParams.get('t') ?? ''); if (!t || !ours(q)) return end(r, 403)
      if (q.method === 'PUT') { if (!t.edit) return end(r, 403); memo_.remember(mo[1], JSON.parse((await raw(q, 4e6)).toString('utf8'))); return end(r, 204) }
      return void r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(memo_.memo(mo[1])))
    }
    if (path === '/made') {
      // What is measured, to be read by a browser that makes what is not; and what it made, kept.
      const t = tickets.get(url.searchParams.get('t') ?? ''); if (!t || !ours(q)) return end(r, 403)
      if (q.method === 'PUT') { if (!t.edit) return end(r, 403); try { made_.keepFile(url.searchParams.get('path') ?? '', await raw(q, 1.5e9)) } catch (e) { return end(r, 400, (e as Error).message) } return end(r, 204) }
      return void r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(made_.list()))
    }
    if (path === '/borrowed') { if (!tickets.has(url.searchParams.get('t') ?? '') || !ours(q)) return end(r, 403); return end(r, data_.borrowed(url.searchParams.get('id') ?? '') ? 204 : 404) }
    if (path === '/data') {
      // A borrowed catalogue fetched by the repository's own code: what it says, line by line, then `done` or what went wrong.
      const t = tickets.get(url.searchParams.get('t') ?? ''); if (!t || !ours(q)) return end(r, 403); if (!t.edit) return end(r, 403, 'Only someone who may edit can fetch it')
      const ids = (url.searchParams.get('ids') ?? '').split(',').filter(Boolean); if (!ids.every(data_.borrowed)) return end(r, 404, 'The repository borrows no such catalogue')
      r.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' })
      data_.fetchData(ids, l => r.write(l + '\n')).then(() => r.end('done\n'), e => r.end(`failed: ${(e as Error).message}\n`)); return
    }
    if (path === '/asset') {
      if (!tickets.has(url.searchParams.get('t') ?? '') || !ours(q)) return end(r, 403); const a = made_.asset(url.searchParams.get('path') ?? ''); if (!a) return end(r, 404)
      return void (r.writeHead(200, { 'content-type': /\.svg$/i.test(a) ? 'image/svg+xml' : /\.png$/i.test(a) ? 'image/png' : /\.webp$/i.test(a) ? 'image/webp' : 'image/jpeg', 'cache-control': 'private, max-age=3600' }), createReadStream(a).pipe(r))
    }
    if (path === '/source') {
      // Where the repository's Ray writes a method: what drew something, and why.
      if (!tickets.has(url.searchParams.get('t') ?? '') || !ours(q)) return end(r, 403)
      const vi = url.searchParams.get('visual'), s = vi ? memo_.made(vi) : memo_.source(url.searchParams.get('class') ?? '', url.searchParams.get('name') ?? ''); if (!s) return end(r, 404)
      return void r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'private, max-age=60' }).end(JSON.stringify(s))
    }
    if (path === '/goto') {
      // Where \`open\` takes those watching: whoever runs this gets the session to change, everyone else to look at, as Projects gives it.
      if (!ours(q)) return end(r, 403); const id = String(url.searchParams.get('id') ?? ''), s = store.get(id.startsWith('@') ? id : `@${id}`); if (!s) return end(r, 404)
      const may = me || q.headers['x-owner'] === owner
      return void r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ link: `/s/${s.id.slice(1)}#${may ? s.key : viewing(s.key)}` }))
    }
    if (path === '/home') {
      // The one page there is opens here: whoever runs this gets it to change, everyone else to look at.
      if (!ours(q)) return end(r, 403); const s = projects.home(), may = me || q.headers['x-owner'] === owner
      return void r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ id: s.id, key: may ? s.key : viewing(s.key), may: may || config.open }))
    }
    // A theorem as the repository writes it: a page of its own, which may run nothing but itself and reach nothing.
    const thm = /^\/theorem\/([\w.-]+)$/.exec(path)
    if (thm) {
      if (!tickets.has(url.searchParams.get('t') ?? '')) return end(r, 403); const got = repo_.page(thm[1]); if (!got) return end(r, 404)
      r.setHeader('content-security-policy', `default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; frame-ancestors 'self'; sandbox allow-scripts`)
      return void r.writeHead(200, { 'content-type': TYPES.html, 'cache-control': 'no-cache' }).end(got)
    }
    const th = /^\/thumbs\/((?:preset\/)?[\w.-]+\.webp)$/.exec(path)
    if (th) {
      const t = tickets.get(url.searchParams.get('t') ?? '')
      if (q.method === 'PUT') { const id = `@${th[1].replace(/\.webp$/, '')}`; if (!t || t.id !== id || !t.edit || !ours(q)) return end(r, 403); projects.keepThumb(id, await raw(q, 7e5)); return end(r, 204) }
      const at = projects.thumbAt(th[1], !!t?.here || me); if (!at) return end(r, 404)
      return void (r.writeHead(200, { 'content-type': 'image/webp', 'cache-control': 'private, max-age=60' }), createReadStream(at).pipe(r))
    }
    if ((q.method !== 'GET' && q.method !== 'HEAD') && !path.startsWith('/__nextjs')) return end(r, 405)
    const [, id, file] = /^\/recordings\/([^/]+)\/([^/]+)$/.exec(path) ?? []
    if (id) {
      if (!tickets.has(url.searchParams.get('t') ?? '')) return end(r, 403); const at = recorded(decodeURIComponent(id), file); if (!at) return end(r, 404); const by = url.searchParams.get('for'); if (by && file === 'meta.json') sets.wasRead(decodeURIComponent(id), by)
      const size = statSync(at).size, part = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range ?? ''), start = part ? Math.min(+part[1], size - 1) : 0, last = part?.[2] ? Math.min(+part[2], size - 1) : size - 1; if (last < start) return end(r, 416)
      r.writeHead(part ? 206 : 200, { 'content-type': TYPES[file.split('.').at(-1)!] ?? 'application/octet-stream', 'content-length': last - start + 1, 'accept-ranges': 'bytes', 'cache-control': /\.(f32|json)$/.test(file) ? 'no-cache' : 'private, max-age=600', 'last-modified': statSync(at).mtime.toUTCString(), ...(part ? { 'content-range': `bytes ${start}-${last}/${size}` } : {}) }); return void createReadStream(at, { start, end: last }).pipe(r)
    }
    const got = app.file(path); if (got) return void r.writeHead(200, { 'content-type': TYPES[path.split('.').at(-1)!] ?? 'text/plain', 'cache-control': 'no-cache' }).end(got)
    if (path === '/' || /^\/s\/[a-z0-9]{6,20}$/.test(path) || path.startsWith('/_next/') || path.startsWith('/__nextjs')) { r.setHeader('content-security-policy', PAGE_POLICY); return void page(ours(q) ? passed(q) : q, r) }
    end(r, 404, 'There is nothing here')
  } catch (e) { if (!r.headersSent) end(r, e instanceof SyntaxError ? 400 : 500, 'That could not be done'); log('A request failed:', e) }
})
const pageSockets = site.getUpgradeHandler()
/** Next trusts only the name `localhost` with a page in development. By which names this is opened is checked here, so what has passed is handed on as its own. */
const passed = (q: IncomingMessage) => { delete q.headers.origin; return q }
server.on('upgrade', (q, stream, head) => {
  // Next's own, which tells the page a part of it changed. A page put together as it is asked for does not start without it.
  if (developed && q.url?.startsWith('/_next/') && named(q.headers.host) && ours(q)) return void pageSockets(passed(q), stream, head)
  if (q.url !== '/ray' || !named(q.headers.host) || !q.headers.origin || !ours(q) || !q.headers['sec-websocket-key']) return void stream.end('HTTP/1.1 403 Forbidden\r\n\r\n')
  connect(new Socket(q, stream, head, 96e6), here(q), asks, said)
})
server.on('error', (e: NodeJS.ErrnoException) => { log(e.code === 'EADDRINUSE' ? `Port ${config.port} is used already, by another of these perhaps: open http://localhost:${config.port}, or set another PORT` : e.message); process.exit(1) })
server.listen(config.port, config.host, () => {
  log(`Open ${config.url ?? `http://localhost:${config.port}`}${config.url ? `/#owner=${owner}  (yours: whoever has this link can do what you can)` : ''}`)
  if (!local) for (const a of addresses()) log(`Others on this network: http://${a}:${config.port}, with a link you share`)
  log(`For Claude Code: claude mcp add --transport http physics http://localhost:${config.port}/mcp`)
  // Next, put together as it is asked for, answers no page's socket until a page is asked for: a page left open while this
  // started again would wait on it for ever, and its connection here behind it. So one is asked for now.
  if (developed) void fetch(`http://localhost:${config.port}/`).then(r => r.arrayBuffer()).catch(() => {})
})
for (const s of ['SIGINT', 'SIGTERM'] as const) process.on(s, () => { rays.stop(); models.close(); repo_.close(); store.close(); process.exit(0) })
process.on('uncaughtException', e => log('uncaught:', e)); process.on('unhandledRejection', e => log('unhandled:', e))

// Who may what, over the wire. A server of its own, on a port of its own, with nothing kept.
import '../server/ray.ts'
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { spawn, type ChildProcess } from 'node:child_process'
import { createServer } from 'node:net'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Graph, type Commit, type Value } from '../ray/Graph.ts'
import { pack, unpack } from '../session/Pack.ts'
const { setupOf } = await import('../session/Session.ts')
import { World } from '../physics/World.ts'

let server: ChildProcess, base = '', owner = ''; const data = mkdtempSync(join(tmpdir(), 'physics-test-')), open: WebSocket[] = []
before(async () => {
  const port = await new Promise<number>(r => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address() as { port: number }; s.close(() => r(port)) }) })
  server = spawn(process.execPath, ['server/main.ts'], { cwd: join(import.meta.dirname, '..'), env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', NEXT_DIST: '.next-test', DATA: data, PUBLIC_URL: '', CLAUDE: '/bin/false' }, stdio: 'pipe' }); base = `http://localhost:${port}`
  await new Promise<void>((r, j) => { let t = ''; server.stdout!.on('data', x => { t += x; if (t.includes('Open ')) r() }); server.stderr!.on('data', x => { t += x }); server.on('exit', () => j(new Error(t))) }); owner = readFileSync(join(data, 'owner'), 'utf8').trim()
})
after(async () => { for (const w of open) w.close(); const gone = new Promise(r => server.once("exit", r)); server.kill(); await gone; /* it writes what is open as it ends */ rmSync(data, { recursive: true, force: true }) })

const FAR = { 'x-forwarded-for': '203.0.113.7' }
const begin = async (preset = 'gravity.rest', headers: Record<string, string> = {}) => { const r = await fetch(`${base}/sessions`, { method: 'POST', headers: { 'x-new': '1', ...headers }, body: JSON.stringify({ preset }) }); if (!r.ok) throw new Error(String(r.status)); return await r.json() as { id: string, key: string } }
type Any = Record<string, any>
async function dial(id: string, key?: string, far = true, name = 'One') {
  const ws = new WebSocket(`${base.replace('http', 'ws')}/ray`, { headers: { origin: base, ...(far ? FAR : {}) } } as never), got: Any[] = [], graph = new Graph(), waits: [(m: Any) => boolean, (m: Any) => void][] = []; let n = 0; ws.binaryType = 'arraybuffer'; open.push(ws)
  ws.onmessage = e => { const m: Any = typeof e.data === 'string' ? JSON.parse(e.data) : { bytes: new Uint8Array(e.data) }; got.push(m); if (m.commit) for (const c of m.commit) graph.apply(c); if (m.welcome) for (const [at, x] of m.welcome.entries) graph.apply({ id: `in${n++}`, at, add: [x] } as Commit); for (const w of [...waits]) if (w[0](m)) { waits.splice(waits.indexOf(w), 1); w[1](m) } }
  const next = (is: (m: Any) => boolean, ms = 4000) => new Promise<Any>((r, j) => { const t = setTimeout(() => j(new Error(`Nothing came: ${is}`)), ms); waits.push([is, m => { clearTimeout(t); r(m) }]) }), send = (x: unknown) => ws.send(JSON.stringify(x))
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j }); const hello = next(m => m.welcome || m.failed), there = next(m => m.peers || m.failed); send({ hello: id, key, name }); const first = await hello; await there
  return { ws, got, graph, next, send, first, me: first.welcome?.me as string, may: first.welcome?.may as Any, ask: async (ask: string, args: unknown = {}) => { const k = ++n, w = next(m => m.n === k, 20000); send({ ask, args, n: k }); const m = await w; if (m.failed) throw new Error(m.failed); return m.answer }, peers: () => got.findLast(m => m.peers) as { peers: Any[], host: string } }
}
const mcp = async (at: string, method: string, params: unknown = {}, headers: Record<string, string> = {}) => { const r = await fetch(`${base}/mcp${at}`, { method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }); return { status: r.status, m: r.ok ? await r.json() as Any : null } }
const tool = async (id: string, name: string, args: unknown = {}, headers: Record<string, string> = {}) => { const { status, m } = await mcp(`?session=${id.slice(1)}`, 'tools/call', { name, arguments: args }, headers); return { status, error: m?.error || m?.result?.isError, text: m?.result?.content?.[0]?.text as string } }

test('a link says what someone may', async () => {
  const s = await begin(), one = await dial(s.id, s.key), { look } = await one.ask('links'); assert.ok(one.may.edit); assert.equal(one.first.welcome.here, false)
  const watcher = await dial(s.id, look); assert.ok(watcher.may.look ?? true); assert.equal(watcher.may.edit, false); assert.equal((await watcher.ask('links')).edit, undefined)
  for (const [k, id] of [[undefined, s.id], ['wrong', s.id], [s.key, (await begin()).id]] as const) assert.ok((await dial(id, k)).first.failed)
  assert.equal(JSON.stringify(one.first).includes(s.key), false, 'nobody is told the key by the session itself'); assert.equal(JSON.stringify(watcher.got).includes(s.key), false)
  const no = watcher.next(m => m.failed); watcher.send({ commit: [watcher.graph.set(`${s.id}/name`, 'Mine')] }); await no
  for (const x of [{ undo: '' }]) { const no = watcher.next(m => m.failed); watcher.send(x); await no } assert.notEqual(one.graph.at(`${s.id}/name`).one?.value, 'Mine')
  await assert.rejects(one.ask('serve', { on: true })); await assert.rejects(one.ask('drop')); await assert.rejects(one.ask('model', { use: 'chat' })); await assert.rejects(watcher.ask('run', { language: 'c', ticks: 1 }))
})
test('nobody writes outside their session, or who may what', async () => {
  const s = await begin(), other = await begin(), one = await dial(s.id, s.key), add = (at: string): Commit => ({ id: crypto.randomUUID(), at, add: [{ id: crypto.randomUUID(), value: 'x' }] })
  for (const c of [add(`${other.id}/name`), add('@here'), add(s.id), add(`${s.id}/.who`), add(`${s.id}/space/.who/read`), { id: crypto.randomUUID(), at: `${s.id}/.who`, drop: true } as Commit, { id: crypto.randomUUID(), at: s.id, drop: true } as Commit]) { const no = one.next(m => m.failed); one.send({ commit: [c] }); await no }
  assert.ok((await dial(s.id, s.key)).may.edit)
})
test('what one does the other sees, and can take back', async () => {
  const s = await begin(), [a, b] = await Promise.all([dial(s.id, s.key), dial(s.id, s.key)]), was = a.graph.at(`${s.id}/seed`).one?.value, is = (v: Value) => (m: Any) => m.commit?.some((c: Commit) => c.at === `${s.id}/seed` && c.add?.some(x => x.value === v)); let w = b.next(is(77)); a.send({ commit: [a.graph.set(`${s.id}/seed`, 77)], what: 'took another seed' }); await w; assert.equal(b.graph.at(`${s.id}/seed`).one?.value, 77)
  b.send({ undo: '' }); await new Promise(r => setTimeout(r, 200)); assert.equal(a.graph.at(`${s.id}/seed`).one?.value, 77, 'only one\'s own steps');
  w = a.next(is(was as Value)); a.send({ undo: '' }); await w; assert.equal(a.graph.at(`${s.id}/seed`).one?.value, was); w = a.next(is(77)); a.send({ redo: '' }); await w; assert.equal(a.graph.at(`${s.id}/seed`).one?.value, 77)
})
test('the first runs it; when that one leaves the next goes on with what it had', async () => {
  const s = await begin(), a = await dial(s.id, s.key, true, 'A'), look = (await a.ask('links')).look, w = await dial(s.id, look, true, 'W'), b = await dial(s.id, s.key, true, 'B'); assert.equal(b.peers().host, a.me)
  const state = await pack({ some: Int32Array.of(1, 2, 3) }), sent = Uint8Array.of(2, ...state); b.ws.send(Uint8Array.of(1, 9, 9, 9)); let seen = w.next(m => m.bytes); a.ws.send(Uint8Array.of(1, 5, 5)); assert.ok([...(await seen).bytes].includes(5), 'only from the one who runs it'); a.ws.send(sent)
  await a.ask('links'); const given = b.next(m => m.peers && m.host === b.me); a.ws.close(); await given; const now = b.peers(); assert.equal(now.peers.length, 2); assert.equal(now.host, b.me, 'and never one who only looks'); assert.equal(w.got.some(m => m.failed), false)
  const c = await dial(s.id, s.key, true, 'C'), taken = b.next(m => m.host === c.me); c.send({ takeover: true }); await taken
})
test('numbers come out of a pack as they went in', async () => {
  const x = { a: [Int32Array.of(1, -2, 2 ** 31 - 1), { b: Float32Array.of(.5, NaN) }], c: Uint8Array.of(1, 2, 3), d: new Int8Array(0), e: 'é', f: null }; assert.deepEqual(await unpack(await pack(x)), x)
})
test('a model works in a session as anyone does', async () => {
  const s = await begin(), a = await dial(s.id, s.key), list = (await mcp(`?session=${s.id.slice(1)}`, 'tools/list')).m!.result.tools as { name: string }[]; assert.ok(['look', 'rule', 'space', 'measure', 'undo'].every(n => list.some(t => t.name === n)))
  const looked = await tool(s.id, 'look'); assert.ok(!looked.error && looked.text.length > 200); assert.equal(looked.text.includes(s.key), false)
  const seen = a.next(m => m.steps?.length); const moved = await tool(s.id, 'settings', { seed: 5 }); assert.ok(!moved.error, moved.text); assert.equal((await seen).steps.at(-1).name, 'A model'); assert.equal(a.graph.at(`${s.id}/seed`).one?.value, 5)
  const bad = await tool(s.id, 'rule', { text: 'nonsense {' }); assert.ok(bad.error); const m = await tool(s.id, 'measure', { ticks: 20 }); assert.ok(!m.error, m.text)
  assert.equal((await tool(s.id, 'look', {}, FAR)).status, 401); const look = (await a.ask('links')).look as string, only = { ...FAR, authorization: `Bearer ${look}` }; assert.ok(!(await tool(s.id, 'look', {}, only)).error); assert.ok((await tool(s.id, 'settings', { seed: 6 }, only)).error)
  assert.equal((await fetch(`${base}/mcp`, { method: 'POST', headers: { origin: base }, body: '{}' })).status, 403)
})
test('measuring and other languages run here, and give the same world', async () => {
  const s = await begin(), a = await dial(s.id, s.key, false), w = new World(setupOf(a.graph, s.id)); w.run(12); const has = await a.ask('languages') as string[]; await Promise.all(has.filter(l => l !== 'wgsl').map(async language => assert.equal((await a.ask('run', { language, ticks: 12 })).hash, w.hash(), language)))
  const m = await a.ask('measure', { ticks: 30, seeds: 2, around: true }); assert.equal(m.rows.at(-1).tick, 30); assert.ok(m.shells.length)
})
test('beginning and seeing sessions is for who has it running', async () => {
  const s = await begin(); assert.ok((await (await fetch(`${base}/sessions`)).json() as Any).sessions.some((x: Any) => x.id === s.id)); assert.deepEqual((await (await fetch(`${base}/sessions`, { headers: FAR })).json() as Any).sessions, []); await assert.rejects(begin('vacuum', FAR), /403/); assert.ok(await begin('vacuum', { ...FAR, 'x-owner': owner }))
  assert.equal((await fetch(`${base}/sessions`, { method: 'POST', body: '{}' })).status, 400); assert.equal((await fetch(`${base}/sessions`, { method: 'POST', headers: { 'x-new': '1', origin: 'https://example.com' }, body: '{}' })).status, 403)
  for (const path of ['/recordings/gravity.rain/meta.json', '/recordings/..%2f..%2f/package.json?t=x', '/.data/owner', '/server/main.ts', '/%2e%2e/package.json']) assert.ok([400, 403, 404].includes((await fetch(base + path)).status), path)
  const a = await dial(s.id, s.key), t = a.first.welcome.ticket; for (const p of ['..%2f..', '%2e%2e']) assert.equal((await fetch(`${base}/recordings/${p}/package.json?t=${t}`)).status, 404)
})
test('what is described reaches a model with what it is about, and what it offers is there to pick from', async () => {
  // A stand-in for a model: it does what the test says, and keeps what it was told.
  const { createServer: http } = await import('node:http'), told: string[] = []; let turn: { name: string, args: unknown }[] = []
  const model = http(async (q, r) => { let t = ''; for await (const x of q) t += x; const { messages } = JSON.parse(t), after = messages.slice(messages.findLastIndex((m: Any) => m.role === 'user')); if (after.length === 1) told.push(after[0].content); else told.push(`→ ${after.at(-1).content}`); const next = turn[after.filter((m: Any) => m.role === 'tool').length], message = next ? { role: 'assistant', content: null, tool_calls: [{ index: 0, id: `c${told.length}`, type: 'function', function: { name: next.name, arguments: JSON.stringify(next.args) } }] } : { role: 'assistant', content: 'Made as said' }; r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify({ choices: [{ message }] })) })
  await new Promise<void>(r => model.listen(0, '127.0.0.1', r)); const { port } = model.address() as { port: number }
  try {
    const s = await begin(), a = await dial(s.id, s.key, false), was = await a.ask('models'); await a.ask('model', { use: 'chat', chat: { url: `http://127.0.0.1:${port}/v1`, model: 'x', name: 'Stand-in' } })
    const say = async (text: string, about: unknown, does: typeof turn) => { turn = does; told.length = 0; const w = a.next(m => m.commit?.some((c: Commit) => (c.add?.[0]?.value as Any)?.who === '@model:Stand-in' && (c.add![0].value as Any).text === 'Made as said')); a.send({ commit: [a.graph.set(`${s.id}/talk/${Date.now()}x`, { who: a.me, name: 'One', text, when: Date.now(), about } as unknown as Value)] }); await w }
    const [k] = a.graph.children(`${s.id}/theory/rules`); await say('only when both are lit', { kind: 'rule', key: k, chosen: { where: 'r < 2' } }, []); assert.match(told[0], /only when both are lit/); assert.ok(told[0].includes(`with key ${k}`) && told[0].includes('rule /') && told[0].includes('r < 2'))
    await say('a ball', { kind: 'space' }, [{ name: 'space', args: { keep: 'r < 5' } }]); assert.equal((a.graph.at(`${s.id}/space`).one?.value as Any).keep, 'r < 5'); assert.match(told[1], /"points"/)
    await say('the skin', { kind: 'points' }, [{ name: 'choose', args: { points: { where: 'r > 4' } } }]); assert.deepEqual((a.graph.at(`${s.id}/chosen`).one?.value as Any).points, { where: 'r > 4' })
    const does = (keep: string) => [{ tool: 'space', args: { keep: 'r < 3' } }, { tool: 'space', args: { keep } }, { tool: 'body', args: { name: 'New', points: { where: 'r < 1' } } }], before = JSON.stringify(a.graph.at(`${s.id}/space`).one?.value)
    await say('something round', { kind: 'space' }, [{ name: 'offer', args: { question: 'Which?', options: [{ name: 'Bad', does: [{ tool: 'space', args: { keep: 'nonsense(' } }] }, { name: 'B', does: does('r < 4') }] } }, { name: 'offer', args: { question: 'Which?', options: [{ name: 'A', does: does('r < 6') }, { name: 'B', does: does('r < 4') }] } }])
    assert.match(told[1], /"Bad" can't be done/); const o = a.graph.at(`${s.id}/offer`).one?.value as Any; assert.equal(o.options.length, 2); assert.equal(JSON.stringify(a.graph.at(`${s.id}/space`).one?.value), before, 'offering changes nothing'); assert.deepEqual(o.options[0].does.filter((d: Any) => d.at === `${s.id}/space`).map((d: Any) => d.value.keep), ['r < 6'])
    await say('do it for me', {}, [{ name: 'offer', args: { options: [{ name: 'A', does: [{ tool: 'undo', args: {} }] }, { name: 'B', does: does('r < 4') }] } }]); assert.match(told[1], /can't be offered/)
    await a.ask('model', was)
  } finally { model.close(); model.closeAllConnections() }
})
test('a session goes on from where it was', async () => {
  const s = await begin(), a = await dial(s.id, s.key), w = await dial(s.id, (await a.ask('links')).look); w.send({ tick: 9 }); a.send({ tick: 41 }); await a.ask('links'); await w.ask('links'); a.ws.close(); w.ws.close(); await new Promise(r => setTimeout(r, 100)); assert.equal((await dial(s.id, s.key)).first.welcome.tick, 41)
})

test('undo takes back only one\'s own steps, also after coming back', async () => {
  const { Stored } = await import('../server/Store.ts'), { Graph: _ } = await import('../ray/Graph.ts'); void _
  const s = new Stored('@aaaaaaaaaa', 'k'); s.save = () => { }; const put = (at: string, v: number, who: string, by: string) => s.commit([s.graph.set(`${s.id}/${at}`, v)], who, who, 'x', by), at = (x: string) => s.graph.at(`${s.id}/${x}`).one?.value
  put('seed', 1, 'tab1', 'A'); put('other', 2, 'tab2', 'B'); assert.ok(s.undo(undefined, false, 'A')); assert.equal(at('seed'), undefined); assert.equal(at('other'), 2)
  assert.equal(s.undo(undefined, false, 'A'), false); assert.ok(s.undo(undefined, true, 'A')); assert.equal(at('seed'), 1); assert.ok(s.shown().every(x => !('by' in x)))
})

test('one page: its home is the solar system, to change for who runs it and to look at for everyone else', async () => {
  const home = async (headers: Record<string, string> = {}) => (await fetch(`${base}/home`, { headers })).json(), mine = await home(), again = await home(), theirs = await home(FAR)
  assert.equal(mine.id, again.id); assert.equal(theirs.id, mine.id); assert.notEqual(theirs.key, mine.key)
  const me = await dial(mine.id, mine.key, false), they = await dial(theirs.id, theirs.key)
  assert.equal((me.graph.at(`${mine.id}/visual`).one?.value as Any)?.id, 'solar.inner'); assert.ok(me.may.edit); assert.equal(they.may.edit, false)
  const all = await me.ask('projects') as Any[]; assert.ok(all.some(p => p.kind === 'picture' && p.id === 'picture:solar.inner')); assert.ok(all.some(p => p.kind === 'session' && p.group === 'Home'))
  assert.equal((await they.ask('projects') as Any[]).some(p => p.kind === 'session'), false, 'nothing of theirs is shown to others until it is shared')
  me.send({ commit: [me.graph.set(`${mine.id}/published`, { when: Date.now() })] }); await me.ask('links')
  const shared = (await they.ask('projects') as Any[]).find(p => p.id === mine.id); assert.ok(shared); assert.ok(!String(shared.link).includes(mine.key), 'shared to look at, not to change')
  const copy = await (await fetch(`${base}/sessions`, { method: 'POST', headers: { 'x-new': '1' }, body: JSON.stringify({ copy: mine.id, key: shared.link.split('#')[1] }) })).json(), c = await dial(copy.id, copy.key)
  assert.ok(c.may.edit); assert.equal((c.graph.at(`${copy.id}/visual`).one?.value as Any)?.id, 'solar.inner'); assert.equal(c.graph.at(`${copy.id}/published`).one?.value, undefined)
  const t = me.first.welcome.ticket, put = (body: BodyInit, ticket = t) => fetch(`${base}/thumbs/${mine.id.slice(1)}.webp?t=${ticket}`, { method: 'PUT', headers: { origin: base }, body })
  assert.notEqual((await put('not a picture')).status, 204); assert.equal((await put(new Uint8Array([...Buffer.from('RIFF'), 0, 0, 0, 0, ...Buffer.from('WEBPVP8 ')]))).status, 204); assert.equal((await put(new Uint8Array([...Buffer.from('RIFF'), 0, 0, 0, 0, ...Buffer.from('WEBPVP8 ')]), they.first.welcome.ticket)).status, 403)
})
test('a run is kept for its parameters, and shown again only for the same', async () => {
  const s = await begin(), a = await dial(s.id, s.key), t = a.first.welcome.ticket, key = 'ab'.repeat(12), at = `${base}/kept/gravity.rest/${key}`, about = { stamp: 'S', params: {}, width: 2, frames: 2 }
  const put = (from: number, done: boolean) => fetch(`${at}?t=${t}`, { method: 'PUT', headers: { origin: base, 'x-about': JSON.stringify({ ...about, from, done }) }, body: new Float32Array([from, from]) })
  assert.equal((await put(0, false)).status, 204); assert.equal((await fetch(`${at}?t=${t}&stamp=S`)).status, 404, 'not before all of it is there'); assert.equal((await put(1, true)).status, 204)
  const got = new Float32Array(await (await fetch(`${at}?t=${t}&stamp=S`)).arrayBuffer()); assert.deepEqual([...got], [0, 0, 1, 1])
  assert.equal((await fetch(`${at}?t=${t}&stamp=other`)).status, 404); assert.equal((await fetch(`${at}?t=nobody&stamp=S`)).status, 403)
})

test('a theory of one\'s own is kept on the server under its name, for anyone here; one that only looks cannot keep one', async () => {
  const s = await begin(), a = await dial(s.id, s.key), look = (await a.ask('links')).look as string, w = await dial(s.id, look)
  const text = 'Mine: Theory = class {\n  name = "Kept in a test"\n\n  rule /4 "Arrival" (x: Ray) => x.settle\n}\n'
  const k = await a.ask('keep_theory', { text }) as Any; assert.equal(k.name, 'Kept in a test'); assert.equal(k.rules, 1)
  assert.ok((await w.ask('theories') as Any[]).some(t => t.name === 'Kept in a test' && t.text.includes('/4')))
  await assert.rejects(w.ask('keep_theory', { text })); await assert.rejects(a.ask('keep_theory', { text: 'not a theory {' }))
  a.ws.close(); w.ws.close()
})

test('what the package works out is remembered for a picture, and what made a picture is read off the repository\'s Ray', async () => {
  const s = await begin(), a = await dial(s.id, s.key), look = (await a.ask('links')).look as string, w = await dial(s.id, look), t = a.first.welcome.ticket, tw = w.first.welcome.ticket
  const put = (ticket: string) => fetch(`${base}/memo/test.picture?t=${ticket}`, { method: 'PUT', headers: { origin: base }, body: JSON.stringify({ 'Aggregate.launches[1]': [0, 1] }) })
  assert.equal((await put(tw)).status, 403, 'one that only looks adds nothing'); assert.equal((await put(t)).status, 204)
  assert.deepEqual(await (await fetch(`${base}/memo/test.picture?t=${tw}`)).json(), { 'Aggregate.launches[1]': [0, 1] }); assert.equal((await fetch(`${base}/memo/test.picture`)).status, 403)
  const v = await (await fetch(`${base}/source?visual=solar.inner&t=${t}`)).json() as Any; assert.match(v.text, /visual "solar.inner"/); assert.equal(`${v.by.cls}.${v.by.name}`, 'G.solar'); assert.match(v.by.text, /solar \(\)/)
  const m = await (await fetch(`${base}/source?class=Panel&name=paint&t=${t}`)).json() as Any; assert.match(m.file, /Panel\.ray$/); assert.match(m.text, /static paint \(/)
  assert.equal((await fetch(`${base}/source?class=Nothing&name=nowhere_at_all&t=${t}`)).status, 404)
  a.ws.close(); w.ws.close()
})
test('every dataset is read and changed the same way by a page and a model; a change is told to every page and taken back', async () => {
  const s = await begin(), a = await dial(s.id, s.key), id = `points-${Date.now().toString(36)}`
  const listed = await tool(s.id, 'datasets'); assert.ok(!listed.error, listed.text); assert.ok(JSON.parse(listed.text).some((d: { id: string }) => d.id === 'law'))
  const told = a.next(m => m.data === id)
  const made = await tool(s.id, 'change_dataset', { id, csv: 'r,v\n1,10\n2,20\n' }); assert.ok(!made.error, made.text); assert.equal((await told).by, '@model:A model')
  assert.ok(!(await tool(s.id, 'change_dataset', { id, change: { do: 'set', row: 1, column: 'v', value: 21 } })).error)
  const read = JSON.parse((await tool(s.id, 'dataset', { id })).text); assert.deepEqual(read.columns, { r: [1, 2], v: [10, 21] })
  assert.equal((await tool(s.id, 'dataset', { id, csv: true })).text, 'r,v\n1,10\n2,21\n')
  assert.ok(!(await tool(s.id, 'take_back_dataset', { id })).error); assert.deepEqual(JSON.parse((await tool(s.id, 'dataset', { id })).text).columns.v, [10, 20])
  assert.ok((await tool(s.id, 'change_dataset', { id: '../x', csv: 'a\n1\n' })).error)
})
test('the repository is only for who sits here, and for a model only where it is lent', async () => {
  const s = await begin(), far = await dial(s.id, s.key), near = await dial(s.id, s.key, false); assert.ok((await near.ask('repo')).sources.length)
  for (const [ask, args] of [['open_browser', {}], ['repo', {}], ['repo_file', { path: 'README.md' }], ['repo_write', { path: 'x.md', text: 'x' }], ['repo_find', { text: 'class' }], ['repo_diff', { path: 'x' }], ['repo_log', {}], ['repo_keep', { says: 'x', paths: [] }], ['repo_back', { path: 'x' }], ['repo_start', { what: 'test' }], ['repo_stop', { id: 1 }], ['repo_jobs', {}], ['repo_printed', { id: 1 }]] as const) await assert.rejects(far.ask(ask, args), ask)
  const { m } = await mcp(`?session=${s.id.slice(1)}`, 'tools/list'); assert.equal(m!.result.tools.some((t: { name: string }) => t.name.startsWith('project')), false)
  assert.equal((await fetch(`${base}/theorem/gravity.law`)).status, 403)
})
test('a model opens a picture and changes it, with what is wrong refused', async () => {
  const s = await begin(), id = s.id, list = await tool(id, 'pictures'); assert.ok(JSON.stringify(list).includes('solar.inner')); await tool(id, 'pictures', { use: 'solar.inner' })
  await tool(id, 'change_picture', { colours: { 'Panel.ONE': '#ff3366' }, frames: 40 }); const one = await dial(s.id, s.key), v = one.graph.at(`${s.id}/visual`).one?.value as Any; assert.equal(v.params.frames, 40); assert.equal(v.look.statics['Panel.ONE'], '#ff3366')
  for (const bad of [{ colours: { 'Panel.ONE': 'red' } }, { frames: -1 }, { setup: { A: { x: 1 } } }, { body_colours: ['url(x)'] }]) assert.ok((await tool(id, 'change_picture', bad)).error)
  await tool(id, 'change_picture', { reset: true }); await one.ask('links'); assert.deepEqual((one.graph.at(`${s.id}/visual`).one?.value as Any).params, {})
})

test('the page put together as it is asked for gets the socket it cannot start without, from any name it is opened by', async () => {
  assert.match(await (await fetch(base)).text(), /Opening the editor/)
  for (const host of ['localhost', '127.0.0.1']) { const at = base.replace('localhost', host); await new Promise<void>((r, j) => { const ws = new WebSocket(`${at.replace('http', 'ws')}/_next/hmr?id=test`, { headers: { origin: at } } as never); ws.onopen = () => { ws.close(); r() }; ws.onerror = () => j(new Error(`Refused from ${host}`)); setTimeout(() => j(new Error(`Nothing from ${host}`)), 5000).unref() }) }
})
test('a session is renamed and removed from the list of projects by whoever runs this, and by nobody else', async () => {
  const s = await begin(), t = await begin(), here = await dial(s.id, s.key, false), far = await dial(s.id, s.key, true), other = await dial(t.id, t.key, false)
  await assert.rejects(far.ask('rename', { id: t.id, name: 'Not mine to name' })); await assert.rejects(far.ask('forget', { id: t.id }))
  const told = other.next(m => !!m.welcome || !!m.closed, 5000).catch(() => null), closed = new Promise(r => other.ws.addEventListener('close', r))
  await here.ask('rename', { id: t.id, name: '  Renamed  ' }); await closed; void told
  const named = ((await here.ask('projects')) as { id: string, name: string }[]).find(x => x.id === t.id); assert.equal(named?.name, 'Renamed')
  await assert.rejects(here.ask('rename', { id: t.id, name: ' ' })); await assert.rejects(here.ask('rename', { id: '../x', name: 'a' }))
  await here.ask('forget', { id: t.id }); assert.ok(!((await here.ask('projects')) as { id: string }[]).some(x => x.id === t.id))
  here.ws.close(); far.ws.close()
})
test('what one takes back is taken back on one\'s own page too, not only on the others\'', async () => {
  const s = await begin(), a = await dial(s.id, s.key, false, 'A'), at = `${s.id}/seed`
  a.send({ commit: [a.graph.set(at, 77)], what: 'drew another seed' }); await new Promise(r => setTimeout(r, 300))
  const back = a.next(m => !!m.commit && m.commit.some((c: { at: string }) => c.at === at), 5000); a.send({ undo: '' }); const m = await back
  assert.equal(m.who, a.me); assert.equal(m.again, true, 'marked, or its author skips it as already there')
  a.ws.close()
})

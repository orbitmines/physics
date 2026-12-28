// WHAT PHYSICS NEEDS, MEASURED IN THE BACKGROUND (session/Laws.ts). Every law with a test is measured on each theory, one at a time,
// in a niced process beside the server, so the page is never kept waiting. A result is kept in DATA under a key of exactly what it
// depends on - the law's test, the theory's rules, the readings, and the engine's source - so nothing is measured twice, and when a
// rule changes only what reads that theory is measured again.
import { spawn } from 'node:child_process'
import { availableParallelism, freemem } from 'node:os'
import { monitorEventLoopDelay } from 'node:perf_hooks'
import { createHash } from 'node:crypto'
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { Value } from '../ray/Graph.ts'
import { read, write } from '../ray/Program.ts'
import { THEORIES, theoryOf } from '../session/Session.ts'
import type { Stored } from './Store.ts'
import { DERIVED, RUN_PICTURE, THEOREM_PICTURE, LAWS, AREAS, THEORY_NAMES, asked, lacks, lawOf, ofLaw, setups, type Verdict } from '../session/Laws.ts'
import { config, log } from './config.ts'
import * as thms from './Theorems.ts'
import { fingerprintKept, fingerprintLater, fingerprintOf, sources } from '../physics/Fingerprint.ts'
import * as runsOf from './Runs.ts'

const folder = join(config.data, 'laws'), here = config.here
/** What the engine does (physics/Fingerprint.ts): a fixed set of small worlds run on it, hashed, with session/Measure.ts's source. A
 * change that only makes it faster measures nothing again; one that changes what a world does measures everything again. Laws.ts
 * is not in it (a law added must not measure every other again): each key holds its test's version and setups, and a judge changed
 * raises the version. Worked out beside the server once for each state of the engine's sources (about a minute): till then nothing
 * is measured. */
// LAWS_ENGINE: a copy server reading another's cache keys it by that one's engine (its sources may differ by what is not committed)
let engine = process.env.LAWS_ENGINE || fingerprintKept() || ''
const ready: Promise<void> = engine ? Promise.resolve() : fingerprintLater().then(e => { engine = e; log(`laws: the engine's fingerprint is ${e}`) }, e => { engine = sources(); log(`laws: ${(e as Error).message}; keyed by the engine's sources instead`) })
const named = Object.fromEntries(THEORY_NAMES.map(n => [n, write.theory(read.theory(THEORIES[n]))]))
/**
 * The engine a law's job is keyed by: only what it runs (Fingerprint.ts fingerprintOf) - the worlds of the theory tested (and of G where
 * a calibration fixes G), the field's only where it reads a field - so a change to one theory's or one level's lowering measures again
 * only the laws that run it (the user 2026-12-28: "barely any speed improvement": every change of the engine measured every law again).
 * A theory of the user's own, not one of the named, is keyed by the whole fingerprint.
 */
const parts = new Map<string, string>()
const engineOf = (l: NonNullable<ReturnType<typeof lawOf>>, text: string) => {
  if (process.env.LAWS_ENGINE) return engine
  let mine: string; try { mine = write.theory(read.theory(text)) } catch { return engine }
  const name = THEORY_NAMES.find(n => named[n] === mine); if (!name) return engine
  const says = JSON.stringify(l.test), uses = [...new Set([name, ...(says.includes('"theory":"G"') ? ['G'] : [])])].sort(), field = says.includes('"level":"field"'), k = `${engine} ${uses} ${field}`
  if (!parts.has(k)) { const p = fingerprintOf(uses, field); if (!p) return engine; parts.set(k, p) }
  return parts.get(k)!
}
const keyOf = (id: string, text: string) => { const l = lawOf(id)!; return createHash('sha256').update(JSON.stringify([id, l.test!.version, text, setups(l, text).map(s => ({ ...s, theory: undefined })), engineOf(l, text)])).digest('hex').slice(0, 20) }
type Kept = Verdict & { at: number, seconds: number, /** the worker's peak resident memory (VmHWM), GB */ peakGB?: number }
const cache = new Map<string, Kept>()
const kept = (k: string): Kept | undefined => { if (cache.has(k)) return cache.get(k); const f = join(folder, `${k}.json`); if (!existsSync(f)) return; try { const v = JSON.parse(readFileSync(f, 'utf8')) as Kept; cache.set(k, v); return v } catch { return } }

type Job = { key: string, id: string, text: string, name: string }
const queue: Job[] = [], running: (Job & { card: boolean, threads: number, pid?: number, drop?: () => void, lane?: boolean, started?: number })[] = []
// HOW MUCH RUNS AT ONCE (the user 2026-12-27: "use as many resources as possible while having the pc be usable"). The budget is
// the machine's cores less 2 (the desktop and the editor) less what runs at a higher priority than these jobs (nice < 10: the
// user's own programs, this server); runs at nice 19 (research) give way to these by themselves and are not counted. It is
// spread as up to 6 jobs, each with at least 2 threads where the cores allow. One job holds the graphics card, a second rays job too where memory allows.
// Each runs on its own, so what it finds does not depend on how many run beside it (test/engine.test.ts).
const CORES = availableParallelism(), TICK = 100 // clock ticks a second (USER_HZ)
let busy = 0, lastCpu = new Map<number, number>(), lastAt = Date.now()
/** CPU used by processes above the jobs' priority, in cores, over the last few seconds (from /proc; 0 where there is none). */
function sample() { try { const now = Date.now(), cpu = new Map<number, number>(); let used = 0
  for (const d of readdirSync('/proc')) { if (!/^\d+$/.test(d)) continue; let st: string; try { st = readFileSync(`/proc/${d}/stat`, 'utf8') } catch { continue }
    const f = st.slice(st.lastIndexOf(')') + 2).split(' '), nice = Number(f[16]), t = Number(f[11]) + Number(f[12]), pid = Number(d); if (nice >= 10) continue
    cpu.set(pid, t); const was = lastCpu.get(pid); if (was !== undefined) used += t - was }
  busy = used / TICK / Math.max(.001, (now - lastAt) / 1000); lastCpu = cpu; lastAt = now } catch { busy = 0 } }
sample(); setInterval(sample, 5000).unref?.()
/** How responsive this server is: its event loop's delay (ms, the 90th percentile of 10 s: a page compiled now and then is not lag); past 200 a job is dropped. */
const lag = monitorEventLoopDelay({ resolution: 20 }); lag.enable(); let fewer = 0
setInterval(() => { const ms = lag.percentile(90) / 1e6; lag.reset(); if (ms > 200) { fewer = Math.min(5, fewer + 1); const j = youngest(); if (j && running.length > 1) { log(`laws: the server lags ${Math.round(ms)} ms: ${j.id} on ${j.name} stopped, to run again`); j.drop?.() } } else if (fewer) fewer--; }, 10_000).unref?.()
/** The job a lag drops: the youngest by its start, a fast-lane one first, and never one that has run past 30 minutes (hours of work are
 * not thrown away for a lag spike): undefined where there is none. */
// the memory floor while jobs run (a start's floor is not enough: a card job grew to 8.7 GB with 2 GB left, 2026-12-28): below 2 GB
// available the youngest is dropped by the lag's rule (a lane job first, never one past 30 minutes), at most one each 30 s
let lastShed = 0
setInterval(() => { if (freemem() >= 2 * 2 ** 30 || Date.now() - lastShed < 30_000) return; const j = youngest(); if (!j) return; lastShed = Date.now()
  log(`laws: ${(freemem() / 2 ** 30).toFixed(1)} GB available: ${j.id} on ${j.name} stopped, to run again`); j.drop?.() }, 5_000).unref?.()
/** A job's peak resident memory so far (its process's high-water mark, /proc; 0 where gone), in GB. */
const peakOf = (pid: number) => { try { const m = /VmHWM:\s+(\d+) kB/.exec(readFileSync(`/proc/${pid}/status`, 'utf8')); return m ? Number(m[1]) / 2 ** 20 : 0 } catch { return 0 } }
const youngest = () => running.filter(j => Date.now() - (j.started ?? 0) < 30 * 60_000).sort((a, b) => Number(!!b.lane) - Number(!!a.lane) || (b.started ?? 0) - (a.started ?? 0))[0]
const budget = () => Math.max(1, Math.floor(CORES - 2 - busy))
const spread = () => Math.max(1, Math.min(6, Math.floor(budget() / 2))), most = () => Math.max(1, spread() - fewer)
/** Memory a job is let take: what is left must stay above 6 GB. */
const roomy = () => freemem() > 7 * 2 ** 30
// THE ORDER: most important first (research/catalogue.md's priority), and within one priority the cheapest first (the test's own
// `minutes`), so a test of seconds is not kept for hours behind one of half a day. THE FAST LANE: one job of at most FAST minutes may
// run beyond the cap (the jobs' count, the cores, the 7 GB) while 3 GB stay free - a small world - so long jobs never hold every
// slot; it is one more, not one of theirs.
const FAST = 30, minutesOf = (id: string) => lawOf(id)?.test?.minutes ?? 30, priorityOf = (id: string) => lawOf(id)?.priority ?? 3
const fast = (j: Job) => minutesOf(j.id) <= FAST, laneRoom = () => freemem() > 3 * 2 ** 30
// NEVER MEASURED FIRST: a law and theory with no kept run on any engine goes before every re-measure (the user saw the same sheet
// as the day before, 2026-12-28: the long tests sat behind the short ones' re-measures each time the engine moved on, and an engine
// held ~2 hours, so they never ran); a stale verdict is still shown meanwhile, a never-measured one shows nothing
const fresh = (j: Job) => runsOf.indexOf(folder, j.id, j.name).length === 0
const before = (a: Job, b: Job) => Number(fresh(b)) - Number(fresh(a)) || priorityOf(a.id) - priorityOf(b.id) || minutesOf(a.id) - minutesOf(b.id)
/** The queue's next job: the first in that order, among those `ok` takes (−1 where none is). */
const best = (ok: (j: Job) => boolean = () => true) => { let at = -1; queue.forEach((j, i) => { if (ok(j) && (at < 0 || before(j, queue[at]) < 0)) at = i }); return at }
/**
 * A second browser on the card, for a rays job only (the rays on the card are the processor's to the bit; a world of 48³ holds ~1 GB
 * there and as much here), while the first has a job of its own: only where this much of the computer's memory is free, so at least
 * 4 GB stays free with it open.
 */
const CARD_TWO = 6 * 2 ** 30
const levelOf = (id: string) => { const t = lawOf(id)?.test as { ask?: { level?: string }, world?: { level?: string } } | undefined; return t?.ask?.level ?? t?.world?.level ?? 'rays' }
/** Told when a result lands (the report is written again). */
export const landed: (() => void)[] = []
/** LAWS_RUN=0: read the cache, measure nothing (a second server on the same DATA, such as a copy to check the page on). */
const runs = process.env.LAWS_RUN !== '0'
/** LAWS_ONLY=id,id: measure only these (a copy server checking a few laws' pictures). */
const only = process.env.LAWS_ONLY ? new Set(process.env.LAWS_ONLY.split(',')) : null
function want(id: string, text: string, name: string, first = false) { const key = keyOf(id, text); if (!engine || !runs || only && !only.has(id) || kept(key) || running.some(j => j.key === key) || queue.some(j => j.key === key)) return key; (first ? queue.unshift : queue.push).call(queue, { key, id, text, name }); setTimeout(next, 0); return key }
function next() {
  // a job whose test has moved on (its version, its setups, the engine) since it was queued is dropped: only the current one runs
  for (let i = queue.length - 1; i >= 0; i--) if (queue[i].key !== keyOf(queue[i].id, queue[i].text)) queue.splice(i, 1)
  if (!queue.length) return
  const main = running.filter(j => !j.lane), K = most(), left = budget() - main.reduce((a, j) => a + j.threads, 0), full = main.length >= K || left < 1 || !roomy()
  // the cap is reached: only the fast lane, if it is free and a fast job waits
  const lane = full && !running.some(j => j.lane) && laneRoom() && best(fast) >= 0
  if (full && !lane) return
  // one job holds the graphics card (one browser for the server), a second only for the rays where memory allows (CARD_TWO): a field
  // job first where one waits, whatever its theory (each measurement checks the card against the processor itself, Measure.ts cross; the
  // field gains most there, ~100x at 36³ in double-floats against ~37x for the rays), then a rays job; the others run on the processor
  const holders = running.filter(j => j.card).length, one = holders === 0, two = holders === 1 && freemem() >= CARD_TWO, ok = lane ? fast : () => true, field = best(j => ok(j) && levelOf(j.id) === 'field'), rays = best(j => ok(j) && levelOf(j.id) === 'rays'), at = one && field >= 0 ? field : (one || two) && rays >= 0 ? rays : best(ok), card = one || two && at === rays
  const threads = lane ? Math.max(1, Math.min(2, CORES - 2)) : Math.max(1, Math.min(left, Math.floor(budget() / spread()))), started = Date.now(), job: (typeof running)[number] = { ...queue.splice(at, 1)[0], card, threads, lane, started }; running.push(job)
  log(`laws: ${job.id} on ${job.name} starts${lane ? ' in the fast lane' : ''}: ${running.length} running (at most ${K} and the lane), ${threads} thread(s), ${card ? 'the card and the processor' : 'the processor'}, ${(freemem() / 2 ** 30).toFixed(1)} GB free, ${busy.toFixed(1)} cores busy above it`)
  if (queue.length) setTimeout(next, 2000)
  // nice 10: the page comes first, but these before research runs (nice 19). A job outlives the server: it runs in a group of its
  // own, says what it says into a file beside it, and the next server takes it on (adopt) - a restart (--watch, any edit to a
  // file it watches) must not throw away a measurement half an hour in
  mkdirSync(jobs, { recursive: true }); const outFile = join(jobs, `${job.key}.out`); rmSync(outFile, { force: true }); const fd = openSync(outFile, 'a')
  const c = spawn('nice', ['-n', '10', process.execPath, '--import', join(here, 'server/ray.ts'), join(here, 'server/laws.worker.ts')], { detached: true, stdio: ['ignore', fd, fd], env: { ...process.env, PHYSICS_LOG: '1', PHYSICS_THREADS: String(threads), ...(card ? { PHYSICS_CARD_LEAST: String(16 ** 3 * 24), PHYSICS_CARD_FIELD: '1' } : { PHYSICS_CARD: '0' }), LAWS_JOB: JSON.stringify({ id: job.id, text: job.text, name: job.name, engine, folder, version: lawOf(job.id)!.test!.version, key: job.key, card }) } })
  closeSync(fd); c.unref(); c.on('error', e => { log(`laws: ${e.message}`) })
  if (!c.pid) return
  writeFileSync(join(jobs, `${job.key}.json`), JSON.stringify({ pid: c.pid, key: job.key, id: job.id, name: job.name, text: job.text, card, threads, started, lane }))
  follow(job, c.pid, started)
}
/** Where the running jobs are said: <key>.json (who, since when, its pid) and <key>.out (what it says, its verdict last). */
const jobs = join(folder, 'running')
const alive = (pid: number) => { try { process.kill(pid, 0); return /laws\.worker/.test(readFileSync(`/proc/${pid}/cmdline`, 'utf8')) } catch { return false } }
const stop = (pid: number, sig: NodeJS.Signals) => { try { process.kill(-pid, sig) } catch { try { process.kill(pid, sig) } catch { /* gone */ } } }
/** Watches a running job (started here or adopted): its engine lines into the log, its verdict into the cache when it ends. */
function follow(job: (typeof running)[number], pid: number, started: number, taken = false) {
  // taken on from a server before: what it said then is in that server's log already
  job.pid = pid; const outFile = join(jobs, `${job.key}.out`); let read = taken ? (() => { try { return statSync(outFile).size } catch { return 0 } })() : 0, dropped = false, peak = 0
  const lines = () => { try { const size = statSync(outFile).size; if (size <= read) return; const b = Buffer.alloc(size - read), f = openSync(outFile, 'r'); readSync(f, b, 0, b.length, read); closeSync(f); read = size
    for (const l of b.toString().split('\n')) if (l.startsWith('engine: ')) log(`laws ${job.id} on ${job.name}: ${l.slice(8)}`) } catch { /* not yet */ } }
  const done = (v: Verdict) => { clearInterval(w); clearTimeout(t); rmSync(join(jobs, `${job.key}.json`), { force: true }); rmSync(outFile, { force: true }); const i = running.indexOf(job); if (i >= 0) running.splice(i, 1)
    if (dropped) { queue.unshift({ key: job.key, id: job.id, text: job.text, name: job.name }); setTimeout(next, 30_000); return }
    const k: Kept = { ...v, at: Date.now(), seconds: Math.round((Date.now() - started) / 1000), ...(peak ? { peakGB: +peak.toFixed(2) } : {}) }; // what did not measure (stopped, failed, or a worker that read other sources than this server keyed) is kept for this run only, and tried again by the next
    if (!/^(no measurement yet|the measurement (stopped|failed))/.test(v.says)) { mkdirSync(folder, { recursive: true }); writeFileSync(join(folder, `${job.key}.json`), JSON.stringify(k)); rmSync(join(jobs, `${job.key}.memo`), { recursive: true, force: true }) } cache.set(job.key, k); for (const f of landed) f(); setTimeout(next, 2000) }
  const end = () => { lines(); let v: Verdict; try { v = JSON.parse(readFileSync(outFile, 'utf8').trim().split('\n').filter(l => l.startsWith('{')).at(-1)!) as Verdict } catch { v = { state: 'unknown', says: 'the measurement stopped (it ended without a verdict)', checks: [] } } done(v) }
  const w = setInterval(() => { lines(); if (!alive(pid)) end(); else peak = Math.max(peak, peakOf(pid)) }, 3000); w.unref?.()
  job.drop = () => { dropped = true; stop(pid, 'SIGTERM') }
  const t = setTimeout(() => stop(pid, 'SIGKILL'), Math.max(1000, (lawOf(job.id)?.test?.minutes ?? 30) * 60_000 - (Date.now() - started))); t.unref?.()
}
/** The jobs a server before this one started: those still current are followed again (the card too, if one held it); those whose
 * key is no longer one this server would ask for (the engine, the test or the theory changed) are stopped; those that ended while no
 * server watched land as they would have. */
function adopt() {
  if (!existsSync(jobs)) return
  for (const f of readdirSync(jobs)) { if (!f.endsWith('.json')) continue
    let r: { pid: number, key: string, id: string, name: string, text: string, card: boolean, threads: number, started: number, lane?: boolean }; try { r = JSON.parse(readFileSync(join(jobs, f), 'utf8')) } catch { rmSync(join(jobs, f), { force: true }); continue }
    const current = !!lawOf(r.id)?.test && keyOf(r.id, r.text) === r.key && !running.some(j => j.key === r.key)
    if (!current) { if (alive(r.pid)) stop(r.pid, 'SIGTERM'); rmSync(join(jobs, f), { force: true }); rmSync(join(jobs, `${r.key}.out`), { force: true }); rmSync(join(jobs, `${r.key}.memo`), { recursive: true, force: true }); log(`laws: ${r.id} on ${r.name} was for an engine or a test that has moved on: stopped`); continue }
    const job = { key: r.key, id: r.id, text: r.text, name: r.name, card: r.card, threads: r.threads, lane: r.lane, started: r.started }; running.push(job)
    log(`laws: ${r.id} on ${r.name} taken on from the server before, ${Math.round((Date.now() - r.started) / 60000)} min in${alive(r.pid) ? '' : ' (it ended meanwhile)'}${r.card ? ', with the card' : ''}`)
    follow(job, r.pid, r.started, true)
  }
}
// Every named theory's laws, from a minute after the server starts.
// most important first (research/catalogue.md's priority), each on every theory that has what it needs
if (runs) void ready.then(() => { adopt(); setTimeout(next, 0) })
if (runs) setTimeout(() => void ready.then(() => { for (const l of [...LAWS].sort((a, b) => (a.priority ?? 3) - (b.priority ?? 3))) if (l.test) for (const n of THEORY_NAMES) if (asked(l, n) && !l.test.sameAs?.[n]) want(l.id, named[n], n) }), 60_000).unref?.()

type Row = { /** the kept run (server/Runs.ts) the verdict is */ run?: string, /** the last measured verdict, from before the engine or the test moved on */ stale?: true, state: string, says: string, value?: number, checks?: Verdict['checks'], from: 'run' | 'research' | 'none' | 'derive', status?: 'cached' | 'running' | 'queued', research?: string, at?: number, /** false: the theory has not what the law needs */ applies?: false
  /** what the derive's theorem of this law answers for this theory; `alt`: the other source, where the two say other things */
  derive?: { theorem: string, state: string, says: string }, alt?: { from: string, state: string, says: string } }
function rowOf(id: string, text: string, name: string, measure: boolean): Row {
  const l = lawOf(id)!, known = l.known?.[name], same = l.test?.sameAs?.[name]
  // measured as another theory, digit for digit (nothing it adds is read): that one's verdict, said so
  if (same && named[same.as]) { const r = rowOf(id, named[same.as], same.as, measure); return { ...r, says: `as ${same.as} (${same.why}): ${r.says}` } }
  if (l.test) {
    const key = measure && !l.test.held ? want(id, text, name) : keyOf(id, text), v = kept(key)
    if (v) return { state: v.state, says: v.says, value: v.value, checks: v.checks, from: 'run', status: 'cached', at: v.at, ...(v.run ? { run: v.run } : {}), ...(known ? { research: known.research, ...(known.state !== v.state ? { alt: { from: 'research', state: known.state, says: known.says } } : {}) } : {}) }
    const status = running.some(j => j.key === key) ? 'running' : queue.some(j => j.key === key) ? 'queued' : undefined
    if (l.test.held) return known ? { ...known, says: `${known.says} · its test is held: ${l.test.held}`, from: 'research' } : { state: 'unknown', says: `its test is held: ${l.test.held}`, from: 'none' }
    // the engine or the test moved on and the re-measure has not landed: the last measured verdict, marked stale with its date
    // (the user saw research text where yesterday's verdicts were, 2026-12-28)
    if (name !== 'these rules') { const last = runsOf.indexOf(folder, id, name).filter(e => !e.superseded).at(-1)
      if (last) return { state: last.state, says: `stale, ${status === 'running' ? 're-measuring' : 'to re-measure'} (measured ${last.at.slice(0, 10)}${last.version !== undefined && last.version !== l.test.version ? `, test v${last.version}, now v${l.test.version}` : ''}${last.engine && last.engine !== engine ? ', an earlier engine' : ''}): ${last.says}`, from: 'run', stale: true, status: status ?? 'queued', at: Date.parse(last.at), run: last.id, ...(known ? { research: known.research, ...(known.state !== last.state ? { alt: { from: 'research', state: known.state, says: known.says } } : {}) } : {}) } }
    if (known) return { ...known, from: 'research', status }
    return { state: 'unknown', says: 'not yet measured', from: 'none', status }
  }
  return known ? { ...known, from: 'research' } : { state: 'unknown', says: 'not measured', from: 'none' }
}
/** The catalogue with what each named theory gives, and the rules asked about (`text`) where they are none of them. */
type Thm = { id: string, asks: string, answers: { theory: string, says: string, stands: boolean }[] }
/** What the derive says (derivations/G.json, through Theorems.ts): G's theorems, each standing or not. */
function derived(): Thm[] { try { return thms.theorems() as unknown as Thm[] } catch { return [] } }
/** A theory's row of a law with what the derive says of it: the background's own run first, then the derive, then research. */
function withDerive(r: Row, d: Row['derive']): Row {
  if (!d) return r
  if (r.from === 'run') return { ...r, derive: d, ...(d.state !== r.state ? { alt: { from: 'derive', state: d.state, says: d.says } } : {}) } // the derive's word is the one set beside the run
  return { state: d.state, says: `the derive (${d.theorem}): ${d.says}`, from: 'derive', derive: d, status: r.status, ...(r.from === 'research' ? { research: r.research, ...(r.state !== d.state ? { alt: { from: 'research', state: r.state, says: r.says } } : {}) } : {}) }
}
export function laws(text?: string) {
  const t = text ? write.theory(read.theory(text)) : undefined, mine = t ? Object.entries(named).find(([, x]) => x === t)?.[0] : undefined, th = derived()
  const said = (id?: string) => { const x = id ? th.find(y => y.id === id) : undefined, a = x?.answers.find(y => y.theory === 'G') ?? x?.answers[0]; return x && a ? { id: x.id, stands: a.stands, says: a.says } : undefined }
  const linked = new Set([...LAWS.flatMap(l => l.theorem ? [l.theorem] : []), ...DERIVED.map(x => x.theorem)])
  // each theory's theorems, as its derive left them (G's in derivations/, the others' beside the server once derived)
  const thmsOf = Object.fromEntries(THEORY_NAMES.map(n => [n, new Map(thms.theoremsOf(n, process.env.LAWS_DERIVE === '1').map(x => [x.id, x]))]))
  const deriveOf = (id: string, n: string): Row['derive'] => { for (const d of DERIVED.filter(x => x.law === id)) { const x = thmsOf[n].get(d.theorem); if (x) return { theorem: d.theorem, state: d.reads(x.stands, x.says), says: x.says } } return undefined }
  return {
    areas: AREAS, theories: THEORY_NAMES, here: t ? mine ?? 'these rules' : undefined, engine, running: running.map(j => j.id).join(', ') || undefined, queued: queue.length,
    laws: [...LAWS.map(l => ({ id: l.id, area: l.area, name: l.name, physics: l.physics, ref: l.ref, of: ofLaw(l), needs: l.needs ?? [], tested: !!l.test, drawn: !l.test && !!drawnOn(l.id), picture: l.picture, configurable: !!l.configurable, priority: l.priority,
      by: Object.fromEntries(THEORY_NAMES.map(n => [n, asked(l, n) ? withDerive(rowOf(l.id, named[n], n, false), deriveOf(l.id, n)) : { state: 'not measurable', says: `doesn't apply: no ${lacks(l, n).join(' or ')} in ${n}`, from: 'none', applies: false } as Row])), ...(said(l.theorem) ? { theorem: said(l.theorem) } : {}),
      ...(t && !mine ? { mine: rowOf(l.id, t, 'these rules', true) } : {}) })),
    // every theorem of the derive no law links: the theory's own checks, a row each, opened as its derivation
    ...th.filter(x => !linked.has(x.id)).map(x => { const a = x.answers.find(y => y.theory === 'G') ?? x.answers[0]
      return { id: `theorem.${x.id}`, area: 'consistency', name: x.asks || x.id, physics: 'derived from the rules by the prover', ref: `derivations/G.md ${x.id}`, of: ['G'], tested: false, derivation: x.id, configurable: false,
        picture: { shows: 'its derivation, step by step', expect: { kind: 'derivation', line: 'the chain of steps it stands on' } },
        by: { G: { state: a?.stands ? 'holds' : 'fails', says: a?.says || 'no law follows', from: 'derive', status: 'cached' } } } })],
  } as unknown as Value
}
/** The derive's run a law without a test is drawn on: its theorem's, or a run that no theorem states. */
const drawnOn = (id: string) => { const d = DERIVED.find(x => x.law === id && (RUN_PICTURE[id] || THEOREM_PICTURE[x.theorem])); return RUN_PICTURE[id] ? { theorem: d?.theorem, ...RUN_PICTURE[id] } : d ? { theorem: d.theorem, ...THEOREM_PICTURE[d.theorem] } : undefined }
const numbersG = () => { const f = join(here, 'derivations', 'G.json'); try { return JSON.parse(readFileSync(f, 'utf8')) as Record<string, unknown> } catch { return {} } }
/**
 * A law with no test of its own: the world its theorem was found on (the derive's run), its numbers drawn against what physics says.
 * Only G is derived; under the others it says so.
 */
function theoremWorld(id: string, theory: string) {
  const p = drawnOn(id); if (!p) throw new Error('This law has no measurement yet')
  if (theory !== 'G') throw new Error(`Not derived under ${theory} yet: its derive waits on the faster engine`)
  const r = DERIVED.find(y => y.law === id && y.theorem === p.theorem), x = r ? thms.theoremsOf('G').find(y => y.id === r.theorem) : undefined, d = x && r ? { state: r.reads(x.stands, x.says), says: x.says } : undefined, ov = p.plot?.(numbersG() as Record<string, any>) ?? null
  const m = { ticks: 0, points: 0, ways: 0, level: 'field', rows: [], bodies: [], seconds: 0, runs: 0, checks: [] }
  return { world: p.world, ask: {}, theory, m, overlay: ov, checks: [], state: d?.state ?? null, says: `${d?.says ?? ''}${d ? ' · ' : ''}the derive's run: ${p.shows}${p.theorem ? ` (theorem ${p.theorem})` : ''}`, drawn: true, companion: p.companion } as unknown as Value
}
/** A law's world under a theory, to put on the stage, and what was measured on it. */
export function lawWorld(id: string, theory: string, text?: string) {
  const l = lawOf(id); if (!l) throw new Error(`No law ${id}`); if (!l.test) return theoremWorld(id, theory)
  const t = theory === 'these rules' && text ? write.theory(read.theory(text)) : named[theory]; if (!t) throw new Error(`No theory ${theory}`)
  const v = kept(keyOf(id, t))
  return { world: l.test.world, ask: l.test.ask, theory, m: v?.m ?? null, overlay: v?.overlay ?? null, checks: v?.checks ?? null, state: v?.state ?? null, says: v?.says ?? null } as unknown as Value
}
export const rulesHere = ({ graph, id }: Stored) => write.theory(theoryOf(graph, id))

/**
 * The derive's numbers the diagrams draw with (derivations/G.md, G's): Ḡ, a₀, r_s with the m̄ it is for, and the deflection's
 * ratio - read off the derivation as it was last written, so a diagram is never ahead of or behind the theorems.
 */
export function deriveNumbers() {
  const f = join(here, 'derivations', 'G.md'); let md = ''; try { md = readFileSync(f, 'utf8') } catch { return {} as Value }
  const num = (re: RegExp) => { const m = md.match(re); return m ? Number(m[1]) : null }
  return { G: num(/\\bar\{G\} = ([0-9.e-]+)/), a0: num(/a_\{0\} = ([0-9.e-]+)/), rs: num(/r_\{s\} = 2\\bar\{G\}\\bar\{m\} = ([0-9.e-]+)/), m: num(/\\aside\{steps, for\} \\bar\{m\} = ([0-9.e-]+)/),
    deflection: /## gravity.deflection\n[\s\S]*?\\alpha = \\frac\{2r_\{s\}\}\{b\}/.test(md) ? 2 : null, curveStands: !/## rotation.curve \(does not stand\)/.test(md) } as unknown as Value
}
/** Kept runs (server/Runs.ts): every law and theory with its runs; one law and theory's runs; one run, with its raw measurement where asked. */
export function keptRuns(law?: string, theory?: string, id?: string, raw = false) {
  if (id) { const r = runsOf.runOf(folder, id); if (!r) throw new Error(`No run ${id}`); return (raw ? { ...r, raw: runsOf.rawOf(folder, id) } : r) as unknown as Value }
  if (law && theory) return runsOf.indexOf(folder, law, theory) as unknown as Value
  return runsOf.allRuns(folder) as unknown as Value
}
export const replayRun = (id: string) => runsOf.replay(folder, id, engine) as unknown as Promise<Value>
export const runsFolder = () => folder

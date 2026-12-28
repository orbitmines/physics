// One law measured on one theory (server/Laws.ts): the ask in LAWS_JOB, the verdict as the last line out. Its calibrations are kept
// beside the results (DATA/laws/cal-<key>.json), keyed by what each depends on and the engine: one fixed to G is measured once an
// engine, whatever theory is tested.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { lawOf, testLaw, type Calibrated } from '../session/Laws.ts'
import { crossed, keepStates, memoize } from '../session/Measure.ts'
import { gunzipSync, gzipSync } from 'node:zlib'
import { mkdirSync, rmSync } from 'node:fs'
import { write } from '../ray/Program.ts'
import { hashOf, keepRun, spill, type SpiltState } from './Runs.ts'
import { tmpdir } from 'node:os'
const { id, text, name, version, engine, folder, key, card } = JSON.parse(process.env.LAWS_JOB ?? '{}') as { id: string, text: string, name: string, version?: number, engine?: string, folder?: string, key?: string, card?: boolean }
const at = (key: string) => folder ? join(folder, `cal-${createHash('sha256').update(`${key}\n${engine ?? ''}`).digest('hex').slice(0, 20)}.json`) : ''
const cache = folder ? { get: (k: string) => { const f = at(k); try { return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) as Calibrated : undefined } catch { return undefined } }, set: (k: string, c: Calibrated) => { try { writeFileSync(at(k), JSON.stringify(c)) } catch { /* kept next time */ } } } : undefined
// the runs done so far, to go on from if this worker is stopped and the job started again (session/Measure.ts memo): under the
// job's key (its law, test version, theory, setups and the engine), forgotten when the job ends
const memoDir = folder && key ? join(folder, 'running', `${key}.memo`) : '', made: string[] = []
if (memoDir) memoize({
  key: (setup, ask) => createHash('sha256').update(JSON.stringify([engine, { ...setup, theory: write.theory(setup.theory) }, ask])).digest('hex').slice(0, 24),
  get: k => { try { const m = JSON.parse(gunzipSync(readFileSync(join(memoDir, `${k}.json.gz`))).toString()); process.stdout.write(`engine: a run taken up from before\n`); return m } catch { return undefined } },
  set: (k, m) => { try { const text = JSON.stringify(m, (_, v) => ArrayBuffer.isView(v) ? (() => { throw new Error('typed') })() : v); mkdirSync(memoDir, { recursive: true }); writeFileSync(join(memoDir, `${k}.json.gz`), gzipSync(text)); made.push(k) } catch { /* not kept */ } },
})
process.on('exit', () => { if (memoDir && finished) rmSync(memoDir, { recursive: true, force: true }) })
let finished = false
// sources changed under the server (its test is another version now): measure nothing, so nothing is kept under the old key
const now = lawOf(id)?.test?.version
if (version !== undefined && now !== version) process.stdout.write(`${JSON.stringify({ state: 'unknown', says: `the measurement stopped: the test is version ${now} here, ${version} was asked`, checks: [] })}\n`)
else try {
  // every run kept whole (server/Runs.ts): its summary, its raw measurement, and its last states where asked or where it ran long
  // each last state written away as it comes (Runs.ts spill), so the measurement holds one at a time, not all of them
  const t0 = Date.now(), here = join(import.meta.dirname, '..'), spills = join(tmpdir(), `laws-states-${process.pid}`), states: SpiltState[] = []; mkdirSync(spills, { recursive: true })
  process.on('exit', () => rmSync(spills, { recursive: true, force: true }))
  keepStates(k => { states.push(spill(k, join(spills, `${states.length}.gz`))) })
  const v = testLaw(id, text, name, {}, cache), seconds = (Date.now() - t0) / 1000; keepStates(false)
  let run: string | undefined
  if (folder && key && !/^(no measurement yet|the measurement (stopped|failed))/.test(v.says)) try {
    run = keepRun(folder, { law: id, theory: name, key, version, engine, measure: hashOf(readFileSync(join(here, 'session/Measure.ts'), 'utf8')), theoryText: text, theoryHash: hashOf(text), threads: process.env.PHYSICS_THREADS, card, crossed: { ...crossed }, node: process.version, seconds, at: new Date(t0).toISOString() }, v, lawOf(id)?.test?.keep === 'state' || seconds > 600 ? states : [], s => process.stdout.write(`engine: ${s}\n`))
  } catch (e) { process.stdout.write(`engine: the run could not be kept: ${(e as Error).message}\n`) }
  const { raw: _, ...said } = v; if (said.m) { const { series: __, ...m } = said.m; said.m = m }
  process.stdout.write(`${JSON.stringify({ ...said, ...(run ? { run } : {}) })}\n`); finished = true
} catch (e) { process.stdout.write(`${JSON.stringify({ state: 'unknown', says: `the measurement failed: ${(e as Error).message}`, checks: [] })}\n`) }

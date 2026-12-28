/**
 * Every measurement kept, never overwritten (the user 2026-12-27: all data a test makes stays there to inspect and use again).
 * A run is DATA/laws/runs/<law>/<theory>/<iso time>-<key>:
 *  - `.json`, the summary: the verdict (its measurement without the per-tick series) and all a replay needs: each world's setup and
 *    ask, the theory's text and its hash, the engine's fingerprint, Measure.ts's version, the device and threads it ran on;
 *  - `.raw.json.gz`, what it was read from at full resolution: each world's measurement (every tick's rows on the processor, every
 *    read's shells, tracks, clicks) and the calibrations;
 *  - `.state.gz`, where asked (Test.keep 'state') or the run took over 10 minutes: each run's last state, to go on from or read again.
 * `index.json` beside them lists the runs, newest last; one measured under another key (a new test version, engine or rules) marks
 * those before it superseded, never removes them. Only states are pruned, oldest first past STATE_BUDGET, and each pruning is logged.
 * The engine is deterministic on the processor: the same fingerprint and setup give the same numbers to the bit (`replay`).
 */
import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import type { Measured } from '../session/Measure.ts'
import type { Raw, Verdict } from '../session/Laws.ts'

export const STATE_BUDGET = 20 * 2 ** 30
const safe = (s: string) => s.replace(/[^\w.+-]/g, '_')
export const runsDir = (folder: string) => join(folder, 'runs')
const dirOf = (folder: string, law: string, theory: string) => join(runsDir(folder), safe(law), safe(theory))

export type Meta = { law: string, theory: string, key: string, version?: number, engine?: string, measure: string, theoryText: string, theoryHash: string, threads?: string, card?: boolean, /** fields checked on the card against the processor, and of those run on the processor instead (Measure.ts cross) */ crossed?: { checked: number, fellBack: number }, node: string, seconds: number, at: string }
export type Entry = { id: string, at: string, key: string, version?: number, engine?: string, state: string, says: string, seconds: number, kept: ('raw' | 'state')[], superseded?: boolean }
type KeptState = { setup: unknown, run: number, tick: number, pass: number, state: Int32Array, reals?: Float64Array | Float32Array }
/** A state already written away (`spill`): its arrays' kinds and lengths, and a file of their bytes as gzip members, state then reals. */
export type SpiltState = { setup: unknown, run: number, tick: number, pass: number, state: number, reals?: { kind: 'f32' | 'f64', length: number }, file: string }
/** Writes a state's arrays away as gzip members (concatenated members are one gzip stream: keepRun puts them after its header). */
export function spill(s: KeptState, file: string): SpiltState {
  writeFileSync(file, gzipSync(Buffer.from(s.state.buffer, s.state.byteOffset, s.state.byteLength))); if (s.reals) appendFileSync(file, gzipSync(Buffer.from(s.reals.buffer, s.reals.byteOffset, s.reals.byteLength)))
  return { setup: s.setup, run: s.run, tick: s.tick, pass: s.pass, state: s.state.length, reals: s.reals ? { kind: s.reals instanceof Float32Array ? 'f32' : 'f64', length: s.reals.length } : undefined, file }
}

/** A measurement without its per-tick series (those are in the raw file). */
const lean = (m?: Measured) => { if (!m) return m; const { series: _, ...rest } = m; return rest }
export const hashOf = (text: string) => createHash('sha256').update(text).digest('hex').slice(0, 16)

/** Keep one run; returns its id (`<law>/<theory>/<file stem>`). */
export function keepRun(folder: string, meta: Meta, v: Verdict, states: (KeptState | SpiltState)[] = [], log: (s: string) => void = () => {}): string {
  const dir = dirOf(folder, meta.law, meta.theory); mkdirSync(dir, { recursive: true })
  const stem = `${meta.at.replace(/[:.]/g, '-')}-${meta.key}`, id = `${safe(meta.law)}/${safe(meta.theory)}/${stem}`, { raw, ...verdict } = v
  const kept: Entry['kept'] = []
  if (raw) { writeFileSync(join(dir, `${stem}.raw.json.gz`), gzipSync(JSON.stringify(raw))); kept.push('raw') }
  if (states.length) {
    // a header line of JSON (each array's kind, length and place), then the arrays' bytes one after the other
    // one array at a time: a state written away is read back one file at a time, never all of them at once
    const parts: (Buffer | string)[] = [], heads = states.map(s => { if ('file' in s) { const { file, ...a } = s; parts.push(file); return a }
      const a = { setup: s.setup, run: s.run, tick: s.tick, pass: s.pass, state: s.state.length, reals: s.reals ? { kind: s.reals instanceof Float32Array ? 'f32' : 'f64', length: s.reals.length } : undefined }
      parts.push(gzipSync(Buffer.from(s.state.buffer, s.state.byteOffset, s.state.byteLength))); if (s.reals) parts.push(gzipSync(Buffer.from(s.reals.buffer, s.reals.byteOffset, s.reals.byteLength))); return a })
    const out = join(dir, `${stem}.state.gz`); writeFileSync(out, gzipSync(Buffer.from(JSON.stringify(heads) + '\n'))); for (const x of parts) appendFileSync(out, typeof x === 'string' ? readFileSync(x) : x); kept.push('state')
  }
  writeFileSync(join(dir, `${stem}.json`), JSON.stringify({ id, meta, verdict: { ...verdict, m: lean(verdict.m) }, worlds: raw?.worlds.map(w => ({ name: w.name, setup: w.setup, ask: w.ask })) ?? [] }))
  const index = indexOf(folder, meta.law, meta.theory)
  for (const e of index) if (e.key !== meta.key) e.superseded = true
  index.push({ id, at: meta.at, key: meta.key, version: meta.version, engine: meta.engine, state: v.state, says: v.says, seconds: meta.seconds, kept })
  writeFileSync(join(dir, 'index.json'), JSON.stringify(index, null, 1))
  if (states.length) prune(folder, log)
  return id
}

export function indexOf(folder: string, law: string, theory: string): Entry[] {
  const f = join(dirOf(folder, law, theory), 'index.json'); try { return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) as Entry[] : [] } catch { return [] }
}
/** Every law and theory with kept runs, and how many. */
export function allRuns(folder: string) {
  const out: { law: string, theory: string, runs: number, latest?: Entry }[] = [], root = runsDir(folder); if (!existsSync(root)) return out
  for (const law of readdirSync(root)) for (const theory of readdirSync(join(root, law))) { const ix = indexOf(folder, law, theory); out.push({ law, theory, runs: ix.length, latest: ix.at(-1) }) }
  return out
}
const fileOf = (folder: string, id: string, ext: string) => { const [law, theory, stem] = id.split('/'); if (!law || !theory || !stem || [law, theory, stem].some(x => x !== safe(x) || x.startsWith('.'))) return; return join(dirOf(folder, law, theory), `${stem}${ext}`) }
export function runOf(folder: string, id: string): { id: string, meta: Meta, verdict: Verdict, worlds: { name: string, setup: unknown, ask: unknown }[] } | undefined {
  const f = fileOf(folder, id, '.json'); if (!f || !existsSync(f)) return; return JSON.parse(readFileSync(f, 'utf8'))
}
export function rawOf(folder: string, id: string): Raw | undefined {
  const f = fileOf(folder, id, '.raw.json.gz'); if (!f || !existsSync(f)) return; return JSON.parse(gunzipSync(readFileSync(f)).toString('utf8'))
}
export function statesOf(folder: string, id: string): KeptState[] | undefined {
  const f = fileOf(folder, id, '.state.gz'); if (!f || !existsSync(f)) return
  const b = gunzipSync(readFileSync(f)), nl = b.indexOf(10), heads = JSON.parse(b.subarray(0, nl).toString('utf8')) as { setup: unknown, run: number, tick: number, pass: number, state: number, reals?: { kind: 'f32' | 'f64', length: number } }[]
  let at = nl + 1; const copy = (n: number) => { const x = new Uint8Array(n); x.set(b.subarray(at, at + n)); at += n; return x.buffer }
  return heads.map(h => ({ setup: h.setup, run: h.run, tick: h.tick, pass: h.pass, state: new Int32Array(copy(h.state * 4)), ...(h.reals ? { reals: h.reals.kind === 'f32' ? new Float32Array(copy(h.reals.length * 4)) : new Float64Array(copy(h.reals.length * 8)) } : {}) }))
}

/** States past the budget, oldest first: deleted, and said so in the log (summaries and series are never pruned). */
export function prune(folder: string, log: (s: string) => void = () => {}, budget = STATE_BUDGET) {
  const root = runsDir(folder); if (!existsSync(root)) return
  const files: { f: string, size: number, at: number }[] = []
  for (const law of readdirSync(root)) for (const theory of readdirSync(join(root, law))) for (const x of readdirSync(join(root, law, theory))) if (x.endsWith('.state.gz')) { const f = join(root, law, theory, x), st = statSync(f); files.push({ f, size: st.size, at: st.mtimeMs }) }
  let total = files.reduce((a, x) => a + x.size, 0); files.sort((a, b) => a.at - b.at)
  for (const x of files) { if (total <= budget) break; unlinkSync(x.f); total -= x.size; log(`runs: pruned the state ${x.f} (${(x.size / 2 ** 20).toFixed(1)} MB), states over ${(budget / 2 ** 30).toFixed(0)} GB`) }
}

/**
 * Run a kept run again from what it kept (its setups, asks, the theory's text), on the processor, and say whether every world's
 * numbers come back the same: its rows, and its per-tick series where both have them. Different numbers under the same engine
 * fingerprint are a fault of the engine or of what was kept; under another fingerprint they say what the engine changed.
 */
export async function replay(folder: string, id: string, engineNow?: string) {
  const run = runOf(folder, id), raw = rawOf(folder, id); if (!run || !raw) throw new Error(`No run ${id} with its raw measurement kept`)
  const [{ read }, { lawOf }, { measure }] = await Promise.all([import('../ray/Program.ts'), import('../session/Laws.ts'), import('../session/Measure.ts')])
  const theory = read.theory(run.meta.theoryText), law = lawOf(run.meta.law), go = law?.test?.measure ?? measure, env = process.env.PHYSICS_CARD; process.env.PHYSICS_CARD = '0'
  try {
    const worlds = raw.worlds.map(w => { const m = go({ ...(w.setup as object), theory } as Parameters<typeof measure>[0], w.ask), a = JSON.stringify(w.m.rows), b = JSON.stringify(m.rows)
      const sa = w.m.series ? JSON.stringify(w.m.series) : undefined, sb = m.series ? JSON.stringify(m.series) : undefined
      const at = a === b ? -1 : w.m.rows.findIndex((r, i) => JSON.stringify(r) !== JSON.stringify(m.rows[i]))
      // a field run on the card (double-floats) is the processor's but for the last bit of a few numbers: its rows are held to be the
      // same where every number in them is within one part in 10⁴ (`near`), and said so
      const near = w.m.device === 'card' && at >= 0 && w.m.rows.length === m.rows.length && w.m.rows.every((r, i) => Object.keys(r).every(k => Math.abs(r[k] - m.rows[i][k]) <= 1e-4 * Math.max(1e-9, Math.abs(r[k]), Math.abs(m.rows[i][k]))))
      return { name: w.name, same: (a === b || near) && (sa === undefined || sb === undefined || sa === sb), ...(near ? { near: 'on the card: within 1e-4 of the processor' } : {}), rows: m.rows.length, firstDiff: at < 0 ? undefined : { at, kept: w.m.rows[at], now: m.rows[at] } } })
    return { id, ok: worlds.every(w => w.same), engineKept: run.meta.engine, engineNow, sameEngine: !engineNow || engineNow === run.meta.engine, worlds }
  } finally { if (env === undefined) delete process.env.PHYSICS_CARD; else process.env.PHYSICS_CARD = env }
}

// One law measured on one theory (server/Laws.ts): the ask in LAWS_JOB, the verdict as the last line out. Its calibrations are kept
// beside the results (DATA/laws/cal-<key>.json), keyed by what each depends on and the engine: one fixed to G is measured once an
// engine, whatever theory is tested.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { lawOf, testLaw, type Calibrated } from '../session/Laws.ts'
const { id, text, name, version, engine, folder } = JSON.parse(process.env.LAWS_JOB ?? '{}') as { id: string, text: string, name: string, version?: number, engine?: string, folder?: string }
const at = (key: string) => folder ? join(folder, `cal-${createHash('sha256').update(`${key}\n${engine ?? ''}`).digest('hex').slice(0, 20)}.json`) : ''
const cache = folder ? { get: (k: string) => { const f = at(k); try { return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) as Calibrated : undefined } catch { return undefined } }, set: (k: string, c: Calibrated) => { try { writeFileSync(at(k), JSON.stringify(c)) } catch { /* kept next time */ } } } : undefined
// sources changed under the server (its test is another version now): measure nothing, so nothing is kept under the old key
const now = lawOf(id)?.test?.version
if (version !== undefined && now !== version) process.stdout.write(`${JSON.stringify({ state: 'unknown', says: `the measurement stopped: the test is version ${now} here, ${version} was asked`, checks: [] })}\n`)
else try { process.stdout.write(`${JSON.stringify(testLaw(id, text, name, {}, cache))}\n`) } catch (e) { process.stdout.write(`${JSON.stringify({ state: 'unknown', says: `the measurement failed: ${(e as Error).message}`, checks: [] })}\n`) }

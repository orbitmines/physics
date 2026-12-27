// One law measured on one theory (server/Laws.ts): the ask in LAWS_JOB, the verdict as the last line out.
import { lawOf, testLaw } from '../session/Laws.ts'
const { id, text, name, version } = JSON.parse(process.env.LAWS_JOB ?? '{}') as { id: string, text: string, name: string, version?: number }
// sources changed under the server (its test is another version now): measure nothing, so nothing is kept under the old key
const now = lawOf(id)?.test?.version
if (version !== undefined && now !== version) process.stdout.write(`${JSON.stringify({ state: 'unknown', says: `the measurement stopped: the test is version ${now} here, ${version} was asked`, checks: [] })}\n`)
else try { process.stdout.write(`${JSON.stringify(testLaw(id, text, name))}\n`) } catch (e) { process.stdout.write(`${JSON.stringify({ state: 'unknown', says: `the measurement failed: ${(e as Error).message}`, checks: [] })}\n`) }

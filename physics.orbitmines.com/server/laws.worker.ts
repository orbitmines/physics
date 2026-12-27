// One law measured on one theory (server/Laws.ts): the ask in LAWS_JOB, the verdict as the last line out.
import { testLaw } from '../session/Laws.ts'
const { id, text, name } = JSON.parse(process.env.LAWS_JOB ?? '{}') as { id: string, text: string, name: string }
try { process.stdout.write(`${JSON.stringify(testLaw(id, text, name))}\n`) } catch (e) { process.stdout.write(`${JSON.stringify({ state: 'unknown', says: `the measurement failed: ${(e as Error).message}`, checks: [] })}\n`) }

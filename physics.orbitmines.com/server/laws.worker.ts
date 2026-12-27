// One law measured on one theory (server/Laws.ts): the ask on stdin, the verdict as the last line out.
import { testLaw } from '../session/Laws.ts'
let input = ''; process.stdin.on('data', d => { input += d }); process.stdin.on('end', () => {
  const { id, text, name } = JSON.parse(input) as { id: string, text: string, name: string }
  try { process.stdout.write(`${JSON.stringify(testLaw(id, text, name))}\n`) } catch (e) { process.stdout.write(`${JSON.stringify({ state: 'unknown', says: `the measurement failed: ${(e as Error).message}`, checks: [] })}\n`) }
})

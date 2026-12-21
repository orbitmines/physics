// Runs a session's program in another language, on this computer, and says whether it gave the same world.
import { execFile } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { language } from '../languages/index.ts'
import type { Run } from '../languages/Language.ts'
const start = promisify(execFile)
const HOW: Record<string, [string, string[]][]> = {
  js: [[process.execPath, ['run.js']]], ts: [[process.execPath, ['run.ts']]], py: [['python3', ['-I', 'run.py']]], c: [['cc', ['-O2', 'run.c', '-o', 'run']], ['./run', []]], cpp: [['c++', ['-O2', 'run.cpp', '-o', 'run']], ['./run', []]], rs: [['rustc', ['-O', 'run.rs']], ['./run', []]],
}
export const here = (async () => { const out: string[] = []; await Promise.all(Object.entries(HOW).map(async ([id, [[c]]]) => { try { await start(c, ['--version'], { timeout: 5000 }); out.push(id) } catch { /* not on this computer */ } })); return out })()
export async function run(id: string, what: Run) {
  const l = language(id), how = HOW[id]; if (!l || !how) throw new Error('That language can\'t be run here')
  const dir = await mkdtemp(join(tmpdir(), 'physics-')), began = performance.now()
  try {
    await writeFile(join(dir, `run.${l.extension}`), l.file(what)); let out = ''
    for (const [c, args] of how) out = (await start(c, args, { cwd: dir, timeout: 120_000, maxBuffer: 1e6 })).stdout
    return { ...JSON.parse(out) as { ticks: number, hash: number }, seconds: +((performance.now() - began) / 1000).toFixed(2), language: l.name }
  } catch (e) { const x = e as Error & { killed?: boolean, stderr?: string }; throw new Error(x.killed ? 'It took longer than two minutes' : (x.stderr || x.message).slice(0, 600)) } finally { await rm(dir, { recursive: true, force: true }) }
}

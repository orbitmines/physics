/*
 * scratch (refraction audit): derive.ts without the survey's runs. The runs of physics/Derivation.ts (RUNS), levels and electro
 * are worked out again; the survey's entries are taken from a derive already made (argv[2]); written to argv[3] (.json, .md beside).
 */
import { Worker } from 'node:worker_threads'
import { availableParallelism } from 'node:os'
import { readFileSync, writeFileSync } from 'node:fs'
import { read, write } from '../ray/Program.ts'
import { RUNS, closedForm, headings, theorems, vacuum, withMatter, type Numbers } from '../physics/Derivation.ts'
import { written } from './written.ts'
import { levels } from '../physics/Dynamics.ts'
import { SURVEY } from '../physics/Survey.ts'
const here = new URL('..', import.meta.url), text = readFileSync(new URL('physics/theories/G.ray', here), 'utf8'), theory = read.theory(text), old = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const t0 = Date.now(), most = Math.max(1, Math.min(4, availableParallelism() - 2)), ALL: any[] = [...RUNS, ...SURVEY.filter(x => 'shape' in x || 'shield' in x)], results: any[] = new Array(ALL.length)
let next = 0
const one = (): Promise<void> => { const i = next++; if (i >= ALL.length) return Promise.resolve()
  return new Promise<void>((ok, no) => { const w = new Worker(new URL('./derive.worker.ts', import.meta.url), { workerData: { text, run: ALL[i] } }); w.once('message', m => { results[i] = m; process.stdout.write(`  ${JSON.stringify(ALL[i])} ${((Date.now() - t0) / 1000).toFixed(0)}s\n`); void w.terminate(); ok() }); w.once('error', no) }).then(one) }
const v = vacuum(theory)
const n: Numbers = { theory: 'G', text: write.theory(theory), made: new Date().toISOString(), vacuum: v, closed: closedForm(v.DEG), headings: headings(theory), alone: [], pairs: [], matter: withMatter(theory, v.rho) }
const lv = new Promise(ok => setImmediate(() => ok(levels(theory))))
const em = new Promise(ok => new Worker(new URL('./electro.worker.ts', import.meta.url)).once('message', ok))
await Promise.all(Array.from({ length: most }, one))
n.dynamics = await lv as Numbers['dynamics']; n.electro = await em as Numbers['electro']
const fresh: any[] = []
for (const r of results) if ('survey' in r) fresh.push(r); else if ('fore' in r) (n.doppler ??= []).push(r); else if ('sent' in r && 'q' in r) (n.sent ??= []).push(r); else if ('after' in r) (n.offs ??= []).push(r); else if ('outflow' in r) n.alone.push(r); else n.pairs.push(r)
n.survey = [...fresh, ...old.survey.filter((x: any) => x.survey !== 'shape' && x.survey !== 'shield')]; n.doppler ??= old.doppler; n.sent ??= old.sent; n.offs ??= old.offs
writeFileSync(process.argv[3], JSON.stringify(n, null, 1) + '\n'); writeFileSync(process.argv[3].replace(/\.json$/, '.md'), written('G', theorems(theory, n)))
console.log(`${process.argv[3]}, ${((Date.now() - t0) / 1000).toFixed(0)}s`)

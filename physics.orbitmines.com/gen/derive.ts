/*
 * `npm run derive [theory]`: everything the theorems of a theory rest on, worked out from its rules (physics/Derivation.ts) and
 * kept in derivations/<theory>.json, with its theorems written out beside it as derivations/<theory>.md. The field's runs are
 * independent of each other and are run side by side, a few at a time; about a minute for G.
 */
import { Worker } from 'node:worker_threads'
import { availableParallelism } from 'node:os'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { read } from '../ray/Program.ts'
import { RUNS, closedForm, headings, theorems, vacuum, type Alone, type Numbers, type Pair } from '../physics/Derivation.ts'
import { written } from './written.ts'

const name = process.argv[2] ?? 'G', here = new URL('..', import.meta.url), theory = read.theory(readFileSync(new URL(`physics/theories/${name}.ray`, here), 'utf8'))
const t0 = Date.now(), most = Math.max(1, Math.min(6, availableParallelism() - 2)), results: (Alone | Pair)[] = new Array(RUNS.length)
let next = 0
const one = (): Promise<void> => { const i = next++; if (i >= RUNS.length) return Promise.resolve()
  return new Promise<void>((ok, no) => { const w = new Worker(new URL('./derive.worker.ts', import.meta.url), { workerData: { theory: name, run: RUNS[i] } }); w.once('message', m => { results[i] = m; process.stdout.write(`  ${JSON.stringify(RUNS[i])} ${((Date.now() - t0) / 1000).toFixed(0)}s\n`); void w.terminate(); ok() }); w.once('error', no) }).then(one) }
const v = vacuum(theory)
const n: Numbers = { theory: name, made: new Date().toISOString(), vacuum: v, closed: closedForm(v.DEG), headings: headings(theory), alone: [], pairs: [] }
await Promise.all(Array.from({ length: most }, one))
for (const r of results) if ('outflow' in r) n.alone.push(r); else n.pairs.push(r)
mkdirSync(new URL('derivations/', here), { recursive: true })
writeFileSync(new URL(`derivations/${name}.json`, here), JSON.stringify(n, null, 1) + '\n')
writeFileSync(new URL(`derivations/${name}.md`, here), written(name, theorems(theory, n)))
console.log(`derivations/${name}.json and .md, ${((Date.now() - t0) / 1000).toFixed(0)}s`)

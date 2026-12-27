/*
 * `npm run derive [theory]`: everything the theorems of a theory rest on, worked out from its rules (physics/Derivation.ts) and
 * kept in derivations/<theory>.json, with its theorems written out beside it as derivations/<theory>.md. The field's runs are
 * independent of each other and are run side by side, a few at a time; about a minute for G.
 */
import { Worker } from 'node:worker_threads'
import { availableParallelism } from 'node:os'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { read, write } from '../ray/Program.ts'
import { RUNS, closedForm, headings, theorems, vacuum, withMatter, type Alone, type Numbers, type Pair, type Off, type Sends, type Doppler } from '../physics/Derivation.ts'
import { written } from './written.ts'
import { levels } from '../physics/Dynamics.ts'
import { SURVEY, type Surveyed } from '../physics/Survey.ts'

// `npm run derive G`, or a theory written anywhere: `node gen/derive.ts <file.ray> <out.json>` (the server, for a session's own rules)
const arg = process.argv[2] ?? 'G', own = arg.endsWith('.ray'), here = new URL('..', import.meta.url), text = readFileSync(own ? arg : new URL(`physics/theories/${arg}.ray`, here), 'utf8'), theory = read.theory(text), name = own ? theory.name : arg
const t0 = Date.now(), most = Math.max(1, Math.min(6, availableParallelism() - 2)), ALL = [...SURVEY.filter(x => 'pulse' in x || 'pulses' in x).reverse(), ...RUNS, ...SURVEY.filter(x => !('pulse' in x || 'pulses' in x))], results: (Alone | Pair | Off | Sends | Doppler | Surveyed | Surveyed[])[] = new Array(ALL.length)
let next = 0
const one = (): Promise<void> => { const i = next++; if (i >= ALL.length) return Promise.resolve()
  return new Promise<void>((ok, no) => { const w = new Worker(new URL('./derive.worker.ts', import.meta.url), { workerData: { text, run: ALL[i] } }); w.once('message', m => { results[i] = m; process.stdout.write(`  ${JSON.stringify(ALL[i])} ${((Date.now() - t0) / 1000).toFixed(0)}s\n`); void w.terminate(); ok() }); w.once('error', no) }).then(one) }
const v = vacuum(theory)
const n: Numbers = { theory: name, text: write.theory(theory), made: new Date().toISOString(), vacuum: v, closed: closedForm(v.DEG), headings: headings(theory), alone: [], pairs: [], matter: withMatter(theory, v.rho) }
const lv = new Promise(ok => setImmediate(() => ok(levels(theory))))
// with G, magnetism and electromagnetism too: their rules are G's with a polarity (and a charge) on every ray
const em = name === 'G' && !own ? new Promise(ok => new Worker(new URL('./electro.worker.ts', import.meta.url)).once('message', ok)) : undefined
await Promise.all(Array.from({ length: most }, one))
n.dynamics = await lv as Numbers['dynamics']
if (em) n.electro = await em as Numbers['electro']
for (const r of results.flat()) if ('survey' in r) (n.survey ??= []).push(r); else if ('fore' in r) (n.doppler ??= []).push(r); else if ('sent' in r && 'q' in r) (n.sent ??= []).push(r); else if ('after' in r) (n.offs ??= []).push(r); else if ('outflow' in r) n.alone.push(r); else n.pairs.push(r)
if (own) { writeFileSync(process.argv[3], JSON.stringify(n)); process.exit(0) }
mkdirSync(new URL('derivations/', here), { recursive: true })
writeFileSync(new URL(`derivations/${name}.json`, here), JSON.stringify(n, null, 1) + '\n')
writeFileSync(new URL(`derivations/${name}.md`, here), written(name, theorems(theory, n)))
console.log(`derivations/${name}.json and .md, ${((Date.now() - t0) / 1000).toFixed(0)}s`)

// One run of the derivations, beside the others (derive.ts).
import { parentPort, workerData } from 'node:worker_threads'
import { readFileSync } from 'node:fs'
import { read } from '../ray/Program.ts'
import { run } from '../physics/Derivation.ts'
const theory = read.theory(readFileSync(new URL(`../physics/theories/${workerData.theory}.ray`, import.meta.url), 'utf8'))
parentPort!.postMessage(run(theory, workerData.run))

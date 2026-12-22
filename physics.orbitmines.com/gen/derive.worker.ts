// One run of the derivations, beside the others (derive.ts).
import { parentPort, workerData } from 'node:worker_threads'
import { read } from '../ray/Program.ts'
import { run } from '../physics/Derivation.ts'
const theory = read.theory(workerData.text)
parentPort!.postMessage(run(theory, workerData.run))

// The rays against the field for G^XOR and G^XOR+XOR (physics/ElectroDynamics.ts), on a thread of its own beside G's runs.
import { parentPort } from 'node:worker_threads'
import { readFileSync } from 'node:fs'
import { electro } from '../physics/ElectroDynamics.ts'
const text = (name: string) => readFileSync(new URL(`../physics/theories/${name}.ray`, import.meta.url), 'utf8')
parentPort!.postMessage(electro({ XOR: text('XOR'), EM: text('XOR+XOR') }))

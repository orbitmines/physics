// The rays against the field for G^XOR and G^XOR+XOR (physics/ElectroDynamics.ts), on a thread of its own beside G's runs.
import { parentPort } from 'node:worker_threads'
import { electro } from '../physics/ElectroDynamics.ts'
parentPort!.postMessage(electro())

import { parentPort, workerData } from 'node:worker_threads'
import { measure } from '../session/Measure.ts'
try { parentPort!.postMessage({ done: measure(workerData.setup, workerData.ask, workerData.seconds * 1000) }) } catch (e) { parentPort!.postMessage({ failed: (e as Error).message }) }

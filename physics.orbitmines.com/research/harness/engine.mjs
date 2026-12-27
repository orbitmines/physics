// What every harness here runs on: the editor's own engine (this repository's physics/, never a copy), and the readings a run is
// told by its environment. TREAD names /t's reading as the refraction audit did (R0 as written … R6 on a coin Q6); READINGS is any
// other reading as JSON ('{"holds":"one"}'). DATA is where the 2026-12-25 loop's small data are (graphs, modes).
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
export const here = fileURLToPath(new URL('../../', import.meta.url))
export const DATA = fileURLToPath(new URL('../2026-12-25/', import.meta.url))
const { AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const TREAD = { R0: 'every match', R1: 'one a point', R2: 'a ray once', R3: 'head-on', R4: 'one a point, head-on', R5: 'one try a point' }
export const trades = (t = process.env.TREAD ?? 'R0') => t === 'R6' ? `one a point on a coin of ${process.env.Q6 ?? '1'}` : TREAD[t] ?? t
export const READ = { ...AS_WRITTEN, trades: trades(), ...JSON.parse(process.env.READINGS ?? '{}') }
export const theoryText = name => readFileSync(join(here, `physics/theories/${name}.ray`), 'utf8')

import { readFileSync } from 'node:fs'
export const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts')
export const { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
export const { Field } = await import(W0 + '/physics/Field.ts')
export const { MASS } = await import(W0 + '/physics/Kernel.ts')
export const theoryOf = (n = 'G') => read.theory(readFileSync(W0 + `/physics/theories/${n}.ray`, 'utf8'))
export function box(N: number, opts: any = {}) {
  return new World({ theory: opts.theory ?? theoryOf(), space: { geometry: opts.geometry ?? 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'], ...(opts.fine ? { fine: opts.fine } : {}) }, events: [], readings: opts.readings ?? AS_WRITTEN, seed: opts.seed ?? 1, start: { lit: opts.lit ?? '.197869' }, sources: opts.sources ?? [] } as any)
}

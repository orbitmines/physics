import { readFileSync } from 'node:fs'
export const W = process.env.WT ?? '/tmp/claude-1000/s/682900924797/scratchpad/explore1-wt/physics.orbitmines.com'
const { read } = await import(W + '/ray/Program.ts')
export const { World, AS_WRITTEN } = await import(W + '/physics/World.ts')
export const { Field } = await import(W + '/physics/Field.ts')
export const { MASS } = await import(W + '/physics/Kernel.ts')
export const theory = read.theory(readFileSync(W + '/physics/theories/G.ray', 'utf8'))
export const pt = (x: number, y = 0, z = 0) => ({ at: [`${x},${y},${z}`] })
export const ball = (x: number, r2: number) => ({ where: `(x-(${x}))*(x-(${x}))+y*y+z*z < ${r2}` })
export function world(sources: any[], N = 20, opts: any = {}) {
  return new World({ theory: opts.theory ?? theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: opts.readings ?? AS_WRITTEN, seed: 1, start: { lit: opts.lit ?? '.197869' }, sources: sources.map((s, i) => ({ name: 'S' + i, ...s })) } as any)
}
/** p vector (momentum + push accumulator) of source k */
export const P = (w: any, f: any, k: number) => [0, 1, 2].map(i => w.of.momentum[k * 3 + i] + f.of.push[k * 3 + i])

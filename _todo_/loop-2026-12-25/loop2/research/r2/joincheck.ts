import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [24, 24, 24], ends: ['closed', 'closed', 'closed'] }, events: [{ tick: 0, edit: { do: 'join', from: '-6,1,0', to: '6,0,0' } }], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: [] } as any)
const sp = w.space, W = sp.W, a = sp.index('-6,1,0'), b = sp.index('6,0,0'); console.log('W', W, 'WAYS', sp.WAYS)
let lit = 0, folds = 0
for (let t = 0; t < 200; t++) { w.run(1); for (const n of [a, b]) for (let d = 24; d < W; d++) { if (w.of.active[n * W + d]) lit++; if (w.of.folds[n * W + d]) folds++ } }
console.log('join ways lit (both ends, 200 ticks):', lit, 'with folds:', folds, 'across', sp.across[a * W + 24], b * W + 24)

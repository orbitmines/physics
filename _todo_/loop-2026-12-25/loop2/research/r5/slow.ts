// Motion force at slow speeds (field, hold off and on): hand mass M=20000 (probe: only so p can be small and whole).
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts'), { MASS } = await import(W0 + '/physics/Kernel.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = 16, T = +(process.env.T ?? 400), M = 20000
for (const h of (process.env.H ?? 'off,on').split(',')) for (const b of [.001, .004, .016]) for (const p of [20, 60, 200, 400]) {
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' },
    sources: [{ name: 'B', points: { at: ['0,0,0'] }, moves: true, bright: String(b), mass: M, momentum: [p, 0, 0] }] } as any)
  const f: any = new Field(w, h === 'off'), P = () => w.of.momentum[0] + f.of.push[0] + (f.of.pushl ? f.of.pushl[0] : 0), X = () => w.space.at[w.of.body_head[0] * 3]
  f.run(20); const a = P(), x0 = X(); f.run(T); const z = P()
  console.log(JSON.stringify({ hold: h, b, beta: p / Math.hypot(M, p), dp: (z - a) / T, weighs: w.of.weighs[0] / MASS, moved: X() - x0 }))
}

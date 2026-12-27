// Is the settled field vacuum stable under a reading? G, EVEN24 box N closed, a twin with one way raised by EPS; the largest and the
// summed |difference| every 10 ticks (growth = the vacuum amplifies a perturbation)
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed', { read } = await import(E + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(E + '/physics/World.ts'), { Field } = await import(E + '/physics/Field.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/G.ray`, 'utf8')), N = +(process.env.N ?? 16), EPS = +(process.env.EPS ?? 1e-6), T = +(process.env.T ?? 100)
const mk = (): any => new Field(new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: [] } as any), true)
const A = mk(), B = mk(); A.run(20); B.run(20); const W = A.world.space.W, c = (A.world.space.P >> 1) * W; if (process.env.ALL) { for (let n = 0; n < A.world.space.P; n++) B.of.f0[n * W + (+process.env.ALL)] += EPS } else B.of.f0[c] += EPS
const out: string[] = []
for (let t = 0; t <= T; t += 10) { let mx = 0, sm = 0; for (let i = 0; i < A.of.f0.length; i++) { const d = Math.abs(A.of.f0[i] - B.of.f0[i]); mx = Math.max(mx, d); sm += d } out.push(`t${t} max ${mx.toExponential(2)} sum ${sm.toExponential(2)}`); A.run(10); B.run(10) }
console.log(process.env.TREAD ?? 'R0', process.env.TRADEMU ?? '', out.join(' | '))

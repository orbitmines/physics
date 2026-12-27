// how far a beam gets on the rays: plane x 2 lights its +x way every tick; excess rays on the +x way per plane x (beam − no beam, same seed), ticks T0..T
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0!, { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(`${W0}/physics/theories/G.ray`, 'utf8'))
const X = 64, Y = +(process.env.Y ?? 16), Z = 4, T = 200, T0 = 60, seed = +(process.env.SEED ?? 1)
const acc = [new Float64Array(X), new Float64Array(X)]
for (const beam of [1, 0]) {
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [X, Y, Z], ends: ['open', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.2' }, sources: [] } as any), s = w.space, W = s.W
  let x0 = 1e9; for (let n = 0; n < s.P; n++) x0 = Math.min(x0, Math.round(s.at[n * 3]))
  let D = -1; for (let d = 0; d < W; d++) if (s.offset[d * 3] > 0 && !s.offset[d * 3 + 1] && !s.offset[d * 3 + 2]) D = d
  const xs = new Int32Array(s.P); for (let n = 0; n < s.P; n++) xs[n] = Math.round(s.at[n * 3]) - x0
  const plane = [...Array(s.P).keys()].filter(n => xs[n] === 2)
  for (let t = 0; t < T; t++) { if (beam) for (const n of plane) { const r = n * W + D; if (s.across[r] >= 0) w.of.active[r] = 1 }
    w.run(1); if (t >= T0) for (let n = 0; n < s.P; n++) if (w.of.active[n * W + D]) acc[beam ? 0 : 1][xs[n]]++ }
}
console.log(JSON.stringify([...acc[0]].map((v, i) => +((v - acc[1][i]) / (T - T0) / (Y * Z)).toFixed(4))))

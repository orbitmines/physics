// A light train per /t reading (env TREAD), on the field: G, EVEN24 X x Y x Y (x open, y z wrapped), settled 40 ticks; a plane at
// x0+2 has its +x way filled toward 1 (FILL) at ticks 0, S, 2S, ... (NP packets), against a twin without. Per tick: the excess on the
// +x way per plane, and the excess heading (all ways, x component) per plane; read: the train's front, centroid, width and how much
// is still on the +x way.
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed', { read } = await import(E + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(E + '/physics/World.ts'), { Field } = await import(E + '/physics/Field.ts')
const theory = read.theory(readFileSync(E + '/physics/theories/G.ray', 'utf8'))
const S = +(process.env.S ?? 4), NP = +(process.env.NP ?? 1), FILL = +(process.env.FILL ?? 1), X = +(process.env.X ?? 72), Y = +(process.env.Y ?? 8), T = +(process.env.T ?? 60)
const mk = () => new World({ theory, space: { geometry: 'EVEN24', size: [X, Y, Y], ends: ['open', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: [] } as any)
const A: any = new Field(mk()), B: any = new Field(mk()), s = A.world.space, W = s.W
let D = 0, bx = -9; for (let d = 0; d < W; d++) { const ox = s.offset[d * 3], c = ox / (Math.hypot(ox, s.offset[d * 3 + 1], s.offset[d * 3 + 2]) || 1); if (c > bx + 1e-9) { bx = c; D = d } }
const xs = new Int32Array(s.P); let x0 = Infinity; for (let n = 0; n < s.P; n++) { xs[n] = Math.round(s.at[n * 3]); x0 = Math.min(x0, xs[n]) }
const plane = [...Array(s.P).keys()].filter(n => xs[n] === x0 + 2), per = Y * Y
A.run(40); B.run(40)
const way: number[][] = [], head: number[][] = []
for (let t = 0; t < T; t++) {
  if (t % S === 0 && t / S < NP) for (const n of plane) { const r = n * W + D; B.of.f0[r] = B.of.f0[r] + FILL * (1 - B.of.f0[r]) }
  const pw = new Float64Array(X), ph = new Float64Array(X)
  for (let n = 0; n < s.P; n++) { const x = xs[n] - x0; for (let d = 0; d < W; d++) { const r = n * W + d, q = B.of.f0[r] - A.of.f0[r]; ph[x] += q * s.offset[d * 3] / per; if (d === D) pw[x] += q / per } }
  way.push([...pw].map(v => +v.toPrecision(5))); head.push([...ph].map(v => +v.toPrecision(5)))
  A.run(1); B.run(1) }
console.log(JSON.stringify({ TREAD: process.env.TREAD ?? 'R0', S, NP, FILL, X, Y, T, D, way, head }))

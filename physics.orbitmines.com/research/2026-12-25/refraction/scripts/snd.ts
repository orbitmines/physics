// Sound and viscosity per /t reading (env TREAD), on the field: G, EVEN24 box N x M x M closed (wrapped), settled, then a heading
// modulation along x against an unmodulated twin. MODE=L: heading along x, cos(kx) (sound: j_x(k) rings at c_s k, damped);
// MODE=T: heading along y, cos(kx) (shear: j_y(k) decays at nu k^2). j(k,t) = sum over points and ways of (A - B) o_d cos(k x).
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed', { read } = await import(E + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(E + '/physics/World.ts'), { Field } = await import(E + '/physics/Field.ts')
const theory = read.theory(readFileSync(E + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 32), M = +(process.env.M ?? 8), T = +(process.env.T ?? 60), EPS = +(process.env.EPS ?? .02), MS = (process.env.MS ?? '1,2,4').split(',').map(Number)
const mk = () => { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, M, M], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: [] } as any); return new Field(w, true) as any }
const res: any = {}
for (const mode of ['L', 'T']) { const ax = mode === 'L' ? 0 : 1
  const A = mk(), B = mk(), s = A.world.space, W = s.W, P = s.P; A.run(20); B.run(20)
  const xs = new Float64Array(P); let x0 = 1e9; for (let n = 0; n < P; n++) x0 = Math.min(x0, s.at[n * 3]); for (let n = 0; n < P; n++) xs[n] = s.at[n * 3] - x0
  // the modulation: on every way, a share EPS cos(k1 x) of its own unit heading along ax, sum over the m's
  for (let n = 0; n < P; n++) for (let d = 0; d < W; d++) { const r = n * W + d, o = s.offset[d * 3 + ax] / Math.hypot(s.offset[d * 3], s.offset[d * 3 + 1], s.offset[d * 3 + 2]); let a = 0; for (const m of MS) a += Math.cos(2 * Math.PI * m * xs[n] / N); const f = A.of.f0[r]; A.of.f0[r] = Math.min(1, Math.max(0, f + EPS * o * a * f * (1 - f))) }
  const ser: Record<number, number[]> = {}; for (const m of MS) ser[m] = []
  for (let t = 0; t <= T; t++) { for (const m of MS) { let j = 0; for (let n = 0; n < P; n++) { const c = Math.cos(2 * Math.PI * m * xs[n] / N); for (let d = 0; d < W; d++) { const r = n * W + d; j += (A.of.f0[r] - B.of.f0[r]) * s.offset[d * 3 + ax] * c } } ser[m].push(+j.toPrecision(6)) } A.run(1); B.run(1) }
  res[mode] = ser }
console.log(JSON.stringify({ TREAD: process.env.TREAD ?? 'R0', N, M, MS, res }))

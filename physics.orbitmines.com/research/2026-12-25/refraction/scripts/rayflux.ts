// G's dim-mass heading flux on the rays per reading: EVEN24 box L open, a held body b B at the origin against a body-less twin with the
// same seed; radial heading excess summed over whole shells round(R), averaged over ticks T0..T1 and over SEEDS seeds; and the share
// in cones round the axes / face / body diagonals (per point x R^2)
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed', { read } = await import(E + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(E + '/physics/World.ts')
const theory = read.theory(readFileSync(E + '/physics/theories/G.ray', 'utf8'))
const L = +(process.env.L ?? 32), B = process.env.B ?? '.1', T0 = +(process.env.T0 ?? 100), T1 = +(process.env.T1 ?? 200), SEEDS = (process.env.SEEDS ?? '1,2,3,4').split(',').map(Number), RMAX = 14
const dirs: Record<string, number[][]> = { axis: [], face: [], body: [] }
for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const c of [-1, 0, 1]) { const n = Math.abs(a) + Math.abs(b) + Math.abs(c); if (!n) continue; const l = Math.hypot(a, b, c); dirs[n === 1 ? 'axis' : n === 2 ? 'face' : 'body'].push([a / l, b / l, c / l]) }
const cone = Math.cos(12 * Math.PI / 180), sh: number[] = new Array(RMAX + 1).fill(0), iso: Record<string, [number, number]> = { axis: [0, 0], face: [0, 0], body: [0, 0] }, per: number[][] = []
for (const seed of SEEDS) {
  const mk = (src: boolean): any => new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: [process.env.ENDS ?? 'open', process.env.ENDS ?? 'open', process.env.ENDS ?? 'open'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' }, sources: src ? [{ name: 'A', points: { at: ['0,0,0'] }, bright: B }] : [] } as any)
  const NT = process.env.NOTWIN === '1', A = mk(true), Z = NT ? null : mk(false), s = A.space, W = s.W, P = s.P, one = new Array(RMAX + 1).fill(0)
  A.run(T0); Z?.run(T0)
  for (let t = T0; t < T1; t++) { A.run(1); Z?.run(1)
    for (let n = 0; n < P; n++) { const x = s.at[n * 3], y = s.at[n * 3 + 1], z = s.at[n * 3 + 2], R = Math.hypot(x, y, z); if (R < 1.5 || R > RMAX + .5) continue
      let e = 0; for (let d = 0; d < W; d++) { const r = n * W + d, q = (A.of.active[r] > 0 ? 1 : 0) - (Z ? (Z.of.active[r] > 0 ? 1 : 0) : 0); if (q) e += q * (s.offset[d * 3] * x + s.offset[d * 3 + 1] * y + s.offset[d * 3 + 2] * z) / R / Math.hypot(s.offset[d * 3], s.offset[d * 3 + 1], s.offset[d * 3 + 2]) }
      if (!e) continue; one[Math.round(R)] += e / (T1 - T0)
      if (R >= 6) for (const [cl, ds] of Object.entries(dirs)) if (ds.some(u => (u[0] * x + u[1] * y + u[2] * z) / R > cone)) { iso[cl][0] += e * R * R; iso[cl][1]++ } } }
  for (let k = 0; k <= RMAX; k++) sh[k] += one[k] / SEEDS; per.push(one.map(v => +v.toFixed(3))); console.error('seed', seed, Date.now()) }
console.log(JSON.stringify({ TREAD: process.env.TREAD ?? 'R0', L, B, T0, T1, seeds: SEEDS.length, shell: sh.map(v => +v.toFixed(4)), perSeed: per, iso: Object.fromEntries(Object.entries(iso).map(([k, [a, b]]) => [k, +(a / Math.max(1, b)).toPrecision(4)])) }))

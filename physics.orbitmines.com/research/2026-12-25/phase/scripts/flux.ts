// P5a check on the field: G, EVEN24 box L open, one held dim body (b .1) at the origin against a body-less twin; the trade relaxed a
// share TRADEMU of a whole pass (scratch Field patch). Read the vacuum's lit share far from the body, and the radial heading excess
// summed over shells R (flux through the whole shell; 1/R^2 density = the same total at every R), at ticks T.
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/phase/eng', { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync('/home/fadi/Desktop/orbitmines/physics.orbitmines.com/physics.orbitmines.com/physics/theories/G.ray', 'utf8'))
const L = +(process.env.L ?? 40), T = (process.env.T ?? '80,120,160').split(',').map(Number)
const mk = (src: boolean) => { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['open', 'open', 'open'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: src ? [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.1' }] : [] } as any); return new Field(w, true) as any }
const A = mk(true), B = mk(false), s = A.world.space, W = s.W, P = s.P, K = A.species.length
let t = 0; const out: any[] = []
for (const tt of T) { A.run(tt - t); B.run(tt - t); t = tt
  const sh: Record<number, number> = {}; let lit = 0, nl = 0
  for (let n = 0; n < P; n++) { const x = s.at[n * 3], y = s.at[n * 3 + 1], z = s.at[n * 3 + 2], R = Math.hypot(x, y, z)
    let e = 0, l = 0; for (let d = 0; d < W; d++) { const r = n * W + d; let q = 0; for (let i = 0; i < K; i++) { q += A.of[`f${i}`][r] - B.of[`f${i}`][r]; l += B.of[`f${i}`][r] } e += q * (s.offset[d * 3] * x + s.offset[d * 3 + 1] * y + s.offset[d * 3 + 2] * z) / (R || 1) }
    if (R > 4 && R < 10) { lit += l / W; nl++ }
    const k = Math.round(R); if (k >= 4 && k <= 14) sh[k] = (sh[k] ?? 0) + e }
  out.push({ t, rho: +(lit / nl).toFixed(5), shell: Object.fromEntries(Object.entries(sh).map(([k, v]) => [k, +v.toFixed(4)])) }) }
console.log(JSON.stringify({ MU: process.env.TRADEMU ?? 1, L, out }))

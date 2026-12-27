// Round 2, item 3: a dim body (b .016) round a held one of the same brightness, on the 64-bit field, with its momentum kept as a real
// number (probe: the engine's momentum is whole rays; here it is held at K times, with the mass at K times, so the step decision
// reads p/m to 1/K; what the field hands the body each tick, push and whole units alike, is added to the real p).
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wtA/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts'), { MASS } = await import(W0 + '/physics/Kernel.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 24), R = +(process.env.R ?? 6), b = +(process.env.B ?? .016), v0 = +(process.env.V ?? 2 / 1024), T = +(process.env.T ?? 6000), K = +(process.env.K ?? 50000), tag = process.env.TAG ?? 'f'
const m = 24 * b, sends = m * K // `mass` is read in rays (World: mass × MASS, at most 20000 rays)
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: { ...(process.env.READ === 'A' ? { ...AS_WRITTEN, carried: 'is pushed by what it sends' } : AS_WRITTEN), keeps: 'nothing' }, seed: 1, start: { lit: '.197869' },
  sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: String(+(process.env.BA ?? b)) }, { name: 'B', points: { at: [`${R},0,0`] }, bright: String(b), moves: true, mass: sends, momentum: [0, 0, 0] }] } as any)
const f: any = new Field(w, true), sp = w.space
console.error('weighs B', w.of.weighs[1] / MASS, 'mass B / K', w.of.mass[1] / MASS / K)
const p = [0, m * v0, 0], tr: number[][] = []
const tot = (i: number) => w.of.momentum[3 + i] + f.of.push[3 + i] + (f.of.pushl ? f.of.pushl[3 + i] : 0)
// let the vacuum settle round the bodies with B not yet moving
f.run(+(process.env.T0 ?? 40))
for (let t = 0; t <= T; t++) {
  const n = w.of.body_head[1]
  if (t % 10 === 0) tr.push([t, sp.at[n * 3], sp.at[n * 3 + 1], sp.at[n * 3 + 2], p[0], p[1], p[2]])
  for (let i = 0; i < 3; i++) { w.of.momentum[3 + i] = Math.round(K * p[i]); if (w.of.was_p) w.of.was_p[3 + i] = w.of.momentum[3 + i] }
  const before = [0, 1, 2].map(tot), beforeM = [0, 1, 2].map(i => w.of.momentum[3 + i])
  f.run(1)
  for (let i = 0; i < 3; i++) p[i] += (f.of.push[3 + i] + (f.of.pushl ? f.of.pushl[3 + i] : 0)) - (before[i] - beforeM[i]) + (w.of.momentum[3 + i] - beforeM[i]) / K
  if (t % 500 === 0) writeFileSync(`orbit_${tag}.json`, JSON.stringify({ R, b, m, v0, K, tr }))
}
writeFileSync(`orbit_${tag}.json`, JSON.stringify({ R, b, m, v0, K, tr }))

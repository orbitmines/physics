// N3 recheck: the cross pull gamma between two held points, read in windows of 10 ticks up to T, to see whether it has settled.
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wtA/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(process.env.TF ?? (W0 + '/physics/theories/G.ray'), 'utf8'))
const readings = process.env.READ === 'A' ? { ...AS_WRITTEN, carried: 'is pushed by what it sends' } : AS_WRITTEN
const L = +(process.env.L ?? 32), b = process.env.B ?? '.01', T = +(process.env.T ?? 300), DT = +(process.env.DT ?? 10), R = +(process.env.R ?? 8)
const run = (bA: string, bB: string) => { const a = -Math.floor(R / 2), c = a + R
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['closed', 'closed', 'closed'] }, events: [], readings, seed: 1, start: { lit: process.env.LIT ?? '.197869' },
    sources: [{ name: 'A', points: { at: [`${a},0,0`] }, bright: bA }, { name: 'B', points: { at: [`${c},0,0`] }, bright: bB }] } as any)
  const f: any = new Field(w, true), P = () => w.of.momentum[3] + f.of.push[3] + (f.of.pushl ? f.of.pushl[3] : 0), out: number[] = []
  for (let t = 0; t < T; t += DT) { const p0 = P(); f.run(DT); out.push((P() - p0) / DT) } return out }
const bA = process.env.BA ?? b, both = run(bA, b), aon = run(bA, '0'), bon = run('0', b), none = run('0', '0')
console.log(JSON.stringify({ L, R, b: +b, read: process.env.READ ?? 'c0', DT, gamma: both.map((v, i) => v - aon[i] - bon[i] + none[i]), onB: both.map((v, i) => v - bon[i]) }))

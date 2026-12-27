// one configuration: B (+,+) at +R/2, A (charge QA or none) at -R/2; B's push along x read until it changes < .5% over 10 ticks (min 60, max MAXT)
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-qa/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync('Q.ray', 'utf8')), L = +(process.env.L ?? 32), R = +(process.env.R ?? 8), b = process.env.B ?? '.1', QA = process.env.QA ?? 'none', MAXT = +(process.env.MAXT ?? 300)
const a = -Math.floor(R / 2), c = a + R
const sources: any[] = [{ name: 'B', points: { at: [`${c},0,0`] }, bright: b, polarity: '1', charge: '1' }]
if (QA !== 'none') sources.unshift({ name: 'A', points: { at: [`${a},0,0`] }, bright: b, polarity: '1', charge: QA })
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['open', 'open', 'open'] }, events: [], readings: process.env.READ === 'A' ? { ...AS_WRITTEN, carried: 'is pushed by what it sends' } : AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources } as any)
const f: any = new Field(w, true), k = QA !== 'none' ? 3 : 0, P = () => w.of.momentum[k] + f.of.push[k] + f.of.pushl[k]
f.run(40); let p0 = P(), was: number | undefined, got = 0, t = 40; const hist: number[] = []
for (; t < MAXT; t += 10) { f.run(10); const p = P(), v = (p - p0) / 10; p0 = p; got = v; hist.push(v); if (process.env.NOSTOP !== "1" && t >= 60 + 2 * R && was !== undefined && Math.abs(v - was) <= .005 * Math.abs(v)) break; was = v }
console.log(JSON.stringify({ L, R, b: +b, QA, t, v: got, hist }))

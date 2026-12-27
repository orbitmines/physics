// Calibration for gravity.aberration and gravity.inverse-square (pull@R): how fast what a held source sends reaches a held test body,
// on the field, as the laws read it (momentum + push, net of the twin without the source, sent: true). The source is laid at tick 0
// in the settled vacuum; each test body's net pull toward it is read every tick, and the tick it first reaches 10% and 50% of its
// rate at the end is the front. A light-retarded pull arrives at R/c ticks (c: 1 along an axis on EVEN24, √2 along a face diagonal).
//   L=24 T=40 B=.05 nice -n 19 node --import ./server/ray.ts research/audit/front.ts
import { read, write } from '../../ray/Program.ts'
import THEORIES from '../../session/theories.ts'
import { measure } from '../../session/Measure.ts'
import { AS_WRITTEN } from '../../physics/World.ts'
const env = process.env, L = +(env.L ?? 24), T = +(env.T ?? 40), B = env.B ?? '.05', name = env.THEORY ?? 'G'
const AT = (env.AT ?? '4,0,0;0,6,0;0,0,-8;3,3,0;-4,-4,0').split(';')
const theory = read.theory(write.theory(read.theory((THEORIES as Record<string, string>)[name])))
const tests = AT.map((a, i) => ({ name: `T${i}`, points: { at: [a] }, bright: '.01' }))
const of = (sources: any[]) => ({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['open', 'open', 'open'] } as any, sources, events: [], start: { lit: '.197869' }, seed: 1, readings: AS_WRITTEN })
const ask = { ticks: T, every: 1, level: 'field' as const, sent: true, track: true }
const m = measure(of([{ name: 'S', points: { at: ['0,0,0'] }, bright: B }, ...tests]), ask), t = measure(of(tests), ask)
const out = AT.map((a, b) => { const x = a.split(',').map(Number), r = Math.hypot(...x)
  const F = m.track!.slice(1).map((l, i) => { const p = l.pull[b + 1].map((v, q) => v - m.track![i].pull[b + 1][q] - (t.track![i + 1].pull[b][q] - t.track![i].pull[b][q])); return -(p[0] * x[0] + p[1] * x[1] + p[2] * x[2]) / r })
  const end = F.slice(-5).reduce((u, v) => u + v, 0) / 5, first = (k: number) => F.findIndex(v => Math.abs(v) >= k * Math.abs(end)) + 1
  return { at: a, R: +r.toFixed(3), end, t10: first(.1), t50: first(.5), t90: first(.9), F: F.map(v => +v.toPrecision(3)) } })
console.log(JSON.stringify({ L, T, B, seconds: m.seconds + t.seconds, out }))

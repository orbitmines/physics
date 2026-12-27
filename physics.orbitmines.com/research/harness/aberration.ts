// A2 (aberration): G field on this engine (TREAD R0|R1 through engine.mjs). Source S (b BS) laid at (X0,0,0) going +x at β (hand mass
// 20000, so its own pull and push don't change its speed: a label moved by the rules' own transport); two held dim test bodies
// (b BT) at (0,R1,0) and (0,0,R2), abeam of x = 0. Per 10-tick window: S's position, and each test body's pull (momentum + push).
import { join } from 'node:path'
import { here, READ, theoryText } from './engine.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const { plateau, edges, matched } = await import(join(here, 'session/Measure.ts'))
const theory = read.theory(theoryText('G'))
const L = +(process.env.L ?? 52), BETA = +(process.env.BETA ?? .1), X0 = +(process.env.X0 ?? -15), R1 = +(process.env.R1 ?? 8), R2 = +(process.env.R2 ?? 12), T = +(process.env.T ?? 300), DT = 10
const BS = process.env.BS ?? '.05', BT = process.env.BT ?? '.01'
const sources: any[] = [{ name: 'S', points: { at: [`${X0},0,0`] }, bright: BS, ...(BETA > 0 ? { moves: true, mass: 20000, velocity: [BETA, 0, 0] } : {}) },
  { name: 'A', points: { at: [`0,${R1},0`] }, bright: BT }, { name: 'B', points: { at: [`0,0,${R2}`] }, bright: BT }]
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['open', 'open', 'open'] }, events: [], readings: READ, seed: 1, start: { lit: '.197869' }, sources } as any)
const f: any = new Field(w, true), s = w.space
const P = (k: number) => [0, 1, 2].map(i => w.of.momentum[k * 3 + i] + f.of.push[k * 3 + i] + (f.of.pushl ? f.of.pushl[k * 3 + i] : 0))
const where = () => { const n = w.of.body_head[0]; return [s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2]] }
const out: any[] = []
for (let t = 0; t < T; t += DT) { const a0 = P(1), b0 = P(2), x0 = where()[0]; f.run(DT); const a1 = P(1), b1 = P(2)
  out.push({ t: t + DT, xs0: x0, xs: where()[0], A: a1.map((v, i) => (v - a0[i]) / DT), B: b1.map((v, i) => (v - b0[i]) / DT) }); console.error(JSON.stringify(out.at(-1))) }
const keys = sources.flatMap(x => x.points.at), checks = [matched(s, keys), edges(s, [s.index(`0,${R1},0`), s.index(`0,0,${R2}`)]), plateau(out.map(o => o.A[1]))]
console.log(JSON.stringify({ checks, L, BETA, X0, R1, R2, BS: +BS, BT: +BT, TREAD: process.env.TREAD ?? 'R0', trades: READ.trades, out }))

// B2 reference, G only, field: a held label body B (b BB) at (R,0,0), with and without a held source A (b) at the middle; B's pull
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.APP
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/G.ray'), 'utf8'))
const [Rs, bs] = process.argv.slice(2), R = +Rs, L = +(process.env.L ?? 32), bB = process.env.BB ?? '.01', T = +(process.env.T ?? 200)
const run = (withA) => { const w = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' },
  sources: [...(withA ? [{ name: 'A', points: { at: ['0,0,0'] }, bright: bs }] : []), { name: 'B', points: { at: [`${R},0,0`] }, bright: bB }] })
  const f = new Field(w, true), i = withA ? 1 : 0, P = () => w.of.momentum[i * 3] + f.of.push[i * 3] + (f.of.pushl ? f.of.pushl[i * 3] : 0), out = []
  let p0 = P(); for (let t = 10; t <= T; t += 10) { f.run(10); const p1 = P(); out.push((p1 - p0) / 10); p0 = p1 } return out }
const a = run(true), o = run(false)
console.log(JSON.stringify({ R, bs: +bs, bB: +bB, L, pull: a.map((x, k) => x - o[k]) }))

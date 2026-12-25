// c3 'out': per way at B, rays' own-fold count a tick at the ray a step out (over seeds) against the field's e·taken there
import { readFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = 12, T = +(process.env.T ?? 40), SEEDS = +(process.env.SEEDS ?? 12), bB = +(process.env.BB ?? .3)
const make = (seed: number) => new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' },
  sources: [{ name: 'A', points: { at: ['-3,0,0'] }, bright: '.6' }, { name: 'B', points: { at: ['3,0,0'] }, bright: String(bB) }] } as any)
const rays = new Float64Array(24); let nB = 0; let q2: number[] = []
for (let seed = 1; seed <= SEEDS; seed++) { const w: any = make(seed); nB = [...w.of.source].findIndex((x: number) => x === 1); q2 = Array.from({ length: 24 }, (_, d) => w.space.opposite[w.space.across[nB * 24 + d]]); w.run(5); w.of.own_n.fill(0); w.run(T); for (let d = 0; d < 24; d++) rays[d] += w.of.own_n[q2[d]] / T / SEEDS }
const w: any = make(1), f: any = new Field(w, true); f.run(5); const fld = new Float64Array(24)
for (let t = 0; t < T; t++) { for (let d = 0; d < 24; d++) { const r = q2[d], fr = f.of.f0[r], mine = bB * Math.max(0, 1 - fr) / (1 - bB), e = fr > 1e-6 ? Math.min(fr, mine) / fr : 0; fld[d] += e * f.of.taken[r] / T } f.run(1) }
const off = w.space.offset; let rs = 0, fs = 0, rx = 0, fx = 0
for (let d = 0; d < 24; d++) { rs += rays[d]; fs += fld[d]; rx += rays[d] * off[d * 3]; fx += fld[d] * off[d * 3] }
console.log(`out: sum rays ${rs.toFixed(4)} field ${fs.toFixed(4)}; x-moment rays ${rx.toFixed(4)} field ${fx.toFixed(5)}`)

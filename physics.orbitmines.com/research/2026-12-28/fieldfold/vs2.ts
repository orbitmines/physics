// rays: per-role conditional statistics on the two-phase tick (G vacuum)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const TH = process.env.TH ?? 'G', th = read.theory(readFileSync(join(here, 'physics/theories', `${TH}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 100)
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } })
const { P, W, across, opposite } = w.space; w.run(SET); const np = w.lowered.passes.length
const RN = ['single', 'root', 'member'], c: Record<string, [number, number]> = {}; const add = (k: string, x: number, n = 1) => { const v = c[k] ??= [0, 0]; v[0] += x; v[1] += n }
const age = new Int32Array(P).fill(99), madeAt = new Int32Array(P).fill(-99); let prevRole = new Int8Array(P).fill(-1); const trans = Array.from({ length: 3 }, () => [0, 0, 0])
let prevMade = Int32Array.from(w.of.made)
for (let t = 0; t < T; t++) {
  const root = (m: number) => w.of.into[m] < 0 ? m : w.of.into[m], size = new Int32Array(P); for (let n = 0; n < P; n++) size[root(n)]++
  const role = Int8Array.from({ length: P }, (_, n) => w.of.into[n] >= 0 ? 2 : size[n] > 1 ? 1 : 0)
  for (let n = 0; n < P; n++) { if (prevRole[n] >= 0) trans[prevRole[n]][role[n]]++; if (role[n] === 0) age[n] = prevRole[n] === 0 ? age[n] + 1 : 0 }
  prevRole = role
  const outw = (r: number) => { const o = across[r]; return o >= 0 && root(Math.floor(o / W)) !== root(Math.floor(r / W)) }
  for (let n = 0; n < P; n++) for (let d = 0; d < W; d++) { const r = n * W + d; if (across[r] < 0) continue; if (outw(r)) add(`lit out-way after P |${RN[role[n]]}`, w.of.active[r]); else add(`lit inner-way after P |${RN[role[n]]}`, w.of.active[r]) }
  // pair: role of both ends of an out edge, and joint lit
  for (let r = 0; r < P * W; r++) { const o = across[r]; if (o > r && outw(r)) { const k = `${RN[role[Math.floor(r / W)]][0]}${RN[role[Math.floor(o / W)]][0]}`; add(`edge both lit ${k}`, w.of.active[r] & w.of.active[o]); add(`edge one end lit ${k}`, (w.of.active[r] + w.of.active[o]) / 2) } }
  w.step(); const A = w.of.active
  for (let n = 0; n < P; n++) { let k = 0; for (let d = 0; d < W; d++) k += A[n * W + d]; const b = w.of.block[n]; const R = RN[role[n]]
    add(`noarr |${R}`, k === 0 ? 1 : 0); add(`blocked |${R}`, b); if (k === 0) add(`blocked | noarr,${R}`, b)
    if (role[n] === 0) { const ag = age[n] >= 4 ? '4+' : String(age[n]); add(`single age ${ag} share`, 1); add(`quiet | single age ${ag}`, k === 0 && !b ? 1 : 0); const mk = t - madeAt[n]; const m = mk <= 3 ? String(mk) : '4+'; add(`quiet | single made ${m} ago`, k === 0 && !b ? 1 : 0) }
    add(`quiet | ${R}`, k === 0 && !b ? 1 : 0) }
  for (let i = 1; i < np; i++) w.step()
  for (let n = 0; n < P; n++) if (w.of.made[n] > prevMade[n]) madeAt[n] = t; prevMade = Int32Array.from(w.of.made)
}
for (const k of Object.keys(c).sort()) console.log(k.padEnd(36), (c[k][0] / c[k][1]).toFixed(5), 'n', c[k][1])
console.log('role transitions per tick (rows from single/root/member):'); for (const r of trans) { const s = r.reduce((a, b) => a + b, 0); console.log('  ', r.map(x => (x / s).toFixed(4)).join(' ')) }
